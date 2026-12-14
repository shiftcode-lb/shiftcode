import nodemailer from "nodemailer";
import { discoverySchema, needs, stages, timelines } from "@/lib/discovery";

/**
 * Project Discovery submissions.
 *
 * Replaces the old open `/api/v1/mail` relay: validates input, drops bots
 * (honeypot), rate-limits per IP, and only reports success when the email
 * was actually sent. If SMTP isn't configured it returns 503 and the form
 * offers email/WhatsApp instead — leads are never silently dropped.
 *
 * Env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, DISCOVERY_TO, DISCOVERY_FROM (optional).
 * TODO before launch: add Cloudflare Turnstile verification, and move the
 * rate limiter to a shared store (KV/Upstash) — in-memory limits are
 * per-instance on serverless.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const label = <T extends readonly { value: string; label: string }[]>(list: T, v?: string) =>
  list.find((x) => x.value === v)?.label ?? v ?? "—";

export async function POST(request: Request) {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";

  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const parsed = discoverySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "validation", issues: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }
  const d = parsed.data;

  // Honeypot filled → pretend success, send nothing.
  if (d.website) return Response.json({ ok: true });

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, DISCOVERY_TO, DISCOVERY_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !DISCOVERY_TO) {
    return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const text = [
    `New project discovery from ${d.name} <${d.email}>`,
    "",
    `Needs:     ${d.needs.map((n) => label(needs, n)).join(", ")}`,
    `Stage:     ${label(stages, d.stage)}`,
    `Timeline:  ${label(timelines, d.timeline)}`,
    `Budget:    ${d.budget || "—"}`,
    `Company:   ${d.company || "—"}`,
    `Phone:     ${d.phone || "—"}`,
    `Source:    ${d.ref || "—"}`,
    "",
    "Description:",
    d.description,
  ].join("\n");

  try {
    const port = Number(SMTP_PORT ?? 465);
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.sendMail({
      from: DISCOVERY_FROM ?? SMTP_USER,
      to: DISCOVERY_TO,
      replyTo: { name: d.name, address: d.email },
      // Name is constrained by schema; strip line breaks defensively anyway.
      subject: `Project discovery — ${d.name.replace(/[\r\n]+/g, " ")}`,
      text,
    });
  } catch (err) {
    console.error("discovery: send failed", err);
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}

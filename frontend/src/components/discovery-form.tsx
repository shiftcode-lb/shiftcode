"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check } from "lucide-react";
// Zod-free on the client; the server re-validates with the full schema.
import { needs, stages, timelines, validateDiscovery } from "@/lib/discovery-options";
import { site, whatsappHref } from "@/content/site";

type FieldErrors = Partial<Record<string, string>>;

const noopSubscribe = () => () => {};

/** The existing ShiftCode backend (Express), e.g. https://shiftcode.onrender.com/api/v1.
 *  Read at build time from VITE_API_URL, the variable the deployment already sets (see next.config.ts). */
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

const stepsMeta = [
  { title: "What do you need?", fields: ["needs"] },
  { title: "Tell us about it", fields: ["stage", "description"] },
  { title: "Timing", fields: ["timeline", "budget"] },
  { title: "How do we reach you?", fields: ["name", "email", "company", "phone", "consent"] },
] as const;

type State = {
  needs: string[];
  stage: string;
  description: string;
  timeline: string;
  budget: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  consent: boolean;
  website: string;
  ref: string;
};

const initial: State = {
  needs: [],
  stage: "",
  description: "",
  timeline: "",
  budget: "",
  name: "",
  email: "",
  company: "",
  phone: "",
  consent: false,
  website: "",
  ref: "",
};

const inputCls =
  "mt-2 block w-full rounded-[6px] border border-rule bg-bg-raised px-4 py-3 text-fg placeholder:text-fg-muted/70 focus:border-fg focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--focus)] aria-[invalid=true]:border-micro";

export function DiscoveryForm() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<State>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "unavailable" | "error">("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Prefill from ?capability= / ?need= / ?ref= links across the site. Read on the
  // client (server snapshot is empty) so the page itself stays fully static.
  const search = useSyncExternalStore(
    noopSubscribe,
    () => window.location.search,
    () => "",
  );
  const [appliedSearch, setAppliedSearch] = useState("");
  if (search !== appliedSearch) {
    setAppliedSearch(search);
    const q = new URLSearchParams(search);
    const cap = q.get("capability");
    const ref = q.get("ref") ?? q.get("need") ?? cap ?? "";
    const known = needs.map((n) => n.value as string);
    setData((d) => ({
      ...d,
      needs: cap && known.includes(cap) ? [cap] : d.needs,
      ref,
    }));
  }

  // Move focus to the step heading on step change (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, status]);

  const set = <K extends keyof State>(key: K, value: State[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // The brief as plain text for the existing backend mail endpoint ({ name, email, message }).
  const briefMessage = () => {
    const label = (list: readonly { value: string; label: string }[], v?: string) =>
      (v && list.find((x) => x.value === v)?.label) || v || "—";
    return [
      "Project discovery brief (shiftcode.org/start)",
      "",
      `Needs:            ${data.needs.map((n) => label(needs, n)).join(", ")}`,
      `Where they are:   ${label(stages, data.stage)}`,
      `Timeline:         ${label(timelines, data.timeline)}`,
      `Budget:           ${data.budget || "—"}`,
      `Company:          ${data.company || "—"}`,
      `Phone / WhatsApp: ${data.phone || "—"}`,
      `Came from:        ${data.ref || "—"}`,
      "",
      "Description:",
      data.description.trim(),
    ].join("\n");
  };

  const validate = (fields: readonly string[]) => {
    const fe: FieldErrors = validateDiscovery(data);
    const next: FieldErrors = {};
    for (const f of fields) if (fe[f]) next[f] = fe[f];
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        document.getElementById(`field-${Object.keys(next)[0]}`)?.focus(),
      );
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (validate(stepsMeta[step].fields)) setStep((s) => s + 1);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < stepsMeta.length - 1) return nextStep();
    if (!validate(stepsMeta[step].fields)) return;
    // Honeypot filled in (a bot): act as if sent, send nothing.
    if (data.website) return setStatus("sent");
    if (!API_URL) return setStatus("unavailable");
    setStatus("sending");
    try {
      // The backend can take a while to wake from idle, so allow a generous timeout.
      const res = await fetch(`${API_URL}/mail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name.trim(),
          email: data.email.trim(),
          message: briefMessage(),
        }),
        signal: AbortSignal.timeout(60_000),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  const err = (name: string) =>
    errors[name] ? (
      <p id={`err-${name}`} className="mt-2 text-sm text-micro">
        {errors[name]}
      </p>
    ) : null;

  if (status === "sent") {
    return (
      <div className="rounded-[12px] border border-rule p-8 md:p-12" role="status">
        <p className="diff-line text-h2" ref={headingRef as never} tabIndex={-1}>
          <span aria-hidden className="diff-gutter text-accent">+</span>
          <span>Thanks, {data.name.split(" ")[0]}. Your brief is with us.</span>
        </p>
        <p className="mt-6 max-w-[52ch] text-fg-muted">
          A founder will read it and reply to {data.email}. If it&apos;s urgent, message us on{" "}
          <a className="link-underline text-fg" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          .
        </p>
      </div>
    );
  }

  if (status === "unavailable" || status === "error") {
    const mailBody = encodeURIComponent(
      `${data.description}\n\nNeeds: ${data.needs.join(", ")}\nName: ${data.name}`,
    );
    return (
      <div className="rounded-[12px] border border-micro/60 p-8 md:p-12" role="alert">
        <h2 ref={headingRef} tabIndex={-1} className="text-h3">
          We couldn&apos;t send your brief from here.
        </h2>
        <p className="mt-4 max-w-[52ch] text-fg-muted">
          Nothing is lost — send it directly and we&apos;ll reply the same way:
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`mailto:${site.email}?subject=${encodeURIComponent("Project discovery")}&body=${mailBody}`}
            className="inline-flex h-11 items-center rounded-[6px] bg-accent-fill px-5 font-medium text-on-accent"
          >
            Send by email
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-[6px] border border-rule px-5 font-medium"
          >
            Message on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="inline-flex h-11 items-center px-3 text-fg-muted underline-offset-4 hover:underline"
          >
            Back to the form
          </button>
        </div>
      </div>
    );
  }

  const meta = stepsMeta[step];

  return (
    <form onSubmit={submit} noValidate className="rounded-[12px] border border-rule">
      {/* Progress */}
      <ol className="grid grid-cols-4 border-b border-rule" aria-label="Progress">
        {stepsMeta.map((s, i) => (
          <li
            key={s.title}
            aria-current={i === step ? "step" : undefined}
            className={`border-r border-rule px-3 py-3 last:border-r-0 md:px-5 ${i === step ? "text-fg" : "text-fg-muted"}`}
          >
            <span className="flex items-center gap-2 font-mono text-xs">
              {i < step ? (
                <Check aria-hidden className="size-3.5 text-accent" />
              ) : (
                <span aria-hidden className={`size-1.5 rounded-full ${i === step ? "bg-micro" : "bg-rule"}`} />
              )}
              0{i + 1}
            </span>
            <span className="mt-1 hidden text-sm md:block">{s.title}</span>
            <span className="sr-only">
              {i < step ? " (completed)" : i === step ? " (current)" : ""}
            </span>
          </li>
        ))}
      </ol>

      <div className="p-6 md:p-10">
        <h2 ref={headingRef} tabIndex={-1} className="text-h2 outline-none">
          {meta.title}
        </h2>

        {/* Honeypot: hidden from people, visible to naive bots */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={data.website}
              onChange={(e) => set("website", e.target.value)}
            />
          </label>
        </div>

        <div className="mt-8">
          {step === 0 && (
            <fieldset aria-describedby={errors.needs ? "err-needs" : undefined}>
              <legend className="text-fg-muted">Choose all that apply.</legend>
              <div className="mt-4 flex flex-wrap gap-2" id="field-needs" tabIndex={-1}>
                {needs.map((n) => {
                  const checked = data.needs.includes(n.value);
                  return (
                    <label
                      key={n.value}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)] ${
                        checked ? "border-green bg-green text-navy" : "border-rule text-fg hover:border-fg"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        onChange={() =>
                          set(
                            "needs",
                            checked ? data.needs.filter((x) => x !== n.value) : [...data.needs, n.value],
                          )
                        }
                      />
                      {checked && <Check aria-hidden className="size-4" />}
                      {n.label}
                    </label>
                  );
                })}
              </div>
              {err("needs")}
            </fieldset>
          )}

          {step === 1 && (
            <div className="space-y-8">
              <fieldset aria-describedby={errors.stage ? "err-stage" : undefined}>
                <legend className="font-medium">Where are you today?</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-3" id="field-stage" tabIndex={-1}>
                  {stages.map((s) => (
                    <label
                      key={s.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-[6px] border p-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)] ${
                        data.stage === s.value ? "border-green" : "border-rule hover:border-fg"
                      }`}
                    >
                      <input
                        type="radio"
                        name="stage"
                        value={s.value}
                        checked={data.stage === s.value}
                        onChange={() => set("stage", s.value)}
                        className="accent-[var(--green)]"
                      />
                      {s.label}
                    </label>
                  ))}
                </div>
                {err("stage")}
              </fieldset>
              <div>
                <label htmlFor="field-description" className="font-medium">
                  Describe the project in your own words
                </label>
                <p className="mt-1 text-sm text-fg-muted">
                  What should change, who it&apos;s for, and anything already in place.
                </p>
                <textarea
                  id="field-description"
                  rows={6}
                  value={data.description}
                  onChange={(e) => set("description", e.target.value)}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? "err-description" : undefined}
                  className={inputCls}
                />
                {err("description")}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <label htmlFor="field-timeline" className="font-medium">
                  Timeline <span className="font-normal text-fg-muted">(optional)</span>
                </label>
                <select
                  id="field-timeline"
                  value={data.timeline}
                  onChange={(e) => set("timeline", e.target.value)}
                  className={inputCls}
                >
                  <option value="">Choose…</option>
                  {timelines.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="field-budget" className="font-medium">
                  Budget range <span className="font-normal text-fg-muted">(optional)</span>
                </label>
                <input
                  id="field-budget"
                  value={data.budget}
                  onChange={(e) => set("budget", e.target.value)}
                  placeholder="e.g. a rough range, or “not sure yet”"
                  className={inputCls}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-6 md:grid-cols-2">
              {(
                [
                  ["name", "Your name", "name", "text", true],
                  ["email", "Email", "email", "email", true],
                  ["company", "Company", "organization", "text", false],
                  ["phone", "Phone / WhatsApp", "tel", "tel", false],
                ] as const
              ).map(([key, lbl, ac, type, required]) => (
                <div key={key}>
                  <label htmlFor={`field-${key}`} className="font-medium">
                    {lbl} {!required && <span className="font-normal text-fg-muted">(optional)</span>}
                  </label>
                  <input
                    id={`field-${key}`}
                    type={type}
                    autoComplete={ac}
                    required={required}
                    value={data[key]}
                    onChange={(e) => set(key, e.target.value)}
                    aria-invalid={Boolean(errors[key])}
                    aria-describedby={errors[key] ? `err-${key}` : undefined}
                    className={inputCls}
                  />
                  {err(key)}
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="flex items-start gap-3">
                  <input
                    id="field-consent"
                    type="checkbox"
                    checked={data.consent}
                    onChange={(e) => set("consent", e.target.checked)}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? "err-consent" : undefined}
                    className="mt-1 size-4 accent-[var(--green)]"
                  />
                  <span className="text-fg-muted">
                    ShiftCode may use these details to reply to my enquiry. They won&apos;t be shared or used
                    for marketing.
                  </span>
                </label>
                {err("consent")}
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex h-11 items-center px-1 text-fg-muted hover:text-fg"
            >
              ← Back
            </button>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={status === "sending"}
            className="inline-flex h-12 items-center rounded-[6px] bg-accent-fill px-6 font-medium text-on-accent transition-colors hover:bg-fg hover:text-bg disabled:opacity-60"
          >
            {step < stepsMeta.length - 1 ? "Continue →" : status === "sending" ? "Sending…" : "Send brief"}
          </button>
        </div>
      </div>
    </form>
  );
}

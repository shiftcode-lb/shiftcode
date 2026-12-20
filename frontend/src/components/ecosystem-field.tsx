"use client";

import { useEffect, useRef } from "react";

/**
 * Live layer of the hero: the "intelligence ecosystem".
 *
 * A crystal core is linked to five disciplines (AI, Software Engineering,
 * Cybersecurity, Automation, Academy). On a 10-second loop, energy streams from
 * the core to each discipline in turn, which lights up and shows its caption.
 * Then every stream flows back, the core bursts into light, and the loop restarts.
 *
 * - Plain 2D canvas, no animation library, ~30 fps.
 * - Pauses offscreen, in a hidden tab, and while the full-screen menu is open.
 * - prefers-reduced-motion gets a single still frame.
 * - Decorative: aria-hidden, pointer-events none.
 */

const G = "34,197,94"; // #22C55E
const MINT = "190,255,215";
const CORAL = "243,126,126"; // #F37E7E (one micro accent)
const LOOP = 10; // seconds

type Kind = "ai" | "software" | "security" | "automation" | "academy";
type NodeDef = { kind: Kind; label: string; title: string; body: string[]; angle: number; start: number };

// Angles are screen angles in degrees (0 = right, 90 = down). start = activation time in the loop.
const NODES: NodeDef[] = [
  { kind: "ai", label: "AI", title: "AI —", body: ["Intelligence that", "learns and adapts."], angle: -56, start: 0.8 },
  { kind: "software", label: "Software Engineering", title: "Software Engineering —", body: ["Systems that turn", "ideas into products."], angle: 4, start: 2.2 },
  { kind: "security", label: "Cybersecurity", title: "Cybersecurity —", body: ["Security built into", "every layer."], angle: 60, start: 3.6 },
  { kind: "automation", label: "Automation", title: "Automation —", body: ["Workflows designed", "to move smarter."], angle: 126, start: 5.0 },
  { kind: "academy", label: "Academy", title: "Academy —", body: ["Learning and education", "through continuous growth."], angle: -130, start: 6.4 },
];
const ACTIVE_FOR = 1.7; // seconds each discipline stays lit (overlaps the next by 0.3s)
const CONVERGE_AT = 8.0; // streams flow back to the core
const BURST_AT = 8.45; // the core bursts
const BURST_FOR = 1.45;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const easeOut = (v: number) => 1 - (1 - clamp(v)) ** 3;

/** How lit a discipline is at loop time t: 0 → 1 → 0. */
function activation(t: number, start: number) {
  const u = t - start;
  if (u < 0.3 || u > ACTIVE_FOR) return 0;
  if (u < 0.75) return ease((u - 0.3) / 0.45);
  if (u < ACTIVE_FOR - 0.35) return 1;
  return 1 - ease((u - (ACTIVE_FOR - 0.35)) / 0.35);
}
/** How far the energy streams have travelled from the core: 0 → 1, then fading. */
function beam(t: number, start: number) {
  const u = t - start;
  if (u < 0 || u > ACTIVE_FOR) return { reach: 0, alpha: 0 };
  return { reach: easeOut(u / 0.55), alpha: u > ACTIVE_FOR - 0.4 ? 1 - (u - (ACTIVE_FOR - 0.4)) / 0.4 : 1 };
}

type P3 = { x: number; y: number; z: number };
function fibonacciSphere(n: number): P3[] {
  const pts: P3[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    pts.push({ x: Math.cos(g * i) * r, y, z: Math.sin(g * i) * r });
  }
  return pts;
}
function nearestEdges(pts: P3[], k: number) {
  const out: [number, number][] = [];
  const seen = new Set<string>();
  pts.forEach((p, i) => {
    const d = pts
      .map((q, j) => ({ j, d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, k);
    for (const { j } of d) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push([i, j]);
      }
    }
  });
  return out;
}

function sprite(size: number, inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export function EcosystemField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const c = ctx;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let small = window.matchMedia("(max-width: 767px)").matches;
    const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";

    // Core geometry.
    const corePts = fibonacciSphere(34);
    const coreEdges = nearestEdges(corePts, 3);
    const cpx = new Float32Array(corePts.length);
    const cpy = new Float32Array(corePts.length);
    const cpz = new Float32Array(corePts.length);

    // AI icon: a small network ball.
    const aiPts = fibonacciSphere(22);
    const aiEdges = nearestEdges(aiPts, 3);

    // Burst particles and rays (re-seeded each loop).
    const sparks = Array.from({ length: 200 }, () => ({ a: 0, v: 0, s: 0, d: 0 }));
    const rays = Array.from({ length: 170 }, () => ({ a: 0, l: 0, w: 0 }));
    const seedBurst = () => {
      for (const p of sparks) {
        p.a = Math.random() * Math.PI * 2;
        p.v = 0.35 + Math.random() * 1.9;
        p.s = 0.6 + Math.random() * 1.8;
        p.d = Math.random() * 0.25;
      }
      for (const r of rays) {
        r.a = Math.random() * Math.PI * 2;
        r.l = 0.15 + Math.random() * 0.55;
        r.w = 0.6 + Math.random() * 1.4;
      }
    };
    seedBurst();

    // Ambient dust drifting across the canvas.
    const dust = Array.from({ length: 70 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.2,
      vx: (Math.random() - 0.5) * 0.004, vy: (Math.random() - 0.5) * 0.004, tw: Math.random() * 6,
    }));

    // Per-discipline stream filaments.
    const filaments = NODES.map(() =>
      Array.from({ length: 9 }, () => ({ amp: (Math.random() - 0.5) * 2, ph: Math.random() * 6.28, sp: 1 + Math.random() * 2 })),
    );

    const glow = sprite(64, `rgba(${MINT},0.95)`, `rgba(${G},0)`);
    const softGlow = sprite(128, `rgba(${G},0.55)`, `rgba(${G},0)`);
    const menuEl = document.getElementById("site-menu") as (HTMLElement & { inert: boolean }) | null;

    let w = 0, h = 0, dpr = 1, heroW = 0, offX = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const host = (canvas.parentElement ?? canvas).getBoundingClientRect();
      small = window.matchMedia("(max-width: 767px)").matches;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = rect.width;
      h = rect.height;
      heroW = host.width;
      offX = rect.left - host.left;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    // ── Icons (drawn around 0,0 with radius s; a = 0..1 activation) ──────────
    const iconStroke = (a: number, base = 0.55) => `rgba(${a > 0.02 ? MINT : G},${(base + a * 0.4).toFixed(3)})`;

    const drawAI = (s: number, a: number, time: number) => {
      const ry = time * 0.5;
      const cY = Math.cos(ry), sY = Math.sin(ry);
      const xs: number[] = [], ys: number[] = [], zs: number[] = [];
      for (const p of aiPts) {
        const x = p.x * cY + p.z * sY;
        const z = -p.x * sY + p.z * cY;
        xs.push(x * s * 0.95);
        ys.push(p.y * s * 0.95);
        zs.push(z);
      }
      c.lineWidth = 1;
      c.strokeStyle = `rgba(${G},${(0.35 + a * 0.45).toFixed(3)})`;
      c.beginPath();
      for (const [i, j] of aiEdges) {
        c.moveTo(xs[i], ys[i]);
        c.lineTo(xs[j], ys[j]);
      }
      c.stroke();
      for (let i = 0; i < aiPts.length; i++) {
        const f = (zs[i] + 1) / 2;
        c.fillStyle = `rgba(${MINT},${(0.35 + f * 0.45 + a * 0.2).toFixed(3)})`;
        c.beginPath();
        c.arc(xs[i], ys[i], 1.4 + f * 1.6, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = `rgba(255,255,255,${(0.85 + a * 0.15).toFixed(3)})`;
      c.font = `700 ${Math.round(s * 0.62)}px ${font}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("AI", 0, 1);
    };

    const drawSoftware = (s: number, a: number, time: number) => {
      // A circuit "cube": two offset grids of cells, some lit.
      const n = 5;
      const cell = (s * 1.5) / n;
      for (const [layer, dx, dy, al] of [[0, -s * 0.22, -s * 0.18, 0.35], [1, s * 0.12, s * 0.1, 0.75]] as const) {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            const lit = ((i * 7 + j * 3 + layer * 5 + Math.floor(time * 3)) % 9) < 2;
            const x = dx - (n * cell) / 2 + i * cell;
            const y = dy - (n * cell) / 2 + j * cell;
            c.fillStyle = lit && a > 0.05
              ? `rgba(${MINT},${(0.4 + a * 0.5).toFixed(3)})`
              : `rgba(${G},${(al * (0.25 + a * 0.35)).toFixed(3)})`;
            c.fillRect(x + 1, y + 1, cell - 2.2, cell - 2.2);
          }
        }
      }
      c.strokeStyle = iconStroke(a, 0.25);
      c.lineWidth = 1;
      c.strokeRect(-s * 0.97, -s * 0.93, s * 1.62, s * 1.62);
    };

    const shieldPath = (s: number) => {
      c.beginPath();
      c.moveTo(0, -s);
      c.bezierCurveTo(s * 0.45, -s * 0.72, s * 0.75, -s * 0.78, s * 0.86, -s * 0.8);
      c.bezierCurveTo(s * 0.9, -s * 0.1, s * 0.75, s * 0.55, 0, s * 1.02);
      c.bezierCurveTo(-s * 0.75, s * 0.55, -s * 0.9, -s * 0.1, -s * 0.86, -s * 0.8);
      c.bezierCurveTo(-s * 0.75, -s * 0.78, -s * 0.45, -s * 0.72, 0, -s);
      c.closePath();
    };
    const drawSecurity = (s: number, a: number) => {
      shieldPath(s);
      const grad = c.createLinearGradient(-s, -s, s, s);
      grad.addColorStop(0, `rgba(150,170,180,${(0.32 + a * 0.1).toFixed(3)})`);
      grad.addColorStop(1, `rgba(40,60,75,${(0.5).toFixed(3)})`);
      c.fillStyle = grad;
      c.fill();
      // Quadrants (two darker, like a crest), then a lit inner mesh when active.
      c.save();
      shieldPath(s);
      c.clip();
      c.fillStyle = "rgba(11,27,51,0.55)";
      c.fillRect(0, -s, s, s);
      c.fillRect(-s, 0, s, s * 1.1);
      if (a > 0.02) {
        c.strokeStyle = `rgba(${MINT},${(a * 0.55).toFixed(3)})`;
        c.lineWidth = 0.8;
        c.beginPath();
        for (let k = -4; k <= 4; k++) {
          c.moveTo(k * s * 0.25 - s, -s);
          c.lineTo(k * s * 0.25 + s, s);
          c.moveTo(k * s * 0.25 + s, -s);
          c.lineTo(k * s * 0.25 - s, s);
        }
        c.stroke();
        c.drawImage(glow, -s * 0.5, -s * 0.5, s, s);
      }
      c.restore();
      shieldPath(s);
      c.strokeStyle = iconStroke(a, 0.5);
      c.lineWidth = 1.4;
      c.stroke();
      shieldPath(s * 0.82);
      c.strokeStyle = `rgba(200,220,225,${(0.25 + a * 0.35).toFixed(3)})`;
      c.lineWidth = 0.8;
      c.stroke();
    };

    const drawAutomation = (s: number, a: number, time: number) => {
      // A twisting ribbon loop (infinity), drawn as several offset strands.
      for (let k = 0; k < 5; k++) {
        const off = (k - 2) * 0.09;
        c.beginPath();
        for (let i = 0; i <= 64; i++) {
          const u = (i / 64) * Math.PI * 2;
          const den = 1 + Math.sin(u) ** 2;
          const tw = Math.sin(u * 2 + time * 1.6) * 0.18;
          const x = (s * 1.15 * Math.cos(u)) / den;
          const y = (s * 0.9 * Math.sin(u) * Math.cos(u)) / den + s * (off + tw * off * 3);
          if (i) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
        c.strokeStyle = `rgba(${k === 2 ? MINT : G},${((k === 2 ? 0.55 : 0.3) + a * 0.4).toFixed(3)})`;
        c.lineWidth = k === 2 ? 1.6 : 1;
        c.stroke();
      }
    };

    const drawAcademy = (s: number, a: number, time: number) => {
      // Orbits first (behind), then an open book.
      c.lineWidth = 0.9;
      for (let k = 0; k < 2; k++) {
        c.save();
        c.rotate((k ? 0.5 : -0.35) + time * 0.15 * (k ? 1 : -1));
        c.beginPath();
        c.ellipse(0, 0, s * 1.35, s * 0.5, 0, 0, Math.PI * 2);
        c.strokeStyle = `rgba(${G},${(0.3 + a * 0.35).toFixed(3)})`;
        c.stroke();
        const b = time * (k ? 1.1 : 0.8);
        c.fillStyle = `rgba(210,225,220,${(0.6 + a * 0.3).toFixed(3)})`;
        c.beginPath();
        c.arc(Math.cos(b) * s * 1.35, Math.sin(b) * s * 0.5, 2.4, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      const page = (dir: 1 | -1, lift: number) => {
        c.beginPath();
        c.moveTo(0, s * 0.42);
        c.quadraticCurveTo(dir * s * 0.45, s * 0.3 - lift, dir * s * 0.95, s * 0.36 - lift);
        c.lineTo(dir * s * 0.95, -s * 0.5 - lift);
        c.quadraticCurveTo(dir * s * 0.45, -s * 0.58 - lift, 0, -s * 0.42);
        c.closePath();
      };
      for (const dir of [-1, 1] as const) {
        page(dir, 0);
        c.fillStyle = `rgba(${G},${(0.16 + a * 0.22).toFixed(3)})`;
        c.fill();
        c.strokeStyle = iconStroke(a, 0.5);
        c.lineWidth = 1.2;
        c.stroke();
        // Page lines
        c.beginPath();
        for (let k = 1; k <= 3; k++) {
          c.moveTo(dir * s * 0.15, -s * 0.42 + k * s * 0.2);
          c.lineTo(dir * s * 0.8, -s * 0.46 + k * s * 0.2);
        }
        c.strokeStyle = `rgba(${MINT},${(0.18 + a * 0.3).toFixed(3)})`;
        c.lineWidth = 0.7;
        c.stroke();
      }
      // A page turning while lit.
      if (a > 0.02) {
        const turn = Math.sin(time * 2.2) * 0.5 + 0.5;
        c.save();
        c.scale(1 - turn * 1.6 < -0.6 ? -0.6 : 1 - turn * 1.6, 1);
        page(1, s * 0.06);
        c.fillStyle = `rgba(${MINT},${(a * 0.16).toFixed(3)})`;
        c.fill();
        c.strokeStyle = `rgba(${MINT},${(a * 0.5).toFixed(3)})`;
        c.lineWidth = 0.8;
        c.stroke();
        c.restore();
      }
    };

    const drawIcon = (kind: Kind, s: number, a: number, time: number) => {
      if (kind === "ai") drawAI(s, a, time);
      else if (kind === "software") drawSoftware(s, a, time);
      else if (kind === "security") drawSecurity(s, a);
      else if (kind === "automation") drawAutomation(s, a, time);
      else drawAcademy(s, a, time);
    };

    // Point on a quadratic bezier.
    const qb = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, t: number) => {
      const m = 1 - t;
      return [m * m * x0 + 2 * m * t * x1 + t * t * x2, m * m * y0 + 2 * m * t * y1 + t * t * y2] as const;
    };

    let lastCycle = -1;

    const draw = (T: number, dt: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      const cycle = Math.floor(T / LOOP);
      const t = reduced ? 1.0 + 0.55 : T - cycle * LOOP; // still frame: AI half lit
      if (cycle !== lastCycle) {
        lastCycle = cycle;
        seedBurst();
      }

      c.clearRect(0, 0, w, h);

      // ── Composition (hero coordinates → canvas) ──
      let cx: number, cy: number, rx: number, ry: number, iconS: number;
      if (small) {
        cx = w * 0.52;
        cy = 64 + w * 0.36;
        rx = w * 0.34;
        ry = w * 0.25;
        iconS = Math.max(13, w * 0.045);
      } else {
        const fx = heroW < 1000 ? 0.755 : 0.735;
        rx = Math.min(heroW * (heroW < 1000 ? 0.175 : 0.2), h * 0.38);
        ry = Math.min(h * 0.31, rx * 0.97);
        cx = heroW * fx - offX + pointer.x * 10;
        cy = h * 0.5 + pointer.y * 8;
        iconS = clamp(rx * 0.15, 18, 44);
      }
      const coreR = rx * (small ? 0.38 : 0.42);
      const labels = !small;
      // Text scales gently with the composition (12px on laptops, up to 16px on large screens).
      const fs = Math.round(clamp(rx / 24, 12, 16));
      const captions = !small;

      // Burst timeline.
      const conv = t >= CONVERGE_AT && t < BURST_AT + 0.2 ? ease((t - CONVERGE_AT) / (BURST_AT - CONVERGE_AT)) : 0;
      const bp = clamp((t - BURST_AT) / BURST_FOR); // 0..1 during the burst
      const bursting = t >= BURST_AT && bp < 1;
      const flash = bursting ? Math.max(0, 1 - bp / 0.35) : 0;
      const coreBoost = Math.max(conv * 0.6, flash);

      // ── Dust ──
      for (const p of dust) {
        if (!reduced) {
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + p.vy * dt + 1) % 1;
        }
        const tw = 0.3 + 0.35 * Math.sin(T * 1.3 + p.tw);
        c.fillStyle = `rgba(${MINT},${(tw * 0.5).toFixed(3)})`;
        c.beginPath();
        c.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        c.fill();
      }

      // Node positions.
      const pos = NODES.map((n) => {
        const r = (n.angle * Math.PI) / 180;
        return { x: cx + Math.cos(r) * rx, y: cy + Math.sin(r) * ry, ux: Math.cos(r), uy: Math.sin(r) };
      });
      const acts = NODES.map((n) => (reduced ? (n.kind === "ai" ? 1 : 0) : activation(t, n.start)));

      // ── Links (core → node) with resting beads and an idle pulse ──
      c.lineWidth = 1;
      NODES.forEach((n, i) => {
        const p = pos[i];
        const sx = cx + p.ux * coreR * 0.92;
        const sy = cy + p.uy * coreR * 0.92;
        const ex = p.x - p.ux * iconS * 1.25;
        const ey = p.y - p.uy * iconS * 1.25;
        const a = acts[i];
        c.strokeStyle = `rgba(${G},${(0.3 + a * 0.4 + conv * 0.3).toFixed(3)})`;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(ex, ey);
        c.stroke();
        for (const f of [0.33, 0.66]) {
          c.fillStyle = "rgba(200,215,215,0.55)";
          c.beginPath();
          c.arc(sx + (ex - sx) * f, sy + (ey - sy) * f, 2.2, 0, Math.PI * 2);
          c.fill();
        }
        if (!reduced) {
          const u = (T * 0.35 + i * 0.21) % 1;
          c.globalAlpha = 0.6 * Math.sin(u * Math.PI);
          c.drawImage(glow, sx + (ex - sx) * u - 5, sy + (ey - sy) * u - 5, 10, 10);
          c.globalAlpha = 1;
        }
      });

      // ── Energy streams ──
      c.globalCompositeOperation = "lighter";
      NODES.forEach((n, i) => {
        const p = pos[i];
        const sx = cx + p.ux * coreR * 0.7;
        const sy = cy + p.uy * coreR * 0.7;
        const ex = p.x - p.ux * iconS * 0.9;
        const ey = p.y - p.uy * iconS * 0.9;
        const len = Math.hypot(ex - sx, ey - sy);
        const nx = -(ey - sy) / len, ny = (ex - sx) / len;
        // Outbound (activation) and inbound (convergence before the burst).
        const out = reduced ? (n.kind === "ai" ? { reach: 1, alpha: 0.9 } : { reach: 0, alpha: 0 }) : beam(t, n.start);
        const inbound = conv > 0 ? { reach: conv, alpha: 1 - Math.max(0, (t - BURST_AT) / 0.2) } : null;
        for (const mode of [out, inbound]) {
          if (!mode || mode.alpha <= 0.01 || mode.reach <= 0.01) continue;
          const reverse = mode === inbound;
          filaments[i].forEach((f, k) => {
            const wob = Math.sin(T * f.sp + f.ph) * 0.5 + f.amp * 0.5;
            const mx = (sx + ex) / 2 + nx * len * 0.2 * wob;
            const my = (sy + ey) / 2 + ny * len * 0.2 * wob;
            // Fan out where the stream reaches the node.
            const spread = (k / 8 - 0.5) * iconS * 1.3;
            const fx2 = ex + nx * spread, fy2 = ey + ny * spread;
            const from = reverse ? 1 - mode.reach : 0;
            const to = reverse ? 1 : mode.reach;
            c.beginPath();
            for (let s = 0; s <= 18; s++) {
              const tt = from + ((to - from) * s) / 18;
              const [x, y] = qb(sx, sy, mx, my, fx2, fy2, tt);
              if (s) c.lineTo(x, y);
              else c.moveTo(x, y);
            }
            if (k === 0) {
              c.strokeStyle = `rgba(${G},${(mode.alpha * 0.16).toFixed(3)})`;
              c.lineWidth = 9;
              c.stroke();
            }
            c.strokeStyle = `rgba(${k % 2 ? MINT : G},${(mode.alpha * (k % 2 ? 0.4 : 0.6)).toFixed(3)})`;
            c.lineWidth = k === 0 ? 2.4 : k < 4 ? 1.4 : 0.9;
            c.stroke();
            // Travelling sparks along the filament.
            for (let q = 0; q < 2; q++) {
              let u = (T * (0.9 + f.sp * 0.25) + q * 0.5 + k * 0.13) % 1;
              if (reverse) u = 1 - u;
              if (u < from || u > to) continue;
              const [x, y] = qb(sx, sy, mx, my, fx2, fy2, u);
              c.globalAlpha = mode.alpha * 0.9;
              c.drawImage(glow, x - 4, y - 4, 8, 8);
              c.globalAlpha = 1;
            }
          });
        }
      });
      c.globalCompositeOperation = "source-over";

      // ── Core ──
      {
        const R = coreR * (1 + flash * 0.08);
        c.globalAlpha = 0.35 + coreBoost * 0.65;
        c.drawImage(softGlow, cx - R * 2.1, cy - R * 2.1, R * 4.2, R * 4.2);
        c.globalAlpha = 1;
        const fill = c.createRadialGradient(cx, cy, 0, cx, cy, R);
        fill.addColorStop(0, `rgba(${G},${(0.2 + coreBoost * 0.3).toFixed(3)})`);
        fill.addColorStop(1, `rgba(${G},0.03)`);
        c.fillStyle = fill;
        c.beginPath();
        c.arc(cx, cy, R, 0, Math.PI * 2);
        c.fill();

        // Orbit rings behind/around the core.
        for (let k = 0; k < 2; k++) {
          const ang = (k ? 0.42 : -0.28) + T * (k ? 0.07 : -0.05);
          c.save();
          c.translate(cx, cy);
          c.rotate(ang);
          c.beginPath();
          c.ellipse(0, 0, R * (k ? 1.42 : 1.28), R * (k ? 0.42 : 0.55), 0, 0, Math.PI * 2);
          c.strokeStyle = `rgba(${G},${(0.22 + coreBoost * 0.25).toFixed(3)})`;
          c.lineWidth = 1;
          c.stroke();
          const b = T * (k ? 0.9 : 0.6) + k * 2;
          c.fillStyle = k === 0 ? `rgba(${CORAL},0.85)` : "rgba(210,225,220,0.75)";
          c.beginPath();
          c.arc(Math.cos(b) * R * (k ? 1.42 : 1.28), Math.sin(b) * R * (k ? 0.42 : 0.55), k === 0 ? 2.2 : 2.6, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }

        // Wireframe crystal.
        const ry2 = T * 0.22 + pointer.x * 0.15;
        const rx2 = -0.3 + pointer.y * 0.1;
        const cY = Math.cos(ry2), sY = Math.sin(ry2), cX = Math.cos(rx2), sX = Math.sin(rx2);
        for (let i = 0; i < corePts.length; i++) {
          const p = corePts[i];
          const x1 = p.x * cY + p.z * sY;
          const z1 = -p.x * sY + p.z * cY;
          const y2 = p.y * cX - z1 * sX;
          const z2 = p.y * sX + z1 * cX;
          const persp = 3 / (3 - z2);
          cpx[i] = cx + x1 * R * persp * 0.92;
          cpy[i] = cy + y2 * R * persp * 0.92;
          cpz[i] = z2;
        }
        c.lineWidth = 1;
        c.beginPath();
        for (const [i, j] of coreEdges) {
          if (cpz[i] + cpz[j] < -0.4) continue;
          c.moveTo(cpx[i], cpy[i]);
          c.lineTo(cpx[j], cpy[j]);
        }
        c.strokeStyle = `rgba(${G},${(0.6 + coreBoost * 0.35).toFixed(3)})`;
        c.stroke();
        c.beginPath();
        for (const [i, j] of coreEdges) {
          if (cpz[i] + cpz[j] >= -0.4) continue;
          c.moveTo(cpx[i], cpy[i]);
          c.lineTo(cpx[j], cpy[j]);
        }
        c.strokeStyle = `rgba(${G},0.14)`;
        c.stroke();
        for (let i = 0; i < corePts.length; i++) {
          const f = (cpz[i] + 1) / 2;
          c.fillStyle = `rgba(205,220,220,${(0.25 + f * 0.6).toFixed(3)})`;
          c.beginPath();
          c.arc(cpx[i], cpy[i], 1.6 + f * 2.4, 0, Math.PI * 2);
          c.fill();
        }

        // Inner triangle: flips over during the burst.
        const flip = Math.PI * (cycle + ease((t - BURST_AT) / 0.9));
        const tr = R * 0.36;
        c.save();
        c.translate(cx, cy);
        c.rotate(reduced ? 0 : flip);
        c.beginPath();
        c.moveTo(0, -tr);
        c.lineTo(tr * 0.92, tr * 0.6);
        c.lineTo(-tr * 0.92, tr * 0.6);
        c.closePath();
        const tg = c.createLinearGradient(0, -tr, 0, tr);
        tg.addColorStop(0, `rgba(${MINT},${(0.9).toFixed(2)})`);
        tg.addColorStop(1, `rgba(${G},${(0.75 + coreBoost * 0.25).toFixed(3)})`);
        c.fillStyle = tg;
        c.shadowColor = `rgba(${G},0.9)`;
        c.shadowBlur = 18 + coreBoost * 30;
        c.fill();
        c.restore();
      }

      // ── Burst: rays, sparks and a shock ring ──
      if (bursting) {
        c.globalCompositeOperation = "lighter";
        const e = easeOut(bp);
        const fade = 1 - ease((bp - 0.35) / 0.65);
        c.lineWidth = 1.2;
        for (const r of rays) {
          const inner = coreR * (0.5 + e * 0.4);
          const outer = coreR * (0.75 + r.l * (0.5 + e * 0.9));
          const ca = Math.cos(r.a), sa = Math.sin(r.a);
          c.strokeStyle = `rgba(${MINT},${(fade * 0.5 * r.w).toFixed(3)})`;
          c.beginPath();
          c.moveTo(cx + ca * inner, cy + sa * inner);
          c.lineTo(cx + ca * outer, cy + sa * outer);
          c.stroke();
        }
        for (const p of sparks) {
          const pe = easeOut(clamp((bp - p.d) / (1 - p.d)));
          if (pe <= 0) continue;
          const d = coreR * (0.6 + p.v * pe * 1.6);
          c.globalAlpha = (1 - pe) * 0.95;
          const s = 3 + p.s * 3;
          c.drawImage(glow, cx + Math.cos(p.a) * d - s / 2, cy + Math.sin(p.a) * d * 0.85 - s / 2, s, s);
        }
        c.globalAlpha = 1;
        for (const [scale, wid, al] of [[1, 1.4, 0.6], [0.7, 6, 0.14]] as const) {
          c.beginPath();
          c.arc(cx, cy, coreR * (1 + e * 2.6 * scale), 0, Math.PI * 2);
          c.lineWidth = wid;
          c.strokeStyle = `rgba(${G},${(al * (1 - e)).toFixed(3)})`;
          c.stroke();
        }
        if (flash > 0) {
          c.globalAlpha = flash * 0.9;
          c.drawImage(glow, cx - coreR * 1.1, cy - coreR * 1.1, coreR * 2.2, coreR * 2.2);
          c.globalAlpha = 1;
        }
        c.globalCompositeOperation = "source-over";
      }

      // ── Discipline nodes ──
      NODES.forEach((n, i) => {
        const p = pos[i];
        const a = Math.max(acts[i], conv * 0.35, flash * 0.6);
        const s = iconS * (1 + acts[i] * 0.18);
        if (a > 0.01) {
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = a * 0.75;
          c.drawImage(softGlow, p.x - s * 2.4, p.y - s * 2.4, s * 4.8, s * 4.8);
          c.globalAlpha = 1;
          c.globalCompositeOperation = "source-over";
        }
        // Activation rings.
        const ra = acts[i];
        if (ra > 0.01) {
          c.lineWidth = 1.2;
          c.strokeStyle = `rgba(${MINT},${(ra * 0.55).toFixed(3)})`;
          c.beginPath();
          c.arc(p.x, p.y, s * 1.55, 0, Math.PI * 2);
          c.stroke();
          const pulse = (T * 0.9) % 1;
          c.strokeStyle = `rgba(${G},${(ra * 0.45 * (1 - pulse)).toFixed(3)})`;
          c.beginPath();
          c.arc(p.x, p.y, s * (1.55 + pulse * 0.7), 0, Math.PI * 2);
          c.stroke();
        }
        c.save();
        c.translate(p.x, p.y);
        drawIcon(n.kind, s, a, T);
        c.restore();

        if (labels) {
          c.font = `500 ${fs}px ${font}`;
          c.textAlign = "center";
          c.textBaseline = "top";
          c.fillStyle = `rgba(255,255,255,${(0.72 + a * 0.28).toFixed(3)})`;
          // Keep the label inside the canvas on narrow layouts.
          const lw = c.measureText(n.label).width;
          c.fillText(n.label, clamp(p.x, lw / 2 + 8, w - lw / 2 - 8), p.y + s * 1.55 + 8);
        }

        // Caption with a short leader line.
        const ca = acts[i];
        if (captions && ca > 0.02) {
          c.font = `600 ${fs + 1}px ${font}`;
          const titleW = c.measureText(n.title).width;
          c.font = `400 ${fs}px ${font}`;
          const bodyW = Math.max(...n.body.map((l) => c.measureText(l).width));
          const boxW = Math.max(titleW, bodyW);
          const lineH = fs + 4;
          const boxH = lineH * (n.body.length + 1);
          const gap = s * 1.7 + 14;
          // Outward side if there is room inside the canvas, else below the label.
          let x: number, y: number, align: CanvasTextAlign;
          let side = true;
          if (p.ux > 0.2 && p.x + gap + boxW < w - 12) {
            x = p.x + gap; y = p.y - boxH / 2 - 4; align = "left";
          } else if (p.ux < -0.2 && p.x - gap - boxW > 12) {
            x = p.x - gap; y = p.y - boxH / 2 - 4; align = "right";
          } else {
            side = false;
            align = "left";
            x = clamp(p.x - boxW / 2, 12, w - boxW - 12);
            y = p.uy < 0 ? p.y - s * 1.6 - 14 - boxH : p.y + s * 1.55 + 30;
          }
          c.globalAlpha = ca;
          // Leader line from the node ring to the caption.
          const lx = align === "left" ? x - 6 : align === "right" ? x + 6 : x;
          if (side) {
            c.strokeStyle = `rgba(${MINT},0.6)`;
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(p.x + (align === "right" ? -1 : 1) * s * 1.55, p.y);
            c.lineTo(lx, y + 9);
            c.stroke();
          }
          c.textAlign = align;
          c.textBaseline = "top";
          c.font = `600 ${fs + 1}px ${font}`;
          c.fillStyle = "rgba(255,255,255,0.96)";
          c.fillText(n.title, x, y);
          c.font = `400 ${fs}px ${font}`;
          c.fillStyle = "rgba(226,236,232,0.8)";
          n.body.forEach((l, k) => c.fillText(l, x, y + lineH * (k + 1) + 2));
          c.globalAlpha = 1;
        }
      });
    };

    // ~30 fps is visually identical for this motion and halves the cost.
    const FRAME_MS = 1000 / 30;
    let raf = 0;
    let last = performance.now();
    let clock = 0; // seconds of animation actually shown (pauses when hidden)
    let running = false;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 1) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (menuEl && !menuEl.inert) return;
      clock += dt;
      draw(clock, dt);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    draw(clock, 0);
    canvas.style.opacity = "1";
    // Redraw once the web font is ready so labels use it.
    document.fonts?.ready.then(() => {
      if (!running) draw(clock, 0);
    });

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    const onResize = () => {
      resize();
      if (!running) draw(clock, 0);
    };
    window.addEventListener("resize", onResize);
    if (!reduced && !small) window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none opacity-0 transition-opacity duration-[1200ms] ${className}`}
    />
  );
}

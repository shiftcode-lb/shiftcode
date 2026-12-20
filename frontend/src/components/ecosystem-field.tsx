"use client";

import { useEffect, useRef } from "react";

/**
 * Live layer of the hero: the "intelligence ecosystem" (after the reference film).
 *
 * A glass crystal core is linked to five disciplines: AI, Software Engineering,
 * Cybersecurity, Automation and Academy. On a 10-second loop, a bundle of energy
 * streams reaches each discipline in turn; it lights up inside a glowing disc and
 * shows its caption. Then every stream flows back, the core bursts into light, the
 * disciplines link up with each other, and the loop settles back to rest.
 *
 * - Plain 2D canvas, no library. Heavy, static artwork (shield, cubes, metal
 *   balls, glows) is pre-rendered to sprites on resize; frames only compose.
 * - ~30 fps; pauses offscreen, in a hidden tab, and while the menu is open.
 * - prefers-reduced-motion: one still frame. Decorative: aria-hidden.
 */

const G = "34,197,94"; // brand green #22C55E
const MINT = "134,239,172"; // light tint of the brand green
const PALE = "214,255,228";
const LOOP = 10;

type Kind = "ai" | "software" | "security" | "automation" | "academy";
type NodeDef = {
  kind: Kind;
  label: string;
  title: string;
  body: string[];
  ox: number; // offset from the core, in core radii (proportions of the reference)
  oy: number;
  size: number; // icon radius, in core radii
  start: number; // activation time in the loop (s)
};
const NODES: NodeDef[] = [
  { kind: "ai", label: "AI", title: "AI —", body: ["Intelligence that", "learns and adapts."], ox: 2.36, oy: -2.0, size: 0.64, start: 1.1 },
  { kind: "software", label: "Software Engineering", title: "Software Engineering —", body: ["Systems that turn", "ideas into products."], ox: 3.95, oy: -0.12, size: 0.66, start: 2.5 },
  { kind: "security", label: "Cybersecurity", title: "Cybersecurity —", body: ["Security built into", "every layer."], ox: 2.42, oy: 1.95, size: 0.64, start: 3.9 },
  { kind: "automation", label: "Automation", title: "Automation —", body: ["Workflows designed", "to move smarter."], ox: -2.5, oy: 1.85, size: 0.7, start: 5.2 },
  { kind: "academy", label: "Academy", title: "Academy —", body: ["Learning and education", "through continuous growth."], ox: -2.35, oy: -1.35, size: 0.52, start: 6.5 },
];
// After the burst the disciplines link up with each other (as in the reference).
const WEB: [number, number][] = [[0, 2], [3, 2], [1, 2], [0, 1], [4, 3]];

const ACTIVE_FOR = 1.6;
const CONVERGE_AT = 7.9;
const BURST_AT = 8.35;
const SETTLE_AT = 9.45;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const easeOut = (v: number) => 1 - (1 - clamp(v)) ** 3;
const rnd = (seed: number) => {
  // Deterministic pseudo-random, so the artwork is identical on every load.
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};

function activation(t: number, start: number) {
  const u = t - start;
  if (u < 0.15 || u > ACTIVE_FOR) return 0;
  if (u < 0.55) return ease((u - 0.15) / 0.4);
  if (u < ACTIVE_FOR - 0.35) return 1;
  return 1 - ease((u - (ACTIVE_FOR - 0.35)) / 0.35);
}
/** Outbound stream: starts slightly before the node lights, reaches it, then fades. */
function outStream(t: number, start: number) {
  const u = t - start + 0.35;
  if (u < 0 || u > ACTIVE_FOR) return { reach: 0, alpha: 0 };
  return { reach: easeOut(u / 0.55), alpha: u > ACTIVE_FOR - 0.45 ? 1 - (u - (ACTIVE_FOR - 0.45)) / 0.45 : 1 };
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
function knn(pts: { x: number; y: number; z?: number }[], k: number) {
  const out: [number, number][] = [];
  const seen = new Set<string>();
  const nb: number[][] = pts.map(() => []);
  pts.forEach((p, i) => {
    const near = pts
      .map((q, j) => ({ j, d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + ((p.z ?? 0) - (q.z ?? 0)) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, k);
    for (const { j } of near) {
      nb[i].push(j);
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push([i, j]);
      }
    }
  });
  return { edges: out, nb };
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}
function radialSprite(size: number, stops: [number, string][]) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}
function metalBall(size: number) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d")!;
  const r = size / 2;
  const grad = g.createRadialGradient(r * 0.7, r * 0.62, r * 0.08, r, r, r);
  grad.addColorStop(0, "#f4f8f8");
  grad.addColorStop(0.32, "#c3ccd0");
  grad.addColorStop(0.75, "#66737b");
  grad.addColorStop(1, "rgba(38,48,56,0.95)");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(r, r, r * 0.96, 0, Math.PI * 2);
  g.fill();
  return c;
}

/** Shield outline, scaled by s (classic heater shield). */
function shieldPath(g: CanvasRenderingContext2D, s: number) {
  g.beginPath();
  g.moveTo(0, -s * 0.94);
  g.bezierCurveTo(s * 0.32, -s * 0.78, s * 0.62, -s * 0.8, s * 0.88, -s * 0.86);
  g.bezierCurveTo(s * 0.92, -s * 0.2, s * 0.8, s * 0.5, 0, s * 1.04);
  g.bezierCurveTo(-s * 0.8, s * 0.5, -s * 0.92, -s * 0.2, -s * 0.88, -s * 0.86);
  g.bezierCurveTo(-s * 0.62, -s * 0.8, -s * 0.32, -s * 0.78, 0, -s * 0.94);
  g.closePath();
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
    const R0 = rnd(7);

    // ── Static geometry (unit space) ────────────────────────────────────────
    const corePts = fibonacciSphere(42);
    const { edges: coreEdges, nb: coreNb } = knn(corePts, 4);
    const nC = corePts.length;
    const cpx = new Float32Array(nC), cpy = new Float32Array(nC), cpz = new Float32Array(nC);
    // Sparkles inside the crystal body.
    const sparkles = Array.from({ length: 34 }, () => ({ x: (R0() - 0.5) * 1.4, y: (R0() - 0.5) * 1.4, ph: R0() * 6.28 }));

    // AI: three rings of nodes plus a few metal balls on the rim.
    const aiPts: { x: number; y: number; metal: boolean; ph: number }[] = [];
    for (const [n, r] of [[12, 1], [9, 0.64], [5, 0.3]] as const) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (r === 1 ? 0.13 : r === 0.64 ? 0.4 : 0.9) + (R0() - 0.5) * 0.18;
        const rr = r * (0.94 + R0() * 0.1);
        aiPts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr * 0.96, metal: r === 1 && i % 4 === 1, ph: R0() * 6.28 });
      }
    }
    const aiEdges = knn(aiPts, 4).edges;
    for (let i = 0; i < 6; i++) aiEdges.push([Math.floor(R0() * 12), 12 + Math.floor(R0() * 14)]);

    // Shield mesh (points inside the face) for the lit state.
    const shieldMesh: { x: number; y: number }[] = [];
    {
      const probe = makeCanvas(4, 4).getContext("2d")!;
      shieldPath(probe, 0.74);
      while (shieldMesh.length < 46) {
        const x = (R0() - 0.5) * 1.6, y = (R0() - 0.5) * 2;
        if (probe.isPointInPath(x, y)) shieldMesh.push({ x, y });
      }
    }
    const shieldEdges = knn(shieldMesh, 3).edges;

    // Circuit segments for Software Engineering (unit space).
    const circuit = Array.from({ length: 26 }, () => {
      const vertical = R0() < 0.6;
      return { vertical, x: (R0() - 0.5) * 0.7, y: (R0() - 0.5) * 1.3, l: 0.15 + R0() * 0.5, ph: R0() * 6.28 };
    });
    const dataLines = Array.from({ length: 7 }, (_, i) => ({ y: -0.35 + i * 0.12 + (R0() - 0.5) * 0.04, l: 0.6 + R0() * 0.7, sp: 0.6 + R0() }));

    // Burst and aftermath.
    const rays = Array.from({ length: 220 }, () => ({ a: 0, l: 0, w: 0 }));
    const sparks = Array.from({ length: 170 }, () => ({ a: 0, v: 0, s: 0, d: 0 }));
    const seedBurst = () => {
      for (const r of rays) {
        r.a = Math.random() * Math.PI * 2;
        r.l = 0.12 + Math.random() * 0.45;
        r.w = 0.5 + Math.random();
      }
      for (const p of sparks) {
        p.a = Math.random() * Math.PI * 2;
        p.v = 0.5 + Math.random() * 3.2;
        p.s = 0.6 + Math.random() * 1.6;
        p.d = Math.random() * 0.2;
      }
    };
    seedBurst();

    // Bokeh dust: small sharp motes plus a few large soft ones.
    const dust = Array.from({ length: 80 }, (_, i) => ({
      x: R0(), y: R0(), r: i < 14 ? 4 + R0() * 9 : 0.5 + R0() * 1.4, soft: i < 14,
      vx: -0.002 - R0() * 0.004, vy: -0.001 - R0() * 0.003, tw: R0() * 6.28,
    }));

    // Stream filaments for each discipline.
    const filaments = NODES.map(() =>
      Array.from({ length: 12 }, () => ({ amp: 0.4 + R0() * 0.9, fr: 1 + R0() * 2.2, ph: R0() * 6.28, sp: 1.2 + R0() * 2, off: R0() - 0.5 })),
    );

    const menuEl = document.getElementById("site-menu") as (HTMLElement & { inert: boolean }) | null;

    // ── Layout and sprites (rebuilt on resize) ──────────────────────────────
    let w = 0, h = 0, dpr = 1;
    let lite = false; // set when the device cannot keep up
    let slowFrames = 0;
    let cx = 0, cy = 0, R = 60, fs = 13, DX = 60, DY = 60, IS = 1; // IS: icon scale
    // Hero copy as line boxes (canvas coordinates), so nothing is ever drawn over the text.
    let textRects: { l: number; t: number; r: number; b: number }[] = [];
    let glow: HTMLCanvasElement, soft: HTMLCanvasElement, ballS: HTMLCanvasElement;
    const art: Partial<Record<Kind, { img: HTMLCanvasElement; ox: number; oy: number }>> = {};

    const buildSprites = () => {
      glow = radialSprite(64, [[0, `rgba(${PALE},1)`], [0.35, `rgba(${MINT},0.55)`], [1, `rgba(${G},0)`]]);
      soft = radialSprite(128, [[0, `rgba(${G},0.6)`], [0.5, `rgba(${G},0.18)`], [1, `rgba(${G},0)`]]);
      ballS = metalBall(48);

      // Shield (metal, bevelled, quadrants, mesh, circular network halo).
      {
        const s = NODES[2].size * R;
        const W = s * 3, H = s * 3;
        const img = makeCanvas(W * dpr, H * dpr);
        const g = img.getContext("2d")!;
        g.scale(dpr, dpr);
        g.translate(W / 2, H / 2);
        // Halo network around the shield.
        const r2 = rnd(11);
        const halo = Array.from({ length: 46 }, () => {
          const a = r2() * Math.PI * 2, rr = s * (1.08 + r2() * 0.3);
          return { x: Math.cos(a) * rr, y: Math.sin(a) * rr };
        });
        g.strokeStyle = "rgba(200,215,220,0.16)";
        g.lineWidth = 0.6;
        g.beginPath();
        for (const [i, j] of knn(halo, 3).edges) {
          g.moveTo(halo[i].x, halo[i].y);
          g.lineTo(halo[j].x, halo[j].y);
        }
        g.stroke();
        g.fillStyle = "rgba(220,230,232,0.35)";
        for (const p of halo) {
          g.beginPath();
          g.arc(p.x, p.y, 0.9, 0, Math.PI * 2);
          g.fill();
        }
        // Rim
        shieldPath(g, s);
        const rim = g.createLinearGradient(-s, -s, s, s);
        rim.addColorStop(0, "#d9e0e3");
        rim.addColorStop(0.45, "#8b979e");
        rim.addColorStop(1, "#3c4851");
        g.fillStyle = rim;
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.4)";
        g.lineWidth = 1;
        g.stroke();
        // Inner bevel
        shieldPath(g, s * 0.86);
        g.fillStyle = "#26323b";
        g.fill();
        // Face with four quadrants
        g.save();
        shieldPath(g, s * 0.78);
        g.clip();
        const quad = (x: number, y: number, ww: number, hh: number, a: string, b: string) => {
          const gr = g.createLinearGradient(x, y, x + ww, y + hh);
          gr.addColorStop(0, a);
          gr.addColorStop(1, b);
          g.fillStyle = gr;
          g.fillRect(x, y, ww, hh);
        };
        const sx = s * 0.04, sy = s * 0.06;
        quad(-s, -s, s + sx, s + sy, "#56646d", "#3d4952");
        quad(sx, -s, s, s + sy, "#c7d0d4", "#98a4aa");
        quad(-s, sy, s + sx, s * 1.2, "#cfd7da", "#a2adb3");
        quad(sx, sy, s, s * 1.2, "#47545d", "#2f3a42");
        // Mesh overlay
        g.strokeStyle = "rgba(235,242,243,0.26)";
        g.lineWidth = 0.6;
        g.beginPath();
        for (const [i, j] of shieldEdges) {
          g.moveTo(shieldMesh[i].x * s, shieldMesh[i].y * s);
          g.lineTo(shieldMesh[j].x * s, shieldMesh[j].y * s);
        }
        g.stroke();
        g.fillStyle = "rgba(240,246,246,0.55)";
        for (const p of shieldMesh) {
          g.beginPath();
          g.arc(p.x * s, p.y * s, 0.9, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
        shieldPath(g, s * 0.78);
        g.strokeStyle = "rgba(0,0,0,0.35)";
        g.lineWidth = 1;
        g.stroke();
        art.security = { img, ox: W / 2, oy: H / 2 };
      }

      // Software Engineering: an isometric cluster of translucent cubes.
      {
        const s = NODES[1].size * R;
        const W = s * 3, H = s * 3;
        const img = makeCanvas(W * dpr, H * dpr);
        const g = img.getContext("2d")!;
        g.scale(dpr, dpr);
        g.translate(W / 2, H / 2 + s * 0.15);
        const e = s * 0.3;
        const r3 = rnd(23);
        const cubes: { i: number; j: number; k: number }[] = [];
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          if (r3() < 0.22) continue;
          const hgt = 1 + Math.floor(r3() * 2.4);
          for (let k = 0; k < hgt; k++) cubes.push({ i, j, k });
        }
        cubes.sort((a, b) => a.i + a.j - (b.i + b.j) || a.k - b.k);
        for (const { i, j, k } of cubes) {
          const x = (i - j) * e * 0.87;
          const y = (i + j - 3) * e * 0.5 - k * e;
          const top = [[x, y - e * 0.5], [x + e * 0.87, y], [x, y + e * 0.5], [x - e * 0.87, y]];
          const face = (pts: number[][], col: string) => {
            g.beginPath();
            pts.forEach(([px, py], n) => (n ? g.lineTo(px, py) : g.moveTo(px, py)));
            g.closePath();
            g.fillStyle = col;
            g.fill();
            g.strokeStyle = `rgba(${MINT},0.3)`;
            g.lineWidth = 0.6;
            g.stroke();
          };
          face([[x - e * 0.87, y], [x, y + e * 0.5], [x, y + e * 1.5], [x - e * 0.87, y + e]], "rgba(70,84,94,0.72)");
          face([[x + e * 0.87, y], [x, y + e * 0.5], [x, y + e * 1.5], [x + e * 0.87, y + e]], "rgba(44,55,64,0.78)");
          face(top, "rgba(128,143,152,0.62)");
        }
        art.software = { img, ox: W / 2, oy: H / 2 };
      }
    };

    const measureText = () => {
      const box = canvas.getBoundingClientRect();
      const content = document.querySelector(".hero-exit-content");
      const out: typeof textRects = [];
      if (!content) return out;
      const range = document.createRange();
      const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent?.trim()) continue;
        range.selectNodeContents(n);
        for (const r of Array.from(range.getClientRects())) {
          if (r.width > 0) out.push({ l: r.left - box.left, t: r.top - box.top, r: r.right - box.left, b: r.bottom - box.top });
        }
      }
      for (const el of Array.from(content.querySelectorAll("a, button"))) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) out.push({ l: r.left - box.left, t: r.top - box.top, r: r.right - box.left, b: r.bottom - box.top });
      }
      return out;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      small = window.matchMedia("(max-width: 767px)").matches;
      dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // The ecosystem spans -3.3R … +4.7R horizontally and about ±2.8R vertically.
      const right = (k: number) => 3.95 * k + 0.98;
      const left = (k: number) => 2.5 * k + 0.98;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72;
      textRects = [];
      if (small) {
        // Fits between the header and where the hero copy starts (header + 70vw).
        const room = w * 0.7 - 14; // vertical space; the ecosystem spans about 5.75R
        const kx = 1.12;
        R = Math.min((w - 12) / (right(kx) + left(kx) + 0.3), room / 5.75);
        cx = w / 2 + ((left(kx) + 0.3 - right(kx)) / 2) * R;
        cy = header + 4 + 2.75 * R;
        DX = R * kx;
        DY = R;
        IS = 1;
      } else {
        IS = 1.18; // larger icons, to balance the long links
        // Desktop: spread as wide and as tall as the hero allows. The core sits beside
        // the copy; the disciplines reach out into all the free space (including the
        // gaps beside the shorter lines of copy), never over the text itself.
        textRects = measureText();
        fs = Math.round(clamp(h * 0.0155, 11, 15));
        R = clamp(Math.min(Math.min(h, window.innerHeight) * 0.095, w * 0.055), 34, 104);
        // Lay out against the visible screen, in case the hero is taller than it.
        const vh = Math.min(h, window.innerHeight);
        const top = header + 18, bottom = vh - 44, edge = w - 22;
        cy = (top - 18 + vh) / 2;
        const pad = 16;
        const hits = (l: number, t: number, r: number, b: number) =>
          l < 8 || textRects.some((q) => l < q.r + pad && r > q.l - pad && t < q.b + pad && b > q.t - pad);
        // Vertical reach: AI (top) and Cybersecurity with its label (bottom) stay inside.
        const dy = Math.min((cy - top - 0.78 * R * IS) / 2.0, (bottom - cy - 1.1 * R * IS - fs - 22) / 1.95);
        let best = -1;
        for (let x = edge - 1.05 * R * IS - 3.95 * R; x > w * 0.2; x -= 6) {
          const dx = Math.min((edge - 1.05 * R * IS - x) / 3.95, 2.8 * R);
          if (dx < R) continue;
          if (hits(x - 1.6 * R, cy - 1.3 * R, x + 1.6 * R, cy + 1.3 * R)) continue;
          let ok = true;
          for (const n of NODES) {
            const nx = x + n.ox * dx, ny = cy + n.oy * dy, s2 = n.size * R * IS * 1.3;
            const lw = n.label.length * fs * 0.32;
            if (hits(nx - Math.max(s2, lw), ny - s2, nx + Math.max(s2, lw), ny + s2 + fs + 16)) ok = false;
            // The link to the core must not cross the copy either.
            for (let k = 1; k < 8 && ok; k++) {
              const lx = x + (nx - x) * (k / 8), ly = cy + (ny - cy) * (k / 8);
              if (hits(lx - 3, ly - 3, lx + 3, ly + 3)) ok = false;
            }
            if (!ok) break;
          }
          if (ok && dx > best) {
            best = dx;
            cx = x;
          }
        }
        if (best > 0) {
          DX = best;
          DY = Math.max(R, dy);
        } else {
          // Very tight layouts: the compact arrangement beside the copy.
          const textRight = Math.max(w * 0.5, ...textRects.map((q) => q.r));
          const avail = w - textRight - 22;
          const kx = clamp((avail / R - 1.96) / 6.45, 0.8, 1.2);
          R = Math.min(R, avail / (right(kx) + left(kx)));
          cx = textRight + 10 + left(kx) * R;
          DX = R * kx;
          DY = R;
        }
      }
      fs = Math.round(clamp(R * 0.155, 11, 15));
      buildSprites();
    };
    resize();

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    // ── Drawing helpers ─────────────────────────────────────────────────────
    const ball = (x: number, y: number, r: number, alpha = 1) => {
      c.globalAlpha = alpha;
      c.drawImage(ballS, x - r, y - r, r * 2, r * 2);
      c.globalAlpha = 1;
    };
    const glowAt = (x: number, y: number, r: number, alpha: number) => {
      c.globalAlpha = alpha;
      c.drawImage(glow, x - r, y - r, r * 2, r * 2);
      c.globalAlpha = 1;
    };
    /** Lit disc behind an active discipline. */
    const disc = (x: number, y: number, r: number, a: number, petals = false, arc = false) => {
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = a * 0.8;
      c.drawImage(soft, x - r * 1.9, y - r * 1.9, r * 3.8, r * 3.8);
      c.globalAlpha = 1;
      const fill = c.createRadialGradient(x, y, r * 0.2, x, y, r);
      fill.addColorStop(0, `rgba(${G},${(0.06 * a).toFixed(3)})`);
      fill.addColorStop(0.85, `rgba(${G},${(0.2 * a).toFixed(3)})`);
      fill.addColorStop(1, `rgba(${MINT},${(0.42 * a).toFixed(3)})`);
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = `rgba(${PALE},${(0.85 * a).toFixed(3)})`;
      c.lineWidth = 1.6;
      c.stroke();
      if (petals) {
        // Ring of light "petals" just inside the rim.
        for (let i = 0; i < 30; i++) {
          const ang = (i / 30) * Math.PI * 2;
          const r1 = r * 0.7, r2 = r * (0.92 + (i % 3) * 0.03);
          c.strokeStyle = `rgba(${PALE},${(0.55 * a).toFixed(3)})`;
          c.lineWidth = r * 0.07;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1);
          c.lineTo(x + Math.cos(ang) * r2, y + Math.sin(ang) * r2);
          c.stroke();
        }
        c.lineCap = "butt";
      }
      if (arc) {
        c.strokeStyle = `rgba(${MINT},${(0.6 * a).toFixed(3)})`;
        c.lineWidth = r * 0.07;
        c.beginPath();
        c.arc(x, y, r * 1.12, -Math.PI * 0.62, Math.PI * 0.62);
        c.stroke();
      }
      c.globalCompositeOperation = "source-over";
    };

    const drawAI = (x: number, y: number, s: number, a: number, T: number) => {
      const px = (p: { x: number; ph: number }) => x + (p.x + Math.sin(T * 1.3 + p.ph) * 0.015) * s;
      const py = (p: { y: number; ph: number }) => y + (p.y + Math.cos(T * 1.1 + p.ph) * 0.015) * s;
      c.lineWidth = 0.9;
      c.strokeStyle = `rgba(${MINT},${(0.38 + a * 0.4).toFixed(3)})`;
      c.beginPath();
      for (const [i, j] of aiEdges) {
        c.moveTo(px(aiPts[i]), py(aiPts[i]));
        c.lineTo(px(aiPts[j]), py(aiPts[j]));
      }
      c.stroke();
      c.globalCompositeOperation = "lighter";
      for (const p of aiPts) if (!p.metal) glowAt(px(p), py(p), s * (0.09 + a * 0.04), 0.75 + a * 0.25);
      c.globalCompositeOperation = "source-over";
      for (const p of aiPts) if (p.metal) ball(px(p), py(p), s * 0.075);
      c.fillStyle = "#ffffff";
      c.font = `700 ${Math.round(s * 0.42)}px ${font}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("AI", x, y + 1);
    };

    const drawSoftware = (x: number, y: number, s: number, a: number, T: number) => {
      const sp = art.software!;
      c.drawImage(sp.img, x - sp.ox, y - sp.oy, sp.img.width / dpr, sp.img.height / dpr);
      c.globalCompositeOperation = "lighter";
      // Data lines feeding in from the left.
      for (const d of dataLines) {
        const yy = y + d.y * s;
        c.strokeStyle = `rgba(${MINT},${(0.22 + a * 0.45).toFixed(3)})`;
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(x - d.l * s - s * 0.3, yy);
        c.lineTo(x + s * 0.1, yy);
        c.stroke();
        const u = (T * d.sp) % 1;
        glowAt(x - d.l * s - s * 0.3 + (d.l * s + s * 0.4) * u, yy, 2.5 + a * 2, 0.5 + a * 0.5);
      }
      // Neon circuitry, bright when lit.
      for (const k of circuit) {
        const flick = 0.5 + 0.5 * Math.sin(T * 4 + k.ph);
        const al = (0.25 + a * 0.7) * (0.4 + flick * 0.6);
        c.strokeStyle = `rgba(${a > 0.3 ? PALE : MINT},${al.toFixed(3)})`;
        c.lineWidth = 0.9 + a * 0.6;
        c.beginPath();
        const x0 = x + k.x * s, y0 = y + k.y * s;
        if (k.vertical) {
          c.moveTo(x0, y0);
          c.lineTo(x0, y0 + k.l * s);
        } else {
          c.moveTo(x0, y0);
          c.lineTo(x0 + k.l * s * (a > 0.3 ? 1.6 : 1), y0);
        }
        c.stroke();
      }
      if (a > 0.02) glowAt(x, y, s * 0.9, a * 0.5);
      c.globalCompositeOperation = "source-over";
    };

    const drawSecurity = (x: number, y: number, s: number, a: number, T: number) => {
      const sp = art.security!;
      c.drawImage(sp.img, x - sp.ox, y - sp.oy, sp.img.width / dpr, sp.img.height / dpr);
      if (a > 0.02) {
        c.save();
        c.translate(x, y);
        shieldPath(c, s * 0.78);
        c.clip();
        c.globalCompositeOperation = "lighter";
        c.fillStyle = `rgba(${G},${(0.32 * a).toFixed(3)})`;
        c.fillRect(-s, -s, s * 2, s * 2.2);
        c.strokeStyle = `rgba(${PALE},${(0.55 * a).toFixed(3)})`;
        c.lineWidth = 0.8;
        c.beginPath();
        for (const [i, j] of shieldEdges) {
          c.moveTo(shieldMesh[i].x * s, shieldMesh[i].y * s);
          c.lineTo(shieldMesh[j].x * s, shieldMesh[j].y * s);
        }
        c.stroke();
        for (const [n, p] of shieldMesh.entries()) {
          const tw = 0.6 + 0.4 * Math.sin(T * 3 + n);
          glowAt(p.x * s, p.y * s, 3 + a * 2, a * tw);
        }
        c.restore();
        c.globalCompositeOperation = "source-over";
      }
    };

    const drawAutomation = (x: number, y: number, s: number, a: number, T: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(-0.22);
      // Particle trails streaming out to the left.
      c.globalCompositeOperation = "lighter";
      for (let k = 0; k < 7; k++) {
        const yy = (-0.25 + k * 0.09) * s;
        c.strokeStyle = `rgba(${MINT},${(0.12 + a * 0.2).toFixed(3)})`;
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(-s * 0.4, yy);
        c.lineTo(-s * 1.35, yy);
        c.stroke();
        for (let q = 0; q < 3; q++) {
          const u = (T * (0.5 + k * 0.07) + q / 3 + k * 0.13) % 1;
          glowAt(-s * 0.4 - u * s * 0.95, yy, 1.8 + a * 1.4, (1 - u) * (0.7 + a * 0.3));
        }
      }
      c.globalCompositeOperation = "source-over";
      // Twisted ribbon loop (∞) with a band that turns as it travels.
      const N = 90;
      const pts: { x: number; y: number; w: number; f: number }[] = [];
      for (let i = 0; i <= N; i++) {
        const u = (i / N) * Math.PI * 2;
        const den = 1 + Math.sin(u) ** 2;
        const twist = Math.cos(u * 1.5 + T * 1.2);
        pts.push({
          x: (s * 1.05 * Math.cos(u)) / den,
          y: (s * 0.95 * Math.sin(u) * Math.cos(u)) / den + Math.sin(u) * s * 0.12,
          w: s * (0.05 + 0.2 * Math.abs(twist)),
          f: Math.abs(twist),
        });
      }
      for (let b = 0; b < 4; b++) {
        c.beginPath();
        for (let i = 0; i < N; i++) {
          const p = pts[i], q = pts[i + 1];
          if (Math.min(3, Math.floor(p.f * 4)) !== b) continue;
          const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len, ny = dx / len;
          c.moveTo(p.x + nx * p.w, p.y + ny * p.w);
          c.lineTo(q.x + nx * q.w, q.y + ny * q.w);
          c.lineTo(q.x - nx * q.w, q.y - ny * q.w);
          c.lineTo(p.x - nx * p.w, p.y - ny * p.w);
          c.closePath();
        }
        const f = (b + 0.5) / 4;
        c.fillStyle = `rgba(${f > 0.6 ? MINT : G},${(0.14 + f * 0.32 + a * 0.3).toFixed(3)})`;
        c.fill();
      }
      for (const side of [1, -1]) {
        c.beginPath();
        for (let i = 0; i < N; i++) {
          const p = pts[i], q = pts[i + 1];
          const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
          const xx = p.x - (dy / len) * p.w * side, yy = p.y + (dx / len) * p.w * side;
          if (i) c.lineTo(xx, yy);
          else c.moveTo(xx, yy);
        }
        c.strokeStyle = `rgba(${PALE},${(0.35 + a * 0.5).toFixed(3)})`;
        c.lineWidth = 0.8;
        c.stroke();
      }
      // Arrowheads riding the loop.
      for (const at of [0.18, 0.68]) {
        const i = Math.floor(((at + T * 0.05) % 1) * N);
        const p = pts[i], q = pts[Math.min(N, i + 2)];
        const ang = Math.atan2(q.y - p.y, q.x - p.x);
        c.save();
        c.translate(q.x, q.y);
        c.rotate(ang);
        c.beginPath();
        c.moveTo(s * 0.16, 0);
        c.lineTo(-s * 0.06, -s * 0.12);
        c.lineTo(-s * 0.06, s * 0.12);
        c.closePath();
        c.fillStyle = `rgba(${MINT},${(0.6 + a * 0.4).toFixed(3)})`;
        c.fill();
        c.restore();
      }
      if (a > 0.02) {
        c.globalCompositeOperation = "lighter";
        glowAt(0, 0, s * 1.1, a * 0.55);
        c.globalCompositeOperation = "source-over";
      }
      c.restore();
    };

    const drawAcademy = (x: number, y: number, s: number, a: number, T: number) => {
      const orbit = (k: number, front: boolean) => {
        const rot = [-0.35, 0.5, 1.35][k] + T * 0.12 * (k % 2 ? 1 : -1);
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        if (!front) {
          c.beginPath();
          c.ellipse(0, 0, s * 1.6, s * 0.56, 0, 0, Math.PI * 2);
          c.strokeStyle = `rgba(210,225,225,${(0.28 + a * 0.2).toFixed(3)})`;
          c.lineWidth = 0.8;
          c.stroke();
        }
        c.restore();
        const cr = Math.cos(rot), sr = Math.sin(rot);
        for (let b = 0; b < 2; b++) {
          const ang = T * (0.7 + k * 0.2) + b * Math.PI + k;
          if (Math.sin(ang) > 0 !== front) continue;
          const bx = Math.cos(ang) * s * 1.6, by = Math.sin(ang) * s * 0.56;
          ball(x + bx * cr - by * sr, y + bx * sr + by * cr, s * 0.1);
        }
      };
      for (let k = 0; k < 3; k++) orbit(k, false);
      // Open book in perspective: cover, then fanned pages.
      c.save();
      c.translate(x, y);
      c.transform(1, 0.1, -0.28, 0.82, 0, 0);
      c.beginPath();
      c.moveTo(-s * 1.0, s * 0.42);
      c.lineTo(s * 1.0, s * 0.42);
      c.lineTo(s * 1.02, s * 0.55);
      c.lineTo(-s * 1.02, s * 0.55);
      c.closePath();
      c.fillStyle = `rgba(${G},${(0.45 + a * 0.3).toFixed(3)})`;
      c.fill();
      for (const dir of [-1, 1] as const) {
        for (let p = 0; p < 6; p++) {
          const lift = p * s * 0.035;
          const spread = dir === 1 && a > 0.05 ? Math.sin(T * 2 + p * 0.5) * s * 0.08 * a : 0;
          c.beginPath();
          c.moveTo(0, s * 0.4 - lift * 0.3);
          c.quadraticCurveTo(dir * s * 0.45, s * 0.28 - lift, dir * (s * 0.95 - p * s * 0.03), s * 0.36 - lift);
          c.lineTo(dir * (s * 0.95 - p * s * 0.03) + spread, -s * 0.55 - lift);
          c.quadraticCurveTo(dir * s * 0.45, -s * 0.66 - lift, 0, -s * 0.48 - lift * 0.3);
          c.closePath();
          c.fillStyle = `rgba(${p === 5 ? PALE : MINT},${(p === 5 ? 0.22 + a * 0.2 : 0.06 + a * 0.05).toFixed(3)})`;
          c.fill();
          c.strokeStyle = `rgba(${PALE},${(0.25 + a * 0.4 + (p === 5 ? 0.2 : 0)).toFixed(3)})`;
          c.lineWidth = 0.7;
          c.stroke();
        }
      }
      c.restore();
      for (let k = 0; k < 3; k++) orbit(k, true);
      if (a > 0.02) {
        c.globalCompositeOperation = "lighter";
        glowAt(x, y, s * 0.9, a * 0.45);
        c.globalCompositeOperation = "source-over";
      }
    };

    const drawIcon = (kind: Kind, x: number, y: number, s: number, a: number, T: number) => {
      if (kind === "ai") drawAI(x, y, s, a, T);
      else if (kind === "software") drawSoftware(x, y, s, a, T);
      else if (kind === "security") drawSecurity(x, y, s, a, T);
      else if (kind === "automation") drawAutomation(x, y, s, a, T);
      else drawAcademy(x, y, s, a, T);
    };

    /** A bundle of wavy filaments between two points, revealed from `from` to `to`. */
    const bundle = (
      sx: number, sy: number, ex: number, ey: number, fil: (typeof filaments)[number],
      from: number, to: number, alpha: number, T: number, reverse: boolean, width: number,
    ) => {
      const len = Math.hypot(ex - sx, ey - sy) || 1;
      const nx = -(ey - sy) / len, ny = (ex - sx) / len;
      const SEG = 26;
      c.globalCompositeOperation = "lighter";
      const paths = [new Path2D(), new Path2D()]; // [bright strands, soft strands]
      const sparksAt: number[] = [];
      fil.forEach((f, k) => {
        if (lite && k % 2) return;
        const pt = (u: number) => {
          // Tight at the core, widest mid-way, fanning into the node.
          const env = Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5) * (0.55 + 0.45 * Math.sin(u * Math.PI));
          const wave = Math.sin(u * f.fr * Math.PI * 2 + T * f.sp * (reverse ? -1 : 1) + f.ph) * f.amp;
          const off = (wave * 0.6 + f.off * 1.4 * u) * width * env;
          return [sx + (ex - sx) * u + nx * off, sy + (ey - sy) * u + ny * off] as const;
        };
        const path = paths[k % 3 === 0 ? 0 : 1];
        for (let i = 0; i <= SEG; i++) {
          const u = from + ((to - from) * i) / SEG;
          const [x, y] = pt(u);
          if (i) path.lineTo(x, y);
          else path.moveTo(x, y);
        }
        for (let q = 0; q < 2; q++) {
          let u = (T * (0.55 + f.sp * 0.12) + q * 0.5 + k * 0.083) % 1;
          if (reverse) u = 1 - u;
          if (u < from || u > to) continue;
          const [x, y] = pt(u);
          sparksAt.push(x, y, 2.6 + (k % 3) * 0.8);
        }
      });
      c.strokeStyle = `rgba(${PALE},${(alpha * 0.55).toFixed(3)})`;
      c.lineWidth = 1.3;
      c.stroke(paths[0]);
      c.strokeStyle = `rgba(${MINT},${(alpha * 0.32).toFixed(3)})`;
      c.lineWidth = 0.8;
      c.stroke(paths[1]);
      for (let i = 0; i < sparksAt.length; i += 3) glowAt(sparksAt[i], sparksAt[i + 1], sparksAt[i + 2], alpha * 0.95);
      c.globalCompositeOperation = "source-over";
    };

    let lastCycle = -1;
    const draw = (T: number, dt: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const cycle = Math.floor(T / LOOP);
      const t = reduced ? 2.0 : T - cycle * LOOP; // still frame: AI lit
      if (cycle !== lastCycle) {
        lastCycle = cycle;
        seedBurst();
      }
      c.clearRect(0, 0, w, h);

      // Bokeh dust (whole canvas, drifting slowly up-left).
      c.globalCompositeOperation = "lighter";
      for (const [di, p] of dust.entries()) {
        if (lite && di % 2) continue;
        if (!reduced) {
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + p.vy * dt + 1) % 1;
        }
        if (p.soft) glowAt(p.x * w, p.y * h, p.r, 0.1 * (0.55 + 0.45 * Math.sin(T * 0.9 + p.tw)));
      }
      c.beginPath();
      for (const p of dust) {
        if (p.soft) continue;
        c.moveTo(p.x * w + p.r, p.y * h);
        c.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      }
      c.fillStyle = `rgba(${MINT},${(0.32 + 0.1 * Math.sin(T * 0.7)).toFixed(3)})`;
      c.fill();
      c.globalCompositeOperation = "source-over";

      // Timeline values.
      const conv = clamp((t - CONVERGE_AT) / (BURST_AT - CONVERGE_AT));
      const bp = clamp((t - BURST_AT) / 0.9);
      const bursting = t >= BURST_AT && t < BURST_AT + 1.4;
      const flash = t >= BURST_AT ? Math.max(0, 1 - (t - BURST_AT) / 0.35) : 0;
      const after = t >= BURST_AT ? 1 - ease((t - SETTLE_AT) / 0.5) : 0; // aftermath, then settle
      const allIn = t >= CONVERGE_AT ? Math.min(ease(conv * 1.2), 1 - ease((t - SETTLE_AT) / 0.5)) : 0;
      const zk = small ? 0.07 : 0.03; // gentle on desktop, where the layout fills the hero
      const zoom = reduced ? 1 : 1 + zk * ease((t - 7.2) / 1.6) - zk * ease((t - SETTLE_AT) / 0.55);

      c.save();
      const ox = pointer.x * 8, oy = pointer.y * 6;
      const CX = cx + ox, CY = cy + oy;
      c.translate(CX, CY);
      c.scale(zoom, zoom);
      c.translate(-CX, -CY);

      const pos = NODES.map((n) => ({ x: CX + n.ox * DX, y: CY + n.oy * DY, s: n.size * R * IS }));
      const acts = NODES.map((n) => (reduced ? (n.kind === "ai" ? 1 : 0) : activation(t, n.start)));

      // Links from the core to each discipline (with a soft glow under each line).
      NODES.forEach((n, i) => {
        const p = pos[i];
        const ang = Math.atan2(p.y - CY, p.x - CX);
        const sx = CX + Math.cos(ang) * R * 0.95, sy = CY + Math.sin(ang) * R * 0.95;
        const ex = p.x - Math.cos(ang) * p.s * 0.95, ey = p.y - Math.sin(ang) * p.s * 0.95;
        c.strokeStyle = `rgba(${G},0.14)`;
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(ex, ey);
        c.stroke();
        c.strokeStyle = `rgba(${MINT},${(0.55 + acts[i] * 0.4).toFixed(3)})`;
        c.lineWidth = 1.2;
        c.stroke();
        if (!reduced) {
          c.globalCompositeOperation = "lighter";
          const u = (T * 0.28 + i * 0.23) % 1;
          glowAt(sx + (ex - sx) * u, sy + (ey - sy) * u, 4, 0.8 * Math.sin(u * Math.PI));
          c.globalCompositeOperation = "source-over";
        }
      });

      // After the burst: the disciplines link up with each other.
      if (after > 0.01) {
        const k = ease((t - BURST_AT - 0.2) / 0.5) * after;
        c.lineWidth = 1;
        for (const [i, j] of WEB) {
          c.strokeStyle = `rgba(${MINT},${(0.4 * k).toFixed(3)})`;
          c.beginPath();
          c.moveTo(pos[i].x, pos[i].y);
          c.lineTo(pos[j].x, pos[j].y);
          c.stroke();
          c.globalCompositeOperation = "lighter";
          const u = (T * 0.4 + i * 0.3) % 1;
          glowAt(pos[i].x + (pos[j].x - pos[i].x) * u, pos[i].y + (pos[j].y - pos[i].y) * u, 3.5, k * 0.9);
          c.globalCompositeOperation = "source-over";
        }
      }

      // Energy bundles: outbound per discipline, then all flowing back into the core.
      NODES.forEach((n, i) => {
        const p = pos[i];
        const ang = Math.atan2(p.y - CY, p.x - CX);
        const sx = CX + Math.cos(ang) * R * 0.75, sy = CY + Math.sin(ang) * R * 0.75;
        const ex = p.x - Math.cos(ang) * p.s * 0.6, ey = p.y - Math.sin(ang) * p.s * 0.6;
        const o = reduced ? (n.kind === "ai" ? { reach: 1, alpha: 1 } : { reach: 0, alpha: 0 }) : outStream(t, n.start);
        if (o.alpha > 0.01 && o.reach > 0.01) bundle(sx, sy, ex, ey, filaments[i], 0, o.reach, o.alpha, T, false, R * 0.42);
        if (allIn > 0.01) bundle(sx, sy, ex, ey, filaments[i], 1 - Math.min(1, conv * 1.15), 1, allIn * 0.85, T, true, R * 0.42);
      });

      // ── Core ──
      {
        const boost = Math.max(conv * 0.7, flash, allIn * 0.35);
        const orbits = [
          { rx: 2.05, ry: 0.3, rot: -0.04 },
          { rx: 1.6, ry: 0.62, rot: 0.32 + T * 0.02 },
          { rx: 0.62, ry: 1.55, rot: -0.12 },
          { rx: 1.35, ry: 1.18, rot: 0.7 - T * 0.015 },
        ];
        const beads: { x: number; y: number; front: boolean; r: number }[] = [];
        for (const [k, o] of orbits.entries()) {
          c.save();
          c.translate(CX, CY);
          c.rotate(o.rot);
          c.beginPath();
          c.ellipse(0, 0, o.rx * R, o.ry * R, 0, 0, Math.PI * 2);
          c.strokeStyle = `rgba(210,225,226,${(0.22 + boost * 0.15).toFixed(3)})`;
          c.lineWidth = 0.9;
          c.stroke();
          c.restore();
          for (let b = 0; b < 2; b++) {
            const ang = T * (0.25 + k * 0.06) * (k % 2 ? -1 : 1) + b * Math.PI + k * 1.3;
            const ex = Math.cos(ang) * o.rx * R, ey = Math.sin(ang) * o.ry * R;
            const cr = Math.cos(o.rot), sr = Math.sin(o.rot);
            beads.push({ x: CX + ex * cr - ey * sr, y: CY + ex * sr + ey * cr, front: Math.sin(ang) > 0, r: R * (0.075 + (k === 0 ? 0.02 : 0)) });
          }
        }
        for (const b of beads) if (!b.front) ball(b.x, b.y, b.r, 0.75);

        // Glow and glass body.
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.5 + boost * 0.5;
        c.drawImage(soft, CX - R * 2.4, CY - R * 2.4, R * 4.8, R * 4.8);
        c.globalAlpha = 1;
        c.globalCompositeOperation = "source-over";
        const body = c.createRadialGradient(CX - R * 0.2, CY - R * 0.25, R * 0.1, CX, CY, R);
        body.addColorStop(0, `rgba(${G},${(0.16 + boost * 0.2).toFixed(3)})`);
        body.addColorStop(0.7, `rgba(${G},${(0.26 + boost * 0.2).toFixed(3)})`);
        body.addColorStop(1, `rgba(${MINT},${(0.5 + boost * 0.3).toFixed(3)})`);
        c.fillStyle = body;

        // Crystal vertices.
        const ry2 = T * 0.16 + pointer.x * 0.12;
        const rx2 = -0.28 + pointer.y * 0.08;
        const cY = Math.cos(ry2), sY = Math.sin(ry2), cX = Math.cos(rx2), sX = Math.sin(rx2);
        for (let i = 0; i < nC; i++) {
          const p = corePts[i];
          const x1 = p.x * cY + p.z * sY;
          const z1 = -p.x * sY + p.z * cY;
          const y2 = p.y * cX - z1 * sX;
          const z2 = p.y * sX + z1 * cX;
          const persp = 3.4 / (3.4 - z2);
          cpx[i] = CX + x1 * R * persp;
          cpy[i] = CY + y2 * R * persp;
          cpz[i] = z2;
        }
        // Body silhouette: the convex hull of the projected vertices.
        {
          const idx = Array.from({ length: nC }, (_, i) => i).sort((a, b) => cpx[a] - cpx[b] || cpy[a] - cpy[b]);
          const cross = (o: number, a: number, b: number) => (cpx[a] - cpx[o]) * (cpy[b] - cpy[o]) - (cpy[a] - cpy[o]) * (cpx[b] - cpx[o]);
          const lower: number[] = [];
          for (const i of idx) {
            while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], i) <= 0) lower.pop();
            lower.push(i);
          }
          const upper: number[] = [];
          for (let k = idx.length - 1; k >= 0; k--) {
            const i = idx[k];
            while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], i) <= 0) upper.pop();
            upper.push(i);
          }
          const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
          c.beginPath();
          hull.forEach((i, k) => (k ? c.lineTo(cpx[i], cpy[i]) : c.moveTo(cpx[i], cpy[i])));
          c.closePath();
          c.fill();
          c.strokeStyle = `rgba(${PALE},${(0.35 + boost * 0.3).toFixed(3)})`;
          c.lineWidth = 1.2;
          c.stroke();
        }
        // Back balls, back edges.
        for (let i = 0; i < nC; i++) if (cpz[i] < 0) ball(cpx[i], cpy[i], R * (0.045 + (cpz[i] + 1) * 0.02), 0.55);
        c.lineWidth = 0.7;
        c.strokeStyle = `rgba(${MINT},0.18)`;
        c.beginPath();
        for (const [i, j] of coreEdges) {
          if (cpz[i] + cpz[j] >= 0) continue;
          c.moveTo(cpx[i], cpy[i]);
          c.lineTo(cpx[j], cpy[j]);
        }
        c.stroke();
        // Sparkles inside.
        c.globalCompositeOperation = "lighter";
        for (const sp of lite ? [] : sparkles) {
          const tw = 0.5 + 0.5 * Math.sin(T * 2.2 + sp.ph);
          if (sp.x * sp.x + sp.y * sp.y > 0.5) continue;
          glowAt(CX + sp.x * R, CY + sp.y * R, 1.6 + tw * 1.4, 0.35 * tw + boost * 0.3);
        }
        c.globalCompositeOperation = "source-over";

        // Inner triangle (green face + translucent grey face); flips during the burst.
        const flip = Math.PI * (cycle + ease((t - BURST_AT) / 0.9));
        const tr = R * 0.44;
        c.save();
        c.translate(CX, CY);
        c.rotate(reduced ? 0 : flip);
        c.beginPath();
        c.moveTo(0, -tr);
        c.lineTo(-tr * 0.86, tr * 0.58);
        c.lineTo(tr * 0.24, tr * 0.58);
        c.closePath();
        const tg = c.createLinearGradient(-tr, -tr, tr * 0.3, tr);
        tg.addColorStop(0, `rgba(${PALE},0.95)`);
        tg.addColorStop(1, `rgba(${G},0.95)`);
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.55 + boost * 0.45;
        c.drawImage(glow, -tr * 1.5, -tr * 1.4, tr * 3, tr * 3);
        c.globalAlpha = 1;
        c.globalCompositeOperation = "source-over";
        c.fillStyle = tg;
        c.fill();
        c.beginPath();
        c.moveTo(0, -tr);
        c.lineTo(tr * 0.24, tr * 0.58);
        c.lineTo(tr * 0.86, tr * 0.58);
        c.closePath();
        c.fillStyle = "rgba(200,215,220,0.32)";
        c.fill();
        c.strokeStyle = "rgba(235,245,245,0.4)";
        c.lineWidth = 0.8;
        c.stroke();
        c.restore();

        // Translucent grey facet catching the light (front, upper right).
        {
          let best = 0, bestScore = -9;
          for (let i = 0; i < nC; i++) {
            const score = cpz[i] * 0.8 + ((cpx[i] - CX) / R) * 0.45 - ((cpy[i] - CY) / R) * 0.45;
            if (score > bestScore) {
              bestScore = score;
              best = i;
            }
          }
          const ring = coreNb[best]
            .slice(0, 4)
            .sort((a, b) => Math.atan2(cpy[a] - cpy[best], cpx[a] - cpx[best]) - Math.atan2(cpy[b] - cpy[best], cpx[b] - cpx[best]));
          c.beginPath();
          ring.forEach((i, k) => (k ? c.lineTo(cpx[i], cpy[i]) : c.moveTo(cpx[i], cpy[i])));
          c.closePath();
          c.fillStyle = "rgba(205,218,222,0.2)";
          c.fill();
          c.strokeStyle = "rgba(230,240,240,0.4)";
          c.lineWidth = 0.8;
          c.stroke();
        }

        // Front edges and balls.
        c.lineWidth = 0.9;
        c.strokeStyle = `rgba(${PALE},${(0.5 + boost * 0.3).toFixed(3)})`;
        c.beginPath();
        for (const [i, j] of coreEdges) {
          if (cpz[i] + cpz[j] < 0) continue;
          c.moveTo(cpx[i], cpy[i]);
          c.lineTo(cpx[j], cpy[j]);
        }
        c.stroke();
        for (let i = 0; i < nC; i++) if (cpz[i] >= 0) ball(cpx[i], cpy[i], R * (0.05 + cpz[i] * 0.035));
        for (const b of beads) if (b.front) ball(b.x, b.y, b.r);
      }

      // ── Burst: a dense ring of light spikes, sparks and a shock ring ──
      if (bursting) {
        c.globalCompositeOperation = "lighter";
        const e = easeOut(bp);
        const fade = 1 - ease((t - BURST_AT - 0.35) / 0.8);
        c.lineCap = "round";
        for (const bright of [false, true]) {
          c.beginPath();
          for (const r of rays) {
            if (r.w > 1.1 !== bright) continue;
            const r1 = R * (0.92 + e * 0.12);
            const r2 = R * (1.0 + r.l * (0.4 + e * 0.9));
            const ca = Math.cos(r.a), sa = Math.sin(r.a);
            c.moveTo(CX + ca * r1, CY + sa * r1);
            c.lineTo(CX + ca * r2, CY + sa * r2);
          }
          c.strokeStyle = `rgba(${bright ? PALE : MINT},${(fade * 0.75).toFixed(3)})`;
          c.lineWidth = bright ? 2.2 : 1.5;
          c.stroke();
        }
        c.lineCap = "butt";
        for (const [scale, wid, al] of [[1, 1.4, 0.55], [0.75, 7, 0.12]] as const) {
          c.beginPath();
          c.arc(CX, CY, R * (1 + e * 2.4 * scale), 0, Math.PI * 2);
          c.lineWidth = wid;
          c.strokeStyle = `rgba(${MINT},${(al * (1 - e)).toFixed(3)})`;
          c.stroke();
        }
        if (flash > 0) glowAt(CX, CY, R * 1.3, flash * 0.9);
        c.globalCompositeOperation = "source-over";
      }
      // Sparks keep drifting through the aftermath.
      if (t >= BURST_AT && after > 0.01) {
        c.globalCompositeOperation = "lighter";
        const sp = clamp((t - BURST_AT) / (SETTLE_AT + 0.5 - BURST_AT));
        for (const p of sparks) {
          const pe = easeOut(clamp((sp - p.d) / (1 - p.d)));
          if (pe <= 0) continue;
          const d = R * (0.9 + p.v * pe * 1.6);
          glowAt(CX + Math.cos(p.a) * d, CY + Math.sin(p.a) * d * 0.8, 2 + p.s * 1.6, (1 - pe * 0.6) * after * 0.9);
        }
        c.globalCompositeOperation = "source-over";
      }

      // ── Disciplines ──
      const showText = !small;
      NODES.forEach((n, i) => {
        const p = pos[i];
        const a = acts[i];
        const lit = Math.max(a, allIn * 0.25, flash * 0.5);
        const s = p.s * (1 + a * 0.12 + (n.kind === "academy" ? allIn * 0.25 : 0));
        if (a > 0.01) disc(p.x, p.y, s * 1.42, a, n.kind === "academy", n.kind === "security");
        drawIcon(n.kind, p.x, p.y, s, lit, T);

        if (showText) {
          // Below the icon, and below its lit disc while active.
          const ly = p.y + s * ((n.kind === "academy" ? 1.0 : 1.22) + a * 0.3) + 10;
          c.font = `500 ${fs}px ${font}`;
          c.textAlign = "center";
          c.textBaseline = "top";
          c.fillStyle = "rgba(255,255,255,0.92)";
          const lw = c.measureText(n.label).width;
          c.fillText(n.label, clamp(p.x, lw / 2 + 8, w - lw / 2 - 8), ly);
        }

        // Caption: to the right with a short leader, as in the reference;
        // above or below the label where the right side has no room.
        const ca = Math.max(a, n.kind === "academy" ? allIn : 0);
        // Captions only where the ecosystem is large enough for them to be read.
        if (showText && R >= 48 && ca > 0.02) {
          c.font = `600 ${fs + 1}px ${font}`;
          const tw = c.measureText(n.title).width;
          c.font = `400 ${fs}px ${font}`;
          const bw = Math.max(...n.body.map((l) => c.measureText(l).width));
          const boxW = Math.max(tw, bw);
          const lh = fs + 5;
          const boxH = lh * (n.body.length + 1);
          const rr = s * 1.42;
          // Candidates in order of preference: right (as in the reference), left, below, above.
          const below = p.y + s * 1.22 + fs + 22;
          const cands = [
            { x: p.x + rr + 16, y: p.y - rr * 0.55 - 6, side: 1 },
            { x: p.x - rr - 16 - boxW, y: p.y - rr * 0.55 - 6, side: -1 },
            { x: p.x - boxW / 2, y: below, side: 0 },
            { x: p.x - boxW / 2, y: p.y - rr - 10 - boxH, side: 0 },
          ];
          const overlap = (x: number, y: number) => {
            let o = 0;
            const box = (l: number, t: number, r: number, b: number) => {
              const ix = Math.min(x + boxW, r) - Math.max(x, l), iy = Math.min(y + boxH, b) - Math.max(y, t);
              if (ix > 0 && iy > 0) o += ix * iy;
            };
            pos.forEach((q, j) => {
              if (j === i) return;
              box(q.x - q.s * 1.3, q.y - q.s * 1.3, q.x + q.s * 1.3, q.y + q.s * 1.3 + fs + 14);
            });
            // Covering the core is worse than brushing past an icon.
            const before = o;
            box(CX - R * 1.2, CY - R * 1.2, CX + R * 1.2, CY + R * 1.2);
            o = before + (o - before) * 4;
            // Off-canvas, under the header, or over the hero copy counts heavily.
            const outside = Math.max(0, 10 - x) + Math.max(0, x + boxW - (w - 10)) + Math.max(0, 70 - y) + Math.max(0, y + boxH - (h - 10));
            // Never over the copy.
            const pre = o;
            for (const q of textRects) box(q.l - 12, q.t - 8, q.r + 12, q.b + 8);
            o = pre + (o - pre) * 30;
            return o + outside * 400;
          };
          let pick = cands[0], best = Infinity;
          for (const cnd of cands) {
            const v = overlap(cnd.x, cnd.y);
            if (v < best - 1) {
              best = v;
              pick = cnd;
            }
            if (v === 0) break;
          }
          const x = pick.x, y = pick.y;
          const side = pick.side !== 0;
          c.globalAlpha = ca;
          if (best > 0) {
            // No clear space: set the caption on a small glass card so it reads cleanly.
            const px = 10, py = 8, rad = 8;
            const bx = x - px, by = y - py, bw2 = boxW + px * 2, bh = boxH + py * 2 - 4;
            c.beginPath();
            c.moveTo(bx + rad, by);
            c.arcTo(bx + bw2, by, bx + bw2, by + bh, rad);
            c.arcTo(bx + bw2, by + bh, bx, by + bh, rad);
            c.arcTo(bx, by + bh, bx, by, rad);
            c.arcTo(bx, by, bx + bw2, by, rad);
            c.closePath();
            c.fillStyle = "rgba(8,20,38,0.86)";
            c.fill();
            c.strokeStyle = `rgba(${MINT},0.28)`;
            c.lineWidth = 1;
            c.stroke();
          }
          if (side) {
            c.strokeStyle = "rgba(225,245,232,0.75)";
            c.lineWidth = 1;
            c.beginPath();
            const dir = pick.side;
            c.moveTo(p.x + dir * rr * Math.cos(-0.5), p.y + rr * Math.sin(-0.5));
            c.lineTo(dir > 0 ? x - 6 : x + boxW + 6, y + (fs + 1) / 2 + 1);
            c.stroke();
          }
          c.textAlign = "left";
          c.textBaseline = "top";
          c.font = `600 ${fs + 1}px ${font}`;
          c.fillStyle = "#ffffff";
          c.fillText(n.title, x, y);
          c.font = `400 ${fs}px ${font}`;
          c.fillStyle = "rgba(226,238,232,0.85)";
          n.body.forEach((l, k) => c.fillText(l, x, y + lh * (k + 1) + 1));
          c.globalAlpha = 1;
        }
      });
      c.restore();
    };

    // ~30 fps is visually identical for this motion and halves the cost.
    let FRAME_MS = 1000 / 30;
    let raf = 0;
    let last = performance.now();
    let clock = 0;
    let running = false;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 1) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (menuEl && !menuEl.inert) return;
      clock += dt;
      const t0 = performance.now();
      draw(clock, dt);
      // On slow devices, drop detail and frame rate rather than stall the page.
      if (!lite && performance.now() - t0 > 14 && ++slowFrames > 20) {
        lite = true;
        FRAME_MS = 1000 / 20;
        resize();
      }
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
    document.fonts?.ready.then(() => {
      resize(); // the copy's width depends on the web font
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

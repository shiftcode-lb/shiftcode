/**
 * Renders the homepage hero background, an original abstract composition
 * generated from code. It is ShiftCode-owned, so no third-party licence applies.
 *
 * Layers (back → front): navy depth lighting, security hex lattice, orbit rings,
 * data streams, distant particles, depth-of-field bokeh, tiny coral signals.
 * The live neural sphere is drawn on top in the browser (components/neural-field.tsx).
 *
 * Palette: Deep Navy #0B1B33 · Signature Green #22C55E · Soft Coral #F37E7E (micro only).
 * Run: node scripts/render-hero-bg.mjs
 *
 * To use a custom-made image instead, replace the files in public/hero/ at the
 * same sizes: desktop 2560×1440 (focal point ~71% x, 50% y), mobile 1080×1920
 * (focal point ~74% x, 24% y). Keep the left 45% (desktop) and the lower 55% (mobile) calm.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const NAVY = "#0B1B33";
const GREEN = "#22C55E";
const CORAL = "#F37E7E";

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function compose({ w, h, cx, cy, r, seed, mobile }) {
  const rand = rng(seed);
  const parts = [];

  // ── Depth lighting
  parts.push(`
    <defs>
      <radialGradient id="vignette" cx="${(cx / w) * 100}%" cy="${(cy / h) * 100}%" r="85%">
        <stop offset="0" stop-color="#10294A"/>
        <stop offset="0.45" stop-color="${NAVY}"/>
        <stop offset="1" stop-color="#050D1A"/>
      </radialGradient>
      <radialGradient id="core" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${GREEN}" stop-opacity="0.16"/>
        <stop offset="0.3" stop-color="${GREEN}" stop-opacity="0.05"/>
        <stop offset="1" stop-color="${GREEN}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="cool" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#2B4C7E" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#2B4C7E" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="latticeFade" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff" stop-opacity="1"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      <mask id="latticeMask"><rect width="${w}" height="${h}" fill="black"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${r * 2.1}" ry="${r * 1.7}" fill="url(#latticeFade)"/></mask>
      <linearGradient id="stream" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="${GREEN}" stop-opacity="0"/>
        <stop offset="0.7" stop-color="${GREEN}" stop-opacity="0.35"/>
        <stop offset="1" stop-color="${GREEN}" stop-opacity="0"/>
      </linearGradient>
      <filter id="b2"><feGaussianBlur stdDeviation="2"/></filter>
      <filter id="b6"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="b24"><feGaussianBlur stdDeviation="24"/></filter>
      <filter id="b60"><feGaussianBlur stdDeviation="60"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#vignette)"/>
    <ellipse cx="${cx + r * 0.9}" cy="${cy - r * 1.1}" rx="${r * 1.6}" ry="${r * 1.1}" fill="url(#cool)"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 2.0}" fill="url(#core)"/>
  `);

  // ── Security: faint hexagonal lattice around the core
  const hex = [];
  const hs = r * 0.16;
  const hw = Math.sqrt(3) * hs;
  for (let row = -14; row <= 14; row++) {
    for (let col = -14; col <= 14; col++) {
      const x = cx + col * hw + (row % 2 ? hw / 2 : 0);
      const y = cy + row * hs * 1.5;
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        return `${(x + hs * Math.cos(a)).toFixed(1)},${(y + hs * Math.sin(a)).toFixed(1)}`;
      }).join(" ");
      hex.push(`<polygon points="${pts}"/>`);
    }
  }
  parts.push(
    `<g mask="url(#latticeMask)" fill="none" stroke="${GREEN}" stroke-opacity="0.16" stroke-width="1.3">${hex.join("")}</g>`,
  );

  // ── Orbit rings (connected systems / automation)
  const rings = [
    { rx: r * 1.55, ry: r * 0.42, rot: -18, op: 0.32, dash: "" },
    { rx: r * 1.9, ry: r * 0.62, rot: 12, op: 0.22, dash: "2 9" },
    { rx: r * 1.3, ry: r * 1.3 * 0.3, rot: 58, op: 0.2, dash: "" },
  ];
  for (const ring of rings) {
    parts.push(
      `<ellipse cx="${cx}" cy="${cy}" rx="${ring.rx}" ry="${ring.ry}" transform="rotate(${ring.rot} ${cx} ${cy})" fill="none" stroke="${GREEN}" stroke-opacity="${ring.op}" stroke-width="1.4" ${ring.dash ? `stroke-dasharray="${ring.dash}"` : ""}/>`,
    );
    // nodes travelling on the ring
    for (let i = 0; i < 3; i++) {
      const t = rand() * Math.PI * 2;
      const lx = ring.rx * Math.cos(t);
      const ly = ring.ry * Math.sin(t);
      const a = (ring.rot * Math.PI) / 180;
      const x = cx + lx * Math.cos(a) - ly * Math.sin(a);
      const y = cy + lx * Math.sin(a) + ly * Math.cos(a);
      parts.push(`<circle cx="${x}" cy="${y}" r="9" fill="${GREEN}" opacity="0.25" filter="url(#b6)"/>`);
      parts.push(`<circle cx="${x}" cy="${y}" r="2.6" fill="${GREEN}" opacity="0.9"/>`);
    }
  }

  // ── Horizon: a vast rim-lit arc at the lower right gives cinematic scale
  // Its crest sits below the core, so the intelligence core floats above a lit horizon.
  {
    const hr = mobile ? w * 1.5 : w * 0.95;
    const hx = mobile ? w * 0.9 : cx + r * 0.35;
    const crest = mobile ? h * 0.47 : h * 0.86;
    const hy = crest + hr;
    parts.push(`<circle cx="${hx}" cy="${hy}" r="${hr}" fill="#06122A"/>`);
    parts.push(`<circle cx="${hx}" cy="${hy}" r="${hr}" fill="none" stroke="${GREEN}" stroke-opacity="0.32" stroke-width="22" filter="url(#b24)"/>`);
    parts.push(`<circle cx="${hx}" cy="${hy}" r="${hr}" fill="none" stroke="#8FF0B4" stroke-opacity="0.6" stroke-width="1.6"/>`);

    // ── Data atmosphere: faint concentric bands following the horizon (connected systems)
    const bands = [
      { d: 26, op: 0.28, dash: "" },
      { d: 58, op: 0.18, dash: "3 14" },
      { d: 104, op: 0.1, dash: "" },
      { d: 168, op: 0.06, dash: "1 18" },
    ];
    for (const b of bands) {
      parts.push(
        `<circle cx="${hx}" cy="${hy}" r="${hr + b.d}" fill="none" stroke="${GREEN}" stroke-opacity="${b.op}" stroke-width="1.1" ${b.dash ? `stroke-dasharray="${b.dash}"` : ""}/>`,
      );
    }
    // A few lit nodes riding the horizon line
    for (let i = 0; i < (mobile ? 3 : 5); i++) {
      const a = -Math.PI / 2 + (rand() - 0.35) * (mobile ? 0.5 : 0.75);
      const x = hx + Math.cos(a) * hr;
      const y = hy + Math.sin(a) * hr;
      if (y > h) continue;
      parts.push(`<circle cx="${x}" cy="${y}" r="10" fill="${GREEN}" opacity="0.3" filter="url(#b6)"/>`);
      parts.push(`<circle cx="${x}" cy="${y}" r="2.4" fill="#DDF5E6"/>`);
    }
  }

  // ── Distant particles, density weighted to the focal side
  const dots = [];
  for (let i = 0; i < (mobile ? 360 : 700); i++) {
    const biased = Math.pow(rand(), mobile ? 0.9 : 0.55); // → right
    const x = mobile ? rand() * w : w * (0.25 + 0.75 * biased);
    const y = mobile ? h * Math.pow(rand(), 1.4) : rand() * h;
    const d = Math.hypot(x - cx, y - cy) / (r * 2.6);
    const op = Math.max(0.04, 0.55 - d * 0.35) * (0.4 + rand() * 0.6);
    const size = 0.6 + rand() * 1.6;
    dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size.toFixed(2)}" fill="#DDF5E6" opacity="${op.toFixed(3)}"/>`);
  }
  parts.push(`<g>${dots.join("")}</g>`);

  // ── Depth of field: soft out-of-focus bokeh in the foreground (right side and lower edge)
  const bokeh = [];
  for (let i = 0; i < (mobile ? 7 : 11); i++) {
    const x = mobile ? w * (0.35 + rand() * 0.75) : w * (0.55 + rand() * 0.5);
    const y = mobile ? h * rand() * 0.55 : h * rand();
    const rr = 18 + rand() * 70;
    bokeh.push(`<circle cx="${x}" cy="${y}" r="${rr}" fill="${GREEN}" opacity="${(0.05 + rand() * 0.1).toFixed(2)}" filter="url(#b24)"/>`);
  }
  parts.push(`<g>${bokeh.join("")}</g>`);

  // ── Tiny coral signals (attention details only)
  const coral = mobile
    ? [[cx + r * 1.15, cy + r * 0.55]]
    : [
        [cx + r * 1.42, cy - r * 0.38],
        [cx - r * 0.95, cy + r * 0.92],
      ];
  for (const [x, y] of coral) {
    parts.push(`<circle cx="${x}" cy="${y}" r="16" fill="${CORAL}" opacity="0.22" filter="url(#b6)"/>`);
    parts.push(`<circle cx="${x}" cy="${y}" r="3.2" fill="${CORAL}"/>`);
    parts.push(`<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${CORAL}" stroke-opacity="0.45" stroke-width="1"/>`);
  }

  // ── Soft light bloom at the core so the live sphere sits in light
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="${GREEN}" opacity="0.07" filter="url(#b60)"/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join("")}</svg>`;
}

const variants = [
  { name: "hero-desktop", w: 2560, h: 1440, cx: 2560 * 0.71, cy: 1440 * 0.5, r: 440, seed: 7, mobile: false, widths: [2560, 1600] },
  { name: "hero-mobile", w: 1080, h: 1920, cx: 1080 * 0.74, cy: 1920 * 0.24, r: 300, seed: 11, mobile: true, widths: [1080] },
];

await mkdir("public/hero", { recursive: true });
for (const v of variants) {
  const svg = Buffer.from(compose(v));
  for (const width of v.widths) {
    const base = sharp(svg, { density: 72 }).resize({ width });
    const avif = await base.clone().avif({ quality: 55, effort: 6 }).toFile(`public/hero/${v.name}-${width}.avif`);
    const webp = await base.clone().webp({ quality: 78, effort: 6 }).toFile(`public/hero/${v.name}-${width}.webp`);
    console.log(`${v.name}-${width}: avif ${(avif.size / 1024).toFixed(0)}KB · webp ${(webp.size / 1024).toFixed(0)}KB`);
  }
}

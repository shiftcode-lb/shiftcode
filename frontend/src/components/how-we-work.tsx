"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Eyebrow } from "./ui";

/**
 * "How we work": a pinned, scroll-driven process section.
 *
 * Desktop (lg+): the section pins while you scroll. A step dial on the left
 * tracks progress; the cards on the right slide sideways and the active step
 * lights up. Phones, tablets and prefers-reduced-motion get a plain stacked list.
 *
 * Progress is written as --p on the section (no re-render per frame); React
 * state only changes when the active step changes.
 */

export type ProcessStep = {
  title: string;
  text: string;
  checks: [string, string, string];
  art: "discover" | "design" | "build" | "harden";
};

export function HowWeWork({ steps }: { steps: ProcessStep[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const n = steps.length;

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;
    const pinned = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");

    let raf = 0;
    let shift = 0;
    let lastIdx = -1;
    const measure = () => {
      shift = Math.max(0, track.scrollWidth - viewport.clientWidth);
      section.style.setProperty("--shift", `${shift}px`);
    };
    const update = () => {
      raf = 0;
      if (!pinned.matches) return;
      const r = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / total));
      section.style.setProperty("--p", p.toFixed(4));
      const idx = Math.min(n - 1, Math.floor(p * n * 0.9999));
      if (idx !== lastIdx) {
        lastIdx = idx;
        setActive(idx);
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      schedule();
    };

    // Only listen while the section is near the viewport.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        schedule();
      } else window.removeEventListener("scroll", schedule);
    });
    io.observe(section);
    window.addEventListener("resize", onResize);
    pinned.addEventListener("change", onResize);
    measure();
    schedule();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      pinned.removeEventListener("change", onResize);
    };
  }, [n]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="how-title"
      className="how relative border-t border-rule"
      style={{ "--n": n } as CSSProperties}
    >
      <div className="how-pin">
        <div className="container-site grid h-full gap-12 lg:grid-cols-12 lg:items-center lg:gap-6">
          {/* Left: heading + step dial */}
          <div className="lg:col-span-4">
            <Eyebrow>How we work</Eyebrow>
            <h2 id="how-title" className="text-h1 mt-6 max-w-[14ch]">
              From first conversation to a system that{" "}
              <span className="font-serif font-normal italic">holds</span>.
            </h2>
            <StepDial active={active} total={n} />
          </div>

          {/* Right: sliding cards */}
          <div ref={viewportRef} className="how-viewport lg:col-span-8">
            <ol ref={trackRef} className="how-track" aria-label="Our process">
              {steps.map((s, i) => {
                const isActive = i === active;
                return (
                  <li key={s.title} className={`how-card ${isActive ? "is-active" : ""}`}>
                    <div className="how-art" aria-hidden>
                      <StepArt kind={s.art} />
                      <span className="how-num">{String(i + 1).padStart(2, "0")}</span>
                      <ul className="how-checks">
                        {s.checks.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-6 md:p-7">
                      <p className="sr-only">
                        Step {i + 1} of {n}
                      </p>
                      <h3 className="text-h3">{s.title}</h3>
                      <p className="mt-3 text-fg-muted">{s.text}</p>
                    </div>
                    <span aria-hidden className="how-bar" />
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Step dial: ticks, a progress arc and the current step ─────── */
function StepDial({ active, total }: { active: number; total: number }) {
  const R = 92;
  const C = 2 * Math.PI * R;
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="how-dial mt-12" aria-hidden>
      <svg viewBox="0 0 240 240" width="240" height="240">
        {ticks.map((i) => {
          const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
          const long = i % 5 === 0;
          const r1 = 108;
          const r2 = long ? 100 : 104;
          return (
            <line
              key={i}
              x1={120 + Math.cos(a) * r1}
              y1={120 + Math.sin(a) * r1}
              x2={120 + Math.cos(a) * r2}
              y2={120 + Math.sin(a) * r2}
              className={long ? "how-tick how-tick--long" : "how-tick"}
            />
          );
        })}
        <circle cx="120" cy="120" r={R} className="how-ring" />
        {/* Progress arc follows --p continuously (set by the section) */}
        <circle
          cx="120"
          cy="120"
          r={R}
          className="how-arc"
          style={{ strokeDasharray: C, "--c": C } as CSSProperties}
          transform="rotate(-90 120 120)"
        />
        <g className="how-dot-rot">
          <circle cx="120" cy={120 - R} r="5" className="how-dot" />
        </g>
        <circle cx="120" cy={120 - 112} r="2" className="how-coral" />
      </svg>
      <div className="how-dial-label">
        <span className="text-label text-fg-muted">Step</span>
        <span className="how-dial-num">{String(active + 1).padStart(2, "0")}</span>
        <span className="text-label text-fg-muted">of {String(total).padStart(2, "0")}</span>
      </div>
    </div>
  );
}

/* ── Original line illustrations, one per step (brand line language) ── */
function StepArt({ kind }: { kind: ProcessStep["art"] }) {
  const common = { fill: "none", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const art: Record<ProcessStep["art"], ReactNode> = {
    // Discover: scattered notes mapped back to one problem
    discover: (
      <g {...common}>
        {[
          [40, 40], [210, 30], [250, 120], [60, 140], [150, 160],
        ].map(([x, y], k) => (
          <g key={k}>
            <rect x={x} y={y} width="54" height="38" rx="4" className="a-soft" />
            <line x1={x + 10} y1={y + 14} x2={x + 40} y2={y + 14} className="a-faint" />
            <line x1={x + 10} y1={y + 24} x2={x + 30} y2={y + 24} className="a-faint" />
            <line x1={x + 27} y1={y + 19} x2="160" y2="110" className="a-dash" />
          </g>
        ))}
        <circle cx="160" cy="110" r="16" className="a-strong" />
        <circle cx="160" cy="110" r="4" className="a-fill" />
      </g>
    ),
    // Design: two screens joined by a flow
    design: (
      <g {...common}>
        <rect x="30" y="40" width="110" height="140" rx="8" className="a-soft" />
        <rect x="44" y="58" width="82" height="34" rx="4" className="a-strong" />
        <line x1="44" y1="108" x2="126" y2="108" className="a-faint" />
        <line x1="44" y1="122" x2="106" y2="122" className="a-faint" />
        <rect x="44" y="142" width="44" height="18" rx="9" className="a-fill-soft" />
        <rect x="180" y="40" width="110" height="140" rx="8" className="a-soft" />
        <circle cx="235" cy="88" r="20" className="a-strong" />
        <line x1="196" y1="130" x2="274" y2="130" className="a-faint" />
        <line x1="196" y1="146" x2="254" y2="146" className="a-faint" />
        <path d="M140 110 C 158 110, 162 110, 180 110" className="a-strong" />
        <path d="M172 104 L180 110 L172 116" className="a-strong" />
      </g>
    ),
    // Build: small increments landing, each one checked
    build: (
      <g {...common}>
        {[0, 1, 2, 3].map((k) => (
          <g key={k} transform={`translate(${46 + k * 10} ${150 - k * 34})`}>
            <rect width={200 - k * 20} height="24" rx="5" className={k === 3 ? "a-dash" : "a-soft"} />
            {k < 3 && <path d={`M${180 - k * 20} 8 l4 5 l8 -9`} className="a-strong" />}
          </g>
        ))}
        <line x1="40" y1="186" x2="280" y2="186" className="a-faint" />
      </g>
    ),
    // Harden: a shield over a security lattice
    harden: (
      <g {...common}>
        {Array.from({ length: 5 }, (_, r) =>
          Array.from({ length: 7 }, (_, c) => {
            const x = 40 + c * 40 + (r % 2 ? 20 : 0);
            const y = 30 + r * 38;
            return <path key={`${r}-${c}`} d={`M${x} ${y - 12} l11 6 v13 l-11 6 l-11 -6 v-13 z`} className="a-faint" />;
          }),
        )}
        <path d="M160 52 l46 18 v34 c0 32 -20 52 -46 62 c-26 -10 -46 -30 -46 -62 v-34 z" className="a-strong" />
        <path d="M142 112 l13 13 l25 -27" className="a-strong" />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      {art[kind]}
    </svg>
  );
}

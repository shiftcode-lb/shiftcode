"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Logo } from "./brand";
import { Button } from "./ui";
import { academyTracks } from "@/content/academy";

/**
 * Homepage Academy section: "Learn the shift", told as a learning path.
 *
 * - Notebook-style background (dot grid, faint coral margin line, warm glow)
 *   sets the Academy apart from the navy studio sections.
 * - As the section scrolls in, a route draws itself, a learner dot travels
 *   along it, and each track appears as the route reaches its stop.
 * - A hand-drawn coral underline draws under "shift".
 * Progress is written as --p (no re-render per frame). Reduced motion: finished drawing.
 */

const PATH =
  "M 24 396 C 96 398, 140 352, 186 324 S 288 296, 334 248 S 420 182, 466 160 S 556 104, 586 40";
// Where each track's stop sits along the route (0–1 of its length)
// Evenly spaced along a steady climb, so every card can hang below its stop without colliding.
const STOPS = [0.18, 0.44, 0.68, 0.92];

export function AcademyBridge() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const [stops, setStops] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const path = pathRef.current;
    const dot = dotRef.current;
    if (!wrap || !path || !dot) return;
    const L = path.getTotalLength();

    // Place each stop on the actual curve (in viewBox units → %).
    setStops(
      STOPS.map((f) => {
        const pt = path.getPointAtLength(L * f);
        return { x: (pt.x / 600) * 100, y: (pt.y / 420) * 100 };
      }),
    );

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const place = (p: number) => {
      wrap.style.setProperty("--p", p.toFixed(4));
      const pt = path.getPointAtLength(L * p);
      dot.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    };
    if (reduced) {
      place(1);
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      // Measure the drawing itself (not the card row under it).
      const r = (path.ownerSVGElement ?? wrap).getBoundingClientRect();
      const vh = window.innerHeight;
      // Draws from when the drawing's top is at 85% of the screen until its bottom reaches 70%.
      const start = vh * 0.85;
      const end = vh * 0.7 - r.height;
      place(Math.min(1, Math.max(0, (start - r.top) / (start - end))));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        schedule();
      } else window.removeEventListener("scroll", schedule);
    });
    io.observe(wrap);
    window.addEventListener("resize", schedule);
    place(0);
    schedule();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section data-theme="academy" aria-labelledby="academy-title" className="academy-bridge section-y relative overflow-hidden">
      <div aria-hidden className="academy-margin" />
      <div className="container-site relative grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-6">
        {/* Copy */}
        <div className="lg:col-span-5">
          <Logo brand="academy" surface="light" height={36} />
          <h2 id="academy-title" data-scroll="words" className="text-display-l academy-title mt-10">
            Learn the{" "}
            <span className="whitespace-nowrap">
              <span className="relative inline-block font-serif font-normal italic">
                shift
                <svg aria-hidden viewBox="0 0 200 24" preserveAspectRatio="none" className="academy-underline">
                  <path d="M4 16 C 40 6, 90 22, 130 12 S 186 8, 196 14" pathLength={1} />
                </svg>
              </span>
              .
            </span>
          </h2>
          <p className="text-lead mt-6 max-w-[44ch] text-fg-muted">
            We teach what we build — practical skills in software, design, AI and security, from the
            practitioners doing the client work.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button href="/academy">Visit the Academy</Button>
            <a href="/academy#waitlist" className="link-underline text-fg">
              Register your interest
            </a>
          </div>
        </div>

        {/* Learning path */}
        <div className="lg:col-span-7">
          <div ref={wrapRef} className="academy-path">
          <div className="relative">
            <svg viewBox="0 0 600 420" className="block h-auto w-full" aria-hidden>
              <path d={PATH} className="ac-route-base" />
              <path ref={pathRef} d={PATH} pathLength={1} className="ac-route" />
              {/* Start marker */}
              <circle cx="24" cy="392" r="5" className="ac-start" />
              <g ref={dotRef} className="ac-learner" transform="translate(24 392)">
                <circle r="14" className="ac-learner-halo" />
                <circle r="6" className="ac-learner-core" />
              </g>
            </svg>

            {/* Numbered pins sit on the route; they light up as the line reaches them. */}
            <div aria-hidden className="ac-pins">
              {STOPS.map((at, i) => {
                const pos = stops[i];
                return pos ? (
                  <span
                    key={at}
                    className="ac-pin"
                    style={{ "--at": at, "--x": `${pos.x}%`, "--y": `${pos.y}%` } as CSSProperties}
                  >
                    <span className="ac-pin-num">0{i + 1}</span>
                  </span>
                ) : null;
              })}
            </div>
          </div>

          {/* The tracks, matched to the pins by number */}
          <ol className="academy-stops" aria-label="Areas we teach">
            {academyTracks.map((t, i) => (
              <li key={t.name} className="ac-stop" style={{ "--at": STOPS[i] } as CSSProperties}>
                <span className="ac-card-num">0{i + 1}</span>
                <span className="ac-card-title">{t.name}</span>
                <span className="ac-card-text">{t.text}</span>
              </li>
            ))}
          </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

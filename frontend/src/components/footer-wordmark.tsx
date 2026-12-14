"use client";

import { useEffect, useRef } from "react";

/**
 * Giant "ShiftCode" set in the site typeface at the foot of every page.
 * Typography, not a redrawn logo: the official logo stays at the top of the footer.
 *
 * - SVG text with textLength fits the content width exactly at every screen size.
 * - Faint gradient fill that dissolves downward; the bottom edge is cropped.
 * - Rises into place as the footer scrolls in (ScrollEngine, mode "reveal").
 * - Desktop: a soft green spotlight follows the pointer inside the letters.
 * Decorative: aria-hidden (the brand name is already announced by the footer logo).
 */
export function FooterWordmark() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<SVGRadialGradientElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const spot = spotRef.current;
    const footer = wrap?.closest("footer");
    if (!wrap || !spot || !footer) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const svg = wrap.querySelector("svg");
    let raf = 0;
    let lastX = 0;
    let lastY = 0;
    const apply = () => {
      raf = 0;
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      // Map the pointer into the SVG's 1000×180 coordinate space.
      spot.setAttribute("cx", (((lastX - r.left) / r.width) * 1000).toFixed(1));
      spot.setAttribute("cy", (((lastY - r.top) / r.height) * 180).toFixed(1));
    };
    const onMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      wrap.classList.add("is-lit");
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => wrap.classList.remove("is-lit");
    footer.addEventListener("pointermove", onMove, { passive: true });
    footer.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      footer.removeEventListener("pointermove", onMove);
      footer.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden data-scroll="reveal" className="footer-wordmark container-site">
      <svg viewBox="0 0 1000 180" width="100%" role="presentation" focusable="false">
        <defs>
          <linearGradient id="fw-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.13" />
            <stop offset="0.9" stopColor="currentColor" stopOpacity="0.02" />
          </linearGradient>
          <radialGradient ref={spotRef} id="fw-spot" gradientUnits="userSpaceOnUse" cx="-400" cy="90" r="240">
            <stop offset="0" stopColor="#22C55E" stopOpacity="0.95" />
            <stop offset="1" stopColor="#22C55E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <text x="0" y="196" textLength="1000" lengthAdjust="spacing" fill="url(#fw-fill)">
          ShiftCode
        </text>
        <text className="fw-spot" x="0" y="196" textLength="1000" lengthAdjust="spacing" fill="url(#fw-spot)">
          ShiftCode
        </text>
      </svg>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";

/**
 * Custom cursor (dot + trailing ring) and magnetic elements.
 *
 * - Desktop only: needs a fine pointer with hover. Never on touch devices.
 * - Off under prefers-reduced-motion.
 * - The native cursor stays visible: this is an enhancement, never a replacement.
 * - Ring grows over interactive elements; `data-cursor="Label"` shows a label.
 * - `data-magnetic` elements lean toward the pointer while hovered.
 * - The animation loop only runs while the ring is still catching up.
 */
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!fine || reduced || !dot || !ring || !label) return;

    document.documentElement.classList.add("has-cursor");
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let raf = 0;
    let magnet: HTMLElement | null = null;

    const loop = () => {
      pos.x += (target.x - pos.x) * 0.2;
      pos.y += (target.y - pos.y) * 0.2;
      ring.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3) raf = requestAnimationFrame(loop);
      else raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      document.documentElement.classList.add("cursor-on");
      if (!raf) raf = requestAnimationFrame(loop);

      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        magnet.style.transform = `translate3d(${dx * 0.22}px, ${dy * 0.3}px, 0)`;
      }
    };

    const onOver = (e: PointerEvent) => {
      const el = e.target as Element | null;
      const labelled = el?.closest<HTMLElement>("[data-cursor]");
      const interactive = el?.closest("a, button, [role='tab'], label, select, input, textarea, summary");
      ring.dataset.state = labelled ? "label" : interactive ? "hover" : "";
      // Adapt to the section underneath so the ring stays visible on white and navy alike.
      const theme = el?.closest<HTMLElement>("[data-theme]")?.dataset.theme;
      const surface = theme === "white" || theme === "paper" || theme === "academy" ? "light" : "dark";
      if (ring.dataset.surface !== surface) {
        ring.dataset.surface = surface;
        dot.dataset.surface = surface;
      }
      label.textContent = labelled?.dataset.cursor ?? "";

      const m = el?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (m !== magnet) {
        if (magnet) magnet.style.transform = "";
        magnet = m;
      }
    };

    const onLeaveWindow = (e: PointerEvent) => {
      if (!e.relatedTarget) document.documentElement.classList.remove("cursor-on");
    };
    const onDown = () => ring.classList.add("is-down");
    const onUp = () => ring.classList.remove("is-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onLeaveWindow, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor", "cursor-on");
      if (magnet) magnet.style.transform = "";
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onLeaveWindow);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div aria-hidden className="cursor-layer">
      <div ref={ringRef} className="cursor-ring">
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}

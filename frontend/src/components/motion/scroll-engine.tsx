"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One shared, dependency-free scroll engine.
 *
 * Every element marked `data-scroll="<mode>"` receives a CSS custom property
 * `--p` (0 → 1) describing its progress through the viewport. Effects are
 * pure CSS built on `--p` (it inherits to children), so the engine itself
 * never touches layout-affecting styles.
 *
 * Cheap by design: only elements currently near the viewport are measured,
 * reads are batched before writes, work happens at most once per frame and
 * only while scrolling/resizing. Under prefers-reduced-motion it writes the
 * final state once and stops.
 *
 * Modes
 *  - through: 0 when the top enters the bottom edge, 1 when the bottom leaves the top.
 *  - words:   0 when the top is at 92% of the viewport, 1 at 40% (reading pace).
 *  - enter:   0 when the top is at 90% of the viewport, 1 at 35%.
 *  - exit:    0 while the top is at/below the viewport top, 1 once 85% has scrolled past.
 *  - reveal:  0 when the top enters the bottom edge, 1 once the element is fully on screen
 *             (for things at the very end of the page, which can never scroll higher).
 */
type Mode = "through" | "words" | "enter" | "exit" | "reveal";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function progress(mode: Mode, top: number, height: number, vh: number) {
  switch (mode) {
    case "words":
      return clamp01((vh * 0.92 - top) / (vh * 0.52));
    case "enter":
      return clamp01((vh * 0.9 - top) / (vh * 0.55));
    case "reveal":
      return clamp01((vh - top) / Math.max(1, height));
    case "exit":
      return clamp01(-top / (height * 0.85));
    default:
      return clamp01((vh - top) / (vh + height));
  }
}

export function ScrollEngine() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll]"));
    if (!els.length) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      for (const el of els) el.style.setProperty("--p", el.dataset.scroll === "exit" ? "0" : el.dataset.scroll === "through" ? "0.5" : "1");
      return;
    }

    const active = new Set<HTMLElement>();
    const lastValue = new WeakMap<HTMLElement, string>();
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      // Read phase
      const results: [HTMLElement, number][] = [];
      for (const el of active) {
        const r = el.getBoundingClientRect();
        results.push([el, progress((el.dataset.scroll as Mode) || "through", r.top, r.height, vh)]);
      }
      // Write phase
      for (const [el, p] of results) {
        const v = p.toFixed(3);
        if (lastValue.get(el) !== v) {
          lastValue.set(el, v);
          el.style.setProperty("--p", v);
        }
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) active.add(el);
          else {
            active.delete(el);
            // Settle elements that left the viewport at their end state.
            const r = e.boundingClientRect;
            const p = progress((el.dataset.scroll as Mode) || "through", r.top, r.height, window.innerHeight);
            el.style.setProperty("--p", p.toFixed(3));
          }
        }
        schedule();
      },
      { rootMargin: "15% 0px 15% 0px" },
    );
    els.forEach((el) => io.observe(el));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return null;
}

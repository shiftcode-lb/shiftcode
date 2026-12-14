"use client";

import { Fragment, useEffect, useRef } from "react";

/**
 * Velocity-reactive marquee: drifts slowly, speeds up with scroll speed, and
 * eases back. Runs only while on screen; pauses on hover; static under
 * prefers-reduced-motion. Decorative (aria-hidden): the words are announced
 * once by the parent section.
 */
export function Marquee({
  items,
  reverse = false,
  outline = false,
  speed = 40, // px per second at rest
}: {
  items: readonly string[];
  reverse?: boolean;
  outline?: boolean;
  speed?: number;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dir = reverse ? 1 : -1;
    let x = 0;
    let setWidth = 0;
    let boost = 0; // extra px/s from scrolling, decays
    let lastY = window.scrollY;
    let last = performance.now();
    let raf = 0;
    let visible = false;
    let hovered = false;

    const measure = () => {
      // The track renders the items twice; one set is half its width.
      setWidth = track.scrollWidth / 2;
    };
    measure();
    if (reverse) x = -setWidth;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      const v = Math.abs(y - lastY) / Math.max(dt, 0.001); // px/s of scrolling
      lastY = y;
      boost += (Math.min(v * 0.6, 900) - boost) * 0.08;
      const pace = hovered ? 0 : speed + boost;
      x += dir * pace * dt;
      if (x <= -setWidth) x += setWidth;
      if (x > 0) x -= setWidth;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      lastY = window.scrollY;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !document.hidden) start();
      else stop();
    });
    io.observe(row);
    const onVis = () => (document.hidden ? stop() : visible && start());
    document.addEventListener("visibilitychange", onVis);
    const onEnter = () => (hovered = true);
    const onLeave = () => (hovered = false);
    row.addEventListener("pointerenter", onEnter);
    row.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      row.removeEventListener("pointerenter", onEnter);
      row.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
    };
  }, [reverse, speed]);

  const set = (k: number) => (
    <Fragment key={k}>
      {items.map((word) => (
        <span key={`${k}-${word}`} className="flex shrink-0 items-center">
          <span className={`marquee-word ${outline ? "marquee-word--outline" : ""}`}>{word}</span>
          <span className="mx-[0.45em] flex shrink-0 items-center">
            {/* The official symbol (public/brand), as a plain image: it repeats many times. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/shiftcode-symbol.png"
              alt=""
              width={outline ? 40 : 52}
              height={Math.round((outline ? 40 : 52) * (309 / 365))}
              decoding="async"
              loading="lazy"
              className={outline ? "opacity-40" : ""}
            />
          </span>
        </span>
      ))}
    </Fragment>
  );

  return (
    <div ref={rowRef} aria-hidden className="overflow-hidden">
      <div ref={trackRef} className="flex w-max will-change-transform">
        {[0, 1].map(set)}
      </div>
    </div>
  );
}

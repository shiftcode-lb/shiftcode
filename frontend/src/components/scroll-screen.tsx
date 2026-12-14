"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * A framed product screen. For tall full-page captures, the page pans as the
 * frame moves through the viewport — so the visitor scrolls through the real
 * site. No pinning; static under reduced motion.
 */
export function ScrollScreen({
  src,
  width,
  height,
  alt,
  kind,
  aspect = "16 / 10",
  priority,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  label,
  dim = false,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  kind: "page" | "screen";
  aspect?: string;
  priority?: boolean;
  sizes?: string;
  label?: string;
  /** Dims only the screenshot (not the browser bar or its label), keeping text contrast intact. */
  dim?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (kind !== "page") return;
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let visible = false;
    const update = () => {
      raf = 0;
      const r = frame.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the frame's top enters the bottom of the viewport, 1 when its bottom leaves the top.
      const progress = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      const overflow = img.offsetHeight - frame.clientHeight;
      img.style.transform = `translate3d(0, ${-overflow * progress}px, 0)`;
    };
    const onScroll = () => {
      if (visible && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    });
    io.observe(frame);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [kind]);

  return (
    <figure className="m-0">
      <div
        ref={frameRef}
        className="relative overflow-hidden rounded-[12px] border border-rule bg-bg-raised"
        style={{ aspectRatio: aspect }}
      >
        {/* Neutral browser chrome — no fake device reflections */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 z-10 flex h-8 items-center gap-1.5 border-b border-rule bg-bg-raised px-3"
        >
          <span className="size-2 rounded-full bg-rule" />
          <span className="size-2 rounded-full bg-rule" />
          <span className="size-2 rounded-full bg-rule" />
          {label && <span className="ml-3 truncate font-mono text-[11px] text-fg-muted">{label}</span>}
        </div>
        <div
          className={`absolute inset-x-0 bottom-0 top-8 overflow-hidden transition-opacity duration-[var(--dur-3)] ${dim ? "opacity-45" : "opacity-100"}`}
        >
          <div ref={imgRef} className="will-change-transform">
            <Image
              src={src}
              width={width}
              height={height}
              alt={alt}
              sizes={sizes}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              className={
                kind === "page"
                  ? "block h-auto w-full"
                  : "block h-full w-full object-cover object-top"
              }
            />
          </div>
        </div>
      </div>
    </figure>
  );
}

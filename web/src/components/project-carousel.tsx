"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import type { Work } from "@/content/work";
import { ScrollScreen } from "./scroll-screen";
import { TextLink } from "./ui";

const AUTOPLAY_MS = 5000;

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(reducedMotionQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Project carousel (WAI-ARIA carousel pattern).
 * - Native horizontal scroll with snap: swipe/trackpad work out of the box.
 * - Prev/next buttons, slide dots, and ←/→ keys while focus is inside.
 * - Autoplay with a visible pause/play control (WCAG 2.2.2). It also pauses on
 *   hover, on keyboard focus, when off-screen or the tab is hidden, and never
 *   runs under prefers-reduced-motion. Manual navigation restarts the timer.
 */
export function ProjectCarousel({ items }: { items: Work[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Autoplay state
  const [playing, setPlaying] = useState(true); // user's choice (pause/play button)
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true, // server: assume no autoplay until the client knows
  );
  const autoplaying = playing && !reducedMotion && !hovered && !focused && inView && tabVisible;

  const slides = () => Array.from(trackRef.current?.children ?? []) as HTMLElement[];

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    const target = slides()[index];
    if (!track || !target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const padStart = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    track.scrollTo({ left: target.offsetLeft - padStart, behavior: reduced ? "auto" : "smooth" });
  }, []);

  // Track which slide is in view as the user scrolls or swipes.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const padStart = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        const x = track.scrollLeft + padStart;
        let best = 0;
        let bestDist = Infinity;
        slides().forEach((s, i) => {
          const d = Math.abs(s.offsetLeft - x);
          if (d < bestDist) {
            bestDist = d;
            best = i;
          }
        });
        // At the far end, the last slide may not be able to reach the start edge.
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
        setActive(best);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  // Pause when the carousel is off-screen or the tab is hidden.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(root);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Advance every AUTOPLAY_MS; loops back to the first project. Because the
  // timer depends on `active`, any manual navigation restarts the countdown.
  useEffect(() => {
    if (!autoplaying) return;
    const t = window.setTimeout(() => goTo((active + 1) % items.length), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [autoplaying, active, items.length, goTo]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" && active < items.length - 1) {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === "ArrowLeft" && active > 0) {
      e.preventDefault();
      goTo(active - 1);
    }
  };

  const navBtn =
    "inline-flex size-12 items-center justify-center rounded-full border border-rule text-fg transition-colors duration-[var(--dur-1)] hover:border-green hover:text-green disabled:pointer-events-none disabled:opacity-30";

  return (
    <div
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Live projects"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      {/* Controls */}
      <div className="container-site mb-8 flex items-center justify-between gap-6">
        {/* Silent while rotating automatically, announced when the user navigates (WAI-ARIA carousel). */}
        <p className="font-mono text-sm text-fg-muted" aria-live={autoplaying ? "off" : "polite"}>
          <span className="text-fg">{String(active + 1).padStart(2, "0")}</span>
          <span aria-hidden> / </span>
          <span className="sr-only"> of </span>
          {String(items.length).padStart(2, "0")}
          <span className="sr-only">: {items[active]?.name}</span>
        </p>
        <div className="flex items-center gap-3">
          {!reducedMotion && (
            <button
              type="button"
              className={navBtn}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause automatic slide show" : "Play automatic slide show"}
            >
              {playing ? (
                <Pause aria-hidden className="size-4" strokeWidth={1.75} />
              ) : (
                <Play aria-hidden className="size-4" strokeWidth={1.75} />
              )}
            </button>
          )}
          <button
            type="button"
            className={navBtn}
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Previous project"
          >
            <ArrowLeft aria-hidden className="size-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className={navBtn}
            onClick={() => goTo(active + 1)}
            disabled={active === items.length - 1}
            aria-label="Next project"
          >
            <ArrowRight aria-hidden className="size-5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Track — inside the same container as the hero and navbar, so slides
          clip at the content boundary rather than running to the screen edge. */}
      <div className="container-site">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((w, i) => (
            <div
              key={w.slug}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}: ${w.name}`}
              // `relative`: keeps absolutely-positioned descendants (e.g. sr-only labels)
              // inside the scroll container instead of widening the whole page.
              className="relative w-[86%] shrink-0 snap-start md:w-[70%] lg:w-[58%]"
            >
              {/* Inactive slides: the screenshot dims strongly; the caption only slightly,
                  so all text keeps AA contrast. */}
              <div>
                <ScrollScreen
                  dim={i !== active}
                  {...w.image}
                  kind="screen"
                  aspect="16 / 10"
                  label={new URL(w.liveUrl).host}
                  sizes="(min-width: 1024px) 55vw, (min-width: 768px) 68vw, 86vw"
                />
              </div>
              <div
                className={`mt-6 grid gap-4 transition-opacity duration-[var(--dur-3)] md:grid-cols-[1fr_auto] md:items-end ${
                  i === active ? "opacity-100" : "opacity-85"
                }`}
              >
                <div>
                  <h3 className="text-h3">{w.name}</h3>
                  <p className="mt-2 max-w-[52ch] text-fg-muted">{w.summary}</p>
                  <p className="text-label mt-3 text-fg-muted">{w.scope.join(" · ")}</p>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  <TextLink href={`/work/${w.slug}`}>Read the project</TextLink>
                  <TextLink href={w.liveUrl} external>
                    Visit live site
                  </TextLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dots */}
      <div className="container-site mt-8 flex gap-2" role="group" aria-label="Choose a project">
        {items.map((w, i) => (
          <button
            key={w.slug}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Show ${w.name}`}
            aria-current={i === active ? "true" : undefined}
            className="group flex h-6 items-center"
          >
            <span
              className={`block h-[3px] rounded-full transition-all duration-[var(--dur-3)] ${
                i === active ? "w-10 bg-green" : "w-5 bg-rule group-hover:bg-fg-muted"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

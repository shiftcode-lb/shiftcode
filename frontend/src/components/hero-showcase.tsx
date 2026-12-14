"use client";

import { useId, useState } from "react";
import type { Work } from "@/content/work";
import { ScrollScreen } from "./scroll-screen";

/**
 * Hero product frame with user-controlled tabs — deliberately no autoplay
 * (WCAG 2.2.2). Tabs follow the ARIA tabs pattern with arrow-key support.
 */
export function HeroShowcase({ items }: { items: Pick<Work, "slug" | "name" | "image" | "liveUrl">[] }) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const current = items[active];

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    setActive(next);
    document.getElementById(`${baseId}-tab-${next}`)?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Selected projects" className="mb-4 flex flex-wrap gap-2" onKeyDown={onKeyDown}>
        {items.map((item, i) => (
          <button
            key={item.slug}
            id={`${baseId}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`text-label rounded-full border px-3.5 py-2 transition-colors duration-[var(--dur-1)] ${
              i === active
                ? "border-green bg-green text-navy"
                : "border-rule text-fg-muted hover:border-fg hover:text-fg"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${active}`}>
        <ScrollScreen
          key={current.slug}
          {...current.image}
          kind="screen"
          aspect="16 / 10"
          label={new URL(current.liveUrl).host}
          sizes="(min-width: 1024px) 45vw, 100vw"
        />
      </div>
    </div>
  );
}

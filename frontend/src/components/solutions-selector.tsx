"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { Solution } from "@/content/solutions";

type Ref = { slug: string; name: string };

/** "What are you trying to fix?" — problem → shift, with links to real work. */
export function SolutionsSelector({
  solutions,
  work,
  capabilities,
}: {
  solutions: Solution[];
  work: Ref[];
  capabilities: { slug: string; title: string }[];
}) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const s = solutions[active];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const next = (active + dir + solutions.length) % solutions.length;
    setActive(next);
    document.getElementById(`${baseId}-tab-${next}`)?.focus();
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label="Business problems"
        className="flex flex-col lg:col-span-6"
        onKeyDown={onKeyDown}
      >
        {solutions.map((sol, i) => (
          <button
            key={sol.slug}
            id={`${baseId}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`diff-line border-t border-rule py-4 text-left text-lg transition-colors duration-[var(--dur-1)] last:border-b ${
              i === active ? "text-fg" : "text-fg-muted hover:text-fg"
            }`}
          >
            <span aria-hidden className={`diff-gutter ${i === active ? "text-micro" : "text-transparent"}`}>
              −
            </span>
            <span>{sol.problem}</span>
          </button>
        ))}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="lg:col-span-5 lg:col-start-8"
      >
        <p className="diff-line text-h3 font-normal">
          <span aria-hidden className="diff-gutter text-accent">+</span>
          <span>{s.shift}</span>
        </p>
        <dl className="mt-8 grid gap-5 border-t border-rule pt-5 sm:grid-cols-2">
          <div>
            <dt className="text-label text-fg-muted">Capabilities</dt>
            <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {s.capabilities.map((slug) => {
                const c = capabilities.find((x) => x.slug === slug);
                return c ? (
                  <Link key={slug} href={`/capabilities/${slug}`} className="link-underline">
                    {c.title}
                  </Link>
                ) : null;
              })}
            </dd>
          </div>
          <div>
            <dt className="text-label text-fg-muted">Seen in</dt>
            <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {s.work.length ? (
                s.work.map((slug) => {
                  const w = work.find((x) => x.slug === slug);
                  return w ? (
                    <Link key={slug} href={`/work/${slug}`} className="link-underline">
                      {w.name}
                    </Link>
                  ) : null;
                })
              ) : (
                <span className="text-fg-muted">Case study in preparation</span>
              )}
            </dd>
          </div>
        </dl>
        <Link
          href={`/start?need=${s.slug}`}
          className="mt-8 inline-flex h-11 items-center rounded-[6px] border border-rule px-5 font-medium hover:border-fg"
        >
          Talk to us about this
        </Link>
      </div>
    </div>
  );
}

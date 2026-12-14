"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Capability } from "@/content/capabilities";

type WorkRef = { slug: string; name: string; capabilities: string[] };

/**
 * "One system, six disciplines." Selecting a capability shows what it covers
 * and lights up the real work that used it. Plain buttons + live region, so
 * it works by keyboard and screen reader; each item also links to its page.
 */
export function CapabilityMap({
  capabilities,
  work,
}: {
  capabilities: Capability[];
  work: WorkRef[];
}) {
  const [active, setActive] = useState(capabilities[0].slug);
  const current = capabilities.find((c) => c.slug === active)!;
  const related = work.filter((w) => w.capabilities.includes(active));

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
      <ul className="lg:col-span-6" aria-label="Capabilities">
        {capabilities.map((c) => {
          const isActive = c.slug === active;
          return (
            <li key={c.slug} className="border-t border-rule last:border-b">
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(c.slug)}
                onMouseEnter={() => setActive(c.slug)}
                className="group flex w-full items-baseline gap-5 py-5 text-left"
              >
                <span className={`font-mono text-sm ${isActive ? "text-accent" : "text-fg-muted"}`}>
                  {c.index}
                </span>
                <span
                  className={`text-h3 transition-colors duration-[var(--dur-1)] ${
                    isActive ? "text-fg" : "text-fg-muted group-hover:text-fg"
                  }`}
                >
                  {c.title}
                </span>
                <span
                  aria-hidden
                  className={`ml-auto font-mono text-accent transition-opacity duration-[var(--dur-2)] ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                >
                  +
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="lg:col-span-5 lg:col-start-8" aria-live="polite">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)]">
          <p className="text-lead">{current.short}</p>
          <ul className="mt-6 space-y-2 border-l border-rule pl-5 text-fg-muted">
            {current.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-fg-muted">
            <span className="font-mono text-accent">↳ </span>
            {current.connects}
          </p>

          <div className="mt-8 border-t border-rule pt-5">
            <p className="text-label text-fg-muted">Related work</p>
            {related.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {related.map((w) => (
                  <li key={w.slug}>
                    <Link
                      href={`/work/${w.slug}`}
                      className="inline-flex items-center rounded-full border border-rule px-3 py-1 text-sm hover:border-fg"
                    >
                      {w.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-fg-muted">
                Case studies for this practice are in preparation.
              </p>
            )}
          </div>

          <Link
            href={`/capabilities/${current.slug}`}
            className="group mt-8 inline-flex items-center gap-2 font-medium"
          >
            <span className="link-underline">More on {current.title.toLowerCase()}</span>
            <ArrowRight aria-hidden className="size-4 text-accent" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}

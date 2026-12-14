import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Work } from "@/content/work";

/** Editorial index of work (borrowed from Concept 1 — The Ledger). */
export function WorkIndex({ items }: { items: Work[] }) {
  return (
    <ol className="border-b border-rule">
      {items.map((w, i) => (
        <li key={w.slug} className="border-t border-rule">
          <Link
            href={`/work/${w.slug}`}
            data-cursor="View"
            className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-6 md:grid-cols-12 md:gap-6"
          >
            <span className="font-mono text-sm text-fg-muted md:col-span-1">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-h3 transition-colors duration-[var(--dur-1)] group-hover:text-accent md:col-span-5">
              {w.name}
            </span>
            <ArrowRight
              aria-hidden
              className="size-5 justify-self-end text-fg-muted transition-[color,transform] duration-[var(--dur-2)] group-hover:translate-x-1 group-hover:text-accent md:order-last md:col-span-1"
              strokeWidth={1.5}
            />
            <span className="col-start-2 text-fg-muted md:col-span-5 md:col-start-auto">
              {w.scope.join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

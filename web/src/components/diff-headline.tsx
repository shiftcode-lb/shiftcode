import type { CSSProperties } from "react";

/**
 * "The Diff" — the signature hero headline (WEBSITE_ARCHITECTURE.md §4).
 *
 * Removed lines appear and are struck through in coral; the added lines (the
 * real H1) then type in with a green gutter. Pure CSS: plays once, never
 * loops, and shows the final state immediately under reduced motion.
 * The removed lines are decorative for assistive tech; the H1 carries the meaning.
 */
export function DiffHeadline({
  removed,
  added,
  className = "",
  headlineClassName = "",
}: {
  removed: string[];
  added: string[];
  className?: string;
  headlineClassName?: string;
}) {
  return (
    <div className={`diff-animate ${className}`}>
      <div aria-hidden className="text-h3 mb-6 font-normal md:mb-8">
        {removed.map((line, i) => (
          <p
            key={line}
            className="diff-line diff-removed"
            style={{ "--i": i } as CSSProperties}
          >
            <span className="diff-gutter text-coral">−</span>
            <span className="diff-text w-fit">{line}</span>
          </p>
        ))}
      </div>
      <h1 className={`text-display-xl ${headlineClassName}`}>
        {added.map((line, i) => (
          <span
            key={line}
            className="diff-line diff-added"
            style={{ "--i": i } as CSSProperties}
          >
            <span aria-hidden className="diff-gutter text-[0.45em] leading-[2.1] text-green">
              +
            </span>
            <span>{line}</span>
          </span>
        ))}
      </h1>
    </div>
  );
}

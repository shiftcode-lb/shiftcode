/**
 * A giant outlined word that drifts sideways as its section scrolls by.
 * Purely decorative (aria-hidden), sits behind the section content.
 * The parent section must be `relative` and clip horizontal overflow.
 */
export function OutlineWord({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div aria-hidden data-scroll="through" className={`outline-word ${className}`}>
      {text}
    </div>
  );
}

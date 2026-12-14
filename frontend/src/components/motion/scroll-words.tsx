import { Fragment, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";

/**
 * Scroll-scrubbed word reveal: words start dim and light up one by one as the
 * heading moves up the screen. Text stays real text (selectable, readable by
 * screen readers); only opacity is animated. Works for headings that mix plain
 * text with styled spans (e.g. the serif-italic accent word).
 *
 * Driven by ScrollEngine (data-scroll="words" → --p). Without JS or with reduced
 * motion, all words are fully visible.
 */
export function ScrollWords({ children }: { children: ReactNode }) {
  const counter = { i: 0 };
  const content = split(children, counter);
  return (
    <span data-scroll="words" className="sw" style={{ "--n": counter.i } as CSSProperties}>
      {content}
    </span>
  );
}

function split(node: ReactNode, c: { i: number }): ReactNode {
  if (typeof node === "string") {
    return node.split(/(\s+)/).map((part, k) =>
      part === "" ? null : /^\s+$/.test(part) ? (
        part
      ) : (
        <span key={k} className="sw-w" style={{ "--i": c.i++ } as CSSProperties}>
          {part}
        </span>
      ),
    );
  }
  if (Array.isArray(node)) {
    return node.map((child, k) => <Fragment key={k}>{split(child, c)}</Fragment>);
  }
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    if (el.props.children === undefined) return el;
    return cloneElement(el, undefined, split(el.props.children, c));
  }
  return node;
}

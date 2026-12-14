import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ScrollWords } from "./motion/scroll-words";

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
  external?: boolean;
  className?: string;
} & Omit<ComponentProps<"a">, "href">;

/** Navigation always renders as a link (DESIGN_SYSTEM.md §7). */
export function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  external,
  className = "",
  ...rest
}: ButtonProps) {
  const base =
    "group inline-flex items-center justify-center gap-2 rounded-[6px] font-medium transition-colors duration-[var(--dur-1)] whitespace-nowrap";
  const sizes = size === "lg" ? "h-14 px-7 text-lg" : "h-11 px-5 text-base";
  const variants =
    variant === "primary"
      ? "bg-accent-fill text-on-accent hover:bg-fg hover:text-bg"
      : "border border-rule text-fg hover:border-fg";
  const cls = `${base} ${sizes} ${variants} ${className}`;
  const Icon = external ? ArrowUpRight : ArrowRight;
  const icon = (
    <Icon
      aria-hidden
      className="size-4 transition-transform duration-[var(--dur-2)] group-hover:translate-x-0.5"
      strokeWidth={1.75}
    />
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} data-magnetic {...rest}>
        {children}
        {icon}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={cls} data-magnetic {...rest}>
      {children}
      {icon}
    </Link>
  );
}

export function TextLink({
  href,
  children,
  external,
  className = "",
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  const cls = `group inline-flex items-center gap-1.5 font-medium text-fg ${className}`;
  const inner = (
    <>
      <span className="link-underline">{children}</span>
      {external ? (
        <ArrowUpRight aria-hidden className="size-4 text-accent" strokeWidth={1.75} />
      ) : (
        <ArrowRight
          aria-hidden
          className="size-4 text-accent transition-transform duration-[var(--dur-2)] group-hover:translate-x-0.5"
          strokeWidth={1.75}
        />
      )}
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/** Mono label with an optional coral micro-marker. */
export function Eyebrow({
  children,
  marker = true,
  className = "",
}: {
  children: ReactNode;
  marker?: boolean;
  className?: string;
}) {
  return (
    <p className={`text-label flex items-center gap-2.5 text-fg-muted ${className}`}>
      {marker && <span aria-hidden className="inline-block size-1.5 rounded-full bg-micro" />}
      {children}
    </p>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  intro,
  id,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
}) {
  return (
    <header className="grid gap-6 md:grid-cols-12 md:gap-6" data-reveal>
      <div className="md:col-span-4">
        <Eyebrow>{eyebrow}</Eyebrow>
      </div>
      <div className="md:col-span-8">
        <h2 id={id} className="text-h2 max-w-[22ch]">
          <ScrollWords>{title}</ScrollWords>
        </h2>
        {intro && <p className="text-lead mt-5 max-w-[60ch] text-fg-muted">{intro}</p>}
      </div>
    </header>
  );
}

/** Small mono key–value list used in case studies and the Lab. */
export function MetaRail({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="border-t border-rule pt-3">
          <dt className="text-label text-fg-muted">{item.label}</dt>
          <dd className="mt-1.5 text-fg">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-rule px-3 py-1 text-sm text-fg-muted">
      {children}
    </span>
  );
}

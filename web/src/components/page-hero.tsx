import Link from "next/link";
import type { ReactNode } from "react";
import { Eyebrow } from "./ui";
import { ScrollWords } from "./motion/scroll-words";

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="pt-[calc(var(--header-h)+clamp(48px,8vw,120px))] pb-16 md:pb-24">
      <div className="container-site">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="text-display-l mt-8 max-w-[16ch]">{title}</h1>
        {intro && <p className="text-lead mt-8 max-w-[58ch] text-fg-muted">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function CtaBand({ title, href = "/start", label = "Start a project" }: { title: ReactNode; href?: string; label?: string }) {
  return (
    <section className="border-t border-rule py-20 md:py-28">
      <div className="container-site flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <h2 className="text-h1 max-w-[18ch]">
          <ScrollWords>{title}</ScrollWords>
        </h2>
        <Link
          data-magnetic
          href={href}
          className="inline-flex h-14 shrink-0 items-center rounded-[6px] bg-accent-fill px-7 text-lg font-medium text-on-accent transition-colors hover:bg-fg hover:text-bg"
        >
          {label} →
        </Link>
      </div>
    </section>
  );
}

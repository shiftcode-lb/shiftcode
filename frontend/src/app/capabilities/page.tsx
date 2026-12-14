import { JsonLd, breadcrumbs, pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBand, PageHero } from "@/components/page-hero";
import { capabilities } from "@/content/capabilities";

export const metadata = pageMetadata({
  title: "Capabilities",
  description:
    "AI and intelligent systems, custom software engineering, cybersecurity, UI/UX and product design, business automation and digital growth.",
  path: "/capabilities",
});

export default function CapabilitiesPage() {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Capabilities", path: "/capabilities" }])} />
      <PageHero
        eyebrow="Capabilities"
        title={
          <>
            One team. <span className="font-serif font-normal italic">Six</span> disciplines.
          </>
        }
        intro="Most projects need more than one of these. Because they sit in one small team, they're planned together from the start."
      />
      <section className="pb-28">
        <ol className="container-site border-b border-rule">
          {capabilities.map((c) => (
            <li key={c.slug} className="border-t border-rule" data-reveal>
              <Link
                href={`/capabilities/${c.slug}`}
                className="group grid gap-4 py-10 md:grid-cols-12 md:gap-6"
              >
                <span className="font-mono text-sm text-accent md:col-span-1">{c.index}</span>
                <h2 className="text-h2 transition-colors group-hover:text-accent md:col-span-5">{c.title}</h2>
                <p className="text-fg-muted md:col-span-5">{c.short}</p>
                <ArrowRight
                  aria-hidden
                  className="hidden size-6 justify-self-end text-fg-muted transition-[color,transform] group-hover:translate-x-1 group-hover:text-accent md:col-span-1 md:block"
                  strokeWidth={1.5}
                />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <CtaBand title="Not sure which you need? Start from the problem." />
    </>
  );
}

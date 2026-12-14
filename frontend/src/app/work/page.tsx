import { JsonLd, breadcrumbs, pageMetadata } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import { CtaBand, PageHero } from "@/components/page-hero";
import { work } from "@/content/work";

export const metadata = pageMetadata({
  title: "Work",
  description:
    "Selected ShiftCode projects: AI assistants, custom platforms, brand websites and SEO — all live and verifiable.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Work", path: "/work" }])} />
      <PageHero
        eyebrow="Work"
        title={
          <>
            Selected <span className="font-serif font-normal italic">shifts</span>.
          </>
        }
        intro="A small studio, so every project gets the founders' attention. Each one below is live — follow the links and see for yourself."
      />
      <section className="pb-28">
        <ul className="container-site grid gap-x-6 gap-y-16 md:grid-cols-2">
          {work.map((w, i) => (
            <li key={w.slug} data-reveal>
              <Link href={`/work/${w.slug}`} className="group block" data-cursor="View">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] border border-rule bg-bg-raised">
                  <Image
                    src={w.image.src}
                    alt={w.image.alt}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    // First row is above the fold: let the browser discover it immediately (LCP).
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    className="object-cover object-top transition-transform duration-[var(--dur-4)] ease-[var(--ease-out)] group-hover:scale-[1.02]"
                  />
                </div>
                <div className="mt-5 flex items-baseline gap-4">
                  <span className="font-mono text-sm text-fg-muted">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className="text-h3 transition-colors group-hover:text-accent">{w.name}</h2>
                </div>
                <p className="mt-2 pl-10 text-fg-muted">{w.summary}</p>
                <p className="text-label mt-3 pl-10 text-fg-muted">{w.scope.join(" · ")}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand title="Have a project that needs this kind of care?" />
    </>
  );
}

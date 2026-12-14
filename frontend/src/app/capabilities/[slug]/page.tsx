import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, abs, breadcrumbs, fitDescription, pageMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/page-hero";
import { Eyebrow } from "@/components/ui";
import { capabilities, getCapability } from "@/content/capabilities";
import { work } from "@/content/work";

export function generateStaticParams() {
  return capabilities.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/capabilities/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCapability(slug);
  if (!c) return {};
  return pageMetadata({
    title: c.title,
    description: fitDescription(`${c.short} ${c.deliverables.slice(0, 2).join(", ")} — by ShiftCode.`, c.short),
    path: `/capabilities/${c.slug}`,
  });
}

export default async function CapabilityPage({ params }: PageProps<"/capabilities/[slug]">) {
  const { slug } = await params;
  const c = getCapability(slug);
  if (!c) notFound();
  const related = work.filter((w) => w.capabilities.includes(c.slug));
  const others = capabilities.filter((x) => x.slug !== c.slug);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs([
            { name: "Capabilities", path: "/capabilities" },
            { name: c.title, path: `/capabilities/${c.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: c.title,
            serviceType: c.title,
            description: c.problem,
            url: abs(`/capabilities/${c.slug}`),
            provider: { "@id": `${abs("/")}/#organization` },
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: c.title,
              itemListElement: c.deliverables.map((d) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: d } })),
            },
          },
        ]}
      />
      <section className="pt-[calc(var(--header-h)+clamp(48px,8vw,120px))] pb-20">
        <div className="container-site">
          <nav aria-label="Breadcrumb" className="text-label text-fg-muted">
            <Link href="/capabilities" className="link-underline">
              Capabilities
            </Link>
            <span aria-hidden> / </span>
            <span aria-current="page" className="text-fg">
              {c.index}
            </span>
          </nav>
          <h1 className="text-display-l mt-8 max-w-[14ch]">{c.title}</h1>
          <p className="text-lead mt-8 max-w-[52ch] text-fg-muted">{c.short}</p>
        </div>
      </section>

      <section data-theme="paper" className="section-y">
        <div className="container-site grid gap-14 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <Eyebrow>The problem</Eyebrow>
          </div>
          <div className="md:col-span-7">
            <p className="text-h3 font-normal leading-snug">{c.problem}</p>
          </div>

          <div className="md:col-span-4">
            <Eyebrow>What we do</Eyebrow>
          </div>
          <ul className="md:col-span-7">
            {c.deliverables.map((d) => (
              <li key={d} className="diff-line border-t border-rule py-4 text-lg last:border-b">
                <span aria-hidden className="diff-gutter text-accent">+</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>

          <div className="md:col-span-4">
            <Eyebrow>How it connects</Eyebrow>
          </div>
          <p className="text-fg-muted md:col-span-7">{c.connects}</p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-site grid gap-14 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <Eyebrow>Related work</Eyebrow>
          </div>
          <div className="md:col-span-7">
            {related.length ? (
              <ul className="border-b border-rule">
                {related.map((w) => (
                  <li key={w.slug} className="border-t border-rule">
                    <Link href={`/work/${w.slug}`} className="group flex items-baseline justify-between gap-6 py-5">
                      <span className="text-h3 transition-colors group-hover:text-accent">{w.name}</span>
                      <span className="hidden text-fg-muted sm:block">{w.scope.join(" · ")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-fg-muted">
                Case studies for this practice are in preparation. Ask us about our approach directly.
              </p>
            )}
          </div>

          <div className="md:col-span-4">
            <Eyebrow>Other capabilities</Eyebrow>
          </div>
          <ul className="flex flex-wrap gap-2 md:col-span-7">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/capabilities/${o.slug}`}
                  className="inline-flex rounded-full border border-rule px-3.5 py-1.5 text-sm hover:border-fg"
                >
                  {o.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title={`Talk to us about ${c.title.toLowerCase()}.`} href={`/start?capability=${c.slug}`} />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, abs, breadcrumbs, fitDescription, pageMetadata } from "@/lib/seo";
import { ScrollScreen } from "@/components/scroll-screen";
import { CtaBand } from "@/components/page-hero";
import { Button, Eyebrow, MetaRail } from "@/components/ui";
import { getWork, work } from "@/content/work";
import { capabilities } from "@/content/capabilities";

export function generateStaticParams() {
  return work.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const w = getWork(slug);
  if (!w) return {};
  return pageMetadata({
    title: w.name,
    description: fitDescription(`${w.summary} A ShiftCode project: ${w.scope.join(", ").toLowerCase()}.`, w.summary),
    path: `/work/${w.slug}`,
    type: "article",
    image: { url: w.image.src, alt: w.image.alt },
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const w = getWork(slug);
  if (!w) notFound();

  const idx = work.findIndex((x) => x.slug === w.slug);
  const next = work[(idx + 1) % work.length];
  const caps = capabilities.filter((c) => w.capabilities.includes(c.slug));

  return (
    <article>
      <JsonLd
        data={[
          breadcrumbs([
            { name: "Work", path: "/work" },
            { name: w.name, path: `/work/${w.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: w.name,
            description: w.overview,
            url: abs(`/work/${w.slug}`),
            image: abs(w.image.src),
            creator: { "@id": `${abs("/")}/#organization` },
            keywords: w.scope.join(", "),
            sameAs: w.liveUrl,
          },
        ]}
      />
      <header className="pt-[calc(var(--header-h)+clamp(40px,7vw,104px))]">
        <div className="container-site">
          <nav aria-label="Breadcrumb" className="text-label text-fg-muted">
            <Link href="/work" className="link-underline">
              Work
            </Link>
            <span aria-hidden> / </span>
            <span aria-current="page" className="text-fg">
              {w.name}
            </span>
          </nav>
          <h1 className="text-display-l mt-8 max-w-[16ch]">{w.name}</h1>
          <p className="text-lead mt-6 max-w-[48ch] text-fg-muted">{w.summary}</p>
          <div className="mt-12">
            <MetaRail
              items={[
                { label: "Scope", value: w.scope.join(", ") },
                {
                  label: "Capabilities",
                  value: (
                    <span className="flex flex-wrap gap-x-3">
                      {caps.map((c) => (
                        <Link key={c.slug} href={`/capabilities/${c.slug}`} className="link-underline">
                          {c.title}
                        </Link>
                      ))}
                    </span>
                  ),
                },
                {
                  label: "Live",
                  value: (
                    <a href={w.liveUrl} target="_blank" rel="noopener noreferrer" className="link-underline">
                      {new URL(w.liveUrl).host} ↗
                    </a>
                  ),
                },
                { label: "Studio", value: "ShiftCode" },
              ]}
            />
          </div>
        </div>
      </header>

      <div className="container-site mt-16 md:mt-24">
        <ScrollScreen
          {...w.image}
          aspect={w.image.kind === "page" ? "16 / 10" : `${w.image.width} / ${w.image.height}`}
          priority
          sizes="100vw"
          label={new URL(w.liveUrl).host}
        />
      </div>

      <section data-theme="paper" className="section-y mt-24">
        <div className="container-site grid gap-10 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <Eyebrow>The project</Eyebrow>
          </div>
          <div className="md:col-span-7">
            <p className="text-h3 font-normal leading-snug">{w.overview}</p>
            {w.notes && (
              <ul className="mt-10 space-y-4">
                {w.notes.map((n) => (
                  <li key={n} className="diff-line text-lg text-fg-muted">
                    <span aria-hidden className="diff-gutter text-accent">+</span>
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-12">
              <Button href={w.liveUrl} external>
                Visit the live site
              </Button>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="Next project" className="border-t border-rule">
        <Link href={`/work/${next.slug}`} className="group container-site flex items-end justify-between gap-6 py-16">
          <span>
            <span className="text-label block text-fg-muted">Next project</span>
            <span className="text-h1 mt-3 block transition-colors group-hover:text-accent">{next.name}</span>
          </span>
          <span aria-hidden className="text-h1 text-accent transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      </nav>

      <CtaBand title="Want a result like this?" href={`/start?ref=${w.slug}`} />
    </article>
  );
}

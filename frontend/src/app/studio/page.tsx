import { JsonLd, breadcrumbs, pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { CtaBand, PageHero } from "@/components/page-hero";
import { Eyebrow } from "@/components/ui";
import { founders } from "@/content/team";

export const metadata = pageMetadata({
  title: "Studio",
  description:
    "ShiftCode is founded by a security researcher, a designer and an AI engineer. Meet the team and how we work.",
  path: "/studio",
});

const principles = [
  { title: "Small and senior", text: "You work directly with the people designing and building your product." },
  { title: "Security is a standard", text: "Not an add-on. It shapes decisions from the first conversation." },
  { title: "Show, don't claim", text: "We'd rather show you a working thing than describe one." },
  { title: "Teach what we know", text: "Through the Academy, we share the practices we use on client work." },
];

export default function StudioPage() {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Studio", path: "/studio" }])} />
      <PageHero
        eyebrow="Studio"
        title={
          <>
            Three disciplines, <span className="font-serif font-normal italic">one</span> table.
          </>
        }
        intro="ShiftCode was founded by a security researcher, a designer and an AI engineer who wanted design, intelligence and security decided together — not handed between teams."
      />

      <section className="pb-24">
        <ul className="container-site grid gap-x-6 gap-y-20">
          {founders.map((p, i) => (
            <li key={p.name} className="grid items-end gap-8 md:grid-cols-12 md:gap-6" data-reveal>
              <div className={`md:col-span-5 ${i % 2 ? "md:order-2 md:col-start-8" : ""}`}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-bg-raised">
                  <Image
                    src={p.photo.src}
                    alt={`Portrait of ${p.name}`}
                    fill
                    sizes="(min-width: 768px) 40vw, 100vw"
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    className="object-contain object-bottom"
                  />
                </div>
              </div>
              <div className={`md:col-span-6 ${i % 2 ? "md:order-1 md:col-start-1" : "md:col-start-7"}`}>
                <p className="text-label text-fg-muted">
                  {p.role} · {p.focus}
                </p>
                <h2 className="text-h1 mt-3">{p.name}</h2>
                <p className="text-lead mt-5 max-w-[48ch] text-fg-muted">{p.bio}</p>
                <ul className="mt-6 flex gap-6">
                  {p.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="link-underline">
                        {l.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section data-theme="paper" className="section-y">
        <div className="container-site">
          <Eyebrow>How we work</Eyebrow>
          <ol className="mt-12 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, i) => (
              <li key={p.title} className="border-t border-rule pt-5">
                <p className="font-mono text-sm text-accent">0{i + 1}</p>
                <h3 className="text-h3 mt-3">{p.title}</h3>
                <p className="mt-3 text-fg-muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y">
        <div className="container-site grid gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <Eyebrow>Careers</Eyebrow>
          </div>
          <div className="md:col-span-7">
            <p className="text-h3 font-normal">
              We don&apos;t have open roles listed right now. If you build carefully and want to grow with a
              small team, we&apos;d still like to hear from you.
            </p>
            <a href="mailto:shiftcode.lb@gmail.com?subject=Careers" className="link-underline mt-6 inline-block">
              Write to us →
            </a>
          </div>
        </div>
      </section>

      <CtaBand title="Work with the people who build it." />
    </>
  );
}

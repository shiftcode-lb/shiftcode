import { JsonLd, breadcrumbs, pageMetadata } from "@/lib/seo";
import { FlowSimulator } from "@/components/flow-simulator";
import { CtaBand, PageHero } from "@/components/page-hero";
import { Eyebrow } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Intelligence Lab",
  description:
    "ShiftCode's Intelligence Lab: working experiments in AI, automation and security that you can try in the browser.",
  path: "/lab",
});

const upcoming = [
  {
    name: "Security headers check",
    text: "Enter a site you own; get a plain-language read of its public security headers and TLS setup. Passive checks only.",
  },
  {
    name: "Discovery brief assistant",
    text: "Describe a project in your own words; an AI turns it into a structured, editable brief you can send to us.",
  },
  {
    name: "Prompt-injection playground",
    text: "Try to talk a sandboxed assistant out of a harmless secret — and see the defences that stop you.",
  },
];

export default function LabPage() {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Intelligence Lab", path: "/lab" }])} />
      <PageHero
        eyebrow="ShiftCode Intelligence Lab"
        title={
          <>
            Working experiments, <span className="font-serif font-normal italic">in public</span>.
          </>
        }
        intro="The Lab is where we prove ideas by building them. Everything here is labelled for what it is: an experiment, with its limits stated."
      />

      <section className="pb-24">
        <div className="container-site">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-h2">Automation flow simulator</h2>
            <p className="text-label text-fg-muted">Live · runs in your browser</p>
          </div>
          <FlowSimulator />
          <div className="mt-10 grid gap-8 md:grid-cols-12 md:gap-6">
            <div className="md:col-span-4">
              <Eyebrow>How it works</Eyebrow>
            </div>
            <div className="space-y-4 text-fg-muted md:col-span-7">
              <p>
                This simulates the pattern behind assistants like Nova: a message arrives, AI classifies the
                intent and drafts a reply from approved knowledge, and a person approves before anything is
                sent or recorded.
              </p>
              <p>
                <span className="text-fg">Limits:</span> data is simulated and nothing leaves your browser. In
                a real deployment the classifier, knowledge source and integrations are specific to your
                business, and every integration is reviewed for the data it can access.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-rule">
        <div className="container-site">
          <Eyebrow>In development</Eyebrow>
          <ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
            {upcoming.map((u) => (
              <li key={u.name} className="border-t border-rule pt-5">
                <h3 className="text-h3">{u.name}</h3>
                <p className="mt-3 text-fg-muted">{u.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title="Want one of these working inside your business?" href="/start?ref=lab" />
    </>
  );
}

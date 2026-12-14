import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DiffHeadline } from "@/components/diff-headline";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { ProjectCarousel } from "@/components/project-carousel";
import { HowWeWork, type ProcessStep } from "@/components/how-we-work";
import { AcademyBridge } from "@/components/academy-bridge";
import { ScrollScreen } from "@/components/scroll-screen";
import { CapabilityMap } from "@/components/capability-map";
import { SolutionsSelector } from "@/components/solutions-selector";
import { FlowSimulator } from "@/components/flow-simulator";
import { WorkIndex } from "@/components/work-index";
import { OutlineWord } from "@/components/motion/outline-word";
import { ScrollWords } from "@/components/motion/scroll-words";
import { Marquee } from "@/components/motion/marquee";
import { Button, Eyebrow, SectionHeader, TextLink } from "@/components/ui";
import { capabilities } from "@/content/capabilities";
import { featuredWork, work } from "@/content/work";
import { solutions } from "@/content/solutions";
import { site, whatsappHref } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  absoluteTitle: `${site.name} — ${site.descriptor.replace(/\.$/, "")}`,
  description: site.metaDescription,
  path: "/",
});

const securityPractice = [
  {
    title: "Threat-model first",
    text: "Before building, we map what could go wrong — data, access, integrations — and design around it.",
  },
  {
    title: "Tested by people who break things",
    text: "Our security practice reviews what our engineers build, using the same techniques we use in assessments.",
  },
  {
    title: "AI with boundaries",
    text: "AI features get explicit limits, human approval where it matters, and checks for prompt injection and data leakage.",
  },
  {
    title: "Explained plainly",
    text: "Findings come with what they mean for your business and what to fix first — not a wall of jargon.",
  },
];

const pillars = ["Intelligent", "Secure by default", "Crafted", "Accountable"] as const;

const processSteps: ProcessStep[] = [
  {
    title: "Discover",
    text: "We learn the problem, the people and the constraints — and what success looks like.",
    checks: ["The problem", "The people", "Success criteria"],
    art: "discover",
  },
  {
    title: "Design",
    text: "Flows, interfaces and architecture, threat-modelled before code is written.",
    checks: ["User flows", "Interfaces", "Threat model"],
    art: "design",
  },
  {
    title: "Build",
    text: "Small, reviewed increments you can see and test as they land.",
    checks: ["Small increments", "Code review", "Testable builds"],
    art: "build",
  },
  {
    title: "Harden & hand over",
    text: "Security review, performance pass, documentation — and support after launch.",
    checks: ["Security review", "Performance pass", "Docs & support"],
    art: "harden",
  },
];

export default function HomePage() {
  const workRefs = work.map(({ slug, name, capabilities }) => ({ slug, name, capabilities }));

  return (
    <>
      {/* ── 1 · Signature hero ───────────────────────────────── */}
      <section
        aria-labelledby="hero-title"
        data-theme="ink"
        data-scroll="exit"
        className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
      >
        <HeroBackdrop />

        <div className="container-site relative flex flex-1 flex-col justify-end pb-24 pt-[calc(var(--header-h)+70vw)] md:justify-center md:pb-32 md:pt-[calc(var(--header-h)+48px)]">
          <div className="hero-exit-content max-w-[880px] md:max-w-[58%] xl:max-w-[60%]">
            <div id="hero-title">
              <DiffHeadline
                removed={["Manual follow-ups.", "Exposed systems.", "Confusing products."]}
                added={["Intelligent systems,", "designed well and", "built to hold."]}
                headlineClassName="hero-display"
              />
            </div>
            <p className="text-lead mt-9 max-w-[44ch] text-white/80">
              ShiftCode designs and builds AI, custom software and automation — with security
              engineered in from the first sketch. A small, senior team; you work with the people who
              build it.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button href="/start" size="lg">
                Start a project
              </Button>
              <Button
                href="#work"
                variant="secondary"
                size="lg"
                className="border-white/25 bg-navy/40 backdrop-blur-sm"
              >
                See the work
              </Button>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <a
          href="#live"
          className="group absolute bottom-8 left-[max(var(--page-x),calc((100%-1440px)/2+var(--page-x)))] hidden items-center gap-4 text-white/70 transition-colors hover:text-green md:flex"
        >
          <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-white/20">
            <span className="scroll-cue-dot absolute left-0 top-0 block h-1.5 w-px bg-green" />
          </span>
          <span className="text-label">Scroll</span>
          <span className="sr-only"> to the live projects</span>
        </a>
      </section>

      {/* ── Live projects carousel ───────────────────────────── */}
      <section id="live" aria-label="Live projects" className="pb-24 pt-10 md:pb-32 md:pt-14">
        <div className="container-site mb-6">
          <Eyebrow>Live now</Eyebrow>
          {/* Keeps the heading outline valid (h1 → h2 → slide h3s) without changing the design. */}
          <h2 className="sr-only">Live projects</h2>
        </div>
        <ProjectCarousel items={work} />
      </section>

      {/* ── 2 · Selected work ────────────────────────────────── */}
      <section
        id="work"
        data-theme="white"
        aria-labelledby="work-title"
        className="section-y relative overflow-x-clip"
      >
        <OutlineWord text="Shipped" className="right-[-4vw] top-[clamp(40px,6vw,96px)]" />
        <div className="container-site relative z-[1]">
          <SectionHeader
            id="work-title"
            eyebrow="Selected work"
            title={
              <>
                Real products, <span className="font-serif font-normal italic">shipped</span>.
              </>
            }
            intro="Each project below is live. Scroll through the frames to move through the real sites."
          />

          <div className="mt-20 space-y-28 md:space-y-40">
            {featuredWork.map((w, i) => (
              <article
                key={w.slug}
                className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6"
                aria-labelledby={`feature-${w.slug}`}
              >
                <div className={`lg:col-span-7 ${i % 2 ? "lg:order-2 lg:col-start-6" : ""}`} data-reveal>
                  {/* Frame settles from a tilt as it arrives; scope tags float with parallax (lg+). */}
                  <div data-scroll="through" className="relative">
                    <div className="frame-tilt">
                      <ScrollScreen
                        {...w.image}
                        aspect={w.image.kind === "page" ? "4 / 3" : `${w.image.width} / ${w.image.height}`}
                        label={new URL(w.liveUrl).host}
                      />
                    </div>
                    {w.scope.slice(0, 2).map((s, k) => (
                      <span
                        key={s}
                        aria-hidden
                        className={`float-chip ${
                          k === 0 ? "-top-5 right-[6%] [--d:90px]" : "bottom-[14%] -left-6 [--d:-70px]"
                        }`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div
                  className={`lg:col-span-4 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-9"}`}
                  data-reveal
                >
                  <p className="font-mono text-sm text-fg-muted">{String(i + 1).padStart(2, "0")}</p>
                  <h3 id={`feature-${w.slug}`} className="text-h2 mt-3">
                    {w.name}
                  </h3>
                  <p className="mt-4 text-fg-muted">{w.summary}</p>
                  <p className="text-label mt-6 text-fg-muted">{w.scope.join(" · ")}</p>
                  <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                    <TextLink href={`/work/${w.slug}`}>Read the project</TextLink>
                    <TextLink href={w.liveUrl} external>
                      Visit live site
                    </TextLink>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-28" data-reveal>
            <Eyebrow>Index of work</Eyebrow>
            <div className="mt-6">
              <WorkIndex items={work} />
            </div>
          </div>
        </div>
      </section>

      {/* ── 3 · Capabilities ─────────────────────────────────── */}
      <section aria-labelledby="cap-title" className="section-y">
        <div className="container-site">
          <SectionHeader
            id="cap-title"
            eyebrow="Capabilities"
            title={
              <>
                One system, <span className="font-serif font-normal italic">six</span> disciplines.
              </>
            }
            intro="Design, intelligence, engineering and security sit in one small team — so they're decided together, not stitched together at the end."
          />
          <div className="mt-16">
            <CapabilityMap capabilities={capabilities} work={workRefs} />
          </div>
        </div>
      </section>

      {/* ── 4 · Security, built in ───────────────────────────── */}
      <section data-theme="paper" aria-labelledby="sec-title" className="section-y relative overflow-x-clip">
        <OutlineWord text="Secure" className="left-[-3vw] bottom-[clamp(24px,4vw,64px)]" />
        <div className="container-site relative z-[1]">
          <SectionHeader
            id="sec-title"
            eyebrow="Security, built in"
            title={
              <>
                Secure by <span className="font-serif font-normal italic">construction</span>, not by
                patch.
              </>
            }
            intro="One of our founders is a penetration tester. That changes how everything we build is designed, reviewed and handed over."
          />
          <ol data-scroll="enter" className="steps steps--lg relative mt-16 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
            {securityPractice.map((p, i) => (
              <li key={p.title} className="step border-t border-rule pt-5" style={{ "--i": i } as CSSProperties}>
                <p className="font-mono text-sm text-accent">0{i + 1}</p>
                <h3 className="text-h3 mt-3">{p.title}</h3>
                <p className="mt-3 text-fg-muted">{p.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4" data-reveal>
            <Button href="/capabilities/security">Security assessments</Button>
            <p className="text-sm text-fg-muted">
              Coming to the Lab: a passive security-headers check for your own site.
            </p>
          </div>
        </div>
      </section>

      {/* ── 5 · Intelligence Lab ─────────────────────────────── */}
      <section aria-labelledby="lab-title" className="section-y">
        <div className="container-site">
          <SectionHeader
            id="lab-title"
            eyebrow="ShiftCode Intelligence Lab"
            title={
              <>
                Don&apos;t take our word for it. <span className="font-serif font-normal italic">Try it.</span>
              </>
            }
            intro="The Lab is where we build working experiments in public. This one shows how we automate a business workflow while keeping a person in charge."
          />
          <div className="mt-14" data-reveal>
            <FlowSimulator />
          </div>
          <div className="mt-8">
            <TextLink href="/lab">Explore the Lab</TextLink>
          </div>
        </div>
      </section>

      {/* ── 6 · Solutions ────────────────────────────────────── */}
      <section data-theme="white" aria-labelledby="sol-title" className="section-y">
        <div className="container-site">
          <SectionHeader
            id="sol-title"
            eyebrow="Solutions"
            title="What are you trying to fix?"
            intro="Start from the problem. We'll map it to the right mix of design, engineering, AI and security."
          />
          <div className="mt-16">
            <SolutionsSelector
              solutions={solutions}
              work={work.map(({ slug, name }) => ({ slug, name }))}
              capabilities={capabilities.map(({ slug, title }) => ({ slug, title }))}
            />
          </div>
        </div>
      </section>

      {/* ── Values band (brand pillars, BRAND_STRATEGY.md §3) ─── */}
      <section aria-label="What we stand for" className="overflow-x-clip py-16 md:py-24">
        <ul className="sr-only">
          {pillars.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        <Marquee items={pillars} />
        <div className="mt-2 md:mt-4">
          <Marquee items={pillars} reverse outline speed={30} />
        </div>
      </section>

      {/* ── 7 · How we work (pinned process) ─────────────────── */}
      <HowWeWork steps={processSteps} />

      {/* ── 8 · Academy: a learning path that draws itself ───── */}
      <AcademyBridge />

      {/* ── 9 · Start a project ──────────────────────────────── */}
      <section data-theme="white" aria-labelledby="start-title" className="section-y relative overflow-x-clip border-t border-rule">
        <OutlineWord text="Shift" className="right-[-2vw] bottom-[clamp(16px,3vw,48px)]" />
        <div className="container-site relative z-[1]">
          <Eyebrow>Start a project</Eyebrow>
          <h2 id="start-title" className="text-display-l mt-8 max-w-[14ch]">
            <ScrollWords>
              What do you want to <span className="font-serif font-normal italic">shift</span>?
            </ScrollWords>
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Link
              href="/start"
              data-cursor="Start"
              className="group flex items-center justify-between rounded-[12px] bg-green p-8 text-navy transition-colors hover:bg-navy hover:text-white"
            >
              <span>
                <span className="text-h3 block">Describe your project</span>
                <span className="mt-1 block">A short guided brief — about three minutes.</span>
              </span>
              <span aria-hidden className="text-h2 transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-[12px] border border-rule bg-bg-raised p-8 transition-colors hover:border-fg"
            >
              <span>
                <span className="text-h3 block">Message us on WhatsApp</span>
                <span className="mt-1 block text-fg-muted">For a quick question first.</span>
              </span>
              <ArrowUpRight aria-hidden className="size-7 text-accent" strokeWidth={1.5} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

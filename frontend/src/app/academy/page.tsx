import { JsonLd, breadcrumbs, pageMetadata } from "@/lib/seo";
import { Eyebrow } from "@/components/ui";
import { site } from "@/content/site";
import { academyTracks } from "@/content/academy";

export const metadata = pageMetadata({
  title: "Academy",
  description:
    "ShiftCode Academy: practical skills in software, design, AI and security, taught by the practitioners doing the client work.",
  path: "/academy",
});

/*
 * INPUT NEEDED before this page can list programmes:
 * programme names, format (online/in-person), duration, instructors,
 * prerequisites, pricing model, intake dates, and honest learning outcomes.
 * Until then the page states the intent and collects interest — it does not
 * advertise courses that don't exist.
 */
const tracks = academyTracks;

export default function AcademyPage() {
  return (
    <div data-theme="academy">
      <JsonLd data={breadcrumbs([{ name: "Academy", path: "/academy" }])} />
      <section className="pt-[calc(var(--header-h)+clamp(48px,8vw,120px))] pb-20">
        <div className="container-site">
          <Eyebrow>ShiftCode Academy</Eyebrow>
          <h1 className="text-display-xl mt-8 max-w-[12ch]">
            Learn the <span className="font-serif font-normal italic">shift</span>.
          </h1>
          <p className="text-lead mt-8 max-w-[52ch] text-fg-muted">
            We teach what we build. The Academy shares the practices we use on client work — taught by the
            people doing it.
          </p>
        </div>
      </section>

      <section className="border-t border-rule py-20">
        <div className="container-site grid gap-10 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <Eyebrow>Areas we teach from</Eyebrow>
          </div>
          <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 md:col-span-8">
            {tracks.map((t) => (
              <li key={t.name} className="border-t border-rule pt-4">
                <p className="flex items-center gap-2.5 font-medium">
                  <span aria-hidden className="size-1.5 rounded-full bg-coral" />
                  {t.name}
                </p>
                <p className="mt-2 text-fg-muted">{t.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="waitlist" className="border-t border-rule py-20 md:py-28">
        <div className="container-site grid gap-10 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <Eyebrow>Programmes</Eyebrow>
          </div>
          <div className="md:col-span-8">
            <h2 className="text-h1 max-w-[18ch]">Programme details are on their way.</h2>
            <p className="text-lead mt-5 max-w-[52ch] text-fg-muted">
              Tell us what you&apos;d like to learn and we&apos;ll let you know when programmes and dates are
              announced.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="/start?capability=academy&ref=academy"
                className="inline-flex h-12 items-center rounded-[6px] bg-green px-6 font-medium text-navy transition-colors hover:bg-navy hover:text-white"
              >
                Register your interest →
              </a>
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent("ShiftCode Academy")}`}
                className="inline-flex h-12 items-center rounded-[6px] border border-rule px-6 font-medium hover:border-navy"
              >
                Email the Academy
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

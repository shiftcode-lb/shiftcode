import { JsonLd, breadcrumbs, pageMetadata } from "@/lib/seo";
import { DiscoveryForm } from "@/components/discovery-form";
import { Eyebrow } from "@/components/ui";
import { site, whatsappHref } from "@/content/site";

export const metadata = pageMetadata({
  title: "Start a project",
  description:
    "Tell ShiftCode about your project in a short guided brief. A founder reads every one.",
  path: "/start",
});

export default function StartPage() {
  return (
    <section className="pt-[calc(var(--header-h)+clamp(40px,7vw,104px))] pb-28">
      <JsonLd data={breadcrumbs([{ name: "Start a project", path: "/start" }])} />
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4">
          <Eyebrow>Project discovery</Eyebrow>
          <h1 className="text-h1 mt-8">
            What do you want to <span className="font-serif font-normal italic">shift</span>?
          </h1>
          <p className="mt-6 text-fg-muted">
            A short guided brief — about three minutes. A founder reads every one and replies personally.
          </p>
          <div className="mt-10 space-y-4 border-t border-rule pt-6 text-sm">
            <p className="text-label text-fg-muted">Prefer to talk first?</p>
            <p>
              <a className="link-underline" href={whatsappHref} target="_blank" rel="noopener noreferrer">
                Message us on WhatsApp ↗
              </a>
            </p>
            <p>
              <a className="link-underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          </div>
        </div>
        <div className="lg:col-span-8">
          <DiscoveryForm />
        </div>
      </div>
    </section>
  );
}

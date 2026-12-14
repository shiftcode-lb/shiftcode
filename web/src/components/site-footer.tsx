import Link from "next/link";
import { nav, site, whatsappHref } from "@/content/site";
import { Logo } from "./brand";
import { FooterWordmark } from "./footer-wordmark";

const contact = [
  { label: "Email", value: site.email, href: `mailto:${site.email}` },
  { label: "WhatsApp", value: "Message us", href: whatsappHref, external: true },
];

const social = [
  { label: "LinkedIn", href: site.social.linkedin },
  { label: "Instagram", href: site.social.instagram },
  { label: "GitHub", href: site.social.github },
];

export function SiteFooter() {
  return (
    <footer data-theme="ink" className="relative overflow-hidden border-t border-rule">
      {/* Giant wordmark sits behind the footer content */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0">
        <FooterWordmark />
      </div>
      <div className="container-site relative z-10 grid gap-14 py-20 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-5">
          <Logo height={32} />
          <p className="mt-6 max-w-[34ch] text-fg-muted">{site.descriptor}</p>
          <p className="mt-8 font-serif text-3xl italic leading-tight">{site.tagline}</p>
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <p className="text-label text-fg-muted">Site</p>
          <ul className="mt-4 space-y-2.5">
            {[...nav, { href: "/start", label: "Start a project" }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-underline text-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="text-label text-fg-muted">Contact</p>
          <ul className="mt-4 space-y-2.5">
            {contact.map((c) => (
              <li key={c.label} className="flex gap-3">
                <span className="w-24 shrink-0 text-fg-muted">{c.label}</span>
                <a
                  href={c.href}
                  className="link-underline break-all text-fg"
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {c.value}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-label mt-10 text-fg-muted">Elsewhere</p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-fg"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-site relative z-10 flex flex-col gap-2 border-t border-rule py-6 pb-14 text-sm md:pb-[clamp(24px,6vw,80px)] text-fg-muted sm:flex-row sm:justify-between">
        <p>© ShiftCode. All rights reserved.</p>
        <p className="font-mono text-xs">v2 — built with care, secured by default.</p>
      </div>
    </footer>
  );
}

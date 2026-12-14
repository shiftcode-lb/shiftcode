"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/content/site";
import { Logo } from "./brand";
import { MenuToggle } from "./menu";

/**
 * Horizontal header. Kept from the approved design; it now sits beside the
 * vertical rail on tablet/desktop (offset by --rail-w). On mobile it is the
 * compact header with the logo and the menu toggle (the rail is hidden there).
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const isAcademy = pathname.startsWith("/academy");

  return (
    <header
      data-theme={isAcademy ? "academy" : "ink"}
      className={`fixed right-0 top-0 left-[var(--rail-w)] z-50 h-[var(--header-h)] transition-[background-color,border-color,backdrop-filter] duration-[var(--dur-2)] ${
        scrolled
          ? "border-b border-rule"
          : "border-b border-transparent !bg-transparent"
      }`}
    >
      <div className="container-site flex h-full items-center justify-between gap-6">
        <Link href={isAcademy ? "/academy" : "/"} className="flex shrink-0 items-center" aria-label={isAcademy ? "ShiftCode Academy — home" : "ShiftCode — home"}>
          {isAcademy ? (
            <Logo brand="academy" surface="light" height={30} priority decorative />
          ) : (
            <Logo height={28} priority decorative />
          )}
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  // Static pages: prefetch the full page so navigation is instant.
                  prefetch={true}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`relative py-2 text-[0.95rem] transition-colors duration-[var(--dur-1)] hover:text-fg ${
                    isActive(item.href) ? "text-fg" : "text-fg-muted"
                  }`}
                >
                  {item.label}
                  {isActive(item.href) && (
                    <span aria-hidden className="absolute -bottom-0.5 left-0 h-px w-full bg-accent" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={isAcademy ? "/academy#waitlist" : "/start"}
            prefetch={true}
            className="hidden h-10 items-center rounded-[6px] bg-accent-fill px-4 text-[0.95rem] font-medium text-on-accent transition-colors duration-[var(--dur-1)] hover:bg-fg hover:text-bg sm:inline-flex"
          >
            {isAcademy ? "Join the waitlist" : "Start a project"}
          </Link>
          {/* Mobile only: on tablet/desktop the menu lives in the vertical rail */}
          <MenuToggle className="-mr-2 md:hidden" />
        </div>
      </div>
    </header>
  );
}

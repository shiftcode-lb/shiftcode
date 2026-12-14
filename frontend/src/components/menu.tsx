"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./brand";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./social-icons";
import { nav, site, socialLinks, whatsappHref } from "@/content/site";

/* ── State ──────────────────────────────────────────────────────── */

type MenuState = { open: boolean; toggle: () => void; close: () => void };
const MenuContext = createContext<MenuState | null>(null);

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used inside <MenuProvider>");
  return ctx;
}

export function MenuProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    // Close on navigation (adjusting state during render — no effect needed).
    setLastPath(pathname);
    setOpen(false);
  }
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ open, toggle, close }), [open, toggle, close]);
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

/* ── Hamburger → close icon ─────────────────────────────────────── */

export function MenuToggle({ className = "", label }: { className?: string; label?: string }) {
  const { open, toggle } = useMenu();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={open}
      aria-controls="site-menu"
      aria-label={label ?? (open ? "Close menu" : "Open menu")}
      className={`group relative inline-flex size-11 items-center justify-center rounded-[6px] text-fg transition-colors duration-[var(--dur-1)] hover:text-green ${className}`}
    >
      <span aria-hidden className="relative block h-3.5 w-6">
        {/* Top line: full width; rotates into one arm of the X */}
        <span
          className={`absolute left-0 h-[1.5px] w-6 rounded-full bg-current transition-transform duration-[var(--dur-3)] ease-[var(--ease-in-out)] ${
            open ? "top-[6px] rotate-45" : "top-0"
          }`}
        />
        {/* Bottom line: shorter, extends on hover; rotates into the other arm */}
        <span
          className={`absolute right-0 h-[1.5px] rounded-full bg-current transition-all duration-[var(--dur-3)] ease-[var(--ease-in-out)] ${
            open ? "top-[6px] w-6 -rotate-45" : "top-3 w-4 group-hover:w-6"
          }`}
        />
        {/* Tiny coral detail */}
        <span
          className={`absolute -right-2 top-3 size-1 rounded-full bg-coral transition-opacity duration-[var(--dur-2)] ${
            open ? "opacity-0" : "opacity-100"
          }`}
        />
      </span>
    </button>
  );
}

/* ── Full-screen overlay ────────────────────────────────────────── */

const items = [
  ...nav.map((n) => ({ ...n })),
  { href: "/start", label: "Start a project" },
];

const blurbs: Record<string, string> = {
  "/work": "Live products we've designed and built",
  "/capabilities": "AI, software, security, design, automation, growth",
  "/lab": "Working experiments you can try",
  "/studio": "The founders and how we work",
  "/academy": "Learn the shift",
  "/start": "A short guided brief",
};

const socialIcon = { instagram: InstagramIcon, linkedin: LinkedInIcon, github: GitHubIcon } as const;

export function MenuOverlay() {
  const { open, close } = useMenu();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [],
      );
    // Focus the first destination once the panel is interactive.
    const t = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("[data-first-link]")?.focus();
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!panelRef.current?.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      // Return focus to whatever opened the menu.
      openerRef.current?.focus?.();
    };
  }, [open, close]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div
      id="site-menu"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      data-theme="ink"
      className={`fixed inset-0 z-[55] overflow-y-auto transition-[opacity,clip-path] duration-[320ms] ease-[var(--ease-in-out)] md:left-[var(--rail-w)] ${
        open
          ? "visible opacity-100 [clip-path:inset(0_0_0_0)]"
          : "invisible opacity-0 [clip-path:inset(0_0_0_100%)] motion-reduce:[clip-path:none]"
      }`}
    >
      {/* Ambient light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_100%,rgba(34,197,94,0.10),transparent_70%)]"
      />

      <div className="relative flex min-h-full flex-col">
        {/* Top bar */}
        <div className="container-site flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-rule">
          <Link href="/" onClick={close} className="md:hidden" aria-label="ShiftCode — home">
            <Logo height={26} decorative />
          </Link>
          <p className="text-label hidden items-center gap-2 text-fg-muted md:flex">
            <span aria-hidden className="size-1.5 rounded-full bg-coral" />
            Menu
          </p>
          <button
            type="button"
            onClick={close}
            className="group inline-flex h-11 items-center gap-3 rounded-[6px] px-2 text-fg-muted transition-colors hover:text-green"
          >
            <span className="text-label hidden sm:inline">Close</span>
            <span aria-hidden className="relative block size-5">
              <span className="absolute left-0 top-1/2 h-[1.5px] w-5 rotate-45 bg-current" />
              <span className="absolute left-0 top-1/2 h-[1.5px] w-5 -rotate-45 bg-current" />
            </span>
            <span className="sr-only sm:hidden">Close menu</span>
          </button>
        </div>

        <div className="container-site grid flex-1 content-center gap-14 py-8 lg:grid-cols-12 lg:gap-6">
          <nav aria-label="Site" className="lg:col-span-8">
            <ol>
              {items.map((item, i) => {
                const active = isActive(item.href);
                return (
                  <li
                    key={item.href}
                    className={`border-b border-rule transition-[opacity,transform] duration-[300ms] ease-[var(--ease-out)] first:border-t ${
                      open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                    }`}
                    style={{ transitionDelay: open ? `${40 + i * 26}ms` : "0ms" }}
                  >
                    <Link
                      href={item.href}
                      onClick={close}
                      data-first-link={i === 0 ? "" : undefined}
                      aria-current={active ? "page" : undefined}
                      className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-3.5 md:py-[min(1.1rem,1.8vh)]"
                    >
                      <span className="flex items-center gap-2 font-mono text-xs text-fg-muted">
                        {active ? (
                          <span aria-hidden className="size-1.5 rounded-full bg-coral" />
                        ) : null}
                        0{i + 1}
                      </span>
                      <span>
                        <span
                          className={`block text-[clamp(1.75rem,min(4.6vw,6.2vh),4rem)] font-semibold leading-none tracking-[-0.03em] transition-colors duration-[var(--dur-1)] group-hover:text-green ${
                            item.href === "/start" ? "text-green" : "text-fg"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="mt-1.5 block text-sm text-fg-muted">{blurbs[item.href]}</span>
                      </span>
                      <span
                        aria-hidden
                        className="text-2xl text-fg-muted transition-[color,transform] duration-[var(--dur-2)] group-hover:translate-x-1 group-hover:text-green"
                      >
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>

          <aside
            className={`flex flex-col gap-10 transition-opacity duration-[var(--dur-3)] lg:col-span-3 lg:col-start-10 ${
              open ? "opacity-100" : "opacity-0"
            }`}
            style={{ transitionDelay: open ? "160ms" : "0ms" }}
          >
            <div>
              <p className="text-label text-fg-muted">Get in touch</p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a href={`mailto:${site.email}`} className="link-underline break-all text-fg">
                    {site.email}
                  </a>
                </li>
                <li>
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="link-underline text-fg">
                    WhatsApp ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-label text-fg-muted">Follow</p>
              <ul className="mt-4 space-y-3">
                {socialLinks.map((s) => {
                  const Icon = socialIcon[s.id];
                  return (
                    <li key={s.id}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-3 text-fg transition-colors hover:text-green"
                      >
                        <Icon className="size-[18px]" />
                        <span>{s.label}</span>
                        <ArrowUpRight aria-hidden className="size-3.5 text-fg-muted group-hover:text-green" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="max-w-[28ch] text-sm text-fg-muted">{site.descriptor}</p>
          </aside>
        </div>
      </div>
    </div>
  );
}

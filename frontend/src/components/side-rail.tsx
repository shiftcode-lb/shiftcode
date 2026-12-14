import Link from "next/link";
import { LogoSymbol } from "./brand";
import { MenuToggle } from "./menu";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./social-icons";
import { socialLinks } from "@/content/site";

const socialIcon = { instagram: InstagramIcon, linkedin: LinkedInIcon, github: GitHubIcon } as const;

/**
 * Fixed vertical navigation rail (tablet and desktop). Always deep navy, so
 * it keeps contrast over both dark and light page sections. Hidden on mobile,
 * where the compact header takes over.
 */
export function SideRail() {
  return (
    <aside
      aria-label="Quick navigation"
      data-theme="ink"
      className="fixed inset-y-0 left-0 z-[60] hidden w-[var(--rail-w)] flex-col items-center justify-between border-r border-navy-600 !bg-navy py-5 md:flex"
    >
      {/* Top: symbol → home */}
      <Link
        href="/"
        aria-label="ShiftCode — home"
        className="flex size-11 items-center justify-center rounded-[6px] transition-transform duration-[var(--dur-2)] hover:scale-105"
      >
        <LogoSymbol size={34} />
      </Link>

      {/* Centre: menu */}
      <div className="flex flex-col items-center gap-3">
        <span aria-hidden className="h-10 w-px bg-navy-600" />
        <MenuToggle />
        <span aria-hidden className="h-10 w-px bg-navy-600" />
      </div>

      {/* Bottom: verified social profiles */}
      <ul className="flex flex-col items-center gap-1">
        {socialLinks.map((s) => {
          const Icon = socialIcon[s.id];
          return (
            <li key={s.id}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${s.label} (opens in a new tab)`}
                className="group relative flex size-10 items-center justify-center rounded-[6px] text-navy-300 transition-colors duration-[var(--dur-1)] hover:text-green"
              >
                <Icon className="size-[18px]" />
                {/* Hover/focus tooltip */}
                <span
                  aria-hidden
                  className="text-label pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-[4px] border border-navy-600 bg-navy px-2 py-1 text-white opacity-0 transition-opacity duration-[var(--dur-1)] group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {s.label}
                </span>
              </a>
            </li>
          );
        })}
        <li aria-hidden className="mt-3 size-1 rounded-full bg-coral" />
      </ul>
    </aside>
  );
}

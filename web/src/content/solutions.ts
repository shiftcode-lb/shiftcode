import type { CapabilitySlug } from "./capabilities";

/** Business problems mapped to capabilities and real work (WEBSITE_ARCHITECTURE.md §1). */
export type Solution = {
  slug: string;
  problem: string;
  shift: string;
  capabilities: CapabilitySlug[];
  work: string[];
};

export const solutions: Solution[] = [
  {
    slug: "enquiries-to-customers",
    problem: "Enquiries pile up and replies are slow.",
    shift:
      "An assistant answers common questions instantly, gathers what your team needs, and hands over a ready-to-confirm request — with a person approving anything that matters.",
    capabilities: ["automation", "ai-systems"],
    work: ["nova"],
  },
  {
    slug: "get-found-locally",
    problem: "Local customers can't find you.",
    shift:
      "A fast site with local SEO foundations, so the people searching nearby find you first.",
    capabilities: ["growth", "software-engineering"],
    work: ["dedham-airport-taxi", "bostondinio-coach"],
  },
  {
    slug: "credible-brand-site",
    problem: "Your website doesn't reflect the business.",
    shift:
      "A designed-and-built brand site that presents what you do clearly and is easy to keep up to date.",
    capabilities: ["design", "software-engineering"],
    work: ["skincare-by-zahraa", "dedham-airport-taxi"],
  },
  {
    slug: "navigable-knowledge",
    problem: "Complex information is hard to explore.",
    shift:
      "A purpose-built interface that lets people compare, search and understand large bodies of content.",
    capabilities: ["software-engineering", "design"],
    work: ["tafseer-compare"],
  },
  {
    slug: "find-security-gaps",
    problem: "You don't know how exposed your systems are.",
    shift:
      "A security assessment of your website, application or API, with findings explained in plain language and help fixing them.",
    capabilities: ["security"],
    work: [],
  },
];

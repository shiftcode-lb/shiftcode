import type { CapabilitySlug } from "./capabilities";

/**
 * Selected work. Source: the current site's ProjectsSection.jsx and the
 * project screenshots. Nothing here is embellished.
 *
 * INPUT NEEDED per project before a full case study is published:
 *  - client consent to a full case study
 *  - year, team members involved
 *  - "before" context in the client's words
 *  - artefacts (wireframes, flows, architecture)
 *  - outcomes — only client-approved, verifiable data
 */
export type Work = {
  slug: string;
  name: string;
  /** One-line, factual description of what was built. */
  summary: string;
  /** What ShiftCode did, as listed on the current site. */
  scope: string[];
  capabilities: CapabilitySlug[];
  liveUrl: string;
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
    /** "page" = tall full-page capture (pans on scroll); "screen" = single view. */
    kind: "page" | "screen";
  };
  /** Body copy for the case study page. Only facts already published. */
  overview: string;
  /** Extra details we can state from the work itself. */
  notes?: string[];
};

export const work: Work[] = [
  {
    slug: "dedham-airport-taxi",
    name: "Dedham Airport Taxi & Livery",
    summary: "A responsive website and local search presence for an airport taxi and livery service.",
    scope: ["Website design", "Development", "Local SEO"],
    capabilities: ["design", "software-engineering", "growth"],
    liveUrl: "https://dedhamairporttaxi.com/",
    image: {
      src: "/work/dedham.webp",
      width: 1581,
      height: 2980,
      alt: "Full-page capture of the Dedham Airport Taxi & Livery website",
      kind: "page",
    },
    overview:
      "ShiftCode designed and developed a modern, responsive website for Dedham Airport Taxi & Livery, and implemented local SEO to improve search visibility, performance and customer reach.",
  },
  {
    slug: "nova",
    name: "Nova",
    summary: "An AI sales assistant that answers product questions and drafts orders for the customer to confirm.",
    scope: ["AI assistant", "Automation", "Conversational UX"],
    capabilities: ["ai-systems", "automation", "design"],
    liveUrl: "https://nova-ai-sales-assistant.vercel.app/",
    image: {
      src: "/work/nova_n8n.webp",
      width: 1270,
      height: 920,
      alt: "Nova assistant answering a question about a dining table and preparing an order for confirmation",
      kind: "screen",
    },
    overview:
      "Nova is an AI-powered sales assistant for a furniture catalogue. It answers questions about price, colours, dimensions and availability, collects the details needed for an order, and presents a draft the customer confirms before it is placed.",
    notes: [
      "A human-in-the-loop pattern: the assistant drafts, the customer confirms.",
      "Suggested prompts guide first-time users toward useful questions.",
    ],
  },
  {
    slug: "tafseer-compare",
    name: "Tafseer Compare",
    summary: "A research platform for comparing Quranic tafseer sources side by side.",
    scope: ["Platform development", "Interface design"],
    capabilities: ["software-engineering", "design"],
    liveUrl: "https://tafsir-compare.vercel.app/",
    image: {
      src: "/work/tafseer-compare.webp",
      width: 842,
      height: 1600,
      alt: "Tafseer Compare interface showing tafseer sources side by side",
      kind: "page",
    },
    overview:
      "Tafseer Compare lets readers compare Quranic tafseer (exegesis) sources through a clean interface designed for research and learning.",
  },
  {
    slug: "skincare-by-zahraa",
    name: "Skincare by Zahraa",
    summary: "A brand website for a skincare business, focused on presentation and customer engagement.",
    scope: ["Website design", "Development"],
    capabilities: ["design", "software-engineering"],
    liveUrl: "https://skincarebyzahraa.onrender.com/",
    image: {
      src: "/work/skincare-zahraa.webp",
      width: 423,
      height: 1600,
      alt: "Full-page capture of the Skincare by Zahraa website",
      kind: "page",
    },
    overview:
      "ShiftCode designed and developed a modern website for a skincare business, focused on user experience, brand presentation and customer engagement.",
  },
  {
    slug: "bostondinio-coach",
    name: "BostonDinio Coach",
    summary: "SEO, local optimisation and performance work to improve search visibility.",
    scope: ["SEO", "Local optimisation", "Performance"],
    capabilities: ["growth"],
    liveUrl: "https://bostondiniocoach.com/",
    image: {
      src: "/work/boston-dinio.webp",
      width: 1014,
      height: 8000,
      alt: "Full-page capture of the BostonDinio Coach website",
      kind: "page",
    },
    overview:
      "ShiftCode implemented SEO strategy, local optimisation and performance improvements to increase BostonDinio Coach's online visibility in search.",
  },
];

export const featuredWork = ["dedham-airport-taxi", "nova", "tafseer-compare"]
  .map((slug) => work.find((w) => w.slug === slug))
  .filter((w): w is Work => Boolean(w));

export function getWork(slug: string) {
  return work.find((w) => w.slug === slug);
}

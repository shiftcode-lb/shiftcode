/**
 * Six capabilities. Deliverables are taken from the services ShiftCode already
 * lists on the current site (frontend/src/components/Services.jsx), regrouped.
 * Copy is plain-spoken by design — see BRAND_STRATEGY.md §4.
 */
export type CapabilitySlug =
  | "ai-systems"
  | "software-engineering"
  | "security"
  | "design"
  | "automation"
  | "growth";

export type Capability = {
  slug: CapabilitySlug;
  index: string;
  title: string;
  short: string;
  problem: string;
  deliverables: string[];
  /** How the discipline connects to the others — the "one system" idea. */
  connects: string;
};

export const capabilities: Capability[] = [
  {
    slug: "ai-systems",
    index: "01",
    title: "AI & intelligent systems",
    short: "Assistants, classifiers and AI features that do real work inside your product.",
    problem:
      "Most AI projects stall between a promising demo and something a business can rely on. We design AI features with clear boundaries, human review where it matters, and the security controls that production use demands.",
    deliverables: [
      "AI assistants and chatbots",
      "Generative AI features",
      "AI integration into existing products",
      "Machine learning integration",
      "Computer vision",
    ],
    connects: "Every AI feature we ship is reviewed for prompt injection and data exposure by our security practice.",
  },
  {
    slug: "software-engineering",
    index: "02",
    title: "Custom software engineering",
    short: "Web platforms, applications and APIs built to be maintained, not just launched.",
    problem:
      "Off-the-shelf tools stop fitting as a business grows. We build custom platforms and integrations that match how you actually work — and that your team can keep running.",
    deliverables: [
      "Custom web applications",
      "Business websites and e-commerce",
      "API integration",
      "Database design",
      "Hosting, maintenance and support",
    ],
    connects: "Engineering, design and security sit in the same team, so decisions are made together.",
  },
  {
    slug: "security",
    index: "03",
    title: "Cybersecurity",
    short: "Find and fix weaknesses in websites, applications and APIs before attackers do.",
    problem:
      "Security is usually tested last, if at all. We assess what you already run, explain the findings in plain language, and help you fix them.",
    deliverables: [
      "Penetration testing",
      "Web application security testing",
      "API security",
      "Vulnerability assessment",
      "Security audits and consulting",
    ],
    connects: "The same people who test systems for weaknesses review what we build.",
  },
  {
    slug: "design",
    index: "04",
    title: "UI/UX & product design",
    short: "Interfaces people understand at first glance, backed by research and a design system.",
    problem:
      "A capable product that confuses people loses them. We design interfaces around how people actually behave, and hand over systems developers can build from.",
    deliverables: [
      "UX research",
      "Wireframing and prototyping",
      "UI design",
      "Design systems",
      "Responsive design",
    ],
    connects: "Designs are built by engineers sitting next to the designer — what you approve is what ships.",
  },
  {
    slug: "automation",
    index: "05",
    title: "Business automation",
    short: "Workflows that move enquiries, data and approvals without manual copy-paste.",
    problem:
      "Teams lose hours re-typing the same information between inboxes, spreadsheets and tools. We map the workflow, automate the repetitive steps and keep a person in the loop where judgement matters.",
    deliverables: [
      "Workflow automation",
      "Lead intake and follow-up",
      "System-to-system integrations",
      "AI-assisted triage and drafting",
    ],
    connects: "Automations combine our AI and engineering work, and are reviewed for what data they touch.",
  },
  {
    slug: "growth",
    index: "06",
    title: "Digital growth",
    short: "Search visibility, site performance and content that help the right customers find you.",
    problem:
      "A good website no one finds doesn't help. We improve how your site performs and how it shows up in search, especially for local customers.",
    deliverables: [
      "Search engine optimisation",
      "Local SEO",
      "Performance optimisation",
      "Social media and content",
      "Brand strategy",
    ],
    connects: "Growth work starts from a fast, well-built site — so engineering and SEO are planned together.",
  },
];

export function getCapability(slug: string) {
  return capabilities.find((c) => c.slug === slug);
}

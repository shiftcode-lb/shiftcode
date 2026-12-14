/**
 * Site-wide facts. Everything here must be true and verifiable.
 * Values marked INPUT NEEDED are deliberately absent from the UI until supplied.
 */
export const site = {
  name: "ShiftCode",
  url: "https://www.shiftcode.org",
  tagline: "Build the shift.",
  descriptor: "Security-native AI, software and design studio.",
  description:
    "ShiftCode is a security-native studio that designs and builds intelligent systems — AI, custom software, automation and digital products — with security built in from the first sketch.",
  // Search-result description (kept under ~160 characters so it is not truncated).
  metaDescription:
    "ShiftCode designs, builds and secures intelligent software: AI systems, custom web platforms, automation, UI/UX and cybersecurity, by a small senior team.",
  keywords: [
    "ShiftCode",
    "AI development",
    "AI automation",
    "custom software development",
    "web development",
    "cybersecurity",
    "penetration testing",
    "UI/UX design",
    "business automation",
    "SEO",
    "Lebanon",
    "ShiftCode Academy",
  ],
  email: "shiftcode.lb@gmail.com",
  // Same number the current site uses (frontend/src/components/WhatsAppFloat.jsx)
  whatsapp: {
    number: "96176113085",
    message: "Hi! I'd like to talk to ShiftCode about a project.",
  },
  social: {
    linkedin: "https://www.linkedin.com/company/shiftcodelb/",
    instagram: "https://www.instagram.com/shiftcode_/",
    github: "https://github.com/shiftcode-lb",
  },
  // INPUT NEEDED: founding year, city, legal entity name.
} as const;

export const whatsappHref = `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(
  site.whatsapp.message,
)}`;

/**
 * Verified social profiles only — the URLs already used by the original site.
 * No Facebook (or other) profile URL exists anywhere in the project; add one here
 * only once the real URL is confirmed.
 */
export const socialLinks = [
  { id: "instagram", label: "Instagram", href: site.social.instagram },
  { id: "linkedin", label: "LinkedIn", href: site.social.linkedin },
  { id: "github", label: "GitHub", href: site.social.github },
] as const;

export const nav = [
  { href: "/work", label: "Work" },
  { href: "/capabilities", label: "Capabilities" },
  { href: "/lab", label: "Lab" },
  { href: "/studio", label: "Studio" },
  { href: "/academy", label: "Academy" },
] as const;

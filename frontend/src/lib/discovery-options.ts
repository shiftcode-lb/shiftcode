/**
 * Project Discovery: options and client-side validation.
 *
 * Deliberately zod-free so the browser bundle stays small. zod adds about 118 KB
 * unminified and was being prefetched on every page that links to /start.
 * The server (src/lib/discovery.ts + the API route) re-validates everything with
 * zod and is the authority. Messages here mirror the server's exactly.
 */
export const needs = [
  { value: "ai-systems", label: "AI & intelligent systems" },
  { value: "software-engineering", label: "Custom software" },
  { value: "security", label: "Cybersecurity" },
  { value: "design", label: "UI/UX & product design" },
  { value: "automation", label: "Business automation" },
  { value: "growth", label: "Digital growth" },
  { value: "academy", label: "Academy / training" },
  { value: "unsure", label: "Not sure yet" },
] as const;

export const stages = [
  { value: "idea", label: "An idea" },
  { value: "existing", label: "An existing product to improve" },
  { value: "live-system", label: "A live system to secure or automate" },
] as const;

export const timelines = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-3m", label: "Within 1–3 months" },
  { value: "3m+", label: "In 3 months or more" },
  { value: "exploring", label: "Just exploring" },
] as const;

export const messages = {
  needs: "Choose at least one option.",
  stage: "Choose where you are today.",
  descriptionMin: "A couple of sentences helps us prepare — at least 20 characters.",
  descriptionMax: "Please keep it under 4,000 characters.",
  name: "Please tell us your name.",
  email: "Please enter a valid email address.",
  consent: "Please agree so we can reply to you.",
} as const;

export type DiscoveryDraft = {
  needs: string[];
  stage?: string;
  description: string;
  name: string;
  email: string;
  consent: boolean;
};

// Pragmatic email check, equivalent in practice to the server's for user input.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns the first error message per field (empty object = valid). */
export function validateDiscovery(d: DiscoveryDraft): Partial<Record<keyof DiscoveryDraft, string>> {
  const errors: Partial<Record<keyof DiscoveryDraft, string>> = {};
  const known = needs.map((n) => n.value as string);
  if (!d.needs.length || d.needs.some((n) => !known.includes(n))) errors.needs = messages.needs;
  if (!d.stage || !stages.some((s) => s.value === d.stage)) errors.stage = messages.stage;
  const desc = d.description.trim();
  if (desc.length < 20) errors.description = messages.descriptionMin;
  else if (desc.length > 4000) errors.description = messages.descriptionMax;
  if (!d.name.trim() || d.name.trim().length > 120) errors.name = messages.name;
  if (!EMAIL.test(d.email.trim()) || d.email.length > 200) errors.email = messages.email;
  if (d.consent !== true) errors.consent = messages.consent;
  return errors;
}

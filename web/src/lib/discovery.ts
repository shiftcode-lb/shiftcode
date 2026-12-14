import { z } from "zod";
import { messages, needs, stages, timelines } from "./discovery-options";

/**
 * Server-side schema (authoritative). Import this only from server code —
 * the client form uses the zod-free validator in ./discovery-options.
 */
export { needs, stages, timelines };

const needValues = needs.map((n) => n.value) as [string, ...string[]];
const stageValues = stages.map((s) => s.value) as [string, ...string[]];
const timelineValues = timelines.map((t) => t.value) as [string, ...string[]];

export const discoverySchema = z.object({
  needs: z.array(z.enum(needValues)).min(1, messages.needs).max(needs.length),
  stage: z.enum(stageValues, { error: messages.stage }),
  description: z
    .string()
    .trim()
    .min(20, messages.descriptionMin)
    .max(4000, messages.descriptionMax),
  timeline: z.enum(timelineValues).optional(),
  budget: z.string().trim().max(120).optional(),
  name: z.string().trim().min(1, messages.name).max(120),
  email: z.email(messages.email).max(200),
  company: z.string().trim().max(160).optional(),
  phone: z.string().trim().max(40).optional(),
  ref: z.string().trim().max(80).optional(),
  consent: z.literal(true, { error: messages.consent }),
  // Honeypot — real users leave it empty; the route silently drops anything that fills it.
  website: z.string().max(500).optional(),
});

export type DiscoveryInput = z.infer<typeof discoverySchema>;

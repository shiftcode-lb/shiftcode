import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { work } from "@/content/work";
import { capabilities } from "@/content/capabilities";

// Generated once at build time (static export).
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/work",
    ...work.map((w) => `/work/${w.slug}`),
    "/capabilities",
    ...capabilities.map((c) => `/capabilities/${c.slug}`),
    "/lab",
    "/studio",
    "/academy",
    "/start",
  ];
  return paths.map((p) => ({ url: `${site.url}${p === "/" ? "" : p}` }));
}

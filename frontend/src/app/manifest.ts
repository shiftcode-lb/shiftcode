import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Generated once at build time (static export).
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: site.metaDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#0B1B33",
    theme_color: "#0B1B33",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

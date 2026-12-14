import type { Metadata } from "next";
import { site } from "@/content/site";

/**
 * One place for page SEO: title, description, canonical, Open Graph and Twitter,
 * all consistent per page. Child metadata replaces (not merges) the root
 * openGraph object in Next.js, so every page sets its own complete set.
 */
type Img = { url: string; width?: number; height?: number; alt?: string };

export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  absoluteTitle,
}: {
  /** Page name; rendered as "<title> — ShiftCode" by the root title template. */
  title?: string;
  /** Use exactly this title (homepage). */
  absoluteTitle?: string;
  description: string;
  path: string;
  image?: Img;
  type?: "website" | "article";
}): Metadata {
  const fullTitle = absoluteTitle ?? `${title} — ${site.name}`;
  const img: Img = image ?? { url: "/og-image.png", width: 1200, height: 630, alt: `${site.name} — ${site.descriptor}` };
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: site.name,
      locale: "en_US",
      title: fullTitle,
      description,
      images: [img],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: img.url, alt: img.alt }],
    },
  };
}

/** Prefer the richer description, but never exceed what search results show (~160 chars). */
export const fitDescription = (rich: string, short: string, max = 158) => (rich.length <= max ? rich : short);

/** Absolute URL for structured data. */
export const abs = (path: string) => (path === "/" ? site.url : `${site.url}${path}`);

/** BreadcrumbList for a page path, from its labelled trail. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: abs(t.path),
    })),
  };
}

/** Renders one or more JSON-LD objects (server-rendered, crawlable without JS). */
export function JsonLd({ data }: { data: object | object[] }) {
  const list = Array.isArray(data) ? data : [data];
  return (
    <>
      {list.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          // JSON.stringify output is safe here; escape "<" so a value can never close the tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}

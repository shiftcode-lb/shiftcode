"use client";

/**
 * next/image loader for the static export (no image server in production).
 *
 * Project screenshots and team portraits (public/work, public/team) have
 * pre-generated WebP sizes from scripts/optimize-images.mjs. For those, return
 * the smallest size that covers the requested width, so phones get a small file
 * and large screens the full one. Every other image is served as it is.
 */
// Keep in step with VARIANT_WIDTHS in scripts/optimize-images.mjs.
const VARIANT_WIDTHS = [480, 828, 1200];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const m = /^\/(work|team)\/([^/]+)\.webp$/.exec(src);
  if (!m) return src;
  const fit = VARIANT_WIDTHS.find((w) => w >= width);
  return fit ? `/${m[1]}/${m[2]}-${fit}.webp` : src;
}

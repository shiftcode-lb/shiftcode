// Image optimisation for the static export. There is no image server in
// production, so responsive sizes are generated here once and committed.
//
// Reads originals from assets-src/{work,team}/ and writes WebP files to
// public/{work,team}/:
//   name.webp        full display size (capped at maxWidth)
//   name-480.webp    \
//   name-828.webp     > smaller widths, picked per device by src/lib/image-loader.ts
//   name-1200.webp   /  (never upscaled; a narrow original just repeats its size)
//
//   node scripts/optimize-images.mjs
import sharp from "sharp";
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

// Keep in step with VARIANT_WIDTHS in src/lib/image-loader.ts.
const VARIANT_WIDTHS = [480, 828, 1200];
const jobs = [
  { name: "work", maxWidth: 1600, quality: 80 },
  { name: "team", maxWidth: 900, quality: 82 },
];

for (const { name, maxWidth, quality } of jobs) {
  const srcDir = path.join("assets-src", name);
  const outDir = path.join("public", name);
  await mkdir(outDir, { recursive: true });
  for (const file of await readdir(srcDir)) {
    if (!/\.(png|jpe?g|webp)$/i.test(file)) continue;
    const base = file.replace(/\.[^.]+$/, "");
    const input = path.join(srcDir, file);
    const before = (await stat(input)).size;
    const out = [];
    for (const w of [...VARIANT_WIDTHS, maxWidth]) {
      const target = path.join(outDir, w === maxWidth ? `${base}.webp` : `${base}-${w}.webp`);
      const info = await sharp(input)
        .resize({ width: Math.min(w, maxWidth), withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toFile(target);
      out.push(`${w === maxWidth ? "full" : w}:${info.width}x${info.height}/${Math.round(info.size / 1024)}KB`);
    }
    console.log(`${name}/${base}  (${Math.round(before / 1024)} KB original)  ${out.join("  ")}`);
  }
}

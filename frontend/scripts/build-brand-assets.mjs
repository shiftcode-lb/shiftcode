/**
 * Prepares the official ShiftCode logos for the web.
 *
 * Source of truth: web/logoSHIFTCODE/ (the original approved files).
 * Nothing is redrawn or recoloured. The script only:
 *  - trims surrounding transparent padding, so the logos can be sized by their visible bounds;
 *  - crops the standalone symbol out of the official company logo, so the symbol's
 *    green is exactly the approved #22C55E. The separate logoOriginal2.png uses #22F06A.
 *
 * Run: node scripts/build-brand-assets.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "logoSHIFTCODE";
const OUT = "public/brand";
await mkdir(OUT, { recursive: true });

const files = {
  "shiftcode-logo-on-dark.png": "ShiftCode_Logo_Transparent_ForDarkBackgrounds.png",
  "shiftcode-logo-on-light.png": "ShiftCode_Logo_Transparent_ForLightBackgrounds.png",
  "shiftcode-academy-logo-on-dark.png": "ShiftCode_Academy_Logo_Transparent_ForDarkBackgrounds.png",
  "shiftcode-academy-logo-on-light.png": "ShiftCode_Academy_Logo_Transparent_ForLightBackgrounds.png",
};

for (const [out, src] of Object.entries(files)) {
  const info = await sharp(`${SRC}/${src}`).trim({ threshold: 0 }).png({ compressionLevel: 9 }).toFile(`${OUT}/${out}`);
  console.log(`${out.padEnd(38)} ${info.width}x${info.height}  ← ${SRC}/${src}`);
}

// Symbol: the first cluster of opaque columns in the official dark-background logo.
const symbolSource = `${SRC}/ShiftCode_Logo_Transparent_ForDarkBackgrounds.png`;
const { data, info } = await sharp(symbolSource).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const colHasInk = (x) => {
  for (let y = 0; y < info.height; y++) if (data[(y * info.width + x) * 4 + 3] > 8) return true;
  return false;
};
let start = 0;
while (start < info.width && !colHasInk(start)) start++;
let end = start;
let gap = 0;
for (let x = start; x < info.width; x++) {
  if (colHasInk(x)) {
    end = x;
    gap = 0;
  } else if (++gap > 40) break; // the space between the symbol and "ShiftCode"
}
// Two passes: sharp applies trim() before extract() when chained.
const cropped = await sharp(symbolSource)
  .extract({ left: start, top: 0, width: end - start + 1, height: info.height })
  .png()
  .toBuffer();
const sym = await sharp(cropped)
  .trim({ threshold: 0 })
  .png({ compressionLevel: 9 })
  .toFile(`${OUT}/shiftcode-symbol.png`);
console.log(`${"shiftcode-symbol.png".padEnd(38)} ${sym.width}x${sym.height}  ← cropped from ${symbolSource} (x ${start}–${end})`);

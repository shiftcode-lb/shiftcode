// Runs after `next build` (static export into dist/).
//
// Next writes /work as dist/work.html. Static hosts differ in how they map
// a clean URL to a file: some look for work.html, others for work/index.html.
// Writing both lets every page resolve at its canonical URL (no trailing slash)
// on either kind of host, and on a future host as well.
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = "dist";
const skip = new Set(["index.html", "404.html", "_not-found.html"]);
let copied = 0;

// Next 16.4 writes some prefetch segment files as nested folders
// (work/nova/__next.work/$d$slug/__PAGE__.txt) while the client router requests
// the flat dotted name (work/nova/__next.work.$d$slug.__PAGE__.txt). Without the
// flat copy those prefetches 404 (navigation still works, just without prefetch).
let flattened = 0;
async function flattenInto(segDir, outDir, prefix) {
  for (const entry of await readdir(segDir, { withFileTypes: true })) {
    const full = path.join(segDir, entry.name);
    const flatName = `${prefix}.${entry.name}`;
    if (entry.isDirectory()) {
      await flattenInto(full, outDir, flatName);
    } else {
      const target = path.join(outDir, flatName);
      if (!(await stat(target).then(() => true, () => false))) {
        await copyFile(full, target);
        flattened++;
      }
    }
  }
}

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("__next.")) {
        await flattenInto(full, dir, entry.name);
        continue;
      }
      if (entry.name !== "_next") await walk(full);
      continue;
    }
    if (!entry.name.endsWith(".html") || (dir === root && skip.has(entry.name))) continue;
    const target = path.join(dir, entry.name.slice(0, -5), "index.html");
    const exists = await stat(target).then(() => true, () => false);
    if (exists) continue;
    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(full, target);
    copied++;
  }
}

await stat(path.join(root, "index.html")).catch(() => {
  console.error("postbuild: dist/index.html not found. Did `next build` run with output: 'export'?");
  process.exit(1);
});
await walk(root);
console.log(`postbuild: wrote ${copied} clean-URL copies (page/index.html) and ${flattened} flat prefetch segment files in ${root}/`);

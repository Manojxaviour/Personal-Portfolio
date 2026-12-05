// One-off migration: turns the old site's images (legacy/images) into
// web-friendly WebP files in public/media. HEIC photos are converted first,
// because most browsers cannot show HEIC.
//
//   node scripts/optimize-images.mjs
import { readdir, readFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import heicConvert from "heic-convert";

const SRC = "legacy/images";
const OUT = "public/media";

const jobs = [
  // [source folder, output folder, max width, thumb width or null]
  ["Works", "works", 1800, 720],
  ["Logo", "clients", 600, null],
  [".", "site", 2400, null],
];

const IMG = /\.(jpe?g|png|heic|jfif)$/i;

function slug(name) {
  return name
    .replace(/\.(jpg|jpeg)\.jpeg$/i, "")
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function load(file) {
  const buf = await readFile(file);
  if (/\.heic$/i.test(file)) {
    try {
      return Buffer.from(await heicConvert({ buffer: buf, format: "JPEG", quality: 0.92 }));
    } catch {
      // Some ".HEIC" files are really JPEGs with the wrong extension.
    }
  }
  return buf;
}

for (const [from, to, max, thumb] of jobs) {
  const dir = path.join(SRC, from);
  const outDir = path.join(OUT, to);
  await mkdir(outDir, { recursive: true });
  if (thumb) await mkdir(path.join(outDir, "thumb"), { recursive: true });

  for (const name of await readdir(dir)) {
    const file = path.join(dir, name);
    if (!(await stat(file)).isFile() || !IMG.test(name)) continue;
    const base = slug(name);
    const input = await load(file);
    const img = () => sharp(input).rotate(); // respect EXIF orientation
    await img().resize({ width: max, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(outDir, `${base}.webp`));
    if (thumb) {
      await img().resize({ width: thumb, withoutEnlargement: true }).webp({ quality: 74 }).toFile(path.join(outDir, "thumb", `${base}.webp`));
    }
    console.log(`${to}/${base}.webp`);
  }
}

/**
 * Converts raw design exports in design-src/ into optimised, committed assets in public/images/.
 *
 *   npm run images
 *
 * - Raster sources (png/jpg/webp) become WebP at each listed width, named `<out>-<width>.webp`.
 *   Widths are CSS px at 1x and 2x (or breakpoints for full-bleed images). Never upscales.
 * - SVG sources are copied after a safety check (no scripts, handlers or external references).
 * - design-src/manual/ wins over design-src/figma/ when both have the same source name.
 * - Entries whose source has not been exported yet are listed as "waiting", not treated as errors.
 */
import { copyFile, mkdir, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { generateIcons } from './icons.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_DIRS = ['design-src/manual', 'design-src/figma'].map((dir) => path.join(ROOT, dir));
const OUT_DIR = path.join(ROOT, 'public/images');
const RASTER_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

const QUALITY = { photo: 72, graphic: 85 }; // photo 72: Lighthouse-recommended size, no visible loss
const ALPHA_QUALITY = 90;
const EFFORT = 6; // 0-6; slowest/smallest, fine for an offline build step.
const UNSAFE_SVG =
  /<script|\son[a-z]+\s*=|javascript:|<foreignObject|(?:xlink:)?href\s*=\s*["']https?:/i;

/**
 * source: file name without extension, as exported. out: published base name.
 * kind: 'photo' (lossy), 'graphic' (lossy, higher quality), 'logo' (lossless), 'svg' (copied).
 */
const MANIFEST = [
  // Brand
  { source: 'header-logo', out: 'logo-gulf-labs', kind: 'logo', widths: [308, 616] },
  { source: 'logo-footer', out: 'logo-gulf-labs-footer', kind: 'logo', widths: [357, 714] },
  { source: 'logo-mannai', out: 'logo-mannai', kind: 'logo', widths: [126, 252] },
  { source: 'logo-mannai', out: 'logo-mannai', kind: 'svg' },

  // Section backgrounds
  { source: 'topo-cream', out: 'topo-cream', kind: 'graphic', widths: [960, 1920, 2560] },
  { source: 'topo-grey', out: 'topo-grey', kind: 'graphic', widths: [960, 1920, 2560] },
  { source: 'topo-blue', out: 'topo-blue', kind: 'graphic', widths: [960, 1920, 2560] },
  {
    source: 'topo-testimonials',
    out: 'topo-testimonials',
    kind: 'graphic',
    widths: [960, 1920, 2560],
  },
  { source: 'footer-bg-wall', out: 'footer-bg', kind: 'graphic', widths: [960, 1920, 2560, 3840] },
  {
    source: 'footer-splash-mask-1',
    out: 'footer-splash-mask',
    kind: 'graphic',
    widths: [1920, 3840],
  },
  { source: 'footer-splash-mask-2', out: 'footer-splash-mask-alt', kind: 'graphic', widths: [600] },

  // Photos
  { source: 'photo-hero', out: 'photo-hero', kind: 'photo', widths: [640, 960, 1280, 1920] },
  // Figma export is 1024px wide; add 1440 back with a 2x export.
  { source: 'photo-about', out: 'photo-about', kind: 'photo', widths: [480, 960, 1024] },
  { source: 'photo-commitment', out: 'photo-commitment', kind: 'photo', widths: [640, 1280, 1920] },
  {
    source: 'photo-ground-investigation',
    out: 'service-ground-investigation',
    kind: 'photo',
    widths: [640, 1280, 1920],
  },
  {
    source: 'service-ground-photo',
    out: 'service-ground-investigation',
    kind: 'photo',
    widths: [640, 1280, 1920],
  },
  { source: 'testimonial-avatar-1', out: 'avatar-1', kind: 'photo', widths: [72, 144] },
  { source: 'testimonial-avatar-2', out: 'avatar-2', kind: 'photo', widths: [180, 360] },

  // Decorative SVGs used as masks or images (UI icons become inline <Icon> components instead)
  { source: 'service-mask', out: 'mask-service', kind: 'svg' },
  { source: 'testimonial-mask', out: 'mask-testimonial', kind: 'svg' },
  { source: 'testimonial-ratings', out: 'rating-stars', kind: 'svg' },

  // Feature icons (Mission/Vision/Values, Why choose); referenced by src/content/en/home.json
  ...['mission', 'vision', 'values', 'crosshair', 'service', 'web-service', 'achievement'].map(
    (name) => ({ source: `icon-${name}`, out: `icon-${name}`, kind: 'svg' }),
  ),
];

/** Returns the first existing source file for a base name and allowed extensions, or null. */
async function findSource(baseName, extensions, listings) {
  for (const { dir, files } of listings) {
    const match = files.find((file) => {
      const { name, ext } = path.parse(file);
      return name === baseName && extensions.includes(ext.toLowerCase());
    });
    if (match) return path.join(dir, match);
  }
  return null;
}

async function listSources() {
  return Promise.all(
    SOURCE_DIRS.map(async (dir) => ({ dir, files: await readdir(dir).catch(() => []) })),
  );
}

function webpOptions(kind) {
  if (kind === 'logo') return { lossless: true, effort: EFFORT };
  return {
    quality: QUALITY[kind],
    alphaQuality: ALPHA_QUALITY,
    effort: EFFORT,
    smartSubsample: true,
  };
}

async function processRaster(entry, sourcePath, done) {
  const { width: sourceWidth } = await sharp(sourcePath).metadata();
  const results = [];
  const widths = [...new Set(entry.widths.map((w) => Math.min(w, sourceWidth)))];
  if (widths.length < entry.widths.length || Math.max(...entry.widths) > sourceWidth) {
    results.push(
      `  ! source is only ${sourceWidth}px wide; larger sizes capped (re-export at 2x?)`,
    );
  }
  for (const width of widths) {
    const file = `${entry.out}-${width}.webp`;
    if (done.has(file)) continue;
    const info = await sharp(sourcePath)
      .resize({ width, withoutEnlargement: true })
      .webp(webpOptions(entry.kind))
      .toFile(path.join(OUT_DIR, file));
    done.add(file);
    results.push(`  ${file}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB`);
  }
  return results;
}

async function processSvg(entry, sourcePath, done) {
  const file = `${entry.out}.svg`;
  if (done.has(file)) return [];
  const markup = await readFile(sourcePath, 'utf8');
  if (UNSAFE_SVG.test(markup)) {
    throw new Error(
      `${path.basename(sourcePath)} contains scripts or external references; not copied`,
    );
  }
  await copyFile(sourcePath, path.join(OUT_DIR, file));
  done.add(file);
  return [`  ${file}  ${(Buffer.byteLength(markup) / 1024).toFixed(1)} KB`];
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const listings = await listSources();
  const done = new Set();
  const waiting = [];
  let failures = 0;

  for (const entry of MANIFEST) {
    const isSvg = entry.kind === 'svg';
    const sourcePath = await findSource(
      entry.source,
      isSvg ? ['.svg'] : RASTER_EXTENSIONS,
      listings,
    );
    if (!sourcePath) {
      waiting.push(entry);
      continue;
    }
    // Skip a fallback entry when a better source already produced this output.
    if (!isSvg && [...done].some((file) => file.startsWith(`${entry.out}-`))) continue;
    try {
      const lines = await (isSvg ? processSvg : processRaster)(entry, sourcePath, done);
      console.log(`${path.relative(ROOT, sourcePath)}\n${lines.join('\n')}`);
    } catch (error) {
      failures += 1;
      console.error(`✗ ${entry.source}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  console.log(`\n${String(done.size)} file(s) written to ${path.relative(ROOT, OUT_DIR)}/`);
  // An output covered by another entry (e.g. SVG instead of PNG, or a fallback source) is not missing.
  const produced = (out) =>
    [...done].some((file) => file.startsWith(`${out}-`) || file === `${out}.svg`);
  const missing = [...new Set(waiting.filter((e) => !produced(e.out)).map((e) => e.source))];
  if (missing.length) console.log(`Waiting for export: ${missing.join(', ')}`);
  const logo = await findSource('header-logo', RASTER_EXTENSIONS, listings);
  if (logo) {
    const icons = await generateIcons(logo, path.join(ROOT, 'public'));
    console.log(`\nSite icons written to public/:\n${icons.join('\n')}`);
  }
  if (failures) process.exitCode = 1;
}

await main();

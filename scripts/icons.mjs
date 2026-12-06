/**
 * Site icons from the yellow "GULF LABS" mark at the left of the header logo:
 * favicon-16.png, favicon-32.png, favicon.ico (16+32) and apple-touch-icon.png (180).
 * Called by optimize-images.mjs (`npm run images`).
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

/** The mark's box inside header-logo.png (576×114), measured from the pixels. */
const MARK = { left: 1, top: 1, width: 145, height: 111 }; // skips a 1px dark edge at x=0
const BRAND_YELLOW = { r: 255, g: 204, b: 0, alpha: 1 };
const SIZES = { small: 16, standard: 32, apple: 180 };

/** Square, yellow-padded mark as a PNG buffer of the given size. */
async function squareMark(source, size) {
  const padTop = Math.floor((MARK.width - MARK.height) / 2);
  const square = await sharp(source)
    .extract(MARK)
    .extend({
      top: padTop,
      bottom: MARK.width - MARK.height - padTop,
      background: BRAND_YELLOW,
    })
    .png()
    .toBuffer();
  return sharp(square).resize(size, size, { kernel: 'lanczos3' }).png().toBuffer();
}

/** ICO container with embedded PNG images (supported by every current browser). */
function toIco(images) {
  const HEADER = 6;
  const ENTRY = 16;
  const header = Buffer.alloc(HEADER);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = HEADER + ENTRY * images.length;
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(ENTRY);
    entry.writeUInt8(size % 256, 0); // width (0 means 256)
    entry.writeUInt8(size % 256, 1); // height
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map(({ data }) => data)]);
}

export async function generateIcons(source, publicDir) {
  const small = await squareMark(source, SIZES.small);
  const standard = await squareMark(source, SIZES.standard);
  const apple = await squareMark(source, SIZES.apple);

  const files = {
    'favicon-16.png': small,
    'favicon-32.png': standard,
    'apple-touch-icon.png': apple,
    'favicon.ico': toIco([
      { size: SIZES.small, data: small },
      { size: SIZES.standard, data: standard },
    ]),
  };
  await Promise.all(
    Object.entries(files).map(([name, data]) => writeFile(path.join(publicDir, name), data)),
  );
  return Object.entries(files).map(([name, data]) => `  ${name}  ${String(data.length)} B`);
}

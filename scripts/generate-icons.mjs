// Generate RentLink PWA icons (192 + 512 PNG) with sharp.
// Usage: npx tsx scripts/generate-icons.mjs
import sharp from "sharp";
import { mkdir } from "fs/promises";

const BRAND = "#145C50";
const GOLD = "#F3B84B";
const WHITE = "#FFFFFF";
const OUT = "public/icons";

async function icon(size) {
  const svg = `
  <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${size}" height="${size}" rx="${Math.round(size * 0.22)}" fill="${BRAND}"/>
    <path d="M ${size * 0.28} ${size * 0.58} L ${size / 2} ${size * 0.32} L ${size * 0.72} ${size * 0.58}" fill="none" stroke="${WHITE}" stroke-width="${size * 0.055}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M ${size * 0.34} ${size * 0.56} V ${size * 0.74} H ${size * 0.66} V ${size * 0.56}" fill="none" stroke="${WHITE}" stroke-width="${size * 0.045}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${size * 0.66}" cy="${size * 0.44}" r="${size * 0.055}" fill="${GOLD}"/>
  </svg>`;
  await sharp(Buffer.from(svg)).png().toFile(`${OUT}/icon-${size}.png`);
}

await mkdir(OUT, { recursive: true });
await Promise.all([icon(192), icon(512)]);
console.log("Icons written to public/icons/");

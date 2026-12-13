// Prepares static assets: optimised photos from snimki/ and app icons from the logo.
// Run: node scripts/prepare-assets.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const PETAL = "#F4E2E9";

// Original file name (in snimki/) → optimised name (in public/images/)
const PHOTOS = {
  "091126 original 7.jpeg": "interior-vitrina",
  "att.nG26Wo922mxztGtPryMHadPLxwEdRIMo7L3v286DGjE.jpg": "interior-divani",
  "att.yeJ-ZMg_M3bafJIwIChFZ0S_Zes_jTxdVLOX-CsO9KU.jpg": "interior-zala",
  "201126 post 1.png": "torta-zaiche",
  "201126 post 5.png": "torta-byala",
  "Торта От скъпото 3.jpeg": "torta-ot-skapoto",
  "Торта Мини Маус 3.jpeg": "torta-mini-maus",
  "Торта Влакче 1.jpeg": "torta-vlakche",
  "Любовни 1.jpeg": "lyubovni",
  "Тарталети 1.jpeg": "tarteleti",
  "Коледни 231126 1.jpeg": "koledna-torta-kutiya",
  "Коледни 231126 2.jpeg": "koledni-medenki",
  "Коледни 231126 3.jpeg": "koledni-sladoledki",
  "Коледни 231126 4.jpeg": "koledna-elha",
  "Коледни 231126 7.jpeg": "koledna-torta-dyado-koleda",
};

async function photos() {
  const src = path.join(root, "snimki");
  const out = path.join(root, "public", "images");
  if (!fs.existsSync(src)) {
    console.log("snimki/ not found – skipping photos");
    return;
  }
  fs.mkdirSync(out, { recursive: true });
  for (const [file, name] of Object.entries(PHOTOS)) {
    const input = path.join(src, file);
    if (!fs.existsSync(input)) {
      console.warn("missing", file);
      continue;
    }
    const target = path.join(out, `${name}.webp`);
    const info = await sharp(input)
      .rotate()
      .resize({ width: 1400, height: 1800, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toFile(target);
    console.log(`${name}.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB`);
  }
}

/** JPEG crop for the Open Graph card (Satori cannot decode WebP). */
async function ogPhoto() {
  const input = path.join(root, "public", "images", "torta-zaiche.webp");
  if (!fs.existsSync(input)) return;
  fs.mkdirSync(path.join(root, "src", "assets"), { recursive: true });
  await sharp(input).resize(620, 820, { fit: "cover" }).jpeg({ quality: 80 }).toFile(path.join(root, "src", "assets", "og-photo.jpg"));
  console.log("og photo written");
}

async function iconPng(size, padRatio = 0.14) {
  const logo = fs.readFileSync(path.join(root, "public", "brand", "logo-primary.svg"));
  const inner = Math.round(size * (1 - padRatio * 2));
  const rendered = await sharp(logo, { density: 300 })
    .resize({ width: inner, height: inner, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: PETAL } })
    .composite([{ input: rendered, gravity: "center" }])
    .png()
    .toBuffer();
}

// Minimal ICO writer: PNG-compressed entries (valid since Windows Vista, all modern browsers).
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

async function icons() {
  const appDir = path.join(root, "src", "app");
  const iconsDir = path.join(root, "public", "icons");
  fs.mkdirSync(iconsDir, { recursive: true });
  fs.writeFileSync(path.join(appDir, "icon.png"), await iconPng(512));
  fs.writeFileSync(path.join(appDir, "apple-icon.png"), await iconPng(180));
  fs.writeFileSync(path.join(iconsDir, "icon-192.png"), await iconPng(192));
  fs.writeFileSync(path.join(iconsDir, "icon-512.png"), await iconPng(512));
  fs.writeFileSync(path.join(iconsDir, "icon-maskable-512.png"), await iconPng(512, 0.22));
  const small = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await iconPng(size, 0.06) })));
  fs.writeFileSync(path.join(appDir, "favicon.ico"), ico(small));
  console.log("icons written");
}

async function hero() {
  const out = path.join(root, "public", "images");
  fs.mkdirSync(out, { recursive: true });
  const jobs = [
    { file: "mainlaptop.jpg", name: "hero-desktop", width: 1920, height: 1080, fit: "cover" },
    { file: "mainphone.jpeg", name: "hero-phone", width: 1400, height: 1800, fit: "inside" },
  ];
  for (const j of jobs) {
    const input = path.join(root, j.file);
    if (!fs.existsSync(input)) {
      console.warn("missing", j.file);
      continue;
    }
    const info = await sharp(input)
      .rotate()
      .resize({ width: j.width, height: j.height, fit: j.fit, withoutEnlargement: j.fit === "inside" })
      .webp({ quality: 78, effort: 6 })
      .toFile(path.join(out, `${j.name}.webp`));
    console.log(`${j.name}.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB`);
  }
}

await photos();
await hero();
await ogPhoto();
await icons();

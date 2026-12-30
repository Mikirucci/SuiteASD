// Cuts the single screens out of the contact sheets of the app (demo society "Aquile Volley", example data).
// Usage: node scripts/crop-screens.mjs <computer-sheet.jpg> <athlete-phone-sheet.jpg>
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const [computer, phone] = process.argv.slice(2);
if (!computer || !phone) throw new Error("Usage: node scripts/crop-screens.mjs <computer.jpg> <phone.jpg>");

const desktop = (left, top, height) => ({ source: computer, width: 1281, left, top, height });
const mobile = (left) => ({ source: phone, width: 585, left, top: 24, height: 1265 });

const SHOTS = {
  "admin-home": desktop(367, 214, 716),
  tesserati: desktop(2015, 48, 1099),
  pagamenti: desktop(367, 1195, 665),
  calendario: desktop(2015, 1195, 750),
  scadenze: desktop(2015, 2343, 635),
  "phone-home": mobile(24),
  "phone-calendario": mobile(656),
  "phone-documenti": mobile(1289),
  "phone-pagamenti": mobile(1921),
  "phone-classifica": mobile(2554),
};

const sizes = {};
for (const [name, { source, ...region }] of Object.entries(SHOTS)) {
  const info = await sharp(source).extract(region).webp({ quality: 86 }).toFile(`public/screens/${name}.webp`);
  sizes[name] = { width: info.width, height: info.height };
}
await writeFile("src/content/screens.json", `${JSON.stringify(sizes, null, 2)}\n`);

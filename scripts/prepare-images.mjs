// One-off: copy owner-supplied photos into public/images and make a transparent logo.
import sharp from "sharp";
const src = process.argv[2];
const map = {
  "1.png": "lapis-slices-fork.jpg", "2.webp": "indra-cake-jars.jpg", "3.webp": "pineapple-tart-wrapped.jpg",
  "4.webp": "nastar-jars-gold.jpg", "6.webp": "lapis-strawberry.jpg", "8.webp": "lapis-legit-block.jpg",
  "9.webp": "salju-jar-studio.jpg", "10.webp": "salju-cheese-stack.jpg", "11.webp": "salju-plate.jpg",
  "12.webp": "nastar-leaf.jpg", "13.webp": "nastar-pineapple-tray.jpg", "14.webp": "nastar-jar-studio.jpg",
  "16.webp": "nastar-pineapple-jam.jpg", "18.webp": "salju-jar.jpg", "19.webp": "jars-salju-nastar.jpg",
};
for (const [from, to] of Object.entries(map)) {
  // Sources are only 600–1080 px wide: upscale to a 2000 px long side with Lanczos and a light sharpen so zoomed views stay crisp.
  await sharp(`${src}/${from}`).rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", kernel: "lanczos3" })
    .sharpen({ sigma: 0.6, m1: 0.5, m2: 1.5 })
    .jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toFile(`public/images/${to}`);
}
// Logo: brown artwork on black -> brown on transparent (alpha from luminance).
const { data, info } = await sharp(`${src}/17.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const lum = Math.max(data[i], data[i + 1], data[i + 2]);
  data[i + 3] = Math.min(255, Math.round(lum * 2.2));
  data[i] = 0x6b; data[i + 1] = 0x4a; data[i + 2] = 0x2b;
}
await sharp(data, { raw: info }).resize(600).png().toFile("public/images/logo.png");
// Light (ivory) variant for dark backgrounds
for (let i = 0; i < data.length; i += 4) { data[i] = 0xf8; data[i + 1] = 0xf4; data[i + 2] = 0xec; }
await sharp(data, { raw: info }).resize(600).png().toFile("public/images/logo-light.png");
await sharp(`public/images/logo.png`).resize(256).png().toFile("src/app/icon.png");
console.log("done");

// Records element positions (CSS px, page coordinates) in the captured pages so the edit can frame them.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const LIVE = "https://indra-cake.vercel.app";
const browser = await chromium.launch();
const out = {};
const rect = (page, sel, nth = 0) => page.evaluate(([s, n]) => {
  const el = document.querySelectorAll(s)[n];
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
}, [sel, nth]);
const byText = (page, sel, text) => page.evaluate(([s, t]) => {
  const el = [...document.querySelectorAll(s)].find((e) => e.textContent.includes(t));
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
}, [sel, text]);

for (const [mode, viewport] of [["d", { width: 1920, height: 1080 }], ["m", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport, reducedMotion: "reduce", isMobile: mode === "m" });
  const page = await ctx.newPage();
  await page.goto(LIVE, { waitUntil: "networkidle" });
  out[`${mode}_home`] = {
    koleksi: await byText(page, "h2", "Koleksi kami"),
    philosophy: await byText(page, "h2", "Warisan rasa"),
    featured: await byText(page, "h2", "Pilihan untuk dipesan"),
    gallery: await byText(page, "h2", "Dari dapur kami"),
    height: await page.evaluate(() => document.documentElement.scrollHeight),
  };
  await page.goto(`${LIVE}/collections`, { waitUntil: "networkidle" });
  out[`${mode}_collections`] = {
    filter: await rect(page, "nav[aria-label='Filter kategori']"),
    cards: await rect(page, "a.group.block"),
    nastarPrice: await page.evaluate(() => {
      const card = [...document.querySelectorAll("a.group.block")].find((a) => a.textContent.includes("Kue Nastar"));
      const r = card.querySelector("s").parentElement.getBoundingClientRect();
      return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
    }),
    nastarCard: await byText(page, "a.group.block", "Kue Nastar"),
    height: await page.evaluate(() => document.documentElement.scrollHeight),
  };
  await page.goto(`${LIVE}/products/kue-nastar`, { waitUntil: "networkidle" });
  out[`${mode}_product`] = {
    title: await rect(page, "h1"),
    options: await rect(page, "form fieldset"),
    form: await rect(page, "form"),
    gallery: await rect(page, "[aria-roledescription=carousel]"),
  };
  await ctx.close();
}
writeFileSync(process.argv[2], JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
await browser.close();

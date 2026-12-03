// Captures real screens of the Indra Cake site for the demo video.
// Public pages: live site. Admin: local production build (test login, no real customer data).
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const [OUT, ADMIN_EMAIL, ADMIN_PASSWORD] = process.argv.slice(2);
const LIVE = "https://indra-cake.vercel.app";
const LOCAL = "http://localhost:3100";
mkdirSync(OUT, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();

const desktop = (reduce) => browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2, reducedMotion: reduce ? "reduce" : "no-preference", locale: "id-ID", timezoneId: "Asia/Jakarta" });
const mobile = (reduce) => browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: reduce ? "reduce" : "no-preference", locale: "id-ID", timezoneId: "Asia/Jakarta" });
const shot = (page, name, opts = {}) => page.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 92, ...opts }).then(() => console.log("shot", name));

async function open(ctx, url, settle = 2500) {
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.__wa = []; window.open = (u) => { window.__wa.push(u); return null; }; });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await wait(settle);
  return page;
}
const hydrated = (page) => page.waitForFunction(() => { const f = document.querySelector("form"); return f && Object.keys(f).some((k) => k.startsWith("__reactProps")); });

async function orderFlow(ctx, prefix) {
  const page = await open(ctx, `${LIVE}/products/kue-nastar`);
  await hydrated(page);
  await page.locator("form label", { hasText: "750" }).click();
  await page.locator("form").getByRole("button", { name: "Tambah", exact: true }).click();
  await page.locator("#note").fill("Kemasan hampers");
  await page.locator("form").scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector("form fieldset").scrollIntoView({ block: "start" }));
  await page.evaluate(() => window.scrollBy(0, -120));
  await wait(600);
  await shot(page, `${prefix}_order1`);
  await page.getByRole("button", { name: "Tambah ke daftar pesanan" }).click();
  await wait(1200);
  await shot(page, `${prefix}_order2`);
  await page.goto(`${LIVE}/products/lapis-legit`, { waitUntil: "networkidle" });
  await hydrated(page);
  await page.getByRole("button", { name: "Tambah ke daftar pesanan" }).click();
  await wait(1000);
  const date = await page.evaluate(() => { const d = new Date(Date.now() + 8 * 864e5); return d.toISOString().slice(0, 10); });
  await page.locator("#order-date").fill(date);
  await page.locator("[role=dialog]").getByText("Dikirim", { exact: true }).click();
  await page.locator("#order-notes").fill("Kirim ke Surabaya, sore hari");
  await page.evaluate(() => document.querySelector("[data-lenis-prevent] .overflow-y-auto")?.scrollTo(0, 99999));
  await wait(600);
  await shot(page, `${prefix}_order3`);
  await page.getByRole("button", { name: "Kirim pesanan via WhatsApp" }).click();
  await wait(300);
  const url = await page.evaluate(() => window.__wa[0]);
  writeFileSync(`${OUT}/${prefix}_wa_message.txt`, decodeURIComponent(url.split("text=")[1]));
  await page.evaluate(() => localStorage.clear());
  await page.close();
}

const ONLY = process.env.ONLY; // "order" re-shoots just the order flows
if (ONLY === "order") { const d = await desktop(true); await orderFlow(d, "d"); await d.close(); const m = await mobile(true); await orderFlow(m, "m"); await m.close(); await browser.close(); process.exit(0); }

// ---------- Desktop, public ----------
{
  const live = await desktop(false);
  const hero = await open(live, LIVE, 4500);
  await shot(hero, "d_home_hero");
  await live.close();

  const calm = await desktop(true);
  for (const [name, path] of [["d_home_full", "/"], ["d_collections_full", "/collections"], ["d_story_full", "/our-story"], ["d_gallery_full", "/gallery"], ["d_faq_full", "/faq"]]) {
    const p = await open(calm, LIVE + path);
    await shot(p, name, { fullPage: true });
    await p.close();
  }
  const contact = await open(calm, `${LIVE}/contact`, 5000);
  await shot(contact, "d_contact");
  const prod = await open(calm, `${LIVE}/products/kue-nastar`);
  await shot(prod, "d_product");
  await hydrated(prod);
  await prod.getByRole("button", { name: "Tampilkan foto 4" }).click();
  await wait(1500);
  await shot(prod, "d_product_slide4");
  await prod.close();
  await orderFlow(calm, "d");
  await calm.close();
}

// ---------- Mobile, public ----------
{
  const live = await mobile(false);
  const hero = await open(live, LIVE, 4500);
  await shot(hero, "m_home_hero");
  await live.close();
  const calm = await mobile(true);
  for (const [name, path] of [["m_home_full", "/"], ["m_collections_full", "/collections"], ["m_product_full", "/products/kue-nastar"]]) {
    const p = await open(calm, LIVE + path);
    await shot(p, name, { fullPage: true });
    await p.close();
  }
  await orderFlow(calm, "m");
  await calm.close();
}

// ---------- Admin (local build, test account) ----------
{
  const ctx = await desktop(true);
  const page = await ctx.newPage();
  await page.goto(`${LOCAL}/admin/login`, { waitUntil: "networkidle" });
  await hydrated(page);
  await page.fill("input[name=email]", ADMIN_EMAIL);
  await page.fill("input[name=password]", ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Masuk" }).click();
  await page.waitForURL(`${LOCAL}/admin`);
  const go = async (path, name, full = false, settle = 1500) => {
    await page.goto(LOCAL + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await wait(settle);
    await shot(page, name, full ? { fullPage: true } : {});
  };
  await go("/admin", "a_overview");
  await go("/admin/products", "a_products");
  const nastarId = await page.evaluate(() => [...document.querySelectorAll("a")].find((a) => a.textContent.includes("Kue Nastar")).getAttribute("href"));
  await go(nastarId, "a_product_edit", true);
  await page.goto(`${LOCAL}/admin/orders/new`, { waitUntil: "networkidle" });
  await hydrated(page);
  await page.selectOption("form select >> nth=1", { label: "Kue Nastar" });
  await wait(400);
  await page.locator("select").filter({ hasText: "Pilih kemasan" }).selectOption({ label: "Toples 750 gr" });
  await page.locator("input[type=number]").nth(1).fill("2");
  await page.locator("input[type=number]").nth(3).fill("100000");
  await wait(600);
  await shot(page, "a_order_new");
  await go("/admin/gallery", "a_gallery");
  await go("/admin/homepage", "a_homepage");
  await go("/admin/settings", "a_settings", true);
  await ctx.close();
}

await browser.close();
console.log("done");

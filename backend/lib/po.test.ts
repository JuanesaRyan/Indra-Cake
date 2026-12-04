import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePoDate, buildOrderListMessage, whatsappLink, normalizeWhatsapp, addDays, strikePrice } from "./po";

const w = { minLeadDays: 3, maxLeadDays: 60 };
test("rejects dates inside the H-3 cutoff", () => {
  assert.match(validatePoDate("2026-12-05", w, "2026-12-03")!, /H-3/);
  assert.match(validatePoDate("2026-12-03", w, "2026-12-03")!, /H-3/);
});
test("accepts H-3 and later", () => {
  assert.equal(validatePoDate("2026-12-06", w, "2026-12-03"), null);
  assert.equal(validatePoDate("2026-12-10", w, "2026-12-03"), null);
});
test("rejects beyond max window and bad input", () => {
  assert.ok(validatePoDate(addDays("2026-12-03", 61), w, "2026-12-03"));
  assert.ok(validatePoDate("", w, "2026-12-03"));
});
test("message lists every product and the total", () => {
  const msg = buildOrderListMessage({
    items: [
      { productName: "Kue Nastar", selections: [{ group: "Kemasan", option: "Toples 750 gr" }], quantity: 2, unitPrice: 124999, note: "Pita merah" },
      { productName: "Lapis Legit", selections: [], quantity: 1, unitPrice: 399999 },
    ],
    date: "2026-12-10", fulfillment: "DELIVERY", notes: "Kirim ke Surabaya & sore",
  });
  for (const part of [
    "1. Kue Nastar (Kemasan: Toples 750 gr)",
    "2 x Rp 124.999 = Rp 249.998",
    "Permintaan khusus: Pita merah",
    "2. Lapis Legit\n",
    "Estimasi total: Rp 649.997",
    "Pengambilan: Dikirim",
    "Catatan: Kirim ke Surabaya & sore",
  ]) assert.ok(msg.includes(part), part);
  const link = whatsappLink("+62 812-8014-7575", msg);
  assert.ok(link.startsWith("https://wa.me/6281280147575?text="));
  assert.equal(decodeURIComponent(link.split("text=")[1]), msg);
  assert.equal(normalizeWhatsapp("0812-8014-7575"), "6281280147575");
});

test("strike price adds the percent and keeps the 999 ending", () => {
  assert.equal(strikePrice(400000, 25), 500000);
  assert.equal(strikePrice(399999, 25), 499999);
  assert.equal(strikePrice(49999, 25), 62999);
  assert.equal(strikePrice(124999, 25), 156999);
  assert.equal(strikePrice(49999, 0), null);
});

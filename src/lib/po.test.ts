import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePoDate, buildOrderMessage, whatsappLink, normalizeWhatsapp, addDays } from "./po";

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
test("message is encoded and complete", () => {
  const msg = buildOrderMessage({ productName: "Kue Nastar", selections: [{ group: "Ukuran", option: "750 gr" }], quantity: 2, unitPrice: 125000, date: "2026-12-10", fulfillment: "DELIVERY", notes: "Tanpa kismis & pita" });
  assert.match(msg, /Estimasi total: Rp 250\.000/);
  const link = whatsappLink("+62 812-8014-7575", msg);
  assert.ok(link.startsWith("https://wa.me/6281280147575?text="));
  assert.equal(decodeURIComponent(link.split("text=")[1]), msg);
  assert.equal(normalizeWhatsapp("0812-8014-7575"), "6281280147575");
});

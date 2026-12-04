import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreMatch } from "./search";

const nastar = { name: "Kue Nastar", text: "Nastar berisi selai nanas, toples 300 gr Kue Nastar" };
const salju = { name: "Kue Salju", text: "Kue salju bertabur gula halus Kue Salju" };
const lapis = { name: "Lapis Legit", text: "Lapis legit loyang 18 × 18 cm Kue Lapis" };

test("ignores case and the word kue", () => {
  for (const q of ["nastar", "NASTAR", "NaStAr", "kue nastar", "KUE NASTAR", "Kue  Nastar"]) assert.ok(scoreMatch(q, nastar) > 0, q);
  assert.equal(scoreMatch("nastar", salju), 0);
});
test("forgives typos and partial words", () => {
  assert.ok(scoreMatch("nastr", nastar) > 0);
  assert.ok(scoreMatch("salu", salju) > 0);
  assert.ok(scoreMatch("lapis legt", lapis) > 0);
  assert.ok(scoreMatch("lapislegit", lapis) > 0);
  assert.ok(scoreMatch("nas", nastar) > 0);
});
test("matches description and category words", () => {
  assert.ok(scoreMatch("nanas", nastar) > 0);
  assert.ok(scoreMatch("gula", salju) > 0);
  assert.equal(scoreMatch("coklat", nastar), 0);
});
test("only 'kue' returns everything", () => {
  assert.ok(scoreMatch("kue", lapis) > 0);
});

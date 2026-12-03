// Renders comp.html frame by frame (exact 30 fps) and pipes JPEG frames into ffmpeg with the music.
// Usage: node render.mjs <a|b> <out.mp4> [stillsAtSeconds,comma,separated]
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ffmpeg from "ffmpeg-static";

const [v, out, stills] = process.argv.slice(2);
const VIDEO = path.resolve("../video");
const FPS = 30;
const [W, H] = v === "a" ? [1920, 1080] : [1080, 1920];
const msg = readFileSync(`${VIDEO}/shots/${v === "a" ? "d" : "m"}_wa_message.txt`, "utf8");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.addInitScript((m) => { window.__MSG = m; }, msg);
await page.goto(pathToFileURL(`${VIDEO}/comp.html`).href + `?v=${v}`, { waitUntil: "networkidle" });
await page.evaluate(() => window.ready);
const duration = await page.evaluate(() => window.DURATION);

if (stills) {
  for (const s of stills.split(",").map(Number)) {
    await page.evaluate((t) => window.renderAt(t), s);
    await page.screenshot({ path: `${out}-${String(s).padStart(5, "0")}.jpg`, type: "jpeg", quality: 85 });
  }
  await browser.close();
  process.exit(0);
}

const total = Math.round(duration * FPS);
const ff = spawn(ffmpeg, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
  "-i", `${VIDEO}/music-${v}.wav`, "-map", "0:v", "-map", "1:a",
  "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-r", String(FPS), "-profile:v", "high",
  "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
  "-shortest", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
const started = Date.now();
for (let f = 0; f < total; f++) {
  await page.evaluate((t) => window.renderAt(t), f / FPS);
  const buf = await page.screenshot({ type: "jpeg", quality: 95 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  if (f % 150 === 0) console.log(`${v}: frame ${f}/${total} (${((Date.now() - started) / 1000).toFixed(0)}s)`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
console.log("rendered", out);

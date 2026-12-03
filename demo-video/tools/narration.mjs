// Narrates the demo in English with the local Kokoro voice bf_emma (British), fits each line inside its
// scene, ducks the music under the voice, and remuxes the finished videos without re-rendering the picture.
// Usage: node narration.mjs <a|b> <video.mp4>
import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import ffmpeg from "ffmpeg-static";

const [v, video] = process.argv.slice(2);
import os from "node:os";
const VOICE = "bf_emma";
const PY = path.join(os.homedir(), ".cache/demo-voice/.venv/Scripts/python.exe");
const TTS = path.resolve("tts.py");
const OUT = path.resolve(`../video/voice-${v}`);
mkdirSync(OUT, { recursive: true });

// [start second, latest end second, line]. Each line is spoken inside its scene.
const SCRIPT = {
  a: [
    [0.9, 6.6, "Indra Cake. Traditional cakes and cookies, with a touch of luxury."],
    [7.6, 16.6, "From the very first page, the website feels warm and elegant, led by beautiful photography."],
    [17.6, 31.4, "The collection brings every product, size and price together in one place, with clear strike-through pricing and effortless search."],
    [32.6, 41.6, "Each product page lets you swipe through the photos, and shows the price of every size."],
    [42.6, 52.2, "Order several treats at once. Choose your date and delivery, then send everything in a single WhatsApp message."],
    [53.0, 66.6, "Behind the scenes, the owner manages products, prices, pre-orders, deposits, the gallery and the homepage, without touching a line of code."],
    [67.6, 77.6, "Discover the story, explore the gallery, and find us in Sidoarjo, serving Sidoarjo and Surabaya."],
    [78.5, 85.4, "Indra Cake. A taste of tradition, crafted with elegance."],
  ],
  b: [
    [0.3, 4.6, "Indra Cake. Premium traditional cakes."],
    [4.9, 10.3, "Elegant, and made for your phone."],
    [10.8, 16.3, "Every price is clear, with strike-through pricing."],
    [16.8, 21.3, "Choose your favourite size and packaging."],
    [21.8, 29.8, "Add several treats to your list, and send them all at once on WhatsApp."],
    [30.3, 35.0, "All managed from one simple dashboard."],
    [35.6, 40.4, "Indra Cake. A taste of tradition."],
  ],
}[v];

const ff = (args) => execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const duration = (file) => {
  const r = (() => { try { execFileSync(ffmpeg, ["-hide_banner", "-i", file], { stdio: "pipe" }); return ""; } catch (e) { return String(e.stderr); } })();
  const [, h, m, s] = r.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
};

const clips = [];
for (const [i, [start, end, text]] of SCRIPT.entries()) {
  const slot = end - start;
  let speed = 0.82; // unhurried, a touch slower than default reads as calmer
  let file, d;
  for (;;) {
    file = `${OUT}/line${i}.wav`;
    execFileSync(PY, [TTS, text, VOICE, String(speed), file]);
    d = duration(file);
    if (d <= slot || speed >= 1.06) break;
    speed = Math.round((speed + 0.04) * 100) / 100; // speak a little faster until the line fits its scene
  }
  if (d > slot + 0.5) throw new Error(`line ${i} is ${d.toFixed(2)}s, slot ${slot.toFixed(2)}s`);
  console.log(`line ${i}: ${d.toFixed(2)}s in ${slot.toFixed(2)}s slot (speed ${speed})`);
  clips.push({ file, start });
}

// Voice track: every line delayed to its start, summed.
const inputs = clips.flatMap((c) => ["-i", c.file]);
const delays = clips.map((c, i) => `[${i}:a]aresample=48000,adelay=${Math.round(c.start * 1000)}|${Math.round(c.start * 1000)}[v${i}]`).join(";");
const mix = clips.map((_, i) => `[v${i}]`).join("") + `amix=inputs=${clips.length}:normalize=0[voice]`;
ff([...inputs, "-filter_complex", `${delays};${mix}`, "-map", "[voice]", "-ac", "2", `${OUT}/voice.wav`]);

// Final audio: music under the voice, ducked while she speaks, then loudness-normalised.
const music = path.resolve(`../video/music-${v}.wav`);
ff(["-i", music, "-i", `${OUT}/voice.wav`, "-filter_complex",
  "[0:a]aresample=48000,volume=0.55[m];[1:a]asplit=2[vk][vs];[m][vk]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=450:makeup=1[duck];" +
  "[duck][vs]amix=inputs=2:normalize=0:weights=1 1.35,loudnorm=I=-16:TP=-1.5:LRA=11[out]",
  "-map", "[out]", "-ar", "48000", `${OUT}/final.wav`]);

// Remux: keep the rendered picture, replace the audio.
const tmp = video.replace(/\.mp4$/, ".tmp.mp4");
ff(["-i", video, "-i", `${OUT}/final.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "apad", "-c:a", "aac", "-b:a", "192k", "-t", String(duration(video)), "-movflags", "+faststart", tmp]);
renameSync(tmp, video);
writeFileSync(`${OUT}/script.txt`, SCRIPT.map(([s, e, t]) => `${s.toFixed(1)}–${e.toFixed(1)}s  ${t}`).join("\n") + "\n");
console.log("narrated", video);

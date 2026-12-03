// Narrates the demo in Indonesian (Microsoft id-ID-GadisNeural via edge-tts), fits each line inside its
// scene, ducks the music under the voice, and remuxes the finished videos without re-rendering the picture.
// Usage: node narration.mjs <a|b> <video.mp4>
import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import ffmpeg from "ffmpeg-static";

const [v, video] = process.argv.slice(2);
const VOICE = "id-ID-GadisNeural";
const EDGE = path.resolve(".venv/Scripts/edge-tts.exe");
const OUT = path.resolve(`../video/voice-${v}`);
mkdirSync(OUT, { recursive: true });

// [start second, latest end second, line]. Each line is spoken inside its scene.
const SCRIPT = {
  a: [
    [0.9, 6.6, "Indra Cake. Kue tradisional dengan sentuhan premium."],
    [7.6, 16.6, "Sejak halaman pertama, Indra Cake tampil hangat dan elegan, dengan foto kue yang menggugah."],
    [17.6, 31.4, "Di halaman koleksi, semua produk, ukuran, dan harga terlihat di satu tempat, lengkap dengan harga coret dan pencarian yang mudah."],
    [32.6, 41.6, "Di halaman produk, foto bisa digeser, dan setiap ukuran menampilkan harganya."],
    [42.6, 52.2, "Pesan beberapa produk sekaligus, pilih tanggal dan pengiriman, lalu kirim dalam satu pesan WhatsApp."],
    [53.0, 66.6, "Di balik layar, pemilik mengelola produk, harga, pre-order, uang muka, galeri, dan konten situs sendiri, tanpa menyentuh kode."],
    [67.6, 77.6, "Kenali cerita Indra Cake, lihat galerinya, dan temukan kami di Sidoarjo. Melayani Sidoarjo dan Surabaya."],
    [78.5, 85.4, "Indra Cake. Cita rasa tradisi, penuh keanggunan."],
  ],
  b: [
    [0.3, 4.6, "Indra Cake. Kue tradisional premium."],
    [4.9, 10.3, "Tampil elegan, nyaman di ponsel."],
    [10.8, 16.3, "Semua harga terlihat jelas, lengkap dengan harga coret."],
    [16.8, 21.3, "Pilih ukuran dan kemasan favorit Anda."],
    [21.8, 29.8, "Masukkan beberapa produk ke daftar, lalu kirim sekaligus lewat WhatsApp."],
    [30.3, 35.0, "Semua dikelola sendiri dari dasbor."],
    [35.6, 40.4, "Indra Cake. Pesan favorit Anda sekarang."],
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
  let rate = -6; // a touch slower than default reads as calmer
  let file, d;
  for (;;) {
    file = `${OUT}/line${i}.mp3`;
    execFileSync(EDGE, ["--voice", VOICE, `--rate=${rate >= 0 ? "+" : ""}${rate}%`, "--pitch=-2Hz", "--text", text, "--write-media", file]);
    d = duration(file);
    if (d <= slot || rate >= 10) break;
    rate += 4; // speak a little faster until the line fits its scene
  }
  if (d > slot + 0.5) throw new Error(`line ${i} is ${d.toFixed(2)}s, slot ${slot.toFixed(2)}s`);
  console.log(`line ${i}: ${d.toFixed(2)}s in ${slot.toFixed(2)}s slot (rate ${rate}%)`);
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

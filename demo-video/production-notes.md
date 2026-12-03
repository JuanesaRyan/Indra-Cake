# Production notes — Indra Cake website demo

## Deliverables

| File | Format |
| --- | --- |
| `indra-cake-website-demo-16x9.mp4` | 1920 × 1080, 30 fps, H.264 High (CRF 17), AAC 192 kb/s 48 kHz, 86 s |
| `indra-cake-website-demo-9x16.mp4` | 1080 × 1920, 30 fps, H.264 High (CRF 17), AAC 192 kb/s 48 kHz, 41 s |
| `storyboard.md` | Scene-by-scene plan for both cuts, with the facts each scene shows |
| `tools/` | The scripts that produced the videos, so they can be re-made after the site changes |

Both videos carry an English voice-over over the music (script in `storyboard.md`).

## How it was made

1. **Capture** (`tools/capture.mjs`, Playwright + Chromium). Real pages, no mock-ups:
   - Public pages from the live site `https://indra-cake.vercel.app`, desktop at 1920 × 1080 (2× pixel density)
     and mobile at 390 × 844 (3×). Full-page captures use the site's reduced-motion mode so every section is
     already revealed; the hero shots use the normal animated mode after the entrance animation finished.
   - The order flow was clicked through for real (Nastar 750 gr × 2 with a note, then Lapis Legit, date,
     delivery, notes). The WhatsApp message in the video is the exact text the site generated
     (`window.open` was intercepted so no WhatsApp chat was opened and nothing was sent). The order list
     lives only in the browser and was cleared afterwards; no data was written to the live database.
   - Admin screens come from a **local production build of the same code** with the same products and
     prices, signed in with the local test account. The live admin password was not used. No customer
     records exist in that database; the "Catat PO baru" screen shows an unsaved form with product, quantity
     and DP filled in and the customer fields left empty.
2. **Layout** (`tools/measure.mjs`) recorded where prices, options and sections sit on each page, so the
   camera moves frame real elements instead of guessing.
3. **Music** (`tools/music.mjs`). An original piece synthesised from code: piano-like tones and a soft pad,
   Cmaj7 – Am7 – Fmaj7 – G6sus2 at 60 bpm, with a simple room reverb. It uses no samples or third-party
   recordings, so there is no licence to clear. Mixed to −16 LUFS integrated, −1.5 dBTP.
4. **Edit** (`tools/comp.html`). A single HTML timeline (palette #F8F4EC / #EAE0D2 / #CDBBA6 / #9B795E /
   #49392D, Cormorant Garamond + Manrope). Motion: cross-dissolves, slow camera push-ins (at most ~2× on a
   price), horizontal slides in the admin section, word/blur text reveals, stripes that draw in like cake
   layers. No flashes, particles or bounce.
5. **Voice-over** (`tools/narration.mjs` + `tools/tts.py`). English narration in a British female voice (Kokoro `bf_emma`),
   the same local voice model the video-demo skill uses. It runs entirely on this computer; no text is sent
   anywhere. Each line is placed inside its scene at an unhurried speed (0.82), the music is ducked under the
   voice, and the mix is normalised to -16 LUFS. The picture is not re-rendered: the new audio is remuxed onto
   the rendered video.
6. **Render** (`tools/render.mjs`). Each frame is drawn at an exact time `t = frame / 30` and screenshotted,
   then piped to ffmpeg (libx264). Frame-exact rendering means no dropped or doubled frames, unlike a live
   screen recording.

To re-make after the site changes: run `capture.mjs` (live site + a local `next start` on port 3100 with the
test admin login from `.env`), then `music.mjs`, then `render.mjs a …` and `render.mjs b …`, then `narration.mjs a …` and
`narration.mjs b …` (needs the Kokoro model in `~/.cache/demo-voice`: `kokoro.onnx`, `voices.bin` and a venv with `kokoro-onnx` and `soundfile`). The tools need
`playwright` and `ffmpeg-static` installed outside the website project.

## Where the brief and the real site differ (the video follows the site)

| Brief | What the video shows instead, and why |
| --- | --- |
| "Rp49.999 instead of Rp50.000" | The owner moved prices back to round numbers (Rp 50.000 / 125.000 / 400.000). The site now shows a strike-through price (e.g. ~~Rp 63.000~~ Rp 50.000), so the video highlights that. |
| Bangka Belitung cookies | The owner removed that category, so it is not shown. The pineapple-shaped nastar appears as part of Kue Nastar. |
| Testimonials, Journal | No real testimonials have been entered and the only journal article is an unpublished draft. Showing their empty pages would not help, and inventing content is not allowed, so they are left out. |
| Topping or colour options | No product uses them yet; the variation editor in the admin is shown instead. |
| Scene 8 at 78–85 s | Runs 78–86 s so the music can fade out fully. |
| Browser chrome | Pages are shown in a borderless window with soft shadow, not a fake browser bar. |

## Fix made to the site while preparing the video

The struck "normal" total on the product page and order list was computed from the line total instead of
per unit (2 × Nastar 750 gr showed ~~Rp 313.000~~ instead of 2 × Rp 157.000 = ~~Rp 314.000~~). This was fixed
and deployed before the order flow was filmed.

## Not verified

- Playback was checked as rendered files (resolution, frame rate, duration, codecs). The videos were not
  uploaded to Instagram, TikTok or YouTube, which may re-encode them.
- Visible placeholder text: the DP section on the product page still reads "[LENGKAPI] …", as it does on the
  live site. It is small and mostly out of frame, but it will appear in re-made videos until the owner fills it in.

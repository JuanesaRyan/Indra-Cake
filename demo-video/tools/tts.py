# Local Kokoro voice (same model the video-demo skill uses). Usage: python tts.py "text" voice speed out.wav
import sys, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

text, voice, speed, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
home = os.path.expanduser("~/.cache/demo-voice")
kokoro = Kokoro(os.path.join(home, "kokoro.onnx"), os.path.join(home, "voices.bin"))
samples, rate = kokoro.create(text, voice=voice, speed=speed, lang="en-gb")
# Trim edge silence, then level to a steady speaking RMS like the skill's say.sh.
idx = np.where(np.abs(samples) > 0.01)[0]
if len(idx): samples = samples[max(0, idx[0] - int(0.05 * rate)): idx[-1] + int(0.15 * rate)]
rms = np.sqrt(np.mean(samples ** 2)) or 1
samples = np.clip(samples * (0.12 / rms), -0.98, 0.98)
sf.write(out, samples, rate)

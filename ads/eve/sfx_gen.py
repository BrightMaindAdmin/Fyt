# Sounds the Lumina library lacks for the Eve ad, made with ElevenLabs Sound Effects -> remotion/public/ads-eve/sfx/el/<name>.mp3
# usage: python3 ads/eve/sfx_gen.py [name ...]   (no args = all missing). Peak-normalised to -3 dBFS.
import os, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
from el import post
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "remotion", "public", "ads-eve", "sfx", "el")
SFX = {
    "pour":   (2.2, "hot coffee poured from a glass carafe into a ceramic mug, gentle liquid pour, close and warm, kitchen room tone, no music"),
    "clink":  (0.9, "two ceramic coffee mugs gently clinked together in a toast, single soft bright clink, close up"),
    "ring":   (1.8, "a gentle modern phone ringtone, soft warm marimba two-note ring, friendly, not loud, played twice"),
    "market": (5.0, "outdoor farmers market ambience, soft distant friendly chatter, light footsteps, birds, sunny morning, gentle, no music"),
    "garden": (4.0, "peaceful back garden ambience in the morning, soft birdsong, light breeze in leaves, distant, no music"),
}
os.makedirs(OUT, exist_ok=True)
names = sys.argv[1:] or [n for n in SFX if not os.path.exists(os.path.join(OUT, n + ".mp3"))]
for n in names:
    dur, prompt = SFX[n]
    raw = post("sound-generation?output_format=mp3_44100_128", {"text": prompt, "duration_seconds": dur, "prompt_influence": 0.5})
    tmp = os.path.join(OUT, n + ".raw.mp3")
    open(tmp, "wb").write(raw)
    peak = subprocess.run(["ffmpeg", "-i", tmp, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    mx = float([l for l in peak.splitlines() if "max_volume" in l][0].split(":")[1].split()[0])
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af", f"volume={-3 - mx}dB", os.path.join(OUT, n + ".mp3")], check=True)
    os.remove(tmp)
    print(n, f"{dur}s, gain {-3 - mx:+.1f} dB")

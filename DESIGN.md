---
name: Whyre
version: 1.0
locked: 2026-11-29
reference: episodes/01-contactless/final/whyre-ep01-contactless.mp4
colors:
  page: "#072A2F"        # background base (scan dark)
  teal: "#0B3A40"        # background glow, panels
  scan: "#04191C"        # inside the scan band, caption shadow, dark fills
  bone: "#E8F3EE"        # primary ink: outlines, caption text, packets
  amber: "#FFB020"       # the signal: the wire, lit parts, key words, callouts, stamps
  amber-deep: "#B87A0A"  # amber shading, brackets on bone
  amber-light: "#FFD27A" # flashes, ring pulses
  sand: "#D8C7A0"        # secondary physical material (field lines, unpowered coils)
  mid: "#8FB3AD"         # secondary labels
  lo: "#4F7A76"          # unlit lines, empty states
  grid: "#12474E"        # background dot grid
  alert: "#FF5A4E"       # rejection only (REJECTED); never decorative
  slab-left: "#082F34"   # iso solid faces, darkest to lightest
  slab-right: "#0A383E"
  slab-top: "#0F4A52"
typography:
  display: { family: Anton, use: "captions, titles, stamps, callout numbers", case: upper }
  label: { family: IBM Plex Sans, weights: [600, 700], use: "callout text, part labels, data" }
  caption: { family: Anton, size: "104px (90px over 18 characters)", line-height: 1.05, position: "bottom, 330px up" }
  callout: { family: IBM Plex Sans, weight: 600, size: 44px }
  label-small: { family: IBM Plex Sans, weight: 700, size: "26-30px", letter-spacing: 5 }
  fonts: self-hosted in remotion/public/fonts (the render browser has no internet)
format:
  short: { width: 1080, height: 1920, fps: 30 }
  long: { width: 1920, height: 1080, fps: 30 }   # not yet built
layout:
  title-band: "y 120-380 (hook title in the cold open only)"
  stage: "y 380-1420 (all key action)"
  captions: "y 1480-1600; nothing important behind them"
  side-margin: 54px minimum for any text
motion:
  ease: "cubic-bezier(0.22, 1, 0.36, 1) for moves; springs (damping 9-14, stiffness 200-300) for pops and landings"
  camera-drift: "2-4% scale or 0.5-1.5 px/frame per second; the camera is never fully still"
  punch-in: "spring, +6-15% scale on the beat"
  whip: "8-9 frames, motion blur 40-46px along the move"
  shake: "4-6 frames, 6-16px, decaying, only on an impact"
  picture-change: "every 2-3 s"
audio:
  delivery: "-14 LUFS integrated, -1.5 dBTP"
  voice: "-16 LUFS before the mix; gaps between lines 0.18 s, 0.3-0.55 s at act breaks"
  music: "about -17 dB under the voice while speaking, about -11 dB in gaps, 6-frame ramps"
  sfx: "SFX_GAIN 0.45 (lowered from 0.7 after ep02 v1); one signature sound per key moment"
---

# Whyre design system

Whyre (YouTube and TikTok: @whyrehq) makes faceless explainers of everyday tech. Every video makes one invisible mechanism visible. This file is the house style. The tokens above are the source of truth; `remotion/src/brand.tsx` and `remotion/src/Parts.tsx` implement them. The reference is episode 01, locked on 29 Nov 2026.

## 1. Look

- **Dark teal world, bone ink, one amber signal.** Everything is drawn in bone outlines on teal. Amber means signal, power or the answer: the wire, a lit coil, the key caption word, a callout, a stamp. If everything is amber, nothing is. Keep it to roughly one amber subject per frame.
- **Isometric diagrams, not illustration.** Hero objects are iso solids (the anatomy iso-kit, vendored in `remotion/src/iso/`) or flat diagram nodes. There are no characters, faces, hands, brand logos, real people or real-looking card numbers. Mask numbers (•••• 4821), and start illustrative digit strings with 9.
- **Background:** a radial teal glow over a slowly drifting dot grid (`Background`). It is the same in every shot.

## 2. Signature devices (use these before inventing new ones)

| Device | Meaning | Component |
|---|---|---|
| **Scan band** | Opens an object to show its insides. The shell sits outside the band and the x-ray layer (outlines plus internals) inside, with amber edges. It is also used to open and close scenes. | `ScanFigure band`, ledger band in ep01 `Block4` |
| **The wire** | The amber line that traces the hidden mechanism, drawn on with a dash offset. It can flow (dashes), be lit (solid amber) or pulse (a bright stretch). | `Wire` |
| **Packet** | A bone tile carrying information along a wire. Ghost = a copy (dashed outline); grey = dead or rejected. | `Packet` |
| **Numbered callout** | Amber dot, leader line, numbered disc and Plex label, typed in. Numbering runs through the whole episode (①, ②, …), like a patent drawing. | `Callout typed` |
| **Stamp** | The verdict: it lands big and faint, seats with a 3-frame shake. Amber for outcomes; never use alert red for decoration. | `Stamp` |
| **Timer / race clock** | Time pressure in hundredths. | `Timer` |
| **Iso slab node** | A system step (reader, processor, network, bank) as an iso block with a glyph on its top face. It lights amber when active. | ep01 `Block4` `Slab` (promote to `Parts` on reuse) |

Callout and label words are sentence case in Plex ("Reader coil"); stage labels are tracked capitals ("READER").

## 3. Captions

- Caption text is the **spoken line, 2-4 words at a time**, timed to the voice by `wordCaps` (each chunk appears on its first word). Uppercase Anton, bone, with **one amber key word or phrase** per chunk (`*word*`).
- Captions sit at the bottom, 330px up, with a dark glow. Keep stage content out of that zone at key moments.
- Captions must make sense with the sound off.

## 4. Motion and editing grammar

- **One idea per shot. Change the picture every 2-3s. The camera is never fully still** (slow drift, orbit or push).
- Cuts land 2 frames before the line they belong to (`cutAt`).
- **Tie beats to words, not to frame offsets.** Stamps, rejections, clock stops and departures key off `wordsOf(n)`. When a voiced shot runs longer than designed, stretch the beats to fill it; don't let it go static.
- Whips (8-9 frames, blurred) mark big moves between places; punch-ins mark a reveal or impact; shakes only on impacts.
- Every frame comes from the frame number. No CSS animation, no randomness except seeded noise.

## 5. Story shape (Shorts)

1. **Cold open (3-5s):** the first spoken *words* are the surprise (no date or setup first: ep02 lost most TikTok viewers at 0:01); frame 0 already mid-action, high contrast, with a sound on frame 0. The most surprising true fact as the first spoken line, with a hook title (Anton, top band) on frame 0. Then 3-4 hard-cut flashes of later beats, landing on the words. No logo sting or channel intro.
2. **Acts:** the mechanism in order, with each act opened by a whoosh and a new place.
3. **Payoff:** the last act returns to the hook ("Remember: ...") and the final shot calls back to the first image, then closes down to dark with a short hold.
4. **Length: 61-65 s** (decided 30 Nov 2026): TikTok's Creator Rewards only pay for videos over 1 minute, so every episode stays just over it; YouTube Shorts have no minimum.
5. The script is fact-checked line by line before any voice is generated. Plain English, about 3 words per second as voiced.

**Source tag (from ep03):** in the cold open, a small Plex label under the hook title naming the source of the hook's claim (e.g. "AlexNet · University of Toronto, 2012"), on frame 0. It answers "why trust this?" for a faceless channel.

## 6. Sound

- **Voice:** ElevenLabs, one voice across the channel (`episode.json` → `voice`), voice `B9Az3Pwxoz7W9XqHK8yD`. **From ep04: model `eleven_v4`, stability 0.7, style 0, no audio tags** (the user preferred untagged v4 over tagged v4 and over v3, 30 Nov 2026; v4 was released 28 Sep 2026). Pauses inside lines are capped at 0.17 s and the tempo is 1.0 (`voice.post`, applied by `build_vo.py`). Never write "..." in a line. History: ep01-02 `eleven_multilingual_v2` (speed 1.1, stability 0.5, style 0.15); ep03 `eleven_v3` with tags, tempo ×1.12.
- **Sound effects: less is more.** About 25-35 cues for 85s. Whooshes only at act changes and big whips. Each key moment gets one signature sound, used once; repeat a sound only for a deliberate callback, pitched differently. A series (like the three checks) steps up in pitch.
- **Source order:** the Lumina library first (`remotion/public/sfx/lib`, cue id `lib/<id>-0N`), then the generated house kit (`el/<name>`, `tools/gen_sfx.py`) for gaps. Library renders are mastered quieter (peaks about -8 to -16 dB), so give them higher cue volumes.
- **Music:** one instrumental bed per episode from ElevenLabs Music (minimal electronic, warm, about 100 BPM, no drops), ducked under speech.
- **Delivery loudness:** -14 LUFS, -1.5 dBTP (`tools/finalize.sh`).

## 7. Logo and channel art

Locked 29 Nov 2026; files in `brand/`. The wordmark is WH**Y**RE in Anton, bone on teal; the Y is an amber circuit trace (two pads, a junction node, a stem) whose stem runs on as the wire to a ring under the E. The avatar is the circuit Y alone. Tagline: "Complexity, simplified" (IBM Plex Sans 500). On light backgrounds use the deeper amber #E09400 and teal text. Never redraw it by hand; export from `brand/build.py`.

## 8. Thumbnails and titles

Rules live in `CHANNEL.md` (Packaging, Thumbnails), agreed with the parallel thumbnails conversation on 29 Nov 2026. In short: angle first; title + thumbnail carry an outcome or an open loop; one subject cut open by the scan band with **one** part circled in amber; 2-3 words of Anton that add tension rather than caption; small circuit-Y mark in a corner; **no numbered callouts** on thumbnails; check at ~160px wide. For Shorts the cold open is the packaging, so the title repeats the cold open's promise.


**Social covers (TikTok / Instagram):** 1080x1920, but keep the title and subject inside the centre 3:4 crop (y 240-1680, TikTok grid and cover picker) and the 4:5 crop (y 285-1635, Instagram grid). Build them as a `ep<NN>-cover` composition, not a video frame (ep03's frame-12 cover lost its title on TikTok, 30 Nov 2026).
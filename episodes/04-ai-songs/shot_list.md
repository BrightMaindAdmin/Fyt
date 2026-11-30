# Shot list: Ep04, "Tidal Is Deleting 27 Million Songs Nobody Played" (how AI songs get caught)

9:16, 1080x1920, 30 fps. Script v1 approved 30 Nov 2026; voice v1 (eleven_v3, tempo 1.0) approved 30 Nov 2026: voice 60.3 s, video 61.5 s.
Times from `remotion/src/ep04/vo.ts`. No people, no faces, no real app UIs or logos (DESIGN §1): Tidal is named in plain text; "the man" is a folder/desk node; bots are simple robot-head icons.
The spectrum must match the thumbnail (`thumbnails/ep04-thumb.png`): dark scan fill, grey noise floor, 4 evenly spaced amber spikes with dot tips, spacing ticks; bone waveform bars either side of the band.

## New kit (`remotion/src/ep04/kit.tsx`)
- `SongRow`: a generic track row (square art tile, "Untitled 4821", artist field, play count).
- `SongTile`: small square with a mini waveform (for walls of songs).
- `Bot`: robot-head icon (rounded square, two eye dots, antenna); `lit` when playing.
- `Waveform`: bone vertical bars; `Spectrum`: noise floor + evenly spaced spikes (`blur` 0..1 smears them).
- `Coin`: reuse ep01's coin if it fits, else a flat amber disc.

## Shots

| # | Time | Line | Visual | Caption key |
|---|---|---|---|---|
| 0 | 0.0–8.8 | [curious] On 9 December, Tidal starts deleting 27 million songs. [lowers voice] Almost nobody has ever played them. So who made them, and why? | **Frame 0:** a tall generic music library fills the stage, rows scrolling, each "0 plays"; hook title + source tag on top. "9 December": a calendar chip pins to the list. "Deleting": rows collapse one after another, faster and faster; counter to 27,000,000. "Almost nobody… played them": zoom onto one row's "0 PLAYS". "Who made them": its artist field blanks to "?"; "why?": a big amber "?" pops. | *deleting* / *27 million* / *nobody* / *who* |
| 1 | 8.8–13.5 | One sentence typed into an AI music app makes a finished song in under a minute. | A prompt box types "upbeat song about summer"; a progress bar fills against a stopwatch (0:00 → 0:41); a song tile pops out with a waveform. | *one sentence* / *under a minute* |
| 2 | 13.8–16.8 | So one man in America got hundreds of thousands of them. | The tile multiplies into a wall that zooms out; all streams into one folder node "ONE MAN · USA"; counter "100,000s". | *hundreds of thousands* |
| 3 | 17.2–19.8 | He had thousands of bot accounts play them on repeat. | A grid of robot-head bots lights up row by row, each with a looping play icon; counter "UP TO 10,000 BOTS". | *bot accounts* / *on repeat* |
| 4 | 20.1–24.6 | Every play paid a tiny royalty, spread so thin that nobody noticed. | Wires from bots fan out to hundreds of songs; tiny coins trickle back to the folder. "Spread so thin": each song's play bar stays tiny; a SUSPICION meter at the side stays in the green ("nobody noticed"). | *tiny royalty* / *nobody noticed* |
| 5 | 25.0–27.4 | [excited] By the time he was caught, he'd made millions. | Coins pile into a stack; counter to "$10,000,000"; on "caught" a CAUGHT stamp lands (amber). | *caught* / *millions* |
| 6 | 27.8–30.6 | So how do you catch a fake song that sounds real? | Two song cards side by side, HUMAN and AI, identical waveforms, playing in sync; a speaker icon between them; "?" | *fake song* / *sounds real* |
| 7 | 31.0–31.7 | You open it up. | The scan band rips open the AI card's waveform (signature move); the card fills the stage. | *open it up* |
| 8 | 32.1–36.6 | AI music tools build the sound in steps, stretching it bigger each time. | Inside: a ladder of 4 stages; a short coarse wave doubles in length at each step (blocky → smooth), each step stamping a faint grid behind it. | *in steps* / *bigger each time* |
| 9 | 37.0–43.0 | Every stretch leaves faint, evenly spaced spikes. No ear can hear them. A detector can. | The spectrum (thumbnail match): noise floor, then 4 evenly spaced amber spikes rise with dot tips, spacing ticks underneath; callout ① *The fingerprint*. "No ear": a speaker icon with the spikes muted (a crossed-out sound wave). "A detector can": a scan line sweeps, locks on each spike, readout "AI-MADE: DETECTED". | *evenly spaced spikes* / *a detector can* |
| 10 | 43.3–49.1 | [lowers voice] But edit a song and the spikes blur. So Tidal only deletes the ones it's sure are fully AI. | The spikes smear into the noise floor (tagged "EDITED", no method shown). Then a sorting gate: song tiles slide past; tiles with sharp spikes (FULLY AI) drop into DELETE; blurred ones (AI-ASSISTED / UNSURE) pass through. | *blur* / *fully AI* |
| 11 | 49.6–56.3 | Fake songs, fake listeners, real money. And the only thing fast enough to catch an AI is another AI. | Three tiles slam in on the words: a song tile (FAKE SONGS), a bot (FAKE LISTENERS), a coin stack (REAL MONEY, amber). Then the detector becomes the AI black box (ep02 callback), scanning a wall of thousands of song tiles at speed; flagged ones flash and vanish. | *real money* / *another AI* |
| 12 | 56.9–61.5 | Comment HUMAN if you'd still pick a person over a machine. | The thumbnail spectrum, big; "COMMENT" / "HUMAN" (amber) over it; close to dark. | COMMENT *HUMAN* |

## Blocks
- **Block 0:** shot 0 (cold open).
- **Block 1:** shots 1–5 (who and why: the fraud).
- **Block 2:** shots 6–9 (how to catch it: the fingerprint).
- **Block 3:** shots 10–12 (the arms race, payoff, comment ask).

## Fact-check
See `NOTES.md` (script v1 fact-check table). On-screen numbers: 27,000,000 (Tidal), "up to 10,000 bots" and "$10,000,000" in royalties (DOJ SDNY indictment: "more than $10 million"); no per-stream rate shown.

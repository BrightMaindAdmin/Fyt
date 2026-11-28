# Shot list: How a chip with no battery pays for your coffee

9:16, 1080x1920, 30 fps, ~67s at 3.5 words/s. Motion graphics in Remotion (Cutaway palette, Anton captions, IBM Plex labels). Rewritten 28 Nov 2026; replaces the character-era draft.

- **Kept from the old draft:** `Line`, `Start`, `Caption`. Times are estimates until the voiceover is word-timed.
- **Script facts are not checked yet.** Shots marked ⚑ depend on a claim in the fact-check list (bottom). Fix the script before recording, then adjust those visuals.
- **Rules:** new picture every 2–3s, camera never fully still, one idea per shot, 1–3 word captions. No characters, no brand logos, no real people, no real-looking card numbers.

## Visual vocabulary

| Element | What it is | Status |
|---|---|---|
| `Figure` | Iso card over terminal. Props: `lift`, `field`, `phase`, `coilGlow`, `chip`, `cardCoil` | Built (`TapFigure.tsx`) |
| `ScanFigure` | Figure with the scan band: x-ray insides clipped to a band, amber edges | Built |
| `Timer` | Radial 0.5s timer | Built (S2 in `Tap.tsx`), restyle only |
| `ChipMacro` | Close-up of the chip's contact pads | Built (S3 in `Tap.tsx`) |
| `Callout` | Numbered amber dot + Plex label + leader line | Built (in `Tap.tsx`), extract to a component |
| `Wire` | The amber line that traces the signal; drawn on with stroke-dashoffset | New |
| `Packet` | Small bone-coloured tile that rides along a `Wire`; can hold a glyph, digits or a code | New |
| `RouteMap` | Four iso blocks down the frame: Reader → Processor → Network → Bank, joined by `Wire` | New |
| `Ledger` | Two account columns with tick rows; also used for the three bank checks | New |
| `Stamp` | Amber stamp mark that lands with a 3-frame shake | New |

Camera = a slow transform on the whole scene (scale/translate, ~2–4% drift per second). Punch-in = 6-frame scale jump; whip = 8-frame blurred translate.

## Shots

| # | Start | Line | Visual | Motion | Camera | Builds on | Caption |
|---|---|---|---|---|---|---|---|
| **Act 1: the chip** | | | | | | | |
| 1 | 0.0s | A chip with no battery just woke up in your pocket. | Card alone on scan dark, shell only. Scan band sweeps down it. | Band reveals the chip; chip flashes amber once, then dims. | punch-in on the flash | `ScanFigure` (card only) | WOKE UP |
| 2 | 3.1s | It has half a second to prove it's really you. ⚑ | `Timer` fills frame, ring at 0.50s. Chip outline small in the corner. | Ring starts draining; digits tick in hundredths. | slow push-in | `Timer` | HALF A SECOND |
| 3 | 6.0s | Meet the chip. | `ChipMacro`: contact pads in iso. Callout ① CHIP. | Callout leader draws on, label types in. | drift left | `ChipMacro`, `Callout` | MEET THE CHIP |
| 4 | 6.9s | It lives inside your card, wrapped in a coil of wire. | Pull back to the card in x-ray. | `Wire` traces the coil from the chip around the card edge (`cardCoil` 0→1). Callout ② COIL. | slow orbit (small rotate + drift) | `ScanFigure`, `Callout` | COIL OF WIRE |
| 5 | 10.0s | On its own, it can't do a thing. | Same card, coil and chip go grey. Tiny voltmeter beside it reads 0. | Needle twitches, falls back to 0. | slow push-in | `ScanFigure`, meter (new, small) | CAN'T DO A THING |
| **Act 2: the tap** | | | | | | | |
| 6 | 12.3s | Then you tap. | Full `Figure`: terminal on the counter, card enters from above. | Card drops to hover height (`lift` 1→0) with ease-out and a small settle. | whip in from left | `Figure` | THEN YOU TAP |
| 7 | 13.2s | The reader throws out a radio field. | Terminal cutaway: reader coil turns amber. Callout ③ READER COIL. | Field rings pulse out from the coil (`field`, `phase`). | punch-in, then drift up | `Figure` | RADIO FIELD |
| 8 | 15.2s | That field hits the coil | Scan band parks across the card. | Rings reach the card; card coil lights amber turn by turn (`coilGlow`). | push-in | `ScanFigure` | HITS THE COIL |
| 9 | 16.7s | and makes just enough electricity to wake the chip. | Close on card inside the band; voltmeter from shot 5 returns. | `Wire` runs coil → chip; chip flashes amber (`chip` 0→1); needle swings up. | 5-frame shake on the flash | `ScanFigure`, meter | WAKE THE CHIP |
| 10 | 19.2s | No battery. Just magnetism. | Battery outline beside the card. | Strike line crosses the battery, it slides out; field lines settle round the coil. | drift up | icons (new, simple) | JUST MAGNETISM |
| **Act 3: the exchange** | | | | | | | |
| 11 | 20.4s | Now the race starts. | Flat side view: chip left, reader right, dashed `Wire` between. `Timer` restarts small, top right. | Dashes start flowing; timer begins. | slow orbit | `Wire`, `Timer` | THE RACE STARTS |
| 12 | 21.5s | The reader asks one question. | Same layout. | `Packet` with "?" leaves the reader along the wire. | push-in | `Packet`, `Wire` | ONE QUESTION |
| 13 | 22.9s | Who are you? | Close on the chip as the packet lands. | Chip pulses amber; packet dissolves into it. | punch-in | `Packet` | WHO ARE YOU? |
| 14 | 23.8s | The chip answers with your card number ⚑ | Reply packet builds on the chip: 16 cells. | Cells fill one by one, middle digits masked (•••• •••• •••• 4821). | slide right | `Packet` | CARD NUMBER |
| 15 | 25.8s | and a secret code it has never used before. ⚑ | Second row on the packet. | Hex code scrambles, then locks in amber. Tag: ONE-TIME. | drift up | `Packet` | SECRET CODE |
| 16 | 28.4s | The code comes from a key locked deep inside the chip. ⚑ | Back to `ChipMacro`; scan band passes over it. | Band reveals a key glyph in a locked block; key turns; `Wire` runs key → code. | push-in | `ChipMacro`, scan band, `Wire` | A KEY |
| 17 | 31.6s | Next tap, it makes a brand new one. | Stack of codes labelled TAP 1, TAP 2, TAP 3. | Each new tap pushes a different code in; old ones slide up, strike through, fade. | drift right | `Packet` | BRAND NEW ONE |
| 18 | 33.8s | Copy this message, and it's already useless. | Copied packet (outline only) fed back to the reader. | Reader rejects it: packet flashes, greys out, stamped USED. | push-in | `Packet`, `Stamp` | USELESS |
| 19 | 35.8s | The reader lets go. That was the fast part. ⚑ | Side view again; corner timer stops just under 0.5s. | Reply packet detaches from the reader and leaves frame bottom. | pull-out | `Timer`, `Packet` | THE FAST PART |
| **Act 4: the network** | | | | | | | |
| 20 | 38.4s | The message flies to the shop's payment processor, | `RouteMap` top to bottom: Reader, Processor, Network, Bank. | `Packet` rides the `Wire` Reader → Processor; Processor block lights. Callout ④. | whip down, then track the packet | `RouteMap` | PAYMENT PROCESSOR |
| 21 | 40.7s | then to the card network. ⚑ | Network block, shown as a hub with lines fanning out to several bank blocks. | Packet arrives at the hub; fan lines flicker. Callout ⑤. | orbit around the hub | `RouteMap` | CARD NETWORK |
| 22 | 42.1s | The network reads the number ⚑ | Close on the packet at the hub. | Magnifier lens slides over the first six digits; they turn amber. | push-in | `Packet` | READS THE NUMBER |
| 23 | 43.6s | and knows exactly which bank to call. | Hub with fan lines. | One line lights amber to the bank block marked YOUR BANK; others dim. | punch-in on the lit line | `RouteMap` | WHICH BANK |
| 24 | 45.6s | Your bank checks everything. | Bank block; scan band opens it. | Band reveals three empty check rows inside (a `Ledger`). Callout ⑥. | blurred whip in, then drift | `RouteMap`, scan band, `Ledger` | YOUR BANK |
| 25 | 46.7s | Real chip? | Check row 1: the code from shot 15 beside a key glyph. | Code and key slide together, match; tick lands. | punch-in | `Ledger` | REAL CHIP? |
| 26 | 47.6s | Enough money? | Check row 2: balance bar against an amount marker. | Bar clears the marker; tick lands. | tilt down | `Ledger` | ENOUGH MONEY? |
| 27 | 48.5s | Anything strange about this spend? | Check row 3: spending sparkline with a normal-range band. | New point drops inside the band; tick lands. | drift | `Ledger` | ANYTHING STRANGE? |
| 28 | 49.9s | Approved. | Packet over the ledger. | `Stamp` APPROVED slams onto it. | punch-in, 3-frame shake | `Stamp` | APPROVED |
| 29 | 50.8s | The answer races all the way back. | `RouteMap` full height. | Approved packet runs Bank → Network → Processor → Reader, wire lighting behind it. | track up with the packet | `RouteMap`, `Packet` | RACES BACK |
| 30 | 52.8s | The reader beeps. | `Figure`: terminal screen. | Screen shows a tick; one amber ring pulses on the beep frame. | punch-in | `Figure` | BEEP |
| 31 | 53.7s | You're already walking away. | `Figure`. | Card lifts and exits top of frame; field rings collapse; coils go dark. | drift right | `Figure` | WALKING AWAY |
| **Act 5: the twist** | | | | | | | |
| 32 | 54.9s | But here's the twist. No money moved. ⚑ | `Ledger`: YOUR BANK and SHOP'S BANK columns, coin stack between. | Coins stay put; a "moved: 0" counter blinks. | punch-in | `Ledger` | NO MONEY MOVED |
| 33 | 56.9s | Your bank only promised to pay. | Same ledger. | A sealed slip (document glyph with amber stamp) slides from your bank's column to the shop's. | push-in | `Ledger`, `Stamp` | ONLY PROMISED |
| 34 | 58.6s | The real cash moves later, in batches, usually within a day. ⚑ | Day/night timeline across the frame. | Many slips stack into one batch block; a clock hand sweeps to night; the batch moves and the coin stack finally crosses. | drift left, then push | `Ledger`, timeline (new) | IN BATCHES |
| 35 | 61.7s | So a tap isn't a payment. | Tap icon and coin icon side by side. | Equals sign between them breaks into a ≠. | slow orbit | icons | NOT A PAYMENT |
| 36 | 63.4s | It's a promise, sealed by a chip that lived for half a second. ⚑ | Back to shot 1: card alone, scan band over the chip. | Chip's amber fades out; `Wire` retracts into the chip; band closes. Hold on the dark card. | slow pull-out | `ScanFigure` | A PROMISE |

## Build blocks

Build one block, check frames, then the next. Routine parts go to `builder`; new geometry and layout stay on Opus (see CLAUDE.md).

1. **Shots 6–10** (tap, field, coil, wake, no battery): extend `Figure`. Mostly existing props; new: voltmeter, battery icon. Start here.
2. **Shots 1–5**: card-only `ScanFigure` variant, `Timer`, `ChipMacro`, `Callout` extracted.
3. **Shots 11–19**: new `Wire` and `Packet`. Hardest block for layout.
4. **Shots 20–31**: new `RouteMap`, `Ledger`, `Stamp`.
5. **Shots 32–36**: reuse `Ledger`/`Stamp`, plus timeline and icons.

Guardrail (BRIEF.md): if block 1 takes more than about two sessions, cut the pilot to about 20 shots. Candidates to cut or merge: 3 into 4, 10, 13 into 12, 17 into 18, 22 into 23, 35.

## Fact-check list (step 3, before recording)

Flag, don't assert. Each item names the shots that change if the claim is wrong.

- **"Half a second"** (2, 19, 36): is ~500 ms the card-to-reader limit, and does it cover only the tap or the whole approval?
- **What the chip sends** (14, 22): the real card number, or a token / device account number? Contactless cards and phone wallets may differ.
- **The one-time code** (15, 17, 18): the application cryptogram (ARQC), unique per transaction via a counter.
- **The key in the chip** (16, 25): a secret key shared with the issuing bank, never leaving the chip. Does the bank, not the network, verify it?
- **Card network's role** (21, 22): routes on the first digits (BIN/IIN). Does it also do any checks itself?
- **Authorisation vs settlement** (32–34): "no money moved", "in batches", "usually within a day". Check clearing/settlement timing and wording.

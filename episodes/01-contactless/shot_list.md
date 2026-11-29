# Shot list: How a chip with no battery pays for your coffee

9:16, 1080x1920, 30 fps. Voiced take runs 80.7s (ElevenLabs, 1.1x, pauses trimmed); the `Start` column below is the original estimate, real cut points live in `remotion/src/vo.ts`. Motion graphics in Remotion (Cutaway palette, Anton captions, IBM Plex labels). Rewritten 28 Nov 2026; replaces the character-era draft.

- **Kept from the old draft:** `Line`, `Start`, `Caption`. Times are estimates until the voiceover is word-timed.
- **Script fact-checked and final** (see bottom). ⚑ marks shots whose claims were checked; keep the visuals consistent with the verdicts.
- **Rules:** new picture every 2–3s, camera never fully still, one idea per shot. **Captions = the spoken line, 2–4 words at a time, timed to the voice, with one amber key word per chunk** (the `Caption` column is the key phrase to highlight, not the caption text; changed 28 Nov 2026 because keyword-only captions don't make sense with the sound off). No characters, no brand logos, no real people, no real-looking card numbers.

## Visual vocabulary

| Element | What it is | Status |
|---|---|---|
| `Figure` | Iso card over terminal. Props: `lift`, `field`, `phase`, `coilGlow`, `chip`, `cardCoil` | Built (`TapFigure.tsx`) |
| `ScanFigure` | Figure with the scan band: x-ray insides clipped to a band, amber edges | Built |
| `Timer` | Radial 0.5s timer | Built (S2 in `Tap.tsx`), restyle only |
| `ChipMacro` | Close-up of the chip's contact pads | Built (S3 in `Tap.tsx`) |
| `Callout` | Numbered amber dot + Plex label + leader line | Built (`Parts.tsx`) |
| `Wire` | The amber line that traces the signal; drawn on with stroke-dashoffset | Built (`Parts.tsx`) |
| `Packet` | Small bone-coloured tile that rides along a `Wire`; can hold a glyph, digits or a code | Built (`Parts.tsx`) |
| `RouteMap` | Four iso blocks down the frame: Reader → Processor → Network → Bank, joined by `Wire` | Built (`Block4.tsx`) |
| `Meter` | Small voltmeter dial, needle 0..1 | Built (`Parts.tsx`) |
| `Battery` | Battery outline with amber strike | Built (`Parts.tsx`) |
| `Ledger` | Two account columns with tick rows; also used for the three bank checks | Built (`Block4.tsx` checks, `Block5.tsx` books) |
| `Stamp` | Amber stamp mark that lands with a 3-frame shake | Built (`Parts.tsx`) |

Camera = a slow transform on the whole scene (scale/translate, ~2–4% drift per second). Punch-in = 6-frame scale jump; whip = 8-frame blurred translate.

## Shots

| # | Start | Line | Visual | Motion | Camera | Builds on | Caption |
|---|---|---|---|---|---|---|---|
| **Cold open** | | | | | | | |
| 0 | 0.0s | When you tap your card, no money moves. Here's what actually happens. ⚑ | Hook title NO MONEY MOVES WHEN YOU TAP from frame 0. Rapid flashes of later beats: tap, chip flash, APPROVED stamp, £0.00. | ~0.6s per flash, hard cuts on the beat. | punch-ins | `Figure`, `Stamp`, books | NO MONEY MOVES |
| **Act 1: the chip** | | | | | | | |
| 1 | 0.0s | A chip with no battery just woke up in your hand. | Card alone on scan dark, shell only. Scan band sweeps down it. | Band reveals the chip; chip flashes amber once, then dims. | punch-in on the flash | `ScanFigure` (card only) | WOKE UP |
| 2 | 3.1s | It has half a second to prove it's the real card. | `Timer` fills frame, ring at 0.50s. Chip outline small in the corner. | Ring starts draining; digits tick in hundredths. | slow push-in | `Timer` | HALF A SECOND |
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
| 15 | 25.8s | and a one-time code it has never used before. | Second row on the packet. | Hex code scrambles, then locks in amber. Tag: ONE-TIME. | drift up | `Packet` | ONE-TIME CODE |
| 16 | 28.4s | The code comes from a key locked deep inside the chip. ⚑ | Back to `ChipMacro`; scan band passes over it. | Band reveals a key glyph in a locked block; key turns; `Wire` runs key → code. | push-in | `ChipMacro`, scan band, `Wire` | A KEY |
| 17 | 31.6s | Next tap, it makes a brand new one. | Stack of codes labelled TAP 1, TAP 2, TAP 3. | Each new tap pushes a different code in; old ones slide up, strike through, fade. | drift right | `Packet` | BRAND NEW ONE |
| 18 | 33.8s | So even if a thief copies it, it's already useless. | Copied packet (outline only) fed back to the reader. | Reader rejects it: packet flashes, greys out, stamped USED. | push-in | `Packet`, `Stamp` | USELESS |
| 19 | 35.8s | All of that took under half a second. Now the message goes on a trip. ⚑ | Side view again; corner timer stops just under 0.5s. | Reply packet detaches from the reader and leaves frame bottom. | pull-out | `Timer`, `Packet` | THE FAST PART |
| **Act 4: the network** | | | | | | | |
| 20 | 38.4s | It flies to the shop's payment processor, | `RouteMap` top to bottom: Reader, Processor, Network, Bank. | `Packet` rides the `Wire` Reader → Processor; Processor block lights. Callout ④. | whip down, then track the packet | `RouteMap` | PAYMENT PROCESSOR |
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
| 32 | 54.9s | Remember: no money moved. ⚑ | `Ledger`: YOUR BANK and SHOP'S BANK columns, coin stack between. | Coins stay put; a "moved: 0" counter blinks. | punch-in | `Ledger` | NO MONEY MOVED |
| 33 | 56.9s | Your bank only promised to pay. | Same ledger. | A sealed slip (document glyph with amber stamp) slides from your bank's column to the shop's. | push-in | `Ledger`, `Stamp` | ONLY PROMISED |
| 34 | 58.6s | The real cash moves later, in batches, over the next day or two. | Day/night timeline across the frame. | Many slips stack into one batch block; a clock hand sweeps to night; the batch moves and the coin stack finally crosses. | drift left, then push | `Ledger`, timeline (new) | IN BATCHES |
| 35 | 61.7s | So a tap isn't a payment. | Tap icon and coin icon side by side. | Equals sign between them breaks into a ≠. | slow orbit | icons | NOT A PAYMENT |
| 36 | 63.4s | It's a promise, sealed by a chip that lived for half a second. ⚑ | Back to shot 1: card alone, scan band over the chip. | Chip's amber fades out; `Wire` retracts into the chip; band closes. Hold on the dark card. | slow pull-out | `ScanFigure` | A PROMISE |

## Build blocks

> Since 29 Nov 2026 the code is in `remotion/src/ep01/` and compositions are `ep01-b0` … `ep01-b5` and `ep01` (old ids and `npm run render:*` scripts below are historical).

Build one block, check frames, then the next. Routine parts go to `builder`; new geometry and layout stay on Opus (see CLAUDE.md).

1. **Shots 6–10** (tap, field, coil, wake, no battery): **DONE 28 Nov 2026.** `src/Block1.tsx` (composition `Block1`, 243 frames). New: `pulse`, `loops`, `breathe` props on `Figure`; `Meter`, `Battery` in `src/Parts.tsx`. Output `stills/block1_shots6-10.mp4`, frames `stills/block1_frames.png`.
2. **Shots 1–5**: **DONE 28 Nov 2026.** `src/Block2.tsx` (composition `Block2`, 369 frames, `npm run render:block2`). New: `only="card"`, `coilRev`, `coilAmber`, `ink` props on `Figure`; `r` (roll) on `Cam`; `typed` on `Callout`; `Timer`, `ChipIcon` in `Parts.tsx`; iso `ChipMacro` in `src/ChipMacro.tsx` (pads only so far; shot 16 needs an x-ray layer with the key block). Output `stills/block2_shots1-5.mp4`, frames `stills/block2_frames.png`.
3. **Shots 11–19**: **DONE 28 Nov 2026.** `src/Block3.tsx` (composition `Block3`, 540 frames, `npm run render:block3`). Layout change from the table: the exchange is a vertical stage (card top, reader below, S-curve wire), not chip-left/reader-right, so it matches the figure and uses the 9:16 height. New in `Parts.tsx`: `Wire` (draw-on, flowing dashes, lit, pulse), `Packet` (bone tile, ghost, grey), `Stamp`, path helpers (`bezPts`, `pointAt`, `subPath`); `ChipXray` in `ChipMacro.tsx` (die, bond wires, key that flips on its shaft). A race clock in the corner drains 0.50 → 0.04 across the block and stops in shot 19; shot 19 ends with the packet leaving down a lit wire, ready for block 4's whip down. Output `stills/block3_shots11-19.mp4`, frames `stills/block3_frames.png`.
4. **Shots 20–31**: **DONE 28 Nov 2026.** `src/Block4.tsx` (composition `Block4`, 495 frames, `npm run render:block4`). `RouteMap` is iso slabs (Reader, Processor, Card network hub, fan of four banks with YOUR BANK) joined by `Wire`s; one map state drives packet, lit nodes and lit trails, and the shots are cameras over it. Shot 22 reveals the first six digits as BANK ID under a lens (digits start with 9 to avoid implying a real network). `Ledger` = vault panel opened by the scan band onto three check rows: chip code vs the bank's own copy made with the key, balance bar vs £3.40, spending sparkline in a normal band. Shot 30 beep = amber tick badge plus one iso ring on the terminal. `Cells`/`Label` now exported from `Block3.tsx`. Output `stills/block4_shots20-31.mp4`, frames `stills/block4_frames.jpg`.
5. **Shots 32–36**: **DONE 28 Nov 2026.** `src/Block5.tsx` (composition `Block5`, 375 frames incl. ~0.8s end hold and fade, `npm run render:block5`). One "books" scene for 32–34: YOUR BANK / SHOP'S BANK columns, coin stack, MONEY MOVED £0.00 counter; the sealed PROMISE slip crosses and the ledgers read ON HOLD / PROMISED; in 34 other customers' slips pile up and merge into a BATCH, a DAY 1 / NIGHT / DAY 2 timeline runs (frame dims at night), the batch goes back to your bank and two coins finally cross, entries flip to PAID. 35 = card icon vs £ coin, the = breaks into ≠. 36 = shot 1's card: coil retracts into the chip, band narrows to the chip, chip fades, band closes, hold, fade. Output `stills/block5_shots32-36.mp4`, frames `stills/block5_frames.jpg`.

**Assembled:** `src/Pilot.tsx` (composition `Pilot`, 2022 frames = 67.4s, `npm run render:pilot`) joins blocks in script order 2, 1, 3, 4, 5. Block 1's callout is now `typed`. Output `stills/pilot_v1_67s.mp4`. Captions and cuts are still on estimated times until the voiceover is word-timed.

Guardrail (BRIEF.md): if block 1 takes more than about two sessions, cut the pilot to about 20 shots. Candidates to cut or merge: 3 into 4, 10, 13 into 12, 17 into 18, 22 into 23, 35.

## Fact-check (step 3, done 28 Nov 2026)

Verdicts from web research (sources below). The three proposed line edits are applied to the `Line` column (28 Nov 2026). Script is final for recording. Shot 1 changed 28 Nov 2026 (session 7): "in your pocket" → "in your hand" (the chip only wakes at the reader, in your hand).

| Claim | Shots | Verdict | Proposed line |
|---|---|---|---|
| "Half a second" | 2, 19, 36 | **OK for the card-to-reader exchange.** Visa: the reader gets the card details in under half a second; patents aim for <0.5s card-reader interaction. The bank approval comes after, so it doesn't fit inside the 0.5s. The script already splits these ("That was the fast part"). | Keep. |
| "prove it's really you" | 2 | **Wrong.** Under the contactless limit there is no PIN; the chip proves the *card* is genuine, not the person. | "It has half a second to prove it's the real card." |
| "your card number" | 14, 22 | **OK for a physical card** (sends the real number, the FPAN). Phone wallets send a token (DPAN) instead. The script is about a card, so it holds. | Keep. Mention tokens in long-form only. |
| "a secret code it has never used before" | 15, 17, 18 | **OK in substance.** The application cryptogram (ARQC) includes a transaction counter, so each one is unique. "Secret" is loose: the code isn't secret, the key that makes it is. | "and a one-time code it has never used before." |
| "key locked deep inside the chip" | 16, 25 | **OK.** Card-specific key derived from the bank's master key; the bank (or its processor) recomputes the cryptogram to check it. Network doesn't hold the key. | Keep. |
| "Copy this message, and it's already useless" | 18 | **OK as a simplification.** Replays fail because the counter and cryptogram are single-use. Research attacks exist (pre-play), out of scope. | Keep. |
| Network "reads the number and knows which bank to call" | 21–23 | **OK.** Routes on the card number's range (BIN). Omits that networks also risk-score each transaction and can approve on the bank's behalf if it's down. Fine to omit in a short. | Keep. |
| "No money moved" / "only promised to pay" | 32, 33 | **OK.** Authorisation approves and holds funds; nothing moves until clearing and settlement. | Keep. |
| "usually within a day" | 34 | **Wrong.** Merchants batch at end of day; settlement typically takes 1–3 business days. | "The real cash moves later, in batches, over the next day or two." |

Not researched (well-established physics): "radio field" and "just magnetism" (shots 7, 10). NFC at 13.56 MHz powers the card by inductive coupling, so both are fair plain-English descriptions.

Sources:
- [Visa contactless opinion paper](https://bd.visa.com/dam/VCOM/regional/ap/documents/vca-contactless-opinion-paper-ap.pdf); [US patent 8770476, contactless interaction time](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8770476)
- [Checkout.com: device account number](https://checkout.com/blog/what-is-a-device-account-number); [Stripe: card numbers with Apple Pay/Google Pay](https://support.stripe.com/questions/how-do-card-numbers-work-with-apple-pay-and-google-pay-and-what-is-dynamic-last4)
- [IBM: EMV ARQC/ARPC service](https://www.ibm.com/docs/en/SSLTBW_2.3.0/com.ibm.zos.v2r3.csfb400/EMVTrans.htm); [AWS: verify auth request cryptogram](https://docs.aws.amazon.com/payment-cryptography/latest/userguide/data-operations.verifyauthrequestcryptogram.html); [Chip and Skim (ATC, pre-play)](https://arxiv.org/pdf/1209.2531)
- [Visa: routing tables](https://usa.visa.com/content/dam/VCOM/global/support-legal/documents/guidelines-for-proper-use-of-visa-tables-for-routing-and-processing.pdf); [Visa: Smarter STIP](https://www.visa.co.cr/dam/VCOM/regional/na/us/about-visa/research/documents/smarter-stip.pdf); [Visa Protect](https://www.visa.com/en-us/solutions/secure-card-payments.html)
- [Stripe: clearing vs settlement](https://stripe.com/gb/resources/more/clearing-vs-settlement-in-payments); [Checkout.com: clearing vs settlement](https://www.checkout.com/blog/clearing-vs-settlement)

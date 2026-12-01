# Shot list: What if AI broke encryption? (ep07)

9:16, 1080x1920, 30 fps. Real cut points come from `remotion/src/ep07/vo.ts` once voiced.
**Script v4 (1 Dec 2026): anti-ai-writing spoken pass (varied rhythm, concrete consequences), line 2 by the user. v3 was approved to produce (user: "produce episode 7 with what you think will make a difference… we really need to improve that first second retention").**
Changes from v2, all aimed at the first second (TikTok: every video so far lost ~70% of viewers at 0:01; ep05, the best, had the brightest frame 0 and a concrete first claim):
- **Start at the end:** the first words are the concrete payoff ("Every message you've ever sent, opened in a second"); the video then shows how we'd get there. That open loop replaces the "No.N = 🤯" badge (dropped: too repeatable).
- **Frame 0:** bright warm daylight (not the house dark teal), motion in the first 0.3 s (sealed envelopes bursting open at the camera), a hit on frame 0, and ≤5 words of title ("WHAT IF AI BROKE ENCRYPTION?").
- **Length ~62 s** (was ~77 s): just over a minute, so it stays eligible for TikTok's over-a-minute payouts later.
- Five consequences (count set by the topic). Hook research: `research/hooks/ep07-encryption.md`.

## Script

| # | Line | Look | Visual intent | ⚑ |
|---|---|---|---|---|
| **Cold open** | | | | |
| 0 | Someone just got access to every message you've ever sent. That's what would happen if AI breaks encryption. | 2D→3D | frame 0: a bright phone chat screen (generic, unbranded) fills the frame; "Seen ✓✓" pops under each message with a ping; the chat's padlock snaps open and the messages fly at the camera; screen text "DID AI JUST BREAK ENCRYPTION?" alone for the first ~2 s (captions start at "That's what would happen"); then pull back into the town of locks | 7, 1, 10 |
| 1 | Say an AI cracks the maths that keeps your messages private. | 2D | a key made of maths symbols bends into a skeleton key | 1 |
| **1. The padlock** | | | | |
| 2 | One. That little padlock in your browser means nothing. A fake bank can convince you it's real. | 2D | two identical bank pages, both with padlocks; the fake one gets the tick | 2 |
| **2. Updates** | | | | |
| 3 | Two. Your phone installs a hacker's update. Phones trust any update with the right signature, and now anyone can forge one. It happened to Asus computers in 2019. | 3D | a sealed parcel with a wax-seal signature lands on every doorstep in the city; lids pop, a red virus blob inside; tag "IT HAPPENED: ASUS, 2019" | 3 |
| **3. Money** | | | | |
| 4 | Three. Your bank card stops working. The till checks it with the same maths, so it's cash only. And anyone could empty any Bitcoin wallet. | 3D | high-street tills flip to "CASH ONLY"; a vault of wallets swings open, coins pour out | 4, 5 |
| **4. Paper** | | | | |
| 5 | Four. Real secrets go back to paper, with keys carried by hand. That's how the Cold War hotline to Moscow worked. | 3D | a courier with a case cuffed to the wrist walks the empty street; tag "WASHINGTON–MOSCOW HOTLINE, 1963" | 6 |
| **5. The past** | | | | |
| 6 | Five. This is the one nobody can fix. | 3D | the camera follows the courier into a vast warehouse | |
| 7 | Attackers are already saving locked messages, waiting for a key. A new lock can't protect something stolen years ago. | 3D | endless shelves of sealed envelopes, labelled by year (2019, 2020…) | 7 |
| 8 | So every message you've ever sent opens. All of them, at once. | 3D | the whole warehouse bursts open (the frame-0 image, now explained) | 7 |
| **Payoff** | | | | |
| 9 | That's why Britain's cyber agency wants every lock swapped by 2035. And an AI has already found a crack in the new ones. Far too slow to use. For now. | 3D | the city's padlocks swapped for new ones; one has a hairline crack that glints; hard cut back to frame 0 (loop) | 8, 9 |

## Script checks
- **First second:** concrete, personal claim as the first four words; bright moving frame 0; 5-word title; sound on frame 0.
- **Open loop:** "how could my OLD messages open?" is answered only in shots 7-8.
- **Finish:** therefore-chain: maths broken → signatures forgeable → padlock lies, updates poison, money stops → therefore paper keys → *but* paper can't protect what was already recorded → everything opens. Payoff: new locks, already cracked (ep05 callback).
- **Safeguards:** causal chain ✓; count 5 (ep06 was 6); first frame unlike ep05/ep06 (bright, no badge); new visual world (sunny city, parcels, tills, courier, warehouse).

## Fact-check (1 Dec 2026)

Verdicts: ✓ True · **Dramatised** (pushed to the extreme on purpose; real science noted) · Wrong (none).

| # | Claim | Shots | Verdict | Source |
|---|---|---|---|---|
| 1 | Today's encryption (RSA, elliptic curves) rests on maths problems that aren't proven hard; a shortcut would break the locks | 0-1 | ✓ mechanism · **Dramatised**: the premise (no AI has done this for RSA/ECC) | Schneier 2010; NCSC |
| 2 | The browser padlock means a certificate signature checked out; forgeable signatures let a fake site pass | 2 | ✓ (TLS / web PKI) | |
| 3 | Updates are trusted because of a signature; ASUS 2019 (ShadowHammer): malware signed with ASUS's own valid certificates, pushed via its update tool | 3 | ✓ · spoken line carries no number: Kaspersky's "over a million" was an estimate (57,000 confirmed in its telemetry) | [Kaspersky](https://www.kaspersky.com/about/press-releases/2019_operation-shadowhammer-new-supply-chain-attack), [MITRE T1553.002](https://attack.mitre.org/techniques/T1553/002/) |
| 4 | Card terminals check a signature from the chip (EMV offline data authentication) | 4 | ✓ · "Banks switch cards off" **Dramatised** | EMV ODA ([Kent TR1386](https://www.cs.kent.ac.uk/people/staff/ba284/Papers/TR1386.pdf)) |
| 5 | Bitcoin wallets use elliptic-curve keys; break the maths and keys can be derived | 4 | ✓ mechanism · "Crypto empties" **Dramatised** | secp256k1 / ECDSA |
| 6 | One-time key tapes for the 1963 Washington–Moscow hotline were delivered through each embassy | 5 | ✓ (1963 agreement annex; one-time tape) | [Yale Avalon: 1963 agreement](https://avalon.law.yale.edu/20th_century/sov003.asp), [Crypto Museum](https://cryptomuseum.com/crypto/hotline/index.htm) |
| 7 | "Harvest now, decrypt later": attackers store encrypted data to read later | 0, 7-8 | ✓ widely reported threat · "every message you've ever sent, in a second" **Dramatised** | [Infosecurity Magazine](https://www.infosecurity-magazine.com/news/ncsc-post-quantum-cryptography/), [CMS](https://cms.law/en/aut/legal-updates/preparing-for-post-quantum-encryption-what-organisations-should-do-now) |
| 8 | The world is changing its locks (UK NCSC: migrate to post-quantum encryption by 2035) | 9 | ✓ | [NCSC](https://ncsc.gov.uk/guidance/pqc-migration-timelines) |
| 10 | Screen text "Did AI just break encryption?" (user, 1 Dec) | 0 | ✓ as a question: answered in shot 9 (an AI found a crack in the new standard, far too slow to use). Keep the question mark; never state it as fact | ep05 / CIRG |
| 9 | An AI found a crack in the maths behind the new standard (ML-KEM); far too slow to use | 9 | ✓ ep05 fact-check (Anthropic research; CIRG assessment, 30 Nov 2026) | [CIRG](https://cirg.org/statements/1/) |

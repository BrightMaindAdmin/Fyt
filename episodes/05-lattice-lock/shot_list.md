# Shot list: Ep05, "AI found a crack in the lock that protects your messages"

9:16, 30 fps, bright 2D Whyre (provisional style, 1 Dec). Script v2 approved and fact-checked 1 Dec 2026 (frozen for voicing), 217 words ≈ 75 s. News peg: Anthropic's lattice papers (30 Nov 2026). Evergreen mechanism: how post-quantum (lattice) encryption hides your key.
Hook type: belief reversal (headlines say "AI cracked unbreakable encryption") + astonishing number (more steps than atoms in the universe). Plant: "the lock your phone uses" (line 1) → paid off as "against the lock your phone uses" (line 9).

| # | Line | Beat | ⚑ Fact-check (verdict, source) |
|---|---|---|---|
| 0 | AI has just found a crack in the lock that protects your messages. Using it would take more steps than there are atoms in the universe. | hook | "crack" = a theoretical quantum algorithm against the maths behind ML-KEM/ML-DSA (Anthropic, 30 Nov 2026). "More steps than atoms": reviewers say even 2^1000 quantum operations falls far short against the smallest parameter sets; atoms ≈ 10^80. OK if the cost is > 2^1000 for ML-KEM-768 too (smallest set is 512, so larger sets cost more) ⚑ confirm wording in the CIRG statement |
| 1 | Here's the lock. When your phone talks to your bank, the two agree a secret key. | setup | key exchange in TLS: OK |
| 2 | For years, that key hid inside maths that ordinary computers can't undo. | context | RSA / elliptic-curve key exchange: OK |
| 3 | But a big enough quantum computer could. So the internet is switching to a new lock. | problem → fix | Shor's algorithm breaks RSA/ECC; NIST standardised ML-KEM (FIPS 203, Aug 2024): OK |
| 4 | It hides your key near a point on a grid. In two dimensions, finding that point is easy. | mechanism | simplification of module-LWE / closest-vector problem ⚑ wording: "near a point on a grid" is a fair plain-English picture |
| 5 | But this grid has seven hundred and sixty-eight dimensions. Every way you turn, there are hundreds more. | the twist | ML-KEM-768: module rank 3 × degree 256 = lattice dimension 768 ⚑ confirm; browsers use X25519MLKEM768 |
| 6 | Even quantum computers get lost in there. That's why your browser already uses it. | payoff 1 | no known efficient quantum attack before this; Chrome and Firefox default hybrid ML-KEM; >60% of human TLS traffic to Cloudflare (Cloudflare, Feb 2026) ⚑ |
| 7 | On the thirtieth of November, a research version of Claude found a quantum shortcut through grids like this. | news | four papers, lead 283 pp "Galactic quasi-polynomial quantum algorithms for integral and module lattices"; unreleased Claude model(s) ⚑ title + model wording; "this week" true if posted by 6 Dec |
| 8 | Outside cryptographers checked it. The shortcut is real. But they call it galactic. | turn | CIRG review; "galactic" is the paper's own word ⚑ who used it |
| 9 | Against the lock your phone uses, it needs more than two to the power of a thousand steps. That's a number three hundred digits long. | the number | 2^1000 ≈ 1.07 × 10^301 = 302 digits ⚑ say "about three hundred digits" |
| 10 | All the atoms in the universe make a number about eighty digits long. | comparison | ~10^80 atoms in the observable universe: OK ("observable") |
| 11 | So your messages are safe. But for the first time, an AI found new maths in the lock itself. | reframe | "safe from this" fair; "for the first time" ⚑ risky: earlier AI maths results exist; change to "an AI found new maths in the lock itself" without "first time" unless sourced |
| 12 | A crack nobody can use. Found by a machine. | last line → loops to line 0 | — |

Visual sketch (superseded by the shot list below): bright kitchen phone ↔ bank building, the key as an amber token; padlock opens to reveal a 2D dot grid with the key near one dot; the grid explodes into depth (stacked translucent grids, a "768" counter); a tiny quantum chip wanders and gets lost; the Claude paper stack lands (283 pages); a crack draws across the lock; "2^1000" number unrolls into a 300-digit ribbon that dwarfs an 80-digit "atoms" ribbon.

## Fact-check (script v2, 1 Dec 2026)
Primary sources unreachable from the container (cirg.org blocked by the proxy; Anthropic's 30 Nov post not found at guessable URLs). Verdicts rest on multiple consistent secondary reports quoting the primary texts. Recheck against cirg.org/statements/1 and Anthropic's papers if the user can open them.

| Claim | Lines | Verdict | Edit | Source |
|---|---|---|---|---|
| Anthropic released four lattice-cryptography papers (30 Nov 2026), incl. a quantum quasi-polynomial algorithm against module-lattice problems behind ML-KEM / ML-DSA | 0, 7 | OK | — | NPR 30 Nov; Technology.org 1 Dec; CIRG statement via Crypto Briefing, PANews |
| Found by "an internal research Claude model" (README wording); not a public model | 7 | OK after edit | "an unreleased Claude model" → "a research version of Claude" | Explainx / Cyber Kendra quoting the repo README |
| Outside cryptographers (CIRG) reviewed and confirmed the maths | 8 | OK | — | CIRG "Initial Assessment…" 30 Nov (via Crypto Briefing, PANews) |
| "Galactic" | 8 | OK after edit | "they call it" → "even its authors call it" (it's in the lead paper's title: "Galactic quasi-polynomial quantum algorithms for integral and module lattices") | AI Weekly; i10x; CIRG coverage |
| "even (say) 2^1000 quantum operations would be far below its cost for the smallest parameter sets (ML-KEM-512 and ML-DSA-44), even under assumptions favorable to the attacker" | 0, 9 | OK, scoped | line 9 now "Even against the smallest version of this lock" (the 768 set is larger, so the hook's claim still holds) | CIRG quote via officechai, zerohour, mlq.ai |
| 2^1000 ≈ 1.07 × 10^301 → 302 digits | 9 | OK | "about three hundred digits" | arithmetic |
| ~10^80 atoms in the observable universe (81 digits) | 0, 10 | OK | "about eighty digits" | standard estimate |
| No classical improvement; no threat to current standards; keep migrating | 11 | OK | — | CIRG via Crypto Briefing, CoinInsider |
| "For the first time, an AI found new maths…" | 11 | **Wrong** (AI maths results predate this, e.g. the Riemann proof, 20 Nov 2026) | removed: "But an AI just found new maths inside the lock itself." | Wikipedia list of AI maths discoveries |
| Old key exchange (RSA / elliptic curves) breakable by a large quantum computer (Shor) | 2–3 | OK | — | standard |
| ML-KEM standardised by NIST (FIPS 203, Aug 2024) | 3 | OK | — | NIST PQC standardisation |
| ML-KEM-768 lattice dimension 768 (module rank 3 × degree 256) | 5 | OK | — | FIPS 203 parameters; module structure noted in CIRG coverage ("fixes n=256, scales by rank k") |
| Browsers already use it: Chrome default X25519MLKEM768 since Chrome 131 (Nov 2024); Firefox default hybrid; >60% of human TLS traffic to Cloudflare uses hybrid ML-KEM (Feb 2026) | 6 | OK | — | BleepingComputer / Google Security Blog; Cloudflare blog |
| "Even quantum computers get lost": no efficient quantum attack known on these lattices before this | 6 | OK as plain-English framing | — | NIST rationale |

- 1 Dec (user): recency shown without slowing the hook: on-screen source tag from frame 0 "Anthropic research · 30 Nov 2026"; line 7 says the date instead of "This week" (stays true for search viewers). Line 7 re-voiced (lines/L07).
- 1 Dec: line 0 re-voiced as "AI has just found…" (the user heard "A.. I just"; measured a 0.26 s gap inside "AI"; five wordings tested, this one had no dip).

## Shots (bright 2D, built 1 Dec 2026; times from vo.ts)
| # | Time | Visual | Motion | Caption key |
|---|---|---|---|---|
| 0 | 0.0–7.4 | **Frame 0, mid-action:** kitchen wall, phone centre, a big padlock on its screen, an amber crack already spreading across it (crack sound on frame 0). Title band "AI FOUND A CRACK / IN THE LOCK" + source tag "Anthropic research · 30 Nov 2026". "steps… atoms": cold-open flash of line 9-10: a wall of digits floods in ("STEPS: 300 DIGITS") beside a small "ATOMS: 80 DIGITS" block. | crack draws on; digits scroll | *crack* · *atoms* |
| 1 | 7.8–12.1 | Phone (left) and a bank (right) on a table line, a wire between; an amber key token travels both ways; both end up holding a key. | key rides the wire | *secret key* |
| 2 | 12.5–16.9 | The key drops into an old padlock stamped with huge numbers; a laptop bumps it and bounces off. | drop, bounce | *maths* |
| 3 | 17.3–21.8 | A quantum chip (gold chandelier) lowers; the old lock shatters. "New lock": a padlock with a grid face slides in. | descend, shatter, slide | *quantum computer* · *new lock* |
| 4 | 22.2–27.1 | Push into the lock face: a 2D dot grid; the key glows near (not on) one dot; a magnifier ring snaps to the nearest dot, tick. | push-in, snap | *near a point* · *easy* |
| 5 | 27.4–33.1 | The grid multiplies into fanned layers; counter DIMENSIONS 2 → 768; arrows burst in every direction. | fan out, count | *768 dimensions* |
| 6 | 33.4–37.8 | The quantum chip wanders a looping path, question marks pop. Browser window with padlock + "ML-KEM" chip, tag "default in Chrome since Nov 2024". | wander; window pops | *lost* · *browser* |
| 7 | 38.1–44.4 | Date chip "30 NOV 2026"; a paper stack slams down "283 PAGES · research version of Claude"; an amber shortcut cuts straight through the layered grid. | slam, draw | *30 November* · *shortcut* |
| 8 | 44.8–50.4 | Three reviewer badges tick CHECKED; stamp GALACTIC. | ticks, stamp | *checked* · *galactic* |
| 9 | 50.8–59.3 | Small lock "smallest version"; big "2^1000"; the digit ribbon unspools to fill the stage (302 digits) with a counter "DIGITS: 302". | unspool | *2^1000* · *300 digits* |
| 10 | 59.7–63.2 | An "ATOMS IN THE UNIVERSE" block of 81 digits slides in: a tiny strip next to the wall. | slide, compare | *80 digits* |
| 11 | 63.6–68.4 | Back to the phone: the padlock closes, messages flow in; then a hairline amber crack glows inside the lock face. | close, glow | *safe* · *new maths* |
| 12 | 68.8–71.7 | Camera on the hairline crack; tiny tag "found by Claude"; the last frame matches frame 0 (loop). | slow push | *nobody can use* |

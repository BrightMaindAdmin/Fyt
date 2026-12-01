# Shot list: Ep05, "AI found a crack in the lock that protects your messages"

9:16, 30 fps, bright 2D Whyre (provisional style, 1 Dec). Script v1 drafted 1 Dec 2026, 211 words ≈ 75 s. News peg: Anthropic's lattice papers (30 Nov 2026). Evergreen mechanism: how post-quantum (lattice) encryption hides your key.
Hook type: belief reversal (headlines say "AI cracked unbreakable encryption") + astonishing number (more steps than atoms in the universe). Plant: "the lock your phone uses" (line 1) → paid off as "against the lock your phone uses" (line 9).

| # | Line | Beat | ⚑ Fact-check (verdict, source) |
|---|---|---|---|
| 0 | AI just found a crack in the lock that protects your messages. Using it would take more steps than there are atoms in the universe. | hook | "crack" = a theoretical quantum algorithm against the maths behind ML-KEM/ML-DSA (Anthropic, 30 Nov 2026). "More steps than atoms": reviewers say even 2^1000 quantum operations falls far short against the smallest parameter sets; atoms ≈ 10^80. OK if the cost is > 2^1000 for ML-KEM-768 too (smallest set is 512, so larger sets cost more) ⚑ confirm wording in the CIRG statement |
| 1 | Here's the lock. When your phone talks to your bank, the two agree a secret key. | setup | key exchange in TLS: OK |
| 2 | For years, that key hid inside maths that ordinary computers can't undo. | context | RSA / elliptic-curve key exchange: OK |
| 3 | But a big enough quantum computer could. So the internet is switching to a new lock. | problem → fix | Shor's algorithm breaks RSA/ECC; NIST standardised ML-KEM (FIPS 203, Aug 2024): OK |
| 4 | It hides your key near a point on a grid. In two dimensions, finding that point is easy. | mechanism | simplification of module-LWE / closest-vector problem ⚑ wording: "near a point on a grid" is a fair plain-English picture |
| 5 | But this grid has seven hundred and sixty-eight dimensions. Every way you turn, there are hundreds more. | the twist | ML-KEM-768: module rank 3 × degree 256 = lattice dimension 768 ⚑ confirm; browsers use X25519MLKEM768 |
| 6 | Even quantum computers get lost in there. That's why your browser already uses it. | payoff 1 | no known efficient quantum attack before this; Chrome and Firefox default hybrid ML-KEM; >60% of human TLS traffic to Cloudflare (Cloudflare, Feb 2026) ⚑ |
| 7 | This week, an unreleased Claude model found a quantum shortcut through grids like this. | news | four papers, lead 283 pp "Galactic quasi-polynomial quantum algorithms for integral and module lattices"; unreleased Claude model(s) ⚑ title + model wording; "this week" true if posted by 6 Dec |
| 8 | Outside cryptographers checked it. The shortcut is real. But they call it galactic. | turn | CIRG review; "galactic" is the paper's own word ⚑ who used it |
| 9 | Against the lock your phone uses, it needs more than two to the power of a thousand steps. That's a number three hundred digits long. | the number | 2^1000 ≈ 1.07 × 10^301 = 302 digits ⚑ say "about three hundred digits" |
| 10 | All the atoms in the universe make a number about eighty digits long. | comparison | ~10^80 atoms in the observable universe: OK ("observable") |
| 11 | So your messages are safe. But for the first time, an AI found new maths in the lock itself. | reframe | "safe from this" fair; "for the first time" ⚑ risky: earlier AI maths results exist; change to "an AI found new maths in the lock itself" without "first time" unless sourced |
| 12 | A crack nobody can use. Found by a machine. | last line → loops to line 0 | — |

Visual sketch (to detail after approval): bright kitchen phone ↔ bank building, the key as an amber token; padlock opens to reveal a 2D dot grid with the key near one dot; the grid explodes into depth (stacked translucent grids, a "768" counter); a tiny quantum chip wanders and gets lost; the Claude paper stack lands (283 pages); a crack draws across the lock; "2^1000" number unrolls into a 300-digit ribbon that dwarfs an 80-digit "atoms" ribbon.

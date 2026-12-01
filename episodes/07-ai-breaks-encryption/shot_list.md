# Shot list: What if AI broke encryption? (ep07)

9:16, 1080x1920, 30 fps. Real cut points come from `remotion/src/ep07/vo.ts` once voiced.
**Script v2 (1 Dec 2026), draft for the user's approval.** v2: five consequences, not six (user: the count comes from the topic; cards and crypto merged into one money beat). Premise changed by the user from P = NP to "What if AI breaks encryption?" (P = NP draft parked in `research/hooks/_parked-ep07-pnp.md`). Hook research: `research/hooks/ep07-encryption.md` (recommended hook A).
Format: what-if + five consequences, each causing the next; "WHAT IF" and "No.5 = 🤯" on frame 0. Visual world (new, not ep05's phone padlock): a 3D toon city where every door, till and vault has a lock; 2D for the information beats.

## Script

| # | Line | Look | Visual intent | ⚑ |
|---|---|---|---|---|
| **Cold open** | | | | |
| 0 | What if AI broke encryption? The lock on your bank, your messages, your phone. Here are five things that happen next. | 3D | night city of glowing locked doors; on "broke" every lock springs open in a wave; "WHAT IF" + "No.5 = 🤯" from frame 0 | 1 |
| 1 | Say an AI finds a shortcut through the maths those locks are built on. | 2D | a key made of equations; a robot hand bends it into a skeleton key | 1 |
| **1. The padlock** | | | | |
| 2 | One. The padlock in your browser lies. A fake bank can prove it's the real one. | 2D | two identical bank pages, both with padlocks; the fake gets the tick | 2 |
| **2. Updates** | | | | |
| 3 | Two. So your phone installs poison. Updates are trusted because of a signature, and now anyone can forge one. | 3D | a sealed parcel with a wax-seal signature arrives at a million doors; inside, a red virus | 3 |
| 4 | It's happened before. In 2019, hackers used a real one to reach about a million computers. | 2D | tag "ASUS · 2019"; counter to ~1,000,000 | 3 |
| **3. Money** | | | | |
| 5 | Three. Money stops. Your bank card and every Bitcoin wallet prove they're real with the same kind of maths. Banks switch cards off. Crypto empties. | 3D | a high street of tills flipping to "CASH ONLY", then a vault of wallets swinging open, coins streaming out | 4, 5 |
| **4. Paper** | | | | |
| 7 | Four. Secrets go back to paper. The only unbreakable lock is a key used once and carried by hand. The Moscow hotline ran on one. | 3D | a courier with a case handcuffed to the wrist; tag "WASHINGTON–MOSCOW HOTLINE, 1963" | 6 |
| **5. The past** | | | | |
| 8 | Five. And this is the big one. | 3D | pull back from the courier into a dark warehouse | |
| 9 | New locks only protect the future. Attackers are already saving locked messages, waiting for this day. | 3D | endless shelves of sealed envelopes, labelled by year | 7 |
| 10 | Every message you've ever sent opens at once. | 3D | every envelope bursts open; paper storms the warehouse | 7 |
| **Payoff** | | | | |
| 11 | That's why the world is already changing its locks. The UK wants it done by 2035. | 2D | a timeline to 2035; locks swapped one by one | 8 |
| 12 | And an AI has already found a crack in the new one. Far too slow to use. For now. | 3D | one new lock in the city, a hairline crack glinting (loops to frame 0) | 9 |

## Script checks
- **Stop/Stay:** "What if AI broke encryption" + "your bank, your messages, your phone" in the first 3 s; No.5 (the recorded past) stays hidden until shot 8.
- **Feel:** every line has an object you own or use: browser padlock, phone update, bank card, wallet, old messages.
- **Finish:** therefore-chain: maths broken → signatures forgeable → so the padlock lies, updates poison, money stops → therefore secrets go back to paper → *but* paper only protects the future: the past was recorded. Payoff: the world is changing its locks, and an AI has already cracked the new one (callback to ep05). Loops to the city of locks.
- **Send:** retell: "if encryption broke, it wouldn't just be your future messages: attackers are already saving today's to read later." Wry line: 7 (the hotline).
- **Safeguards:** causal chain ✓; five-count (ep06 was six; count set by the topic); new visual world (city of locks, warehouse of envelopes), no reuse of ep05's phone padlock or ep06's swarm.

## Fact-check (pre-check; full table after approval)

| # | Claim | Shots | Verdict | Source |
|---|---|---|---|---|
| 1 | Today's encryption rests on maths problems (factoring, elliptic curves) not proven hard; an AI shortcut would break the locks | 0-1 | ✓ mechanism · **Dramatised**: the premise (no such AI result exists for RSA/ECC) | standard; Schneier |
| 2 | Browser padlock = a certificate signature check; forgeable signatures let a fake site pass | 2 | ✓ (TLS/PKI) | |
| 3 | Updates trusted via signatures; ASUS 2019: attackers used ASUS's own signing certificates to push malware to ~1M computers | 3-4 | ✓ "about a million" = Kaspersky's estimate ⚑ cite | MITRE T1553.002; Schneier 2019 |
| 4 | The till checks a signature from the card (EMV offline data authentication) | 5 | ✓ · "Banks switch it off. Cash only." **Dramatised** | EMV ODA (Kent TR1386) |
| 5 | Bitcoin wallets use elliptic-curve keys; break the maths and keys can be derived | 6 | ✓ mechanism · "anyone's coins" **Dramatised** | secp256k1 |
| 6 | One-time pad is the only provably unbreakable cipher; the Moscow–Washington hotline (1963) used one-time tape | 7 | ✓ Shannon 1949 · hotline ⚑ verify | |
| 7 | "Harvest now, decrypt later": attackers store encrypted data to decrypt later | 9-10 | ✓ widely reported threat · "every message you've ever sent" **Dramatised** | Infosecurity Magazine; CMS |
| 8 | UK NCSC: complete migration to post-quantum crypto by 2035 | 11 | ✓ | NCSC, Mar 2025 |
| 9 | An AI found a crack in the maths behind the new standard (ML-KEM); far too slow to use | 12 | ✓ ep05 fact-check (Anthropic research + CIRG assessment, 30 Nov 2026) | CIRG statement 1 |

# Hook lab: ep07 "What if AI broke encryption?" (1 Dec 2026)

**Agreed premise (user, 1 Dec):** an AI finds a fast shortcut through the maths today's encryption is built on (RSA, elliptic curves). Follow the consequences, rising in surprise, each causing the next. What-if format, 5 consequences (count set by the topic, user 1 Dec), Arthur's voice. Replaces the P = NP draft (parked: `_parked-ep07-pnp.md`; its Gödel/Mozart material suits a later episode).

Overlap check (safeguards): ep05 was a padlock on a phone. ep07's visual world must differ: a 3D city of locked doors, a signed parcel (updates), a shop till, a vault, a courier with a handcuffed case, and a warehouse of sealed envelopes. No phone-padlock shot.

## Facts as A vs B

| # | Most viewers believe (A) | Actually (B) | Source |
|---|---|---|---|
| F1 | The padlock in your browser means the site is real. | It means a signature checks out, and the signature rests on maths nobody has proved hard. Break the maths and a fake site passes. | TLS/PKI basics |
| F2 | Updates make your phone safer. | Your device trusts an update because of one digital signature. In 2019 attackers used ASUS's own signing keys to push malware to ~1M computers through its update tool. | MITRE ATT&CK T1553.002; Schneier 2019 (ShadowHammer) |
| F3 | Your card is just a number. | The till checks a digital signature from the card's chip (EMV offline data authentication, RSA today). | EMV ODA (Kent TR1386; EMVCo Book 2) |
| F4 | Bitcoin is unhackable. | Each wallet is locked with elliptic-curve maths; the public key is public. Break the maths and anyone can spend anyone's coins (Dramatised: all at once). | secp256k1 / ECDSA |
| F5 | Unbreakable codes are a modern thing. | The only provably unbreakable cipher is a one-time key carried by hand; the Moscow–Washington hotline (1963) ran on one-time tape. | Shannon 1949; hotline history ⚑ |
| F6 | Old messages are safe once sent. | Attackers record encrypted traffic now to decrypt later ("harvest now, decrypt later"); security agencies warn about it. | Infosecurity Magazine; CMS; NCSC |
| F7 | Encryption is settled. | The UK's NCSC wants migration to new (post-quantum) encryption completed by 2035. | NCSC, Mar 2025 |
| F8 | The new locks are safe. | An AI has already found a crack in the maths behind the new standard, far too slow to use (ep05). | Anthropic research / CIRG, 30 Nov 2026 |

**Lens:** the obvious lens is "hackers steal your bank details". Second-order: breaking encryption breaks *trust* (sites, updates, cards), and the worst part isn't the future, it's the past that was recorded while we felt safe (F6). Hold that for No.5.

## Hooks (≤12 spoken words + first image), audited

| # | Hook | Levers | Delay | Confusion | Irrelevance | Disinterest | True | 3 layers | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| H1 | "What if AI broke encryption? The lock on your bank, your messages, your phone." | premise + stakes for you (triple) | pass | pass | pass ("your") | pass (A: those are safe) | pass (premise) | pass: a city of locked doors springing open + title | **top** |
| H2 | "What if AI could read every message you've ever sent?" | stakes + extreme | pass | pass | pass | pass | Dramatised | pass | FLAG: spends No.5 in the hook → drop |
| H3 | "What if the padlock in your browser started lying?" | belief reversal + object | pass | soft (why would it?) | pass | pass | pass | browser bar padlock | **top 3** |
| H4 | "What if AI could open every lock on the internet?" | extreme + object | pass | pass | FLAG no "you" | pass | Dramatised | pass | runner-up |
| H5 | "What if your phone's next update came from a hacker?" | stakes + belief reversal | pass | pass | pass | pass | pass (ASUS 2019 precedent) | pass | **top 3** (but it's consequence 2, narrower than the premise) |

## Top 3
**A. H1 (recommended):** "What if AI broke encryption? The lock on your bank, your messages, your phone." · Shorts title: **What If AI Broke Encryption?** · Thumbs: "WHAT IF AI BROKE ENCRYPTION?" + "No.5 = 🤯" / "EVERY LOCK OPENS" / "YOUR PAST TOO"
**B. H3:** "What if the padlock in your browser started lying?" · Title: **What If the Padlock Lied?** · Thumbs: "THE PADLOCK LIES" / "No.5 = 🤯"
**C. H5:** "What if your phone's next update came from a hacker?" · Title: **What If Your Next Update Was Poison?** · Thumbs: "POISON UPDATE" / "No.5 = 🤯"

**Gate:** the user picks one (and approves the script in `episodes/07-ai-breaks-encryption/shot_list.md`).

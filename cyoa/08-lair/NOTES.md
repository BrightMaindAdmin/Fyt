# Comment Quest ep 8: THE LAIR (resume point)

Story (Stefan, 8 Dec 2026). He goes in on 60 HP. Every comment got the code right (19), so he takes no damage.
1. Opening: immediate action (he punches in 19 and the door blasts open), with a hook voiceover for new viewers.
   The comments that answered show as small side cards; the action stays big.
2. Inside, an alien steps out who wants to help overthrow the king (viewer idea: credit it).
3. A heavily locked door with the sign "THE KING'S MUSEUM". They break in and steal the king's high-tech full-body armour
   (fills the ARMOUR slot) and a lot of gold (coins).
4. The hero and the ally fight lots of different aliens, some in mech suits, all the way to the king's lair.
5. Two guns in two separate glass cases: open one and the other is vaporised (viewer idea: credit it). End on the choice.

New from ep 8: character voices (ElevenLabs) plus speech bubbles, and a hook voiceover at the start of every episode.
Art rule (Stefan, 8 Dec, permanent): every object is built from many shapes. The more detail the better.

## Locked lines (Stefan's picks from Claude's drafts)
- VO: "STOP!!" then "Our hero needs your help. One wrong move and he dies." (no pause, v8)
- ~~HERO (door opens): "Nineteen. Easy."~~ (cut v7)
- HERO (aims at the alien): "Don't move!"
- ALLY (running to the museum): "I want the king gone too and I know where he keeps his treasure." (one breath, v9)
- ALLY (at the museum door): "Nobody's ever got in."
- HERO: "Watch me."
- ~~HERO (armour): "Now THAT is armour."~~ (cut v7)
- ~~HERO/ALLY (gold): "And we're taking that."~~ (cut v7)
- ALLY (first wave): "Here they come!"
- HERO (mechs): "They have MECHS?!"
- Glass-case sign: "CHOOSE ONE. LOSE THE OTHER."
- ALLY: "Careful. Open one, and the other gets vaporised."
- HERO: (none picked for "Which one?"; leave silent or decide in the build)
- END VO: "Choose wisely. His life depends on it." On screen: "COMMENT A OR B ⬇ + what should happen next"

## Guns (Claude's proposal 1, picked)
- A: FREEZE RAY (ice blue: freezes enemies solid)
- B: LIGHTNING GUN (electric yellow: lightning chains through crowds)

## Voices
Picked (Stefan, 9 Dec): narrator WF Strong (hKUnzqLzU3P9IVhYHREu), hero Liam (TX3LPaxmHKxFdv7VOQHJ),
ally Callum (N2lVS1w4EtoT3dr4eOWO) pitched x1.22 with a flanger (atempo 0.82 cancels the speed-up). `python3 cyoa/08-lair/voice.py [keys]` writes
remotion/public/cyoa/vo8/<key>.wav + lines.json (character start times for lip-sync). All lines on eleven_v4 at natural speed (v2 Dec 9: Stefan said v1 was too fast).

## Comment cards (remotion/public/cyoa/votes/, sources in votes/)
- Codes (opening side cards): ep7_code_caseoh (TikTok "Its 19"), ep7_code_eggman (YouTube, the working-out)
- Ally idea: ep7_idea_zzz ("Can I become an Aileen friend")
- Steal from the king (museum): ep7_idea_eggman ("have him steal something valuable from the alien king")
- Two weapons, choose one (glass cases): ep7_idea_caseoh

## v2 (Stefan, 9 Dec): fixes
- "STOP!!" is its own shouted v4 line (nar_stop, +5 dB, echo) over a frozen, drained frame with speed lines; the music starts after it.
  Then the hook line, while two laser turrets lock on him as he types 1... 9 (shows "one wrong move and he dies").
- Voices re-made on eleven_v4 at natural speed (the old ones were v3/v2 and sped up).
- Fight cut from 11 s to 7.7 s and rebuilt on cover: behind a pillar, a drone bomb blows it in half, he dives to a toppled statue,
  a brute charges, the floor shakes, push in on his face for "They have... MECHS?!" and snap out on the word (sting, roar, red flash,
  music ducked), missiles blow the statue, he dives clear (shrapnel: BLOCKED x2, armour 50 -> 30), they drop both mechs.
- Final: post/comment-quest-08.mp4, 43.0 s, -14.3 LUFS. Cover = 39.5 s.
- v3 (9 Dec): bigger code-comment cards; hook + end narration x1.2, all other lines x1.08 (atempo); the mechs reveal sounds now land after the word so "MECHS" is heard.
- v4 (9 Dec): HUD says CHAPTER 2 (run #2: Ep7 was chapter 1), sub-titled PALACE / MUSEUM / FIGHT / LAIR. Fight to lair is one continuous run (camera pans on, the lair slides in); no cut. 43.8 s. Cover = 40.4 s.
- v5 (9 Dec): hall rebuilt for pace (Stefan picked 1, 2, 3a): the ally runs in chased by a guard, he drops the guard and swings onto the ally; during the ally's line a searchlight drone sweeps the hall while they hide behind pillars; walk-and-talk to the museum door, fires on "Watch me". Hall 12.3 s -> 9.9 s. 41.5 s total. Cover = 38.2 s.
- v6 (9 Dec): cut "Nobody's ever got in" / "Watch me" and the drone; the ally talks while they run to the museum (he drops two guards on the run) and a big THE KING'S MUSEUM title pops on arrival. "They have... MECHS?!" is said mid-fire (no pause, no zoom); mechs walk in while he's shooting. No A/B: glass cases show a snowflake / bolt emblem and the name; end card asks viewers to comment the gun's name. 38.3 s. Cover = 36.6 s.
- v7 (9 Dec): hero voice now Brian (nPczCjzI2devNBz1zQrb; Liam was too light). Opening: door opens on "he dies", he charges in ("Nineteen. Easy." cut). Museum: no lines, suit + gold in one fast move (6.4 s -> 2.3 s). Timeline is computed from voice lengths (T in Ep08.tsx). Missiles land after "MECHS" so the word is clear. 32.7 s. Cover = 31.1 s.
- v8 (9 Dec): door opens as "One wrong move" starts (no pause in the line); ally line cut to "I want the king gone too, and I know where he keeps his treasure." said on a fast run; second guard on the run removed; at the door he shoots the padlocks while the ally finishes; museum now has a big hanging marquee sign (THE KING'S / MUSEUM) instead of a pop-up title. 29.7 s.
- v9 (9 Dec): ally line re-taken with no comma and its leftover 0.11 s gap squeezed out (one bubble). Every voice line loudness-normalised (-16 LUFS, in voice.py); effects duck under speech (narrator x0.3, characters x0.55) and the music dips under the hook and end lines, so "One wrong move and he dies" is clear. 29.6 s.
- v10 (9 Dec): museum sign removed (MuseumDoor sign={false}); one blast at the door as they arrive and they're inside while the ally is still talking (no lock-shooting wait). 27.1 s.
- v11 (9 Dec): viewer code comments show from the hook (YOUR CODE: 19 → ✔ CRACKED at the door); wall keypad, hand free, keys light, big 1/9 fly to the ENTER CODE screen; hook captions moved top, HUD waits for them. 27.1 s.
- v12 (9 Dec): armour slot shows the King's battle suit (new 'suit' icon in kit GadgetIcon, armourIcon/armourLabel on HudState), label BATTLE SUIT.
- v13 (9 Dec): museum→fight is a run-out + whip pan (they sprint off right, blur pan, run in from the left); red flash/cut removed; same length. Narrator samples in voices/nar2/ (clyde, george, daniel, arnold, adam; 0 = current).
- 9 Dec: Stefan kept the current narrator (WF Strong). v13 is the locked cut.

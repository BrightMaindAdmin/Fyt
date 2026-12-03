# Comment Quest: TikTok + YouTube Shorts interactive adventure (@commentquest)

Stefan decides the story; Claude builds it. Resume point for any session.

## Format
- 2D side-scroller, no voice: speech bubbles + babble blips, series theme music (danger/other moods to add later).
- HUD: health bar, level, coins, gear slots (weapon / armour / gadget), RUN #n badge (`RUN` in shared.tsx), chapter tag.
- Each episode ends on a choice; viewers comment their pick. Most comments by the deadline wins.
- Later: open "do anything" episodes, most-liked suggestion wins (rules: fits the world, creator veto,
  unbuildable ideas = he tries and fails in a funny way).
- Build: `remotion/src/cyoa/`, render with `cyoa/tools/render.sh <comp> <out.mp4>` (lands -14 LUFS).

## Rules (Stefan, 2 Dec 2026)
- Death: the run restarts with the SAME hero in a NEW place with new routes. HUD run counter goes up.
- Early mistakes cost HP, not life.

## Run 1 map
- Ep1: two doors, red or blue. (posted 2 Dec 2026, ~22:50 UK)
- RED: treasure room: gold, sword, armour. He collects them (fills HUD slots, coins), then must leave and go through BLUE.
- BLUE: dragon. Choice: fight bare-handed or run away.
  - Fight bare-handed: drops to 20 HP. (what happens next: Stefan to decide)
  - Run away: goes through RED (treasure), then back to the dragon armed.
- Both paths reach the dragon, so the treasure room and the dragon are built before the vote closes.

## Vote log
| Ep | Choice | Deadline | Result |
|---|---|---|---|
| 1 | red / blue | Fri 4 Dec 2026, 8pm UK | |

## Episode 2 (built 3 Dec 2026, both versions ready before the vote closes)
- `cq02-red` (24.7 s): red door → treasure room (sword from a stone, armour from a stand, +50 gold) → "Now... the blue door." →
  out through blue → eyes in the dark → lair: dragon sleeps, wakes, roars fire at the ceiling → choice FIGHT or RUN (armed).
- `cq02-blue` (11.8 s): blue door → eyes in the dark → lair (bare hands) → same dragon wake → choice FIGHT or RUN.
- Bubble lines ("Whoa...", "Now... the blue door.", "Shh...", "...hello?") and the FIGHT/RUN end choice are placeholders: Stefan to confirm.
- Every episode opens with a "YOU CHOSE ___" card + retro speech-synth announcer (espeak-ng `en-us+robosoft` (Stefan picked voice 8), -s 135 -p 35, compressed, peak -1 dBFS; `cyoa/02/announcer/synth`). Voice at volume 1, intro sfx kept low under it. Install: `apt-get update && apt-get install -y espeak-ng`.
- Gold piles shrink to nothing as he collects them (no leftover treasure).
- Kit: `remotion/src/cyoa/kit.tsx` (hero with gear + emotions, live HUD, bubbles + babble, choice, floaters),
  `rooms.tsx` (treasure room, lair, dragon, fire), `Ep02.tsx`. Sounds: `cyoa/tools/sfx2.py`. Music: theme + `danger.wav`.

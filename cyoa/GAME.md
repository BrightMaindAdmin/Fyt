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
- Ties: the option with the first comment wins (used on ep 2).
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
| 1 | red / blue | closed early by Stefan, Thu 3 Dec 8pm | BLUE 2-0 (1 TikTok, 1 YouTube) |
| 2 | fight / run (bare hands) | Fri 4 Dec 2026, 8pm UK | FIGHT (tie 1-1, first vote breaks ties) |
| 3 | accept / refuse | Sat 5 Dec 2026, 8pm UK | ACCEPT 2-1 (Kole, Unstable PEAK vs caseoh) |
| 4 | take key / keep amulet | Sun 6 Dec 2026, 8pm UK | posted Sat 5 Dec 8pm (comment-quest-04-accept.mp4) |

## Episode 2 (built 3 Dec 2026, both versions ready before the vote closes)
- `cq02-red` (24.7 s): red door → treasure room (sword from a stone, armour from a stand, +50 gold) → "Now... the blue door." →
  out through blue → eyes in the dark → lair: dragon sleeps, wakes, roars fire at the ceiling → choice FIGHT or RUN (armed).
- `cq02-blue` (11.8 s): blue door → eyes in the dark → lair (bare hands) → same dragon wake → choice FIGHT or RUN.
- Bubble lines ("Whoa...", "Now... the blue door.", "Shh...", "...hello?") and the FIGHT/RUN end choice are placeholders: Stefan to confirm.
- Every episode opens with a "YOU CHOSE ___" card + retro speech-synth announcer (espeak-ng `en-us+robosoft` (Stefan picked voice 8), -s 135 -p 35, compressed, peak -1 dBFS; `cyoa/02/announcer/synth`). Voice at volume 1, intro sfx kept low under it. Install: `apt-get update && apt-get install -y espeak-ng`.
- Gold piles shrink to nothing as he collects them (no leftover treasure).
- Kit: `remotion/src/cyoa/kit.tsx` (hero with gear + emotions, live HUD, bubbles + babble, choice, floaters),
  `rooms.tsx` (treasure room, lair, dragon, fire), `Ep02.tsx`. Sounds: `cyoa/tools/sfx2.py`. Music: theme + `danger.wav`.

## Episode 3, armed version (built 3 Dec 2026, before the blue vote came in; reusable once he has gear): `cq03-fight` (30.9 s), `remotion/src/cyoa/Ep03.tsx`
- Story (Stefan): FIGHT -> dragon breathes fire at him (-20 HP), he beats it (3 hits + a jump strike), dragon knocked out,
  VICTORY + LEVEL UP (LV 2) -> walks past it -> a glowing door in the cave -> an old wizard: the princess is held prisoner at
  the top of the castle; rescue her and you get the Wand of Thor -> ACCEPT or REFUSE.
- Placeholder lines (Stefan to confirm): hero "HYAAA!", "Hmm..."; wizard "A dragon slayer! At last...",
  "The princess is locked at the top of the castle.", "Rescue her... and the Wand of Thor is yours!"
- Visions (castle with the princess, the wand) appear in a magic circle on the floor area. Wizard babble = `wblip1-5` (low, wobbly).
- New sounds: `cyoa/tools/sfx3.py` (slash, hit, hurt, thud, fanfare, levelup, magic, thunder, wblip). Music: `wizard.wav` (ElevenLabs).
- `WithYouChose` now takes any choice + colour, an intro backdrop (`bg`) and HUD, so each episode opens where the last ended.

## Episode 3, blue path (built 3 Dec 2026): `cq03-blue-fight` (37.2 s after the speed-up), `cq03-blue-run` (35.3 s), `CQ03Blue` in Ep03.tsx
- Stefan: no knockout. FIGHT = punches do nothing, fire takes him to 20 HP, "NOPE!", he runs. RUN = he runs at once.
  Both: out of blue -> red door -> sword, armour (+10 HP), +50 gold, "Round two." -> back through blue -> armed fight
  (fire -20 HP) -> victory, LV 2 -> hidden door -> wizard -> ACCEPT or REFUSE.
- HP: FIGHT 100 -> 20 -> 30 -> 10 (heart flashes red). RUN 100 -> 80 (armour heal does nothing at full health).
- Placeholder lines: "HYAAA!", "NOPE!", "Round two." plus the wizard lines above.

## Cold open + announcer v2 (Stefan, 3 Dec 2026)
- Episode 3 on: no still "YOU CHOSE" card. The episode is already moving at frame 0 (first 12 frames trimmed on FIGHT,
  6 on RUN), with the card popping up over the floor and the voice playing on top (`WithYouChose cold skip=N`).
- Announcer voice: espeak-ng `en-us+announcer`, speed 175, pitch 40 (Stefan's pick: sample 15, a bit faster).
  Samples: `cyoa/02/announcer/samples2/`. Episode 2 versions still use the older robosoft voice.
- Speed-up (Stefan, 3 Dec): corridor dashes, treasure pickups, walk past the dragon, passage door and the walk into the
  tower are about 35-40% faster; the fight and the wizard lines keep their pace.
- Opening (Stefan, 3 Dec): draft 1 "proper scrap" (`Ep03Drafts.tsx` V1): punch, punch, kick, flying headbutt, dragon
  head-bash -30 HP, he charges again, fire -50 HP -> 20 HP, NOPE. Full FIGHT episode now ~39.5 s.
- Announcer voice from ep 3 on: sample 28 "terminal" (Stefan, 4 Dec): espeak-ng en-us+klatt, speed 180, pitch 55,
  220 Hz ring-mod warble, highpass 300. Make new lines with the same chain (see cyoa/02/announcer/synth/robot_fight_28.wav).

## Retention log (opening test)
| Ep | Opening | TikTok 2 s retention | TikTok For You % | YT stayed to watch | Checked |
|---|---|---|---|---|---|
| 1 | straight into the doors, no vote card, 11 s | 43% | 95.5% | 40.6% (59.4% swiped); viewers avg 114.3% | Sat 5 Dec |
| 2 | "YOU CHOSE BLUE" card over the door walk, 14 s | 43% | 96.5% | 31.9% (68.1% swiped); viewers avg 103.5% (loops) | Sat 5 Dec |
| 3 | "YOU CHOSE FIGHT" card over action, 40 s | 58% | 92.2% | 29.7% (70.3% swiped) | Sat 5 Dec, ~1 day in |
| 4 | vote board with real comments, no hook text, 29.5 s | 54% (most left at 0:01) | 96.9% | (pending) | Sat 5 Dec 22:04, ~2 h in |
Read (5 Dec): weak opening on every episode so far (2 s: 43-58%, YT stayed ~30%). Ep2 at 14 s looped (103.5%); ep3 at 40 s did not, so length likely cost ep3 its reach after the first test.
One change per episode (Stefan, 5 Dec): ep4 tests the opening only (comment board), length unchanged. Length test comes after.
Result: board did not beat the "YOU CHOSE" card (54% vs 58% on ep3). Ep5 tests a cold open: frame 0 = the most dramatic moment of the episode, then rewind into the story.

## Ep5 riddle rule (Stefan, 6 Dec)
- Winning question that logically works → princess door. Broken question (e.g. "which door is the princess?") → doom door, death, full restart.
- Not stated in the pinned comment. Pinned line: "Most liked question wins. Choose wisely."
- Winning comment that isn't a question (attack, kick door, etc.) → play it out literally; consequences follow the world (2 armoured guards vs hero at 30 HP).

## Ep4 result / Ep5 posted (Sun 6 Dec)
- Ep4 vote: TAKE KEY won 2-0 (Kole, caseoh).
- Ep5 posted Sun 6 Dec 8pm: troll fight, elixir, fire sword, riddle guards. 26.5 s. Test: cold open (rewind from the near-death smash).
- Ep5 vote: open-ended, most liked question wins, closes Mon 7 Dec 8pm. Retention check Tue 8 Dec.

## Riddle direction (Stefan, 6 Dec)
- The game centres on riddles from ep 6 on. Shortlist: `cyoa/RIDDLES.md` [proposed].
- Wrong-answer consequence is set per riddle by its context (Stefan). Before posting each riddle, log here: accepted answer(s), right outcome, wrong outcome.
- Track comments per 100 views next to 2 s retention.
- Ep6 still ends on the theme vote (COWBOY or OUTER SPACE). The first riddle opens ep7, set in the winning theme (RIDDLES.md settings are dungeon-flavoured: re-skin to the theme).

## Episode structure (Stefan, 7 Dec: the rule from now on)
- Open by replaying the end of the last episode, so viewers meet the riddle fresh as it was presented.
- The top comment answers it ("THE COMMENTS CHOSE:"), the episode plays out, then it ends on a new riddle, or sometimes a death and a theme choice.

## Ep5 result / Ep6 posted (Mon 7 Dec)
- Ep5 vote: Kole "Ask them to open there door" (only comment) → asked "Can you open your doors?", guards said Yes/No, random pick, bottomless pit, RUN #1 GAME OVER → RUN #2.
- Ep6 test: opening replays ep5's riddle scene (the new structure rule). 24.9 s. Vote COWBOY or OUTER SPACE, closes Tue 8 Dec 8pm.
- Pace rule (Stefan, 7 Dec): anything without speech or important text moves fast (pauses, picks, walks, falls). Ep6 tightened to ~23 s.
- Death screen (Stefan, 7 Dec): RUN #N / GAME OVER, then the run's final score (level, chapter, gold, items he died with, killed by). Component: remotion/src/cyoa/Scoreboard.tsx.
- Ep6 result (Stefan, 9 Dec): TikTok 2 s retention 37% (worst so far; ep1-5: 43, 43, 58, 54, 59). YouTube "slightly better". Opening = replay of ep5's riddle (talking + typewriter text from frame 4).
  Pattern so far: action-first openings (ep3 dragon fight 58%, ep5 troll-smash cold open 59%) beat read-first openings (ep1/2 43%, ep6 37%). Small samples.
  Ep6 detail: TikTok 73 views, avg 4.73 s of 25.5 s, 4.5% full, 2 comments, 0 followers, cliff at 0:01 then a flat curve. YouTube (~1 h after posting): 305 views (290 Shorts feed), 40.0% stayed to watch (best YT since ep1's 40.6%; ep2 31.9, ep3 29.7), 0.7 h watch time (~8 s avg), 3 likes, +1 sub.

## Opening rule v2 (Stefan, 8 Dec; replaces the 7 Dec rule)
- 0-1.5 s: action flash from this episode's most dramatic moment, then a fast rewind.
- Then the last episode's riddle replays, the top comment answers it, the episode plays out, and it ends on a new riddle (or death + scoreboard + theme choice).
- Ep6 YouTube was the best-performing video so far (Stefan). YouTube "Stayed to watch" is the main metric for each test; TikTok 2 s is the second opinion.
- YouTube (Stefan, 8 Dec): ep5 at 48 h 1,072 views (1.0k Shorts feed, 36 search), 41.5% stayed, 2.7 h watch, 6 likes, +2 subs. Ep6 at ~2.5 h 1.1k views, 42.6% stayed, 3.2 h watch, 6 likes, +1 sub. YouTube now ~10x TikTok reach.

## Ep7 direction (Stefan, 8 Dec)
- OUTER SPACE won (about 4 votes). Ep7 opens with the hero teleported into the middle of an ongoing space battle (no riddle to replay: ep6 ended on the theme vote).
- Viewer ideas to include: an epic battle with the alien king; a tripod walker (our own design: no film designs, names or music); an alien monster that swallows him and he gets out.
- New comment rule: viewers comment the riddle answer AND what they want to see next. The answer decides the outcome; Stefan picks some ideas to use, and they are credited on screen.

## Ep7 riddle (OUTER SPACE, run #2 chapter 1) — built 8 Dec
- Lair door puzzle (picture maths, easy because a new run starts): alien+alien+alien=30, saucer+saucer+alien=20,
  tripod+tripod+saucer=13, saucer+alien+tripod=? → **19** (alien 10, saucer 5, tripod 4).
- Right: the door opens (proposed: the battle with the alien king). Wrong: damage only, no death (Stefan, 8 Dec).
- Trap answers to expect: 15 or 14 (misreading the icons) → treat as wrong.
- End card: "COMMENT THE CODE ⬇ + what should happen next". Viewer ideas used: swallowing alien, tripods (own design), king set up.
- Ground battle: he takes 4 hits of -10 (Stefan, 8 Dec), so he reaches the lair door on **60 HP**. A wrong answer's damage comes off 60.
- King's line: "You will bow before me!" (Stefan).
- Ep7 answer rule: the most-liked comment with a code by Wed 9 Dec 8pm UK is what he types (both platforms; ties go to the first). Wrong-code damage decided when building Ep8.

## Ep7 result / Ep8 built (Wed 9 Dec)
- Every code comment said 19 (caseoh on TikTok, Starved_Eggman on YouTube), so the door opens. No damage: he enters on 60 HP.
- Ep8 format change (Stefan, 8 Dec): character voices (ElevenLabs) + speech bubbles. Every episode opens on immediate action
  under a hook voiceover for new viewers ("STOP! Our hero needs your help. One wrong move, and he dies!"). No vote recap at the start;
  the deciding comments show as small side cards.
- Story: a rebel alien ally (Zzz's idea), THE KING'S MUSEUM (Eggman: steal something valuable from the king): the king's battle suit
  (ARMOUR slot, 50 armour points that soak hits before HP [proposed]) and 500 gold. Fight: grunts, drones, a brute, two mechs; the mechs
  take him to 20 armour, HP stays 60. The lair: two guns in glass cases (caseoh's idea): A FREEZE RAY, B LIGHTNING GUN. Open one,
  the other is vaporised.
- Ep8 answer rule (Stefan, 9 Dec): the gun with the MOST COMMENTS by Thu 10 Dec 8pm UK wins (not most likes), both platforms added together, one comment per person; a tie goes to the pick whose first comment came earliest [proposed tie/dedupe rule].
- Ep8 is the first test of the hook-voiceover opening (and of voices: two changes at once, so the 2 s result can't separate them).
- Ep8 YouTube (Stefan, Thu 10 Dec ~09:12, ~13.5 h in): 624 engaged views, **55.2% stayed to watch (best ever; previous best ep6 42.6%)**,
  avg view duration 0:28 on a 27.1 s video (>100%, it loops), 7 likes, 0 shares. Views climbed to ~600 by ~22:00 on 9 Dec, then went flat.
  Read: the hook-voiceover + voices opening improved retention by ~13 points; reach stalled after the first push (ep5 had 1,072 at 48 h; ep6 1.1k at 2.5 h). Retention curve not ready yet.
- Ep8 more (Thu 10 Dec ~09:15): YouTube 1.2k views (624 engaged), 95.9% Shorts feed, 2.4% search (unrelated terms), flat since ~2 h after posting.
  TikTok 70 views (all in hour 1), avg 9.91 s of 27 s, 17.1% full, 2 likes, 3 comments, 0 follows; "most viewers stopped at 0:01" (the grey STOP freeze).
  Comments: only 3. Read: retention up on YouTube, but the first second still loses TikTok, the comment ask isn't converting, and reach stops after the first test batch.
  Ep9 test [proposed]: STOP hook over moving action (no grey freeze); emoji vote (comment ❄️ or ⚡ style), asked mid-video and at the end.

# Shot list: What if robots colonised the solar system? (ep06)

9:16, 1080x1920, 30 fps. Real cut points come from `remotion/src/ep06/vo.ts` once voiced.
**Script v2.2 (1 Dec 2026), approved and fact-checked; wording locked.** Channel rule from 1 Dec: drama over absolute accuracy, so outcomes may be pushed to their speculative extreme; the numbers and the science underneath stay real. Format set by the user: "what if" hook, then six unintended consequences in rising order of surprise; first frame and thumbnail are a robot swarm in space with "WHAT IF" and "No.6 = 🤯".
Look column: **3D** = three.js inside Remotion (swarms, planets, depth), flat-shaded in the house palette; **2D** = Whyre SVG diagram. Both carry the 2D text layer.

## Script

| # | Line | Look | Visual intent | ⚑ |
|---|---|---|---|---|
| **Cold open** | | | | |
| 0 | What if robots colonised the solar system? Here are six things nobody planned for. | 3D | swarm of robots streaming past camera from frame 0; "WHAT IF" + "No.6 = 🤯" | |
| 1 | Say we send out robots that mine, build, and copy themselves. | 3D | one robot lands on a rock, a second unfolds beside it, then four | |
| **1. Lights** | | | | |
| 2 | One. The night sky fills with moving lights. | 3D | night sky from a rooftop, dots sliding across the stars | |
| 3 | Millions of shiny machines catch the sunlight. Astronomers already struggle with a few thousand satellites. | 2D | telescope photo with satellite streaks across it | 1 |
| **2. Debris** | | | | |
| 4 | Two. We get trapped on Earth. Forever. | 3D | crowded orbit shell around Earth | |
| 5 | Every crash makes debris, and the debris causes more crashes. Until no rocket can get through. | 3D | one collision → fragments → chain of collisions; a rocket threading through | 2 |
| **3. Asteroids** | | | | |
| 6 | Three. They run out of asteroids. | 3D | swarm eating through the belt | |
| 7 | The whole asteroid belt weighs about four per cent of our Moon. Robots that keep copying get through it fast. | 2D | balance: the belt on one pan, the Moon on the other, 4% label | 3 |
| **4. Mercury** | | | | |
| 8 | Four. So they take apart a planet. | 3D | Mercury, robots peeling its surface | |
| 9 | Mercury is the favourite target: close to the Sun, and full of metal. Researchers have sketched robots turning it into a swarm of solar panels. | 3D | Mercury shrinking as a ring of panels grows around the Sun | 4 |
| 10 | Catch enough sunlight, and Earth goes cold and dark. | 3D | Earth dimming and icing over behind the swarm | 4 |
| **5. Evolution** | | | | |
| 11 | Five. They start to evolve. | 2D | robot family tree branching | |
| 12 | Every copy has tiny errors. A robot that skips a safety check copies faster. | 2D | a branch with a missing part grows faster than the rest | 5 |
| 13 | One study found mutant robots could end up eating the originals. | 2D | mutant branch swallowing the original branch (amber) | 5 |
| **6. Aliens** | | | | |
| 14 | Six. And this is the big one. | 3D | camera pulls out past the solar system to the whole galaxy | |
| 15 | Robots that copy themselves could spread across the whole galaxy in a few million years. For a galaxy, that's a blink. | 3D | amber wave spreading through the galaxy's stars; counter "2 MILLION YEARS" | 6 |
| 16 | So if anyone, anywhere, ever built them, their robots should already be here. | 3D | back to our solar system: empty | 6 |
| 17 | They aren't. And nobody knows why. | 3D | slow push on the empty sky | 6 |
| **Payoff** | | | | |
| 18 | Maybe we're the first. Or maybe something stops every robot swarm. Including ours. | 3D | our swarm streaming out again (loops to frame 0) | |

About 230 words, roughly 80 s voiced.

## Shots (step 3, 1 Dec 2026)

Line text is in the Script table above (same `#`); it is not repeated here so the locked wording has one home. Layout: title band y 120-380, stage y 380-1420, captions y 1480-1600 (DESIGN.md). Amber in 3D = robot eyes only; in 2D it is the signal colour as usual. Caption = the amber key phrase of that line's chunks.

**Recurring devices (new for the "What if" format)**
- **Countdown rail** (2D overlay, top band, from shot 2 to 18): six pips `1 2 3 4 5 🤯`. The current pip is amber and large, done pips are bone, future pips are dim. Pip 6 stays 🤯 until shot 14, when it flips to "6". It keeps the No.6 promise on screen the whole way.
- **Number stamp** (2D): a giant Anton numeral slams in on the spoken number ("One.", "Two." ...) and shrinks into its rail pip within ~0.5 s.
- **Source tag** (2D, small Plex caps, above the caption band): carries the authority (DESIGN.md §5).
- **3D kit** (`remotion/src/ep06/kit3d.tsx`, promoted from `SwarmTest.tsx`): toon ramp, ink hull, instanced `Robots` (the swarm-test robot), `ToonPlanet` (Earth, Mercury, Moon, banded giant), `Stars`, `SunGlow`, `Galaxy` (instanced points in a 2-arm spiral), `Rocks` (instanced asteroids). Every 3D shot is built from these.

| # | Look | Visual | Motion | Camera | Builds on | Caption |
|---|---|---|---|---|---|---|
| **Block 1: cold open, lights, debris (shots 0-5)** | | | | | | |
| 0 | 3D | The swarm test scene, mid-flow on frame 0: river of robots, sun glow, banded planet. "WHAT IF / ROBOTS COLONISED THE SOLAR SYSTEM?" in the title band from frame 0; "No.6 = 🤯" badge pops on "six". On "nobody planned for": 3 hard-cut flashes (~0.4 s each) of later beats: streaks over a rooftop (2), a debris burst (5), Mercury being peeled (8). Never a galaxy flash: No.6 stays hidden. | swarm flows continuously; flashes on the words | slow push + drift (swarm test rig) | `SwarmTest.tsx` | NOBODY *PLANNED FOR* |
| 1 | 3D | Hero robot (swarm robot at close scale) lands on a toon asteroid. "mine": drill sparks; "build": a frame grows from the rock; "copy themselves": a second robot unfolds from it, then 4 (spring pops on the word). | pops keyed to words | slow orbit around the rock | kit `Robots`, `Rocks` | *COPY THEMSELVES* |
| 2 | 3D | Night sky over a flat ink rooftop silhouette (bottom third). Stars, then trains of moving lights slide across. Stamp "1", rail appears. | light trains thicken through the line | slow tilt up | kit `Stars` | *MOVING LIGHTS* |
| 3 | 2D | Telescope field (circular SVG starfield). Streaks cross it one by one, then on "Millions" they saturate the field white. Source tag "STARLINK: 0.5% → ~20% OF TWILIGHT IMAGES · ZTF, 2019-21". | streak count ramps on the words | slow zoom in on the field | new SVG `Scope` | *A FEW THOUSAND* |
| 4 | 3D | Toon Earth with a thick shell of orbiting robots (instanced dots + small robots near camera). Stamp "2". On "Forever." the shell snaps denser. | shell orbits | slow push toward the limb | kit `ToonPlanet`, `Robots` | *TRAPPED ON EARTH* |
| 5 | 3D | Two robots collide on "crash" → shard burst → shards hit others ("more crashes") in a chain that wraps the shell. On "no rocket": a small rocket rises from the limb, meets the debris and turns back. | chain spreads outward from one point | follow the first collision, then pull back | shot 4 scene | *NO ROCKET* |
| **Block 2: asteroids, Mercury (shots 6-10)** | | | | | | |
| 6 | 3D | Asteroid belt arc (instanced rocks); a swarm front sweeps along it and the rocks shrink to nothing behind it. Stamp "3". | front sweeps across the line | tracking along the belt | kit `Rocks`, `Robots` | *RUN OUT OF ASTEROIDS* |
| 7 | 2D | Balance: the whole belt as a pile of rocks on one pan, the Moon on the other; the Moon's side drops hard. Label "BELT ≈ 4% OF THE MOON", tag "NASA". On "get through it fast": the pile drains with a fast tick. | pan drop on "four per cent" | slow push | new SVG `Balance` | *FOUR PER CENT* |
| 8 | 3D | Grey toon Mercury, cratered; robots peel strips off its surface that fly outward. Stamp "4". | strips peel in sequence | slow orbit | kit `ToonPlanet`, `Robots` | *TAKE APART A PLANET* |
| 9 | 3D | Wide: Sun centre, Mercury shrinking as a ring of flat panels grows around the Sun. Tag "ARMSTRONG & SANDBERG, 2013". | ring fills as Mercury shrinks | rises from side-on to top-down | shot 8 + kit `SunGlow` | *SOLAR PANELS* |
| 10 | 3D | Earth in front, the panel ring behind it eclipsing the Sun: light on Earth dims, its palette shifts to ice, frost creeps across. | light intensity falls through the line | slow push on Earth | kit `ToonPlanet` | *COLD AND DARK* |
| **Block 3: evolution, galaxy, payoff (shots 11-18)** | | | | | | |
| 11 | 2D | A flat 2D robot icon (the 3D robot drawn as SVG) splits 1 → 2 → 4 → 8 into a family tree. Stamp "5". | branches grow on the beat | slow drift down the tree | new SVG `RobotIcon`, `Tree` | *EVOLVE* |
| 12 | 2D | Zoom on one branch: a copy missing its shield part ("SAFETY CHECK" crossed out); its branch multiplies faster than its neighbours. | fast branch outgrows the rest | push into that branch | shot 11 | *SAFETY CHECK* |
| 13 | 2D | The mutant branch (amber) swallows the original branch's icons one by one. Tag "CHEN, NI & ONG, 2022". | swallowing keyed to "eating" | slow pull back | shot 12 | *EATING THE ORIGINALS* |
| 14 | 3D | Pull out from the solar system, past stars, to the whole galaxy. Rail pip 6 flips 🤯 → "6", stamp "6". | continuous pull-out | big dolly back | kit `Galaxy`, `Stars` | *THE BIG ONE* |
| 15 | 3D | Galaxy from above: an amber wave of robot eyes spreads from one star until it covers the disc. Counter "2,000,000 YEARS", tag "HART, 1975". On "a blink": a quick eyelid-blink wipe. | wave spreads through the line | slow rotation | shot 14 | *A FEW MILLION YEARS* · *A BLINK* |
| 16 | 3D | Back into our solar system: planets turning, no visitors. Dashed ghost robots appear where they "should be", then fade out. | ghosts fade on "should already be here" | descend into the system | kit `ToonPlanet`, `Stars` | *ALREADY BE HERE* |
| 17 | 3D | Empty starfield; a single small "?" in Anton on "nobody knows why". | almost nothing; stars twinkle | slow push (never still) | kit `Stars` | *NOBODY KNOWS WHY* |
| 18 | 3D | Our swarm launches from Earth and streams outward. On "something stops every robot swarm" the eyes start winking out; on "Including ours." hard cut to a frame matching frame 0 for the loop. | eyes off one by one | camera converges on the swarm test's frame-0 pose | `SwarmTest.tsx` | *INCLUDING OURS* |

Blocks: B1 shots 0-5 (6), B2 6-10 (5), B3 11-18 (8). New 2D parts: `Scope`, `Balance`, `RobotIcon`, `Tree`, countdown rail, number stamp. Everything else reuses the 3D kit.
Render: `--gl=swangle` (or `--gl=angle`; both verified identical on the cloud box, 1 Dec 2026).

## Script checks
- **Stop/Stay:** "what if" + a number (six) in the first 3 s; "No.6 = 🤯" on screen keeps number six a mystery (user, 1 Dec) until the last 20 s.
- **Feel:** every line is picturable; "your" night sky (line 2) and launches from Earth (line 4) bring it home.
- **Finish:** each consequence causes the next: robots everywhere → crowded sky → crowded orbits; they keep copying → run out of asteroids → *so* take a planet; copying → errors → evolution; copying fast → whole galaxy → *so* where are everyone else's? The 🤯 badge on frame 0 pays off in lines 15-17.
- **Send:** retell: "self-copying robots would fill the galaxy in a few million years, so the fact that alien ones aren't here is a clue." Wry line: line 13.
- **Loop:** line 18's swarm hands straight back to frame 0 (to test).

## Fact-check

Checked 1 Dec 2026 against script v2.2. Verdicts: ✓ True · **Dramatised** (speculative extreme on purpose, real science noted; CHANNEL.md pivot) · Wrong (none).

| # | Claim | Shots | Verdict | Source | Line edit |
|---|---|---|---|---|---|
| 1 | Thousands of satellites already trouble astronomers | 3 | ✓ Starlink streaks rose from 0.5% to nearly 20% of a survey telescope's twilight images (2019-21); ~4% of Hubble images (2018-21) | [Caltech ZTF](https://www.ztf.caltech.edu/new/ztf-analyzes-impact-of-starlink-satellites.html), [NPR 2025](https://www.npr.org/2025/12/07/nx-s1-5636130/satellite-reflected-light-telescope-images-hubble-starlink) | none |
| 1b | "Millions of shiny machines" | 3 | **Dramatised** (premise of the what-if) | | none |
| 2 | Collision cascade: debris makes more debris (Kessler 1978) | 5 | ✓ mechanism | [Space.com](https://space.com/kessler-syndrome-space-debris), [EarthSky](https://earthsky.org/human-world/kessler-syndrome-colliding-satellites/) | none |
| 2b | "Trapped on Earth. Forever." / "no rocket can get through" | 4-5 | **Dramatised** (user, 1 Dec): Kessler describes a slow cascade in low orbit; rockets pass through it in minutes | | keep |
| 3 | Asteroid belt ≈ 3-4% of the Moon's mass | 7 | ✓ NASA says about 4% | NASA Space Place, [Lucy/SwRI](https://lucy.swri.edu/MainBeltDensity.html) | none |
| 4 | Self-replicating robots disassembling Mercury into a solar swarm | 9 | ✓ proposed in a published study | Armstrong & Sandberg 2013, [Eternity in six hours](https://www.fhi.ox.ac.uk/wp-content/uploads/intergalactic-spreading.pdf) | none |
| 4b | "Earth goes cold and dark" | 10 | **Dramatised**: true only if the swarm intercepts most of the sunlight Earth would get | | none |
| 4c | Mercury is "full of metal"; cutaway labelled IRON CORE (drawn at 83% of the radius) | 9 | ✓ MESSENGER + radar libration: metallic core ≈2,020-2,070 km of Mercury's 2,440 km radius (~85%); sources differ on whether NASA's "85%" is by radius or volume, so the label stays "IRON CORE" with no number | [NASA Goddard 2019](https://www.nasa.gov/feature/goddard/2019/mercurys-spin-and-gravity-reveals-the-planets-inner-solid-core/), [Space.com](https://www.space.com/18643-mercury-composition.html), [Britannica](https://www.britannica.com/place/Mercury-planet/Basic-astronomical-data) | none |
| 5 | Copy errors; mutant probes could wipe out the originals | 12-13 | ✓ Chen, Ni & Ong, "Lotka-Volterra models for extraterrestrial self-replicating probes", EPJ Plus 2022: mutated probes can drive their progenitors to extinction | [arXiv 2209.14244](https://arxiv.org/abs/2209.14244v2), [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9540038) | "eating" = consuming them as resources (the model's predator-prey framing) |
| 6 | Self-replicating probes could spread across the galaxy in a few million years | 15 | ✓ Hart (1975) put the upper limit at about 2 million years; later estimates run ~10 million to ~300 million | Hart 1975 (QJRAS 16:128), [Barlow 2012](https://arxiv.org/pdf/1111.6131), [Hart-Tipler](https://EN.wikipedia.com/wiki/Hart%E2%80%93Tipler_conjecture) | on-screen: counter to "2,000,000 YEARS", tag "HART, 1975 · UPPER ESTIMATE" |
| 6b | "Their robots should already be here. They aren't. Nobody knows why." | 16-17 | ✓ the Fermi paradox as usually stated (Hart's own conclusion was that nobody else exists) | as above | none |

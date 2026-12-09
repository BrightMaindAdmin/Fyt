import {INTRO as CQ_INTRO, WithYouChose} from './cyoa/YouChose';
import {CQ02Blue, CQ02Red, CQ02_BLUE_FRAMES, CQ02_RED_FRAMES} from './cyoa/Ep02';
import {DRAFTS as CQ3D, Ep03Draft, draftFrames} from './cyoa/Ep03Drafts';
// episode 3 vote comments: real screenshots in posting order (cyoa/tools/vote_card.py half-blurs the names)
const EP3_VOTES = [{img: 'cyoa/votes/ep3_kole.png', vote: 'accept'}, {img: 'cyoa/votes/ep3_caseoh.png', vote: 'refuse'}, {img: 'cyoa/votes/ep3_unstable.png', vote: 'accept'}];
const EP3_OPTIONS: [string, string][] = [['accept', '#3FBF55'], ['refuse', '#FF4A4A']];
// hook test on hold (Stefan, 5 Dec): try ep4 with the comment board alone first; add hook={EP4_HOOK} if 2 s retention stays poor
const EP4_HOOK: [string, string] = ['THE COMMENTS\nCONTROL HIM', 'ONE BAD VOTE = DEAD'];
// episode 4 vote (TAKE KEY or KEEP AMULET): add screenshots {img, vote} when they're in
const EP4_VOTES = [{img: 'cyoa/votes/ep4_kole.png', vote: 'take key'}, {img: 'cyoa/votes/ep4_caseoh.png', vote: 'take key'}];
const EP4_OPTIONS: [string, string][] = [['take key', '#E0A92E'], ['keep amulet', '#3FA9FF']];
const EP3_WINNERS = EP3_VOTES.filter((c) => c.vote === 'accept');
import {CQ05Cold, CQ05TakeKey, CQ05_COLD_FRAMES, CQ05_MAIN_FRAMES} from './cyoa/Ep05';
import {Sequence} from 'remotion';
import {CQ06Question, CQ06_FRAMES} from './cyoa/Ep06';
import {Ep07ArtTest} from './cyoa/Ep07ArtTest';
import {Ep08ArtTest} from './cyoa/Ep08ArtTest';
import {CQ08Palace, CQ08_FRAMES} from './cyoa/Ep08';
import {CQ07Cold, CQ07Space, CQ07_COLD_FRAMES, CQ07_MAIN_FRAMES} from './cyoa/Ep07';
import {CQ04Accept, CQ04Refuse, CQ04_ACCEPT_FRAMES, CQ04_REFUSE_FRAMES} from './cyoa/Ep04';
import {CQ03Blue, CQ03Fight, CQ03_FRAMES, Ep03IntroBg, cq03BlueFrames, ep03IntroBg} from './cyoa/Ep03';
import {Doors2D, Doors2DMute, MUTE_FRAMES as CYOA01_MF} from './cyoa/Doors2D';
import {Doors3D} from './cyoa/Doors3D';
import {FRAMES as CYOA01_F} from './cyoa/shared';
import React from 'react';
import {Composition} from 'remotion';
import {Tap} from './ep01/Tap';
import {FigStill} from './ep01/FigStill';
import {Block0, BLOCK0_FRAMES} from './ep01/Block0';
import {Block1, BLOCK1_FRAMES} from './ep01/Block1';
import {Block2, BLOCK2_FRAMES} from './ep01/Block2';
import {Block3, BLOCK3_FRAMES} from './ep01/Block3';
import {Block4, BLOCK4_FRAMES} from './ep01/Block4';
import {Block5, BLOCK5_FRAMES} from './ep01/Block5';
import {Pilot, PILOT_FRAMES} from './ep01/Pilot';
import {Patent, XRay, Riso} from './ep01/Styles';
import {Block0 as E2B0, BLOCK0_FRAMES as E2B0_F} from './ep02/Block0';
import {Block1 as E2B1, BLOCK1_FRAMES as E2B1_F} from './ep02/Block1';
import {Block2 as E2B2, BLOCK2_FRAMES as E2B2_F} from './ep02/Block2';
import {Block3 as E2B3, BLOCK3_FRAMES as E2B3_F} from './ep02/Block3';
import {Block4 as E2B4, BLOCK4_FRAMES as E2B4_F} from './ep02/Block4';
import {Pilot as E2, PILOT_FRAMES as E2_F} from './ep02/Pilot';
import {Block0 as E3B0, BLOCK0_FRAMES as E3B0_F} from './ep03/Block0';
import {Block1 as E3B1, BLOCK1_FRAMES as E3B1_F} from './ep03/Block1';
import {Block2 as E3B2, BLOCK2_FRAMES as E3B2_F} from './ep03/Block2';
import {Block3 as E3B3, BLOCK3_FRAMES as E3B3_F} from './ep03/Block3';
import {Pilot as E3, PILOT_FRAMES as E3_F} from './ep03/Pilot';
import {Ep03Cover} from './ep03/Cover';
import {Block0 as E4B0, BLOCK0_FRAMES as E4B0_F} from './ep04/Block0';
import {Block1 as E4B1, BLOCK1_FRAMES as E4B1_F} from './ep04/Block1';
import {Block2 as E4B2, BLOCK2_FRAMES as E4B2_F} from './ep04/Block2';
import {Block3 as E4B3, BLOCK3_FRAMES as E4B3_F} from './ep04/Block3';
import {Pilot as E4, PILOT_FRAMES as E4_F} from './ep04/Pilot';
import {Ep01ThumbA, Ep01ThumbB} from './thumbs/Ep01Thumb';
import {StyleDark, StyleBright, STYLE_FRAMES} from './stylelab/Flat';
import {StyleDiorama} from './stylelab/Diorama';
import {Block0 as E5B0, BLOCK0_FRAMES as E5B0_F} from './ep05/Block0';
import {Block1 as E5B1, BLOCK1_FRAMES as E5B1_F} from './ep05/Block1';
import {Block2 as E5B2, BLOCK2_FRAMES as E5B2_F} from './ep05/Block2';
import {Block3 as E5B3, BLOCK3_FRAMES as E5B3_F} from './ep05/Block3';
import {Pilot as E5, PILOT_FRAMES as E5_F} from './ep05/Pilot';
import {Ep05Cover} from './ep05/Cover';
import {Ep04Cover} from './ep04/Cover';
import {RobotsProof, PROOF_FRAMES} from "./robots/Proof";
import {SwarmTest, SWARM_TEST_FRAMES} from "./ep06/SwarmTest";
import {Block1 as E6B1, BLOCK1_FRAMES as E6B1_F} from './ep06/Block1';
import {Pilot as E6, PILOT_FRAMES as E6_F} from './ep06/Pilot';
import {Block2 as E6B2, BLOCK2_FRAMES as E6B2_F} from './ep06/Block2';
import {Block3 as E6B3, BLOCK3_FRAMES as E6B3_F} from './ep06/Block3';
import {Ep06Cover} from './ep06/Cover';
import {Block1 as E7B1, BLOCK1_FRAMES as E7B1_F} from './ep07/Block1';
import {Block2 as E7B2, BLOCK2_FRAMES as E7B2_F} from './ep07/Block2';
import {Pilot as E7, PILOT_FRAMES as E7_F} from './ep07/Pilot';
import {Ep07Cover} from './ep07/Cover';
import {Silhouette, SIL_FRAMES} from './lab/Silhouette';
import {CharacterTest, CHAR_FRAMES} from './lab/CharacterTest';
import {Irn01, IRN01_FRAMES} from './toytown/Irn01';
import {VNTest, VNTestArt, VN_TEST_FRAMES} from './vn/TestScene';
import {StyleFrames as E7SF, STYLE_FRAMES as E7SF_F} from './ep07/StyleFrames';
export const Root: React.FC = () => (
  <>
  <Composition id="ep07-cover" component={Ep07Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep07-cover-guides" component={Ep07Cover} defaultProps={{guides: true}} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="vn-test" component={VNTest} durationInFrames={VN_TEST_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cyoa01-2d" component={Doors2D} durationInFrames={CYOA01_F} fps={30} width={1080} height={1920} />
  <Composition id="cyoa01-2d-mute" component={Doors2DMute} durationInFrames={CYOA01_MF} fps={30} width={1080} height={1920} />
  <Composition id="cq02-red" component={() => <WithYouChose choice="red" ep={CQ02Red} chapter="CHAPTER 2 · TREASURE" heroX={0} />} durationInFrames={CQ_INTRO + CQ02_RED_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq02-blue" component={() => <WithYouChose choice="blue" ep={CQ02Blue} chapter="CHAPTER 2 · THE BLUE DOOR" heroX={-60} />} durationInFrames={CQ_INTRO + CQ02_BLUE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq03-fight" component={() => <WithYouChose choice="fight" col="#FF4A4A" ep={CQ03Fight} chapter="CHAPTER 3 · THE FIGHT" bg={Ep03IntroBg} hud={{coins: 50, weapon: 1, armour: 1}} />} durationInFrames={CQ_INTRO + CQ03_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq03-blue-fight" component={() => <WithYouChose cold skip={12} choice="fight" col="#FF4A4A" ep={() => <CQ03Blue mode="fight" />} chapter="CHAPTER 3 · BARE HANDS" bg={ep03IntroBg(false)} />} durationInFrames={cq03BlueFrames('fight') - 12} fps={30} width={1080} height={1920} />
  <Composition id="cq03-blue-run" component={() => <WithYouChose cold skip={6} choice="run" col="#4A9BFF" ep={() => <CQ03Blue mode="run" />} chapter="CHAPTER 3 · RUN!" bg={ep03IntroBg(false)} />} durationInFrames={cq03BlueFrames('run') - 6} fps={30} width={1080} height={1920} />
  <Composition id="cq05-takekey" component={() => <>
    <Sequence durationInFrames={CQ05_COLD_FRAMES}><CQ05Cold /></Sequence>
    <Sequence from={CQ05_COLD_FRAMES}><WithYouChose cold choice="take key" col="#E0A92E" options={EP4_OPTIONS} comments={EP4_VOTES} ep={CQ05TakeKey} chapter="CHAPTER 5 · THE KEY" /></Sequence>
  </>} durationInFrames={CQ05_COLD_FRAMES + CQ05_MAIN_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq06-question" component={CQ06Question} durationInFrames={CQ06_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq07-art" component={Ep07ArtTest} durationInFrames={400} fps={30} width={1080} height={1920} />
  <Composition id="cq08-art" component={Ep08ArtTest} durationInFrames={400} fps={30} width={1080} height={1920} />
  <Composition id="cq08-palace" component={CQ08Palace} durationInFrames={CQ08_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq07-space" component={() => <>
    <Sequence durationInFrames={CQ07_COLD_FRAMES}><CQ07Cold /></Sequence>
    <Sequence from={CQ07_COLD_FRAMES}><WithYouChose cold choice="outer space" col="#6A3FB8" options={[['cowboy', '#D9822B'], ['outer space', '#6A3FB8']]} comments={[{img: 'cyoa/votes/ep6_explorer.png', vote: 'outer space'}, {img: 'cyoa/votes/ep6_zom.png', vote: 'outer space'}, {img: 'cyoa/votes/ep6_ahsan.png', vote: 'outer space'}]} ep={CQ07Space} chapter="CHAPTER 1 · OUTER SPACE" hud={{run: 2, level: 1, coins: 0}} /></Sequence>
  </>} durationInFrames={CQ07_COLD_FRAMES + CQ07_MAIN_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq04-accept" component={() => <WithYouChose cold choice="accept" col="#3FBF55" options={EP3_OPTIONS} comments={EP3_VOTES} ep={CQ04Accept} chapter="CHAPTER 4 · THE GIFTS" />} durationInFrames={CQ04_ACCEPT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq04-accept-winners" component={() => <WithYouChose cold choice="accept" col="#3FBF55" options={EP3_OPTIONS} comments={EP3_WINNERS} ep={CQ04Accept} chapter="CHAPTER 4 · THE GIFTS" />} durationInFrames={CQ04_ACCEPT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq04-refuse" component={() => <WithYouChose cold choice="refuse" col="#FF4A4A" options={EP3_OPTIONS} comments={EP3_VOTES} ep={CQ04Refuse} chapter="CHAPTER 4 · REFUSED" />} durationInFrames={CQ04_REFUSE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="cq03-draft-1" component={() => <WithYouChose cold skip={12} choice="fight" col="#FF4A4A" ep={() => <Ep03Draft n={1} />} chapter="CHAPTER 3 · BARE HANDS" />} durationInFrames={draftFrames(CQ3D[0]) - 12} fps={30} width={1080} height={1920} />
  <Composition id="cq03-draft-2" component={() => <WithYouChose cold skip={12} choice="fight" col="#FF4A4A" ep={() => <Ep03Draft n={2} />} chapter="CHAPTER 3 · BARE HANDS" />} durationInFrames={draftFrames(CQ3D[1]) - 12} fps={30} width={1080} height={1920} />
  <Composition id="cq03-draft-3" component={() => <WithYouChose cold skip={12} choice="fight" col="#FF4A4A" ep={() => <Ep03Draft n={3} />} chapter="CHAPTER 3 · BARE HANDS" />} durationInFrames={draftFrames(CQ3D[2]) - 12} fps={30} width={1080} height={1920} />
  <Composition id="cq03-draft-4" component={() => <WithYouChose cold skip={12} choice="fight" col="#FF4A4A" ep={() => <Ep03Draft n={4} />} chapter="CHAPTER 3 · BARE HANDS" />} durationInFrames={draftFrames(CQ3D[3]) - 12} fps={30} width={1080} height={1920} />
  <Composition id="cyoa01-3d" component={Doors3D} durationInFrames={CYOA01_F} fps={30} width={1080} height={1920} />
  <Composition id="toytown-irn01" component={Irn01} durationInFrames={IRN01_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="vn-test-art" component={VNTestArt} durationInFrames={VN_TEST_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="lab-character" component={CharacterTest} durationInFrames={CHAR_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="lab-silhouette" component={Silhouette} durationInFrames={SIL_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep07-style" component={E7SF} durationInFrames={E7SF_F} fps={30} width={1080} height={1920} />
  <Composition id="ep07" component={E7} durationInFrames={E7_F} fps={30} width={1080} height={1920} />
  <Composition id="ep07-b1" component={E7B1} durationInFrames={E7B1_F} fps={30} width={1080} height={1920} />
  <Composition id="ep07-b2" component={E7B2} durationInFrames={E7B2_F} fps={30} width={1080} height={1920} />
  <Composition id="ep06-cover" component={Ep06Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep06-cover-guides" component={Ep06Cover} defaultProps={{guides: true}} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep06" component={E6} durationInFrames={E6_F} fps={30} width={1080} height={1920} />
  <Composition id="ep06-b3" component={E6B3} durationInFrames={E6B3_F} fps={30} width={1080} height={1920} />
  <Composition id="ep06-b2" component={E6B2} durationInFrames={E6B2_F} fps={30} width={1080} height={1920} />
  <Composition id="ep06-b1" component={E6B1} durationInFrames={E6B1_F} fps={30} width={1080} height={1920} />
  <Composition id="ep06-swarm-test" component={SwarmTest} durationInFrames={SWARM_TEST_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="robots-proof" component={RobotsProof} durationInFrames={PROOF_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="style-dark" component={StyleDark} durationInFrames={STYLE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep04-cover" component={Ep04Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep05-cover" component={Ep05Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep05" component={E5} durationInFrames={E5_F} fps={30} width={1080} height={1920} />
  <Composition id="ep05-b3" component={E5B3} durationInFrames={E5B3_F} fps={30} width={1080} height={1920} />
  <Composition id="ep05-b2" component={E5B2} durationInFrames={E5B2_F} fps={30} width={1080} height={1920} />
  <Composition id="ep05-b1" component={E5B1} durationInFrames={E5B1_F} fps={30} width={1080} height={1920} />
  <Composition id="ep05-b0" component={E5B0} durationInFrames={E5B0_F} fps={30} width={1080} height={1920} />
  <Composition id="style-3d" component={StyleDiorama} durationInFrames={STYLE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="style-bright" component={StyleBright} durationInFrames={STYLE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep01-tap-test" component={Tap} durationInFrames={300} fps={30} width={1080} height={1920} />
  <Composition id="ep01-b0" component={Block0} durationInFrames={BLOCK0_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep01-b1" component={Block1} durationInFrames={BLOCK1_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep01-b2" component={Block2} durationInFrames={BLOCK2_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep01-b3" component={Block3} durationInFrames={BLOCK3_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep01-b4" component={Block4} durationInFrames={BLOCK4_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep01-b5" component={Block5} durationInFrames={BLOCK5_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep01" component={Pilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ep01-style-patent" component={Patent} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep01-style-xray" component={XRay} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep01-style-riso" component={Riso} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep01-fig" component={FigStill} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{band: true}} />
  <Composition id="ep01-thumb-a" component={Ep01ThumbA} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep01-thumb-b" component={Ep01ThumbB} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep02-b0" component={E2B0} durationInFrames={E2B0_F} fps={30} width={1080} height={1920} />
  <Composition id="ep02-b1" component={E2B1} durationInFrames={E2B1_F} fps={30} width={1080} height={1920} />
  <Composition id="ep02-b2" component={E2B2} durationInFrames={E2B2_F} fps={30} width={1080} height={1920} />
  <Composition id="ep02-b3" component={E2B3} durationInFrames={E2B3_F} fps={30} width={1080} height={1920} />
  <Composition id="ep02-b4" component={E2B4} durationInFrames={E2B4_F} fps={30} width={1080} height={1920} />
  <Composition id="ep02" component={E2} durationInFrames={E2_F} fps={30} width={1080} height={1920} />
  <Composition id="ep03-b0" component={E3B0} durationInFrames={E3B0_F} fps={30} width={1080} height={1920} />
  <Composition id="ep03-b1" component={E3B1} durationInFrames={E3B1_F} fps={30} width={1080} height={1920} />
  <Composition id="ep03-b2" component={E3B2} durationInFrames={E3B2_F} fps={30} width={1080} height={1920} />
  <Composition id="ep03-b3" component={E3B3} durationInFrames={E3B3_F} fps={30} width={1080} height={1920} />
  <Composition id="ep03" component={E3} durationInFrames={E3_F} fps={30} width={1080} height={1920} />
  <Composition id="ep03-cover" component={Ep03Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ep04-b0" component={E4B0} durationInFrames={E4B0_F} fps={30} width={1080} height={1920} />
  <Composition id="ep04-b1" component={E4B1} durationInFrames={E4B1_F} fps={30} width={1080} height={1920} />
  <Composition id="ep04-b2" component={E4B2} durationInFrames={E4B2_F} fps={30} width={1080} height={1920} />
  <Composition id="ep04-b3" component={E4B3} durationInFrames={E4B3_F} fps={30} width={1080} height={1920} />
  <Composition id="ep04" component={E4} durationInFrames={E4_F} fps={30} width={1080} height={1920} />
  </>
);

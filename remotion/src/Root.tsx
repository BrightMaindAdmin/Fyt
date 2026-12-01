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
import {Block0 as E4B0, BLOCK0_FRAMES as E4B0_F} from './ep04/Block0';
import {Block1 as E4B1, BLOCK1_FRAMES as E4B1_F} from './ep04/Block1';
import {Ep01ThumbA, Ep01ThumbB} from './thumbs/Ep01Thumb';
import {EveCast, EveFaces} from './ads/eve/CastSheet';
import {Opening as EveOpening, OPENING_FRAMES as EVE_OPEN_F} from './ads/eve/Opening';
import {Lives as EveLives, LIVES_FRAMES as EVE_LIVES_F} from './ads/eve/Lives';
import {Apart as EveApart, APART_FRAMES as EVE_APART_F} from './ads/eve/Apart';
import {EveBlock, EVE_FRAMES as EVE_B3_F} from './ads/eve/EveBlock';
import {Together as EveTogether, TOGETHER_FRAMES as EVE_TOG_F} from './ads/eve/Together';
import {Ad916 as EveAd916, AD_FRAMES as EVE_AD_F, CUT30_FROM as EVE_CUT30} from './ads/eve/Ad';
export const Root: React.FC = () => (
  <>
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
  <Composition id="ep04-b0" component={E4B0} durationInFrames={E4B0_F} fps={30} width={1080} height={1920} />
  <Composition id="ep04-b1" component={E4B1} durationInFrames={E4B1_F} fps={30} width={1080} height={1920} />
  <Composition id="eve-cast" component={EveCast} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="eve-916-b0" component={EveOpening} durationInFrames={EVE_OPEN_F} fps={30} width={1080} height={1920} />
  <Composition id="eve-916-b1" component={EveLives} durationInFrames={EVE_LIVES_F} fps={30} width={1080} height={1920} />
  <Composition id="eve-916-b2" component={EveApart} durationInFrames={EVE_APART_F} fps={30} width={1080} height={1920} />
  <Composition id="eve-916-b3" component={EveBlock} durationInFrames={EVE_B3_F} fps={30} width={1080} height={1920} />
  <Composition id="eve-916-b4" component={EveTogether} durationInFrames={EVE_TOG_F} fps={30} width={1080} height={1920} />
  <Composition id="eve-ad-916" component={EveAd916} durationInFrames={EVE_AD_F} fps={30} width={1080} height={1920} />
  <Composition id="eve-ad-916-30" component={EveAd916} durationInFrames={EVE_AD_F - EVE_CUT30} fps={30} width={1080} height={1920} defaultProps={{from: EVE_CUT30}} />
  <Composition id="eve-faces" component={EveFaces} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);

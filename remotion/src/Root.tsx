import React from 'react';
import {Composition} from 'remotion';
import {Tap} from './Tap';
import {FigStill} from './FigStill';
import {Block0, BLOCK0_FRAMES} from './Block0';
import {Block1, BLOCK1_FRAMES} from './Block1';
import {Block2, BLOCK2_FRAMES} from './Block2';
import {Block3, BLOCK3_FRAMES} from './Block3';
import {Block4, BLOCK4_FRAMES} from './Block4';
import {Block5, BLOCK5_FRAMES} from './Block5';
import {Pilot, PILOT_FRAMES} from './Pilot';
import {Patent, XRay, Riso} from './Styles';
export const Root: React.FC = () => (
  <>
  <Composition id="Tap" component={Tap} durationInFrames={300} fps={30} width={1080} height={1920} />
  <Composition id="Block0" component={Block0} durationInFrames={BLOCK0_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Block1" component={Block1} durationInFrames={BLOCK1_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Block2" component={Block2} durationInFrames={BLOCK2_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Block3" component={Block3} durationInFrames={BLOCK3_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Block4" component={Block4} durationInFrames={BLOCK4_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Block5" component={Block5} durationInFrames={BLOCK5_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Pilot" component={Pilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Patent" component={Patent} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="XRay" component={XRay} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Riso" component={Riso} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Fig" component={FigStill} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{band: true}} />
  </>
);

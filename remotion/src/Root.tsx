import React from 'react';
import {Composition} from 'remotion';
import {Tap} from './Tap';
import {FigStill} from './FigStill';
import {Patent, XRay, Riso} from './Styles';
export const Root: React.FC = () => (
  <>
  <Composition id="Tap" component={Tap} durationInFrames={300} fps={30} width={1080} height={1920} />
  <Composition id="Patent" component={Patent} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="XRay" component={XRay} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Riso" component={Riso} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Fig" component={FigStill} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{band: true}} />
  </>
);

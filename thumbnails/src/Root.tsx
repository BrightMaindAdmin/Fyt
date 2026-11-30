import React from 'react';
import {Composition} from 'remotion';
import {Ep02Thumb} from './Ep02Thumb';
import {Ep04Thumb} from './Ep04Thumb';

export const Root: React.FC = () => (
  <>
    <Composition id="ep02-thumb" component={Ep02Thumb} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ep04-thumb" component={Ep04Thumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);

import React from 'react';
import {Composition} from 'remotion';
import {Ep02Thumb} from './Ep02Thumb';

export const Root: React.FC = () => (
  <>
    <Composition id="ep02-thumb" component={Ep02Thumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);

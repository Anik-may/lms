import {Composition} from 'remotion';
import {ProductVideo} from './ProductVideo';
import cues from './cues.json';

export const Root = () => (
  <Composition id="ProductVideo" component={ProductVideo} width={1920} height={1080} fps={60} durationInFrames={cues.duration * 60} />
);

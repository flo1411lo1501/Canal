import React from 'react';
import {Composition} from 'remotion';
import tokens from '../brand/tokens.json';
import {Video} from './Video';
import {Thumb} from './Thumb';

const FPS = tokens.fps;

const empty = {
  slug: 'demo',
  script: {scenes: []},
  timeline: {scenes: [], total_frames: 90},
};

const range = (timeline, fromId, toId) => {
  const sc = timeline.scenes;
  const i = fromId ? sc.findIndex((s) => s.id === fromId) : 0;
  const j = toId ? sc.findIndex((s) => s.id === toId) : sc.length - 1;
  return [i, j];
};

export const Root = () => (
  <>
    <Composition
      id="Main"
      component={Video}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={90}
      defaultProps={empty}
      calculateMetadata={({props}) => ({
        durationInFrames: Math.max(1, props.timeline.total_frames),
      })}
    />
    <Composition
      id="Short"
      component={Video}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={90}
      defaultProps={{...empty, fromId: '', toId: '', caption: ''}}
      calculateMetadata={({props}) => {
        const sc = props.timeline.scenes;
        if (sc.length === 0) return {durationInFrames: 90};
        const [i, j] = range(props.timeline, props.fromId, props.toId);
        return {durationInFrames: Math.max(1, sc[j].start + sc[j].frames - sc[i].start)};
      }}
    />
    <Composition
      id="Thumb"
      component={Thumb}
      width={1280}
      height={720}
      fps={FPS}
      durationInFrames={1}
      defaultProps={{package: {thumbnail: {items: [], words: ''}}}}
    />
  </>
);

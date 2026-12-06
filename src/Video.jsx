import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import tokens from '../brand/tokens.json';
import {Scene, Caption} from './Scene';

const db = (x) => Math.pow(10, x / 20);

export const Video = ({slug, script, timeline, fromId, toId, caption}) => {
  const all = timeline.scenes;
  const i = fromId ? all.findIndex((s) => s.id === fromId) : 0;
  const j = toId ? all.findIndex((s) => s.id === toId) : all.length - 1;
  const list = all.slice(i, j + 1);
  const offset = list.length ? list[0].start : 0;
  const total = list.length ? list[list.length - 1].start + list[list.length - 1].frames - offset : 1;
  const byId = Object.fromEntries(script.scenes.map((s) => [s.id, s]));

  // Corte seco de la música 1 segundo antes de la escena marcada con music_cut.
  const cutScene = list.find((t) => byId[t.id] && byId[t.id].music_cut);
  const cutFrame = cutScene ? cutScene.start - offset - tokens.fps : null;

  const musicVolume = (f) => {
    if (cutFrame !== null && f >= cutFrame) return 0;
    const fadeIn = interpolate(f, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
    const fadeOut = interpolate(f, [total - 45, total], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return db(tokens.audio.music_db) * fadeIn * fadeOut;
  };

  return (
    <AbsoluteFill style={{backgroundColor: tokens.colors.bg}}>
      {list.map((t) => {
        const sc = byId[t.id];
        return (
          <Sequence key={t.id} from={t.start - offset} durationInFrames={t.frames}>
            <Scene scene={sc} frames={t.frames} keyAt={t.keyAt === undefined ? 8 : t.keyAt} />
            {sc.sfx && sc.sfx !== 'none' ? (
              <Audio src={staticFile('sfx/' + sc.sfx + '.mp3')} volume={db(tokens.audio.sfx_db)} />
            ) : null}
          </Sequence>
        );
      })}
      <Audio src={staticFile(slug + '/voice.wav')} startFrom={offset} />
      {script.music ? (
        <Audio
          src={staticFile('music/' + script.music)}
          loop
          loopVolumeCurveBehavior="extend"
          volume={musicVolume}
        />
      ) : null}
      {caption ? (
        <Sequence durationInFrames={60}>
          <Caption text={caption} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

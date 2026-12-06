import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import tokens from '../brand/tokens.json';
import {Cards, slotsFor} from './Scene';

const {fontFamily} = loadFont('normal', {weights: ['800'], subsets: ['latin']});
const C = tokens.colors;

// Miniatura 1280x720: máximo 3 elementos + 2 o 3 palabras. Se dibuja en coordenadas 1920x1080.
export const Thumb = ({package: pkg}) => {
  const th = pkg.thumbnail || {};
  const items = (th.items || []).slice(0, 3);
  const words = (th.words || '').toUpperCase();
  const slots = slotsFor(items.length, 1920, 1080).map((s) => ({
    ...s,
    cy: 690,
    w: Math.min(s.w, 520),
    h: Math.min(s.h, 520),
  }));
  const fs = Math.min(230, 1700 / Math.max(1, words.length * 0.7));
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <svg width={1280} height={720} viewBox="0 0 1920 1080">
        <Cards items={items} slots={slots} frame={60} fps={30} flow={false} vertical={false} />
        <text
          x={960}
          y={300}
          textAnchor="middle"
          fontFamily={fontFamily}
          fontWeight={800}
          fontSize={fs}
          fill={C.text}
        >
          {words}
        </text>
      </svg>
    </AbsoluteFill>
  );
};

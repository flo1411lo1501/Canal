import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import tokens from '../brand/tokens.json';
import {COMPONENTS} from '../brand/components';

const {fontFamily} = loadFont('normal', {weights: ['800'], subsets: ['latin']});
const C = tokens.colors;
const toneColor = (t) => (t === 'alert' ? C.alert : t === 'mech' ? C.mech : C.text);

// Movimientos de cámara: zoom lento 100% -> 107%, o paneos suaves. Siempre hay movimiento.
const CAMS = {
  zoom: {s0: 1, s1: 1.07, x0: 0, x1: 0, y0: 0, y1: 0},
  panL: {s0: 1.06, s1: 1.06, x0: 2.5, x1: -2.5, y0: 0, y1: 0},
  panR: {s0: 1.06, s1: 1.06, x0: -2.5, x1: 2.5, y0: 0, y1: 0},
  panUp: {s0: 1.06, s1: 1.06, x0: 0, x1: 0, y0: 2.5, y1: -2.5},
};

// Posiciones de las tarjetas según cuántos elementos tiene la escena (1 a 3).
export const slotsFor = (n, W, H) => {
  const m = Math.max(1, Math.min(n, 3));
  const out = [];
  if (W >= H) {
    const size = m === 1 ? 760 : m === 2 ? 600 : 450;
    for (let i = 0; i < m; i++) out.push({cx: (W / m) * (i + 0.5), cy: H * 0.46, w: size, h: size});
  } else {
    const top = 120;
    const bottom = 1460;
    const slot = (bottom - top) / m;
    const size = Math.min(W * 0.78, slot * 0.85);
    for (let i = 0; i < m; i++) out.push({cx: W / 2, cy: top + slot * (i + 0.5), w: size, h: size});
  }
  return out;
};

export const Cards = ({items, slots, frame, fps, flow, vertical}) => (
  <>
    {items.map((it, i) => {
      const sl = slots[i];
      const Comp = COMPONENTS[it.c];
      const k = spring({frame, fps, delay: 3 + i * 6, config: {damping: 12, stiffness: 140}});
      const sc = (sl.w * 0.85) / 200;
      return (
        <g key={i} transform={'translate(' + sl.cx + ' ' + sl.cy + ') scale(' + k + ')'} opacity={Math.min(1, k * 1.5)}>
          <rect x={-sl.w / 2} y={-sl.h / 2} width={sl.w} height={sl.h} rx={48} fill={C.card} />
          <g transform={'scale(' + sc + ')'}>
            <Comp tone={it.tone} sw={tokens.stroke / sc} {...(it.p || {})} />
          </g>
        </g>
      );
    })}
    {flow
      ? slots.slice(0, -1).map((a, i) => {
          const b = slots[i + 1];
          const o = interpolate(frame, [10 + i * 6, 18 + i * 6], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <g
              key={'a' + i}
              transform={'translate(' + (a.cx + b.cx) / 2 + ' ' + (a.cy + b.cy) / 2 + ') rotate(' + (vertical ? 90 : 0) + ')'}
              opacity={o}
            >
              <path
                d="M-22 -38 L18 0 L-22 38"
                fill="none"
                stroke={C.mech}
                strokeWidth={tokens.stroke}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          );
        })
      : null}
  </>
);

export const Scene = ({scene, frames, keyAt}) => {
  const frame = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const vertical = H > W;
  const cam = CAMS[scene.camera] || CAMS.zoom;
  const p = interpolate(frame, [0, Math.max(1, frames)], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: 'clamp',
  });
  const s = cam.s0 + (cam.s1 - cam.s0) * p;
  const tx = ((cam.x0 + (cam.x1 - cam.x0) * p) * W) / 100;
  const ty = ((cam.y0 + (cam.y1 - cam.y0) * p) * H) / 100;
  const items = (scene.items || []).slice(0, 3);
  const slots = slotsFor(items.length, W, H);

  // Tipografía cinética: solo la palabra clave o la cifra, sincronizada con la voz.
  const key = scene.key || '';
  const kp = spring({frame, fps, delay: keyAt, config: {damping: 14, stiffness: 160}});
  const fs = Math.min(vertical ? 120 : 150, (W * 0.88) / Math.max(1, key.length * 0.68));
  const keyTone = items[0] ? items[0].tone : 'neutral';

  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={'0 0 ' + W + ' ' + H}>
        <g
          transform={
            'translate(' + tx + ' ' + ty + ') translate(' + W / 2 + ' ' + H / 2 + ') scale(' + s + ') translate(' + -W / 2 + ' ' + -H / 2 + ')'
          }
        >
          <Cards items={items} slots={slots} frame={frame} fps={fps} flow={scene.layout === 'flow'} vertical={vertical} />
        </g>
        <text
          x={W / 2}
          y={vertical ? 1640 : H * 0.9}
          textAnchor="middle"
          fontFamily={fontFamily}
          fontWeight={800}
          fontSize={fs}
          fill={toneColor(keyTone)}
          opacity={kp}
          transform={'translate(0 ' + (1 - kp) * 30 + ')'}
        >
          {key}
        </text>
      </svg>
    </AbsoluteFill>
  );
};

// Frase gancho extra al inicio de los Shorts.
export const Caption = ({text}) => {
  const frame = useCurrentFrame();
  const {fps, width: W} = useVideoConfig();
  const k = spring({frame, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 70}}>
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.15,
          color: C.text,
          background: C.card,
          padding: '24px 36px',
          borderRadius: 32,
          textAlign: 'center',
          maxWidth: W * 0.86,
          opacity: k,
          transform: 'scale(' + (0.85 + 0.15 * k) + ')',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

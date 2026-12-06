import React from 'react';
import tokens from './tokens.json';

// Reglas de esta biblioteca (las usa también el linter de scripts/validate.py):
// - Cada componente se dibuja en una caja de 200x200 centrada en (0,0): de -100 a 100.
// - Solo se usan los colores de tokens.json. Nada de texto adentro de una ilustración.
// - Grosor de línea uniforme: Scene.jsx pasa "sw" para que se vea igual de grueso (tokens.stroke px) en cualquier tamaño.

const C = tokens.colors;
const col = (tone) => (tone === 'alert' ? C.alert : tone === 'mech' ? C.mech : C.text);
const base = (tone, sw) => ({
  stroke: col(tone),
  strokeWidth: sw || tokens.stroke,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
});

export const Lock = ({tone, sw}) => (
  <g {...base(tone, sw)}>
    <rect x="-55" y="-10" width="110" height="80" rx="14" />
    <path d="M-30 -10 V-35 a30 30 0 0 1 60 0 V-10" />
    <circle cx="0" cy="30" r="9" fill={col(tone)} />
  </g>
);

export const Battery = ({tone, sw, level = 0.5}) => (
  <g {...base(tone, sw)}>
    <rect x="-75" y="-40" width="140" height="80" rx="12" />
    <path d="M78 -14 V14" />
    <rect x="-61" y="-26" width={Math.max(4, 112 * level)} height="52" rx="6" fill={col(tone)} stroke="none" />
  </g>
);

export const Scale = ({tone, sw}) => (
  <g {...base(tone, sw)}>
    <path d="M0 -70 V60" />
    <path d="M-40 72 H40" />
    <path d="M-80 -45 H80" />
    <path d="M-80 -45 L-100 10 H-60 Z" />
    <path d="M80 -45 L60 10 H100 Z" />
  </g>
);

export const Heart = ({tone, sw}) => (
  <g {...base(tone, sw)}>
    <path d="M0 62 C-92 0 -72 -62 -30 -56 C-10 -53 0 -36 0 -30 C0 -36 10 -53 30 -56 C72 -62 92 0 0 62 Z" />
  </g>
);

export const Cell = ({tone, sw}) => (
  <g {...base(tone, sw)}>
    <circle cx="0" cy="0" r="72" />
    <circle cx="-10" cy="6" r="24" fill={col(tone)} />
    <circle cx="36" cy="-32" r="6" fill={col(tone)} />
    <circle cx="32" cy="36" r="6" fill={col(tone)} />
  </g>
);

export const Circuit = ({tone, sw}) => (
  <g {...base(tone, sw)}>
    <path d="M-80 -30 H-20 V30 H40 M40 -30 H80" />
    <circle cx="-80" cy="-30" r="10" fill={col(tone)} />
    <circle cx="40" cy="30" r="10" fill={col(tone)} />
    <circle cx="80" cy="-30" r="10" fill={col(tone)} />
  </g>
);

export const Drop = ({tone, sw}) => (
  <g {...base(tone, sw)}>
    <path d="M0 -72 C40 -22 60 8 60 30 a60 60 0 0 1 -120 0 C-60 8 -40 -22 0 -72 Z" />
  </g>
);

export const Arrow = ({tone, sw}) => (
  <g {...base(tone, sw)}>
    <path d="M-72 0 H62" />
    <path d="M26 -36 L66 0 L26 36" />
  </g>
);

// Para sumar un componente nuevo: pegá su bloque "export const ..." más arriba
// y agregalo también a esta lista.
export const COMPONENTS = {Lock, Battery, Scale, Heart, Cell, Circuit, Drop, Arrow};

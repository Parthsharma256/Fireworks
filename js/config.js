export const cw = 280;
export const ch = 196;
export const ledgey = 166;

export const palettes = {
  multi: ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff', '#ffffff'],
  gold: ['#fff3b0', '#ffd166', '#ff9f1c', '#ffffff'],
  red: ['#ff3b30', '#ff6b6b', '#ffd166', '#ffffff'],
  cyan: ['#4cc9f0', '#72efdd', '#90e0ef', '#ffffff'],
  lime: ['#80ed99', '#38b000', '#d9ed92', '#ffffff'],
  pink: ['#ff70a6', '#ff9770', '#ffccd5', '#ffffff'],
};

export const state = {
  curtool: 'light',
  curcol: 'multi',
  curshape: 'star',
  windval: 1,
  dudpct: 10,
  sfxon: true,
  tick: 0,
  shakepow: 0,
  skyflash: 0,
  props: [],
  fuses: [],
  shells: [],
  sparks: [],
  smokes: [],
  scorches: [],
  stars: [],
  buildings: [],
};

export function pickcol(mix) {
  const p = palettes[mix] || palettes.multi;
  return p[Math.floor(Math.random() * p.length)];
}

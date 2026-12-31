import { ledgey, state } from './config.js';
import { resetpigeon } from './scene.js';

export function savestate() {
  try {
    localStorage.setItem(
      'fireworks_v1',
      JSON.stringify({
        props: state.props.map((p) => ({ type: p.type, x: p.x, y: p.y, col: p.col, shape: p.shape })),
        fuses: state.fuses.map((f) => f.pts),
        wind: state.windval,
        dud: state.dudpct,
      })
    );
  } catch (e) {}
}

export function loadstarter(setstatus) {
  state.props = [
    { type: 'rocket', x: 64, y: ledgey, col: 'multi', shape: 'star', state: 'ready', timer: 0 },
    { type: 'fountain', x: 112, y: ledgey, col: 'gold', shape: 'star', state: 'ready', timer: 0 },
    { type: 'mortar', x: 152, y: ledgey, col: 'cyan', shape: 'ring', state: 'ready', timer: 0 },
    { type: 'chakri', x: 194, y: ledgey, col: 'multi', shape: 'star', state: 'ready', timer: 0 },
    { type: 'roman', x: 228, y: ledgey, col: 'pink', shape: 'star', state: 'ready', timer: 0 },
  ];
  state.fuses = [
    {
      pts: [
        { x: 64, y: ledgey },
        { x: 88, y: ledgey + 2 },
        { x: 112, y: ledgey },
        { x: 132, y: ledgey + 2 },
        { x: 152, y: ledgey },
      ],
      lit: false,
      burn: 0,
    },
  ];
  state.scorches = [];
  resetpigeon();
  setstatus('loaded starter rooftop');
  savestate();
}

export function loadfinale(setstatus) {
  state.props = [
    { type: 'roman', x: 44, y: ledgey, col: 'red', shape: 'star', state: 'ready', timer: 0 },
    { type: 'rocket', x: 74, y: ledgey, col: 'gold', shape: 'willow', state: 'ready', timer: 0 },
    { type: 'fountain', x: 104, y: ledgey, col: 'gold', shape: 'star', state: 'ready', timer: 0 },
    { type: 'mortar', x: 138, y: ledgey, col: 'multi', shape: 'smiley', state: 'ready', timer: 0 },
    { type: 'fountain', x: 172, y: ledgey, col: 'cyan', shape: 'star', state: 'ready', timer: 0 },
    { type: 'rocket', x: 204, y: ledgey, col: 'pink', shape: 'heart', state: 'ready', timer: 0 },
    { type: 'mortar', x: 236, y: ledgey, col: 'lime', shape: 'chaos', state: 'ready', timer: 0 },
  ];
  state.fuses = [
    {
      pts: [
        { x: 44, y: ledgey },
        { x: 74, y: ledgey + 2 },
        { x: 104, y: ledgey },
        { x: 138, y: ledgey + 2 },
        { x: 172, y: ledgey },
        { x: 204, y: ledgey + 2 },
        { x: 236, y: ledgey },
      ],
      lit: false,
      burn: 0,
    },
  ];
  setstatus('loaded finale!! hit light all!!', true);
  savestate();
}

export function loadstate() {
  try {
    const raw = localStorage.getItem('fireworks_v1');
    if (raw) {
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.props)) {
        state.props = d.props.map((p) => ({ ...p, state: 'ready', timer: 0 }));
        state.fuses = (d.fuses || []).map((pts) => ({ pts, lit: false, burn: 0 }));
        if (typeof d.wind === 'number') state.windval = d.wind;
        if (typeof d.dud === 'number') state.dudpct = d.dud;
        return true;
      }
    }
  } catch (e) {}
  return false;
}

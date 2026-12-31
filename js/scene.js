import { cw, ledgey, state } from './config.js';

export function initscene() {
  state.stars = [];
  for (let i = 0; i < 52; i++) {
    state.stars.push({
      x: Math.floor(Math.random() * cw),
      y: Math.floor(Math.random() * 112),
      p: Math.random() * 6.28,
    });
  }

  state.buildings = [
    { x: 4, w: 34, h: 52, wins: [] },
    { x: 40, w: 42, h: 66, wins: [] },
    { x: 85, w: 30, h: 46, wins: [] },
    { x: 118, w: 46, h: 72, wins: [] },
    { x: 168, w: 38, h: 58, wins: [] },
    { x: 210, w: 44, h: 64, wins: [] },
    { x: 256, w: 24, h: 48, wins: [] },
  ];

  state.buildings.forEach((b) => {
    for (let wy = ledgey - b.h + 6; wy < ledgey - 10; wy += 9) {
      for (let wx = b.x + 4; wx < b.x + b.w - 6; wx += 7) {
        b.wins.push({ x: wx, y: wy, on: Math.random() < 0.28, angry: false });
      }
    }
  });
}

export function resetpigeon() {
  state.pigeon = { x: 232, y: 125, vx: 0, vy: 0, scared: false, gone: false };
}

export function addnoise(amt, setstatus) {
  state.noiselevel += amt;
  if (!state.pigeon.scared && amt >= 4) {
    state.pigeon.scared = true;
    state.pigeon.vx = -1.3;
    state.pigeon.vy = -1.2;
    if (setstatus) setstatus('u scared the pigeon off the antenna lol');
  }
  if (state.noiselevel > 28 && state.complainttimer <= 0) {
    state.noiselevel = 10;
    state.complainttimer = 150;
    const b = state.buildings[1 + Math.floor(Math.random() * 4)];
    const w = b.wins[Math.floor(Math.random() * b.wins.length)];
    if (w) {
      w.on = true;
      w.angry = true;
      state.complaintx = Math.max(36, Math.min(cw - 44, w.x));
      state.complainty = w.y - 6;
    }
    const msgs = ['bro its 2am!!', 'shhhh!!', 'my dog is barking!!', 'go to sleep!!'];
    state.complaintmsg = msgs[Math.floor(Math.random() * msgs.length)];
  }
}

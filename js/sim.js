import { cw, ch, ledgey, state, pickcol } from './config.js';
import { playboom, playwhistle, playhiss } from './audio.js';
import { addnoise } from './scene.js';

export function spawnexplosion(x, y, colmix, shape, big, setstatus) {
  const cnt = big ? 76 : 48;
  state.skyflash = Math.min(0.55, state.skyflash + (big ? 0.35 : 0.2));
  state.shakepow = Math.min(8, state.shakepow + (big ? 5 : 2.5));
  playboom(big ? 2 : 1);
  addnoise(big ? 8 : 4, setstatus);

  for (let i = 0; i < 5; i++) {
    state.smokes.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.15 - Math.random() * 0.15,
      life: 36 + Math.random() * 20,
    });
  }

  if (shape === 'smiley') {
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      state.sparks.push({ x, y, vx: Math.cos(a) * 1.7, vy: Math.sin(a) * 1.7, col: '#ffd166', life: 48, g: 0.015, trail: true });
    }
    state.sparks.push({ x: x - 5, y: y - 4, vx: -0.35, vy: -0.3, col: '#ffffff', life: 52, g: 0.01, trail: false });
    state.sparks.push({ x: x + 5, y: y - 4, vx: 0.35, vy: -0.3, col: '#ffffff', life: 52, g: 0.01, trail: false });
    for (let i = -3; i <= 3; i++) {
      const a = Math.PI * 0.5 + i * 0.22;
      state.sparks.push({ x, y, vx: Math.cos(a) * 0.95, vy: Math.sin(a) * 0.95, col: '#ff4d6d', life: 50, g: 0.012, trail: false });
    }
    return;
  }

  if (shape === 'heart') {
    for (let i = 0; i < 36; i++) {
      const t = (i / 36) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      state.sparks.push({ x, y, vx: hx * 0.11, vy: hy * 0.11, col: pickcol(colmix), life: 52 + Math.random() * 12, g: 0.016, trail: true });
    }
    return;
  }

  for (let i = 0; i < cnt; i++) {
    const a = shape === 'ring' ? (i / cnt) * Math.PI * 2 : Math.random() * Math.PI * 2;
    let spd = shape === 'ring' ? (big ? 2.2 : 1.7) : 0.5 + Math.random() * (big ? 2.7 : 2.0);
    if (shape === 'willow') spd *= 0.85;
    state.sparks.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      col: shape === 'willow' ? '#ffd166' : pickcol(colmix),
      life: (shape === 'willow' ? 68 : 42) + Math.floor(Math.random() * 24),
      g: shape === 'willow' ? 0.042 : 0.028,
      trail: shape === 'willow' || Math.random() > 0.45,
      crackle: big && Math.random() < 0.25,
    });
  }
}

export function igniteprop(p, setstatus) {
  if (p.state === 'lit' || p.state === 'spent') return;
  if (Math.random() * 100 < state.dudpct && p.state !== 'dud') {
    p.state = 'dud';
    playhiss(0.18, 0.05);
    for (let i = 0; i < 5; i++) {
      state.smokes.push({ x: p.x, y: p.y - 6, vx: (Math.random() - 0.5) * 0.4, vy: -0.35, life: 30 });
    }
    if (setstatus) setstatus('oof that one was a dud lol (click again)');
    return;
  }
  p.state = 'lit';
  p.timer = p.type === 'fountain' ? 140 : (p.type === 'chakri' ? 130 : (p.type === 'roman' ? 90 : 12));
  p.shots = p.type === 'roman' ? 5 : 1;
  p.cx = p.x;
  p.cvx = (Math.random() > 0.5 ? 1 : -1) * 1.4;
  playhiss(0.14, 0.04);
  if (p.type === 'rocket' || p.type === 'mortar') {
    p.timer = 8;
  }
}

export function ignitefuseat(x, y) {
  let hit = false;
  for (const f of state.fuses) {
    for (const pt of f.pts) {
      if (Math.hypot(pt.x - x, pt.y - y) < 12) {
        if (!f.lit) {
          f.lit = true;
          f.burn = 0;
          hit = true;
          playhiss(0.2, 0.035);
        }
      }
    }
  }
  return hit;
}

export function launchall(setstatus) {
  let n = 0;
  for (const f of state.fuses) {
    if (!f.lit) {
      f.lit = true;
      f.burn = 0;
      n++;
    }
  }
  for (const p of state.props) {
    if (p.state === 'ready' || p.state === 'dud') {
      igniteprop(p, setstatus);
      n++;
    }
  }
  if (n > 0) setstatus('lit everything!! stand back!!', true);
  else setstatus('nothing left to light, hit re-arm!');
}

export function rearmledge(setstatus) {
  for (const p of state.props) {
    p.state = 'ready';
    p.timer = 0;
  }
  for (const f of state.fuses) {
    f.lit = false;
    f.burn = 0;
  }
  setstatus('re-armed everything on the ledge!');
}

export function updatesim(setstatus) {
  state.tick++;
  if (state.skyflash > 0) state.skyflash = Math.max(0, state.skyflash - 0.02);
  if (state.shakepow > 0.1) state.shakepow *= 0.84;
  else state.shakepow = 0;
  if (state.noiselevel > 0) state.noiselevel = Math.max(0, state.noiselevel - 0.05);
  if (state.complainttimer > 0) state.complainttimer--;

  if (state.pigeon.scared && !state.pigeon.gone) {
    state.pigeon.x += state.pigeon.vx;
    state.pigeon.y += state.pigeon.vy + Math.sin(state.tick * 0.4) * 0.3;
    if (state.pigeon.x < -12 || state.pigeon.y < -12) state.pigeon.gone = true;
  }

  for (const f of state.fuses) {
    if (f.lit && f.pts.length > 1) {
      f.burn += 0.045;
      const idx = Math.min(f.pts.length - 1, Math.floor(f.burn * (f.pts.length - 1)));
      const pt = f.pts[idx];
      if (state.tick % 2 === 0) {
        state.sparks.push({ x: pt.x, y: pt.y, vx: (Math.random() - 0.5) * 1.2, vy: -0.8 - Math.random() * 0.8, col: '#ffd166', life: 12, g: 0.06, trail: false });
      }
      for (const p of state.props) {
        if ((p.state === 'ready' || p.state === 'dud') && Math.hypot(p.x - pt.x, p.y - pt.y) < 10) {
          igniteprop(p, setstatus);
        }
      }
      if (f.burn >= 1) {
        f.lit = false;
        f.burn = 1;
      }
    }
  }

  for (const p of state.props) {
    if (p.state !== 'lit') continue;
    p.timer--;
    if (p.type === 'rocket' && p.timer <= 0) {
      p.state = 'spent';
      state.scorches.push(p.x);
      playwhistle();
      state.shells.push({ x: p.x, y: p.y - 10, vx: (Math.random() - 0.5) * 0.6 + state.windval * 0.04, vy: -3.5 - Math.random() * 0.7, col: p.col, shape: p.shape, big: false, life: 36 + Math.floor(Math.random() * 14) });
    } else if (p.type === 'mortar' && p.timer <= 0) {
      p.state = 'spent';
      state.scorches.push(p.x);
      playboom(1);
      state.shells.push({ x: p.x, y: p.y - 8, vx: (Math.random() - 0.5) * 0.3, vy: -4.1 - Math.random() * 0.5, col: p.col, shape: p.shape, big: true, life: 38 + Math.floor(Math.random() * 10) });
    } else if (p.type === 'fountain') {
      if (state.tick % 2 === 0) {
        for (let k = 0; k < 3; k++) {
          state.sparks.push({ x: p.x, y: p.y - 8, vx: (Math.random() - 0.5) * 1.3 + state.windval * 0.04, vy: -2.0 - Math.random() * 1.6, col: pickcol(p.col), life: 26 + Math.random() * 16, g: 0.06, trail: false });
        }
      }
      if (state.tick % 16 === 0) playhiss(0.14, 0.03);
      if (p.timer <= 0) { p.state = 'spent'; state.scorches.push(p.x); }
    } else if (p.type === 'chakri') {
      p.cx += p.cvx;
      if (p.cx < 20 || p.cx > cw - 20) p.cvx *= -1;
      for (let k = 0; k < 2; k++) {
        const a = state.tick * 0.6 + k * 3.14;
        state.sparks.push({ x: p.cx, y: ledgey - 3, vx: Math.cos(a) * 2.0, vy: Math.sin(a) * 0.8 - 0.5, col: pickcol(p.col), life: 18 + Math.random() * 10, g: 0.04, trail: false });
      }
      if (state.tick % 14 === 0) playhiss(0.12, 0.035);
      if (p.timer <= 0) { p.state = 'spent'; state.scorches.push(Math.round(p.cx)); }
    } else if (p.type === 'roman') {
      if (p.timer % 16 === 0 && p.shots > 0) {
        p.shots--;
        playhiss(0.08, 0.04);
        state.shells.push({ x: p.x, y: p.y - 12, vx: (Math.random() - 0.5) * 1.2, vy: -3.1 - Math.random() * 0.6, col: p.col, shape: 'ring', big: false, life: 28 + Math.floor(Math.random() * 10) });
      }
      if (p.timer <= 0) { p.state = 'spent'; state.scorches.push(p.x); }
    }
  }

  for (let i = state.shells.length - 1; i >= 0; i--) {
    const s = state.shells[i];
    s.x += s.vx + state.windval * 0.015;
    s.y += s.vy;
    s.vy += 0.045;
    s.life--;
    if (state.tick % 2 === 0) {
      state.sparks.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 0.3, vy: 0.3, col: '#ffd166', life: 12, g: 0.02, trail: false });
    }
    if (s.life <= 0 || s.vy >= 0.2) {
      spawnexplosion(s.x, s.y, s.col, s.shape, s.big, setstatus);
      state.shells.splice(i, 1);
    }
  }

  for (let i = state.sparks.length - 1; i >= 0; i--) {
    const sp = state.sparks[i];
    sp.x += sp.vx + state.windval * 0.012;
    sp.y += sp.vy;
    sp.vx *= 0.985;
    sp.vy += sp.g;
    sp.life--;
    if (sp.crackle && sp.life === 8) {
      for (let k = 0; k < 4; k++) {
        const a = Math.random() * 6.28;
        state.sparks.push({ x: sp.x, y: sp.y, vx: Math.cos(a) * 1.1, vy: Math.sin(a) * 1.1, col: '#ffffff', life: 10, g: 0.03, trail: false });
      }
      playhiss(0.05, 0.03);
    }
    if (sp.life <= 0 || sp.y > ch) state.sparks.splice(i, 1);
  }

  for (let i = state.smokes.length - 1; i >= 0; i--) {
    const sm = state.smokes[i];
    sm.x += sm.vx + state.windval * 0.02;
    sm.y += sm.vy;
    sm.life--;
    if (sm.life <= 0) state.smokes.splice(i, 1);
  }
}

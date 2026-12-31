import { cw, ch, ledgey, state } from './config.js';

export function drawframe(ctx) {
  const sx = state.shakepow ? Math.round((Math.random() - 0.5) * state.shakepow) : 0;
  const sy = state.shakepow ? Math.round((Math.random() - 0.5) * state.shakepow) : 0;
  ctx.save();
  ctx.translate(sx, sy);

  const fl = Math.floor(state.skyflash * 60);
  ctx.fillStyle = `rgb(${8 + fl},${11 + fl},${26 + fl})`;
  ctx.fillRect(0, 0, cw, ch);

  for (const s of state.stars) {
    if (Math.sin(state.tick * 0.05 + s.p) > -0.4) {
      ctx.fillStyle = '#dce6ff';
      ctx.fillRect(s.x, s.y, 1, 1);
    }
  }

  ctx.fillStyle = '#fff3b0';
  ctx.fillRect(236, 18, 12, 12);
  ctx.fillRect(238, 16, 8, 16);
  ctx.fillRect(234, 20, 16, 8);
  ctx.fillStyle = `rgb(${8 + fl},${11 + fl},${26 + fl})`;
  ctx.fillRect(233, 17, 10, 10);

  for (const b of state.buildings) {
    ctx.fillStyle = '#12182b';
    ctx.fillRect(b.x, ledgey - b.h, b.w, b.h);
    ctx.fillStyle = '#1d2540';
    ctx.fillRect(b.x, ledgey - b.h, b.w, 2);
    for (const w of b.wins) {
      if (w.on) {
        ctx.fillStyle = w.angry ? '#ff595e' : '#ffe066';
        ctx.fillRect(w.x, w.y, 3, 4);
      }
    }
  }
  ctx.fillStyle = '#252b3b';
  ctx.fillRect(228, 126, 2, 40);
  ctx.fillRect(222, 128, 14, 1);
  ctx.fillRect(225, 133, 8, 1);
  if (!state.pigeon.gone) {
    const px = Math.round(state.pigeon.x);
    const py = Math.round(state.pigeon.y);
    ctx.fillStyle = '#b0bac9';
    ctx.fillRect(px, py, 4, 3);
    ctx.fillRect(px - 1, py - 1, 2, 2);
    if (state.pigeon.scared && (state.tick & 4)) {
      ctx.fillRect(px + 1, py - 3, 3, 2);
    }
  }

  if (state.complainttimer > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(state.complaintx - 32, state.complainty - 11, 74, 11);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 7px monospace';
    ctx.fillText(state.complaintmsg, state.complaintx - 29, state.complainty - 3);
  }


  ctx.fillStyle = '#3c3f4a';
  ctx.fillRect(0, ledgey, cw, ch - ledgey);
  ctx.fillStyle = '#5a5f70';
  ctx.fillRect(0, ledgey, cw, 3);
  ctx.fillStyle = '#282a32';
  for (let bx = 0; bx < cw; bx += 16) ctx.fillRect(bx, ledgey + 3, 1, ch - ledgey);
  for (const sc of state.scorches) {
    ctx.fillStyle = '#18191f';
    ctx.fillRect(sc - 4, ledgey, 8, 3);
  }
  for (const f of state.fuses) {
    for (let i = 0; i < f.pts.length - 1; i++) {
      const p0 = f.pts[i];
      const p1 = f.pts[i + 1];
      const steps = Math.max(Math.abs(p1.x - p0.x), Math.abs(p1.y - p0.y));
      for (let k = 0; k <= steps; k++) {
        const fx = Math.round(p0.x + (p1.x - p0.x) * (k / Math.max(1, steps)));
        const fy = Math.round(p0.y + (p1.y - p0.y) * (k / Math.max(1, steps)));
        ctx.fillStyle = f.burn >= 1 ? '#222' : '#d4c29a';
        ctx.fillRect(fx, fy, 2, 2);
      }
    }
  }

  for (const p of state.props) {
    const x = p.type === 'chakri' && p.state === 'lit' ? Math.round(p.cx) : p.x;
    const y = p.y;
    if (p.state === 'spent') continue;
    if (p.type === 'rocket') {
      ctx.fillStyle = '#4a8f68';
      ctx.fillRect(x - 2, y - 7, 5, 7);
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(x, y - 12, 1, 7);
      ctx.fillStyle = '#d93829';
      ctx.fillRect(x - 2, y - 17, 5, 6);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(x - 1, y - 19, 3, 2);
    } else if (p.type === 'fountain') {
      ctx.fillStyle = '#264653';
      ctx.fillRect(x - 4, y - 5, 8, 5);
      ctx.fillStyle = '#2a9d8f';
      ctx.fillRect(x - 3, y - 9, 6, 4);
      ctx.fillStyle = '#ffbe0b';
      ctx.fillRect(x - 1, y - 11, 2, 2);
    } else if (p.type === 'chakri') {
      ctx.fillStyle = '#e9c46a';
      ctx.fillRect(x - 3, y - 5, 6, 5);
      ctx.fillStyle = '#b82222';
      ctx.fillRect(x - 1, y - 4, 2, 3);
    } else if (p.type === 'roman') {
      ctx.fillStyle = '#457b9d';
      ctx.fillRect(x - 2, y - 13, 4, 13);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(x - 2, y - 10, 4, 2);
      ctx.fillRect(x - 2, y - 5, 4, 2);
    } else if (p.type === 'mortar') {
      ctx.fillStyle = '#222222';
      ctx.fillRect(x - 5, y - 2, 10, 2);
      ctx.fillStyle = '#444857';
      ctx.fillRect(x - 3, y - 12, 6, 10);
      ctx.fillStyle = '#111111';
      ctx.fillRect(x - 2, y - 12, 4, 2);
    }
    if (p.state === 'dud') {
      ctx.fillStyle = '#cccccc';
      ctx.fillRect(x - 1, y - 21, 3, 1);
    }
  }

  for (const sm of state.smokes) {
    if ((sm.life & 1) === 0) {
      ctx.fillStyle = '#6c758d';
      ctx.fillRect(Math.round(sm.x), Math.round(sm.y), 2, 2);
    }
  }

  for (const s of state.shells) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
  }

  for (const sp of state.sparks) {
    ctx.fillStyle = sp.life < 8 && (state.tick & 1) ? '#ffffff' : sp.col;
    ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.life > 32 ? 2 : 1, sp.life > 32 ? 2 : 1);
  }


  ctx.restore();
  if (state.tick % 10 === 0) {
    document.getElementById('scnt').textContent = state.sparks.length + ' SPARKS';
  }
}

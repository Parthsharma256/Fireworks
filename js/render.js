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

  ctx.restore();
  if (state.tick % 10 === 0) {
    document.getElementById('scnt').textContent = state.sparks.length + ' SPARKS';
  }
}

import { cw, ch, ledgey, state } from './config.js';
import { initscene } from './scene.js';
import { spawnexplosion, igniteprop, ignitefuseat, updatesim } from './sim.js';
import { drawframe } from './render.js';

const cvs = document.getElementById('skycvs');
const ctx = cvs.getContext('2d');
ctx.imageSmoothingEnabled = false;

function setstatus(txt) {
  document.getElementById('smsg').textContent = txt;
}

function cvspt(ev) {
  const r = cvs.getBoundingClientRect();
  return {
    x: Math.round((ev.clientX - r.left) * (cw / r.width)),
    y: Math.round((ev.clientY - r.top) * (ch / r.height)),
  };
}

let drawingfuse = null;
cvs.addEventListener('pointerdown', (ev) => {
  if (ev.button === 2) return;
  const pt = cvspt(ev);
  if (state.curtool === 'fuse') {
    drawingfuse = { pts: [{ x: pt.x, y: Math.max(ledgey - 2, Math.min(ledgey + 12, pt.y)) }], lit: false, burn: 0 };
    state.fuses.push(drawingfuse);
    cvs.setPointerCapture(ev.pointerId);
    return;
  }
  if (state.curtool === 'light') {
    let hit = ignitefuseat(pt.x, pt.y);
    for (const p of state.props) {
      if (Math.hypot(p.x - pt.x, p.y - 6 - pt.y) < 14) {
        igniteprop(p, setstatus);
        hit = true;
      }
    }
    if (!hit && pt.y < ledgey - 10) {
      spawnexplosion(pt.x, pt.y, state.curcol, state.curshape, false);
      setstatus('boom!!');
    }
    return;
  }
  if (state.curtool === 'erase') {
    const idx = state.props.findIndex((p) => Math.hypot(p.x - pt.x, p.y - 6 - pt.y) < 16);
    if (idx >= 0) {
      const gone = state.props.splice(idx, 1)[0];
      setstatus('removed ' + gone.type);
    } else {
      const fi = state.fuses.findIndex((f) => f.pts.some((q) => Math.hypot(q.x - pt.x, q.y - pt.y) < 12));
      if (fi >= 0) { state.fuses.splice(fi, 1); setstatus('removed fuse'); }
    }
    return;
  }
  const px = Math.max(18, Math.min(cw - 18, pt.x));
  state.props.push({ type: state.curtool, x: px, y: ledgey, col: state.curcol, shape: state.curshape, state: 'ready', timer: 0 });
  if (state.props.length > 28) state.props.shift();
  setstatus('put a ' + state.curtool + ' on the ledge');
});

cvs.addEventListener('pointermove', (ev) => {
  if (!drawingfuse) return;
  const pt = cvspt(ev);
  const last = drawingfuse.pts[drawingfuse.pts.length - 1];
  const fy = Math.max(ledgey - 2, Math.min(ledgey + 12, pt.y));
  if (Math.hypot(pt.x - last.x, fy - last.y) >= 8) {
    drawingfuse.pts.push({ x: Math.max(8, Math.min(cw - 8, pt.x)), y: fy });
  }
});

cvs.addEventListener('pointerup', () => {
  if (drawingfuse) {
    if (drawingfuse.pts.length < 2) state.fuses.pop();
    else { setstatus('wired fuse!!'); }
    drawingfuse = null;
  }
});

cvs.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  const pt = cvspt(ev);
  const idx = state.props.findIndex((p) => Math.hypot(p.x - pt.x, p.y - 6 - pt.y) < 16);
  if (idx >= 0) {
    state.props.splice(idx, 1);
    setstatus('removed it');
  }
});

document.querySelectorAll('#toolgrid .tbtn').forEach((b) => {
  b.addEventListener('click', () => {
    state.curtool = b.dataset.tool;
    document.querySelectorAll('#toolgrid .tbtn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    setstatus('using ' + state.curtool);
  });
});

document.querySelectorAll('#colchips .chip').forEach((b) => {
  b.addEventListener('click', () => {
    state.curcol = b.dataset.col;
    document.querySelectorAll('#colchips .chip').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    setstatus('color: ' + state.curcol);
  });
});

document.querySelectorAll('#shapechips .chip').forEach((b) => {
  b.addEventListener('click', () => {
    state.curshape = b.dataset.shape;
    document.querySelectorAll('#shapechips .chip').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    setstatus('burst: ' + state.curshape);
  });
});

function loop() {
  updatesim(setstatus);
  drawframe(ctx);
  requestAnimationFrame(loop);
}

window.onload = function () {
  initscene();
  setstatus('place fireworks on the ledge and light them!!');
  loop();
};

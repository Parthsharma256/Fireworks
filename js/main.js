import { cw, ch, ledgey, state } from './config.js';
import { initscene } from './scene.js';
import { spawnexplosion, igniteprop, updatesim } from './sim.js';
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

cvs.addEventListener('pointerdown', (ev) => {
  if (ev.button === 2) return;
  const pt = cvspt(ev);
  if (state.curtool === 'light') {
    let hit = false;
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
    }
    return;
  }
  const px = Math.max(18, Math.min(cw - 18, pt.x));
  state.props.push({ type: state.curtool, x: px, y: ledgey, col: state.curcol, shape: state.curshape, state: 'ready', timer: 0 });
  if (state.props.length > 28) state.props.shift();
  setstatus('put a ' + state.curtool + ' on the ledge');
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

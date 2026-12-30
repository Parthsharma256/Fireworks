import { cw, ch, ledgey, state } from './config.js';
import { initscene } from './scene.js';
import { spawnexplosion, updatesim } from './sim.js';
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
  if (pt.y < ledgey - 10) {
    spawnexplosion(pt.x, pt.y, state.curcol, state.curshape, false);
    setstatus('boom!!');
  }
});

function loop() {
  updatesim();
  drawframe(ctx);
  requestAnimationFrame(loop);
}

window.onload = function () {
  initscene();
  setstatus('click the night sky to test bursts!!');
  loop();
};

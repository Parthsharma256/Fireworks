import { cw, ch, ledgey, state } from './config.js';

const cvs = document.getElementById('skycvs');
const ctx = cvs.getContext('2d');
ctx.imageSmoothingEnabled = false;

function drawshell() {
  ctx.fillStyle = '#080b1a';
  ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = '#3c3f4a';
  ctx.fillRect(0, ledgey, cw, ch - ledgey);
  ctx.fillStyle = '#5a5f70';
  ctx.fillRect(0, ledgey, cw, 3);
}

function loop() {
  state.tick++;
  drawshell();
  if (state.tick % 10 === 0) {
    document.getElementById('scnt').textContent = state.sparks.length + ' SPARKS';
  }
  requestAnimationFrame(loop);
}

window.onload = function () {
  document.getElementById('smsg').textContent = 'rooftop canvas ready!!';
  loop();
};

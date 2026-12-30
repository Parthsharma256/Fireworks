import { state } from './config.js';
import { initscene } from './scene.js';
import { drawframe } from './render.js';

const cvs = document.getElementById('skycvs');
const ctx = cvs.getContext('2d');
ctx.imageSmoothingEnabled = false;

function loop() {
  state.tick++;
  drawframe(ctx);
  requestAnimationFrame(loop);
}

window.onload = function () {
  initscene();
  document.getElementById('smsg').textContent = 'rooftop skyline ready!!';
  loop();
};

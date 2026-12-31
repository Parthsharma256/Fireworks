import { cw, ch, ledgey, state } from './config.js';
import { initscene } from './scene.js';
import { spawnexplosion, igniteprop, ignitefuseat, launchall, rearmledge, updatesim } from './sim.js';
import { drawframe } from './render.js';
import { playwhistle } from './audio.js';
import { loadstarter, loadfinale, savestate, loadstate, copyshare, savepng } from './presets.js';

const cvs = document.getElementById('skycvs');
const ctx = cvs.getContext('2d');
ctx.imageSmoothingEnabled = false;

let flashid = null;
function setstatus(txt, flash) {
  document.getElementById('smsg').textContent = txt;
  if (flash) {
    const sb = document.getElementById('sbar');
    sb.classList.add('flash');
    clearTimeout(flashid);
    flashid = setTimeout(() => sb.classList.remove('flash'), 260);
  }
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
      spawnexplosion(pt.x, pt.y, state.curcol, state.curshape, false, setstatus);
      setstatus('boom!!');
    }
    return;
  }
  if (state.curtool === 'erase') {
    const idx = state.props.findIndex((p) => Math.hypot(p.x - pt.x, p.y - 6 - pt.y) < 16);
    if (idx >= 0) {
      const gone = state.props.splice(idx, 1)[0];
      setstatus('removed ' + gone.type); savestate();
    } else {
      const fi = state.fuses.findIndex((f) => f.pts.some((q) => Math.hypot(q.x - pt.x, q.y - pt.y) < 12));
      if (fi >= 0) { state.fuses.splice(fi, 1); setstatus('removed fuse'); savestate(); }
    }
    return;
  }
  const px = Math.max(18, Math.min(cw - 18, pt.x));
  state.props.push({ type: state.curtool, x: px, y: ledgey, col: state.curcol, shape: state.curshape, state: 'ready', timer: 0 });
  if (state.props.length > 28) state.props.shift();
  setstatus('put a ' + state.curtool + ' on the ledge');
  savestate();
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
    else { setstatus('wired fuse!!'); savestate(); }
    drawingfuse = null;
  }
});

cvs.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  const pt = cvspt(ev);
  const idx = state.props.findIndex((p) => Math.hypot(p.x - pt.x, p.y - 6 - pt.y) < 16);
  if (idx >= 0) {
    state.props.splice(idx, 1);
    setstatus('removed it'); savestate();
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

document.getElementById('slwind').addEventListener('input', (ev) => {
  state.windval = parseInt(ev.target.value, 10);
  document.getElementById('lblwind').textContent = state.windval;
  savestate();
});

document.getElementById('sldud').addEventListener('input', (ev) => {
  state.dudpct = parseInt(ev.target.value, 10);
  document.getElementById('lbldud').textContent = state.dudpct + '%';
  savestate();
});

document.getElementById('btnlaunchall').addEventListener('click', () => launchall(setstatus));
document.getElementById('btnquick').addEventListener('click', () => {
  playwhistle();
  state.shells.push({ x: 40 + Math.random() * (cw - 80), y: ledgey - 8, vx: (Math.random() - 0.5) * 0.8, vy: -3.8 - Math.random() * 0.6, col: state.curcol, shape: state.curshape, big: Math.random() > 0.5, life: 36 });
  setstatus('fired one!!');
});
document.getElementById('btnrearm').addEventListener('click', () => rearmledge(setstatus));

document.addEventListener('keydown', (ev) => {
  if (ev.code === 'Space') {
    ev.preventDefault();
    launchall(setstatus);
  } else if (ev.key === 'r' || ev.key === 'R') {
    rearmledge(setstatus);
  } else if (ev.key === 'c' || ev.key === 'C') {
    playwhistle();
    state.shells.push({ x: 40 + Math.random() * (cw - 80), y: ledgey - 8, vx: 0, vy: -3.9, col: state.curcol, shape: state.curshape, big: true, life: 36 });
  }
});

document.getElementById('msfx').addEventListener('click', (ev) => {
  state.sfxon = !state.sfxon;
  ev.target.textContent = state.sfxon ? 'SFX:ON' : 'SFX:OFF';
});

document.getElementById('mstarter').addEventListener('click', () => loadstarter(setstatus));
document.getElementById('mfinale').addEventListener('click', () => loadfinale(setstatus));
document.getElementById('mwipe').addEventListener('click', () => {
  state.props = [];
  state.fuses = [];
  state.scorches = [];
  setstatus('wiped the rooftop!', true);
  savestate();
});
document.getElementById('mpng').addEventListener('click', () => savepng(cvs, setstatus));
document.getElementById('mshare').addEventListener('click', () => copyshare(setstatus));

function focuswin(el) {
  state.topz++;
  el.style.zIndex = state.topz;
  document.querySelectorAll('.win').forEach((w) => w.classList.toggle('inactive', w !== el));
}

document.getElementById('mhelp').addEventListener('click', () => {
  const el = document.getElementById('winnote');
  el.classList.remove('hidden');
  focuswin(el);
});

document.querySelectorAll('.win').forEach((w) => {
  w.addEventListener('pointerdown', () => focuswin(w));
});

document.querySelectorAll('.xbtn[data-close]').forEach((b) => {
  b.addEventListener('click', (ev) => {
    ev.stopPropagation();
    document.getElementById(b.dataset.close).classList.add('hidden');
  });
});

document.getElementById('btnresetdesk').addEventListener('click', () => {
  const pos = { wintools: [12, 22], winmain: [198, 14], winmix: [778, 26], winnote: [784, 398] };
  Object.keys(pos).forEach((id) => {
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.style.left = pos[id][0] + 'px';
    el.style.top = pos[id][1] + 'px';
  });
  focuswin(document.getElementById('winmain'));
});

let dragwin = null;
let dox = 0;
let doy = 0;
document.querySelectorAll('.tbar[data-drag]').forEach((bar) => {
  bar.addEventListener('pointerdown', (ev) => {
    if (window.innerWidth <= 1000 || ev.target.closest('.xbtn')) return;
    dragwin = document.getElementById(bar.dataset.drag);
    focuswin(dragwin);
    const r = dragwin.getBoundingClientRect();
    dox = ev.clientX - r.left;
    doy = ev.clientY - r.top;
    bar.setPointerCapture(ev.pointerId);
  });
  bar.addEventListener('pointermove', (ev) => {
    if (!dragwin) return;
    const nx = Math.max(0, Math.min(window.innerWidth - 100, ev.clientX - dox));
    const ny = Math.max(0, Math.min(window.innerHeight - 60, ev.clientY - doy));
    dragwin.style.left = Math.round(nx / 2) * 2 + 'px';
    dragwin.style.top = Math.round(ny / 2) * 2 + 'px';
  });
  bar.addEventListener('pointerup', () => {
    dragwin = null;
  });
});

function loop() {
  updatesim(setstatus);
  drawframe(ctx);
  requestAnimationFrame(loop);
}

window.onload = function () {
  initscene();
  if (!loadstate()) loadstarter(setstatus);
  document.getElementById('slwind').value = state.windval;
  document.getElementById('lblwind').textContent = state.windval;
  document.getElementById('sldud').value = state.dudpct;
  document.getElementById('lbldud').textContent = state.dudpct + '%';
  loop();
};

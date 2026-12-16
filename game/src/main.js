// Twin Conservatory — game state, input, HUD, timer and rendering.
// Two panels, one glasshouse: the right panel quietly mutates a handful of
// details. Click either panel on a difference to ring it on both.

import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { drawConservatory } from './scene.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const els = {
  levelName: document.getElementById('level-name'),
  counter: document.getElementById('counter'),
  timer: document.getElementById('timer'),
  timerBar: document.getElementById('timer-bar'),
  score: document.getElementById('score'),
  overlay: document.getElementById('overlay'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayText: document.getElementById('overlay-text'),
  overlayBtn: document.getElementById('overlay-btn'),
  pills: document.getElementById('level-pills'),
  hint: document.getElementById('btn-hint'),
  pause: document.getElementById('btn-pause'),
  restart: document.getElementById('btn-restart'),
  mute: document.getElementById('btn-mute'),
  next: document.getElementById('btn-next'),
  hintLine: document.getElementById('hint-line'),
};
const DEFAULT_HINT = els.hintLine.textContent;

// Panel placement on the 1240x520 canvas.
const PANELS = [
  { x: 8, y: 8 },
  { x: 632, y: 8 },
];

const params = new URLSearchParams(location.search);
const shotParam = Number(params.get('shot'));
const shotMode = shotParam >= 1 && shotParam <= LEVELS.length;

const state = {
  levelIndex: 0,
  found: new Set(),       // indices into level.diffs
  pops: new Map(),        // diff index -> performance.now() when found
  wrongMarks: [],         // {x, y, panel, at}
  hintIndex: -1,
  hintUntil: 0,
  hintsLeft: 3,
  score: 0,
  timeLeft: 0,
  totalTime: 0,
  paused: false,
  over: false,
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastTick: performance.now(),
};

function level() {
  return LEVELS[state.levelIndex];
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function startLevel(index, keepScore) {
  state.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
  const lv = level();
  state.found = new Set();
  state.pops = new Map();
  state.wrongMarks = [];
  state.hintIndex = -1;
  state.hintsLeft = 3;
  state.totalTime = lv.seconds;
  state.timeLeft = lv.seconds;
  state.paused = false;
  state.over = false;
  if (!keepScore) state.score = 0;
  els.overlay.hidden = true;
  els.hintLine.textContent = DEFAULT_HINT;
  els.pause.textContent = '⏸ Pause';
  syncHud();
  syncPills();
}

function syncPills() {
  [...els.pills.children].forEach((btn, i) => {
    btn.classList.toggle('active', i === state.levelIndex);
  });
}

function syncHud() {
  const lv = level();
  const found = state.found.size;
  const remaining = lv.diffs.length - found;
  els.levelName.textContent = `Level ${state.levelIndex + 1} · ${lv.name}`;
  els.counter.textContent =
    `FOUND ${found} / ${lv.diffs.length} · ${remaining} REMAINING`;
  els.timer.textContent = fmtTime(state.timeLeft);
  els.timer.classList.toggle('low', state.timeLeft <= 20 && !state.over);
  const frac = state.totalTime ? state.timeLeft / state.totalTime : 0;
  els.timerBar.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
  els.timerBar.style.background = state.timeLeft <= 20 ? '#e4572e' : '#57b96e';
  els.score.textContent = `SCORE ${state.score}`;
  els.hint.textContent = `💡 Hint (${state.hintsLeft})`;
  els.hint.disabled = state.hintsLeft <= 0 || state.over;
}

function showOverlay(title, text, btnLabel, onClick) {
  els.overlayTitle.textContent = title;
  els.overlayText.textContent = text;
  els.overlayBtn.textContent = btnLabel;
  els.overlayBtn.onclick = onClick;
  els.overlay.hidden = false;
}

function endLevel(won) {
  state.over = true;
  if (won) {
    const bonus = Math.ceil(state.timeLeft) * 5;
    state.score += bonus;
    sfx.win();
    const last = state.levelIndex === LEVELS.length - 1;
    showOverlay(
      last ? '🏆 Conservatory complete!' : '🎉 Level clear!',
      `All ${level().diffs.length} differences found. ` +
        `Time bonus +${bonus}. Score ${state.score}.`,
      last ? 'Play again ↻' : 'Next level ▶',
      () => startLevel(last ? 0 : state.levelIndex + 1, !last),
    );
  } else {
    sfx.lose();
    const remaining = level().diffs.length - state.found.size;
    showOverlay(
      '⏰ Time up!',
      `${remaining} difference${remaining === 1 ? '' : 's'} still hiding ` +
        `in the ${level().name}. Score ${state.score}.`,
      'Try again ↻',
      () => startLevel(state.levelIndex, true),
    );
  }
  syncHud();
}

function tryMark(px, py) {
  if (state.paused || state.over) return;
  const lv = level();
  for (let i = 0; i < lv.diffs.length; i++) {
    if (state.found.has(i)) continue;
    const d = lv.diffs[i];
    if (Math.hypot(px - d.x, py - d.y) <= d.r + 8) {
      state.found.add(i);
      state.pops.set(i, performance.now());
      state.score += 100;
      if (state.hintIndex === i) state.hintIndex = -1;
      els.hintLine.textContent = `✓ Found it — ${d.label}! +100`;
      sfx.find();
      syncHud();
      if (state.found.size === lv.diffs.length) endLevel(true);
      return;
    }
  }
  // A click on an already-found ring is forgiven; anything else costs.
  const onFound = lv.diffs.some((d, i) =>
    state.found.has(i) && Math.hypot(px - d.x, py - d.y) <= d.r + 8);
  if (onFound) return;
  state.score = Math.max(0, state.score - 25);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ x: px, y: py, at: performance.now() });
  els.hintLine.textContent = '✗ Not there — −25 pts, −5s. Keep looking!';
  sfx.wrong();
  syncHud();
  if (state.timeLeft <= 0) endLevel(false);
}

function useHint() {
  if (state.paused || state.over || state.hintsLeft <= 0) return;
  const lv = level();
  const unfound = lv.diffs
    .map((d, i) => i)
    .filter((i) => !state.found.has(i));
  if (!unfound.length) return;
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  sfx.hint();
  syncHud();
}

function togglePause() {
  if (state.over) return;
  state.paused = !state.paused;
  els.pause.textContent = state.paused ? '▶ Resume' : '⏸ Pause';
  if (state.paused) {
    showOverlay('⏸ Paused', 'The glasshouse waits for you.', 'Resume ▶',
      togglePause);
  } else {
    els.overlay.hidden = true;
  }
}

function toggleMute() {
  const muted = sfx.toggleMute();
  els.mute.textContent = muted ? '🔇 Muted' : '🔊 Sound';
}

// ---- rendering -----------------------------------------------------------

function drawRing(x, y, r, now, foundAt) {
  const age = Math.min(1, (now - foundAt) / 380);
  const ease = 1 - (1 - age) * (1 - age);
  const rr = r * (1.55 - 0.55 * ease);
  ctx.save();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#2fe673';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.arc(x, y, rr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#eaffea';
  ctx.beginPath();
  ctx.arc(x, y, rr + 4, 0, Math.PI * 2);
  ctx.stroke();
  // check badge at the ring's shoulder
  const bx = x + rr * 0.72;
  const by = y - rr * 0.72;
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#1faa55';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 7, by - 5.5);
  ctx.stroke();
  ctx.restore();
}

function render(now) {
  const lv = level();
  const mutations = new Set(lv.diffs.map((d) => d.key));
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0e2415';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  PANELS.forEach((panel, side) => {
    ctx.save();
    ctx.translate(panel.x, panel.y);
    ctx.beginPath();
    ctx.roundRect(0, 0, PANEL_W, PANEL_H, 10);
    ctx.clip();
    drawConservatory(ctx, lv, side === 1 ? mutations : new Set());

    // hint pulse on both panels
    if (state.hintIndex >= 0 && now < state.hintUntil) {
      const d = lv.diffs[state.hintIndex];
      const pulse = 1 + Math.sin(now / 160) * 0.14;
      ctx.save();
      ctx.setLineDash([9, 7]);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffd54f';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // found rings on both panels
    for (const i of state.found) {
      const d = lv.diffs[i];
      drawRing(d.x, d.y, d.r, now, state.pops.get(i) || 0);
    }

    // wrong-click X flashes (panel space, mirrored on both)
    state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 650);
    for (const m of state.wrongMarks) {
      const a = 1 - (now - m.at) / 650;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      const s = 17;
      ctx.beginPath();
      ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
      ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
      ctx.stroke();
      ctx.restore();
    }

    // keyboard crosshair, mirrored
    if (state.crosshair.visible && !state.over) {
      const { x, y } = state.crosshair;
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 4;
      ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 27, y); ctx.lineTo(x - 9, y);
      ctx.moveTo(x + 9, y); ctx.lineTo(x + 27, y);
      ctx.moveTo(x, y - 27); ctx.lineTo(x, y - 9);
      ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 27);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // panel label chip
    ctx.save();
    ctx.fillStyle = side === 0 ? 'rgba(14,36,21,0.82)' : 'rgba(90,40,10,0.85)';
    ctx.beginPath();
    ctx.roundRect(panel.x + 12, panel.y + PANEL_H - 40, 128, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(side === 0 ? '◀ ORIGINAL' : 'TWIN ▶', panel.x + 76, panel.y + PANEL_H - 25);
    ctx.restore();
  });
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (!shotMode && !state.paused && !state.over) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      syncHud();
      endLevel(false);
    } else if (Math.ceil(state.timeLeft) !== Number(els.timer.dataset.sec)) {
      els.timer.dataset.sec = String(Math.ceil(state.timeLeft));
      syncHud();
    }
  }
  render(now);
  requestAnimationFrame(frame);
}

// ---- input ---------------------------------------------------------------

canvas.addEventListener('pointerdown', (ev) => {
  sfx.unlock();
  const rect = canvas.getBoundingClientRect();
  const cx = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const cy = (ev.clientY - rect.top) * (canvas.height / rect.height);
  for (const panel of PANELS) {
    const px = cx - panel.x;
    const py = cy - panel.y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) {
      state.crosshair = { x: px, y: py, visible: false };
      tryMark(px, py);
      return;
    }
  }
});

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

window.addEventListener('keydown', (ev) => {
  const key = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
  if (MOVE_KEYS[key]) {
    ev.preventDefault();
    const step = ev.shiftKey ? 42 : 16;
    const [dx, dy] = MOVE_KEYS[key];
    state.crosshair.x = Math.max(0, Math.min(PANEL_W, state.crosshair.x + dx * step));
    state.crosshair.y = Math.max(0, Math.min(PANEL_H, state.crosshair.y + dy * step));
    state.crosshair.visible = true;
  } else if (key === 'Enter' || key === ' ') {
    ev.preventDefault();
    sfx.unlock();
    state.crosshair.visible = true;
    tryMark(state.crosshair.x, state.crosshair.y);
  } else if (key === 'h') useHint();
  else if (key === 'p' || key === 'Escape') togglePause();
  else if (key === 'r') startLevel(state.levelIndex, true);
  else if (key === 'm') toggleMute();
  else if (key === 'n') startLevel(state.levelIndex + 1, true);
  else if (key >= '1' && key <= '4') startLevel(Number(key) - 1, true);
});

els.hint.addEventListener('click', () => { sfx.unlock(); useHint(); });
els.pause.addEventListener('click', togglePause);
els.restart.addEventListener('click', () => startLevel(state.levelIndex, true));
els.mute.addEventListener('click', toggleMute);
els.next.addEventListener('click', () => startLevel(state.levelIndex + 1, true));

LEVELS.forEach((lv, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = `${i + 1} ${lv.name.split(' ')[0]}`;
  btn.title = lv.name;
  btn.addEventListener('click', () => startLevel(i, true));
  els.pills.appendChild(btn);
});

// ---- boot ----------------------------------------------------------------

if (shotMode) {
  // Deterministic screenshot state: exactly three differences ringed,
  // the rest still hiding, a calm clock, no overlay.
  startLevel(shotParam - 1, false);
  const lv = level();
  const preset = [0, 2, 4].filter((i) => i < lv.diffs.length);
  for (const i of preset) {
    state.found.add(i);
    state.pops.set(i, 0);
  }
  state.score = preset.length * 100;
  state.timeLeft = 134; // 2:14
  state.totalTime = lv.seconds;
  state.hintsLeft = 2;
  syncHud();
} else {
  startLevel(0, false);
}
requestAnimationFrame(frame);

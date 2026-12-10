// main.js — boots Sunnybrook Acres: wires the canvas, the keyboard and mouse,
// the day loop, the shop and the night report, and runs the frame loop.

import { createInitialState, endDay, FESTIVAL_GOAL, creditQuest } from './state.js';
import { drawGame } from './render.js';
import { TOOLS, useToolOnTile, pixelToTile, facingTile, moveFarmer, clickChicken } from './input.js';
import { CROPS, CROP_ORDER } from './crops.js';
import { rollWeather } from './calendar.js';
import { refreshHud, showToast, openShop, closeShop, showNightReport, closeSummary, showDayBanner } from './hud.js';
import { sfx, setMuted } from './audio.js';
import { buyChicken, updateChickens } from './animals.js';
import { buildDemoFarm, buildStarterFarm } from './demo.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const state = createInitialState();
if (params.get('demo') === '1') {
  buildDemoFarm(state);
  state.weather = rollWeather(state.day);
} else {
  buildStarterFarm(state);
}

const ui = { hover: null, time: 0 };
const keys = new Set();
let lastTs = 0;
let festivalAnnounced = false;

// ---- tool / seed picking (shared with the HUD) ----
window.__pickTool = (id) => {
  state.tool = id;
  refreshHud(state);
};
window.__pickSeed = (id) => {
  state.seed = id;
  state.tool = 'seeds';
  refreshHud(state);
};
window.__buyChicken = () => {
  const res = buyChicken(state, 760 + Math.random() * 200, 200 + Math.random() * 280);
  showToast(res.msg);
  if (res.ok) sfx.cluck();
  refreshHud(state);
  openShop(state);
};

// ---- canvas coords ----
function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * canvas.width,
    y: ((e.clientY - rect.top) / rect.height) * canvas.height,
  };
}

// ---- mouse ----
canvas.addEventListener('mousemove', (e) => {
  const p = canvasPoint(e);
  ui.hover = pixelToTile(p.x, p.y);
});
canvas.addEventListener('mouseleave', () => { ui.hover = null; });
canvas.addEventListener('click', (e) => {
  const p = canvasPoint(e);
  const chickenMsg = clickChicken(state, p.x, p.y);
  if (chickenMsg) {
    showToast(chickenMsg);
    if (chickenMsg.startsWith('Fed')) sfx.cluck();
    refreshHud(state);
    return;
  }
  const tile = pixelToTile(p.x, p.y);
  if (!tile) return;
  const msg = useToolOnTile(state, tile.col, tile.row);
  if (msg) {
    showToast(msg);
    if (msg.startsWith('Tilled')) sfx.till();
    else if (msg.startsWith('Planted')) sfx.plant();
    else if (msg.startsWith('Watered')) sfx.water();
    else if (msg.startsWith('Harvested')) sfx.harvest();
    else if (msg.includes('Not enough') || msg.includes("won't grow") || msg.includes('No ')) sfx.error();
    refreshHud(state);
  }
});

// ---- keyboard ----
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === ' ' && !e.repeat) {
    const tile = facingTile(state);
    if (tile) {
      const msg = useToolOnTile(state, tile.col, tile.row);
      if (msg) showToast(msg);
      refreshHud(state);
    }
    return;
  }
  keys.add(k);
  if (e.repeat) return;
  const tool = TOOLS.find((t) => t.key === k);
  if (tool) { state.tool = tool.id; refreshHud(state); return; }
  if (k === 'q' || k === 'e') {
    const idx = CROP_ORDER.indexOf(state.seed);
    const next = CROP_ORDER[(idx + (k === 'q' ? CROP_ORDER.length - 1 : 1)) % CROP_ORDER.length];
    state.seed = next;
    state.tool = 'seeds';
    showToast(`${CROPS[next].emoji} ${CROPS[next].name} selected`);
    refreshHud(state);
    return;
  }
  if (k === 'b') { openShop(state); return; }
  if (k === 'e') { requestEndDay(); return; }
  if (k === 'm') { toggleSound(); return; }
  if (k === 'escape') { closeShop(); closeSummary(); document.getElementById('help-modal').classList.add('hidden'); }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

// ---- buttons ----
document.getElementById('btn-shop').addEventListener('click', () => openShop(state));
document.getElementById('btn-close-shop').addEventListener('click', closeShop);
document.getElementById('btn-sleep').addEventListener('click', requestEndDay);
document.getElementById('btn-next-day').addEventListener('click', () => {
  closeSummary();
  showDayBanner(state);
  checkFestival();
});
document.getElementById('btn-help').addEventListener('click', () => document.getElementById('help-modal').classList.remove('hidden'));
document.getElementById('btn-close-help').addEventListener('click', () => document.getElementById('help-modal').classList.add('hidden'));
document.getElementById('btn-sound').addEventListener('click', toggleSound);

function toggleSound() {
  state.muted = !state.muted;
  setMuted(state.muted);
  document.getElementById('btn-sound').textContent = state.muted ? '🔇' : '🔊';
}

function requestEndDay() {
  if (!document.getElementById('summary-modal').classList.contains('hidden')) return;
  sfx.sleep();
  const summary = endDay(state);
  if (summary.eggs > 0) creditQuest(state, 'egg', summary.eggs);
  refreshHud(state);
  showNightReport(state, summary);
}

function checkFestival() {
  if (!state.festivalWon && state.earned >= FESTIVAL_GOAL) {
    state.festivalWon = true;
    showToast('🏆 HARVEST FESTIVAL WON! You earned 1000g — Sunnybrook legend!', 6000);
    sfx.harvest();
    sfx.coin();
  }
}

// ---- frame loop ----
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  ui.time = ts / 1000;
  // the day drifts from dawn to dusk while you work
  state.timeOfDay = Math.min(0.98, state.timeOfDay + dt * 0.004);
  if (state.player.swing > 0) state.player.swing = Math.max(0, state.player.swing - dt * 3.2);
  moveFarmer(state, keys, dt);
  // chickens wander
  updateChickens(state, dt, { x: 726, y: 150, w: 268, h: 372 });
  drawGame(ctx, state, ui, dt);
  // drain queued messages into toasts
  if (state.messages.length) showToast(state.messages.shift(), 3200);
  requestAnimationFrame(frame);
}

refreshHud(state);
showDayBanner(state);
requestAnimationFrame(frame);

// Test hooks: screenshots wait for this, and the shot scripts drive the game.
window.__farm = state;
window.__shotReady = true;

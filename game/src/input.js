// input.js — keyboard and mouse: move the farmer, aim the tool, and use it on
// the tile under the cursor (or the tile the farmer faces).

import { CROPS, cropStage, cropGrowsInSeason } from './crops.js';
import { GRID_COLS, GRID_ROWS, GRID_ORIGIN_X, GRID_ORIGIN_Y, TILE, plotUnlocked, creditQuest } from './state.js';
import { seasonForDay } from './calendar.js';
import { spawnBurst, spawnFloater } from './render.js';
import { feedChicken } from './animals.js';

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', icon: '⛏️', key: '1', desc: 'Till grass into soil' },
  { id: 'seeds', name: 'Seed Pouch', icon: '🌱', key: '2', desc: 'Plant the selected seed' },
  { id: 'water', name: 'Watering Can', icon: '💧', key: '3', desc: 'Water a tilled plot' },
  { id: 'harvest', name: 'Hands', icon: '🧺', key: '4', desc: 'Harvest ripe crops' },
];

/** Convert a canvas pixel into a field tile, or null when off the field. */
export function pixelToTile(px, py) {
  const col = Math.floor((px - GRID_ORIGIN_X) / TILE);
  const row = Math.floor((py - GRID_ORIGIN_Y) / TILE);
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return { col, row };
}

/** The tile directly in front of the farmer, for keyboard-only play. */
export function facingTile(state) {
  const p = state.player;
  const cx = p.x, cy = p.y;
  if (p.dir === 'up') return pixelToTile(cx, cy - TILE);
  if (p.dir === 'down') return pixelToTile(cx, cy + TILE);
  if (p.dir === 'left') return pixelToTile(cx - TILE, cy);
  return pixelToTile(cx + TILE, cy);
}

function tileCenter(col, row) {
  return { x: GRID_ORIGIN_X + col * TILE + TILE / 2, y: GRID_ORIGIN_Y + row * TILE + TILE / 2 };
}

function swingFarmer(state) {
  state.player.swing = 1;
}

/** Use the selected tool on one tile. Returns a message for the toast, or null. */
export function useToolOnTile(state, col, row) {
  const plot = state.plots[row]?.[col];
  if (!plot) return null;
  if (!plotUnlocked(state, row)) return 'That row is still wild grass — clear it at the Market!';
  swingFarmer(state);
  const tool = state.tool;
  const { x, y } = tileCenter(col, row);

  if (tool === 'hoe') {
    if (plot.tilled) return 'Already tilled!';
    if (plot.crop) return 'Something is growing here!';
    const targets = state.upgrades.goldenHoe ? goldenHoeTiles(state, col, row) : [[col, row]];
    let tilled = 0;
    for (const [tc, tr] of targets) {
      const p = state.plots[tr]?.[tc];
      if (p && plotUnlocked(state, tr) && !p.tilled && !p.crop) { p.tilled = true; p.sparkle = 1; tilled++; }
    }
    if (tilled === 0) return 'Nothing to till here.';
    spawnBurst(x, y, '#8a5a34', 8);
    return tilled > 1 ? `Tilled ${tilled} plots!` : 'Tilled! Now plant a seed.';
  }

  if (tool === 'seeds') {
    if (!plot.tilled) return 'Hoe the grass first!';
    if (plot.crop) return 'Already planted here!';
    const crop = CROPS[state.seed];
    if ((state.seeds[state.seed] || 0) <= 0) return `No ${crop.name} seeds left — buy more at the Market!`;
    if (!cropGrowsInSeason(crop, seasonForDay(state.day))) return `${crop.name} won't grow in ${seasonForDay(state.day)}!`;
    state.seeds[state.seed]--;
    plot.crop = { type: state.seed, age: 0 };
    plot.sparkle = 1;
    state.stats.planted++;
    spawnBurst(x, y, '#7ec850', 8);
    return `Planted ${crop.name}! Water it to help it grow.`;
  }

  if (tool === 'water') {
    if (!plot.tilled) return 'Nothing to water here.';
    if (!plot.crop) return 'Plant a seed first!';
    if (plot.watered) return 'Already watered!';
    plot.watered = true;
    plot.sparkle = 1;
    state.stats.watered++;
    spawnBurst(x, y, '#7cc7e8', 10);
    return 'Watered! It will grow overnight. 💧';
  }

  if (tool === 'harvest') {
    if (!plot.crop) return 'Nothing growing here.';
    const crop = CROPS[plot.crop.type];
    if (cropStage(crop, plot.crop.age) < 3) {
      const left = crop.growDays - plot.crop.age;
      return `${crop.name} needs ${left} more day${left > 1 ? 's' : ''} — keep it watered!`;
    }
    const n = crop.yield;
    state.harvest[crop.id] = (state.harvest[crop.id] || 0) + n;
    state.stats.harvested += n;
    plot.crop = null;
    plot.watered = false;
    plot.sparkle = 1;
    spawnBurst(x, y, '#ffd94d', 12);
    spawnFloater(x, y - 10, `+${n} ${crop.emoji}`, '#fff');
    creditQuest(state, crop.id, n);
    return `Harvested ${n} ${crop.name}! Sell it with the Sell button.`;
  }
  return null;
}

function goldenHoeTiles(state, col, row) {
  const out = [];
  for (let r = row - 1; r <= row + 1; r++) for (let c = col - 1; c <= col + 1; c++) out.push([c, r]);
  return out;
}

/** Click a chicken to feed it; returns a message or null when no chicken hit. */
export function clickChicken(state, px, py) {
  for (const ch of state.chickens) {
    if (Math.abs(px - ch.x) < 18 && Math.abs(py - ch.y) < 18) {
      const res = feedChicken(state, ch);
      if (res.ok) spawnBurst(ch.x, ch.y - 10, '#ff8fa3', 8);
      return res.msg;
    }
  }
  return null;
}

/** Move the farmer with held keys; returns true while moving. */
export function moveFarmer(state, keys, dt) {
  const p = state.player;
  const speed = 170;
  let dx = 0, dy = 0;
  if (keys.has('arrowup') || keys.has('w')) { dy -= 1; p.dir = 'up'; }
  if (keys.has('arrowdown') || keys.has('s')) { dy += 1; p.dir = 'down'; }
  if (keys.has('arrowleft') || keys.has('a')) { dx -= 1; p.dir = 'left'; }
  if (keys.has('arrowright') || keys.has('d')) { dx += 1; p.dir = 'right'; }
  if (dx === 0 && dy === 0) { p.moving = false; return false; }
  const len = Math.hypot(dx, dy);
  p.x = Math.max(20, Math.min(1004, p.x + (dx / len) * speed * dt));
  p.y = Math.max(120, Math.min(620, p.y + (dy / len) * speed * dt));
  p.moving = true;
  return true;
}

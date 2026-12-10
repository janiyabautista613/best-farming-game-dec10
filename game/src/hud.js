// hud.js — the DOM around the canvas: the top bar, tool and seed lists, market
// orders, the inventory footer, the shop, and the night report. The HUD is what
// makes the farm readable at a glance in every screenshot.

import { CROPS, CROP_ORDER } from './crops.js';
import { TOOLS } from './input.js';
import { dayLabel, seasonForDay, dayInSeason, DAYS_PER_SEASON, clockLabel } from './calendar.js';
import { sellHarvest, FESTIVAL_GOAL } from './state.js';
import { shopCatalog, buyItem } from './shop.js';
import { EGG_PRICE } from './animals.js';

let toastTimer = null;

export function showToast(text, ms = 2600) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

export function buildToolList(state, onPick) {
  const list = document.getElementById('tool-list');
  list.innerHTML = '';
  for (const t of TOOLS) {
    const row = document.createElement('div');
    row.className = 'tool-row' + (state.tool === t.id ? ' selected' : '');
    row.innerHTML = `<span class="ico">${t.icon}</span><span class="name">${t.name}</span><span class="key">${t.key}</span>`;
    row.title = t.desc;
    row.addEventListener('click', () => onPick(t.id));
    list.appendChild(row);
  }
}

export function buildSeedList(state, onPick) {
  const list = document.getElementById('seed-list');
  list.innerHTML = '';
  const season = seasonForDay(state.day);
  for (const id of CROP_ORDER) {
    const c = CROPS[id];
    const n = state.seeds[id] || 0;
    const inSeason = c.seasons.includes(season);
    const row = document.createElement('div');
    row.className = 'seed-row' + (state.seed === id ? ' selected' : '') + (inSeason ? '' : ' locked');
    row.innerHTML = `<span class="ico">${c.emoji}</span><span class="name">${c.name}</span><span class="price">${c.seedPrice}g · ${c.growDays}d</span><span class="count">×${n}</span>`;
    row.title = inSeason ? `${c.blurb} Sells for ${c.sellPrice}g.` : `${c.blurb} Out of season in ${season} — grows in ${c.seasons.join(', ')}.`;
    row.addEventListener('click', () => onPick(id));
    list.appendChild(row);
  }
}

export function renderQuests(state) {
  const list = document.getElementById('quest-list');
  list.innerHTML = '';
  for (const q of state.quests) {
    const name = q.crop === 'egg' ? '🥚 Eggs' : `${CROPS[q.crop].emoji} ${CROPS[q.crop].name}`;
    const div = document.createElement('div');
    div.className = 'quest' + (q.done ? ' done' : '');
    div.innerHTML = `<span class="q-progress">${q.have}/${q.need}</span><div class="q-title">${q.done ? '✅ ' : ''}Deliver ${q.need} ${name}</div><div class="q-reward">Reward: ${q.reward}g</div>`;
    list.appendChild(div);
  }
}

function chip(icon, label, n) {
  return `<span class="inv-chip">${icon} ${label} <span class="n">${n}</span></span>`;
}

export function renderInventory(state) {
  const seedsEl = document.getElementById('inv-seeds');
  const parts = [];
  for (const id of CROP_ORDER) {
    const n = state.seeds[id] || 0;
    if (n > 0) parts.push(chip(CROPS[id].emoji, CROPS[id].name, n));
  }
  seedsEl.innerHTML = parts.length ? parts.join('') : '<span class="inv-chip empty">No seeds — visit the Market</span>';

  const harvEl = document.getElementById('inv-harvest');
  const hparts = [];
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    if (n > 0) hparts.push(chip(CROPS[id].emoji, CROPS[id].name, n));
  }
  if (state.eggs > 0) hparts.push(chip('🥚', 'Eggs', state.eggs));
  const hasAny = hparts.length > 0;
  harvEl.innerHTML = (hasAny ? hparts.join('') : '<span class="inv-chip empty">Nothing harvested yet</span>') +
    ` <button id="btn-sell" class="btn" ${hasAny ? '' : 'disabled'}>💰 Sell All</button>`;
  const sellBtn = document.getElementById('btn-sell');
  if (sellBtn) sellBtn.addEventListener('click', () => {
    const res = sellHarvest(state);
    showToast(res.earned > 0 ? `Sold ${res.count} goods for ${res.earned}g! 💰` : 'Nothing to sell yet.');
    refreshHud(state);
  });

  const farmEl = document.getElementById('inv-farm');
  farmEl.innerHTML =
    chip('🐔', 'Chickens', state.chickens.length) +
    chip('💧', 'Sprinkler', state.upgrades.sprinkler ? 'ON' : '—') +
    chip('✨', 'Golden Hoe', state.upgrades.goldenHoe ? 'ON' : '—');
}

export function refreshHud(state) {
  document.getElementById('day-label').textContent = dayLabel(state.day);
  document.getElementById('weather-label').textContent = `${state.weather.emoji} ${state.weather.label}`;
  document.getElementById('coins-label').textContent = String(state.coins);
  document.getElementById('goal-label').textContent = `${Math.min(state.earned, FESTIVAL_GOAL)} / ${FESTIVAL_GOAL}g`;
  document.getElementById('clock-label').textContent = clockLabel(state.timeOfDay);
  document.getElementById('stat-day').title = `Season day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}`;
  renderInventory(state);
  renderQuests(state);
  buildSeedList(state, window.__pickSeed);
  buildToolList(state, window.__pickTool);
}

/** Fill and open the shop modal. */
export function openShop(state) {
  const list = document.getElementById('shop-list');
  list.innerHTML = '';
  for (const item of shopCatalog(state)) {
    if (item.cat) {
      const h = document.createElement('div');
      h.className = 'shop-cat';
      h.textContent = item.cat;
      list.appendChild(h);
      continue;
    }
    const div = document.createElement('div');
    div.className = 'shop-item' + (item.owned ? ' owned' : '');
    const seasonNote = item.kind === 'seed' && !item.inSeason ? ' <span style="color:#b34d1f">(out of season)</span>' : '';
    div.innerHTML = `<span class="ico">${item.icon}</span><div class="info"><div class="s-name">${item.name}${seasonNote}</div><div class="s-desc">${item.desc}</div></div><span class="s-price">${item.price}g</span><button class="btn">${item.owned ? 'Owned' : 'Buy'}</button>`;
    div.querySelector('button').addEventListener('click', () => {
      if (item.kind === 'chicken') {
        window.__buyChicken();
        return;
      }
      const res = buyItem(state, item);
      showToast(res.msg);
      refreshHud(state);
      openShop(state);
    });
    list.appendChild(div);
  }
  document.getElementById('shop-modal').classList.remove('hidden');
}

export function closeShop() {
  document.getElementById('shop-modal').classList.add('hidden');
}

/** Night report modal after End Day. */
export function showNightReport(state, summary) {
  const body = document.getElementById('summary-body');
  const lines = [];
  lines.push(['🌱 Crops watered & grown', String(summary.grew)]);
  lines.push(['🌻 Crops ripened overnight', String(summary.ripened)]);
  if (summary.withered > 0) lines.push(['🥀 Crops out of season (no growth)', String(summary.withered)]);
  lines.push(['🥚 Eggs laid this morning', String(summary.eggs)]);
  lines.push(['🌧️ Rain watered the fields', summary.rain ? 'Yes — free!' : 'No']);
  lines.push(['📅 Tomorrow', dayLabel(state.day)]);
  lines.push(['🌤️ Tomorrow\'s weather', `${state.weather.emoji} ${state.weather.label}`]);
  body.innerHTML = lines.map(([k, v]) => `<div class="summary-line"><span>${k}</span><b>${v}</b></div>`).join('') +
    `<div class="summary-line total"><span>💰 Gold</span><span>${state.coins}g · earned ${state.earned}g</span></div>`;
  document.getElementById('summary-next-day').textContent = `Day ${state.day}`;
  document.getElementById('summary-modal').classList.remove('hidden');
}

export function closeSummary() {
  document.getElementById('summary-modal').classList.add('hidden');
}

export function showDayBanner(state) {
  const banner = document.getElementById('day-banner');
  banner.innerHTML = `<div class="big">${dayLabel(state.day)}</div><div class="sub">${state.weather.emoji} ${state.weather.label} · Season day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}</div>`;
  banner.classList.remove('hidden');
  setTimeout(() => banner.classList.add('hidden'), 1600);
}

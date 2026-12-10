// state.js — the farm's whole state: the plot grid, the farmer, the pantry,
// the animals, the quests, and what happens overnight when a day ends.

import { CROPS, cropStage, cropGrowsInSeason } from './crops.js';
import { seasonForDay, rollWeather } from './calendar.js';

export const GRID_COLS = 10;
export const GRID_ROWS = 6;
export const GRID_ORIGIN_X = 78;
export const GRID_ORIGIN_Y = 150;
export const TILE = 62;

export const FESTIVAL_GOAL = 1000;

export function createPlot() {
  return { tilled: false, crop: null, watered: false, sparkle: 0 };
}

export function createInitialState() {
  const plots = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const row = [];
    for (let c = 0; c < GRID_COLS; c++) row.push(createPlot());
    plots.push(row);
  }
  return {
    day: 1,
    coins: 120,
    earned: 0,
    timeOfDay: 0.15,
    weather: rollWeather(1),
    plots,
    unlockedRows: 3,
    player: { x: GRID_ORIGIN_X + TILE * 2, y: GRID_ORIGIN_Y + TILE * 6.4, dir: 'down', moving: false, swing: 0, swingTool: null },
    tool: 'hoe',
    seed: 'sunpetal',
    seeds: { sunpetal: 6, moonmelon: 0, starberry: 0, goldenpumpkin: 0, frostturnip: 0, emberpepper: 0 },
    harvest: {},
    eggs: 0,
    chickens: [],
    upgrades: { sprinkler: false, goldenHoe: false, bigCoop: false },
    quests: makeQuests(1),
    questsDone: 0,
    festivalWon: false,
    muted: false,
    messages: [],
    stats: { planted: 0, harvested: 0, watered: 0, sold: 0 },
  };
}

/** Three market orders, re-rolled each season from the crops in season. */
export function makeQuests(day) {
  const season = seasonForDay(day);
  const inSeason = Object.values(CROPS).filter((c) => c.seasons.includes(season));
  const pick = (i) => inSeason[i % inSeason.length];
  return [
    { id: `q${day}a`, crop: pick(0).id, need: 6, have: 0, reward: 45, done: false },
    { id: `q${day}b`, crop: pick(1).id, need: 4, have: 0, reward: 60, done: false },
    { id: `q${day}c`, crop: 'egg', need: 3, have: 0, reward: 35, done: false },
  ];
}

/** Credit a harvest (or eggs) toward any open market order. */
export function creditQuest(state, kind, amount) {
  for (const q of state.quests) {
    if (q.done || q.crop !== kind) continue;
    q.have = Math.min(q.need, q.have + amount);
    if (q.have >= q.need) {
      q.done = true;
      state.coins += q.reward;
      state.earned += q.reward;
      state.questsDone++;
      state.messages.push(`📋 Order complete! +${q.reward}g`);
    }
  }
}

/** Sell everything in the harvest basket. Returns gold earned. */
export function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const [id, n] of Object.entries(state.harvest)) {
    if (n <= 0) continue;
    const crop = CROPS[id];
    if (!crop) continue;
    earned += crop.sellPrice * n;
    count += n;
    state.harvest[id] = 0;
  }
  earned += state.eggs * 8;
  count += state.eggs;
  state.eggs = 0;
  state.coins += earned;
  state.earned += earned;
  state.stats.sold += count;
  return { earned, count };
}

/**
 * Run the night: crops grow if watered (and in season), chickens lay eggs if fed,
 * rain waters everything, quests re-roll on a new season, and the day advances.
 * Returns a summary for the night report.
 */
export function endDay(state) {
  const season = seasonForDay(state.day);
  const rain = state.weather.rain;
  let grew = 0;
  let ripened = 0;
  let withered = 0;
  for (const row of state.plots) {
    for (const plot of row) {
      if (!plot.crop) { plot.watered = false; continue; }
      const crop = CROPS[plot.crop.type];
      const watered = plot.watered || rain || state.upgrades.sprinkler;
      if (watered && cropGrowsInSeason(crop, season)) {
        const wasStage = cropStage(crop, plot.crop.age);
        plot.crop.age += 1;
        grew++;
        if (cropStage(crop, plot.crop.age) === 3 && wasStage < 3) ripened++;
      } else if (!cropGrowsInSeason(crop, season) && plot.crop.age < crop.growDays) {
        withered++;
      }
      plot.watered = false;
    }
  }
  let eggs = 0;
  for (const ch of state.chickens) {
    if (ch.fed) {
      eggs++;
      ch.fed = false;
      ch.laidToday = true;
    }
  }
  state.eggs += eggs;
  const newDay = state.day + 1;
  const newSeason = seasonForDay(newDay);
  if (newSeason !== season) {
    state.quests = makeQuests(newDay);
    state.messages.push(`${newSeason} has arrived — new market orders!`);
  }
  state.day = newDay;
  state.weather = rollWeather(newDay);
  state.timeOfDay = 0.12;
  return { grew, ripened, withered, eggs, rain };
}

/** Is a plot inside the unlocked, owned part of the field? */
export function plotUnlocked(state, row) {
  return row < state.unlockedRows;
}

/** Price of the next field expansion (one more row of plots). */
export function expansionPrice(state) {
  return 80 + state.unlockedRows * 60;
}

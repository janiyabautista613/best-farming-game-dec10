// demo.js — builds a mid-game farm for screenshots and for anyone who wants to
// see Sunnybrook Acres in full bloom: tilled rows, crops at every stage, a fed
// flock, a stocked pantry and a fat purse. It only runs the game's own state
// functions, so every screenshot is a real render of the game.

import { CROPS } from './crops.js';
import { GRID_COLS, GRID_ROWS } from './state.js';
import { createChicken } from './animals.js';

/** A lively Day 12 farm: every crop at a different stage, chickens fed, gold in hand. */
export function buildDemoFarm(state) {
  state.day = 12;
  state.coins = 486;
  state.earned = 512;
  state.timeOfDay = 0.35;
  state.unlockedRows = 5;
  state.seeds = { sunpetal: 8, moonmelon: 5, starberry: 4, goldenpumpkin: 3, frostturnip: 0, emberpepper: 2 };
  state.harvest = { sunpetal: 6, starberry: 4, moonmelon: 2 };
  state.eggs = 3;
  state.upgrades.sprinkler = false;
  state.upgrades.goldenHoe = true;
  state.upgrades.bigCoop = true;
  state.chickens = [
    createChicken(790, 300), createChicken(880, 380), createChicken(830, 440),
    createChicken(950, 320), createChicken(760, 460),
  ];
  state.chickens[0].fed = true;
  state.chickens[2].fed = true;

  const plan = [
    // row 0: sunpetals at every stage
    ['sunpetal', 0], ['sunpetal', 1], ['sunpetal', 2], ['sunpetal', 2], ['sunpetal', 1], ['sunpetal', 0], ['sunpetal', 2], ['sunpetal', 1], ['sunpetal', 2],
    // row 1: moonmelons growing
    ['moonmelon', 1], ['moonmelon', 3], ['moonmelon', 4], ['moonmelon', 2], ['moonmelon', 4], ['moonmelon', 0], ['moonmelon', 3], ['moonmelon', 4], ['moonmelon', 1],
    // row 2: starberries + a ripe row
    ['starberry', 2], ['starberry', 3], ['starberry', 3], ['starberry', 1], ['starberry', 3], ['starberry', 2], ['starberry', 3], ['starberry', 2], ['starberry', 3],
    // row 3: golden pumpkins, the slow prize crop
    ['goldenpumpkin', 4], ['goldenpumpkin', 6], ['goldenpumpkin', 2], ['goldenpumpkin', 6], ['goldenpumpkin', 5], ['goldenpumpkin', 1], ['goldenpumpkin', 6], ['goldenpumpkin', 3], ['goldenpumpkin', 6],
    // row 4: ember peppers + fresh sprouts
    ['emberpepper', 3], ['emberpepper', 5], ['emberpepper', 1], ['emberpepper', 5], ['emberpepper', 0], ['emberpepper', 2], ['emberpepper', 4], ['emberpepper', 5], ['emberpepper', 3],
  ];
  let i = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 9; c++) {
      const [type, age] = plan[i++];
      const plot = state.plots[r][c];
      plot.tilled = true;
      plot.crop = { type, age };
      plot.watered = age < CROPS[type].growDays && (c % 2 === 0);
      if (age >= CROPS[type].growDays) plot.sparkle = 1;
    }
    // the last column stays tilled-but-empty for texture
    const plot = state.plots[r][9];
    if (r % 2 === 0) { plot.tilled = true; plot.watered = false; }
  }
  // one locked row stays wild at the bottom
  for (let c = 0; c < GRID_COLS; c++) state.plots[5][c].tilled = false;
  state.player.x = 78 + 62 * 4.5;
  state.player.y = 150 + 62 * 5.6;
  state.player.dir = 'up';
  state.tool = 'water';
  return state;
}

/** A fresh spring morning: the first day, a few starter plots already tilled. */
export function buildStarterFarm(state) {
  state.plots[0][1].tilled = true;
  state.plots[0][2].tilled = true;
  state.plots[0][3].tilled = true;
  state.plots[1][1].tilled = true;
  state.plots[1][2].tilled = true;
  state.plots[1][2].crop = { type: 'sunpetal', age: 1 };
  state.plots[1][2].watered = true;
  state.plots[0][2].crop = { type: 'sunpetal', age: 0 };
  state.plots[0][3].crop = { type: 'moonmelon', age: 2 };
  state.plots[0][3].watered = true;
  state.plots[0][1].crop = { type: 'sunpetal', age: 2 };
  return state;
}

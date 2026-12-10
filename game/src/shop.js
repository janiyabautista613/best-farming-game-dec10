// shop.js — the Sunnybrook Market: seeds, animals and upgrades. Everything is
// bought with gold earned from harvests and market orders.

import { CROPS, CROP_ORDER } from './crops.js';
import { expansionPrice } from './state.js';
import { CHICKEN_PRICE } from './animals.js';
import { seasonForDay } from './calendar.js';

export function shopCatalog(state) {
  const season = seasonForDay(state.day);
  const items = [];
  items.push({ cat: 'Seeds — in season now' });
  for (const id of CROP_ORDER) {
    const c = CROPS[id];
    items.push({
      kind: 'seed', id, icon: c.emoji, name: `${c.name} Seeds`,
      desc: `${c.blurb} Sells for ${c.sellPrice}g each${c.yield > 1 ? `, ${c.yield} per plant` : ''}. Grows in: ${c.seasons.join(', ')}.`,
      price: c.seedPrice,
      inSeason: c.seasons.includes(season),
    });
  }
  items.push({ cat: 'Animals' });
  items.push({
    kind: 'chicken', id: 'chicken', icon: '🐔', name: 'Chicken',
    desc: `Lays an egg each morning after a fed day. Eggs sell for 8g. Feed costs 2g a day (click a chicken). Coop holds ${state.upgrades.bigCoop ? 8 : 4}.`,
    price: CHICKEN_PRICE,
  });
  items.push({ cat: 'Upgrades' });
  items.push({
    kind: 'upgrade', id: 'sprinkler', icon: '💧', name: 'Sprinkler System',
    desc: 'Every plot is watered overnight, automatically. Never carry the can again.',
    price: 150, owned: state.upgrades.sprinkler,
  });
  items.push({
    kind: 'upgrade', id: 'goldenHoe', icon: '✨', name: 'Golden Hoe',
    desc: 'Tills a 3×3 patch with one swing instead of a single tile.',
    price: 120, owned: state.upgrades.goldenHoe,
  });
  items.push({
    kind: 'upgrade', id: 'bigCoop', icon: '🏠', name: 'Big Coop',
    desc: 'Doubles the chicken coop: room for 8 chickens instead of 4.',
    price: 100, owned: state.upgrades.bigCoop,
  });
  if (state.unlockedRows < 6) {
    items.push({
      kind: 'expand', id: 'expand', icon: '🌱', name: 'Clear a New Row',
      desc: `Fence off one more row of field (${state.unlockedRows + 1} of 6 rows). More land, more harvest.`,
      price: expansionPrice(state),
    });
  }
  return items;
}

/** Buy one shop item. Returns {ok, msg}. */
export function buyItem(state, item) {
  if (item.kind === 'seed') {
    if (state.coins < item.price) return { ok: false, msg: 'Not enough gold.' };
    state.coins -= item.price;
    state.seeds[item.id] = (state.seeds[item.id] || 0) + 1;
    return { ok: true, msg: `Bought 1 ${CROPS[item.id].name} seed.` };
  }
  if (item.kind === 'upgrade') {
    if (state.upgrades[item.id]) return { ok: false, msg: 'Already owned.' };
    if (state.coins < item.price) return { ok: false, msg: 'Not enough gold.' };
    state.coins -= item.price;
    state.upgrades[item.id] = true;
    return { ok: true, msg: `Bought ${item.name}!` };
  }
  if (item.kind === 'expand') {
    if (state.coins < item.price) return { ok: false, msg: 'Not enough gold.' };
    state.coins -= item.price;
    state.unlockedRows += 1;
    return { ok: true, msg: 'A new row of field is yours! 🌱' };
  }
  return { ok: false, msg: 'Nothing to buy there.' };
}

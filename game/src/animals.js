// animals.js — the chickens of Sunnybrook Acres: they wander the yard, peck
// at the grass, get fed by hand, and lay an egg each morning after a fed day.

export const CHICKEN_PRICE = 60;
export const CHICKEN_FEED_PRICE = 2;
export const EGG_PRICE = 8;

export function createChicken(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    dir: Math.random() > 0.5 ? 1 : -1,
    fed: false,
    laidToday: false,
    peck: Math.random() * 2,
    hue: Math.random(),
  };
}

/** Wander the yard, peck, and stay inside the fenced yard area. */
export function updateChickens(state, dt, yard) {
  for (const ch of state.chickens) {
    ch.peck += dt;
    if (Math.random() < dt * 0.4) {
      ch.vx = (Math.random() - 0.5) * 26;
      ch.vy = (Math.random() - 0.5) * 18;
      ch.dir = ch.vx >= 0 ? 1 : -1;
    }
    ch.x += ch.vx * dt;
    ch.y += ch.vy * dt;
    ch.x = Math.max(yard.x, Math.min(yard.x + yard.w, ch.x));
    ch.y = Math.max(yard.y, Math.min(yard.y + yard.h, ch.y));
  }
}

/** Feed a chicken: costs gold, and it will lay an egg overnight. */
export function feedChicken(state, chicken) {
  if (chicken.fed) return { ok: false, msg: 'Already fed today!' };
  if (state.coins < CHICKEN_FEED_PRICE) return { ok: false, msg: 'Not enough gold for feed.' };
  state.coins -= CHICKEN_FEED_PRICE;
  chicken.fed = true;
  return { ok: true, msg: 'Fed! She will lay an egg tonight. 🥚' };
}

/** Buy a chicken and let it loose in the yard. */
export function buyChicken(state, x, y) {
  if (state.coins < CHICKEN_PRICE) return { ok: false, msg: 'Not enough gold for a chicken.' };
  const cap = state.upgrades.bigCoop ? 8 : 4;
  if (state.chickens.length >= cap) return { ok: false, msg: 'The coop is full — upgrade it first!' };
  state.coins -= CHICKEN_PRICE;
  state.chickens.push(createChicken(x, y));
  return { ok: true, msg: 'A new chicken joins the farm! 🐔' };
}

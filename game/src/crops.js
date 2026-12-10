// crops.js — every crop Sunnybrook Acres grows: its price, seasons, grow time
// and what it looks like at each growth stage. Crops trade time against money:
// fast cheap crops pay the bills, slow ones make the fortune.

export const CROPS = {
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal',
    emoji: '🌻',
    seedPrice: 5,
    sellPrice: 12,
    growDays: 2,
    seasons: ['Spring', 'Summer', 'Autumn'],
    yield: 1,
    blurb: 'Cheerful and quick — ready in 2 days.',
    // colours per stage: sprout, growing, mature
    stages: ['#7ec850', '#5da83c', '#f6b73c'],
  },
  moonmelon: {
    id: 'moonmelon',
    name: 'Moonmelon',
    emoji: '🍈',
    seedPrice: 15,
    sellPrice: 38,
    growDays: 4,
    seasons: ['Spring', 'Summer'],
    yield: 1,
    blurb: 'Sweet and round. Loves warm weather.',
    stages: ['#8fd07a', '#4e9a3d', '#9ed68a'],
  },
  starberry: {
    id: 'starberry',
    name: 'Starberry',
    emoji: '🍓',
    seedPrice: 20,
    sellPrice: 55,
    growDays: 3,
    seasons: ['Spring', 'Autumn'],
    yield: 2,
    blurb: 'Two berries per plant, worth the wait.',
    stages: ['#7ec850', '#3f8a35', '#e23b4e'],
  },
  goldenpumpkin: {
    id: 'goldenpumpkin',
    name: 'Golden Pumpkin',
    emoji: '🎃',
    seedPrice: 30,
    sellPrice: 95,
    growDays: 6,
    seasons: ['Summer', 'Autumn'],
    yield: 1,
    blurb: 'The festival prize crop. Slow, but golden.',
    stages: ['#8fd07a', '#2f6b2a', '#ff8c1a'],
  },
  frostturnip: {
    id: 'frostturnip',
    name: 'Frost Turnip',
    emoji: '🥕',
    seedPrice: 12,
    sellPrice: 30,
    growDays: 3,
    seasons: ['Winter', 'Autumn'],
    yield: 1,
    blurb: 'The only crop that laughs at the cold.',
    stages: ['#a8d8a0', '#5da83c', '#e8e0f0'],
  },
  emberpepper: {
    id: 'emberpepper',
    name: 'Ember Pepper',
    emoji: '🌶️',
    seedPrice: 25,
    sellPrice: 70,
    growDays: 5,
    seasons: ['Summer'],
    yield: 2,
    blurb: 'Summer-only spice. Two peppers a plant.',
    stages: ['#7ec850', '#3f8a35', '#d92b1f'],
  },
};

export const CROP_ORDER = ['sunpetal', 'moonmelon', 'starberry', 'goldenpumpkin', 'frostturnip', 'emberpepper'];

/** Growth stage 0..3 from days of watered growth (3 = ripe and ready). */
export function cropStage(crop, age) {
  if (age >= crop.growDays) return 3;
  if (age >= Math.ceil(crop.growDays * 0.66)) return 2;
  if (age >= 1) return 1;
  return 0;
}

/** A crop only grows in its seasons; out of season it stays frozen in time. */
export function cropGrowsInSeason(crop, season) {
  return crop.seasons.includes(season);
}

/** Days left until ripe, for the tooltip. */
export function daysToRipe(crop, age) {
  return Math.max(0, crop.growDays - age);
}

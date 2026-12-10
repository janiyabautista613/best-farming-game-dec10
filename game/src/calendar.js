// calendar.js — the farm's calendar: four seasons of seven days, a day counter,
// and weather that the player plans around (rain waters the fields for free).

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const SEASON_EMOJI = { Spring: '🌸', Summer: '☀️', Autumn: '🍂', Winter: '❄️' };

/** Season for an absolute day number (day 1 = Spring day 1). */
export function seasonForDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}

/** Day within the current season, 1-based. */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Human label: "Day 12 · Summer". */
export function dayLabel(day) {
  return `Day ${day} · ${seasonForDay(day)}`;
}

/** Season progress as 0..1 for the season bar. */
export function seasonProgress(day) {
  return dayInSeason(day) / DAYS_PER_SEASON;
}

const WEATHER_KINDS = [
  { id: 'sunny', label: 'Sunny', emoji: '☀️', rain: false },
  { id: 'sunny', label: 'Sunny', emoji: '☀️', rain: false },
  { id: 'sunny', label: 'Sunny', emoji: '☀️', rain: false },
  { id: 'cloudy', label: 'Cloudy', emoji: '⛅', rain: false },
  { id: 'cloudy', label: 'Cloudy', emoji: '⛅', rain: false },
  { id: 'rain', label: 'Rainy', emoji: '🌧️', rain: true },
  { id: 'rain', label: 'Rainy', emoji: '🌧️', rain: true },
];

/** Roll tomorrow's weather (seeded by day so a save always agrees). */
export function rollWeather(day) {
  let seed = day * 2654435761 % 4294967296;
  seed = (seed ^ (seed >>> 13)) >>> 0;
  return WEATHER_KINDS[seed % WEATHER_KINDS.length];
}

/** Clock label for the time of day, 0 = dawn .. 1 = dusk. */
export function clockLabel(t) {
  if (t < 0.2) return '🌅 Dawn';
  if (t < 0.45) return '☀️ Morning';
  if (t < 0.7) return '🌤️ Afternoon';
  if (t < 0.9) return '🌇 Evening';
  return '🌆 Dusk';
}

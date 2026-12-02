// 16-day four-season calendar: weather schedules, cistern rations, evaporation, and market bonuses

import { CROP_CATALOG } from './crops.js';

export function computeSeasonalMarketMultiplier(cropId, day) {
  const spec = CROP_CATALOG[cropId];
  if (!spec) return 1.0;
  const season = getSeasonForDay(day);
  return spec.bonusSeason === season.id ? spec.bonusMultiplier : 1.0;
}

export function getWeatherForecast(day) {
  const todaySeason = getSeasonForDay(day);
  const dayInSeason = ((Math.max(1, day) - 1) % 4);
  const todayWeatherId = todaySeason.weatherSchedule[dayInSeason] || 'sunny';
  const nextDay = day < YEAR_LENGTH_DAYS ? day + 1 : YEAR_LENGTH_DAYS;
  const tomorrowSeason = getSeasonForDay(nextDay);
  const tomorrowIndex = (nextDay - 1) % 4;
  const tomorrowWeatherId = tomorrowSeason.weatherSchedule[tomorrowIndex] || 'sunny';
  return {
    dayInSeason: dayInSeason + 1,
    season: todaySeason,
    tomorrowSeason,
    seasonChangesTomorrow: day < YEAR_LENGTH_DAYS && tomorrowSeason.id !== todaySeason.id,
    today: WEATHER_INFO[todayWeatherId],
    tomorrow: WEATHER_INFO[tomorrowWeatherId],
  };
}

export function getNextSeasonPreview(day) {
  const current = getSeasonForDay(day);
  const idx = SEASONS.findIndex((s) => s.id === current.id);
  const next = SEASONS[(idx + 1) % SEASONS.length];
  if (day > 12) return null;
  const leadCropId = next.featuredCrops[0];
  const leadSpec = CROP_CATALOG[leadCropId];
  return {
    season: next,
    leadCropId,
    leadCropName: leadSpec ? leadSpec.shortName : '',
    leadMultiplier: leadSpec ? leadSpec.bonusMultiplier : 1.0,
  };
}

export function getSeasonForDay(day) {
  const clamped = Math.max(1, Math.min(YEAR_LENGTH_DAYS, day));
  const idx = Math.floor((clamped - 1) / 4);
  return SEASONS[idx];
}

export const YEAR_LENGTH_DAYS = 16;

export const SEASONS = [
  {
    id: 'dewtide',
    name: 'Dewtide',
    shortName: 'DEW',
    startDay: 1,
    endDay: 4,
    cisternCapacity: 18,
    baseEvaporation: 0,
    weatherSchedule: ['drizzle', 'rain', 'sunny', 'drizzle'],
    featuredCrops: ['dewcress'],
    frostSlow: false,
    beetleSeason: false,
    headline: 'Mist & rain; abundant cistern, watch Saffron overwatering.',
  },
  {
    id: 'highSun',
    name: 'High Sun',
    shortName: 'SUN',
    startDay: 5,
    endDay: 8,
    cisternCapacity: 12,
    baseEvaporation: 1,
    weatherSchedule: ['sunny', 'sunny', 'heat', 'sunny'],
    featuredCrops: ['sunspireMelon', 'saffronBulb'],
    frostSlow: false,
    beetleSeason: false,
    headline: 'Bright heat; scarce cistern (12), Melon x1.9 & Saffron x1.8.',
  },
  {
    id: 'amberGust',
    name: 'Amber Gust',
    shortName: 'GUST',
    startDay: 9,
    endDay: 12,
    cisternCapacity: 14,
    baseEvaporation: 2,
    weatherSchedule: ['windy', 'sunny', 'windy', 'breeze'],
    featuredCrops: ['copperFig', 'lanternPepper'],
    frostSlow: false,
    beetleSeason: true,
    headline: 'Dry gusts (-2 water) & beetles; Fig x1.8 & Pepper x1.7.',
  },
  {
    id: 'frostveil',
    name: 'Frostveil',
    shortName: 'FROST',
    startDay: 13,
    endDay: 16,
    cisternCapacity: 15,
    baseEvaporation: 1,
    weatherSchedule: ['frost', 'drizzle', 'frost', 'clearFrost'],
    featuredCrops: ['frostmint'],
    frostSlow: true,
    beetleSeason: false,
    headline: 'Coastal frost slows unmulched beds; Frostmint x2.0.',
  },
];

export const WEATHER_INFO = {
  drizzle: { id: 'drizzle', label: 'Drizzle', rainBonus: 1, evapRate: 0 },
  rain: { id: 'rain', label: 'Rain', rainBonus: 2, evapRate: 0 },
  sunny: { id: 'sunny', label: 'Sunny', rainBonus: 0, evapRate: 1 },
  heat: { id: 'heat', label: 'High Heat', rainBonus: 0, evapRate: 2 },
  windy: { id: 'windy', label: 'Dry Gust', rainBonus: 0, evapRate: 2 },
  breeze: { id: 'breeze', label: 'Warm Breeze', rainBonus: 0, evapRate: 1 },
  frost: { id: 'frost', label: 'Frost Mist', rainBonus: 0, evapRate: 1 },
  clearFrost: { id: 'clearFrost', label: 'Crisp Frost', rainBonus: 0, evapRate: 1 },
};

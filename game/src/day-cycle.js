// End-of-day twilight transition, overnight soil & crop carry-over, crate freshness aging, and Almanac summary

import { CROP_CATALOG } from './crops.js';
import { YEAR_LENGTH_DAYS, getSeasonForDay, getWeatherForecast } from './seasons.js';
import { applyOvernightSoilCarryOver } from './soil.js';
import { computeAlmanacYearScore } from './state.js';

export function beginTwilightEndDay(state, fx = null) {
  if (state.phase !== 'playing') return null;

  const closingDay = state.day;
  const isFinalDay = closingDay >= YEAR_LENGTH_DAYS;
  const nextDay = isFinalDay ? closingDay : closingDay + 1;
  const forecast = getWeatherForecast(closingDay);
  const overnightWeather = forecast.tomorrow;
  const nextSeason = getSeasonForDay(nextDay);
  const seasonChanged = !isFinalDay && nextSeason.id !== forecast.season.id;

  let moistCarried = 0;
  let cropsGrew = 0;
  let cropsRipened = 0;
  let cropsWilted = 0;
  let cropsRotted = 0;
  let beetlesArrived = 0;
  let shieldedCount = 0;

  for (let i = 0; i < state.plots.length; i++) {
    const r = applyOvernightSoilCarryOver(state.plots, i, overnightWeather, nextSeason, nextDay);
    if (r.moistCarry) moistCarried += 1;
    if (r.grew) cropsGrew += 1;
    if (r.ripened) cropsRipened += 1;
    if (r.wilted) cropsWilted += 1;
    if (r.rotted) cropsRotted += 1;
    if (r.beetleArrived) beetlesArrived += 1;
    if (r.shielded) shieldedCount += 1;
  }

  // Age harvested items in Harvest Crate (freshness 2 -> 1 -> 0 stale -30%)
  for (const item of state.harvestCrate) {
    item.freshness = Math.max(0, item.freshness - 1);
  }

  // Aggregate sales recorded during closing day
  const salesByCrop = new Map();
  let totalDaySales = 0;
  for (const sale of state.daySalesLog) {
    totalDaySales += sale.subtotal;
    const prev = salesByCrop.get(sale.cropId) || { name: sale.name, qty: 0, mult: sale.mult, subtotal: 0 };
    prev.qty += sale.qty;
    prev.subtotal += sale.subtotal;
    salesByCrop.set(sale.cropId, prev);
  }

  const featuredHighlights = nextSeason.featuredCrops.map((cropId) => {
    const spec = CROP_CATALOG[cropId];
    return `${spec.shortName} x${spec.bonusMultiplier.toFixed(1)}`;
  });

  state.lastReport = {
    completedDay: closingDay,
    nextDay,
    isFinalDay,
    closingSeason: forecast.season,
    nextSeason,
    seasonChanged,
    overnightWeather,
    salesList: [...salesByCrop.values()],
    totalDaySales,
    moistCarried,
    cropsGrew,
    cropsRipened,
    cropsWilted,
    cropsRotted,
    beetlesArrived,
    shieldedCount,
    nextCisternWater: nextSeason.cisternCapacity,
    featuredHighlights,
    yearScore: isFinalDay ? computeAlmanacYearScore(state) : null,
  };

  state.phase = 'twilight';
  state.twilightProgress = 0;
  state.almanacSlide = 0;
  state.harvestStreak = 0;

  if (fx) {
    fx.play('endDay');
  }
  return state.lastReport;
}

export function advanceMorningFromAlmanac(state, fx = null) {
  if (state.phase !== 'almanac' && state.phase !== 'yearEnd') return false;
  if (state.lastReport && state.lastReport.isFinalDay) {
    state.phase = 'yearEnd';
    return false;
  }
  state.day = Math.min(YEAR_LENGTH_DAYS, state.day + 1);
  const season = getSeasonForDay(state.day);
  state.cisternMax = season.cisternCapacity;
  state.cisternWater = season.cisternCapacity;
  state.daySalesLog = [];
  state.phase = 'playing';
  state.twilightProgress = 0;
  state.almanacSlide = 0;
  state.statusHint = `Day ${state.day} — ${season.name}. Rain Cistern filled (${state.cisternWater}).`;
  if (fx) {
    fx.play('refill');
  }
  return true;
}

export function updateDayTransition(state, dt) {
  // Smooth ease-out gardener movement (140ms) and action timers
  const g = state.gardener;
  if (g.moveT < 1) {
    g.moveT = Math.min(1, g.moveT + dt / 0.14);
    const ease = 1 - Math.pow(1 - g.moveT, 3);
    g.x = g.startX + (g.targetX - g.startX) * ease;
    g.y = g.startY + (g.targetY - g.startY) * ease;
  }
  if (g.actionTimer > 0) {
    g.actionTimer = Math.max(0, g.actionTimer - dt);
    if (g.actionTimer === 0) {
      g.actionType = 'idle';
      g.holdingCan = state.activeTool === 'water';
    }
  }

  for (const plot of state.plots) {
    if (plot.squash > 0) plot.squash = Math.max(0, plot.squash - dt / 0.14);
    if (plot.wateredFlash > 0) plot.wateredFlash = Math.max(0, plot.wateredFlash - dt / 0.45);
    if (plot.stagePulse > 0) plot.stagePulse = Math.max(0, plot.stagePulse - dt / 0.65);
  }

  if (state.phase === 'twilight') {
    state.twilightProgress = Math.min(1, state.twilightProgress + dt / 0.7);
    if (state.twilightProgress >= 1) {
      state.phase = state.lastReport && state.lastReport.isFinalDay ? 'yearEnd' : 'almanac';
    }
  }
  if (state.phase === 'almanac' || state.phase === 'yearEnd') {
    state.almanacSlide = Math.min(1, state.almanacSlide + dt / 0.28);
  }
}

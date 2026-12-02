// Single world state: 4 cedar beds (16 plots), gardener pose, Rain Cistern, inventories, and Almanac score

import { CROP_CATALOG, CROP_ORDER } from './crops.js';
import { SEASONS, computeSeasonalMarketMultiplier, getSeasonForDay } from './seasons.js';
import { createEmptySoilPlot } from './soil.js';

export const MULCH_COST = 6;
export const CAN_MAX_WATER = 10;

export function syncPlotLayoutCoordinates(state) {
  // 4 raised cedar beds in a clean 2x2 terrace layout leaving ~76% stage hero area
  // Stage interior: x 110..1170, y 76..698; center stone aisle x 578..702, y 352..424
  const bedOrigins = [
    { x: 170, y: 128 }, // Bed 0: Top-Left
    { x: 750, y: 128 }, // Bed 1: Top-Right
    { x: 170, y: 422 }, // Bed 2: Bottom-Left
    { x: 750, y: 422 }, // Bed 3: Bottom-Right
  ];
  const plotW = 166;
  const plotH = 104;
  const gapX = 16;
  const gapY = 16;

  state.beds = bedOrigins.map((origin, bedIdx) => ({
    index: bedIdx,
    x: origin.x - 16,
    y: origin.y - 14,
    w: plotW * 2 + gapX + 32,
    h: plotH * 2 + gapY + 28,
  }));

  for (const plot of state.plots) {
    const origin = bedOrigins[plot.bedIndex];
    const col = plot.slotIndex % 2;
    const row = Math.floor(plot.slotIndex / 2);
    plot.x = origin.x + col * (plotW + gapX);
    plot.y = origin.y + row * (plotH + gapY);
    plot.w = plotW;
    plot.h = plotH;
  }

  state.cisternRect = { x: 576, y: 102, w: 128, h: 108 };
}

export function createInitialGardenState() {
  const plots = [];
  for (let bed = 0; bed < 4; bed++) {
    const bedCol = (bed % 2) * 2;
    const bedRow = Math.floor(bed / 2) * 2;
    for (let slot = 0; slot < 4; slot++) {
      const gx = bedCol + (slot % 2);
      const gy = bedRow + Math.floor(slot / 2);
      plots.push(createEmptySoilPlot(bed, slot, gx, gy));
    }
  }

  // Give starter terrace gentle natural variety (most moist 1, a few sunlit dry ochre 0, a rich humus corner 2)
  const initialMoisture = [1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0];
  const initialHumus = [1, 2, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 2, 1, 1];
  for (let i = 0; i < plots.length; i++) {
    plots[i].moisture = initialMoisture[i];
    plots[i].humus = initialHumus[i];
  }

  const firstSeason = SEASONS[0];
  const state = {
    day: 1,
    florins: 60,
    totalEarned: 0,
    cisternWater: firstSeason.cisternCapacity,
    cisternMax: firstSeason.cisternCapacity,
    canWater: CAN_MAX_WATER,
    canMax: CAN_MAX_WATER,
    mulchStock: 3,
    seeds: {
      dewcress: 3,
      saffronBulb: 2,
      sunspireMelon: 1,
      copperFig: 0,
      lanternPepper: 1,
      frostmint: 1,
    },
    harvestCrate: [], // [{ cropId, qty, prime, beetleDamaged, qualityMultiplier, freshness: 2 }]
    harvestedSpecies: {},
    harvestCount: 0,
    harvestStreak: 0,
    activeTool: 'seed:dewcress', // 'water' | 'mulch' | 'harvest' | 'seed:<id>'
    selectedPlotIndex: 0,
    hoverPlotIndex: -1,
    hoverHudId: null,
    plots,
    beds: [],
    cisternRect: { x: 576, y: 102, w: 128, h: 108 },
    gardener: {
      x: 616,
      y: 298,
      startX: 616,
      startY: 298,
      targetX: 616,
      targetY: 298,
      moveT: 1,
      facing: -1,
      actionType: 'idle', // 'idle' | 'water' | 'plant' | 'harvest' | 'mulch' | 'refill'
      actionTimer: 0,
      actionTargetX: 420,
      actionTargetY: 240,
      holdingCan: true,
    },
    phase: 'playing', // 'playing' | 'twilight' | 'almanac' | 'yearEnd'
    twilightProgress: 0,
    almanacSlide: 0,
    daySalesLog: [],
    lastReport: null,
    muted: false,
    statusHint: 'Click a plot to plant or water — End Day grows moist beds.',
    clock: 0,
  };

  syncPlotLayoutCoordinates(state);
  return state;
}

export function getHarvestCrateValuation(state) {
  let total = 0;
  for (const item of state.harvestCrate) {
    const spec = CROP_CATALOG[item.cropId];
    if (!spec) continue;
    const seasonMult = computeSeasonalMarketMultiplier(item.cropId, state.day);
    const freshnessMult = item.freshness <= 0 ? 0.7 : 1.0;
    const unitPrice = Math.round(spec.basePrice * seasonMult * item.qualityMultiplier * freshnessMult);
    total += unitPrice * item.qty;
  }
  return total;
}

export function computeAlmanacYearScore(state) {
  const masteredCount = CROP_ORDER.filter((id) => Boolean(state.harvestedSpecies[id])).length;
  const masteryBonus = masteredCount === CROP_ORDER.length ? 120 : masteredCount * 15;
  const crateValue = getHarvestCrateValuation(state);
  const season = getSeasonForDay(state.day);
  return {
    florins: state.florins,
    crateValue,
    masteredCount,
    totalSpecies: CROP_ORDER.length,
    masteryBonus,
    seasonName: season.name,
    totalScore: state.florins + crateValue + masteryBonus,
  };
}

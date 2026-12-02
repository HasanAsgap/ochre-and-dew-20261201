// Same-frame responsive gardening actions: plant, water, mulch, harvest, shoo beetles, refill, buy, sell

import { CROP_CATALOG, advanceCropRegrowStage, computeGrowthStage } from './crops.js';
import { computeSeasonalMarketMultiplier } from './seasons.js';
import { calculateHarvestQualityAndYield } from './soil.js';
import { MULCH_COST, getHarvestCrateValuation } from './state.js';

function moveGardenerNearPlot(state, plot, actionType, duration = 0.55) {
  const g = state.gardener;
  const plotCx = plot.x + plot.w * 0.5;
  const plotCy = plot.y + plot.h * 0.5;
  // Keep gardener standing cleanly on the central limestone cross-aisle beside the target bed
  const onLeftBeds = plot.bedIndex === 0 || plot.bedIndex === 2;
  const anchorX = onLeftBeds ? 586 : 694;
  const anchorY = Math.max(228, Math.min(622, plotCy + 14));
  g.startX = g.x;
  g.startY = g.y;
  g.targetX = anchorX;
  g.targetY = anchorY;
  g.moveT = 0;
  g.facing = plotCx < anchorX ? -1 : 1;
  g.actionType = actionType;
  g.actionTimer = duration;
  g.actionTargetX = plotCx;
  g.actionTargetY = plotCy;
  g.holdingCan = actionType === 'water' || actionType === 'refill' || state.activeTool === 'water';
}

export function plantSeedInPlot(state, plotIndex, cropId, fx = null) {
  const plot = state.plots[plotIndex];
  const spec = CROP_CATALOG[cropId];
  if (!plot || !spec) return false;
  if (plot.crop && !plot.crop.wilted) return false;
  if ((state.seeds[cropId] || 0) <= 0) {
    if (!buySeedPacket(state, cropId, fx)) {
      state.statusHint = `Need ${spec.seedCost} Florins for ${spec.name} seed.`;
      return false;
    }
  }
  state.seeds[cropId] -= 1;
  plot.crop = {
    id: cropId,
    progress: 0,
    stage: 0,
    ready: false,
    regrowing: false,
    harvestsDone: 0,
    wilted: false,
    beetle: false,
    frostDelayed: false,
  };
  plot.squash = 1.0;
  moveGardenerNearPlot(state, plot, 'plant', 0.45);
  state.statusHint = `Planted ${spec.name} (${spec.daysToGrow}d).`;
  if (fx) {
    const cx = plot.x + plot.w * 0.5;
    const cy = plot.y + plot.h * 0.52;
    fx.soil(cx, cy);
    fx.label(cx, cy - 26, `-1 ${spec.shortName} Seed`, '#F2E8D5');
    fx.play('plant');
  }
  return true;
}

export function waterPlotWithCopperCan(state, plotIndex, fx = null) {
  const plot = state.plots[plotIndex];
  if (!plot) return false;
  if (state.canWater <= 0) {
    if (state.cisternWater > 0) {
      refillCanAtRainCistern(state, fx);
    } else {
      state.statusHint = 'Rain Cistern is empty until tomorrow morning.';
      return false;
    }
  }
  if (plot.moisture >= 3) {
    state.statusHint = 'Soil is already soaked (3/3) — avoid overwatering Saffron!';
    return false;
  }
  state.canWater = Math.max(0, state.canWater - 1);
  plot.moisture = Math.min(3, plot.moisture + 1);
  plot.wateredFlash = 1.0;
  plot.squash = 0.75;
  moveGardenerNearPlot(state, plot, 'water', 0.65);
  state.statusHint = `Watered plot (${plot.moisture}/3 moisture). Can ${state.canWater}/${state.canMax}.`;
  if (fx) {
    const cx = plot.x + plot.w * 0.5;
    const cy = plot.y + plot.h * 0.55;
    fx.water(cx, cy);
    fx.label(cx, cy - 24, `Moisture ${plot.moisture}/3`, '#8ED0E8');
    fx.play('water');
  }
  return true;
}

export function applyStrawMulchToPlot(state, plotIndex, fx = null) {
  const plot = state.plots[plotIndex];
  if (!plot) return false;
  if (plot.mulchDays >= 2) {
    state.statusHint = 'Plot already wears fresh straw mulch (2d).';
    return false;
  }
  if (state.mulchStock <= 0) {
    if (state.florins < MULCH_COST) {
      state.statusHint = `Need ${MULCH_COST} Florins to buy straw mulch.`;
      return false;
    }
    state.florins -= MULCH_COST;
    state.mulchStock += 1;
  }
  state.mulchStock -= 1;
  plot.mulchDays = 2;
  plot.squash = 0.8;
  moveGardenerNearPlot(state, plot, 'mulch', 0.45);
  state.statusHint = 'Applied golden straw mulch (buffers heat & frost for 2d).';
  if (fx) {
    const cx = plot.x + plot.w * 0.5;
    const cy = plot.y + plot.h * 0.55;
    fx.soil(cx, cy);
    fx.label(cx, cy - 24, 'Mulched 2d', '#F7C96B');
    fx.play('plant');
  }
  return true;
}

export function shooBeetleFromPlot(state, plotIndex, fx = null) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop || !plot.crop.beetle) return false;
  plot.crop.beetle = false;
  plot.squash = 0.9;
  moveGardenerNearPlot(state, plot, 'harvest', 0.35);
  state.statusHint = 'Shooed leaf beetle away! Plant Frostmint beside peppers to shield.';
  if (fx) {
    const cx = plot.x + plot.w * 0.5;
    const cy = plot.y + plot.h * 0.48;
    fx.label(cx, cy - 24, 'Beetle Cleared!', '#7BAE7F');
    fx.play('harvest', 0);
  }
  return true;
}

export function harvestPlotToCrate(state, plotIndex, fx = null) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return false;

  if (plot.crop.wilted) {
    plot.crop = null;
    plot.squash = 0.6;
    state.statusHint = 'Cleared wilted stems from plot.';
    if (fx) {
      fx.soil(plot.x + plot.w * 0.5, plot.y + plot.h * 0.52);
      fx.play('plant');
    }
    return true;
  }

  if (!plot.crop.ready) return false;
  const spec = CROP_CATALOG[plot.crop.id];
  const { qty, prime, beetleDamaged, qualityMultiplier } = calculateHarvestQualityAndYield(plot, spec);

  // Merge into existing identical crate slot if available (keeps crate clean up to 4 visible slots)
  const existing = state.harvestCrate.find(
    (entry) => entry.cropId === spec.id && entry.prime === prime && entry.beetleDamaged === beetleDamaged && entry.freshness === 2
  );
  if (existing) {
    existing.qty += qty;
  } else {
    state.harvestCrate.push({
      cropId: spec.id,
      qty,
      prime,
      beetleDamaged,
      qualityMultiplier,
      freshness: 2,
    });
  }

  // Soil humus carry-over update on harvest (heavy crops drain -1, Frostmint enriches +1)
  plot.humus = Math.max(0, Math.min(3, plot.humus + spec.humusDeltaOnHarvest));
  state.harvestedSpecies[spec.id] = (state.harvestedSpecies[spec.id] || 0) + qty;
  state.harvestCount += qty;

  const estMult = computeSeasonalMarketMultiplier(spec.id, state.day);
  const estValue = Math.round(spec.basePrice * estMult * qualityMultiplier) * qty;

  // Check if crop regrows (Saffron Bulb / Lantern Pepper)
  const regrows = advanceCropRegrowStage(plot.crop, spec);
  if (!regrows) {
    plot.crop = null;
  } else {
    plot.crop.stage = computeGrowthStage(plot.crop);
  }

  plot.squash = 1.0;
  moveGardenerNearPlot(state, plot, 'harvest', 0.48);
  const streak = state.harvestStreak;
  state.harvestStreak = Math.min(6, streak + 1);
  state.statusHint = `Harvested ${qty}x ${spec.name}${prime ? ' (Prime!)' : ''}${regrows ? ' — regrowing!' : ''}`;

  if (fx) {
    const cx = plot.x + plot.w * 0.5;
    const cy = plot.y + plot.h * 0.45;
    fx.harvest(cx, cy, spec.accentColor, 1080, 745);
    fx.label(cx, cy - 28, `+${estValue} Fl${prime ? ' ★' : ''}`, '#F7C96B');
    fx.play('harvest', streak);
  }
  return true;
}

export function refillCanAtRainCistern(state, fx = null) {
  const needed = state.canMax - state.canWater;
  if (needed <= 0) {
    state.statusHint = 'Copper Watering Can is already full (10/10).';
    return false;
  }
  if (state.cisternWater <= 0) {
    state.statusHint = 'Rain Cistern is dry for today — refills at dawn.';
    return false;
  }
  const drawn = Math.min(needed, state.cisternWater);
  state.canWater += drawn;
  state.cisternWater -= drawn;

  const g = state.gardener;
  g.startX = g.x;
  g.startY = g.y;
  g.targetX = 640;
  g.targetY = 232;
  g.moveT = 0;
  g.actionType = 'refill';
  g.actionTimer = 0.5;
  g.holdingCan = true;
  state.statusHint = `Refilled +${drawn} water from Rain Cistern (${state.cisternWater} left).`;

  if (fx) {
    fx.water(640, 158);
    fx.label(640, 128, `+${drawn} Water`, '#8ED0E8');
    fx.play('refill');
  }
  return true;
}

export function buySeedPacket(state, cropId, fx = null) {
  const spec = CROP_CATALOG[cropId];
  if (!spec) return false;
  if (state.florins < spec.seedCost) {
    state.statusHint = `Not enough Florins (${state.florins}/${spec.seedCost}) for ${spec.name}.`;
    return false;
  }
  state.florins -= spec.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.statusHint = `Bought 1 ${spec.name} seed (-${spec.seedCost} Fl).`;
  if (fx) {
    fx.label(640, 680, `+1 ${spec.shortName} Seed`, '#F2E8D5');
    fx.play('coin');
  }
  return true;
}

export function sellHarvestCrate(state, fx = null) {
  if (state.harvestCrate.length === 0) {
    state.statusHint = 'Harvest Crate is empty — pick ripe crops first.';
    return 0;
  }
  const total = getHarvestCrateValuation(state);
  const summaryLines = state.harvestCrate.map((item) => {
    const spec = CROP_CATALOG[item.cropId];
    const mult = computeSeasonalMarketMultiplier(item.cropId, state.day);
    const freshMult = item.freshness <= 0 ? 0.7 : 1.0;
    const subtotal = Math.round(spec.basePrice * mult * item.qualityMultiplier * freshMult) * item.qty;
    return { cropId: item.cropId, name: spec.name, qty: item.qty, mult, subtotal };
  });
  state.daySalesLog.push(...summaryLines);
  state.florins += total;
  state.totalEarned += total;
  state.harvestCrate = [];
  state.harvestStreak = 0;
  state.statusHint = `Sold Harvest Crate for +${total} Florins!`;

  if (fx) {
    fx.harvest(1080, 740, '#E8A838', 950, 34);
    fx.label(1080, 690, `+${total} Florins`, '#F7C96B');
    fx.play('coin');
  }
  return total;
}

export function executePlotSmartAction(state, plotIndex, fx = null) {
  const plot = state.plots[plotIndex];
  if (!plot || state.phase !== 'playing') return false;
  state.selectedPlotIndex = plotIndex;

  // 1. Contextual priority: beetle -> ripe crop -> wilted crop
  if (plot.crop && plot.crop.beetle) {
    return shooBeetleFromPlot(state, plotIndex, fx);
  }
  if (plot.crop && plot.crop.ready) {
    return harvestPlotToCrate(state, plotIndex, fx);
  }
  if (plot.crop && plot.crop.wilted) {
    return harvestPlotToCrate(state, plotIndex, fx);
  }

  // 2. Active tool action
  if (state.activeTool === 'water') {
    return waterPlotWithCopperCan(state, plotIndex, fx);
  }
  if (state.activeTool === 'mulch') {
    return applyStrawMulchToPlot(state, plotIndex, fx);
  }
  if (state.activeTool === 'harvest') {
    if (plot.crop && !plot.crop.ready) {
      state.statusHint = 'Crop still growing — water it and press End Day.';
    }
    return false;
  }
  if (state.activeTool.startsWith('seed:')) {
    const cropId = state.activeTool.slice(5);
    if (!plot.crop) {
      return plantSeedInPlot(state, plotIndex, cropId, fx);
    }
    // Smart fallback: clicking an already-planted growing crop with a seed selected waters it!
    return waterPlotWithCopperCan(state, plotIndex, fx);
  }
  return false;
}

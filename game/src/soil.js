// Persistent soil simulation: moisture 0..3, humus 0..3, 2-day straw mulch, companion pest shield, overnight carry-over

import { CROP_CATALOG, computeGrowthStage } from './crops.js';

export function applyOvernightSoilCarryOver(plots, plotIndex, weather, season, nextDay) {
  const plot = plots[plotIndex];
  const report = {
    grew: false,
    ripened: false,
    wilted: false,
    rotted: false,
    beetleArrived: false,
    shielded: false,
    moistCarry: false,
  };

  // Overnight rainfall wets soil first before evaporation and crop draw
  const rainGain = weather.rainBonus || 0;
  let moisture = Math.min(3, plot.moisture + rainGain);

  // Evaluate crop growth & risks using moisture available overnight
  if (plot.crop && !plot.crop.wilted) {
    const spec = CROP_CATALOG[plot.crop.id];
    const targetDays = plot.crop.regrowing ? spec.regrowDays : spec.daysToGrow;

    if (spec.rotsWhenSoaked && moisture >= 3) {
      if (plot.crop.progress > 0) {
        plot.crop.progress = Math.max(0, plot.crop.progress - 1);
      } else {
        plot.crop.wilted = true;
      }
      plot.crop.ready = false;
      plot.crop.stage = computeGrowthStage(plot.crop);
      report.rotted = true;
    } else if (moisture < spec.minMoisture) {
      if (spec.wiltsWhenDry) {
        plot.crop.wilted = true;
        plot.crop.ready = false;
        report.wilted = true;
      }
    } else if (!plot.crop.ready) {
      // Frostveil slows unmulched non-hardy crops by delaying every odd frost night
      const frostSlowed = season.frostSlow && !spec.frostHardy && plot.mulchDays <= 0 && !plot.crop.frostDelayed;
      if (frostSlowed) {
        plot.crop.frostDelayed = true;
      } else {
        plot.crop.frostDelayed = false;
        plot.crop.progress += 1;
        plot.crop.stage = computeGrowthStage(plot.crop);
        plot.crop.ready = plot.crop.progress >= targetDays;
        plot.stagePulse = 1.0;
        report.grew = true;
        if (plot.crop.ready) report.ripened = true;
      }
    }

    // Amber Gust beetle risk on beetle-prone crops (Lantern Pepper) unless Frostmint-shielded
    if (season.beetleSeason && spec.beetleProne && !plot.crop.wilted && plot.crop.stage >= 2) {
      const shielded = hasCompanionPestShield(plots, plotIndex);
      if (shielded) {
        plot.crop.beetle = false;
        report.shielded = true;
      } else if (!plot.crop.beetle && ((nextDay + plotIndex) % 2 === 0)) {
        plot.crop.beetle = true;
        report.beetleArrived = true;
      }
    }

    // Crop water draw (thirsty melons drain more; mulch buffers 1 point of evaporation)
    const cropDraw = Math.max(0, spec.waterUse - 1);
    moisture = Math.max(0, moisture - cropDraw);
  }

  // Weather evaporation mitigated by straw mulch (holds 1 level of heat/wind evaporation)
  const rawEvap = weather.evapRate !== undefined ? weather.evapRate : (season.baseEvaporation || 0);
  const netEvap = plot.mulchDays > 0 ? Math.max(0, rawEvap - 1) : rawEvap;
  moisture = Math.max(0, Math.min(3, moisture - netEvap));

  // If soil started wet (2+) and survived evaporation, it carries moisture cleanly into morning
  plot.moisture = moisture;
  report.moistCarry = plot.moisture >= 1;

  // Mulch decays after protecting overnight; decaying final mulch adds +1 humus enrichment
  if (plot.mulchDays > 0) {
    plot.mulchDays -= 1;
    if (plot.mulchDays === 0 && plot.humus < 3) {
      plot.humus = Math.min(3, plot.humus + 1);
    }
  }

  return report;
}

export function hasCompanionPestShield(plots, plotIndex) {
  const plot = plots[plotIndex];
  if (!plot) return false;
  for (let i = 0; i < plots.length; i++) {
    if (i === plotIndex) continue;
    const other = plots[i];
    if (other.bedIndex !== plot.bedIndex) continue;
    if (!other.crop || other.crop.wilted) continue;
    const spec = CROP_CATALOG[other.crop.id];
    if (!spec || !spec.companionShield) continue;
    const manhattan = Math.abs(other.gridX - plot.gridX) + Math.abs(other.gridY - plot.gridY);
    if (manhattan === 1) return true;
  }
  return false;
}

export function calculateHarvestQualityAndYield(plot, spec) {
  const prime = plot.humus >= 2;
  let qty = 1;
  if (spec.humusMultiYield) {
    qty = plot.humus >= 2 ? 3 : plot.humus === 1 ? 2 : 1;
  }
  const beetleDamaged = Boolean(plot.crop && plot.crop.beetle);
  const qualityMultiplier = (prime ? 1.25 : 1.0) * (beetleDamaged ? 0.65 : 1.0);
  return { qty, prime, beetleDamaged, qualityMultiplier };
}

export function createEmptySoilPlot(bedIndex, slotIndex, gridX, gridY) {
  return {
    index: bedIndex * 4 + slotIndex,
    bedIndex,
    slotIndex,
    gridX,
    gridY,
    x: 0,
    y: 0,
    w: 142,
    h: 108,
    moisture: 1,
    humus: 1,
    mulchDays: 0,
    crop: null,
    squash: 0,
    wateredFlash: 0,
    stagePulse: 0,
  };
}

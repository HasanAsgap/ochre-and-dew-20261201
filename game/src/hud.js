// Icon-dominant Almanac HUD (top calendar strip, bottom tool/seed/crate dock, hover tooltips,
// and right-side 38%-width End-Day Almanac Summary parchment card leaving 62% of the garden visible).

import { CROP_CATALOG, CROP_ORDER } from './crops.js';
import { drawCropIcon } from './flora-art.js';
import { PALETTE, SEASON_LIGHTING } from './palette.js';
import { SEASONS, YEAR_LENGTH_DAYS, computeSeasonalMarketMultiplier, getNextSeasonPreview, getWeatherForecast } from './seasons.js';
import { hasCompanionPestShield } from './soil.js';
import { MULCH_COST, computeAlmanacYearScore, getHarvestCrateValuation } from './state.js';

export const HUD_LAYOUT = {
  muteBtn: { x: 1080, y: 12, w: 38, h: 44 },
  endDayBtn: { x: 1126, y: 10, w: 140, h: 48 },
  tools: [
    { id: 'water', key: 'W', label: 'Can', x: 14, y: 714, w: 82, h: 74 },
    { id: 'mulch', key: 'M', label: 'Mulch', x: 102, y: 714, w: 82, h: 74 },
    { id: 'harvest', key: 'H', label: 'Pick', x: 190, y: 714, w: 82, h: 74 },
  ],
  seedStartX: 286,
  seedY: 714,
  seedW: 102,
  seedH: 74,
  seedGap: 7,
  crateRect: { x: 948, y: 714, w: 318, h: 74 },
  sellBtn: { x: 1146, y: 722, w: 112, h: 58 },
  almanacPanel: { x: 786, y: 80, w: 478, h: 616 },
  beginDayBtn: { x: 820, y: 626, w: 410, h: 52 },
};

export function hitTestHud(x, y, state) {
  const inRect = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

  // Almanac / Year-End modal button takes priority when visible
  if (state.phase === 'almanac' || state.phase === 'yearEnd') {
    if (inRect(HUD_LAYOUT.beginDayBtn)) return { type: 'beginDay', id: 'beginDay' };
    if (inRect(HUD_LAYOUT.almanacPanel)) return { type: 'almanacBody', id: 'almanacBody' };
  }

  if (inRect(HUD_LAYOUT.muteBtn)) return { type: 'mute', id: 'mute' };
  if (inRect(HUD_LAYOUT.endDayBtn)) return { type: 'endDay', id: 'endDay' };

  for (const tool of HUD_LAYOUT.tools) {
    if (inRect(tool)) return { type: 'tool', id: tool.id };
  }

  for (let i = 0; i < CROP_ORDER.length; i++) {
    const sx = HUD_LAYOUT.seedStartX + i * (HUD_LAYOUT.seedW + HUD_LAYOUT.seedGap);
    if (x >= sx && x <= sx + HUD_LAYOUT.seedW && y >= HUD_LAYOUT.seedY && y <= HUD_LAYOUT.seedY + HUD_LAYOUT.seedH) {
      return { type: 'seed', id: CROP_ORDER[i], index: i };
    }
  }

  if (inRect(HUD_LAYOUT.sellBtn)) return { type: 'sell', id: 'sell' };
  if (inRect(HUD_LAYOUT.crateRect)) return { type: 'crate', id: 'crate' };

  // Rain Cistern hit box on terrace
  if (inRect(state.cisternRect)) return { type: 'cistern', id: 'cistern' };

  // 16 soil plots
  for (const plot of state.plots) {
    if (inRect(plot)) return { type: 'plot', index: plot.index, id: `plot:${plot.index}` };
  }
  return null;
}

export function renderAlmanacHud(ctx, state, time) {
  const forecast = getWeatherForecast(state.day);
  const season = forecast.season;
  const lighting = SEASON_LIGHTING[season.id] || SEASON_LIGHTING.dewtide;

  drawTopCalendarBar(ctx, state, forecast, lighting);
  drawBottomLedgerDock(ctx, state, season);

  if (state.phase === 'playing') {
    drawContextualTooltip(ctx, state);
  }
  if (state.phase === 'almanac' || state.phase === 'yearEnd') {
    drawAlmanacSummaryPanel(ctx, state, time);
  }
}

function drawWeatherGlyph(ctx, weatherId, cx, cy, r = 12) {
  const ink = PALETTE.inkOutline;
  ctx.save();
  ctx.translate(cx, cy);
  if (weatherId === 'sunny' || weatherId === 'heat') {
    ctx.strokeStyle = PALETTE.saffronAmber;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.65), Math.sin(a) * (r * 0.65));
      ctx.lineTo(Math.cos(a) * (r * 1.15), Math.sin(a) * (r * 1.15));
      ctx.stroke();
    }
    ctx.fillStyle = weatherId === 'heat' ? '#FF9838' : PALETTE.saffronBright;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (weatherId === 'drizzle' || weatherId === 'rain') {
    ctx.fillStyle = '#D5E5EC';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-4, -3, r * 0.48, 0, Math.PI * 2);
    ctx.arc(4, -3, r * 0.44, 0, Math.PI * 2);
    ctx.arc(0, -6, r * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.cisternCerulean;
    for (const dx of weatherId === 'rain' ? [-5, 0, 5] : [-3, 3]) {
      ctx.beginPath();
      ctx.ellipse(dx, 6, 2.2, 4.2, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weatherId === 'windy' || weatherId === 'breeze') {
    ctx.strokeStyle = PALETTE.terracottaCopper;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r, -4);
    ctx.quadraticCurveTo(0, -8, r * 0.6, -4);
    ctx.arc(r * 0.6, -7, 3, Math.PI * 0.5, Math.PI * 1.9, true);
    ctx.moveTo(-r * 0.8, 4);
    ctx.quadraticCurveTo(2, 1, r * 0.9, 4);
    ctx.stroke();
  } else {
    // Frost snowflake emblem
    ctx.strokeStyle = '#529FA8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.frostGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCopperCanGlyph(ctx, cx, cy, scale = 1.0) {
  const ink = PALETTE.inkOutline;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Handle
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(-8, -2, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.copperHighlight;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Spout
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, 2);
  ctx.lineTo(22, -9);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.terracottaCopper;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Rose nozzle
  ctx.fillStyle = PALETTE.saffronBright;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(23, -10, 3.5, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Body
  const g = ctx.createLinearGradient(-10, -10, 10, 12);
  g.addColorStop(0, '#F7BE94');
  g.addColorStop(0.5, PALETTE.terracottaCopper);
  g.addColorStop(1, PALETTE.copperDeep);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-10, -9, 20, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTopCalendarBar(ctx, state, forecast, lighting) {
  const ink = PALETTE.inkOutline;
  const season = forecast.season;

  // Warm parchment top ledger strip (height 68px)
  ctx.fillStyle = 'rgba(38, 24, 14, 0.24)';
  ctx.fillRect(0, 68, 1280, 5);
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 68);
  bgGrad.addColorStop(0, '#FAF3E6');
  bgGrad.addColorStop(1, '#EDE0C7');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1280, 68);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 68);
  ctx.lineTo(1280, 68);
  ctx.stroke();

  // 1. Left Title Plaque + Active Season & 4-Season Calendar Strip (x 14..526)
  ctx.fillStyle = PALETTE.terracottaCopper;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(14, 10, 152, 48, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.limestoneCream;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OCHRE & DEW', 90, 28);
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillStyle = '#FFE4B8';
  ctx.fillText('COASTAL ALMANAC', 90, 45);

  // Calendar module (x 176..526)
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(176, 8, 350, 52, 8);
  ctx.fill();
  ctx.stroke();

  // Season emblem medallion + Bold Season & Day readout (>=22px!)
  ctx.fillStyle = lighting.bannerBg;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(184, 13, 132, 34, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF9EE';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(season.name.toUpperCase(), 250, 31);

  // Day number (22px bold!) + 4 crisp day dots
  ctx.fillStyle = PALETTE.hudInk;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`D${state.day}/${YEAR_LENGTH_DAYS}`, 326, 28);

  for (let d = 1; d <= 4; d++) {
    const dx = 408 + (d - 1) * 14;
    const dy = 26;
    ctx.beginPath();
    ctx.arc(dx, dy, d === forecast.dayInSeason ? 5.2 : 4.2, 0, Math.PI * 2);
    if (d < forecast.dayInSeason) {
      ctx.fillStyle = lighting.accent;
      ctx.fill();
    } else if (d === forecast.dayInSeason) {
      ctx.fillStyle = PALETTE.saffronAmber;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#DFD1B8';
      ctx.fill();
      ctx.strokeStyle = '#9D886D';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Weather Forecast Today -> Tomorrow (x 468..518)
  drawWeatherGlyph(ctx, forecast.today.id, 476, 27, 10.5);
  ctx.fillStyle = PALETTE.hudMuted;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('›', 494, 28);
  drawWeatherGlyph(ctx, forecast.tomorrow.id, 510, 27, 9);

  // 4-season mini color track along bottom of calendar card
  const trackX = 184;
  const trackY = 51;
  const segW = 81;
  SEASONS.forEach((s, idx) => {
    const sx = trackX + idx * (segW + 3);
    const active = s.id === season.id;
    ctx.fillStyle = SEASON_LIGHTING[s.id].accent;
    ctx.globalAlpha = active ? 1.0 : 0.35;
    ctx.beginPath();
    ctx.roundRect(sx, trackY, segW, active ? 6 : 4, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // 2. Center Seasonal Market Bonus Card + Next Season Preview (x 538..856)
  ctx.fillStyle = '#FDF6E7';
  ctx.strokeStyle = PALETTE.saffronAmber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(538, 8, 318, 52, 8);
  ctx.fill();
  ctx.stroke();

  const nextPreview = getNextSeasonPreview(state.day);
  const showNext = nextPreview && forecast.dayInSeason >= 3;
  const featured = season.featuredCrops;

  if (featured.length === 1) {
    const spec = CROP_CATALOG[featured[0]];
    drawCropIcon(ctx, spec.id, 566, 34, 1.05);
    ctx.fillStyle = PALETTE.hudInk;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(spec.shortName.toUpperCase(), 592, 23);
    ctx.fillStyle = PALETTE.terracottaCopper;
    ctx.font = 'bold 23px Georgia, serif';
    ctx.fillText(`x${spec.bonusMultiplier.toFixed(1)}`, 592, 45);
  } else {
    featured.forEach((cid, idx) => {
      const spec = CROP_CATALOG[cid];
      const bx = 562 + idx * 116;
      drawCropIcon(ctx, cid, bx, 34, 0.96);
      ctx.fillStyle = PALETTE.terracottaCopper;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`x${spec.bonusMultiplier.toFixed(1)}`, bx + 20, 36);
    });
  }

  // Next-season preview pill (Days 3-4, 7-8, 11-12) or Market label
  if (showNext) {
    ctx.fillStyle = '#F7E3B0';
    ctx.strokeStyle = PALETTE.saffronDeep;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(702, 14, 146, 40, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.hudInk;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`NEXT: ${nextPreview.season.name.toUpperCase()}`, 775, 27);
    ctx.fillStyle = PALETTE.copperDeep;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`${nextPreview.leadCropName} x${nextPreview.leadMultiplier.toFixed(1)}`, 775, 43);
  } else if (featured.length === 1) {
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('IN-SEASON BONUS', 844, 27);
    ctx.fillStyle = PALETTE.botanicalViridian;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('MARKET PRIME', 844, 44);
  } else {
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('SEASON', 846, 27);
    ctx.fillText('BONUS', 846, 42);
  }

  // 3. Right Strip: Florins (24px!), Copper Watering Can Bar, Mute, Prominent End Day (x 868..1266)
  // Florins pill
  ctx.fillStyle = '#FFF9EB';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(868, 10, 96, 48, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.saffronAmber;
  ctx.beginPath();
  ctx.arc(888, 34, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF6D6';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('F', 888, 35);
  ctx.fillStyle = PALETTE.hudInk;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.florins}`, 904, 36);

  // Copper Can water bar
  ctx.fillStyle = '#FFF9EB';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(972, 10, 100, 48, 8);
  ctx.fill();
  ctx.stroke();
  drawCopperCanGlyph(ctx, 992, 33, 0.72);
  ctx.fillStyle = PALETTE.ceruleanDeep;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.canWater}/${state.canMax}`, 1014, 28);
  // Water progress track
  ctx.fillStyle = '#D9CFC0';
  ctx.beginPath();
  ctx.roundRect(1014, 41, 50, 9, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.cisternCerulean;
  ctx.beginPath();
  ctx.roundRect(1014, 41, 50 * (state.canWater / state.canMax), 9, 4);
  ctx.fill();

  // Mute button
  const mb = HUD_LAYOUT.muteBtn;
  ctx.fillStyle = state.muted ? '#DFCBB2' : '#FAF1DF';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(mb.x, mb.y, mb.w, mb.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.hudInk;
  ctx.beginPath();
  ctx.moveTo(mb.x + 10, mb.y + 18);
  ctx.lineTo(mb.x + 16, mb.y + 18);
  ctx.lineTo(mb.x + 23, mb.y + 12);
  ctx.lineTo(mb.x + 23, mb.y + 32);
  ctx.lineTo(mb.x + 16, mb.y + 26);
  ctx.lineTo(mb.x + 10, mb.y + 26);
  ctx.closePath();
  ctx.fill();
  if (state.muted) {
    ctx.strokeStyle = PALETTE.coralPepper;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(mb.x + 26, mb.y + 16);
    ctx.lineTo(mb.x + 33, mb.y + 28);
    ctx.moveTo(mb.x + 33, mb.y + 16);
    ctx.lineTo(mb.x + 26, mb.y + 28);
    ctx.stroke();
  } else {
    ctx.strokeStyle = PALETTE.botanicalViridian;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mb.x + 25, mb.y + 22, 5, -0.7, 0.7);
    ctx.stroke();
  }

  // Prominent End Day Button (x 1126..1266)
  const eb = HUD_LAYOUT.endDayBtn;
  const hoverEnd = state.hoverHudId === 'endDay';
  const eg = ctx.createLinearGradient(eb.x, eb.y, eb.x, eb.y + eb.h);
  eg.addColorStop(0, hoverEnd ? '#E28558' : '#D4774B');
  eg.addColorStop(1, '#9E4826');
  ctx.fillStyle = eg;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(eb.x, eb.y, eb.w, eb.h, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF9EE';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY', eb.x + eb.w * 0.5 - 6, eb.y + 25);
  // Keycap hint [N]
  ctx.fillStyle = 'rgba(255, 245, 224, 0.25)';
  ctx.beginPath();
  ctx.roundRect(eb.x + eb.w - 28, eb.y + 13, 20, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#FFF5DF';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('N', eb.x + eb.w - 18, eb.y + 25);
}

function drawBottomLedgerDock(ctx, state, season) {
  const ink = PALETTE.inkOutline;

  // Parchment-and-cedar dock background (y 706..800)
  ctx.fillStyle = 'rgba(38, 24, 14, 0.28)';
  ctx.fillRect(0, 701, 1280, 6);
  const dockGrad = ctx.createLinearGradient(0, 706, 0, 800);
  dockGrad.addColorStop(0, '#EFE3CC');
  dockGrad.addColorStop(1, '#DFCEB0');
  ctx.fillStyle = dockGrad;
  ctx.fillRect(0, 706, 1280, 94);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 706);
  ctx.lineTo(1280, 706);
  ctx.stroke();

  // 1. Left Hand Tools (Watering Can W, Straw Mulch M, Harvest Basket H)
  for (const tool of HUD_LAYOUT.tools) {
    const active = state.activeTool === tool.id;
    const hovered = state.hoverHudId === tool.id;
    ctx.fillStyle = active ? '#FFF3CF' : hovered ? '#FAF2E1' : '#F4E8D2';
    ctx.strokeStyle = active ? PALETTE.terracottaCopper : ink;
    ctx.lineWidth = active ? 3.2 : 1.8;
    ctx.beginPath();
    ctx.roundRect(tool.x, tool.y, tool.w, tool.h, 9);
    ctx.fill();
    ctx.stroke();

    // Keycap badge top-left
    ctx.fillStyle = active ? PALETTE.terracottaCopper : '#D7C4A4';
    ctx.beginPath();
    ctx.roundRect(tool.x + 5, tool.y + 5, 20, 18, 4);
    ctx.fill();
    ctx.fillStyle = active ? '#FFF9EE' : PALETTE.hudInk;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tool.key, tool.x + 15, tool.y + 14);

    if (tool.id === 'water') {
      drawCopperCanGlyph(ctx, tool.x + 41, tool.y + 39, 1.05);
      ctx.fillStyle = PALETTE.ceruleanDeep;
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${state.canWater}`, tool.x + tool.w - 7, tool.y + 15);
    } else if (tool.id === 'mulch') {
      // Golden straw bale icon
      ctx.save();
      ctx.translate(tool.x + 36, tool.y + 42);
      ctx.fillStyle = PALETTE.saffronAmber;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-18, -11, 36, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = PALETTE.saffronDeep;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -11);
      ctx.lineTo(-7, 11);
      ctx.moveTo(7, -11);
      ctx.lineTo(7, 11);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = PALETTE.hudInk;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`x${state.mulchStock}`, tool.x + tool.w - 6, tool.y + 20);
    } else {
      // Woven harvest basket icon
      ctx.save();
      ctx.translate(tool.x + 41, tool.y + 43);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -5, 13, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#C78E54';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-19, -4);
      ctx.lineTo(19, -4);
      ctx.lineTo(14, 14);
      ctx.lineTo(-14, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2. Center Seed Satchel (6 illustrated seed cards, >=22px bold counts, golden in-season dots!)
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cropId = CROP_ORDER[i];
    const spec = CROP_CATALOG[cropId];
    const sx = HUD_LAYOUT.seedStartX + i * (HUD_LAYOUT.seedW + HUD_LAYOUT.seedGap);
    const sy = HUD_LAYOUT.seedY;
    const sw = HUD_LAYOUT.seedW;
    const sh = HUD_LAYOUT.seedH;
    const active = state.activeTool === `seed:${cropId}`;
    const hovered = state.hoverHudId === cropId;
    const count = state.seeds[cropId] || 0;
    const inSeason = spec.bonusSeason === season.id;

    ctx.fillStyle = active ? '#FFF4D4' : hovered ? '#FAF2E1' : '#F6ECDA';
    ctx.strokeStyle = active ? PALETTE.terracottaCopper : inSeason ? PALETTE.saffronAmber : ink;
    ctx.lineWidth = active ? 3.2 : inSeason ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 9);
    ctx.fill();
    ctx.stroke();

    // Key number [1..6] top-left
    ctx.fillStyle = active ? PALETTE.terracottaCopper : '#DDD0B8';
    ctx.beginPath();
    ctx.roundRect(sx + 5, sy + 5, 18, 17, 4);
    ctx.fill();
    ctx.fillStyle = active ? '#FFF9EE' : PALETTE.hudInk;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${i + 1}`, sx + 14, sy + 13.5);

    // Golden in-season star dot top-right
    if (inSeason) {
      ctx.fillStyle = PALETTE.saffronAmber;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx + sw - 11, sy + 12, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Crop botanical illustration left-center
    drawCropIcon(ctx, cropId, sx + 30, sy + 44, 1.08);

    // Big bold stock count (>=22px!) right side
    ctx.fillStyle = count > 0 ? PALETTE.hudInk : '#9A846B';
    ctx.font = 'bold 23px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`x${count}`, sx + sw - 8, sy + 37);

    // Compact duration tag (2d, 4d, 3d, 5d) bottom-right
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(`${spec.daysToGrow}d`, sx + sw - 8, sy + 60);
  }

  // 3. Right Harvest Crate (carved cedar crate + up to 4 item slots + prominent Sell button)
  const cr = HUD_LAYOUT.crateRect;
  ctx.fillStyle = '#9C683D';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cr.x, cr.y, cr.w, cr.h, 9);
  ctx.fill();
  ctx.stroke();

  // Inner crate tray holding harvested produce
  ctx.fillStyle = '#6A4225';
  ctx.beginPath();
  ctx.roundRect(cr.x + 7, cr.y + 7, 186, cr.h - 14, 6);
  ctx.fill();

  const grouped = [];
  for (const item of state.harvestCrate) {
    const found = grouped.find((g) => g.cropId === item.cropId);
    if (found) {
      found.qty += item.qty;
      found.minFresh = Math.min(found.minFresh, item.freshness);
    } else {
      grouped.push({ cropId: item.cropId, qty: item.qty, minFresh: item.freshness });
    }
  }

  if (grouped.length === 0) {
    ctx.fillStyle = '#E5D2B5';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HARVEST CRATE', cr.x + 100, cr.y + 30);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#C9B190';
    ctx.fillText('Empty (0)', cr.x + 100, cr.y + 49);
  } else {
    grouped.slice(0, 4).forEach((entry, idx) => {
      const ix = cr.x + 30 + idx * 45;
      const iy = cr.y + 34;
      drawCropIcon(ctx, entry.cropId, ix, iy - 4, 0.86);
      // Freshness pip (green fresh / amber 1d / red stale)
      ctx.fillStyle = entry.minFresh >= 2 ? '#7BAE7F' : entry.minFresh === 1 ? PALETTE.saffronAmber : PALETTE.coralPepper;
      ctx.beginPath();
      ctx.arc(ix + 14, iy - 16, 4, 0, Math.PI * 2);
      ctx.fill();
      // Bold count
      ctx.fillStyle = '#FFF9EE';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`x${entry.qty}`, ix, iy + 22);
    });
  }

  // Prominent Sell button with live Florins valuation
  const sb = HUD_LAYOUT.sellBtn;
  const crateVal = getHarvestCrateValuation(state);
  const canSell = crateVal > 0;
  const sg = ctx.createLinearGradient(sb.x, sb.y, sb.x, sb.y + sb.h);
  if (canSell) {
    sg.addColorStop(0, '#F0B642');
    sg.addColorStop(1, '#C4811A');
  } else {
    sg.addColorStop(0, '#8A6748');
    sg.addColorStop(1, '#6E4F35');
  }
  ctx.fillStyle = sg;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(sb.x, sb.y, sb.w, sb.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = canSell ? '#2E1E14' : '#C9B59C';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL [S]', sb.x + sb.w * 0.5, sb.y + 18);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(canSell ? `+${crateVal}` : '0', sb.x + sb.w * 0.5, sb.y + 42);
}

function drawContextualTooltip(ctx, state) {
  const ink = PALETTE.inkOutline;

  // Tooltip for hovered Seed Card (shows price, multiplier, and special agronomic rule!)
  if (state.hoverHudId && CROP_CATALOG[state.hoverHudId]) {
    const spec = CROP_CATALOG[state.hoverHudId];
    const idx = CROP_ORDER.indexOf(spec.id);
    const tx = Math.max(16, Math.min(960, HUD_LAYOUT.seedStartX + idx * (HUD_LAYOUT.seedW + HUD_LAYOUT.seedGap) - 90));
    const ty = 610;
    const tw = 304;
    const th = 88;
    const mult = computeSeasonalMarketMultiplier(spec.id, state.day);

    ctx.save();
    ctx.fillStyle = 'rgba(34, 21, 14, 0.25)';
    ctx.beginPath();
    ctx.roundRect(tx + 4, ty + 4, tw, th, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, th, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.hudInk;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${spec.name}  •  Buy ${spec.seedCost} Fl (Right-Click)`, tx + 12, ty + 21);
    ctx.fillStyle = mult > 1 ? PALETTE.terracottaCopper : PALETTE.botanicalViridian;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`Base ${spec.basePrice} Fl  |  Now x${mult.toFixed(1)}  |  ${spec.daysToGrow}d${spec.regrowDays ? ` + ${spec.regrowDays}d regrow` : ''}`, tx + 12, ty + 43);
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(spec.note, tx + 12, ty + 66);
    ctx.restore();
    return;
  }

  // Tooltip for Mulch button
  if (state.hoverHudId === 'mulch') {
    const tx = 16;
    const ty = 626;
    ctx.save();
    ctx.fillStyle = PALETTE.parchment;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(tx, ty, 272, 68, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.hudInk;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Golden Straw Mulch (${MULCH_COST} Fl/pack)`, tx + 12, ty + 22);
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Lasts 2d: -1 heat loss, blocks frost, +1 humus.', tx + 12, ty + 46);
    ctx.restore();
    return;
  }

  // Compact Soil & Crop Telemetry Tooltip near hovered Plot (never occludes central cistern or gardener!)
  if (state.hoverPlotIndex >= 0) {
    const plot = state.plots[state.hoverPlotIndex];
    if (!plot) return;
    const tw = 216;
    const th = plot.crop ? 84 : 62;
    const onLeftBeds = plot.bedIndex === 0 || plot.bedIndex === 2;
    const isTopRow = plot.slotIndex < 2;
    const sideX = onLeftBeds
      ? Math.max(114, plot.x - tw - 12)
      : Math.min(1048, plot.x + plot.w + 12);
    const useVertical = (onLeftBeds && plot.slotIndex % 2 === 0) || (!onLeftBeds && plot.slotIndex % 2 === 1);
    const tx = useVertical
      ? (onLeftBeds ? plot.x : plot.x + plot.w - tw)
      : sideX;
    const ty = useVertical
      ? (isTopRow ? plot.y + plot.h + 12 : plot.y - th - 12)
      : Math.max(82, Math.min(608, plot.y + 8));

    ctx.save();
    ctx.fillStyle = 'rgba(34, 21, 14, 0.25)';
    ctx.beginPath();
    ctx.roundRect(tx + 4, ty + 4, tw, th, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(247, 238, 223, 0.96)';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, th, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    if (plot.crop) {
      const spec = CROP_CATALOG[plot.crop.id];
      const target = plot.crop.regrowing ? spec.regrowDays : spec.daysToGrow;
      const daysLeft = Math.max(0, target - plot.crop.progress);
      const status = plot.crop.wilted ? 'Wilted (Click to clear)' : plot.crop.ready ? 'RIPE — Click to harvest!' : `${daysLeft}d left`;
      ctx.fillStyle = PALETTE.hudInk;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(spec.name, tx + 11, ty + 20);
      ctx.fillStyle = plot.crop.ready ? PALETTE.botanicalViridian : plot.crop.wilted ? PALETTE.coralPepper : PALETTE.terracottaCopper;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(status, tx + 11, ty + 40);
      const shielded = hasCompanionPestShield(state.plots, plot.index);
      const extra = plot.mulchDays > 0 ? `Mulch ${plot.mulchDays}d` : shielded ? 'Frostmint Shield' : plot.humus >= 2 ? 'Prime Soil' : 'Standard';
      ctx.fillStyle = PALETTE.hudMuted;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(`Water ${plot.moisture}/3  •  Humus ${plot.humus}/3`, tx + 11, ty + 59);
      ctx.fillStyle = PALETTE.ceruleanDeep;
      ctx.font = '12px Georgia, serif';
      ctx.fillText(extra, tx + 11, ty + 74);
    } else {
      ctx.fillStyle = PALETTE.hudInk;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('Empty Soil Plot', tx + 11, ty + 22);
      ctx.fillStyle = PALETTE.hudMuted;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(`Water ${plot.moisture}/3  •  Humus ${plot.humus}/3`, tx + 11, ty + 45);
    }
    ctx.restore();
  }
}

function drawAlmanacSummaryPanel(ctx, state) {
  const rep = state.lastReport;
  if (!rep) return;
  const ink = PALETTE.inkOutline;
  const slideOffset = (1 - state.almanacSlide) * 490;
  const p = HUD_LAYOUT.almanacPanel;
  const x = p.x + slideOffset;
  const y = p.y;
  const w = p.w;
  const h = p.h;

  ctx.save();
  // Drop shadow cast onto dusk terrace
  ctx.fillStyle = 'rgba(18, 12, 24, 0.45)';
  ctx.beginPath();
  ctx.roundRect(x - 6, y + 6, w + 12, h + 6, 12);
  ctx.fill();

  // Editorial Almanac parchment leaf (38% right side, keeping 62% of dusk garden visible!)
  const pg = ctx.createLinearGradient(x, y, x, y + h);
  pg.addColorStop(0, '#FAF2E2');
  pg.addColorStop(1, '#EFE0C4');
  ctx.fillStyle = pg;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  // Inner decorative book hairline border
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 12, w - 24, h - 24, 8);
  ctx.stroke();

  // Header Banner
  const headBg = rep.seasonChanged ? SEASON_LIGHTING[rep.nextSeason.id].bannerBg : PALETTE.terracottaCopper;
  ctx.fillStyle = headBg;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x + 24, y + 24, w - 48, 78, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFF9EE';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(rep.isFinalDay ? 'YEAR COMPLETE — ALMANAC' : `DAY ${rep.completedDay} COMPLETE`, x + w * 0.5, y + 52);
  ctx.fillStyle = '#FFE4A8';
  ctx.font = 'bold 17px Georgia, serif';
  const subTitle = rep.isFinalDay
    ? '16-Day Coastal Terrace Harvest Ledger'
    : rep.seasonChanged
      ? `${rep.nextSeason.name.toUpperCase()} BEGINS!`
      : `${rep.nextSeason.name.toUpperCase()} — DAY ${rep.nextDay} DAWNS`;
  ctx.fillText(subTitle, x + w * 0.5, y + 81);

  let curY = y + 128;

  // Section 1: Day Sales Ledger
  ctx.fillStyle = PALETTE.hudInk;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('MARKET LEDGER', x + 32, curY);
  curY += 24;
  if (rep.salesList.length === 0) {
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.font = '15px Georgia, serif';
    const crateVal = getHarvestCrateValuation(state);
    ctx.fillText(crateVal > 0 ? `Held Harvest Crate for next season (+${crateVal} Fl est.)` : 'No sales today — beds tending & maturing.', x + 32, curY);
    curY += 24;
  } else {
    for (const s of rep.salesList.slice(0, 3)) {
      ctx.fillStyle = PALETTE.hudInk;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${s.qty}x ${s.name} (x${s.mult.toFixed(1)})`, x + 32, curY);
      ctx.fillStyle = PALETTE.botanicalViridian;
      ctx.textAlign = 'right';
      ctx.fillText(`+${s.subtotal} Florins`, x + w - 32, curY);
      curY += 24;
    }
  }

  // Divider rule
  curY += 8;
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 30, curY);
  ctx.lineTo(x + w - 30, curY);
  ctx.stroke();
  curY += 26;

  // Section 2: Overnight Garden Carry-Over
  ctx.fillStyle = PALETTE.hudInk;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('OVERNIGHT GARDEN CARRY-OVER', x + 32, curY);
  curY += 26;

  const stats = [
    [`${rep.moistCarried} moist plots carried into dawn`, PALETTE.ceruleanDeep],
    [`${rep.cropsGrew} crops grew (${rep.cropsRipened} newly ripe!)`, PALETTE.botanicalViridian],
    [`Tomorrow Rain Cistern: ${rep.nextCisternWater} water`, PALETTE.hudInk],
  ];
  if (rep.shieldedCount > 0) stats.push([`${rep.shieldedCount} pepper plot shielded by Frostmint`, '#3B8A84']);
  if (rep.cropsWilted > 0) stats.push([`${rep.cropsWilted} thirsty crop wilted overnight`, PALETTE.coralPepper]);
  if (rep.cropsRotted > 0) stats.push([`${rep.cropsRotted} bulb slowed by soaked soil`, PALETTE.coralPepper]);

  for (const [line, col] of stats.slice(0, 4)) {
    ctx.fillStyle = col;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`•  ${line}`, x + 34, curY);
    curY += 26;
  }

  // Section 3: Season Spotlight OR Year-End Mastery Score
  curY += 10;
  if (rep.isFinalDay) {
    const score = computeAlmanacYearScore(state);
    ctx.fillStyle = '#FDF4DC';
    ctx.strokeStyle = PALETTE.saffronAmber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x + 28, curY, w - 56, 126, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.hudInk;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`ALMANAC MASTERY: ${score.masteredCount}/${score.totalSpecies} Species (+${score.masteryBonus} Fl)`, x + 44, curY + 30);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`Treasury ${score.florins} Fl  +  Crate ${score.crateValue} Fl`, x + 44, curY + 58);
    ctx.fillStyle = PALETTE.terracottaCopper;
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(`FINAL SCORE: ${score.totalScore}`, x + 44, curY + 100);
  } else {
    const nextLight = SEASON_LIGHTING[rep.nextSeason.id];
    ctx.fillStyle = '#FDF4DC';
    ctx.strokeStyle = nextLight.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(x + 28, curY, w - 56, 122, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = nextLight.bannerBg;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(
      rep.seasonChanged ? `NEW SEASON: ${rep.nextSeason.name.toUpperCase()}` : `FORECAST: ${rep.overnightWeather.label.toUpperCase()}`,
      x + 44,
      curY + 28
    );
    ctx.fillStyle = PALETTE.terracottaCopper;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(rep.featuredHighlights.join('   •   '), x + 44, curY + 62);
    ctx.fillStyle = PALETTE.hudMuted;
    ctx.font = '14px Georgia, serif';
    ctx.fillText(rep.nextSeason.headline, x + 44, curY + 95);
  }

  // Bottom Primary CTA Button ("BEGIN DAY 5")
  const btn = HUD_LAYOUT.beginDayBtn;
  const bx = btn.x + slideOffset;
  const hoverBtn = state.hoverHudId === 'beginDay';
  const bg = ctx.createLinearGradient(bx, btn.y, bx, btn.y + btn.h);
  bg.addColorStop(0, hoverBtn ? '#4D9464' : PALETTE.botanicalViridian);
  bg.addColorStop(1, PALETTE.viridianDeep);
  ctx.fillStyle = bg;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(bx, btn.y, btn.w, btn.h, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFF9EE';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(rep.isFinalDay ? 'START NEW YEAR  ▸' : `BEGIN DAY ${rep.nextDay}  ▸`, bx + btn.w * 0.5, btn.y + 27);
  ctx.restore();
}

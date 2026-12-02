// 2.5D editorial gouache coastal terrace renderer: limestone flags, 4 raised cedar beds,
// 3-state soil + humus stars, diegetic Rain Cistern, dusk lanterns, and gardener with copper watering can.

import { PALETTE, SEASON_LIGHTING } from './palette.js';
import { getSeasonForDay } from './seasons.js';
import { hasCompanionPestShield } from './soil.js';
import { drawCompanionFrostShield, drawCropBotanical, drawMulchStrawRing } from './flora-art.js';

export function renderGardenScene(ctx, state, textures, time) {
  const season = getSeasonForDay(state.day);
  const lighting = SEASON_LIGHTING[season.id] || SEASON_LIGHTING.dewtide;
  const dusk = state.phase === 'twilight' ? state.twilightProgress : state.phase === 'almanac' || state.phase === 'yearEnd' ? 1.0 : 0;

  // 1. Coastal limestone terrace backdrop + flagstones with offscreen grain
  ctx.fillStyle = lighting.terraceBase;
  ctx.fillRect(0, 0, 1280, 800);

  if (textures && textures.limestone) {
    const pat = ctx.createPattern(textures.limestone, 'repeat');
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, 1280, 800);
    ctx.restore();
  }

  // Subtle sunlit warm gradient from upper-left across terrace
  const sunGrad = ctx.createLinearGradient(80, 60, 1200, 740);
  sunGrad.addColorStop(0, lighting.sunTint);
  sunGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
  sunGrad.addColorStop(1, 'rgba(62, 42, 26, 0.14)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, 1280, 800);

  // Hand-cut limestone flagstone grid inside terrace stage
  ctx.save();
  const tileW = 84;
  const tileH = 58;
  for (let row = 1; row < 13; row++) {
    const offset = (row % 2) * 42;
    for (let col = 0; col < 17; col++) {
      const tx = col * tileW - offset + 4;
      const ty = row * tileH + 10;
      const shadeSeed = (row * 19 + col * 7) % 5;
      if (shadeSeed === 0) {
        ctx.fillStyle = 'rgba(255, 249, 236, 0.18)';
        ctx.fillRect(tx + 2, ty + 2, tileW - 4, tileH - 4);
      } else if (shadeSeed === 3) {
        ctx.fillStyle = 'rgba(176, 154, 124, 0.14)';
        ctx.fillRect(tx + 2, ty + 2, tileW - 4, tileH - 4);
      }
      ctx.strokeStyle = 'rgba(132, 110, 84, 0.24)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(tx, ty, tileW, tileH);
      // Warm sunlit top-left bevel per stone
      ctx.strokeStyle = 'rgba(255, 250, 238, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx + 2, ty + tileH - 3);
      ctx.lineTo(tx + 2, ty + 2);
      ctx.lineTo(tx + tileW - 3, ty + 2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Coastal terrace architectural parapet borders (left & right wings, keeping 4 beds hero)
  const drawParapetWing = (x, w, isLeft) => {
    // Sea-cliff breeze glimpse along outer margin with soft coastal sea ripples
    const sea = ctx.createLinearGradient(x, 68, x, 710);
    sea.addColorStop(0, season.id === 'frostveil' ? '#7DA4B2' : '#5F9EB8');
    sea.addColorStop(1, season.id === 'amberGust' ? '#A48262' : '#3C728D');
    ctx.fillStyle = sea;
    ctx.fillRect(isLeft ? 0 : x + w - 26, 68, 26, 640);
    ctx.strokeStyle = 'rgba(232, 248, 255, 0.32)';
    ctx.lineWidth = 1.4;
    for (let wy = 96; wy < 690; wy += 44) {
      const wx = isLeft ? 4 : x + w - 22;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 9, wy - 3, wx + 18, wy);
      ctx.stroke();
    }

    // Warm carved limestone wall & segmented terracotta coping stones
    const wallX = isLeft ? 26 : x;
    const wallW = w - 26;
    ctx.fillStyle = '#DCCBB0';
    ctx.fillRect(wallX, 68, wallW, 640);
    const copeX = isLeft ? wallX + wallW - 18 : wallX;
    const copeGrad = ctx.createLinearGradient(copeX, 68, copeX + 18, 68);
    copeGrad.addColorStop(0, PALETTE.copperHighlight);
    copeGrad.addColorStop(0.55, PALETTE.terracottaCopper);
    copeGrad.addColorStop(1, PALETTE.copperDeep);
    ctx.fillStyle = copeGrad;
    ctx.strokeStyle = PALETTE.inkOutline;
    ctx.lineWidth = 1.8;
    ctx.fillRect(copeX, 68, 18, 640);
    ctx.strokeRect(copeX, 68, 18, 640);
    // Terracotta coping tile joints
    ctx.strokeStyle = 'rgba(58, 39, 28, 0.45)';
    ctx.lineWidth = 1.2;
    for (let cy = 104; cy < 700; cy += 48) {
      ctx.beginPath();
      ctx.moveTo(copeX, cy);
      ctx.lineTo(copeX + 18, cy);
      ctx.stroke();
    }

    // Decorative terracotta amphora / clay herb pot resting near parapet
    const potX = isLeft ? 62 : 1218;
    for (const potY of [186, 566]) {
      ctx.fillStyle = 'rgba(58, 39, 28, 0.24)';
      ctx.beginPath();
      ctx.ellipse(potX + 6, potY + 18, 20, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      const pg = ctx.createLinearGradient(potX - 16, potY - 12, potX + 16, potY + 14);
      pg.addColorStop(0, PALETTE.copperHighlight);
      pg.addColorStop(0.55, PALETTE.terracottaCopper);
      pg.addColorStop(1, PALETTE.copperDeep);
      ctx.fillStyle = pg;
      ctx.strokeStyle = PALETTE.inkOutline;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(potX, potY + 2, 17, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Coastal rosemary sprig in clay pot
      ctx.fillStyle = PALETTE.botanicalViridian;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(potX + i * 5, potY - 11 - (2 - Math.abs(i)) * 3, 5, 9, i * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  };
  drawParapetWing(0, 96, true);
  drawParapetWing(1184, 96, false);

  // Center terrace inlaid compass stone circle in the cross-aisle
  ctx.save();
  ctx.translate(640, 384);
  ctx.fillStyle = 'rgba(199, 180, 151, 0.45)';
  ctx.strokeStyle = 'rgba(110, 88, 66, 0.38)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Diegetic Stone Rain Cistern at top-center of cross-aisle
  drawRainCistern(ctx, state, time);

  // 3. Four Raised 2.5D Cedar Beds (Back beds first, then front beds)
  for (const bed of state.beds) {
    drawRaisedCedarBed(ctx, bed, textures);
  }

  // 4. Individual Soil Plots (3-state contrast, cracks/sheen, humus stars, mulch rings, hover highlight)
  for (const plot of state.plots) {
    drawSoilPlot(ctx, plot, state, textures, time);
  }

  // 5. Companion Frostmint Pest-Shield Halos (visible between Frostmint and adjacent same-bed crops!)
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (!plot.crop || plot.crop.wilted || plot.crop.id === 'frostmint') continue;
    if (!hasCompanionPestShield(state.plots, i)) continue;
    // Find the shielding Frostmint plot inside the same cedar bed
    const protector = state.plots.find(
      (o) =>
        o.bedIndex === plot.bedIndex &&
        o.crop &&
        !o.crop.wilted &&
        o.crop.id === 'frostmint' &&
        Math.abs(o.gridX - plot.gridX) + Math.abs(o.gridY - plot.gridY) === 1
    );
    if (protector) {
      drawCompanionFrostShield(
        ctx,
        protector.x + protector.w * 0.5,
        protector.y + protector.h * 0.5,
        plot.x + plot.w * 0.5,
        plot.y + plot.h * 0.5,
        time
      );
    }
  }

  // 6. Depth-sorted Crops & Hero Gardener (sorted by Y so upper plants sit behind lower ones)
  const renderables = [];
  for (const plot of state.plots) {
    if (plot.crop) {
      renderables.push({
        y: plot.y + plot.h * 0.62,
        draw: () => drawCropBotanical(ctx, plot.crop, plot, plot.x + plot.w * 0.5, plot.y + plot.h * 0.52, time, dusk),
      });
    }
  }
  renderables.push({
    y: state.gardener.y + 8,
    draw: () => drawTerraceGardener(ctx, state, time),
  });
  renderables.sort((a, b) => a.y - b.y);
  for (const item of renderables) item.draw();

  // 7. Seasonal light wash + warm indigo-amber twilight dusk fade
  ctx.fillStyle = lighting.washColor;
  ctx.fillRect(0, 68, 1280, 640);

  if (dusk > 0.01) {
    ctx.save();
    const duskGrad = ctx.createLinearGradient(0, 68, 0, 710);
    duskGrad.addColorStop(0, `rgba(34, 30, 66, ${0.42 * dusk})`);
    duskGrad.addColorStop(0.6, `rgba(52, 34, 62, ${0.30 * dusk})`);
    duskGrad.addColorStop(1, `rgba(198, 112, 54, ${0.22 * dusk})`);
    ctx.fillStyle = duskGrad;
    ctx.fillRect(0, 68, 1280, 640);
    ctx.restore();
  }

  // 8. Terrace Corner Stone Lanterns + glowing dusk Lantern Peppers drawn ABOVE dusk wash so warm light pops!
  for (const [lx, ly] of [
    [122, 108],
    [1158, 108],
    [122, 668],
    [1158, 668],
  ]) {
    drawStoneLantern(ctx, lx, ly, dusk, time);
  }

  if (dusk > 0.12) {
    for (const plot of state.plots) {
      if (plot.crop && !plot.crop.wilted && plot.crop.id === 'lanternPepper' && plot.crop.stage >= 3) {
        const px = plot.x + plot.w * 0.5;
        const py = plot.y + plot.h * 0.42;
        const glow = ctx.createRadialGradient(px, py, 4, px, py, 46);
        glow.addColorStop(0, `rgba(255, 190, 102, ${0.46 * dusk})`);
        glow.addColorStop(0.6, `rgba(235, 104, 58, ${0.22 * dusk})`);
        glow.addColorStop(1, 'rgba(217, 78, 59, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 46, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (textures && textures.paperOverlay) {
    ctx.save();
    ctx.fillStyle = ctx.createPattern(textures.paperOverlay, 'repeat');
    ctx.fillRect(0, 68, 1280, 640);
    ctx.restore();
  }
}

function drawRaisedCedarBed(ctx, bed, textures) {
  const { x, y, w, h } = bed;
  const frontDepth = 20;
  const ink = PALETTE.inkOutline;

  // Consistent diagonal cast shadow onto limestone flagstones
  ctx.fillStyle = 'rgba(42, 28, 18, 0.27)';
  ctx.beginPath();
  ctx.roundRect(x + 14, y + 14, w, h + frontDepth - 2, 10);
  ctx.fill();

  // Raised cedar front apron (2.5D thickness)
  const frontGrad = ctx.createLinearGradient(x, y + h - 4, x, y + h + frontDepth);
  frontGrad.addColorStop(0, PALETTE.cedarFront);
  frontGrad.addColorStop(1, PALETTE.cedarSide);
  ctx.fillStyle = frontGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y + h - 6, w, frontDepth + 6, [0, 0, 9, 9]);
  ctx.fill();
  ctx.stroke();

  // Horizontal cedar plank seam on front wall
  ctx.strokeStyle = 'rgba(58, 39, 28, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + h + 6);
  ctx.lineTo(x + w - 6, y + h + 6);
  ctx.stroke();

  // Top mitered cedar frame box
  ctx.fillStyle = PALETTE.cedarTop;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  if (textures && textures.cedar) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.clip();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = ctx.createPattern(textures.cedar, 'repeat');
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  ctx.stroke();

  // Sunlit top-left timber bevel highlight
  ctx.strokeStyle = 'rgba(248, 214, 170, 0.58)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 5, y + h - 5);
  ctx.lineTo(x + 5, y + 4);
  ctx.lineTo(x + w - 5, y + 4);
  ctx.stroke();

  // Dark inner soil tray recess
  ctx.fillStyle = '#3B271A';
  ctx.beginPath();
  ctx.roundRect(x + 11, y + 10, w - 22, h - 20, 5);
  ctx.fill();

  // Corner iron/copper joinery rivets on cedar rim
  ctx.fillStyle = PALETTE.copperDeep;
  for (const [rx, ry] of [
    [x + 7, y + 7],
    [x + w - 7, y + 7],
    [x + 7, y + h - 7],
    [x + w - 7, y + h - 7],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSoilPlot(ctx, plot, state, textures, time) {
  const { x, y, w, h, moisture, humus, mulchDays } = plot;
  const ink = PALETTE.inkOutline;

  // Base soil color with dramatic moisture contrast (Dry Ochre #A68660 vs Wet Loam #4A3426)
  const soilColors = [PALETTE.dryOchreClay, '#6E4F38', PALETTE.wetLoamUmber, PALETTE.wetLoamDeep];
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fillStyle = soilColors[moisture] || PALETTE.dryOchreClay;
  ctx.fill();
  ctx.clip();

  // Offscreen clay / wet loam procedural grain
  const grain = moisture === 0 ? textures && textures.drySoil : textures && textures.wetSoil;
  if (grain) {
    ctx.globalAlpha = moisture === 0 ? 0.65 : 0.55;
    ctx.fillStyle = ctx.createPattern(grain, 'repeat');
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
  }

  // Subtle sculpted soil furrow ridges
  ctx.strokeStyle = moisture === 0 ? 'rgba(116, 86, 56, 0.25)' : 'rgba(26, 16, 10, 0.26)';
  ctx.lineWidth = 2;
  for (let r = 1; r <= 3; r++) {
    const fy = y + (h / 4) * r;
    ctx.beginPath();
    ctx.moveTo(x + 8, fy);
    ctx.quadraticCurveTo(x + w * 0.5, fy + 4, x + w - 8, fy);
    ctx.stroke();
  }

  // Moisture 0: sharp sun-baked dry clay cracks
  if (moisture === 0) {
    ctx.strokeStyle = 'rgba(84, 56, 32, 0.62)';
    ctx.lineWidth = 1.4;
    const cx = x + w * 0.5;
    const cy = y + h * 0.55;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 24);
    ctx.lineTo(x + 36, y + 38);
    ctx.lineTo(x + 28, y + 58);
    ctx.moveTo(x + 36, y + 38);
    ctx.lineTo(x + 56, y + 32);
    ctx.moveTo(cx + 22, cy - 12);
    ctx.lineTo(cx + 42, cy + 4);
    ctx.lineTo(cx + 34, cy + 28);
    ctx.moveTo(cx + 42, cy + 4);
    ctx.lineTo(x + w - 14, cy + 10);
    ctx.stroke();
  }

  // Moisture 2: soft rich damp loam highlight
  if (moisture === 2) {
    ctx.fillStyle = 'rgba(142, 208, 232, 0.12)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.35, y + h * 0.32, 34, 14, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moisture 3: soaked waterlogged cerulean puddle sheen + gentle ripple
  if (moisture >= 3) {
    const sheen = ctx.createRadialGradient(x + w * 0.45, y + h * 0.5, 6, x + w * 0.5, y + h * 0.5, 76);
    sheen.addColorStop(0, 'rgba(120, 186, 214, 0.44)');
    sheen.addColorStop(0.7, 'rgba(77, 150, 184, 0.25)');
    sheen.addColorStop(1, 'rgba(46, 102, 132, 0.08)');
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(202, 238, 250, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.55, 22 + Math.sin(time * 2 + plot.index) * 3, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Freshly-watered radial splash shimmer (preserves deep rich wet loam underneath!)
  if (plot.wateredFlash > 0) {
    const wf = plot.wateredFlash;
    const wg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.52, 4, x + w * 0.5, y + h * 0.52, 58);
    wg.addColorStop(0, `rgba(142, 208, 232, ${wf * 0.42})`);
    wg.addColorStop(0.65, `rgba(77, 150, 184, ${wf * 0.18})`);
    wg.addColorStop(1, 'rgba(77, 150, 184, 0)');
    ctx.fillStyle = wg;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = `rgba(218, 245, 255, ${wf * 0.72})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.54, 16 + (1 - wf) * 28, 8 + (1 - wf) * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Humus fertility golden mineral flecks inside fertile soil (visible at pixel level!)
  if (humus >= 2) {
    const flecks = humus >= 3 ? 9 : 5;
    ctx.fillStyle = PALETTE.saffronBright;
    for (let i = 0; i < flecks; i++) {
      const fx = x + 14 + ((plot.index * 31 + i * 29) % (w - 28));
      const fy = y + 14 + ((plot.index * 17 + i * 23) % (h - 24));
      ctx.beginPath();
      ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Recessed inner bed shadow along top & left rim of soil
  ctx.strokeStyle = 'rgba(30, 18, 12, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();

  // Crisp soil border
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.stroke();

  // Straw mulch ring (clearly visible above soil, beneath crop)
  if (mulchDays > 0) {
    drawMulchStrawRing(ctx, x + w * 0.5, y + h * 0.5, 42, 24, mulchDays);
  }

  // Soil telemetry corner micro-emblems (moisture drops on top-left, humus gold stars on top-right)
  if (moisture > 0) {
    for (let d = 0; d < moisture; d++) {
      const dx = x + 14 + d * 14;
      const dy = y + 14;
      ctx.fillStyle = moisture >= 3 ? '#A8E8FF' : '#5DB2D9';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 6.5);
      ctx.quadraticCurveTo(dx + 5.5, dy + 1, dx, dy + 6.5);
      ctx.quadraticCurveTo(dx - 5.5, dy + 1, dx, dy - 6.5);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Dry crack droplet-slash marker
    ctx.fillStyle = 'rgba(242, 232, 213, 0.85)';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x + 14, y + 14, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.terracottaCopper;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + 10.5, y + 17.5);
    ctx.lineTo(x + 17.5, y + 10.5);
    ctx.stroke();
  }

  // Humus fertility gold stars (top-right corner — 2+ stars = Prime +25%!)
  if (humus >= 2) {
    for (let s = 0; s < humus; s++) {
      const sx = x + w - 13 - s * 15;
      const sy = y + 14;
      ctx.fillStyle = PALETTE.saffronBright;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6.8);
      ctx.lineTo(sx + 2.4, sy - 2.4);
      ctx.lineTo(sx + 6.8, sy);
      ctx.lineTo(sx + 2.4, sy + 2.4);
      ctx.lineTo(sx, sy + 6.8);
      ctx.lineTo(sx - 2.4, sy + 2.4);
      ctx.lineTo(sx - 6.8, sy);
      ctx.lineTo(sx - 2.4, sy - 2.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Hover or keyboard cursor highlight frame
  const isHover = state.hoverPlotIndex === plot.index;
  const isSelected = state.selectedPlotIndex === plot.index;
  if ((isHover || isSelected) && state.phase === 'playing') {
    ctx.save();
    ctx.strokeStyle = isHover ? '#FFF6DB' : 'rgba(247, 201, 107, 0.85)';
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 8);
    ctx.stroke();
    ctx.restore();
  }
}

function drawRainCistern(ctx, state, time) {
  const { x, y, w, h } = state.cisternRect;
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const ink = PALETTE.inkOutline;
  const fillRatio = Math.max(0, Math.min(1, state.cisternWater / Math.max(1, state.cisternMax)));

  ctx.save();
  // Cast shadow on limestone flags
  ctx.fillStyle = 'rgba(42, 28, 18, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx + 10, cy + 28, 56, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved stone cylinder body
  const bodyGrad = ctx.createLinearGradient(x + 8, y, x + w - 8, y);
  bodyGrad.addColorStop(0, '#E8DCC6');
  bodyGrad.addColorStop(0.55, '#CBBAA0');
  bodyGrad.addColorStop(1, '#9E8C72');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 52, cy - 8);
  ctx.lineTo(cx - 52, cy + 22);
  ctx.ellipse(cx, cy + 22, 52, 22, 0, Math.PI, 0, true);
  ctx.lineTo(cx + 52, cy - 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Outer stone lip
  ctx.fillStyle = '#EFE4CF';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 54, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Recessed interior stone basin wall
  ctx.fillStyle = '#756857';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 44, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Live water level inside stone cistern (literally rises & drops!)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 43, 17, 0, 0, Math.PI * 2);
  ctx.clip();
  const waterOffsetY = (1 - fillRatio) * 18;
  const wg = ctx.createRadialGradient(cx - 10, cy - 12 + waterOffsetY, 4, cx, cy - 6 + waterOffsetY, 44);
  wg.addColorStop(0, PALETTE.ceruleanLight);
  wg.addColorStop(0.55, PALETTE.cisternCerulean);
  wg.addColorStop(1, PALETTE.ceruleanDeep);
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 5 + waterOffsetY, 44, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  // Animated concentric water ripples
  if (fillRatio > 0.05) {
    const rip = (time * 0.8) % 1;
    ctx.strokeStyle = `rgba(232, 248, 255, ${(1 - rip) * 0.72})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy - 6 + waterOffsetY, 8 + rip * 22, 3 + rip * 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Terracotta cistern spout lip
  ctx.fillStyle = PALETTE.terracottaCopper;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 10, cy + 12, 20, 9, 3);
  ctx.fill();
  ctx.stroke();

  // Diegetic water count stone plaque ("12/12")
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 32, cy + 28, 64, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ceruleanDeep;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${state.cisternWater}/${state.cisternMax}`, cx, cy + 39);

  // Hover highlight on cistern for easy refill affordance
  if (state.hoverHudId === 'cistern') {
    ctx.strokeStyle = '#FFF5D6';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 8, 57, 27, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTerraceGardener(ctx, state, time) {
  const g = state.gardener;
  const x = g.x;
  const y = g.y;
  const dir = g.facing || -1;
  const ink = PALETTE.inkOutline;
  const bob = Math.sin(time * 3.1) * 1.6;
  const pouring = g.actionType === 'water' && g.actionTimer > 0;
  const planting = (g.actionType === 'plant' || g.actionType === 'mulch') && g.actionTimer > 0;
  const scale = 1.18;

  // Exact world-space spout rose coordinates so the water stream emerges seamlessly from the copper rose!
  const canLocalX = dir * (pouring ? 26 : 22);
  const canLocalY = pouring ? -6 : 4;
  const tilt = pouring ? dir * 0.42 : dir * -0.05; // +0.42 when dir=+1 (CW), -0.42 when dir=-1 (CCW -> spout tips forward-down!)
  const tipLocalX = dir * 34;
  const tipLocalY = -10;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const nozzleWorldX = x + (canLocalX + tipLocalX * cosT - tipLocalY * sinT) * scale;
  const nozzleWorldY = y + bob + (canLocalY + tipLocalX * sinT + tipLocalY * cosT) * scale;

  ctx.save();
  // Cast shadow on stone walkway
  ctx.fillStyle = 'rgba(38, 24, 14, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 30, 31, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Leather garden boots
  ctx.fillStyle = '#5D3A24';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-8, 22, 7.5, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(8, 22, 7.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream linen tunic + botanical viridian gardening apron
  const bodyGrad = ctx.createLinearGradient(-18, -22, 18, 20);
  bodyGrad.addColorStop(0, PALETTE.limestoneCream);
  bodyGrad.addColorStop(1, '#D2C2A6');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(-16, -22, 32, 40, 11);
  ctx.fill();
  ctx.stroke();

  const apronGrad = ctx.createLinearGradient(-12, -12, 12, 20);
  apronGrad.addColorStop(0, '#549668');
  apronGrad.addColorStop(0.6, PALETTE.botanicalViridian);
  apronGrad.addColorStop(1, PALETTE.viridianDeep);
  ctx.fillStyle = apronGrad;
  ctx.beginPath();
  ctx.roundRect(-12, -12, 24, 30, [4, 4, 8, 8]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#326543';
  ctx.fillRect(-7, 2, 14, 9);
  ctx.strokeRect(-7, 2, 14, 9);

  // Head + warm sunlit skin
  ctx.fillStyle = '#E8BA92';
  ctx.beginPath();
  ctx.arc(0, -32, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(dir * 3 - 3, -31, 1.7, 0, Math.PI * 2);
  ctx.arc(dir * 3 + 3.5, -31, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Iconic wide coastal golden straw sun-hat with terracotta hatband
  ctx.save();
  ctx.translate(0, -40);
  ctx.rotate(dir * (pouring ? 0.09 : 0.03));
  const brimGrad = ctx.createLinearGradient(-28, -4, 28, 8);
  brimGrad.addColorStop(0, '#FFE49E');
  brimGrad.addColorStop(0.55, PALETTE.saffronAmber);
  brimGrad.addColorStop(1, PALETTE.saffronDeep);
  ctx.fillStyle = brimGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -4, 15.5, 9, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = PALETTE.terracottaCopper;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.ellipse(0, -1, 15.5, 4.2, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
  ctx.restore();

  // HERO COPPER WATERING CAN (always visibly carried in hand, tipping forward to pour!)
  ctx.save();
  ctx.translate(canLocalX, canLocalY);
  ctx.rotate(tilt);

  // Curved brass rear handle
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.arc(-dir * 9, -3, 11.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.copperHighlight;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Long copper pouring spout + golden brass rose sprinkler head
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dir * 10, 3);
  ctx.lineTo(dir * 32, -10);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.terracottaCopper;
  ctx.lineWidth = 4.4;
  ctx.stroke();

  // Sprinkler brass rose nozzle
  ctx.fillStyle = PALETTE.saffronBright;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(tipLocalX, tipLocalY, 4.8, 7.2, dir * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cylindrical burnished copper can vessel (3-layer metallic shading)
  const canGrad = ctx.createLinearGradient(-13, -12, 13, 14);
  canGrad.addColorStop(0, '#F7BD92');
  canGrad.addColorStop(0.45, PALETTE.terracottaCopper);
  canGrad.addColorStop(1, PALETTE.copperDeep);
  ctx.fillStyle = canGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-13, -12, 26, 25, 5);
  ctx.fill();
  ctx.stroke();
  // Specular vertical highlight strip on burnished copper
  ctx.fillStyle = 'rgba(255, 244, 230, 0.68)';
  ctx.beginPath();
  ctx.roundRect(-8, -9, 5, 18, 2);
  ctx.fill();
  // Top opening showing cerulean water inside
  ctx.fillStyle = state.canWater > 0 ? PALETTE.cisternCerulean : '#5A311E';
  ctx.beginPath();
  ctx.ellipse(0, -12, 10.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Gardener's front arm gripping copper handle
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dir * 10, -12);
  ctx.lineTo(dir * (pouring ? 18 : 15), pouring ? -4 : 3);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.limestoneCream;
  ctx.lineWidth = 4;
  ctx.stroke();

  if (planting) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(dir * 10, -14);
    ctx.lineTo(dir * 29, -10);
    ctx.stroke();
    ctx.strokeStyle = '#E8BA92';
    ctx.lineWidth = 3.8;
    ctx.stroke();
  }

  ctx.restore();

  // Shimmering cerulean-silver water arc emerging directly from brass rose nozzle onto target soil!
  if (pouring) {
    const tx = g.actionTargetX;
    const ty = g.actionTargetY + 6;
    const midX = (nozzleWorldX + tx) * 0.5;
    const midY = Math.min(nozzleWorldY, ty) - 12;

    ctx.save();
    for (let s = -1; s <= 1; s++) {
      ctx.strokeStyle = s === 0 ? 'rgba(238, 252, 255, 0.96)' : 'rgba(77, 150, 184, 0.85)';
      ctx.lineWidth = s === 0 ? 3.8 : 2.6;
      ctx.setLineDash([12, 6]);
      ctx.lineDashOffset = -time * 120;
      ctx.beginPath();
      ctx.moveTo(nozzleWorldX, nozzleWorldY + s * 2.5);
      ctx.quadraticCurveTo(midX, midY + s * 6, tx + s * 11, ty + s * 4);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Sparkling splash crown where water strikes soil
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + time * 8;
      const sx = tx + Math.cos(a) * (10 + (i % 2) * 9);
      const sy = ty + Math.sin(a) * 6 - Math.abs(Math.sin(a * 2)) * 9;
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : PALETTE.ceruleanLight;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawStoneLantern(ctx, x, y, dusk, time) {
  const ink = PALETTE.inkOutline;
  ctx.save();
  ctx.translate(x, y);

  // Soft warm dusk lantern glow halo
  if (dusk > 0.08) {
    const flicker = 0.92 + Math.sin(time * 4.5 + x) * 0.08;
    const r = (48 + dusk * 44) * flicker;
    const glow = ctx.createRadialGradient(0, -10, 4, 0, -10, r);
    glow.addColorStop(0, `rgba(255, 214, 118, ${0.72 * dusk})`);
    glow.addColorStop(0.5, `rgba(236, 154, 68, ${0.32 * dusk})`);
    glow.addColorStop(1, 'rgba(236, 154, 68, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -10, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved stone lantern pillar & cap
  ctx.fillStyle = '#CBB99D';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-8, -4, 16, 18);
  ctx.strokeRect(-8, -4, 16, 18);

  // Lantern chamber
  ctx.fillStyle = dusk > 0.15 ? '#FFE082' : '#7D6E5E';
  ctx.fillRect(-6, -16, 12, 12);
  ctx.strokeRect(-6, -16, 12, 12);

  // Terracotta pagoda cap
  ctx.fillStyle = PALETTE.terracottaCopper;
  ctx.beginPath();
  ctx.moveTo(-13, -16);
  ctx.lineTo(0, -25);
  ctx.lineTo(13, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

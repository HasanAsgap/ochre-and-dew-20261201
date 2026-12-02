// Procedural gouache 2.5D botanical illustration for 6 coastal heirloom species across stages 0..4,
// plus straw mulch rings, icy Frostmint companion pest shield halo, leaf beetles, and wilted states.

import { PALETTE } from './palette.js';

export function drawMulchStrawRing(ctx, cx, cy, rx, ry, daysLeft) {
  ctx.save();
  ctx.translate(cx, cy + 13);
  const strands = daysLeft >= 2 ? 32 : 20;
  // Soft recessed nest shadow beneath straw ring
  ctx.fillStyle = 'rgba(42, 26, 16, 0.30)';
  ctx.beginPath();
  ctx.ellipse(2, 4, rx + 5, ry + 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle woven amber underlay ring
  ctx.strokeStyle = 'rgba(179, 117, 25, 0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 1, rx * 0.92, ry * 0.88, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Layered organic golden straw wisps
  for (let i = 0; i < strands; i++) {
    const a = (i / strands) * Math.PI * 2 + (i % 5) * 0.06;
    const radScale = 0.82 + ((i * 29) % 10) * 0.032;
    const sx = Math.cos(a) * rx * radScale;
    const sy = Math.sin(a) * ry * radScale;
    const tangent = a + Math.PI * 0.5 + ((i % 2 === 0 ? 1 : -1) * 0.28);
    const len = 14 + (i % 4) * 3.5;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(tangent);
    ctx.strokeStyle = PALETTE.inkOutline;
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    ctx.quadraticCurveTo(0, (i % 2 === 0 ? -2.2 : 2.2), len * 0.5, 0);
    ctx.stroke();
    ctx.strokeStyle = i % 3 === 0 ? '#FFE28A' : i % 3 === 1 ? PALETTE.saffronAmber : '#C98926';
    ctx.lineWidth = 2.1;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawCompanionFrostShield(ctx, x1, y1, x2, y2, time) {
  ctx.save();
  const pulse = 0.72 + Math.sin(time * 2.8) * 0.16;
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5 - 16;

  // Soft icy-mint protective halo around the protected plot
  const halo = ctx.createRadialGradient(x2, y2 + 4, 8, x2, y2 + 4, 58);
  halo.addColorStop(0, `rgba(174, 225, 223, ${0.14 * pulse})`);
  halo.addColorStop(0.75, `rgba(126, 206, 202, ${0.26 * pulse})`);
  halo.addColorStop(1, 'rgba(174, 225, 223, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.ellipse(x2, y2 + 6, 58, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp translucent shield ring
  ctx.strokeStyle = `rgba(216, 245, 243, ${0.72 * pulse})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.ellipse(x2, y2 + 6, 50, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Delicate icy-mint bridging arc from Frostmint to protected Lantern Pepper
  ctx.strokeStyle = `rgba(174, 225, 223, ${0.65 * pulse})`;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1 - 8);
  ctx.quadraticCurveTo(mx, my, x2, y2 - 8);
  ctx.stroke();

  // Tiny frost crystal motes along the shield rim
  for (let i = 0; i < 4; i++) {
    const a = time * 0.9 + (i * Math.PI) / 2;
    const px = x2 + Math.cos(a) * 48;
    const py = y2 + 6 + Math.sin(a) * 28;
    ctx.fillStyle = PALETTE.frostGlow;
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCropIcon(ctx, cropId, cx, cy, scale = 1.0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const ink = PALETTE.inkOutline;

  const paintLeaf = (x, y, rx, ry, rot, fill, hi) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.2, -ry * 0.22, rx * 0.45, ry * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (cropId === 'dewcress') {
    paintLeaf(-8, 3, 9, 6, -0.45, PALETTE.botanicalViridian, PALETTE.sproutSage);
    paintLeaf(8, 3, 9, 6, 0.45, PALETTE.botanicalViridian, PALETTE.sproutSage);
    paintLeaf(0, -4, 10, 7, 0, PALETTE.sproutSage, '#B9DEC0');
    ctx.fillStyle = PALETTE.ceruleanLight;
    ctx.beginPath();
    ctx.arc(-3, -6, 2.6, 0, Math.PI * 2);
    ctx.arc(5, -1, 2.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'saffronBulb') {
    ctx.strokeStyle = PALETTE.botanicalViridian;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(-11, 2, -13, -7);
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(11, 2, 13, -7);
    ctx.stroke();
    const petals = [
      [-6, -2, -0.35],
      [6, -2, 0.35],
      [0, -5, 0],
    ];
    for (const [px, py, rot] of petals) {
      paintLeaf(px, py, 6, 10, rot, PALETTE.saffronViolet, PALETTE.violetLight);
    }
    ctx.strokeStyle = PALETTE.coralPepper;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-5, -12);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.moveTo(0, 0);
    ctx.lineTo(5, -12);
    ctx.stroke();
  } else if (cropId === 'sunspireMelon') {
    paintLeaf(-10, 6, 8, 5, -0.4, PALETTE.botanicalViridian, PALETTE.sproutSage);
    const grad = ctx.createRadialGradient(-4, -5, 2, 0, 0, 14);
    grad.addColorStop(0, '#FFE394');
    grad.addColorStop(0.55, PALETTE.saffronAmber);
    grad.addColorStop(1, PALETTE.saffronDeep);
    ctx.fillStyle = grad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(0, 1, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.saffronDeep;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 1, 6, 10.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.botanicalViridian;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(3, -15, 9, -14, 7, -9);
    ctx.stroke();
  } else if (cropId === 'copperFig') {
    paintLeaf(-8, -5, 8, 5, -0.5, PALETTE.botanicalViridian, PALETTE.sproutSage);
    const drawFig = (fx, fy, r) => {
      const g = ctx.createRadialGradient(fx - 3, fy - 3, 1, fx, fy, r * 1.4);
      g.addColorStop(0, PALETTE.copperHighlight);
      g.addColorStop(0.55, PALETTE.terracottaCopper);
      g.addColorStop(1, PALETTE.copperDeep);
      ctx.fillStyle = g;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(fx, fy - r * 1.25);
      ctx.bezierCurveTo(fx + r * 0.9, fy - r * 0.3, fx + r * 1.05, fy + r * 0.9, fx, fy + r * 1.05);
      ctx.bezierCurveTo(fx - r * 1.05, fy + r * 0.9, fx - r * 0.9, fy - r * 0.3, fx, fy - r * 1.25);
      ctx.fill();
      ctx.stroke();
    };
    drawFig(-4, 3, 8);
    drawFig(6, 5, 7);
  } else if (cropId === 'lanternPepper') {
    paintLeaf(0, -8, 9, 4, 0, PALETTE.botanicalViridian, PALETTE.sproutSage);
    const drawLantern = (px, py, s) => {
      const g = ctx.createRadialGradient(px - 2, py - 3, 1, px, py, 10 * s);
      g.addColorStop(0, '#FFA88C');
      g.addColorStop(0.5, PALETTE.coralPepper);
      g.addColorStop(1, '#8C2519');
      ctx.fillStyle = g;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, py - 8 * s);
      ctx.bezierCurveTo(px + 9 * s, py - 5 * s, px + 8 * s, py + 7 * s, px, py + 10 * s);
      ctx.bezierCurveTo(px - 8 * s, py + 7 * s, px - 9 * s, py - 5 * s, px, py - 8 * s);
      ctx.fill();
      ctx.stroke();
    };
    drawLantern(-5, 3, 0.95);
    drawLantern(6, 5, 0.85);
  } else if (cropId === 'frostmint') {
    paintLeaf(-8, 4, 8, 5, -0.5, '#468E88', PALETTE.frostIce);
    paintLeaf(8, 4, 8, 5, 0.5, '#468E88', PALETTE.frostIce);
    paintLeaf(-5, -3, 7, 5, -0.35, '#66B8B3', PALETTE.frostGlow);
    paintLeaf(5, -3, 7, 5, 0.35, '#66B8B3', PALETTE.frostGlow);
    paintLeaf(0, -9, 6, 7, 0, PALETTE.frostIce, '#FFFFFF');
  }

  ctx.restore();
}

export function drawCropBotanical(ctx, crop, plot, cx, cy, time, duskAmount = 0) {
  if (!crop) return;
  const stage = crop.stage || 0;
  const ink = PALETTE.inkOutline;
  const sway = crop.wilted ? 0 : Math.sin(time * 1.9 + plot.index * 1.17) * (1.2 + stage * 0.55);
  const sq = plot.squash || 0;
  const pulse = plot.stagePulse || 0;
  const scaleX = 1 + sq * 0.16 + Math.sin(pulse * Math.PI) * 0.12;
  const scaleY = 1 - sq * 0.14 + Math.sin(pulse * Math.PI) * 0.14;

  const drawCastShadow = (rx, ry) => {
    ctx.fillStyle = 'rgba(34, 21, 14, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx + 8, cy + 16, rx, ry, 0.08, 0, Math.PI * 2);
    ctx.fill();
  };

  const draw3ToneLeaf = (x, y, rx, ry, rot, dark, mid, light) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
    g.addColorStop(0, light);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.quadraticCurveTo(0, -ry * 1.35, rx, 0);
    ctx.quadraticCurveTo(0, ry * 1.15, -rx, 0);
    ctx.fill();
    ctx.stroke();
    // Leaf central vein highlight
    ctx.strokeStyle = 'rgba(242, 232, 213, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.72, 0);
    ctx.lineTo(rx * 0.65, 0);
    ctx.stroke();
    ctx.restore();
  };

  // Stage 0: wooden garden stake with species ribbon + seed mound
  if (stage === 0 && !crop.wilted) {
    drawCastShadow(24, 11);
    ctx.save();
    ctx.translate(cx, cy + 10);
    ctx.scale(scaleX, scaleY);
    // Fresh soil mound
    const mg = ctx.createRadialGradient(-5, -4, 2, 0, 2, 26);
    mg.addColorStop(0, '#78573E');
    mg.addColorStop(1, PALETTE.wetLoamUmber);
    ctx.fillStyle = mg;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tiny seeds tucked into mound
    ctx.fillStyle = PALETTE.limestoneCream;
    for (const [sx, sy] of [[-7, 3], [2, 6], [9, 2]]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3.2, 2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Tilted cedar seed marker stake
    ctx.save();
    ctx.translate(10, -2);
    ctx.rotate(0.14);
    ctx.fillStyle = PALETTE.cedarTop;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-4.5, -28, 9, 30, 2);
    ctx.fill();
    ctx.stroke();
    // Top bevel highlight
    ctx.fillStyle = '#DFAA76';
    ctx.fillRect(-3, -26, 3, 24);
    // Species color tag ribbon
    const ribbonColors = {
      dewcress: PALETTE.sproutSage,
      saffronBulb: PALETTE.saffronViolet,
      sunspireMelon: PALETTE.saffronAmber,
      copperFig: PALETTE.terracottaCopper,
      lanternPepper: PALETTE.coralPepper,
      frostmint: PALETTE.frostIce,
    };
    ctx.fillStyle = ribbonColors[crop.id] || PALETTE.saffronAmber;
    ctx.beginPath();
    ctx.roundRect(-8, -22, 16, 7, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // Wilted dry plant visual
  if (crop.wilted) {
    drawCastShadow(22, 10);
    ctx.save();
    ctx.translate(cx, cy + 10);
    ctx.strokeStyle = '#6B5237';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(-8, -14, -18, -4);
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(10, -12, 19, -2);
    ctx.stroke();
    draw3ToneLeaf(-16, -2, 12, 6, 0.7, '#6E5538', '#997B55', '#B99B72');
    draw3ToneLeaf(17, 0, 12, 6, -0.75, '#6E5538', '#997B55', '#B99B72');
    draw3ToneLeaf(1, -9, 10, 5, 0.25, '#6E5538', '#8F704B', '#AE9067');
    ctx.restore();
    return;
  }

  // Stage 1: crisp twin sprout leaves with species stem tint
  if (stage === 1) {
    drawCastShadow(20, 9);
    ctx.save();
    ctx.translate(cx, cy + 12);
    ctx.scale(scaleX, scaleY);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(sway * 0.5, -10, sway, -18);
    ctx.stroke();
    ctx.strokeStyle = crop.id === 'frostmint' ? '#7CCBC6' : PALETTE.sproutSage;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const light = crop.id === 'frostmint' ? PALETTE.frostGlow : '#B7DFB9';
    const mid = crop.id === 'frostmint' ? '#66B8B3' : PALETTE.sproutSage;
    const dark = crop.id === 'frostmint' ? '#367570' : PALETTE.botanicalViridian;
    draw3ToneLeaf(sway - 12, -19, 13, 7, -0.42, dark, mid, light);
    draw3ToneLeaf(sway + 12, -19, 13, 7, 0.42, dark, mid, light);
    if (crop.id === 'saffronBulb') {
      ctx.fillStyle = PALETTE.saffronViolet;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sway, -22, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Stages 2, 3, and 4 (Mature / Budding / Ripe Hero Botany)
  const shadowScale = stage === 2 ? 0.85 : stage === 3 ? 1.05 : 1.24;
  drawCastShadow(34 * shadowScale, 15 * shadowScale);

  ctx.save();
  ctx.translate(cx, cy + 12);
  ctx.scale(scaleX, scaleY);

  // Soft harvest-ready golden halo behind Stage 4 crops
  if (stage >= 4 && crop.ready) {
    const aura = ctx.createRadialGradient(0, -18, 6, 0, -18, 48);
    aura.addColorStop(0, 'rgba(247, 201, 107, 0.36)');
    aura.addColorStop(0.65, 'rgba(232, 168, 56, 0.14)');
    aura.addColorStop(1, 'rgba(232, 168, 56, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -18, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  if (crop.id === 'dewcress') {
    const rings = stage === 2 ? 5 : stage === 3 ? 7 : 10;
    const rScale = stage === 2 ? 0.72 : stage === 3 ? 0.92 : 1.15;
    for (let i = 0; i < rings; i++) {
      const a = (i / rings) * Math.PI * 2 + 0.3;
      const lx = Math.cos(a) * 18 * rScale + sway * 0.5;
      const ly = Math.sin(a) * 10 * rScale - 12 * rScale;
      draw3ToneLeaf(lx, ly, 16 * rScale, 10 * rScale, a * 0.4, PALETTE.viridianDeep, PALETTE.botanicalViridian, PALETTE.sproutSage);
    }
    if (stage >= 3) {
      draw3ToneLeaf(sway - 6, -18 * rScale, 15 * rScale, 10 * rScale, -0.35, PALETTE.botanicalViridian, PALETTE.sproutSage, '#CBE8C9');
      draw3ToneLeaf(sway + 7, -19 * rScale, 14 * rScale, 9 * rScale, 0.35, PALETTE.botanicalViridian, PALETTE.sproutSage, '#CBE8C9');
    }
    if (stage >= 4) {
      draw3ToneLeaf(sway, -24, 13, 9, 0.05, PALETTE.sproutSage, '#A4D4A7', '#E2F5DF');
      // Glistening morning dew pearls
      for (const [dx, dy, r] of [[-12, -22, 3.6], [10, -25, 3.2], [-1, -13, 2.8]]) {
        ctx.fillStyle = '#DDF4FF';
        ctx.strokeStyle = PALETTE.ceruleanDeep;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(dx + sway * 0.6, dy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(dx + sway * 0.6 - 1, dy - 1, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.id === 'saffronBulb') {
    // Arching emerald grass blades
    const blades = stage === 2 ? 7 : 11;
    for (let i = 0; i < blades; i++) {
      const spread = (i - (blades - 1) * 0.5) / ((blades - 1) * 0.5);
      const bx = spread * (stage === 2 ? 28 : 40) + sway;
      const by = -22 - (1 - Math.abs(spread)) * (stage === 2 ? 14 : 24);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(spread * 6, 4);
      ctx.quadraticCurveTo(spread * 16, by * 0.5, bx, by);
      ctx.stroke();
      ctx.strokeStyle = i % 2 === 0 ? PALETTE.botanicalViridian : PALETTE.sproutSage;
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
    const drawCrocus = (fx, fy, openAmount, s) => {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(s, s);
      const angles = openAmount > 0.6 ? [-0.62, -0.22, 0.22, 0.62, 0] : [-0.22, 0.22, 0];
      for (let i = 0; i < angles.length; i++) {
        const ang = angles[i];
        ctx.save();
        ctx.rotate(ang);
        const pg = ctx.createLinearGradient(0, -24, 0, 2);
        pg.addColorStop(0, '#CEADE8');
        pg.addColorStop(0.5, PALETTE.saffronViolet);
        pg.addColorStop(1, '#4C2E6B');
        ctx.fillStyle = pg;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.bezierCurveTo(-9, -6, -8, -22, 0, -26);
        ctx.bezierCurveTo(8, -22, 9, -6, 0, 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (openAmount > 0.6) {
        // 3 blazing crimson-coral saffron stigmas
        ctx.strokeStyle = PALETTE.coralPepper;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        for (const [tx, ty] of [[-8, -28], [0, -32], [8, -27]]) {
          ctx.beginPath();
          ctx.moveTo(0, -5);
          ctx.quadraticCurveTo(tx * 0.4, -18, tx, ty);
          ctx.stroke();
          ctx.fillStyle = '#FF7E5F';
          ctx.beginPath();
          ctx.arc(tx, ty, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };
    if (stage === 3) {
      drawCrocus(sway * 0.8 - 10, -18, 0.35, 0.85);
      drawCrocus(sway * 0.8 + 11, -20, 0.35, 0.82);
    } else if (stage >= 4) {
      drawCrocus(sway - 17, -19, 1.0, 0.92);
      drawCrocus(sway + 18, -17, 1.0, 0.9);
      drawCrocus(sway, -27, 1.0, 1.08);
    }
  } else if (crop.id === 'sunspireMelon') {
    // Broad scalloped vine foliage
    const sc = stage === 2 ? 0.72 : stage === 3 ? 0.95 : 1.08;
    draw3ToneLeaf(-26 * sc + sway * 0.3, -6, 20 * sc, 13 * sc, -0.35, PALETTE.viridianDeep, PALETTE.botanicalViridian, PALETTE.sproutSage);
    draw3ToneLeaf(26 * sc + sway * 0.3, -5, 20 * sc, 13 * sc, 0.35, PALETTE.viridianDeep, PALETTE.botanicalViridian, PALETTE.sproutSage);
    draw3ToneLeaf(-12 * sc + sway * 0.4, -22 * sc, 18 * sc, 11 * sc, -0.15, PALETTE.viridianDeep, PALETTE.botanicalViridian, PALETTE.sproutSage);
    draw3ToneLeaf(14 * sc + sway * 0.4, -20 * sc, 18 * sc, 11 * sc, 0.2, PALETTE.viridianDeep, PALETTE.botanicalViridian, PALETTE.sproutSage);

    if (stage === 2) {
      // Bright yellow melon blossom
      ctx.fillStyle = PALETTE.saffronBright;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(sway * 0.4 + Math.cos(a) * 6, -15 + Math.sin(a) * 5, 5, 3.5, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Plump ribbed golden-saffron Sunspire Melon
      const rx = stage === 3 ? 19 : 29;
      const ry = stage === 3 ? 15 : 23;
      const my = stage === 3 ? -13 : -18;
      const mg = ctx.createRadialGradient(-rx * 0.32, my - ry * 0.35, 3, 0, my, rx * 1.25);
      if (stage === 3) {
        mg.addColorStop(0, '#E3E58E');
        mg.addColorStop(0.55, '#9AB85A');
        mg.addColorStop(1, '#587834');
      } else {
        mg.addColorStop(0, '#FFF1B8');
        mg.addColorStop(0.45, PALETTE.saffronBright);
        mg.addColorStop(0.8, PALETTE.saffronAmber);
        mg.addColorStop(1, PALETTE.saffronDeep);
      }
      ctx.fillStyle = mg;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(sway * 0.2, my, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Melon ribs + warm sunlit rim highlight
      ctx.strokeStyle = stage === 3 ? 'rgba(62, 92, 36, 0.65)' : 'rgba(150, 88, 18, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sway * 0.2, my, rx * 0.58, ry * 0.96, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(sway * 0.2, my, rx * 0.22, ry * 0.98, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 252, 232, 0.65)';
      ctx.beginPath();
      ctx.ellipse(sway * 0.2 - rx * 0.38, my - ry * 0.32, rx * 0.24, ry * 0.16, -0.45, 0, Math.PI * 2);
      ctx.fill();

      // Curled botanical tendril stem on crown
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sway * 0.2, my - ry + 2);
      ctx.bezierCurveTo(sway * 0.2 + 4, my - ry - 11, sway * 0.2 + 16, my - ry - 9, sway * 0.2 + 13, my - ry - 2);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.terracottaCopper;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  } else if (crop.id === 'copperFig') {
    const h = stage === 2 ? 30 : stage === 3 ? 44 : 52;
    // Sculpted gnarled coastal fig mini-tree trunk & arching boughs
    ctx.strokeStyle = ink;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-6, -h * 0.3, 4, -h * 0.55, sway * 0.3, -h * 0.78);
    ctx.moveTo(-2, -h * 0.48);
    ctx.quadraticCurveTo(-22, -h * 0.68, -28 + sway * 0.6, -h * 0.84);
    ctx.moveTo(2, -h * 0.54);
    ctx.quadraticCurveTo(22, -h * 0.72, 29 + sway * 0.6, -h * 0.86);
    ctx.stroke();
    ctx.strokeStyle = '#8B5D3C';
    ctx.lineWidth = 6.6;
    ctx.stroke();
    // Sunlit bark highlight
    ctx.strokeStyle = '#B8845B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, 2);
    ctx.quadraticCurveTo(-5, -h * 0.35, -1, -h * 0.68);
    ctx.stroke();

    // Full Mediterranean broad-lobed fig crown
    const leafSet = [
      [-32, -h * 0.86, -0.55],
      [32, -h * 0.88, 0.55],
      [-20, -h * 1.02, -0.3],
      [20, -h * 1.02, 0.3],
      [-6, -h * 1.12, -0.1],
      [8, -h * 1.1, 0.12],
      [0, -h * 0.94, 0],
    ];
    for (const [lx, ly, rot] of leafSet) {
      draw3ToneLeaf(lx + sway * 0.7, ly, 18, 11, rot, PALETTE.viridianDeep, PALETTE.botanicalViridian, PALETTE.sproutSage);
    }

    // Hanging plump bronze-copper figs (1..3 reflecting plot humus!)
    if (stage >= 3) {
      const figCount = plot.humus >= 2 ? 3 : plot.humus === 1 ? 2 : 1;
      const spots = [
        [-22, -h * 0.64],
        [22, -h * 0.66],
        [0, -h * 0.76],
      ];
      const r = stage === 3 ? 9 : 12.2;
      for (let i = 0; i < figCount; i++) {
        const [fx, fy] = spots[i];
        const px = fx + sway * 0.65;
        const g = ctx.createRadialGradient(px - 3, fy - 2, 1.5, px, fy + 2, r * 1.5);
        if (stage === 3) {
          g.addColorStop(0, '#D4B67B');
          g.addColorStop(0.55, '#9F7448');
          g.addColorStop(1, '#68452A');
        } else {
          g.addColorStop(0, '#FFD4A8');
          g.addColorStop(0.45, PALETTE.terracottaCopper);
          g.addColorStop(0.85, '#8A381D');
          g.addColorStop(1, '#541E0F');
        }
        ctx.fillStyle = g;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(px, fy - r * 1.3);
        ctx.bezierCurveTo(px + r * 0.95, fy - r * 0.2, px + r * 1.15, fy + r * 0.95, px, fy + r * 1.1);
        ctx.bezierCurveTo(px - r * 1.15, fy + r * 0.95, px - r * 0.95, fy - r * 0.2, px, fy - r * 1.3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 244, 224, 0.72)';
        ctx.beginPath();
        ctx.ellipse(px - r * 0.34, fy + r * 0.08, r * 0.25, r * 0.44, -0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.id === 'lanternPepper') {
    const h = stage === 2 ? 24 : stage === 3 ? 34 : 38;
    // Low bushy mounded pepper foliage (visually distinct from tall woody Fig tree!)
    const backLeaves = [
      [-28, -h * 0.42, -0.45],
      [28, -h * 0.42, 0.45],
      [-22, -h * 0.8, -0.35],
      [22, -h * 0.8, 0.35],
      [0, -h * 1.0, 0],
      [-10, -h * 0.65, -0.15],
      [11, -h * 0.65, 0.15],
    ];
    for (const [lx, ly, rot] of backLeaves) {
      draw3ToneLeaf(lx + sway * 0.6, ly, 16, 10, rot, PALETTE.viridianDeep, PALETTE.botanicalViridian, PALETTE.sproutSage);
    }

    if (stage >= 3) {
      const peppers = stage === 3
        ? [[-16, -h * 0.38], [16, -h * 0.42]]
        : [[-22, -h * 0.32], [22, -h * 0.34], [0, -h * 0.68]];
      const s = stage === 3 ? 0.85 : 1.15;
      for (const [px0, py] of peppers) {
        const px = px0 + sway * 0.65;
        // Glowing paper-lantern aura (warm radiance even in daylight, vivid at dusk!)
        if (stage >= 4) {
          const glowR = 19 + duskAmount * 18;
          const glow = ctx.createRadialGradient(px, py + 2, 2, px, py + 2, glowR);
          glow.addColorStop(0, `rgba(255, 178, 96, ${0.48 + duskAmount * 0.44})`);
          glow.addColorStop(1, 'rgba(217, 78, 59, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py + 2, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
        // Ribbed glowing bell-lantern pepper silhouette
        const pg = ctx.createRadialGradient(px - 2, py - 2, 1.5, px, py + 2, 14 * s);
        if (stage === 3) {
          pg.addColorStop(0, '#F7D28B');
          pg.addColorStop(0.55, '#E28644');
          pg.addColorStop(1, '#9A4322');
        } else {
          pg.addColorStop(0, '#FFE4A8');
          pg.addColorStop(0.4, PALETTE.coralPepper);
          pg.addColorStop(0.85, '#B52B1E');
          pg.addColorStop(1, '#75150D');
        }
        ctx.fillStyle = pg;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(px - 4 * s, py - 9 * s);
        ctx.bezierCurveTo(px + 13 * s, py - 8 * s, px + 12 * s, py + 8 * s, px, py + 12 * s);
        ctx.bezierCurveTo(px - 12 * s, py + 8 * s, px - 13 * s, py - 8 * s, px + 4 * s, py - 9 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Green calyx hat on lantern crown
        ctx.fillStyle = PALETTE.botanicalViridian;
        ctx.beginPath();
        ctx.ellipse(px, py - 9 * s, 5.5 * s, 2.8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Paper lantern glowing center rib
        ctx.strokeStyle = 'rgba(255, 240, 200, 0.62)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(px - 3 * s, py - 6 * s);
        ctx.quadraticCurveTo(px - 5 * s, py + 2 * s, px - 1 * s, py + 9 * s);
        ctx.stroke();
      }
    }
  } else if (crop.id === 'frostmint') {
    const sc = stage === 2 ? 0.78 : stage === 3 ? 0.98 : 1.15;
    // Lush radiating coastal aromatic mint bush with sea-viridian lower tier & frosted crystalline upper spires
    const lowerRosette = [
      [-26, -8, -0.5],
      [26, -8, 0.5],
      [-16, -2, -0.22],
      [16, -2, 0.22],
      [0, 1, 0],
    ];
    for (const [lx, ly, rot] of lowerRosette) {
      draw3ToneLeaf(lx * sc + sway * 0.4, ly * sc, 17 * sc, 9.5 * sc, rot, '#225855', '#3E8E87', '#79C7C1');
    }
    // Arching frosted upper mint stems & crisp diamond mint leaves
    const upperStems = [
      [-18, -22, -0.42],
      [18, -22, 0.42],
      [-8, -32, -0.18],
      [8, -32, 0.18],
      [0, -39, 0],
    ];
    for (const [sx, sy, rot] of upperStems) {
      draw3ToneLeaf(sx * sc + sway * 0.75, sy * sc + 8, 15 * sc, 8.5 * sc, rot, '#2F7873', '#66B8B3', PALETTE.frostIce);
    }
    if (stage >= 3) {
      // Sparkling white-aqua frost mint blooms & crystal stars
      draw3ToneLeaf(sway * 0.8, -34 * sc, 10 * sc, 6.5 * sc, -0.1, '#66B8B3', PALETTE.frostIce, PALETTE.frostGlow);
      for (const [fx, fy, r] of [[-17, -23, 3.3], [17, -21, 3.2], [0, -37, 4.4], [-6, -15, 2.6], [8, -14, 2.5]]) {
        const px = fx * sc + sway * 0.75;
        const py = fy * sc;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#3E8E87';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px, py - r * 1.45);
        ctx.lineTo(px + r * 0.6, py - r * 0.6);
        ctx.lineTo(px + r * 1.45, py);
        ctx.lineTo(px + r * 0.6, py + r * 0.6);
        ctx.lineTo(px, py + r * 1.45);
        ctx.lineTo(px - r * 0.6, py + r * 0.6);
        ctx.lineTo(px - r * 1.45, py);
        ctx.lineTo(px - r * 0.6, py - r * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  // Stage 4 floating golden harvest motes
  if (stage >= 4 && crop.ready) {
    for (let i = 0; i < 3; i++) {
      const a = time * 2.1 + i * 2.1 + plot.index;
      const mx = Math.cos(a) * 28;
      const my = -24 + Math.sin(a * 1.3) * 14;
      ctx.fillStyle = '#FFF5C4';
      ctx.beginPath();
      ctx.arc(mx, my, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Leaf beetle pest visual (Amber Gust) + crisp click-to-shoo badge
  if (crop.beetle) {
    const bx = 18 + Math.sin(time * 5 + plot.index) * 2;
    const by = -28;
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = '#3B281E';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.5, 6.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#D96B27';
    ctx.beginPath();
    ctx.arc(-2, -1, 2.2, 0, Math.PI * 2);
    ctx.arc(3, 1, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Red-gold alert exclamation pip above beetle
    ctx.fillStyle = PALETTE.coralPepper;
    ctx.beginPath();
    ctx.arc(8, -12, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF7EB';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 8, -11.5);
    ctx.restore();
  }

  ctx.restore();
}

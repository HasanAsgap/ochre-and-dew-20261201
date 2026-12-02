// Lightweight particle bursts (water droplets, soil crumbs, golden harvest motes, floating labels)
// plus subtle seasonal ambient weather (Dewtide drizzle, High Sun motes, Amber Gust leaves, Frostveil crystals).

import { PALETTE } from './palette.js';

export function createParticleSystem() {
  return {
    particles: [],
    labels: [],
  };
}

export function emitWaterSplash(ps, x, y) {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    const speed = 52 + (i % 3) * 18;
    ps.particles.push({
      kind: 'drop',
      x: x + Math.cos(a) * 14,
      y: y + Math.sin(a) * 6 - 4,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed * 0.45 - 42,
      r: 1.9 + (i % 3) * 0.7,
      color: i % 2 === 0 ? '#E4F8FF' : PALETTE.ceruleanLight,
      life: 0.44 + (i % 3) * 0.08,
      maxLife: 0.6,
    });
  }
}

export function emitSoilCrumbs(ps, x, y) {
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI + Math.random() * Math.PI;
    const speed = 36 + Math.random() * 62;
    ps.particles.push({
      kind: 'crumb',
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 26,
      r: 2.5 + Math.random() * 2.6,
      color: i % 2 === 0 ? PALETTE.wetLoamUmber : PALETTE.dryOchreClay,
      life: 0.45 + Math.random() * 0.2,
      maxLife: 0.65,
    });
  }
}

export function emitHarvestSparkles(ps, x, y, color, targetX, targetY) {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const speed = 44 + (i % 4) * 18;
    const isFly = i < 4;
    ps.particles.push({
      kind: isFly ? 'fly' : 'sparkle',
      x: x + (isFly ? (i - 1.5) * 12 : Math.cos(a) * 8),
      y: y + (isFly ? -6 - i * 4 : Math.sin(a) * 6),
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 30,
      tx: targetX,
      ty: targetY,
      r: isFly ? 4.8 : 2.9,
      color: isFly ? color : PALETTE.saffronBright,
      life: isFly ? 0.62 : 0.52 + (i % 3) * 0.08,
      maxLife: 0.75,
    });
  }
}

export function emitFloatingLabel(ps, x, y, text, color = '#F7C96B') {
  ps.labels.push({
    x,
    y,
    text,
    color,
    life: 1.15,
    maxLife: 1.15,
  });
}

export function updateAndDrawParticles(ctx, ps, weatherId, seasonId, dt, time) {
  // 1. Ambient seasonal atmosphere across the garden stage
  ctx.save();
  if (weatherId === 'drizzle' || weatherId === 'rain') {
    const count = weatherId === 'rain' ? 46 : 24;
    ctx.strokeStyle = weatherId === 'rain' ? 'rgba(130, 192, 222, 0.45)' : 'rgba(148, 204, 230, 0.34)';
    ctx.lineWidth = weatherId === 'rain' ? 1.5 : 1.1;
    for (let i = 0; i < count; i++) {
      const rx = ((i * 97 + time * 110) % 1280);
      const ry = 72 + ((i * 73 + time * 390) % 624);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 16);
      ctx.stroke();
    }
  } else if (seasonId === 'highSun') {
    for (let i = 0; i < 16; i++) {
      const mx = 120 + ((i * 137 + time * 14) % 1040);
      const my = 110 + ((i * 89 + Math.sin(time + i) * 18) % 560);
      ctx.fillStyle = `rgba(255, 240, 186, ${0.22 + Math.sin(time * 2 + i) * 0.12})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (seasonId === 'amberGust') {
    for (let i = 0; i < 14; i++) {
      const lx = ((i * 113 + time * 130) % 1280);
      const ly = 90 + ((i * 67 + Math.sin(time * 2.5 + i) * 26) % 580);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(time * 2 + i);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(200, 109, 68, 0.55)' : 'rgba(232, 168, 56, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (seasonId === 'frostveil') {
    for (let i = 0; i < 24; i++) {
      const fx = 80 + ((i * 83 + Math.sin(time * 0.8 + i) * 24) % 1120);
      const fy = 78 + ((i * 61 + time * 36) % 610);
      ctx.fillStyle = 'rgba(226, 248, 252, 0.65)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 2. Active burst particles
  for (let i = ps.particles.length - 1; i >= 0; i--) {
    const p = ps.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      ps.particles.splice(i, 1);
      continue;
    }
    if (p.kind === 'fly') {
      p.x += (p.tx - p.x) * Math.min(1, dt * 6.5);
      p.y += (p.ty - p.y) * Math.min(1, dt * 6.5) - 18 * dt;
    } else {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
    }
    const alpha = Math.min(1, p.life / (p.maxLife * 0.45));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = PALETTE.inkOutline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    if (p.kind === 'fly' || p.kind === 'crumb') ctx.stroke();
    ctx.restore();
  }

  // 3. Crisp floating action labels (+29 Fl, Mulched 2d, -1 Saffron Seed)
  for (let i = ps.labels.length - 1; i >= 0; i--) {
    const l = ps.labels[i];
    l.life -= dt;
    if (l.life <= 0) {
      ps.labels.splice(i, 1);
      continue;
    }
    l.y -= 28 * dt;
    const alpha = Math.min(1, l.life / 0.35);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = PALETTE.inkOutline;
    ctx.strokeText(l.text, l.x, l.y);
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, l.x, l.y);
    ctx.restore();
  }
}

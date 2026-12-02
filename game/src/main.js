// Entry bootstrap for OCHRE & DEW: 1280x800 Canvas 2D fixed-step loop, module wiring, and resize management.

import { createSurfaceTextures } from './palette.js';
import { getSeasonForDay, getWeatherForecast } from './seasons.js';
import { createInitialGardenState } from './state.js';
import { executePlotSmartAction, plantSeedInPlot, waterPlotWithCopperCan, applyStrawMulchToPlot, harvestPlotToCrate, sellHarvestCrate, refillCanAtRainCistern } from './actions.js';
import { advanceMorningFromAlmanac, beginTwilightEndDay, updateDayTransition } from './day-cycle.js';
import { renderGardenScene } from './garden-renderer.js';
import { createParticleSystem, emitFloatingLabel, emitHarvestSparkles, emitSoilCrumbs, emitWaterSplash, updateAndDrawParticles } from './particles.js';
import { renderAlmanacHud } from './hud.js';
import { bindGardenInput } from './input.js';
import { createGardenAudio } from './audio.js';

export function bootstrapGardenGame() {
  const canvas = document.getElementById('garden-canvas');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const textures = createSurfaceTextures();
  const audio = createGardenAudio();
  const particles = createParticleSystem();
  let state = createInitialGardenState();

  const fx = {
    water: (x, y) => emitWaterSplash(particles, x, y),
    soil: (x, y) => emitSoilCrumbs(particles, x, y),
    harvest: (x, y, color, tx, ty) => emitHarvestSparkles(particles, x, y, color, tx, ty),
    label: (x, y, text, color) => emitFloatingLabel(particles, x, y, text, color),
    play: (ev, streak) => audio.play(ev, streak),
    unlockAudio: () => audio.unlock(),
    setMuted: (flag) => audio.setMuted(flag),
    syncSeasonAudio: () => audio.setSeason(getSeasonForDay(state.day).id),
  };

  const resetYear = () => {
    const fresh = createInitialGardenState();
    Object.assign(state, fresh);
    particles.particles.length = 0;
    particles.labels.length = 0;
    fx.syncSeasonAudio();
  };

  bindGardenInput(canvas, state, fx, resetYear);

  const renderFrame = (dt) => {
    state.clock += dt;
    updateDayTransition(state, dt);
    const forecast = getWeatherForecast(state.day);
    renderGardenScene(ctx, state, textures, state.clock);
    updateAndDrawParticles(ctx, particles, forecast.today.id, forecast.season.id, dt, state.clock);
    renderAlmanacHud(ctx, state, state.clock);
  };

  let lastTs = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    renderFrame(dt);
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);

  const api = {
    getState: () => state,
    particles,
    fx,
    renderFrame,
    actions: {
      smart: (i) => executePlotSmartAction(state, i, fx),
      plant: (i, id) => plantSeedInPlot(state, i, id, fx),
      water: (i) => waterPlotWithCopperCan(state, i, fx),
      mulch: (i) => applyStrawMulchToPlot(state, i, fx),
      harvest: (i) => harvestPlotToCrate(state, i, fx),
      sell: () => sellHarvestCrate(state, fx),
      refill: () => refillCanAtRainCistern(state, fx),
      endDay: () => beginTwilightEndDay(state, fx),
      beginMorning: () => advanceMorningFromAlmanac(state, fx),
      resetYear,
    },
  };
  window.__OCHRE_DEW__ = api;
  return api;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapGardenGame, { once: true });
  } else {
    bootstrapGardenGame();
  }
}

// Pointer (hover, contextual left-click, right-click quick-buy) and full keyboard controls
// (WASD / Arrows plot cursor, Space/Enter act, 1..6 seeds, W/M/H tools, R refill, N/Tab End Day, S Sell).

import { CROP_ORDER } from './crops.js';
import { buySeedPacket, executePlotSmartAction, refillCanAtRainCistern, sellHarvestCrate } from './actions.js';
import { advanceMorningFromAlmanac, beginTwilightEndDay } from './day-cycle.js';
import { hitTestHud } from './hud.js';

export function bindGardenInput(canvas, state, fx, onResetYear) {
  const toVirtualCoords = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 1280,
      y: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 800,
    };
  };

  const moveGridCursor = (dx, dy) => {
    const cur = state.plots[state.selectedPlotIndex] || state.plots[0];
    const nx = (cur.gridX + dx + 4) % 4;
    const ny = (cur.gridY + dy + 4) % 4;
    const target = state.plots.find((p) => p.gridX === nx && p.gridY === ny);
    if (target) state.selectedPlotIndex = target.index;
  };

  canvas.addEventListener('mousemove', (ev) => {
    const pt = toVirtualCoords(ev);
    const hit = hitTestHud(pt.x, pt.y, state);
    if (hit && hit.type === 'plot') {
      state.hoverPlotIndex = hit.index;
      state.hoverHudId = null;
    } else if (hit) {
      state.hoverPlotIndex = -1;
      state.hoverHudId = hit.id;
    } else {
      state.hoverPlotIndex = -1;
      state.hoverHudId = null;
    }
  });

  canvas.addEventListener('mouseleave', () => {
    state.hoverPlotIndex = -1;
    state.hoverHudId = null;
  });

  canvas.addEventListener('mousedown', (ev) => {
    fx.unlockAudio();
    const pt = toVirtualCoords(ev);
    const hit = hitTestHud(pt.x, pt.y, state);
    if (!hit) return;

    // Right-click on seed card buys 1 seed packet immediately
    if (ev.button === 2) {
      if (hit.type === 'seed' && state.phase === 'playing') {
        buySeedPacket(state, hit.id, fx);
        state.activeTool = `seed:${hit.id}`;
      }
      return;
    }

    if (ev.button !== 0) return;

    if (hit.type === 'mute') {
      state.muted = !state.muted;
      fx.setMuted(state.muted);
      return;
    }

    if (state.phase === 'almanac') {
      if (hit.type === 'beginDay') {
        advanceMorningFromAlmanac(state, fx);
        fx.syncSeasonAudio();
      }
      return;
    }

    if (state.phase === 'yearEnd') {
      if (hit.type === 'beginDay' && onResetYear) {
        onResetYear();
      }
      return;
    }

    if (state.phase !== 'playing') return;

    if (hit.type === 'endDay') {
      beginTwilightEndDay(state, fx);
    } else if (hit.type === 'tool') {
      state.activeTool = hit.id;
      state.gardener.holdingCan = hit.id === 'water';
    } else if (hit.type === 'seed') {
      if ((state.seeds[hit.id] || 0) <= 0) {
        buySeedPacket(state, hit.id, fx);
      }
      state.activeTool = `seed:${hit.id}`;
      state.gardener.holdingCan = false;
    } else if (hit.type === 'sell') {
      sellHarvestCrate(state, fx);
    } else if (hit.type === 'cistern') {
      refillCanAtRainCistern(state, fx);
    } else if (hit.type === 'plot') {
      executePlotSmartAction(state, hit.index, fx);
    }
  });

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  window.addEventListener('keydown', (ev) => {
    fx.unlockAudio();
    const key = ev.key.toLowerCase();

    if (state.phase === 'almanac' && (key === 'enter' || key === ' ' || key === 'n')) {
      ev.preventDefault();
      advanceMorningFromAlmanac(state, fx);
      fx.syncSeasonAudio();
      return;
    }
    if (state.phase === 'yearEnd' && (key === 'enter' || key === ' ')) {
      ev.preventDefault();
      if (onResetYear) onResetYear();
      return;
    }
    if (state.phase !== 'playing') return;

    if (key === 'arrowleft' || key === 'a') {
      ev.preventDefault();
      moveGridCursor(-1, 0);
    } else if (key === 'arrowright' || key === 'd') {
      ev.preventDefault();
      moveGridCursor(1, 0);
    } else if (key === 'arrowup') {
      ev.preventDefault();
      moveGridCursor(0, -1);
    } else if (key === 'arrowdown') {
      ev.preventDefault();
      moveGridCursor(0, 1);
    } else if (key === 'w') {
      state.activeTool = 'water';
      state.gardener.holdingCan = true;
    } else if (key === 'm') {
      state.activeTool = 'mulch';
    } else if (key === 'h') {
      state.activeTool = 'harvest';
    } else if (key === 'r') {
      refillCanAtRainCistern(state, fx);
    } else if (key === 's') {
      sellHarvestCrate(state, fx);
    } else if (key === 'n' || key === 'tab') {
      ev.preventDefault();
      beginTwilightEndDay(state, fx);
    } else if (key === ' ' || key === 'enter') {
      ev.preventDefault();
      executePlotSmartAction(state, state.selectedPlotIndex, fx);
    } else if (key >= '1' && key <= '6') {
      const cropId = CROP_ORDER[Number(key) - 1];
      if (cropId) {
        state.activeTool = `seed:${cropId}`;
        state.gardener.holdingCan = false;
      }
    }
  });
}

// Terracotta-botanical 7-color palette, seasonal daylight tints, and offscreen gouache grain textures

export const PALETTE = {
  limestoneCream: '#F2E8D5',
  limestoneWarm: '#E6D6BC',
  limestoneShadow: '#C7B497',
  terracottaCopper: '#C86D44',
  copperHighlight: '#E99B6B',
  copperDeep: '#8E4425',
  wetLoamUmber: '#4A3426',
  wetLoamDeep: '#332117',
  dryOchreClay: '#A68660',
  dryOchreLight: '#C2A37B',
  botanicalViridian: '#3F7A52',
  sproutSage: '#7BAE7F',
  viridianDeep: '#275136',
  saffronAmber: '#E8A838',
  saffronBright: '#F7C96B',
  saffronDeep: '#B37519',
  cisternCerulean: '#4D96B8',
  ceruleanLight: '#8ED0E8',
  ceruleanDeep: '#2E6684',
  coralPepper: '#D94E3B',
  coralHighlight: '#F5856E',
  saffronViolet: '#7E57A0',
  violetLight: '#B48CD4',
  frostIce: '#AEE1DF',
  frostGlow: '#D8F5F3',
  cedarTop: '#B57B4C',
  cedarFront: '#865331',
  cedarSide: '#6B3F23',
  inkOutline: '#3A271C',
  parchment: '#F7EEDF',
  parchmentEdge: '#D8C5A5',
  hudInk: '#2E1E14',
  hudMuted: '#6D5543',
};

export const SEASON_LIGHTING = {
  dewtide: {
    id: 'dewtide',
    washColor: 'rgba(130, 178, 202, 0.12)',
    sunTint: 'rgba(232, 242, 248, 0.14)',
    shadowTint: 'rgba(42, 54, 66, 0.25)',
    terraceBase: '#EAE2D2',
    accent: '#4D96B8',
    bannerBg: '#346E8A',
  },
  highSun: {
    id: 'highSun',
    washColor: 'rgba(244, 188, 78, 0.12)',
    sunTint: 'rgba(255, 232, 168, 0.18)',
    shadowTint: 'rgba(66, 42, 24, 0.28)',
    terraceBase: '#F2E6CE',
    accent: '#E8A838',
    bannerBg: '#B87224',
  },
  amberGust: {
    id: 'amberGust',
    washColor: 'rgba(208, 118, 64, 0.14)',
    sunTint: 'rgba(248, 194, 132, 0.15)',
    shadowTint: 'rgba(72, 38, 24, 0.27)',
    terraceBase: '#EDE0C8',
    accent: '#C86D44',
    bannerBg: '#9E4C2B',
  },
  frostveil: {
    id: 'frostveil',
    washColor: 'rgba(148, 198, 210, 0.18)',
    sunTint: 'rgba(218, 242, 246, 0.16)',
    shadowTint: 'rgba(38, 52, 68, 0.30)',
    terraceBase: '#E3E5DF',
    accent: '#6BA7B8',
    bannerBg: '#466E82',
  },
  dusk: {
    washColor: 'rgba(40, 32, 68, 0.44)',
    horizonGlow: 'rgba(232, 146, 74, 0.28)',
    lanternGlow: 'rgba(255, 204, 102, 0.85)',
  },
};

export function createSurfaceTextures() {
  if (typeof document === 'undefined') return null;

  const makeSeededRng = (seed) => {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  const buildTile = (w, h, painter) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    painter(c.getContext('2d'), w, h);
    return c;
  };

  const limestone = buildTile(160, 160, (ctx, w, h) => {
    const rng = makeSeededRng(104729);
    ctx.fillStyle = PALETTE.limestoneCream;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 620; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 0.7 + rng() * 2.1;
      ctx.fillStyle = rng() > 0.48 ? 'rgba(174, 152, 122, 0.14)' : 'rgba(255, 250, 240, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 24; i++) {
      ctx.strokeStyle = 'rgba(148, 128, 102, 0.11)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      const x = rng() * w;
      const y = rng() * h;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 18, y + (rng() - 0.5) * 10);
      ctx.stroke();
    }
  });

  const drySoil = buildTile(128, 128, (ctx, w, h) => {
    const rng = makeSeededRng(22337);
    ctx.fillStyle = PALETTE.dryOchreClay;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(214, 186, 146, 0.26)' : 'rgba(116, 86, 56, 0.22)';
      ctx.fillRect(x, y, 1.5 + rng() * 2.5, 1.5 + rng() * 2);
    }
  });

  const wetSoil = buildTile(128, 128, (ctx, w, h) => {
    const rng = makeSeededRng(88421);
    ctx.fillStyle = PALETTE.wetLoamUmber;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 440; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.fillStyle = rng() > 0.52 ? 'rgba(114, 82, 58, 0.26)' : 'rgba(34, 21, 14, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + rng() * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const cedar = buildTile(128, 64, (ctx, w, h) => {
    const rng = makeSeededRng(55109);
    ctx.fillStyle = PALETTE.cedarTop;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(92, 52, 26, 0.18)' : 'rgba(232, 184, 134, 0.14)';
      ctx.lineWidth = 1 + rng() * 1.1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.35, y + (rng() - 0.5) * 3, w * 0.7, y + (rng() - 0.5) * 3, w, y);
      ctx.stroke();
    }
  });

  const paperOverlay = buildTile(180, 180, (ctx, w, h) => {
    const rng = makeSeededRng(91207);
    for (let i = 0; i < 900; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 248, 232, 0.045)' : 'rgba(72, 52, 34, 0.045)';
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  });

  return { limestone, drySoil, wetSoil, cedar, paperOverlay };
}

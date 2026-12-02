// Six original coastal heirloom crops: growth schedules, regrow rules, soil needs, and seasonal value

export function advanceCropRegrowStage(crop, spec) {
  if (!crop || !spec || spec.regrowDays <= 0) return false;
  crop.harvestsDone = (crop.harvestsDone || 0) + 1;
  if (crop.harvestsDone >= spec.maxHarvests) {
    return false;
  }
  crop.regrowing = true;
  crop.progress = 0;
  crop.stage = 2;
  crop.ready = false;
  crop.beetle = false;
  return true;
}

export function computeGrowthStage(crop) {
  if (!crop) return 0;
  if (crop.wilted) return Math.max(1, crop.stage || 1);
  const spec = CROP_CATALOG[crop.id];
  if (!spec) return 0;
  const target = crop.regrowing ? spec.regrowDays : spec.daysToGrow;
  if (crop.progress >= target) return 4;
  if (crop.regrowing) {
    return crop.progress > 0 ? 3 : 2;
  }
  if (crop.progress <= 0) return 0;
  const ratio = crop.progress / target;
  if (ratio < 0.35) return 1;
  if (ratio < 0.68) return 2;
  return 3;
}

export function getCropSpec(cropId) {
  return CROP_CATALOG[cropId] || null;
}

export const CROP_ORDER = [
  'dewcress',
  'saffronBulb',
  'sunspireMelon',
  'copperFig',
  'lanternPepper',
  'frostmint',
];

export const CROP_CATALOG = {
  dewcress: {
    id: 'dewcress',
    name: 'Dewcress',
    shortName: 'Cress',
    seedCost: 8,
    basePrice: 18,
    daysToGrow: 2,
    regrowDays: 0,
    maxHarvests: 1,
    minMoisture: 1,
    waterUse: 1,
    humusDeltaOnHarvest: 0,
    rotsWhenSoaked: false,
    wiltsWhenDry: false,
    beetleProne: false,
    frostHardy: false,
    humusMultiYield: false,
    companionShield: false,
    bonusSeason: 'dewtide',
    bonusMultiplier: 1.6,
    accentColor: '#7BAE7F',
    note: 'Fast 2d cash crop; thrives in light Dewtide soil.',
  },
  saffronBulb: {
    id: 'saffronBulb',
    name: 'Saffron Bulb',
    shortName: 'Saffron',
    seedCost: 22,
    basePrice: 26,
    daysToGrow: 4,
    regrowDays: 2,
    maxHarvests: 3,
    minMoisture: 1,
    waterUse: 1,
    humusDeltaOnHarvest: -1,
    rotsWhenSoaked: true,
    wiltsWhenDry: false,
    beetleProne: false,
    frostHardy: false,
    humusMultiYield: false,
    companionShield: false,
    bonusSeason: 'highSun',
    bonusMultiplier: 1.8,
    accentColor: '#7E57A0',
    note: 'Regrows every 2d (3x); rots if moisture reaches 3.',
  },
  sunspireMelon: {
    id: 'sunspireMelon',
    name: 'Sunspire Melon',
    shortName: 'Melon',
    seedCost: 24,
    basePrice: 62,
    daysToGrow: 3,
    regrowDays: 0,
    maxHarvests: 1,
    minMoisture: 1,
    waterUse: 2,
    humusDeltaOnHarvest: -1,
    rotsWhenSoaked: false,
    wiltsWhenDry: true,
    beetleProne: false,
    frostHardy: false,
    humusMultiYield: false,
    companionShield: false,
    bonusSeason: 'highSun',
    bonusMultiplier: 1.9,
    accentColor: '#E8A838',
    note: 'Thirsty (-2 water/d); wilts immediately if left dry.',
  },
  copperFig: {
    id: 'copperFig',
    name: 'Copper Fig',
    shortName: 'Fig',
    seedCost: 32,
    basePrice: 34,
    daysToGrow: 5,
    regrowDays: 0,
    maxHarvests: 1,
    minMoisture: 1,
    waterUse: 1,
    humusDeltaOnHarvest: -1,
    rotsWhenSoaked: false,
    wiltsWhenDry: false,
    beetleProne: false,
    frostHardy: false,
    humusMultiYield: true,
    companionShield: false,
    bonusSeason: 'amberGust',
    bonusMultiplier: 1.8,
    accentColor: '#C86D44',
    note: '5d cross-season bet; yields 3 figs at humus 2+.',
  },
  lanternPepper: {
    id: 'lanternPepper',
    name: 'Lantern Pepper',
    shortName: 'Pepper',
    seedCost: 18,
    basePrice: 24,
    daysToGrow: 3,
    regrowDays: 2,
    maxHarvests: 2,
    minMoisture: 1,
    waterUse: 1,
    humusDeltaOnHarvest: 0,
    rotsWhenSoaked: false,
    wiltsWhenDry: false,
    beetleProne: true,
    frostHardy: false,
    humusMultiYield: false,
    companionShield: false,
    bonusSeason: 'amberGust',
    bonusMultiplier: 1.7,
    accentColor: '#D94E3B',
    note: 'Regrows (2x); shield from beetles with Frostmint.',
  },
  frostmint: {
    id: 'frostmint',
    name: 'Frostmint',
    shortName: 'Mint',
    seedCost: 14,
    basePrice: 32,
    daysToGrow: 3,
    regrowDays: 0,
    maxHarvests: 1,
    minMoisture: 1,
    waterUse: 1,
    humusDeltaOnHarvest: 1,
    rotsWhenSoaked: false,
    wiltsWhenDry: false,
    beetleProne: false,
    frostHardy: true,
    humusMultiYield: false,
    companionShield: true,
    bonusSeason: 'frostveil',
    bonusMultiplier: 2.0,
    accentColor: '#66B8B3',
    note: 'Frost-hardy; +1 humus on harvest & shields neighbors.',
  },
};

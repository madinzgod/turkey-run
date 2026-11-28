// Gobble's Great Escape — tuning constants, stage definitions and palette.
// One job: every number the rest of the game reads lives here, so tuning
// never means hunting through drawing or physics code.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 596;
export const ESCAPE_METERS = 1500;
export const START_LIVES = 3;

export const TURKEY = {
  x: 300,
  w: 86,
  h: 74,
  jumpVelocity: -950,
  gravity: 2400, // airtime 0.79 s, apex 188 px: a fence (54 px wide) needs
  // 0.73 s of horizontal clearance at stage-0 speed, so the old jump
  // (0.68 s) could never clear it, however well timed. The stronger jump
  // opens a real timing window (fence: 51–114 px, oven: 84–119 px).
  dashSpeed: 620,
  dashTime: 0.35,
  dashCooldown: 1.6,
  hideTime: 1.4,
  invulnerableTime: 1.2,
};

export const FARMER = {
  startGap: 210, // pixels behind the turkey when the run begins
  catchGap: 34, // farmer this close to the turkey means caught
  stumbleGain: 50, // pixels the farmer gains when the turkey trips
  cornPushback: 14, // pixels the farmer loses per corn cob eaten
  featherPushback: 46,
  dashPushback: 52,
  // Chase: the farmer hunts toward a stalking distance, not a fixed speed.
  // He closes fast when far behind and eases off when close, so a clean
  // run holds a tense ~100 px gap instead of drifting away to 150+ px.
  targetGap: 100, // stalking distance in the farmyard
  targetTighten: 8, // px tighter per stage (the kitchen is the most dangerous)
  closeRate: 0.55, // per second, fraction of the overshoot closed
  recoverRate: 0.12, // per second, how slowly he falls back after a stumble
  // (A lunge rule was tried here and removed: the recovery pushes the gap
  // back above 55 px in under a second, so a lunge delay could never be
  // reached in real play — dead code. The catch threat is the stumble
  // surge plus the hard catch at catchGap, both measured, not asserted.)
};

// Distance (metres) where each stage begins. Stage 0 farmyard, 1 barn, 2 kitchen.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    skyTop: '#ffd98a',
    skyBottom: '#f2a35e',
    ground: '#9c6b33',
    grass: '#7fa03c',
    speed: 265,
    spawnGap: 300,
    kinds: ['fence', 'hay', 'corn', 'fence', 'corn', 'hay', 'feather'],
  },
  {
    name: 'THE BARN',
    from: 500,
    skyTop: '#e8b06a',
    skyBottom: '#c97e46',
    ground: '#6e4a26',
    grass: '#8a7a3a',
    speed: 315,
    spawnGap: 265,
    kinds: ['crate', 'pitchfork', 'hay', 'corn', 'crate', 'pitchfork', 'corn', 'feather'],
  },
  {
    name: 'THE KITCHEN',
    from: 1000,
    skyTop: '#f0c078',
    skyBottom: '#d98a4a',
    ground: '#7a4a30',
    grass: '#a8542e',
    speed: 365,
    spawnGap: 235,
    kinds: ['oven', 'knife', 'pot', 'corn', 'oven', 'knife', 'pot', 'feather'],
  },
];

export const PALETTE = {
  turkeyBody: '#8a5a2e',
  turkeyDark: '#6b4423',
  turkeyBelly: '#c98d4e',
  tailA: '#b5542a',
  tailB: '#e08a2e',
  tailC: '#7fa03c',
  wattle: '#d33a2c',
  beak: '#f2a516',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2e4d7a',
  farmerSkin: '#f0c08a',
  farmerHat: '#c9a227',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2e1c',
  ovenBody: '#3a3f4a',
  ovenGlow: '#ff7a1a',
  corn: '#ffd23e',
  feather: '#f5f0dc',
  hudPanel: 'rgba(46, 26, 10, 0.72)',
  hudText: '#fff3d6',
  accent: '#ffb52e',
};

// Points for each pickup and milestone.
export const SCORE = {
  corn: 100,
  feather: 250,
  perMeter: 1,
  stageBonus: 500,
  escapeBonus: 2000,
};

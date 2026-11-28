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
  jumpVelocity: -880,
  gravity: 2600,
  dashSpeed: 620,
  dashTime: 0.35,
  dashCooldown: 1.6,
  hideTime: 1.4,
  invulnerableTime: 1.2,
};

export const FARMER = {
  startGap: 210, // pixels behind the turkey when the run begins
  catchGap: 34, // farmer this close to the turkey means caught
  stumbleGain: 96, // pixels the farmer gains when the turkey trips
  cornPushback: 14, // pixels the farmer loses per corn cob eaten
  featherPushback: 46,
  dashPushback: 52,
  baseSpeed: 238,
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

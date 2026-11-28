// Gobble's Great Escape — staged screenshots.
// One job: given ?shot=start|play|caught|escaped, put the game into one
// fixed, good-looking state using the game's own objects, so the screenshots
// are real renders of the game's code with a reproducible seed.

import { GROUND_Y, STAGES } from './config.js';
import { stageIndexFor } from './world.js';

function seedWorld(world, seedValue, meters, stageIdx) {
  world.reset(seedValue);
  // Pre-scroll the world so obstacles and pickups are already on screen.
  world.scroll(700, meters);
  world.state.farmer.gap = stageIdx === 2 ? 78 : 120;
  world.state.farmer.mode = 'chase';
}

function placeCornRow(world, x, y) {
  for (let i = 0; i < 3; i += 1) {
    world.state.entities.push({
      kind: 'corn', x: x + i * 46, y, w: 30, h: 30, passed: false, bob: i,
    });
  }
}

export function applyShot(name, game, world) {
  if (name === 'start') {
    game.screen = 'title';
    game.best = 842;
    return;
  }
  if (name === 'play') {
    // Mid-run in the kitchen: the oven glows, a knife is falling, the
    // farmer is close behind — the cover must show the named hazards.
    game.screen = 'play';
    game.meters = 1180;
    game.score = 9840;
    game.lives = 3;
    game.stageIdx = 2;
    game.stageBanner = 0;
    game.scrollX = 1180 * 22;
    game.runBob = 2.1;
    game.turkey.y = GROUND_Y; // running on the ground, mid-stride
    game.turkey.onGround = true;
    game.turkey.vy = 0;
    game.turkey.speed = STAGES[2].speed;
    seedWorld(world, 77, 1180, 2);
    // V5: drop world-spawned feathers on the counter's right end — one
    // landed on the pie and the two read as one blob.
    world.state.entities = world.state.entities.filter(
      (e) => !(e.kind === 'feather' && e.x > 1000),
    );
    // Farmer close, but not covering the turkey: both must read at a glance.
    // V5: gap 150 → 172, so the turkey's tail fan clears the farmer's
    // pitchfork at the V4 character scales (turkey 1.35×, farmer 1.3×).
    world.state.farmer.gap = 172;
    world.state.entities.push(
      { kind: 'oven', x: 980, y: GROUND_Y - 118, w: 96, h: 118, passed: false },
      { kind: 'pot', x: 1140, y: GROUND_Y - 52, w: 62, h: 52, passed: false },
    );
    // V4: the corn row sits ON the counter top (y 446) instead of
    // floating on the counter face below it.
    placeCornRow(world, 480, GROUND_Y - 150);
    // V4: the feather floats in open wall right of the roast, clear of
    // the roast's drumsticks and left of the utensil rail.
    world.state.entities.push(
      { kind: 'feather', x: 880, y: 380, w: 34, h: 34, passed: false, bob: 1 },
    );
    // A carving knife already falling, right ahead of the turkey, plus a
    // second knife telegraphing its warning shadow further ahead.
    // V4: the falling knife drops lower (y 300), so its tip nears the
    // counter instead of hanging in empty wall.
    world.state.knives.push(
      {
        x: 700, y: 300, vy: 420, state: 'fall', t: 1, warnX: 700, warnW: 46,
      },
      {
        x: 890, y: -90, vy: 0, state: 'warn', t: 0.2, warnX: 890, warnW: 46,
      },
    );
    return;
  }
  if (name === 'caught') {
    game.screen = 'caught';
    game.meters = 1187;
    game.score = 9420;
    game.lives = 0;
    game.stageIdx = 2;
    game.best = 1187;
    return;
  }
  if (name === 'escaped') {
    game.screen = 'escaped';
    game.meters = 1500;
    game.score = 18460;
    game.lives = 2;
    game.stageIdx = 2;
    game.best = 1500;
    return;
  }
  // Unknown shot name: fall back to the title screen.
  game.screen = 'title';
}

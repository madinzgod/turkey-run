// Gobble's Great Escape — the game loop: states, physics, scoring, wiring.
// One job: own the turkey, the clock and the screen flow (title → run →
// caught / escaped → restart) and call the other modules for the rest.

import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_METERS, START_LIVES, TURKEY, STAGES, SCORE } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, stageIndexFor } from './world.js';
import { drawTitle, drawEnd, drawPlay, drawPauseHint } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const input = createInput(canvas);
const audio = createAudio();
const world = createWorld(20261128);

function loadBest() {
  try {
    const v = Number(window.localStorage.getItem('gobbleBest'));
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

function saveBest(meters) {
  try {
    window.localStorage.setItem('gobbleBest', String(Math.floor(meters)));
  } catch {
    // Storage unavailable (private mode, file://) — the run still counts.
  }
}

const game = {
  screen: 'title', // title | play | caught | escaped | paused
  prevScreen: 'play',
  score: 0,
  meters: 0,
  lives: START_LIVES,
  stageIdx: 0,
  stageBanner: 0,
  scrollX: 0,
  runBob: 0,
  best: loadBest(), // persistent best distance, survives reloads
  hidden: false,
  hideT: 0,
  dashing: false,
  dashT: 0,
  dashCooldown: 0,
  turkey: {
    x: TURKEY.x, y: GROUND_Y, w: TURKEY.w, h: TURKEY.h,
    vy: 0, onGround: true, speed: STAGES[0].speed, invulnerable: 0,
  },
  time: 0,
};

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function resetRun() {
  game.score = 0;
  game.meters = 0;
  game.lives = START_LIVES;
  game.stageIdx = 0;
  game.stageBanner = 0;
  game.scrollX = 0;
  game.runBob = 0;
  game.hidden = false;
  game.hideT = 0;
  game.dashing = false;
  game.dashT = 0;
  game.dashCooldown = 0;
  game.turkey.x = TURKEY.x;
  game.turkey.y = GROUND_Y;
  game.turkey.vy = 0;
  game.turkey.onGround = true;
  game.turkey.speed = STAGES[0].speed;
  game.turkey.invulnerable = 0;
  world.reset(20261128 + Math.floor(Math.random() * 100000));
  input.clearPresses();
}

function startRun() {
  resetRun();
  game.screen = 'play';
  audio.stopTitleMusic();
  audio.gobble();
  setStatus('Run! Jump the fences, eat corn, do not let Farmer Bram catch you.');
}

function endRun(escaped) {
  game.screen = escaped ? 'escaped' : 'caught';
  game.best = Math.max(game.best, game.meters);
  saveBest(game.best);
  if (escaped) {
    game.score += SCORE.escapeBonus;
    audio.fanfare();
    setStatus(`Escaped! Score ${game.score}. Press Enter to run again.`);
  } else {
    audio.caught();
    setStatus(`Caught! Score ${game.score}. Press Enter to run again.`);
  }
}

function buttonHit(clicks, x, y, w, h) {
  return clicks.some((c) => c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h);
}

function updateTitle(dt) {
  game.time += dt;
  if (input.consumePress('enter', ' ')) { audio.unlock(); audio.click(); startRun(); return; }
  const clicks = input.takeClicks();
  if (clicks.length > 0) {
    audio.unlock();
    if (buttonHit(clicks, VIEW_W / 2 - 190, 330, 380, 74)) { audio.click(); startRun(); }
  }
  if (input.consumePress('m')) audio.toggleMute();
}

function updateEnd(dt) {
  game.time += dt;
  if (input.consumePress('enter', ' ')) { audio.click(); startRun(); return; }
  if (input.consumePress('t')) {
    game.screen = 'title';
    audio.startTitleMusic();
    return;
  }
  const clicks = input.takeClicks();
  if (buttonHit(clicks, VIEW_W / 2 - 170, 350, 340, 70)) { audio.click(); startRun(); }
  if (input.consumePress('m')) audio.toggleMute();
}

function updatePlay(dt) {
  const t = game.turkey;
  game.time += dt;
  // Pause.
  if (input.consumePress('p')) {
    game.prevScreen = 'play';
    game.screen = 'paused';
    return;
  }
  if (input.consumePress('m')) audio.toggleMute();
  audio.unlock();

  const stage = STAGES[game.stageIdx];
  const baseSpeed = stage.speed;
  // Dash: a burst of speed with a cooldown.
  if (game.dashCooldown > 0) game.dashCooldown -= dt;
  if (game.dashT > 0) {
    game.dashT -= dt;
    game.dashing = true;
    if (game.dashT <= 0) game.dashing = false;
  } else if (input.dashHeld() && game.dashCooldown <= 0 && t.onGround) {
    game.dashT = TURKEY.dashTime;
    game.dashCooldown = TURKEY.dashCooldown;
    game.dashing = true;
    audio.dash();
    world.burst(t.x - 30, t.y - 20, '#ffd23e', 10, 220);
  }
  t.speed = game.dashing ? TURKEY.dashSpeed : baseSpeed;
  const dx = t.speed * dt;
  game.scrollX += dx;
  game.meters += dx * 0.045; // ~22 px per metre at full speed
  game.score += dx * 0.045 * SCORE.perMeter; // float; floored at display
  game.runBob += dt * (game.dashing ? 16 : 11);

  // Stage progression.
  const newStage = stageIndexFor(game.meters);
  if (newStage !== game.stageIdx) {
    game.stageIdx = newStage;
    game.stageBanner = 2.2;
    game.score += SCORE.stageBonus;
    audio.stageUp();
    setStatus(`Stage ${newStage + 1}: ${STAGES[newStage].name}. It gets harder from here.`);
  }
  if (game.stageBanner > 0) game.stageBanner -= dt;

  // Jump: only from the ground, with a little coyote forgiveness.
  if ((input.consumePress(' ', 'arrowup', 'w')) && t.onGround) {
    t.vy = TURKEY.jumpVelocity;
    t.onGround = false;
    audio.jump();
  }
  // Hide in hay: hold Down beside a haystack.
  const hay = world.hayNear(t);
  if (input.hideHeld() && hay && t.onGround && !game.hidden) {
    game.hidden = true;
    game.hideT = TURKEY.hideTime;
    audio.hide();
    setStatus('Hidden in the hay! The farmer is searching…');
  }
  if (game.hidden) {
    game.hideT -= dt;
    if (game.hideT <= 0 || !input.hideHeld()) game.hidden = false;
  }

  // Vertical physics.
  if (!t.onGround) {
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.onGround = true;
    }
  }
  if (t.invulnerable > 0) t.invulnerable -= dt;

  // World: scroll, knives, particles, farmer.
  world.scroll(dx, game.meters);
  world.updateKnives(dt);
  world.updateParticles(dt);
  const farmerResult = world.updateFarmer(dt, { ...t, stage: game.stageIdx }, game.hidden, game.dashing);
  if (farmerResult === 'caught') { endRun(false); return; }
  if (world.state.farmer.mode === 'search' && Math.random() < dt * 0.5) audio.spotted();

  // Pickups.
  for (const p of world.turkeyCollects(t)) {
    const pts = world.scoreFor(p);
    game.score += pts;
    world.farmerPushback(p.kind === 'feather' ? 46 : 14);
    world.burst(p.x + p.w / 2, p.y + p.h / 2, p.kind === 'feather' ? '#fff3d6' : '#ffd23e', 12, 160);
    if (p.kind === 'feather') audio.feather(); else audio.pickup();
  }

  // Hazards: a hit costs a life and lets the farmer surge forward.
  if (t.invulnerable <= 0) {
    const hit = world.turkeyHits(t);
    if (hit) {
      game.lives -= 1;
      t.invulnerable = TURKEY.invulnerableTime;
      world.farmerStumble();
      world.burst(t.x, t.y - 40, '#ff5a3c', 18, 260);
      audio.thud();
      if (game.lives <= 0) { endRun(false); return; }
      setStatus(`Ouch! ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left. The farmer is closing in!`);
    }
  }

  // Escape!
  if (game.meters >= ESCAPE_METERS) { endRun(true); }
}

function updatePaused() {
  if (input.consumePress('p', 'enter', ' ')) game.screen = game.prevScreen;
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  if (game.screen === 'title') updateTitle(dt);
  else if (game.screen === 'play') updatePlay(dt);
  else if (game.screen === 'paused') updatePaused();
  else updateEnd(dt);

  if (game.screen === 'title') drawTitle(ctx, game, game.time);
  else if (game.screen === 'caught') drawEnd(ctx, game, game.time, false);
  else if (game.screen === 'escaped') drawEnd(ctx, game, game.time, true);
  else if (game.screen === 'paused') { drawPlay(ctx, game, world, game.time); drawPauseHint(ctx); }
  else drawPlay(ctx, game, world, game.time);

  requestAnimationFrame(frame);
}

// Staged screenshots (?shot=start|play|caught|escaped) render one fixed
// scene through the game's own code, then raise __shotReady.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(shot, game, world, canvas, ctx);
  // One frame so the canvas holds the staged scene, then signal readiness.
  if (game.screen === 'title') drawTitle(ctx, game, 1.2);
  else if (game.screen === 'caught') drawEnd(ctx, game, 1.2, false);
  else if (game.screen === 'escaped') drawEnd(ctx, game, 1.2, true);
  else drawPlay(ctx, game, world, 1.2);
  window.__shotReady = true;
} else {
  audio.startTitleMusic();
  setStatus("Gobble's Great Escape. Press Enter or click Start.");
  requestAnimationFrame(frame);
}

// Test + screenshot handle: the verifier plays through this, never the DOM.
window.__turkeyrun = { game, world, input, audio, startRun, resetRun, endRun };

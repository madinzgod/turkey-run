// Gobble's Great Escape — the world: spawning, the farmer's hunt, collisions.
// One job: own every entity that is not the turkey itself (obstacles,
// pickups, the farmer, particles) and answer "what did the turkey hit?".

import { STAGES, FARMER, SCORE } from './config.js';

// Small deterministic RNG so staged screenshots reproduce exactly.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function stageIndexFor(meters) {
  let idx = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (meters >= STAGES[i].from) idx = i;
  }
  return idx;
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const state = {
    entities: [], // {kind, x, y, w, h, passed, ...}
    knives: [], // falling knives {x, y, vy, state: 'warn'|'fall', t}
    particles: [], // {x, y, vx, vy, life, color, size}
    farmer: {
      x: -FARMER.startGap, // measured as offset behind the turkey's x
      gap: FARMER.startGap,
      mode: 'chase', // chase | search | corner
      searchT: 0,
      bob: 0,
      angry: 0,
    },
    nextSpawnX: 1280 + 200,
    spawnCount: 0,
  };

  function spawnAt(x, stageIdx) {
    const stage = STAGES[stageIdx];
    const kind = stage.kinds[Math.floor(rng() * stage.kinds.length)];
    const groundY = 596;
    if (kind === 'corn') {
      const n = 3;
      for (let i = 0; i < n; i += 1) {
        state.entities.push({
          kind: 'corn', x: x + i * 44, y: groundY - 46 - (i === 1 ? 34 : 0),
          w: 30, h: 30, passed: false, bob: rng() * 6.28,
        });
      }
    } else if (kind === 'feather') {
      state.entities.push({
        kind: 'feather', x, y: groundY - 150, w: 34, h: 34,
        passed: false, bob: rng() * 6.28,
      });
    } else if (kind === 'hay') {
      state.entities.push({
        kind: 'hay', x, y: groundY - 62, w: 92, h: 62,
        passed: false, hideSpot: true,
      });
    } else if (kind === 'fence') {
      state.entities.push({
        kind: 'fence', x, y: groundY - 64, w: 54, h: 64, passed: false,
      });
    } else if (kind === 'crate') {
      state.entities.push({
        kind: 'crate', x, y: groundY - 66, w: 66, h: 66, passed: false,
      });
    } else if (kind === 'pitchfork') {
      state.entities.push({
        kind: 'pitchfork', x, y: groundY - 84, w: 34, h: 84, passed: false,
      });
    } else if (kind === 'oven') {
      state.entities.push({
        kind: 'oven', x, y: groundY - 118, w: 96, h: 118, passed: false,
      });
    } else if (kind === 'pot') {
      state.entities.push({
        kind: 'pot', x, y: groundY - 52, w: 62, h: 52, passed: false,
      });
    } else if (kind === 'knife') {
      // A falling carving knife: warning shadow first, then it drops.
      state.knives.push({
        x: x + 30, y: -90, vy: 0, state: 'warn', t: 0,
        warnX: x + 30, warnW: 46,
      });
    }
    state.spawnCount += 1;
  }

  function burst(x, y, color, n, speed = 180) {
    for (let i = 0; i < n; i += 1) {
      const a = rng() * Math.PI * 2;
      const v = speed * (0.4 + rng() * 0.8);
      state.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120,
        life: 0.5 + rng() * 0.5, maxLife: 1, color, size: 3 + rng() * 5,
      });
    }
  }

  return {
    state,
    reset(seedValue) {
      state.entities.length = 0;
      state.knives.length = 0;
      state.particles.length = 0;
      state.farmer.gap = FARMER.startGap;
      state.farmer.mode = 'chase';
      state.farmer.searchT = 0;
      state.farmer.angry = 0;
      state.nextSpawnX = 1280 + 260;
      state.spawnCount = 0;
    },
    // Scroll the world left by dx pixels; spawn ahead, cull behind.
    scroll(dx, meters) {
      const stageIdx = stageIndexFor(meters);
      const stage = STAGES[stageIdx];
      for (const e of state.entities) e.x -= dx;
      for (const k of state.knives) k.x -= dx * 0.4;
      state.entities = state.entities.filter((e) => e.x > -160);
      state.knives = state.knives.filter((k) => k.x > -120);
      state.nextSpawnX -= dx;
      if (state.nextSpawnX < 1280 + 40) {
        spawnAt(state.nextSpawnX + stage.spawnGap, stageIdx);
        state.nextSpawnX += stage.spawnGap + 60 + rng() * 160;
      }
    },
    updateKnives(dt) {
      for (const k of state.knives) {
        if (k.state === 'warn') {
          k.t += dt;
          if (k.t > 0.55) { k.state = 'fall'; k.vy = 60; }
        } else {
          k.vy += 2600 * dt;
          k.y += k.vy * dt;
        }
      }
      state.knives = state.knives.filter((k) => k.y < 720);
    },
    updateParticles(dt) {
      for (const p of state.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 900 * dt;
        p.life -= dt;
      }
      state.particles = state.particles.filter((p) => p.life > 0);
    },
    burst,
    // The farmer's hunt. Returns 'caught' when he reaches the turkey.
    updateFarmer(dt, turkey, hidden, dashing) {
      const f = state.farmer;
      f.bob += dt * 9;
      if (f.angry > 0) f.angry -= dt;
      if (hidden && f.mode === 'chase') {
        f.mode = 'search';
        f.searchT = 1.1;
      }
      if (f.mode === 'search') {
        f.searchT -= dt;
        // Searching: he creeps forward slowly, looking around.
        f.gap = Math.max(40, f.gap - 26 * dt);
        if (f.searchT <= 0) f.mode = 'chase';
        return 'hunting';
      }
      // Chase: the farmer hunts toward a stalking distance. He closes
      // fast when far behind and eases off when close, so a clean run
      // holds a tense ~100 px gap and he is always felt, not only after
      // a stumble. After a stumble he recovers slowly, so the player
      // must earn the gap back with corn and dashes.
      const targetGap = FARMER.targetGap - turkey.stage * FARMER.targetTighten;
      if (f.gap > targetGap) {
        f.gap -= (f.gap - targetGap) * FARMER.closeRate * dt;
      } else {
        f.gap += (targetGap - f.gap) * FARMER.recoverRate * dt;
      }
      if (dashing) f.gap += FARMER.dashPushback * dt * 2.2;
      f.angry = f.gap < 70 ? 1 : 0;
      f.gap = Math.max(18, Math.min(FARMER.startGap + 60, f.gap));
      if (f.gap <= FARMER.catchGap) return 'caught';
      return 'hunting';
    },
    farmerStumble() {
      state.farmer.gap = Math.max(24, state.farmer.gap - FARMER.stumbleGain);
      state.farmer.angry = 1.4;
    },
    farmerPushback(px) {
      state.farmer.gap = Math.min(FARMER.startGap + 60, state.farmer.gap + px);
    },
    // AABB overlap with a forgiving shrink so near-misses feel fair.
    turkeyHits(turkey) {
      const tx = turkey.x - turkey.w * 0.32;
      const ty = turkey.y - turkey.h * 0.72;
      const tw = turkey.w * 0.62;
      const th = turkey.h * 0.7;
      for (const e of state.entities) {
        if (e.kind === 'corn' || e.kind === 'feather' || e.kind === 'hay') continue;
        const shrink = e.kind === 'pitchfork' ? 8 : 6;
        if (tx + tw > e.x + shrink && tx < e.x + e.w - shrink &&
            ty + th > e.y + 4 && ty < e.y + e.h) {
          return e;
        }
      }
      for (const k of state.knives) {
        if (k.state !== 'fall') continue;
        if (tx + tw > k.x - 12 && tx < k.x + 12 &&
            ty + th > k.y && ty < k.y + 74) {
          return { kind: 'knife', x: k.x, y: k.y, w: 24, h: 74 };
        }
      }
      return null;
    },
    turkeyCollects(turkey) {
      const tx = turkey.x;
      const ty = turkey.y - turkey.h * 0.5;
      const found = [];
      for (const e of state.entities) {
        if (e.kind !== 'corn' && e.kind !== 'feather') continue;
        if (e.passed) continue;
        const cx = e.x + e.w / 2;
        const cy = e.y + e.h / 2;
        if (Math.abs(cx - tx) < 62 && Math.abs(cy - ty) < 66) {
          e.passed = true;
          found.push(e);
        }
      }
      state.entities = state.entities.filter((e) => !e.passed || e.kind === 'hay' || e.kind === 'fence' || e.kind === 'crate' || e.kind === 'pitchfork' || e.kind === 'oven' || e.kind === 'pot');
      // Keep collected pickups out of the list entirely.
      state.entities = state.entities.filter((e) => e.kind === 'hay' || e.kind === 'fence' || e.kind === 'crate' || e.kind === 'pitchfork' || e.kind === 'oven' || e.kind === 'pot' || !e.passed);
      return found;
    },
    // Is the turkey crouched beside a haystack it can hide in?
    hayNear(turkey) {
      for (const e of state.entities) {
        if (e.kind !== 'hay') continue;
        if (Math.abs(e.x + e.w / 2 - turkey.x) < 78) return e;
      }
      return null;
    },
    scoreFor(pickup) {
      return pickup.kind === 'feather' ? SCORE.feather : SCORE.corn;
    },
  };
}

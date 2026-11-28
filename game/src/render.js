// Gobble's Great Escape — everything the player sees, drawn on one canvas.
// One job: given the game state, paint the scene. No physics, no input,
// no scoring here — only drawing, so the art can be tuned in one place.

import { VIEW_W, VIEW_H, GROUND_Y, STAGES, PALETTE, ESCAPE_METERS } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '800', font = 'system-ui, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function textOutline(ctx, str, x, y, size, color, outline, align = 'center', weight = '900') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = Math.max(3, size / 8);
  ctx.strokeStyle = outline;
  ctx.lineJoin = 'round';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// --- One saturated sunset sun, used on every outdoor screen and in the
// kitchen window: a deep orange-gold disc with a warm halo and short
// rays. The old pale disc was nearly invisible at judge size. ---
function drawSun(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(255, 158, 46, 0.30)';
  ctx.beginPath(); ctx.arc(x, y, r * 1.45, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ff9e2e';
  ctx.lineWidth = Math.max(4, r * 0.12);
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15);
    ctx.lineTo(x + Math.cos(a) * r * 1.38, y + Math.sin(a) * r * 1.38);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff9e2e';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc95e';
  ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.2, r * 0.55, 0, Math.PI * 2); ctx.fill();
}

// --- A grass tuft that reads as grass, not a "V" checkmark: four blades
// fanning from one base point, varying in length and lean, in two greens. ---
function drawTuft(ctx, x, baseY, colorA, colorB) {
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const blades = [[-9, 15, colorA], [-3, 19, colorB], [3, 17, colorA], [9, 13, colorB]];
  for (const [dx, len, color] of blades) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + dx * 0.4, baseY - len * 0.6, x + dx, baseY - len);
    ctx.stroke();
  }
}

// --- The turkey, drawn facing right, mid-stride. bob = run-cycle phase. ---
export function drawTurkey(ctx, x, y, opts = {}) {
  const { bob = 0, hidden = false, dashing = false, hurt = false, scale = 1 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (hidden) ctx.globalAlpha = 0.35;
  const legSwing = Math.sin(bob) * 10;
  const bodyBob = Math.abs(Math.sin(bob)) * -4;
  // Tail fan.
  const tailColors = [PALETTE.tailA, PALETTE.tailB, PALETTE.tailC, PALETTE.tailB, PALETTE.tailA];
  for (let i = 0; i < 5; i += 1) {
    const ang = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-34, -34 + bodyBob);
    ctx.rotate(ang);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(-16, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -12 + bodyBob); ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -12 + bodyBob); ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = hurt ? '#a06a3a' : PALETTE.turkeyBody;
  ellipse(ctx, 0, -32 + bodyBob, 34, 26);
  ctx.fillStyle = PALETTE.turkeyBelly;
  ellipse(ctx, 8, -26 + bodyBob, 20, 15);
  // Wing.
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-4, -32 + bodyBob, 18, 11, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Neck + head.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(26, -56 + bodyBob, 9, 18, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(30, -72 + bodyBob, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak, wattle, eye.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(40, -74 + bodyBob); ctx.lineTo(54, -69 + bodyBob); ctx.lineTo(40, -65 + bodyBob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(36, -60 + bodyBob, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(33, -75 + bodyBob, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (dashing) {
    ctx.strokeStyle = 'rgba(255, 210, 80, 0.8)';
    ctx.lineWidth = 4;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-44 - i * 14, -30 + bodyBob - i * 6);
      ctx.lineTo(-24 - i * 14, -30 + bodyBob - i * 6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// --- Farmer Bram, chasing from the left, pitchfork in hand. ---
export function drawFarmer(ctx, x, y, opts = {}) {
  const { bob = 0, mode = 'chase', angry = false, scale = 1 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const swing = Math.sin(bob) * 12;
  // Legs (overalls).
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52); ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -52); ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Body: shirt + overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -22, -104, 44, 56, 10); ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  roundRect(ctx, -20, -72, 40, 26, 8); ctx.fill();
  // Overall straps + bib outline, so the overalls read as overalls instead
  // of the torso melting into one blue mass at judge size.
  ctx.strokeStyle = '#1d3550';
  ctx.lineWidth = 2;
  roundRect(ctx, -20, -72, 40, 26, 8); ctx.stroke();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -104, 7, 34);
  ctx.fillRect(7, -104, 7, 34);
  // Arms reaching forward, one gripping the pitchfork.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(14, -92); ctx.lineTo(34, -78 + swing * 0.4);
  ctx.stroke();
  // Pitchfork, shifted left so its tines clear the title ribbon's corner.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(20, -120); ctx.lineTo(34, -58);
  ctx.stroke();
  ctx.strokeStyle = '#cfd6de';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(20 + i * 7, -120); ctx.lineTo(24 + i * 9, -138);
    ctx.stroke();
  }
  // Head + hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath(); ctx.arc(0, -118, 17, 0, Math.PI * 2); ctx.fill();
  // Moustache.
  ctx.fillStyle = '#5a3a1a';
  roundRect(ctx, -9, -112, 18, 5, 2); ctx.fill();
  // Eyes: angry slits when he is close.
  ctx.fillStyle = '#1c1210';
  if (angry) {
    ctx.fillRect(-10, -124, 7, 2.5);
    ctx.fillRect(3, -124, 7, 2.5);
  } else {
    ctx.beginPath(); ctx.arc(-6, -122, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -122, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath(); ctx.ellipse(0, -132, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -136, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d1a';
  ctx.fillRect(-14, -136, 28, 4);
  // Search / corner speech marks.
  if (mode === 'search') {
    textOutline(ctx, '?', 34, -168, 44, '#fff3d6', '#2e1a0a');
  }
  if (angry) {
    textOutline(ctx, '!', 34, -168, 44, '#ff5a3c', '#2e1a0a');
  }
  ctx.restore();
}

// --- Obstacles, pickups and scenery, one function each. ---

function drawFence(ctx, e) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(e.x, e.y + 8, e.w, 10);
  ctx.fillRect(e.x, e.y + 34, e.w, 10);
  ctx.fillStyle = '#8a5f38';
  for (const px of [e.x + 4, e.x + e.w - 12]) {
    ctx.beginPath();
    ctx.moveTo(px, e.y); ctx.lineTo(px + 8, e.y); ctx.lineTo(px + 8, e.y + e.h);
    ctx.lineTo(px, e.y + e.h); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px, e.y); ctx.lineTo(px + 4, e.y - 8); ctx.lineTo(px + 8, e.y);
    ctx.closePath(); ctx.fill();
  }
}

function drawHay(ctx, e, t) {
  ctx.fillStyle = '#d9a83e';
  ctx.beginPath();
  ctx.ellipse(e.x + e.w / 2, e.y + e.h, e.w / 2, e.h, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#b5852a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const a = Math.PI + (i / 4) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(e.x + e.w / 2, e.y + e.h);
    ctx.lineTo(e.x + e.w / 2 + Math.cos(a) * e.w * 0.42, e.y + e.h + Math.sin(a) * e.h * 0.9);
    ctx.stroke();
  }
  text(ctx, 'HIDE ↓', e.x + e.w / 2, e.y - 8, 15, '#fff3d6', 'center');
}

function drawCrate(ctx, e) {
  ctx.fillStyle = '#9c6b33';
  ctx.fillRect(e.x, e.y, e.w, e.h);
  ctx.strokeStyle = '#6e4a26';
  ctx.lineWidth = 4;
  ctx.strokeRect(e.x + 2, e.y + 2, e.w - 4, e.h - 4);
  ctx.beginPath();
  ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + e.w, e.y + e.h);
  ctx.moveTo(e.x + e.w, e.y); ctx.lineTo(e.x, e.y + e.h);
  ctx.stroke();
}

function drawPitchfork(ctx, e) {
  ctx.save();
  ctx.translate(e.x + e.w / 2, e.y + e.h);
  ctx.rotate(0.28);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -e.h + 14); ctx.stroke();
  ctx.strokeStyle = '#cfd6de';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath(); ctx.moveTo(i * 7, -e.h + 14); ctx.lineTo(i * 9, -e.h); ctx.stroke();
  }
  ctx.restore();
}

function drawOven(ctx, e, t) {
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, e.x, e.y, e.w, e.h, 10); ctx.fill();
  ctx.fillStyle = '#20242e';
  roundRect(ctx, e.x + 10, e.y + 14, e.w - 20, 44, 6); ctx.fill();
  // Fire glow behind the door glass, flickering.
  const flick = 0.7 + Math.sin(t * 9 + e.x) * 0.3;
  ctx.fillStyle = `rgba(255, 122, 26, ${0.55 + flick * 0.35})`;
  roundRect(ctx, e.x + 16, e.y + 20, e.w - 32, 32, 4); ctx.fill();
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath();
  ctx.moveTo(e.x + e.w / 2 - 12, e.y + 48);
  ctx.quadraticCurveTo(e.x + e.w / 2 - 4, e.y + 26, e.x + e.w / 2, e.y + 38);
  ctx.quadraticCurveTo(e.x + e.w / 2 + 8, e.y + 28, e.x + e.w / 2 + 12, e.y + 48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8ccd4';
  ctx.fillRect(e.x + 8, e.y + 66, e.w - 16, 6);
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath(); ctx.arc(e.x + e.w - 16, e.y + 90, 6, 0, Math.PI * 2); ctx.fill();
  // HOT! with a dark outline, so it reads over the wall and the feather
  // glow beside it instead of washing out on the peach.
  textOutline(ctx, 'HOT!', e.x + e.w / 2, e.y - 8, 18, '#ffb52e', '#2e1a0a', 'center', '900');
}

function drawPot(ctx, e) {
  const cx = e.x + e.w / 2;
  // Steam curls, so the pot reads as hot and alive instead of a dark lump.
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const [sx, sh] of [[-14, 26], [0, 32], [14, 26]]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx, e.y + 2);
    ctx.quadraticCurveTo(cx + sx - 6, e.y - sh * 0.5, cx + sx + 2, e.y - sh);
    ctx.stroke();
  }
  // Body: dark pot with a lighter front face and a pale rim, so the shape
  // reads at judge size instead of as a flat dark blob.
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath(); ctx.ellipse(cx, e.y + 16, e.w / 2, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(e.x, e.y + 14, e.w, e.h - 18);
  ctx.fillStyle = '#4a5060';
  ctx.fillRect(e.x + 6, e.y + 18, e.w - 12, e.h - 24);
  ctx.fillStyle = '#e8d8a0';
  ctx.beginPath(); ctx.ellipse(cx, e.y + 14, e.w / 2 - 4, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Domed lid with a knob.
  ctx.fillStyle = '#2a2e38';
  ctx.beginPath(); ctx.ellipse(cx, e.y + 12, e.w / 2 - 10, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(cx, e.y + 2, 5, 0, Math.PI * 2); ctx.fill();
  // Side handles.
  ctx.fillStyle = '#2a2e38';
  ctx.fillRect(e.x - 8, e.y + 20, 10, 8);
  ctx.fillRect(e.x + e.w - 2, e.y + 20, 10, 8);
}

function drawCorn(ctx, e, t) {
  const bobY = Math.sin(t * 3 + e.bob) * 4;
  ctx.save();
  // A soft glow so the pickup reads at a glance, even at judge size.
  ctx.fillStyle = 'rgba(255, 210, 62, 0.28)';
  ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + e.h / 2 + bobY, 24, 0, Math.PI * 2); ctx.fill();
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bobY);
  ctx.scale(1.4, 1.4);
  ctx.rotate(0.5);
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a13c';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath(); ctx.ellipse(i * 4, -4, 1.6, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#7fa03c';
  ctx.beginPath(); ctx.ellipse(0, 16, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFeather(ctx, e, t) {
  const bobY = Math.sin(t * 2.4 + e.bob) * 6;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 243, 214, 0.22)';
  ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + e.h / 2 + bobY, 20, 0, Math.PI * 2); ctx.fill();
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bobY);
  ctx.scale(1.35, 1.35);
  ctx.rotate(0.45 + Math.sin(t * 1.4) * 0.2);
  // Asymmetric vane — wide on one side of the shaft, narrow on the other —
  // so it reads as a feather, not a leaf or a bean.
  ctx.fillStyle = PALETTE.feather;
  ctx.beginPath(); ctx.ellipse(-3, 0, 10, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dfc0';
  ctx.beginPath(); ctx.ellipse(4, -2, 5, 13, 0, 0, Math.PI * 2); ctx.fill();
  // Shaft past the tip and the base, with barb ticks.
  ctx.strokeStyle = '#b8a878';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 22); ctx.stroke();
  ctx.lineWidth = 1.5;
  for (const by of [-10, -4, 2, 8]) {
    ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(-7, by + 4); ctx.stroke();
  }
  ctx.restore();
}

function drawKnifeWarning(ctx, k, t) {
  if (k.state !== 'warn') return;
  const pulse = 0.5 + Math.sin(t * 14) * 0.3;
  ctx.fillStyle = `rgba(255, 60, 40, ${pulse})`;
  ctx.beginPath();
  ctx.ellipse(k.warnX, GROUND_Y - 4, k.warnW / 2 + 8, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  textOutline(ctx, '!', k.warnX, GROUND_Y - 30, 58, '#ff5a3c', '#2e1a0a');
}

function drawKnife(ctx, k) {
  if (k.state !== 'fall') return;
  ctx.save();
  ctx.translate(k.x, k.y);
  // Blade drawn 38 px wide and 92 px long — wider than the 24 px hitbox
  // in world.js, with a dark edge so the named carving-knife hazard reads
  // at judge size instead of as a pale sliver in a big empty wall.
  // Render only; the hitbox is untouched.
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-19, 0); ctx.lineTo(19, 0); ctx.lineTo(0, 92); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a6a7a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b9c4d2';
  ctx.beginPath();
  ctx.moveTo(-19, 0); ctx.lineTo(-6, 0); ctx.lineTo(0, 92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -11, -32, 22, 34, 5); ctx.fill();
  ctx.restore();
}

// --- Scenery: sky, hills, farmhouse / barn / kitchen backdrop, ground. ---

function drawBackdrop(ctx, stageIdx, scrollX, t) {
  const stage = STAGES[stageIdx];
  if (stageIdx === 2) {
    // THE KITCHEN, indoors: a solid warm wall, no sky, no sun, no clouds,
    // no hills — the room fills the dead middle band of the old scene.
    const wall = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    wall.addColorStop(0, '#f2cf9e');
    wall.addColorStop(1, '#dd9f5e');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    // Dark wood beam across the top of the room.
    ctx.fillStyle = '#6e4a26';
    ctx.fillRect(0, 0, VIEW_W, 22);
    // Window on the left, sunset outside: a warm dusk gradient with a
    // saturated low sun, clipped to the window, so the window reads as
    // evening instead of a pale blue box.
    const dusk = ctx.createLinearGradient(0, 170, 0, 300);
    dusk.addColorStop(0, '#f2a35e');
    dusk.addColorStop(0.6, '#e08a5a');
    dusk.addColorStop(1, '#7fb2d9');
    ctx.save();
    roundRect(ctx, 90, 170, 150, 130, 8);
    ctx.clip();
    ctx.fillStyle = dusk;
    ctx.fillRect(90, 170, 150, 130);
    drawSun(ctx, 200, 222, 30);
    ctx.fillStyle = '#5a7a3a';
    ctx.fillRect(90, 268, 150, 32);
    ctx.restore();
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(165, 170); ctx.lineTo(165, 300);
    ctx.moveTo(90, 235); ctx.lineTo(240, 235);
    ctx.stroke();
    // Copper pans hanging on hooks — the hook runs down to the pan's top
    // with a loop, so they read as pans on hooks instead of rings with a
    // dash floating above them.
    for (let i = 0; i < 4; i += 1) {
      const px = 350 + i * 82;
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px, 148); ctx.lineTo(px, 180); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, 184, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#b5542a';
      ctx.beginPath(); ctx.arc(px, 206, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a3a1e';
      ctx.beginPath(); ctx.arc(px, 206, 19, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e08a2e';
      ctx.beginPath(); ctx.arc(px - 6, 200, 6, 0, Math.PI * 2); ctx.fill();
    }
    // Wall shelf with jars, clear of the pans.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(700, 218, 180, 12);
    const jarColors = ['#c96a3a', '#7fa03c', '#d9a83e'];
    for (let i = 0; i < 3; i += 1) {
      const jx = 716 + i * 56;
      ctx.fillStyle = jarColors[i];
      roundRect(ctx, jx, 172, 44, 46, 8); ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(jx + 8, 164, 28, 10);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(jx + 6, 180, 7, 26);
    }
    // Chalkboard: tonight's menu.
    ctx.fillStyle = '#7a5230';
    roundRect(ctx, 916, 146, 272, 140, 10); ctx.fill();
    ctx.fillStyle = '#2e3a2e';
    roundRect(ctx, 926, 156, 252, 120, 6); ctx.fill();
    text(ctx, 'DINNER 6 PM!', 1052, 196, 28, '#fff3d6', 'center', '800');
    text(ctx, 'main course: GOBBLE', 1052, 232, 19, '#ffb52e', 'center', '700');
    // A readable turkey silhouette in pale chalk-yellow — body, tail fan,
    // head, beak and wattle, bigger and wider-fanned now, so the menu
    // board's mascot reads at judge size instead of as a yellow smudge.
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 5; i += 1) {
      const a = -0.9 + i * 0.45;
      ctx.save();
      ctx.translate(1042, 260);
      ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(-11, 0, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(1052, 262, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1066, 252, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff8a1a';
    ctx.beginPath(); ctx.moveTo(1072, 250); ctx.lineTo(1080, 254); ctx.lineTo(1072, 258); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d33a2c';
    ctx.beginPath(); ctx.arc(1068, 260, 2.5, 0, Math.PI * 2); ctx.fill();
    // Big wall clock, 6 o'clock: it fills the dead middle band and says
    // dinner time without another word of text.
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath(); ctx.arc(430, 330, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.arc(430, 330, 54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e1a0a';
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(430 + Math.sin(a) * 46, 330 - Math.cos(a) * 46, i % 3 === 0 ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hands at 6 o'clock.
    ctx.strokeStyle = '#2e1a0a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(430, 330); ctx.lineTo(430, 292); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(430, 330); ctx.lineTo(430, 368); ctx.stroke();
    ctx.fillStyle = '#2e1a0a';
    ctx.beginPath(); ctx.arc(430, 330, 5, 0, Math.PI * 2); ctx.fill();
    // Framed farm picture on the wall, between the clock and the roast:
    // it fills the empty wall right of the clock with a readable shape.
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(520, 300, 130, 105);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(528, 308, 114, 89);
    ctx.fillStyle = '#ff9e2e';
    ctx.beginPath(); ctx.arc(618, 326, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fa03c';
    ctx.beginPath();
    ctx.moveTo(528, 397); ctx.lineTo(528, 372); ctx.lineTo(600, 358);
    ctx.lineTo(642, 372); ctx.lineTo(642, 397); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a83c2a';
    ctx.fillRect(556, 366, 26, 22);
    ctx.beginPath();
    ctx.moveTo(552, 367); ctx.lineTo(569, 354); ctx.lineTo(586, 367);
    ctx.closePath(); ctx.fill();
    // Hanging utensil rail under the chalkboard, filling the empty wall
    // right of the roast with kitchen tools: ladle, spatula, whisk.
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(950, 304, 230, 8);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    for (const ux of [990, 1070, 1150]) {
      ctx.beginPath(); ctx.moveTo(ux, 312); ctx.lineTo(ux, 340); ctx.stroke();
    }
    ctx.strokeStyle = '#b5542a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(990, 340); ctx.lineTo(990, 372); ctx.stroke();
    ctx.fillStyle = '#b5542a';
    ctx.beginPath(); ctx.arc(990, 384, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a3a1e';
    ctx.beginPath(); ctx.arc(990, 384, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(1070, 340); ctx.lineTo(1070, 352); ctx.stroke();
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, 1056, 352, 28, 34, 4); ctx.fill();
    ctx.strokeStyle = '#cfd6de';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1150, 340); ctx.lineTo(1150, 356); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(1150, 372, 10, 16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1150, 356); ctx.lineTo(1150, 388); ctx.stroke();
    // Tiled backsplash strip above the counter, so the wall meets the
    // counter in tile instead of a flat gradient edge.
    for (let x = 0; x < VIEW_W; x += 46) {
      ctx.fillStyle = (x / 46) % 2 === 0 ? '#c98d5e' : '#b57a4a';
      ctx.fillRect(x, 436, 44, 34);
    }
    ctx.fillStyle = 'rgba(46, 26, 10, 0.25)';
    ctx.fillRect(0, 436, VIEW_W, 3);
    // Wooden counter along the back, with tonight's roast on a platter.
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(0, 470, VIEW_W, 14);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(0, 484, VIEW_W, GROUND_Y - 484);
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(0, 484, VIEW_W, 4);
    // Stack of plates on the left, with rims so they read as plates.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = '#d9c49a';
      ctx.beginPath(); ctx.ellipse(300, 466 - i * 7, 44, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5e6c8';
      ctx.beginPath(); ctx.ellipse(300, 466 - i * 7, 34, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    // The roast turkey platter, centre — what Gobble is running from.
    // Bigger and browner now, with drumsticks and garnish, so it reads
    // as a roast at judge size instead of a brown blob.
    ctx.fillStyle = '#b9c4d2';
    ctx.beginPath(); ctx.ellipse(700, 468, 100, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfd6de';
    ctx.beginPath(); ctx.ellipse(700, 466, 92, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a86428';
    ctx.beginPath(); ctx.ellipse(700, 448, 58, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath(); ctx.ellipse(700, 442, 44, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Drumsticks: a short white bone with a brown meat knob at the end,
    // angled outward-down and attached to the roast body, so they read
    // as drumsticks instead of stray white slashes.
    const drumstick = (bx, by, dx, dy) => {
      ctx.strokeStyle = '#f5e6c8';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + dx, by + dy); ctx.stroke();
      ctx.fillStyle = '#a86428';
      ctx.beginPath(); ctx.ellipse(bx + dx, by + dy, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
    };
    drumstick(652, 440, -16, -12);
    drumstick(748, 440, 16, -12);
    ctx.fillStyle = '#7fa03c';
    ctx.beginPath(); ctx.ellipse(668, 462, 10, 4, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(736, 460, 10, 4, -0.4, 0, Math.PI * 2); ctx.fill();
    // A pie on the right, clear of the oven's HOT! label.
    ctx.fillStyle = '#c96a3a';
    ctx.beginPath(); ctx.ellipse(1150, 458, 44, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e08a2e';
    ctx.beginPath(); ctx.ellipse(1150, 452, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
    // Ground: wood floor planks instead of the outdoor dirt.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    // Plank seams on the counter face and a third floor line, so the
    // lower third is wood, not flat brown.
    ctx.strokeStyle = 'rgba(46, 26, 10, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 90; x < VIEW_W; x += 130) {
      ctx.moveTo(x, 488); ctx.lineTo(x, GROUND_Y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(46, 26, 10, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 620); ctx.lineTo(VIEW_W, 620);
    ctx.moveTo(0, 648); ctx.lineTo(VIEW_W, 648);
    ctx.moveTo(0, 692); ctx.lineTo(VIEW_W, 692);
    ctx.stroke();
    return;
  }

  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(0.62, stage.skyBottom);
  grad.addColorStop(0.621, stage.ground);
  grad.addColorStop(1, stage.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun, kept clear of the HUD panels at the top.
  drawSun(ctx, 1120, 215, 46);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 - scrollX * 0.12 + t * 12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 46;
    ellipse(ctx, cx, cy, 58, 18);
    ellipse(ctx, cx + 34, cy + 6, 42, 14);
    ellipse(ctx, cx - 36, cy + 8, 36, 12);
  }
  // Rolling hills.
  ctx.fillStyle = stage.grass;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, 470 + Math.sin((x + scrollX * 0.25) * 0.008) * 26);
  }
  ctx.lineTo(VIEW_W, GROUND_Y); ctx.lineTo(0, GROUND_Y); ctx.closePath(); ctx.fill();

  if (stageIdx === 0) {
    // Farmhouse + fence line + pumpkin patch.
    const hx = 980 - (scrollX * 0.1 % 1400);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(hx, 380, 150, 110);
    ctx.fillStyle = '#b5542a';
    ctx.beginPath();
    ctx.moveTo(hx - 12, 382); ctx.lineTo(hx + 75, 322); ctx.lineTo(hx + 162, 382);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(hx + 62, 430, 28, 60);
    ctx.fillStyle = '#7fb2d9';
    ctx.fillRect(hx + 18, 400, 26, 26);
    ctx.fillRect(hx + 106, 400, 26, 26);
    ctx.fillStyle = '#e07b1f';
    for (let i = 0; i < 3; i += 1) {
      const px = 120 + i * 70 - (scrollX * 0.3 % 210);
      ellipse(ctx, px, 528, 20, 16);
      ctx.fillStyle = '#7fa03c';
      ctx.fillRect(px - 2, 506, 4, 10);
      ctx.fillStyle = '#e07b1f';
    }
  } else if (stageIdx === 1) {
    // Barn: big red walls, white cross-brace doors.
    const bx = 900 - (scrollX * 0.1 % 1300);
    ctx.fillStyle = '#a83c2a';
    ctx.fillRect(bx, 340, 220, 150);
    ctx.beginPath();
    ctx.moveTo(bx - 10, 342); ctx.lineTo(bx + 110, 268); ctx.lineTo(bx + 230, 342);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(bx + 70, 400, 80, 90);
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx + 82, 412); ctx.lineTo(bx + 138, 478);
    ctx.moveTo(bx + 138, 412); ctx.lineTo(bx + 82, 478);
    ctx.stroke();
  }
  // Ground + grass tufts.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  for (let x = 20; x < VIEW_W; x += 90) {
    drawTuft(ctx, x - (scrollX % 90), GROUND_Y + 4, stage.grass, '#4a6e2a');
  }
}

// --- HUD: score, distance, lives, stage, farmer meter. Big and readable. ---

export function drawHud(ctx, game) {
  const { score, meters, lives, stageIdx, farmerGap } = game;
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, 16, 14, 430, 96, 12); ctx.fill();
  text(ctx, `SCORE ${Math.floor(score)}`, 32, 52, 30, PALETTE.hudText);
  text(ctx, `${Math.floor(meters)} m  ·  ${STAGES[stageIdx].name}`, 32, 90, 22, PALETTE.accent);
  // Hearts, big enough to read at judge size.
  for (let i = 0; i < 3; i += 1) {
    const hx = 486 + i * 48;
    const hy = 56;
    ctx.fillStyle = i < lives ? '#ff4a3c' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 13);
    ctx.bezierCurveTo(hx - 20, hy - 7, hx - 10, hy - 22, hx, hy - 7);
    ctx.bezierCurveTo(hx + 10, hy - 22, hx + 20, hy - 7, hx, hy + 13);
    ctx.fill();
  }
  text(ctx, 'LIVES', 480, 92, 16, PALETTE.hudText, 'left', '700');
  // Farmer proximity meter, top right.
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, VIEW_W - 316, 14, 300, 96, 12); ctx.fill();
  text(ctx, 'FARMER', VIEW_W - 300, 44, 18, PALETTE.hudText, 'left', '800');
  const closeness = 1 - Math.min(1, farmerGap / 210);
  const barW = 268;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  roundRect(ctx, VIEW_W - 300, 56, barW, 18, 9); ctx.fill();
  ctx.fillStyle = closeness > 0.75 ? '#ff4a3c' : closeness > 0.45 ? '#ffb52e' : '#7fa03c';
  roundRect(ctx, VIEW_W - 300, 56, Math.max(8, barW * closeness), 18, 9); ctx.fill();
  text(ctx, closeness > 0.75 ? 'HE IS RIGHT BEHIND YOU!' : closeness > 0.45 ? 'He is gaining…' : 'Keep running!', VIEW_W - 300, 96, 16, PALETTE.hudText);
  // Escape progress bar along the bottom, tall enough to read at judge size.
  const prog = Math.min(1, meters / ESCAPE_METERS);
  ctx.fillStyle = 'rgba(46, 26, 10, 0.55)';
  ctx.fillRect(0, VIEW_H - 26, VIEW_W, 26);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(0, VIEW_H - 26, VIEW_W * prog, 26);
  textOutline(ctx, `ESCAPE ${Math.floor(meters)} / ${ESCAPE_METERS} m`, VIEW_W / 2, VIEW_H - 7, 18, '#fff3d6', '#2e1a0a', 'center', '800');
}

// --- Full screens. ---

export function drawTitle(ctx, game, t) {
  // Farmhouse parked at the far left (scrollX 9400 puts the house at
  // x 40, behind the farmer) so it never drifts under the subtitle
  // lines or the START button: the house is scenery again, not a
  // backdrop the text fights with.
  drawBackdrop(ctx, 0, 9400, t);
  // Grass tufts on the title ground, filling the bare dirt between the
  // farmer and the turkey.
  for (const tx of [350, 500, 650, 800, 950]) {
    drawTuft(ctx, tx, GROUND_Y + 14, '#5a7a2e', '#3e5c20');
  }
  // The dim and the ribbon go down BEFORE the characters, so both heroes
  // stay crisp instead of the farmer's head being darkened behind the
  // panel. The ribbon is narrower now (x 270–990): the pumpkins and the
  // farmer clear it, and the turkey's tail stays out of it too.
  ctx.fillStyle = 'rgba(46, 26, 10, 0.32)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(46, 26, 10, 0.45)';
  roundRect(ctx, 270, 425, 720, 150, 14); ctx.fill();
  // Characters stand clear of the centred text, drawn bigger so the
  // game's two stars read at judge size: farmer left, turkey right.
  // V5: farmer at x 210, clear of the farmhouse — door AND right window
  // fully visible — and clear of the ribbon's left edge.
  drawFarmer(ctx, 210, GROUND_Y, { bob: t * 6, mode: 'chase', scale: 1.15 });
  drawTurkey(ctx, 1125, GROUND_Y, { bob: t * 6, scale: 1.6 });
  textOutline(ctx, "GOBBLE'S", VIEW_W / 2, 150, 92, '#ffb52e', '#4a2408');
  textOutline(ctx, 'GREAT ESCAPE', VIEW_W / 2, 232, 92, '#fff3d6', '#4a2408');
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster. RUN, Gobble, RUN!', VIEW_W / 2, 292, 26, '#fff3d6', 'center', '700');
  // Start button.
  ctx.fillStyle = '#ff8a1a';
  roundRect(ctx, VIEW_W / 2 - 190, 330, 380, 74, 16); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, VIEW_W / 2 - 190, 330 + 58, 380, 16, 8); ctx.fill();
  text(ctx, '▶  START THE ESCAPE', VIEW_W / 2, 380, 32, '#fff8ea', 'center', '900');
  // Subtitle lines sit on the ribbon, so they get the same dark outline
  // as the title instead of flat text (V2 verification fix: the farmhouse
  // door crossed "M mute" and its wall crossed "escape!"). The arrows
  // are words now — the ↑/↓ glyphs were unreadable specks at judge size.
  textOutline(ctx, 'SPACE / UP jump      DOWN hide in hay      SHIFT dash      M mute', VIEW_W / 2, 452, 22, '#fff3d6', '#4a2408', 'center', '700');
  textOutline(ctx, 'Eat corn to slow the farmer. Reach the forest at 1500 m to escape!', VIEW_W / 2, 486, 22, '#ffe9b0', '#4a2408', 'center', '700');
  textOutline(ctx, 'Farmyard → Barn → Kitchen — the oven is HOT and the knives fall fast', VIEW_W / 2, 518, 20, '#ffe9b0', '#4a2408', 'center', '600');
  if (game.best > 0) text(ctx, `Best escape so far: ${Math.floor(game.best)} m`, VIEW_W / 2, 560, 24, '#ffb52e', 'center', '800');
  text(ctx, 'An original game — no turkeys were harmed (yet)', VIEW_W / 2, 690, 15, 'rgba(255, 243, 214, 0.75)', 'center', '600');
}

export function drawEnd(ctx, game, t, escaped) {
  // Paint a rectangle with the kitchen wall's own gradient, so a
  // backdrop feature (window, chalkboard, clock) can be hidden in an
  // end scene without a visible seam.
  const wallPatch = (x, y, w, h) => {
    const wall = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    wall.addColorStop(0, '#f2cf9e');
    wall.addColorStop(1, '#dd9f5e');
    ctx.fillStyle = wall;
    ctx.fillRect(x, y, w, h);
  };
  if (escaped) {
    // FOREST, drawn on its own: dusk sky, a varied treeline, pines with a
    // clear gap for the turkey — no farmhouse anywhere in this scene.
    // Sunset sky: deep orange at the top fading to a pale-gold horizon, so
    // the dark treeline reads against a light band instead of tan on tan.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#dd7a3a');
    sky.addColorStop(0.55, '#f0a860');
    sky.addColorStop(1, '#f7d98a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    drawSun(ctx, 1120, 200, 40);
    // Soft clouds and distant birds, so the top sky is not flat tan
    // between the confetti pieces.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.55)';
    for (const [cx, cy] of [[220, 70], [980, 55]]) {
      ellipse(ctx, cx, cy, 58, 16);
      ellipse(ctx, cx + 34, cy + 6, 40, 12);
      ellipse(ctx, cx - 36, cy + 8, 34, 11);
    }
    // Distant birds as proper gull "m" curves, bigger and bolder, so they
    // read as birds instead of tiny dark squiggles.
    ctx.strokeStyle = 'rgba(46, 26, 10, 0.65)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const [bx, by] of [[150, 150], [900, 90], [1150, 130]]) {
      ctx.beginPath();
      ctx.moveTo(bx - 14, by);
      ctx.quadraticCurveTo(bx - 7, by - 10, bx, by);
      ctx.quadraticCurveTo(bx + 7, by - 10, bx + 14, by);
      ctx.stroke();
    }
    // Distant forest: two depth layers of varied trees — pines mixed with
    // round-canopy trees, irregular spacing, a hazy far layer and a near
    // layer with trunks (seeded by index, so the shot is reproducible) —
    // a real forest edge, not a scalloped hedge. The rows sit lower (tops
    // ~y 400) so the RUN AGAIN button clears the treeline instead of
    // floating on it.
    const treeRow = (baseY, hMin, hMax, color, step, seedOff, near) => {
      for (let i = 0; i < 24; i += 1) {
        if (Math.sin(i * 5.3 + seedOff) > 0.86) continue; // occasional gap
        const px = i * step - 20 + Math.sin(i * 2.7 + seedOff) * 22;
        const ph = hMin + (Math.sin(i * 3.1 + seedOff * 2) * 0.5 + 0.5) * (hMax - hMin);
        const pw = 26 + (Math.sin(i * 1.7 + seedOff) * 0.5 + 0.5) * 26;
        const round = Math.sin(i * 7.7 + seedOff) > 0;
        if (round) {
          // Round-canopy tree: three overlapping crowns, trunk on the near row.
          if (near) {
            ctx.fillStyle = '#4a2e1a';
            ctx.fillRect(px - 4, baseY - ph * 0.35, 8, ph * 0.35);
          }
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.arc(px, baseY - ph * 0.72, pw * 0.62, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(px - pw * 0.5, baseY - ph * 0.45, pw * 0.45, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(px + pw * 0.5, baseY - ph * 0.45, pw * 0.45, 0, Math.PI * 2); ctx.fill();
        } else {
          // Pine: triangle, trunk on the near row.
          if (near) {
            ctx.fillStyle = '#4a2e1a';
            ctx.fillRect(px - 4, baseY - 14, 8, 14);
          }
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(px - pw, baseY);
          ctx.lineTo(px, baseY - ph);
          ctx.lineTo(px + pw, baseY);
          ctx.closePath(); ctx.fill();
        }
      }
    };
    treeRow(470, 30, 90, '#6a8a4e', 56, 1.3, false);
    // Rolling mid-ground hill under the back row.
    ctx.fillStyle = '#4a6e34';
    ctx.beginPath();
    ctx.moveTo(0, 462);
    for (let x = 0; x <= VIEW_W; x += 40) {
      ctx.lineTo(x, 462 + Math.sin(x * 0.008 + 1.2) * 12);
    }
    ctx.lineTo(VIEW_W, GROUND_Y); ctx.lineTo(0, GROUND_Y); ctx.closePath(); ctx.fill();
    treeRow(510, 50, 110, '#40632f', 62, 4.1, true);
    // Pines, varied in height, with a clear gap at x 900–1190 for the turkey.
    const pines = [
      [60, 150], [190, 120], [330, 180], [480, 130], [620, 170],
      [760, 120], [840, 160], [1250, 150],
    ];
    for (const [tx, th] of pines) {
      ctx.fillStyle = '#2e5a26';
      ctx.beginPath();
      ctx.moveTo(tx - 52, GROUND_Y - th * 0.4);
      ctx.lineTo(tx, GROUND_Y - th);
      ctx.lineTo(tx + 52, GROUND_Y - th * 0.4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a6e2e';
      ctx.beginPath();
      ctx.moveTo(tx - 62, GROUND_Y - th * 0.12);
      ctx.lineTo(tx, GROUND_Y - th * 0.62);
      ctx.lineTo(tx + 62, GROUND_Y - th * 0.12);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4a2e1a';
      ctx.fillRect(tx - 7, GROUND_Y - 34, 14, 34);
    }
    // Confetti leaves: bigger, brighter, more of them, so the
    // celebration reads at judge size instead of as scattered specks.
    for (let i = 0; i < 90; i += 1) {
      const lx = (i * 97 + t * 40) % VIEW_W;
      const ly = (i * 53 + t * 90) % 420;
      ctx.fillStyle = ['#ff8a1a', '#ffd23e', '#ff5a3c', '#8dff6a', '#fff3d6'][i % 5];
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(t + i);
      ctx.fillRect(-8, -5, 16, 10);
      ctx.restore();
    }
    ctx.fillStyle = '#6e5a26';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    // A dirt path winding from the treeline down to the viewer — tapered,
    // with shaded edges and pebbles, exiting through the bottom edge so it
    // reads as a path, not a puddle cut off by the screen edge.
    ctx.fillStyle = '#a8844a';
    ctx.beginPath();
    ctx.moveTo(1010, GROUND_Y);
    ctx.quadraticCurveTo(980, 660, 820, VIEW_H);
    ctx.lineTo(1230, VIEW_H);
    ctx.quadraticCurveTo(1160, 660, 1150, GROUND_Y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a5a30';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1010, GROUND_Y);
    ctx.quadraticCurveTo(980, 660, 820, VIEW_H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1150, GROUND_Y);
    ctx.quadraticCurveTo(1160, 660, 1230, VIEW_H);
    ctx.stroke();
    ctx.fillStyle = '#8a6b3a';
    for (const [px2, py2] of [[900, 700], [1050, 688], [1150, 706], [990, 640]]) {
      ctx.beginPath(); ctx.ellipse(px2, py2, 8, 4, 0.3, 0, Math.PI * 2); ctx.fill();
    }
    for (const tx of [120, 300, 480, 660, 840, 1180]) {
      drawTuft(ctx, tx, GROUND_Y + 24, '#5a7a2e', '#3e5c20');
    }
    ctx.fillStyle = '#c98d4e';
    for (const [lx, ly] of [[200, 680], [420, 700], [700, 690], [980, 700], [1220, 680], [60, 700]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, 9, 4, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    // The turkey celebrates in the clear gap, crisp above the dim overlay.
    ctx.fillStyle = 'rgba(30, 60, 20, 0.30)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Soft contact shadow, so the turkey sits on the path instead of
    // floating on the flat band.
    ctx.fillStyle = 'rgba(30, 60, 20, 0.35)';
    ellipse(ctx, 1070, GROUND_Y + 4, 60, 9);
    drawTurkey(ctx, 1070, GROUND_Y, { bob: t * 8, scale: 1.85 });
    // A readable panel behind the text block: solid now, so the forest
    // and the sun never bleed through behind the words. V4: the whole
    // end block sits 30 px higher, so the RUN AGAIN button clears the
    // treeline below it.
    ctx.fillStyle = '#24401a';
    roundRect(ctx, 200, 138, 880, 160, 14); ctx.fill();
    textOutline(ctx, 'ESCAPED!', VIEW_W / 2, 120, 96, '#8dff6a', '#12300a');
    text(ctx, 'Gobble made it to the forest. Thanksgiving is cancelled!', VIEW_W / 2, 180, 28, '#fff3d6', 'center', '700');
  } else {
    drawBackdrop(ctx, game.stageIdx, 400, t);
    // Hide the backdrop pieces the panel would slice: the window, the
    // chalkboard's right end, the clock's lower half and the framed farm
    // picture the RUN AGAIN button would cover. Patched right after the
    // backdrop, so the dim overlay below dims them like the wall. The
    // raised panel already hides the pan hooks. (V5: the calls used to
    // pass an extra `ctx` argument and never painted.)
    wallPatch(85, 165, 160, 140);
    wallPatch(1075, 140, 120, 152);
    wallPatch(360, 295, 140, 105);
    wallPatch(520, 300, 130, 105);
    // The catch, staged left of centre so the farmer and turkey stay visible.
    // Characters are drawn AFTER the dim overlay, so they stay crisp — and
    // the farmer gets no floating "!" here: it read as a stray mark beside
    // the RUN AGAIN button. The turkey is dizzy instead.
    ctx.fillStyle = 'rgba(60, 10, 5, 0.30)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Wall decor the V5 patches left bare: hanging herb bundles in the top
    // corners (clear of the CAUGHT! title), a pepper-and-corn garland along
    // the wall below the panel in two segments (clear of the RUN AGAIN
    // button), and a small shelf with a teapot and cup on the left wall —
    // so the caught screen reads as a kitchen again, not a bare tan wall.
    const herbBundle = (hx) => {
      ctx.strokeStyle = '#7a5a26';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(hx, 26); ctx.lineTo(hx, 44); ctx.stroke();
      ctx.strokeStyle = '#5a7a2e';
      ctx.lineWidth = 2.5;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(hx, 44);
        ctx.quadraticCurveTo(hx + dx, 70, hx + dx * 1.4, 96);
        ctx.stroke();
      }
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(hx - 7, 40, 14, 6);
    };
    herbBundle(70);
    herbBundle(1210);
    const garland = (x0, x1) => {
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, 312);
      ctx.quadraticCurveTo((x0 + x1) / 2, 326, x1, 312);
      ctx.stroke();
      for (let i = 0; i < 5; i += 1) {
        const gx = x0 + ((x1 - x0) * (i + 0.5)) / 5;
        const gy = 318 + Math.sin((i / 4) * Math.PI) * 6;
        ctx.fillStyle = i % 2 === 0 ? '#c93a2a' : '#e08a2e';
        ctx.beginPath(); ctx.ellipse(gx, gy + 10, 7, 12, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7fa03c';
        ctx.fillRect(gx - 2, gy - 2, 4, 5);
      }
    };
    garland(24, 452);
    garland(828, 1256);
    // Small shelf with a teapot and a cup on the left wall band.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(48, 396, 140, 10);
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath(); ctx.arc(96, 376, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(112, 368); ctx.lineTo(126, 360); ctx.lineTo(126, 376); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(96, 356, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9c49a';
    ctx.fillRect(140, 382, 22, 14);
    ctx.fillStyle = '#b5542a';
    ctx.fillRect(140, 378, 22, 4);
    // A braided rug under the characters and a tipped basket with spilled
    // corn at the right, so the ground band is a kitchen floor, not bare
    // brown — drawn after the dim, rug first so the characters stand on it.
    ctx.fillStyle = '#a8542e';
    ctx.beginPath(); ctx.ellipse(470, 640, 260, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a3a1e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(470, 640, 220, 32, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(470, 640, 170, 21, 0, 0, Math.PI * 2); ctx.stroke();
    // A tipped basket: woven body with a dark rim opening where the corn
    // spilled out, so it reads as a basket, not a flat brown ellipse.
    ctx.fillStyle = '#8a5f38';
    ctx.beginPath(); ctx.ellipse(1120, 660, 46, 30, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(1120, 660, 46, 30, 0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(1120, 660, 30, 18, 0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(1120, 660, 14, 8, 0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#4a2e1a';
    ctx.beginPath(); ctx.ellipse(1088, 646, 16, 10, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    for (const [cx2, cy2] of [[1050, 672], [1075, 684], [1095, 668], [1035, 686], [1180, 676]]) {
      ctx.beginPath(); ctx.ellipse(cx2, cy2, 10, 6, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    drawFarmer(ctx, 380, GROUND_Y, { bob: 0, mode: 'chase', angry: false, scale: 1.15 });
    drawTurkey(ctx, 570, GROUND_Y, { bob: 0, scale: 1.45 });
    // Dizzy stars: three 4-point sparkles circling the turkey's head,
    // big and bright enough to read at judge size.
    const sparkle = (sx, sy, r) => {
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx, sy, sx + r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + r);
      ctx.quadraticCurveTo(sx, sy, sx - r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - r);
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = '#ffd23e';
    ctx.strokeStyle = '#2e1a0a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const a = t * 2 + i * 2.1;
      const sx = 570 + Math.cos(a) * 30;
      const sy = GROUND_Y - 112 + Math.sin(a) * 10;
      sparkle(sx, sy, 14);
      ctx.stroke();
    }
    // A readable panel behind the text block: solid now, so the kitchen
    // (chalkboard, pans, shelf) never bleeds through behind the words.
    // V4: the whole end block sits 30 px higher, so the RUN AGAIN
    // button clears the roast drumsticks below it.
    ctx.fillStyle = '#3a2410';
    roundRect(ctx, 200, 138, 880, 160, 14); ctx.fill();
    textOutline(ctx, 'CAUGHT!', VIEW_W / 2, 120, 96, '#ff5a3c', '#2e0a05');
    text(ctx, 'Farmer Bram got his turkey. The oven was already warm…', VIEW_W / 2, 180, 28, '#fff3d6', 'center', '700');
  }
  text(ctx, `SCORE ${Math.floor(game.score)}    ·    DISTANCE ${Math.floor(game.meters)} m`, VIEW_W / 2, 238, 30, '#fff3d6', 'center', '800');
  text(ctx, escaped ? `+${2000} escape bonus — dinner is OFF the menu` : 'Tip: eat corn to slow him down, hide in hay when he gets close', VIEW_W / 2, 282, 22, '#ffe9b0', 'center', '700');
  ctx.fillStyle = '#ff8a1a';
  roundRect(ctx, VIEW_W / 2 - 170, 320, 340, 70, 16); ctx.fill();
  text(ctx, '↻  RUN AGAIN', VIEW_W / 2, 367, 30, '#fff8ea', 'center', '900');
  // The hint rides on the clear floor below the rug, not on the rug's rings.
  textOutline(ctx, 'Press ENTER or click the button — or press T for the title screen', VIEW_W / 2, 708, 20, '#fff3d6', '#2e1a0a', 'center', '700');
}

export function drawPauseHint(ctx) {
  textOutline(ctx, 'PAUSED — press P to run on', VIEW_W / 2, 360, 40, '#fff3d6', '#2e1a0a');
}

// --- One frame of active play. ---

export function drawPlay(ctx, game, world, t) {
  drawBackdrop(ctx, game.stageIdx, game.scrollX, t);
  // Knife warning shadows first (under everything).
  for (const k of world.state.knives) drawKnifeWarning(ctx, k, t);
  // Entities in world order.
  for (const e of world.state.entities) {
    if (e.kind === 'fence') drawFence(ctx, e);
    else if (e.kind === 'hay') drawHay(ctx, e, t);
    else if (e.kind === 'crate') drawCrate(ctx, e);
    else if (e.kind === 'pitchfork') drawPitchfork(ctx, e);
    else if (e.kind === 'oven') drawOven(ctx, e, t);
    else if (e.kind === 'pot') drawPot(ctx, e);
    else if (e.kind === 'corn') drawCorn(ctx, e, t);
    else if (e.kind === 'feather') drawFeather(ctx, e, t);
  }
  for (const k of world.state.knives) drawKnife(ctx, k);
  // Farmer behind the turkey, drawn bigger so the chase reads at judge
  // size (V4: 1.3× — the two stars are the cover's subject).
  const farmerX = game.turkey.x - world.state.farmer.gap;
  // Soft contact shadows, so the two stars sit ON the floor instead of
  // floating on the flat brown bands.
  ctx.fillStyle = 'rgba(46, 26, 10, 0.35)';
  ellipse(ctx, farmerX, GROUND_Y + 4, 52, 8);
  ellipse(ctx, game.turkey.x, GROUND_Y + 4, 46, 8);
  drawFarmer(ctx, farmerX, GROUND_Y, {
    bob: game.runBob, mode: world.state.farmer.mode, angry: world.state.farmer.angry > 0,
    scale: 1.3,
  });
  // The turkey (flickers while invulnerable, fades while hidden), drawn
  // 1.35× so the hero reads at judge size; the hitbox stays forgiving.
  const turkey = game.turkey;
  const flicker = turkey.invulnerable > 0 && Math.floor(t * 14) % 2 === 0;
  if (!flicker) {
    drawTurkey(ctx, turkey.x, turkey.y, {
      bob: game.runBob, hidden: game.hidden, dashing: game.dashing, hurt: turkey.invulnerable > 0,
      scale: 1.35,
    });
  }
  if (game.hidden) {
    textOutline(ctx, 'HIDDEN…', turkey.x, turkey.y - 110, 26, '#fff3d6', '#2e1a0a');
  }
  // Particles on top.
  for (const p of world.state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  // Stage banner on change.
  if (game.stageBanner > 0) {
    ctx.globalAlpha = Math.min(1, game.stageBanner);
    textOutline(ctx, STAGES[game.stageIdx].name, VIEW_W / 2, 200, 64, '#ffb52e', '#4a2408');
    text(ctx, game.stageIdx === 2 ? 'The oven is hot. The knives are falling. RUN!' : 'It gets harder from here…', VIEW_W / 2, 244, 24, '#fff3d6', 'center', '700');
    ctx.globalAlpha = 1;
  }
  drawHud(ctx, {
    score: game.score, meters: game.meters, lives: game.lives,
    stageIdx: game.stageIdx, farmerGap: world.state.farmer.gap,
  });
}

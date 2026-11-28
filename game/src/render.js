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
  const { bob = 0, mode = 'chase', angry = false } = opts;
  ctx.save();
  ctx.translate(x, y);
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
  // Arms reaching forward, one gripping the pitchfork.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(14, -92); ctx.lineTo(34, -78 + swing * 0.4);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(30, -120); ctx.lineTo(44, -58);
  ctx.stroke();
  ctx.strokeStyle = '#cfd6de';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 7, -120); ctx.lineTo(34 + i * 9, -138);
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
  text(ctx, 'HOT!', e.x + e.w / 2, e.y - 8, 16, '#ffb52e', 'center');
}

function drawPot(ctx, e) {
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath(); ctx.ellipse(e.x + e.w / 2, e.y + 14, e.w / 2, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(e.x, e.y + 12, e.w, e.h - 16);
  ctx.fillStyle = '#e8d8a0';
  ctx.beginPath(); ctx.ellipse(e.x + e.w / 2, e.y + 14, e.w / 2 - 8, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a2e38';
  ctx.fillRect(e.x - 6, e.y + 18, 8, 8);
  ctx.fillRect(e.x + e.w - 2, e.y + 18, 8, 8);
}

function drawCorn(ctx, e, t) {
  const bobY = Math.sin(t * 3 + e.bob) * 4;
  ctx.save();
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bobY);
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
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bobY);
  ctx.rotate(Math.sin(t * 1.4) * 0.25);
  ctx.fillStyle = PALETTE.feather;
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9b98a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 16); ctx.stroke();
  ctx.restore();
}

function drawKnifeWarning(ctx, k, t) {
  if (k.state !== 'warn') return;
  const pulse = 0.45 + Math.sin(t * 14) * 0.25;
  ctx.fillStyle = `rgba(255, 60, 40, ${pulse})`;
  ctx.beginPath();
  ctx.ellipse(k.warnX, GROUND_Y - 4, k.warnW / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  textOutline(ctx, '!', k.warnX, GROUND_Y - 66, 34, '#ff5a3c', '#2e1a0a');
}

function drawKnife(ctx, k) {
  if (k.state !== 'fall') return;
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(0, 52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -6, -22, 12, 24, 4); ctx.fill();
  ctx.restore();
}

// --- Scenery: sky, hills, farmhouse / barn / kitchen backdrop, ground. ---

function drawBackdrop(ctx, stageIdx, scrollX, t) {
  const stage = STAGES[stageIdx];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(0.62, stage.skyBottom);
  grad.addColorStop(0.621, stage.ground);
  grad.addColorStop(1, stage.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun, kept clear of the HUD panels at the top.
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath(); ctx.arc(1120, 215, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 176, 0.35)';
  ctx.beginPath(); ctx.arc(1120, 215, 66, 0, Math.PI * 2); ctx.fill();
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
  } else {
    // Kitchen: warm wall, window, hanging pans, tiled floor band.
    ctx.fillStyle = 'rgba(255, 235, 200, 0.5)';
    ctx.fillRect(0, 120, VIEW_W, 300);
    ctx.fillStyle = '#7fb2d9';
    roundRect(ctx, 90, 170, 150, 130, 8); ctx.fill();
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(165, 170); ctx.lineTo(165, 300);
    ctx.moveTo(90, 235); ctx.lineTo(240, 235);
    ctx.stroke();
    // A wall shelf with jars, so the kitchen reads as a kitchen.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(380, 210, 440, 12);
    const jarColors = ['#c96a3a', '#7fa03c', '#d9a83e'];
    for (let i = 0; i < 3; i += 1) {
      const jx = 420 + i * 140;
      ctx.fillStyle = jarColors[i];
      roundRect(ctx, jx, 164, 52, 46, 8); ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(jx + 10, 156, 32, 10);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(jx + 8, 172, 8, 30);
    }
    // Checkered floor: small two-row tiles, kept subtle.
    for (let x = 0; x < VIEW_W; x += 40) {
      for (let r = 0; r < 2; r += 1) {
        ctx.fillStyle = ((x / 40) + r) % 2 === 0 ? 'rgba(120, 60, 30, 0.28)' : 'rgba(240, 220, 180, 0.18)';
        ctx.fillRect(x, 520 + r * 38, 40, 38);
      }
    }
  }
  // Ground + grass tufts.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  ctx.strokeStyle = stage.grass;
  ctx.lineWidth = 3;
  for (let x = 20; x < VIEW_W; x += 90) {
    const gx = x - (scrollX % 90);
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 4);
    ctx.lineTo(gx - 5, GROUND_Y - 10);
    ctx.moveTo(gx + 4, GROUND_Y + 4);
    ctx.lineTo(gx + 9, GROUND_Y - 8);
    ctx.stroke();
  }
}

// --- HUD: score, distance, lives, stage, farmer meter. Big and readable. ---

export function drawHud(ctx, game) {
  const { score, meters, lives, stageIdx, farmerGap } = game;
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, 16, 14, 430, 96, 12); ctx.fill();
  text(ctx, `SCORE ${Math.floor(score)}`, 32, 52, 30, PALETTE.hudText);
  text(ctx, `${Math.floor(meters)} m  ·  ${STAGES[stageIdx].name}`, 32, 90, 22, PALETTE.accent);
  // Hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 480 + i * 44;
    const hy = 52;
    ctx.fillStyle = i < lives ? '#ff4a3c' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 16, hy - 6, hx - 8, hy - 18, hx, hy - 6);
    ctx.bezierCurveTo(hx + 8, hy - 18, hx + 16, hy - 6, hx, hy + 10);
    ctx.fill();
  }
  text(ctx, 'LIVES', 476, 90, 15, PALETTE.hudText, 'left', '700');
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
  // Escape progress bar along the bottom.
  const prog = Math.min(1, meters / ESCAPE_METERS);
  ctx.fillStyle = 'rgba(46, 26, 10, 0.55)';
  ctx.fillRect(0, VIEW_H - 22, VIEW_W, 22);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(0, VIEW_H - 22, VIEW_W * prog, 22);
  textOutline(ctx, `ESCAPE ${Math.floor(meters)} / ${ESCAPE_METERS} m`, VIEW_W / 2, VIEW_H - 6, 14, '#fff3d6', '#2e1a0a', 'center', '800');
}

// --- Full screens. ---

export function drawTitle(ctx, game, t) {
  drawBackdrop(ctx, 0, t * 30, t);
  // Characters stand clear of the centred text: farmer left, turkey right.
  drawFarmer(ctx, 165, GROUND_Y, { bob: t * 6, mode: 'chase' });
  drawTurkey(ctx, 1100, GROUND_Y, { bob: t * 6, scale: 1.5 });
  ctx.fillStyle = 'rgba(46, 26, 10, 0.32)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  textOutline(ctx, "GOBBLE'S", VIEW_W / 2, 150, 92, '#ffb52e', '#4a2408');
  textOutline(ctx, 'GREAT ESCAPE', VIEW_W / 2, 232, 92, '#fff3d6', '#4a2408');
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster. RUN, Gobble, RUN!', VIEW_W / 2, 292, 26, '#fff3d6', 'center', '700');
  // Start button.
  ctx.fillStyle = '#ff8a1a';
  roundRect(ctx, VIEW_W / 2 - 190, 330, 380, 74, 16); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, VIEW_W / 2 - 190, 330 + 58, 380, 16, 8); ctx.fill();
  text(ctx, '▶  START THE ESCAPE', VIEW_W / 2, 380, 32, '#fff8ea', 'center', '900');
  text(ctx, 'SPACE / ↑ jump      ↓ hide in hay      SHIFT dash      M mute', VIEW_W / 2, 452, 22, '#fff3d6', 'center', '700');
  text(ctx, 'Eat corn to slow the farmer. Reach the forest at 1500 m to escape!', VIEW_W / 2, 486, 22, '#ffe9b0', 'center', '700');
  text(ctx, 'Farmyard → Barn → Kitchen — the oven is HOT and the knives fall fast', VIEW_W / 2, 520, 20, '#ffe9b0', 'center', '600');
  if (game.best > 0) text(ctx, `Best escape so far: ${Math.floor(game.best)} m`, VIEW_W / 2, 566, 20, '#ffb52e', 'center', '800');
  text(ctx, 'An original game — no turkeys were harmed (yet)', VIEW_W / 2, 690, 15, 'rgba(255, 243, 214, 0.75)', 'center', '600');
}

export function drawEnd(ctx, game, t, escaped) {
  const stageIdx = escaped ? 0 : game.stageIdx;
  drawBackdrop(ctx, stageIdx, 400, t);
  if (escaped) {
    // Forest clearing: a distant treeline hides the farm behind, then pine
    // trees along the horizon, then confetti leaves.
    ctx.fillStyle = '#3a6e2e';
    for (let x = -40; x < VIEW_W + 40; x += 64) {
      ctx.beginPath();
      ctx.ellipse(x, 372, 74, 52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 9; i += 1) {
      const tx = 40 + i * 150 + (i % 2) * 40;
      const th = 120 + (i % 3) * 36;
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
    for (let i = 0; i < 40; i += 1) {
      const lx = (i * 97 + t * 40) % VIEW_W;
      const ly = (i * 53 + t * 90) % 420;
      ctx.fillStyle = ['#e08a2e', '#b5542a', '#7fa03c', '#ffd23e'][i % 4];
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(t + i);
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
    // The turkey celebrates on the right, clear of the centred text.
    drawTurkey(ctx, 1020, GROUND_Y, { bob: t * 8, scale: 1.7 });
    ctx.fillStyle = 'rgba(30, 60, 20, 0.42)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    textOutline(ctx, 'ESCAPED!', VIEW_W / 2, 150, 96, '#8dff6a', '#12300a');
    text(ctx, 'Gobble made it to the forest. Thanksgiving is cancelled!', VIEW_W / 2, 210, 28, '#fff3d6', 'center', '700');
  } else {
    // The catch, staged left of centre so the farmer and turkey stay visible.
    drawFarmer(ctx, 420, GROUND_Y, { bob: 0, mode: 'chase', angry: true });
    drawTurkey(ctx, 545, GROUND_Y, { bob: 0, scale: 1.3 });
    ctx.fillStyle = 'rgba(60, 10, 5, 0.42)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    textOutline(ctx, 'CAUGHT!', VIEW_W / 2, 150, 96, '#ff5a3c', '#2e0a05');
    text(ctx, 'Farmer Bram got his turkey. The oven was already warm…', VIEW_W / 2, 210, 28, '#fff3d6', 'center', '700');
  }
  text(ctx, `SCORE ${Math.floor(game.score)}    ·    DISTANCE ${Math.floor(game.meters)} m`, VIEW_W / 2, 268, 30, '#fff3d6', 'center', '800');
  text(ctx, game.score >= 0 && escaped ? `+${2000} escape bonus — dinner is OFF the menu` : 'Tip: eat corn to slow him down, hide in hay when he gets close', VIEW_W / 2, 312, 22, '#ffe9b0', 'center', '700');
  ctx.fillStyle = '#ff8a1a';
  roundRect(ctx, VIEW_W / 2 - 170, 350, 340, 70, 16); ctx.fill();
  text(ctx, '↻  RUN AGAIN', VIEW_W / 2, 397, 30, '#fff8ea', 'center', '900');
  text(ctx, 'Press ENTER or click the button — or press T for the title screen', VIEW_W / 2, 462, 20, '#fff3d6', 'center', '700');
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
  // Farmer behind the turkey.
  const farmerX = game.turkey.x - world.state.farmer.gap;
  drawFarmer(ctx, farmerX, GROUND_Y, {
    bob: game.runBob, mode: world.state.farmer.mode, angry: world.state.farmer.angry > 0,
  });
  // The turkey (flickers while invulnerable, fades while hidden).
  const turkey = game.turkey;
  const flicker = turkey.invulnerable > 0 && Math.floor(t * 14) % 2 === 0;
  if (!flicker) {
    drawTurkey(ctx, turkey.x, turkey.y, {
      bob: game.runBob, hidden: game.hidden, dashing: game.dashing, hurt: turkey.invulnerable > 0,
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

// render.js — draws Sunnybrook Acres on the canvas: the sky, the farmhouse, the
// coop, the pond, the tilled field, crops at every growth stage, the farmer with
// their tool, the chickens, and the rain, sun and dusk that dress the day.

import { CROPS, cropStage } from './crops.js';
import { GRID_COLS, GRID_ROWS, GRID_ORIGIN_X, GRID_ORIGIN_Y, TILE, plotUnlocked } from './state.js';
import { SEASON_EMOJI } from './calendar.js';

const particles = [];
const floaters = [];

export function spawnBurst(x, y, color, n = 10) {
  for (let i = 0; i < n; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 90,
      life: 0.6 + Math.random() * 0.4, age: 0, color,
      size: 2 + Math.random() * 3,
    });
  }
}

export function spawnFloater(x, y, text, color = '#fff') {
  floaters.push({ x, y, text, color, age: 0, life: 1.1 });
}

function updateParticles(dt) {
  for (const p of particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
  for (let i = particles.length - 1; i >= 0; i--) if (particles[i].age >= particles[i].life) particles.splice(i, 1);
  for (const f of floaters) { f.age += dt; f.y -= 34 * dt; }
  for (let i = floaters.length - 1; i >= 0; i--) if (floaters[i].age >= floaters[i].life) floaters.splice(i, 1);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGrass(ctx, state, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, '#a5dd7a');
  g.addColorStop(1, '#7cc45a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 640);
  // mown checker
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < 640; y += 64) for (let x = (y / 64) % 2 === 0 ? 0 : 64; x < 1024; x += 128) ctx.fillRect(x, y, 64, 64);
  // grass tufts
  ctx.strokeStyle = 'rgba(47,107,42,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % 1024;
    const y = (i * 311) % 640;
    if (x > GRID_ORIGIN_X - 10 && x < GRID_ORIGIN_X + GRID_COLS * TILE + 10 && y > GRID_ORIGIN_Y - 10 && y < GRID_ORIGIN_Y + GRID_ROWS * TILE + 10) continue;
    const sway = Math.sin(time * 1.4 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + sway, y - 7);
    ctx.moveTo(x + 4, y); ctx.lineTo(x + 4 + sway, y - 9);
    ctx.stroke();
  }
}

function drawHouse(ctx) {
  const x = 24, y = 18;
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  roundRect(ctx, x + 4, y + 8, 168, 96, 8); ctx.fill();
  // walls
  ctx.fillStyle = '#fff3d6';
  roundRect(ctx, x, y + 34, 168, 66, 6); ctx.fill();
  // roof
  ctx.fillStyle = '#c65b3c';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 38); ctx.lineTo(x + 84, y - 6); ctx.lineTo(x + 176, y + 38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a84a30';
  ctx.fillRect(x - 8, y + 34, 184, 7);
  // chimney
  ctx.fillStyle = '#8a6f52'; ctx.fillRect(x + 128, y + 2, 18, 30);
  // door + window
  ctx.fillStyle = '#7a5230'; roundRect(ctx, x + 72, y + 58, 26, 42, 4); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x + 92, y + 79, 2.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#bfe3ff'; roundRect(ctx, x + 16, y + 52, 30, 26, 4); ctx.fill();
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2; ctx.strokeRect(x + 16, y + 52, 30, 26);
  ctx.beginPath(); ctx.moveTo(x + 31, y + 52); ctx.lineTo(x + 31, y + 78); ctx.moveTo(x + 16, y + 65); ctx.lineTo(x + 46, y + 65); ctx.stroke();
  ctx.fillStyle = '#bfe3ff'; roundRect(ctx, x + 124, y + 52, 30, 26, 4); ctx.fill();
  ctx.strokeRect(x + 124, y + 52, 30, 26);
  ctx.beginPath(); ctx.moveTo(x + 139, y + 52); ctx.lineTo(x + 139, y + 78); ctx.moveTo(x + 124, y + 65); ctx.lineTo(x + 154, y + 65); ctx.stroke();
  // flower box
  ctx.fillStyle = '#e2703a'; ctx.fillRect(x + 12, y + 80, 38, 8);
  ctx.fillStyle = '#ff6b9d'; ctx.beginPath(); ctx.arc(x + 20, y + 76, 4, 0, 7); ctx.arc(x + 32, y + 76, 4, 0, 7); ctx.arc(x + 44, y + 76, 4, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,253,246,0.9)';
  roundRect(ctx, x + 84 - 34, y + 95, 68, 18, 9); ctx.fill();
  ctx.fillStyle = '#4a3421'; ctx.font = 'bold 12px Trebuchet MS'; ctx.textAlign = 'center';
  ctx.fillText('HOME', x + 84, y + 108);
}

function drawCoop(ctx, state) {
  const x = 800, y = 30;
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  roundRect(ctx, x + 4, y + 8, 180, 92, 8); ctx.fill();
  ctx.fillStyle = '#e8b04b';
  roundRect(ctx, x, y + 30, 180, 68, 6); ctx.fill();
  ctx.fillStyle = '#b34d1f';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 34); ctx.lineTo(x + 90, y - 4); ctx.lineTo(x + 186, y + 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.arc(x + 90, y + 72, 20, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2413';
  ctx.beginPath(); ctx.arc(x + 90, y + 74, 14, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,253,246,0.9)';
  roundRect(ctx, x + 90 - 54, y + 95, 108, 18, 9); ctx.fill();
  ctx.fillStyle = '#4a3421'; ctx.font = 'bold 12px Trebuchet MS'; ctx.textAlign = 'center';
  ctx.fillText(`COOP · ${state.chickens.length} 🐔`, x + 90, y + 108);
}

function drawPond(ctx, time) {
  const x = 760, y = 548;
  ctx.fillStyle = '#7cc7e8';
  ctx.beginPath(); ctx.ellipse(x + 110, y + 34, 120, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5aa8d8';
  ctx.beginPath(); ctx.ellipse(x + 110, y + 38, 100, 26, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const rx = 60 + i * 40;
    const wob = Math.sin(time * 2 + i * 2) * 4;
    ctx.beginPath(); ctx.ellipse(x + 110, y + 34, rx + wob, 10 + i * 6, 0, 0.3, Math.PI - 0.3); ctx.stroke();
  }
  // reeds
  ctx.strokeStyle = '#2f6b2a'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const rx = x + 8 + i * 9;
    ctx.beginPath(); ctx.moveTo(rx, y + 20); ctx.lineTo(rx + 3, y - 6 - (i % 2) * 6); ctx.stroke();
  }
}

function drawTree(ctx, x, y, time, i) {
  const sway = Math.sin(time + i) * 2;
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(x - 4, y, 9, 26);
  ctx.fillStyle = '#3f8a35';
  ctx.beginPath(); ctx.arc(x + sway, y - 8, 24, 0, 7); ctx.fill();
  ctx.fillStyle = '#4e9a3d';
  ctx.beginPath(); ctx.arc(x - 12 + sway, y - 2, 16, 0, 7); ctx.arc(x + 14 + sway, y - 2, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff8fa3';
  ctx.beginPath();
  ctx.arc(x - 10 + sway, y - 16, 3.5, 0, 7); ctx.arc(x + 8 + sway, y - 20, 3.5, 0, 7); ctx.arc(x + sway, y - 4, 3.5, 0, 7);
  ctx.fill();
}

function drawField(ctx, state, hover) {
  const ox = GRID_ORIGIN_X, oy = GRID_ORIGIN_Y;
  // field border fence
  ctx.strokeStyle = '#a9804f'; ctx.lineWidth = 5;
  ctx.strokeRect(ox - 12, oy - 12, GRID_COLS * TILE + 24, GRID_ROWS * TILE + 24);
  ctx.strokeStyle = '#d9b98a'; ctx.lineWidth = 2;
  ctx.strokeRect(ox - 12, oy - 12, GRID_COLS * TILE + 24, GRID_ROWS * TILE + 24);
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const plot = state.plots[r][c];
      const x = ox + c * TILE, y = oy + r * TILE;
      const locked = !plotUnlocked(state, r);
      if (locked) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#8a9a5b' : '#82945a';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = 'rgba(74,52,33,0.55)';
        ctx.font = 'bold 11px Trebuchet MS'; ctx.textAlign = 'center';
        ctx.fillText('🔒', x + TILE / 2, y + TILE / 2 + 4);
        continue;
      }
      if (!plot.tilled) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#8ecb6a' : '#85c260';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = 'rgba(47,107,42,0.35)';
        ctx.fillRect(x, y + TILE - 3, TILE, 2);
      } else {
        ctx.fillStyle = plot.watered ? '#5a3a22' : '#8a5a34';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = plot.watered ? '#4a2f1c' : '#75502e';
        for (let f = 0; f < 3; f++) ctx.fillRect(x + 4, y + 12 + f * 18, TILE - 8, 5);
        if (plot.watered) {
          ctx.fillStyle = 'rgba(140,200,255,0.5)';
          ctx.beginPath(); ctx.arc(x + 12, y + 12, 3, 0, 7); ctx.arc(x + TILE - 12, y + TILE - 12, 3, 0, 7); ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(74,52,33,0.25)'; ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
      if (plot.crop) drawCrop(ctx, plot, x, y);
      if (plot.sparkle > 0) {
        ctx.fillStyle = `rgba(255,235,120,${Math.min(1, plot.sparkle)})`;
        ctx.font = '18px Trebuchet MS'; ctx.textAlign = 'center';
        ctx.fillText('✦', x + TILE / 2, y + 18);
      }
    }
  }
  if (hover && hover.row >= 0 && hover.row < GRID_ROWS && hover.col >= 0 && hover.col < GRID_COLS) {
    const x = ox + hover.col * TILE, y = oy + hover.row * TILE;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x, y, TILE, TILE);
  }
}

function drawCrop(ctx, plot, x, y) {
  const crop = CROPS[plot.crop.type];
  const stage = cropStage(crop, plot.crop.age);
  const cx = x + TILE / 2, base = y + TILE - 8;
  ctx.strokeStyle = '#2f6b2a';
  ctx.lineWidth = 3;
  if (stage === 0) {
    ctx.beginPath();
    ctx.moveTo(cx, base); ctx.lineTo(cx - 6, base - 12);
    ctx.moveTo(cx, base); ctx.lineTo(cx + 6, base - 12);
    ctx.stroke();
    ctx.fillStyle = crop.stages[0];
    ctx.beginPath(); ctx.ellipse(cx - 7, base - 13, 5, 3, -0.5, 0, 7); ctx.ellipse(cx + 7, base - 13, 5, 3, 0.5, 0, 7); ctx.fill();
  } else if (stage === 1) {
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 20); ctx.stroke();
    ctx.fillStyle = crop.stages[1];
    for (const [dx, dy, r] of [[-9, -12, 7], [9, -12, 7], [0, -20, 8]]) {
      ctx.beginPath(); ctx.arc(cx + dx, base + dy, r, 0, 7); ctx.fill();
    }
  } else if (stage === 2) {
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 26); ctx.stroke();
    ctx.fillStyle = crop.stages[1];
    for (const [dx, dy, r] of [[-11, -14, 9], [11, -14, 9], [0, -26, 10], [-6, -8, 7], [6, -8, 7]]) {
      ctx.beginPath(); ctx.arc(cx + dx, base + dy, r, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - 4, base - 28, 3, 0, 7); ctx.arc(cx + 6, base - 24, 3, 0, 7); ctx.fill();
  } else {
    // ripe: full plant + the crop itself, big and unmistakable
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 24); ctx.stroke();
    ctx.fillStyle = crop.stages[1];
    for (const [dx, dy, r] of [[-12, -12, 9], [12, -12, 9], [0, -24, 10]]) {
      ctx.beginPath(); ctx.arc(cx + dx, base + dy, r, 0, 7); ctx.fill();
    }
    ctx.fillStyle = crop.stages[2];
    if (crop.id === 'sunpetal') {
      for (const a of [0, 1, 2, 3, 4, 5, 6, 7]) {
        const ang = (a / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(ang) * 9, base - 30 + Math.sin(ang) * 9, 6, 3.5, ang, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#8a5a1f'; ctx.beginPath(); ctx.arc(cx, base - 30, 7, 0, 7); ctx.fill();
    } else if (crop.id === 'moonmelon') {
      ctx.beginPath(); ctx.ellipse(cx - 6, base - 12, 11, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.ellipse(cx - 9, base - 15, 4, 2.5, -0.5, 0, 7); ctx.fill();
    } else if (crop.id === 'starberry') {
      ctx.beginPath(); ctx.arc(cx - 8, base - 10, 6, 0, 7); ctx.arc(cx + 8, base - 10, 6, 0, 7); ctx.arc(cx, base - 18, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#7ec850';
      ctx.beginPath(); ctx.moveTo(cx - 8, base - 16); ctx.lineTo(cx - 4, base - 20); ctx.lineTo(cx - 12, base - 20); ctx.closePath(); ctx.fill();
    } else if (crop.id === 'goldenpumpkin') {
      ctx.beginPath(); ctx.ellipse(cx, base - 12, 14, 11, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c96a00'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 6, base - 22); ctx.lineTo(cx - 6, base - 3); ctx.moveTo(cx + 6, base - 22); ctx.lineTo(cx + 6, base - 3); ctx.stroke();
    } else if (crop.id === 'frostturnip') {
      ctx.fillStyle = '#e8e0f0';
      ctx.beginPath(); ctx.ellipse(cx, base - 10, 8, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#7ec850';
      ctx.beginPath(); ctx.moveTo(cx, base - 18); ctx.lineTo(cx - 5, base - 30); ctx.lineTo(cx, base - 26); ctx.lineTo(cx + 5, base - 30); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(cx - 7, base - 12, 5, 0, 7); ctx.arc(cx + 7, base - 12, 5, 0, 7); ctx.arc(cx, base - 20, 5, 0, 7); ctx.fill();
    }
    // ripe glow ring
    ctx.strokeStyle = 'rgba(255,220,80,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, base - 8, 22, 8, 0, 0, 7); ctx.stroke();
  }
}

function drawChicken(ctx, ch, time) {
  const pecking = Math.sin(ch.peck * 2.2) > 0.55;
  const bob = pecking ? 4 : Math.sin(time * 6 + ch.x) * 1;
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(ch.x, ch.y + 8, 12, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = ch.hue > 0.5 ? '#fff8ec' : '#f5e6c8';
  ctx.beginPath(); ctx.ellipse(ch.x, ch.y + bob, 13, 10, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(ch.x + 9 * ch.dir, ch.y - 8 + bob, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#e2703a';
  ctx.beginPath(); ctx.moveTo(ch.x + 15 * ch.dir, ch.y - 9 + bob); ctx.lineTo(ch.x + 19 * ch.dir, ch.y - 7 + bob); ctx.lineTo(ch.x + 15 * ch.dir, ch.y - 5 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d92b1f';
  ctx.beginPath(); ctx.arc(ch.x + 9 * ch.dir, ch.y - 14 + bob, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(ch.x + 11 * ch.dir, ch.y - 9 + bob, 1.4, 0, 7); ctx.fill();
  if (ch.fed) {
    ctx.fillStyle = '#2f6b2a'; ctx.font = 'bold 11px Trebuchet MS'; ctx.textAlign = 'center';
    ctx.fillText('♥', ch.x, ch.y - 20);
  }
}

function drawFarmer(ctx, state, time) {
  const p = state.player;
  const walking = p.moving;
  const bob = walking ? Math.sin(time * 12) * 2 : Math.sin(time * 2) * 1;
  const x = p.x, y = p.y;
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 16, 5, 0, 0, 7); ctx.fill();
  // legs
  ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const step = walking ? Math.sin(time * 12) * 5 : 0;
  ctx.beginPath(); ctx.moveTo(x - 4, y + 2); ctx.lineTo(x - 4 + step, y + 16); ctx.moveTo(x + 4, y + 2); ctx.lineTo(x + 4 - step, y + 16); ctx.stroke();
  // body: overalls
  ctx.fillStyle = '#3d6fb4';
  roundRect(ctx, x - 11, y - 12 + bob, 22, 18, 6); ctx.fill();
  ctx.fillStyle = '#e2703a';
  ctx.fillRect(x - 11, y - 12 + bob, 22, 6);
  // arms
  ctx.strokeStyle = '#f2c184'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 10, y - 8 + bob); ctx.lineTo(x - 16, y + 2 + bob); ctx.moveTo(x + 10, y - 8 + bob); ctx.lineTo(x + 16, y + 2 + bob); ctx.stroke();
  // head
  ctx.fillStyle = '#f2c184';
  ctx.beginPath(); ctx.arc(x, y - 20 + bob, 10, 0, 7); ctx.fill();
  // straw hat
  ctx.fillStyle = '#f6d47c';
  ctx.beginPath(); ctx.ellipse(x, y - 26 + bob, 16, 5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 28 + bob, 8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e2703a'; ctx.fillRect(x - 8, y - 29 + bob, 16, 3);
  // face
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x - 3.5, y - 21 + bob, 1.3, 0, 7); ctx.arc(x + 3.5, y - 21 + bob, 1.3, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y - 17 + bob, 3, 0.2, Math.PI - 0.2); ctx.stroke();
  drawTool(ctx, state, x, y + bob);
}

function drawTool(ctx, state, x, y) {
  const tool = state.tool;
  const swing = state.player.swing;
  const angle = swing > 0 ? -0.9 + (1 - swing) * 1.8 : -0.35;
  const hx = x + 18, hy = y - 2;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);
  if (tool === 'hoe') {
    ctx.strokeStyle = '#8a6f52'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
    ctx.fillStyle = '#9aa3ab';
    ctx.beginPath(); ctx.moveTo(-2, -26); ctx.lineTo(12, -26); ctx.lineTo(12, -20); ctx.lineTo(-2, -20); ctx.closePath(); ctx.fill();
  } else if (tool === 'water') {
    ctx.fillStyle = '#5aa8d8';
    roundRect(ctx, -6, -18, 16, 14, 4); ctx.fill();
    ctx.fillStyle = '#3d7ea6';
    ctx.beginPath(); ctx.moveTo(10, -12); ctx.lineTo(20, -6); ctx.lineTo(20, -2); ctx.lineTo(10, -6); ctx.closePath(); ctx.fill();
    if (swing > 0) {
      ctx.fillStyle = 'rgba(140,200,255,0.85)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(24 + i * 3, 2 + i * 4, 2.5, 0, 7); ctx.fill();
      }
    }
  } else if (tool === 'seeds') {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath(); ctx.ellipse(4, -8, 9, 11, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#f6b73c';
    ctx.beginPath(); ctx.arc(0, -12, 3, 0, 7); ctx.arc(8, -10, 3, 0, 7); ctx.arc(4, -6, 3, 0, 7); ctx.fill();
  } else {
    // hands: a little basket
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(14, -10); ctx.lineTo(11, 2); ctx.lineTo(-3, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6f52'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(4, -10, 8, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
}

function drawYard(ctx, state, time) {
  // chicken yard, right of the field
  const x = 716, y = 150, w = 288, h = 384;
  ctx.fillStyle = '#b8a06a';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = '#cbb27f';
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 8); ctx.fill();
  ctx.strokeStyle = '#8a6f52'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  ctx.fillStyle = '#7a5b00'; ctx.font = 'bold 13px Trebuchet MS'; ctx.textAlign = 'left';
  ctx.fillText('🐔 Chicken Yard', x + 14, y + 26);
  ctx.fillStyle = '#8a6f52'; ctx.font = '12px Trebuchet MS';
  ctx.fillText('Click a chicken to feed it (2g)', x + 14, y + 44);
  // hay
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(x + 240, y + h - 30, 34, 20, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9a13a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 212, y + h - 40); ctx.lineTo(x + 268, y + h - 20); ctx.moveTo(x + 268, y + h - 40); ctx.lineTo(x + 212, y + h - 20); ctx.stroke();
  for (const ch of state.chickens) drawChicken(ctx, ch, time);
  if (state.chickens.length === 0) {
    ctx.fillStyle = '#8a6f52'; ctx.font = 'italic 13px Trebuchet MS'; ctx.textAlign = 'center';
    ctx.fillText('No chickens yet —', x + w / 2, y + h / 2 - 8);
    ctx.fillText('buy one at the Market!', x + w / 2, y + h / 2 + 10);
  }
}

function drawSeasonBanner(ctx, state) {
  ctx.fillStyle = 'rgba(255,253,246,0.92)';
  roundRect(ctx, 640, 12, 150, 30, 15); ctx.fill();
  ctx.strokeStyle = '#e8d5ae'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#4a3421'; ctx.font = 'bold 13px Trebuchet MS'; ctx.textAlign = 'center';
  const seasonName = ['Spring', 'Summer', 'Autumn', 'Winter'][(Math.floor((state.day - 1) / 7)) % 4];
  ctx.fillText(`${SEASON_EMOJI[seasonName]} ${seasonName} · Day ${((state.day - 1) % 7) + 1}/7`, 715, 31);
}

function drawWeatherFx(ctx, state, time) {
  if (state.weather.rain) {
    ctx.strokeStyle = 'rgba(120,170,220,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 60; i++) {
      const x = (i * 97 + time * 220) % 1100 - 40;
      const y = (i * 173 + time * 520) % 700 - 40;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); ctx.stroke();
    }
  }
  // dusk tint
  const t = state.timeOfDay;
  if (t > 0.72) {
    const a = Math.min(0.28, (t - 0.72) * 1.2);
    ctx.fillStyle = `rgba(255,140,60,${a})`;
    ctx.fillRect(0, 0, 1024, 640);
  }
}

/** Main draw. `ui` carries the hovered tile and the clock time. */
export function drawGame(ctx, state, ui, dt) {
  const time = ui.time;
  updateParticles(dt);
  drawGrass(ctx, state, time);
  drawHouse(ctx);
  drawCoop(ctx, state);
  drawTree(ctx, 240, 120, time, 1);
  drawTree(ctx, 640, 110, time, 2);
  drawTree(ctx, 60, 560, time, 3);
  drawTree(ctx, 700, 560, time, 4);
  drawField(ctx, state, ui.hover);
  drawYard(ctx, state, time);
  drawPond(ctx, time);
  drawFarmer(ctx, state, time);
  drawSeasonBanner(ctx, state);
  // particles + floaters
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 15px Trebuchet MS'; ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  drawWeatherFx(ctx, state, time);
  // sparkle decay
  for (const row of state.plots) for (const plot of row) if (plot.sparkle > 0) plot.sparkle = Math.max(0, plot.sparkle - dt);
}

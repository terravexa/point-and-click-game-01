// art.js — every painted pixel of the game, drawn in canvas vectors: no image
// files, no network. Three scenes (cottage, landing, lamp room), the two
// characters, and the lit-lamp glow. Each scene is painted in layers — sky and
// walls first, furniture and hotspots next, light and weather last — so the
// focal point (the lamp, the window, Bram) always reads first.

import { VIEW_W, VIEW_H } from './config.js';
import { hasFlag } from './state.js';

// --- small paint helpers ----------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

function rad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

// Deterministic pseudo-random from the state's seed: same seed, same rain.
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- characters -------------------------------------------------------------

// Mira: a young keeper in a teal cloak, hair in a braid, a brass lantern
// swinging at her side. Drawn to read by silhouette: cloak triangle, bright
// hair ribbon, warm lantern glow.
export function paintMira(ctx, x, y, face, walking, t, lampOn) {
  const bob = walking ? Math.sin(t / 90) * 3 : Math.sin(t / 700) * 1.2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(face, 1);
  // Lantern glow behind her.
  if (lampOn) {
    ctx.fillStyle = rad(ctx, 26, -46, 4, 60, [[0, 'rgba(255,196,90,0.55)'], [1, 'rgba(255,196,90,0)']]);
    ctx.beginPath(); ctx.arc(26, -46, 60, 0, Math.PI * 2); ctx.fill();
  }
  // Cloak.
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.moveTo(-16, 0); ctx.lineTo(-11, -58); ctx.quadraticCurveTo(0, -66, 11, -58);
  ctx.lineTo(16, 0); ctx.quadraticCurveTo(0, 6, -16, 0); ctx.fill();
  ctx.fillStyle = '#357a7a';
  ctx.beginPath(); ctx.moveTo(-11, -58); ctx.lineTo(11, -58); ctx.lineTo(6, -20); ctx.lineTo(-6, -20); ctx.closePath(); ctx.fill();
  // Hood + face.
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath(); ctx.arc(0, -66, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(3, -66, 9, 0, Math.PI * 2); ctx.fill();
  // Hair braid over the shoulder.
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.moveTo(8, -74); ctx.quadraticCurveTo(16, -60, 12, -44); ctx.lineTo(8, -46); ctx.quadraticCurveTo(11, -60, 5, -72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(9, -50, 7, 3);
  // Boots.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(-12, -4, 10, 5);
  ctx.fillRect(3, -4, 10, 5);
  // Lantern in the forward hand.
  ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(12, -34); ctx.lineTo(24, -30); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  rr(ctx, 20, -46, 12, 18, 3); ctx.fill();
  if (lampOn) {
    ctx.fillStyle = '#ffe9a8';
    rr(ctx, 22, -43, 8, 12, 2); ctx.fill();
  } else {
    ctx.fillStyle = '#6b5a3a';
    rr(ctx, 22, -43, 8, 12, 2); ctx.fill();
  }
  ctx.restore();
}

// Bram: an old keeper, broad coat, white beard, flat cap, leaning on a stick.
export function paintBram(ctx, x, y, t) {
  const sway = Math.sin(t / 900) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  // Stick.
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(26, -8); ctx.lineTo(30, -92); ctx.stroke();
  // Coat.
  ctx.fillStyle = '#4a3f35';
  ctx.beginPath();
  ctx.moveTo(-20, 0); ctx.lineTo(-15, -84); ctx.quadraticCurveTo(0, -94, 15, -84);
  ctx.lineTo(20, 0); ctx.quadraticCurveTo(0, 7, -20, 0); ctx.fill();
  ctx.fillStyle = '#5d4f42';
  ctx.fillRect(-4, -84, 8, 84);
  // Beard.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.moveTo(-9, -96); ctx.quadraticCurveTo(0, -78, 9, -96); ctx.quadraticCurveTo(6, -82, 0, -80); ctx.quadraticCurveTo(-6, -82, -9, -96); ctx.fill();
  // Face + cap.
  ctx.fillStyle = '#e8b98f';
  ctx.beginPath(); ctx.arc(0, -100, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3230';
  ctx.beginPath(); ctx.arc(0, -106, 12, Math.PI, 0); ctx.fill();
  ctx.fillRect(-13, -108, 26, 4);
  // Boots.
  ctx.fillStyle = '#2e241a';
  ctx.fillRect(-15, -5, 12, 6);
  ctx.fillRect(4, -5, 12, 6);
  ctx.restore();
}

// --- scenes -----------------------------------------------------------------

function paintFloorAndWalls(ctx, wallTop, wallBottom, wall, floor) {
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, wallBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, wallBottom, VIEW_W, VIEW_H - wallBottom);
  // Skirting + floor boards.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, wallBottom - 6, VIEW_W, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let y = wallBottom + 26; y < VIEW_H; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
}

function paintRainOnWindow(ctx, x, y, w, h, seed, t) {
  const rnd = mulberry(seed);
  // Night sky through glass.
  ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, '#1a2440'], [1, '#0d1326']]);
  ctx.fillRect(x, y, w, h);
  // The dark lighthouse, seen from the cottage window.
  ctx.fillStyle = '#05070f';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.62, y + h); ctx.lineTo(x + w * 0.66, y + h * 0.28);
  ctx.lineTo(x + w * 0.74, y + h * 0.28); ctx.lineTo(x + w * 0.78, y + h); ctx.closePath(); ctx.fill();
  ctx.fillRect(x + w * 0.63, y + h * 0.2, w * 0.14, h * 0.09);
  // Rain streaks, deterministic.
  ctx.strokeStyle = 'rgba(180,200,235,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i += 1) {
    const rx = x + rnd() * w;
    const ry = y + ((rnd() * h + t / 22) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 12); ctx.stroke();
  }
  // Window frame.
  ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
}

export function paintCottage(ctx, state, t) {
  paintFloorAndWalls(ctx, 0, 560, lin(ctx, 0, 0, 0, 560, [[0, '#5d4632'], [1, '#4a3626']]), '#6b4f33');
  // Warm firelight from the left.
  ctx.fillStyle = rad(ctx, 90, 430, 10, 420, [[0, 'rgba(255,170,80,0.28)'], [1, 'rgba(255,170,80,0)']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  paintRainOnWindow(ctx, 80, 170, 190, 170, state.seed + 1, t);
  // Fireplace under the mantel: a dark mouth, warm glow, stacked logs.
  ctx.fillStyle = '#2e2115';
  ctx.fillRect(478, 380, 154, 180);
  ctx.fillStyle = '#0d0805';
  ctx.beginPath(); ctx.arc(555, 470, 52, Math.PI, 0); ctx.fill();
  ctx.fillRect(503, 470, 104, 90);
  ctx.fillStyle = rad(ctx, 555, 520, 6, 70, [[0, 'rgba(255,150,60,0.55)'], [1, 'rgba(255,150,60,0)']]);
  ctx.fillRect(480, 440, 150, 120);
  ctx.fillStyle = '#5a3a22';
  ctx.save(); ctx.translate(555, 535); ctx.rotate(0.2); ctx.fillRect(-34, -6, 68, 12); ctx.restore();
  ctx.save(); ctx.translate(555, 545); ctx.rotate(-0.15); ctx.fillRect(-30, -6, 60, 12); ctx.restore();
  ctx.fillStyle = '#ff9a3a';
  ctx.beginPath(); ctx.moveTo(555, 512); ctx.quadraticCurveTo(568, 532, 555, 546); ctx.quadraticCurveTo(542, 532, 555, 512); ctx.fill();
  // Two small framed pictures on the wall, for warmth.
  ctx.fillStyle = '#3a2c1e'; ctx.fillRect(330, 200, 70, 56);
  ctx.fillStyle = '#7a9a8a'; ctx.fillRect(336, 206, 58, 44);
  ctx.fillStyle = '#3a2c1e'; ctx.fillRect(680, 180, 60, 48);
  ctx.fillStyle = '#c9a13a'; ctx.fillRect(685, 185, 50, 38);
  ctx.fillStyle = '#8a3a2e'; ctx.beginPath(); ctx.arc(710, 204, 10, 0, Math.PI * 2); ctx.fill();
  // Mantel with pipe + photograph.
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(470, 330, 170, 14);
  ctx.fillStyle = '#2e2115';
  ctx.fillRect(478, 344, 8, 40); ctx.fillRect(624, 344, 8, 40);
  if (!hasFlag(state, 'pipeTaken') && state.inventory.includes('pipe') === false) {
    // The pipe itself is painted at the end of this function, on top.
  }
  // Photograph on the mantel.
  ctx.fillStyle = '#d9c9a8'; ctx.fillRect(590, 286, 34, 44);
  ctx.fillStyle = '#7a6a4a'; ctx.fillRect(594, 290, 26, 36);
  ctx.fillStyle = '#2e2a24'; ctx.beginPath(); ctx.arc(607, 306, 7, 0, Math.PI * 2); ctx.fill();
  // Shelf with oil can and jars.
  ctx.fillStyle = '#3d2c1e'; ctx.fillRect(950, 420, 220, 12);
  ctx.fillStyle = '#2e2115'; ctx.fillRect(958, 432, 8, 30); ctx.fillRect(1154, 432, 8, 30);
  if (!state.inventory.includes('oil')) {
    ctx.fillStyle = '#8a2f22';
    rr(ctx, 985, 356, 52, 64, 8); ctx.fill();
    ctx.fillStyle = '#c9a13a'; ctx.fillRect(1024, 340, 26, 14);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(992, 380, 38, 18);
  }
  ctx.fillStyle = '#4a6b4a'; ctx.beginPath(); ctx.arc(1100, 396, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2a'; ctx.beginPath(); ctx.arc(1140, 400, 14, 0, Math.PI * 2); ctx.fill();
  // Workbench + stuck drawer.
  ctx.fillStyle = '#54382a'; ctx.fillRect(690, 440, 210, 16);
  ctx.fillStyle = '#3d2a1e'; ctx.fillRect(700, 456, 14, 100); ctx.fillRect(876, 456, 14, 100);
  ctx.fillStyle = '#4a3222';
  rr(ctx, 700, 330, 190, 104, 6); ctx.fill();
  ctx.strokeStyle = '#2e2115'; ctx.lineWidth = 3; rr(ctx, 700, 330, 190, 104, 6); ctx.stroke();
  ctx.fillStyle = '#c9a13a'; ctx.fillRect(780, 376, 30, 8);
  if (hasFlag(state, 'drawerOpen')) {
    ctx.fillStyle = '#5d3f28'; ctx.fillRect(704, 336, 182, 40);
    if (!state.inventory.includes('rag')) {
      ctx.fillStyle = '#c9b896'; ctx.fillRect(740, 348, 60, 20);
    }
  }
  // Table with matchbox.
  ctx.fillStyle = '#54382a';
  ctx.beginPath(); ctx.ellipse(400, 500, 90, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(330, 496, 12, 60); ctx.fillRect(458, 496, 12, 60);
  if (!state.inventory.includes('matches')) {
    ctx.fillStyle = '#b03024'; ctx.fillRect(392, 478, 30, 16);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(392, 478, 30, 6);
  }
  // Braided rug.
  ctx.fillStyle = '#8a3a2e';
  ctx.beginPath(); ctx.ellipse(260, 605, 110, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath(); ctx.ellipse(260, 605, 84, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a3a2e';
  ctx.beginPath(); ctx.ellipse(260, 605, 58, 17, 0, 0, Math.PI * 2); ctx.fill();
  if (!hasFlag(state, 'keyFound')) {
    // The key glints under the rug's lifted corner.
    ctx.fillStyle = '#e8c95a';
    ctx.beginPath(); ctx.arc(330, 588, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Stair door, right side.
  ctx.fillStyle = '#3a2a1c';
  rr(ctx, 1120, 300, 110, 260, 8); ctx.fill();
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 4; rr(ctx, 1120, 300, 110, 260, 8); ctx.stroke();
  ctx.fillStyle = '#c9a13a'; ctx.beginPath(); ctx.arc(1132, 430, 6, 0, Math.PI * 2); ctx.fill();
  if (hasFlag(state, 'stairOpen')) {
    ctx.fillStyle = '#0d0a14';
    rr(ctx, 1128, 308, 94, 244, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,196,90,0.25)';
    ctx.fillRect(1128, 308, 94, 244);
  }
  // Pipe on the mantel, drawn last so it sits on top.
  if (!state.inventory.includes('pipe')) {
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(492, 326); ctx.quadraticCurveTo(516, 306, 536, 318); ctx.stroke();
    ctx.fillStyle = '#3a2415'; ctx.beginPath(); ctx.arc(540, 318, 9, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintStairs(ctx, state, t) {
  paintFloorAndWalls(ctx, 0, 560, lin(ctx, 0, 0, 0, 560, [[0, '#4a4a55'], [1, '#37373f']]), '#3f3a33');
  // Stone blocks.
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2;
  for (let y = 60; y < 560; y += 70) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  for (let x = 120; x < VIEW_W; x += 240) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke();
  }
  // Coast chart.
  ctx.fillStyle = '#d9c9a8'; ctx.fillRect(130, 190, 180, 160);
  ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 3; ctx.strokeRect(130, 190, 180, 160);
  ctx.strokeStyle = '#5a7a8a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(150, 330); ctx.quadraticCurveTo(220, 260, 290, 330); ctx.stroke();
  ctx.fillStyle = '#8a3a2e';
  [[180, 300], [230, 270], [265, 305]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); });
  // Lamp-room door, left.
  ctx.fillStyle = '#3a2a1c';
  rr(ctx, 60, 280, 130, 280, 8); ctx.fill();
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 4; rr(ctx, 60, 280, 130, 280, 8); ctx.stroke();
  ctx.fillStyle = '#c9a13a'; ctx.beginPath(); ctx.arc(172, 420, 6, 0, Math.PI * 2); ctx.fill();
  if (hasFlag(state, 'lampRoomOpen')) {
    ctx.fillStyle = '#0d0a14';
    rr(ctx, 68, 288, 114, 264, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,196,90,0.3)';
    ctx.fillRect(68, 288, 114, 264);
  }
  // Bram stands by the door.
  paintBram(ctx, 620, 560, t);
  // Wall lamp.
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(905, 250, 10, 30);
  ctx.fillStyle = '#d9a441';
  rr(ctx, 880, 280, 60, 80, 6); ctx.fill();
  if (hasFlag(state, 'wallLampLit')) {
    ctx.fillStyle = rad(ctx, 910, 320, 6, 190, [[0, 'rgba(255,196,90,0.5)'], [1, 'rgba(255,196,90,0)']]);
    ctx.fillRect(700, 120, 420, 400);
    ctx.fillStyle = '#ffe9a8';
    rr(ctx, 888, 290, 44, 60, 5); ctx.fill();
  } else {
    ctx.fillStyle = '#6b5a3a';
    rr(ctx, 888, 290, 44, 60, 5); ctx.fill();
  }
  // Dark corner: a nail with the crank, hidden until the lamp burns.
  if (hasFlag(state, 'wallLampLit') && !hasFlag(state, 'crankFound')) {
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1060, 500); ctx.lineTo(1060, 540); ctx.stroke();
    ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(1040, 540); ctx.lineTo(1080, 540); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1080, 540); ctx.lineTo(1080, 570); ctx.stroke();
  }
  // Steps down, right side.
  ctx.fillStyle = '#2e2a24';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(1120 + i * 0, 560 - i * 0, 130, 12);
  }
  ctx.fillStyle = '#4a4038';
  ctx.beginPath(); ctx.moveTo(1120, 650); ctx.lineTo(1250, 650); ctx.lineTo(1250, 560); ctx.lineTo(1180, 560); ctx.closePath(); ctx.fill();
}

export function paintLamp(ctx, state, t) {
  // Night sky through the tall windows, dawn glow on the horizon when lit.
  const lit = hasFlag(state, 'lampLit');
  const sky = lit
    ? lin(ctx, 0, 0, 0, 560, [[0, '#e8a34a'], [0.5, '#c97a5a'], [1, '#3a2a44']])
    : lin(ctx, 0, 0, 0, 560, [[0, '#0d1326'], [1, '#1a2440']]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 560);
  ctx.fillStyle = '#3f3a33';
  ctx.fillRect(0, 560, VIEW_W, 160);
  // Fog window.
  ctx.fillStyle = lin(ctx, 90, 140, 90, 340, [[0, '#232c48'], [1, '#12172a']]);
  ctx.fillRect(90, 140, 180, 200);
  ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 8; ctx.strokeRect(90, 140, 180, 200);
  ctx.beginPath(); ctx.moveTo(180, 140); ctx.lineTo(180, 340); ctx.stroke();
  // Stars (deterministic).
  if (!lit) {
    const rnd = mulberry(state.seed + 5);
    ctx.fillStyle = 'rgba(230,235,255,0.8)';
    for (let i = 0; i < 40; i += 1) {
      ctx.fillRect(300 + rnd() * 900, 30 + rnd() * 220, 2, 2);
    }
  }
  // The great Fresnel lens: concentric prisms around the lamp.
  const cx = 640; const cy = 280;
  const lensClean = hasFlag(state, 'lensCleaned');
  ctx.save();
  ctx.translate(cx, cy);
  for (let ring = 5; ring >= 1; ring -= 1) {
    ctx.strokeStyle = lensClean ? `rgba(190,220,255,${0.25 + ring * 0.1})` : `rgba(150,160,170,${0.12 + ring * 0.05})`;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, ring * 34, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = lensClean ? '#c9d9e8' : '#6b6f75';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 176, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-176, 0); ctx.lineTo(176, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -176); ctx.lineTo(0, 176); ctx.stroke();
  ctx.restore();
  // Light beams when lit.
  if (lit) {
    const flick = 0.75 + Math.sin(t / 240) * 0.08;
    ctx.save();
    ctx.globalAlpha = flick;
    ctx.fillStyle = 'rgba(255,220,140,0.35)';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(VIEW_W, 60); ctx.lineTo(VIEW_W, 420); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(0, 60); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rad(ctx, cx, cy, 10, 260, [[0, 'rgba(255,230,160,0.7)'], [1, 'rgba(255,230,160,0)']]);
    ctx.beginPath(); ctx.arc(cx, cy, 260, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Lamp assembly: brass base, reservoir, wick housing.
  ctx.fillStyle = '#8a6a2a';
  rr(ctx, 500, 500, 280, 60, 10); ctx.fill();
  ctx.fillStyle = '#a8823a';
  rr(ctx, 520, 440, 240, 70, 8); ctx.fill();
  ctx.fillStyle = hasFlag(state, 'lampFilled') ? '#3a2a10' : '#241a08';
  rr(ctx, 540, 452, 200, 40, 6); ctx.fill();
  if (hasFlag(state, 'lampFilled')) {
    ctx.fillStyle = 'rgba(210,160,60,0.85)';
    rr(ctx, 544, 456, 192, 14, 5); ctx.fill();
  }
  // Wick.
  ctx.fillStyle = hasFlag(state, 'wickFitted') ? '#e8e0c8' : '#2e241a';
  ctx.fillRect(632, 420, 16, 26);
  // Flame when lit.
  if (lit) {
    const fl = Math.sin(t / 130) * 4;
    ctx.fillStyle = '#ffdf7a';
    ctx.beginPath();
    ctx.moveTo(640, 396 + fl); ctx.quadraticCurveTo(656, 420, 640, 436);
    ctx.quadraticCurveTo(624, 420, 640, 396 + fl); ctx.fill();
    ctx.fillStyle = '#ff9a3a';
    ctx.beginPath(); ctx.arc(640, 424, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Crank socket + handle.
  ctx.fillStyle = '#5d4a2a';
  rr(ctx, 830, 430, 130, 140, 10); ctx.fill();
  ctx.fillStyle = '#2e241a';
  ctx.beginPath(); ctx.arc(895, 500, 22, 0, Math.PI * 2); ctx.fill();
  if (hasFlag(state, 'crankFitted')) {
    const ang = (state.crankTurns ?? 0) * 1.1;
    ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(895, 500);
    ctx.lineTo(895 + Math.cos(ang) * 44, 500 + Math.sin(ang) * 44); ctx.stroke();
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath(); ctx.arc(895 + Math.cos(ang) * 44, 500 + Math.sin(ang) * 44, 8, 0, Math.PI * 2); ctx.fill();
    // Raise indicator: the lamp climbs with the turns.
    if (hasFlag(state, 'lampRaised')) {
      ctx.fillStyle = '#2e6b6b';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('RAISED', 852, 606);
    } else {
      ctx.fillStyle = '#e8dcc0';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(`${state.crankTurns ?? 0} / 3 turns`, 842, 606);
    }
  }
  // Steps down, right side.
  ctx.fillStyle = '#4a4038';
  ctx.beginPath(); ctx.moveTo(1120, 650); ctx.lineTo(1250, 650); ctx.lineTo(1250, 560); ctx.lineTo(1180, 560); ctx.closePath(); ctx.fill();
}

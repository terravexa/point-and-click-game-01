// render.js — everything the player sees, in one place: the title screen, the
// play screen (painted scene, Mira, hotspots with their glow and labels, the
// dialogue box, the narrator caption, the inventory strip, the HUD) and the
// ending screen. It also draws the custom cursor, so the cursor always says
// what will answer back. Clickable rects are recorded on `uiRects` for input.js.

import { VIEW_W, VIEW_H, ENDINGS } from './config.js';
import { paintMira, paintCottage, paintStairs, paintLamp } from './art.js';
import { paintStrip, slotAt } from './inventory.js';
import { hotspotsFor } from './puzzles.js';
import { clockText, minutesLeftText, hasFlag } from './state.js';
import { isMuted } from './audio.js';

export const uiRects = {
  dialogueOptions: [], // {x,y,w,h,node}
  muteBtn: { x: VIEW_W - 120, y: 14, w: 104, h: 30 },
  startBtn: { x: VIEW_W / 2 - 160, y: 520, w: 320, h: 56 },
  againBtn: { x: VIEW_W / 2 - 160, y: 590, w: 320, h: 56 },
};

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxW) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// --- title ------------------------------------------------------------------

export function paintTitle(ctx, state, t) {
  // A night sea, the dark tower, and one small warm window.
  ctx.fillStyle = '#0b0e1a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, '#131a33');
  g.addColorStop(1, '#0a0d1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 560);
  ctx.fillStyle = '#e8e4da';
  for (let i = 0; i < 60; i += 1) {
    const x = ((i * 173) % 1240) + 20;
    const y = ((i * 97) % 240) + 20;
    ctx.globalAlpha = 0.3 + ((i * 37) % 50) / 100;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // The tower.
  ctx.fillStyle = '#05070f';
  ctx.beginPath();
  ctx.moveTo(560, 560); ctx.lineTo(600, 180); ctx.lineTo(680, 180); ctx.lineTo(720, 560); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0d0f18';
  ctx.fillRect(585, 130, 110, 52);
  ctx.fillStyle = '#ffe9a8';
  ctx.globalAlpha = 0.25 + Math.sin(t / 500) * 0.08;
  ctx.fillRect(592, 138, 96, 36);
  ctx.globalAlpha = 1;
  // Sea.
  ctx.fillStyle = '#101a2e';
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.strokeStyle = 'rgba(180,200,235,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const y = 590 + i * 14;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y + Math.sin(t / 900 + i) * 6, 960, y - Math.sin(t / 700 + i) * 6, VIEW_W, y);
    ctx.stroke();
  }
  // Title block.
  text(ctx, 'MIRA AND THE LAST LAMP', VIEW_W / 2, 300, 'bold 54px Georgia, serif', '#e8dcc0', 'center');
  text(ctx, 'a point and click game', VIEW_W / 2, 336, 'italic 20px Georgia, serif', '#c9a13a', 'center');
  text(ctx, 'The great lamp of Grey Gull has gone dark, and the fog is coming in.', VIEW_W / 2, 400, '18px Georgia, serif', '#b8b0a0', 'center');
  text(ctx, 'Relight it before dawn — oil, wick, crank, and one good match.', VIEW_W / 2, 428, '18px Georgia, serif', '#b8b0a0', 'center');
  // Start button.
  const b = uiRects.startBtn;
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
  text(ctx, 'BEGIN THE NIGHT', VIEW_W / 2, b.y + 37, 'bold 20px Georgia, serif', '#241a12', 'center');
  text(ctx, 'Click things to walk to them and use them. Click an item in your pack, then click the world, to use it.', VIEW_W / 2, 620, '15px Georgia, serif', '#8a7a5a', 'center');
  text(ctx, 'M opens the mute. H toggles hotspot labels. Esc closes a conversation.', VIEW_W / 2, 644, '15px Georgia, serif', '#8a7a5a', 'center');
}

// --- play -------------------------------------------------------------------

function paintHotspots(ctx, state, mouse, showLabels) {
  const now = performance.now();
  for (const h of hotspotsFor(state)) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const hovered = mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h;
    const pulse = 0.35 + Math.sin(now / 400) * 0.12;
    // A soft gold glow, so a hotspot always looks usable. In shot mode the
    // outline stays thin and solid (a debug-looking dash would shout); on
    // hover it firms up into a dashed frame.
    ctx.save();
    if (hovered) {
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#e8c95a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.roundRect(h.x, h.y, h.w, h.h, 10); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.16;
    } else {
      ctx.globalAlpha = showLabels ? 0.55 : pulse;
      ctx.strokeStyle = '#e8c95a';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(h.x, h.y, h.w, h.h, 10); ctx.stroke();
      ctx.globalAlpha = showLabels ? 0.05 : 0.07;
    }
    ctx.fillStyle = '#e8c95a';
    ctx.beginPath(); ctx.roundRect(h.x, h.y, h.w, h.h, 10); ctx.fill();
    ctx.restore();
    // A small sparkle at the hotspot's centre.
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(cx, cy, hovered ? 4 : 3, 0, Math.PI * 2); ctx.fill();
    // Label: always in shot mode, on hover, or when H is held.
    if (showLabels || hovered) {
      const label = `${h.verb(state)}: ${h.label(state)}`;
      ctx.font = 'bold 14px Georgia, serif';
      const w = ctx.measureText(label).width + 18;
      const lx = Math.max(8, Math.min(VIEW_W - w - 8, cx - w / 2));
      const ly = Math.max(8, h.y - 30);
      ctx.fillStyle = 'rgba(20,16,10,0.88)';
      ctx.beginPath(); ctx.roundRect(lx, ly, w, 24, 6); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 9, ly + 17);
    }
  }
}

function paintDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  // Measure the line first so the box hugs its content and leaves the scene
  // — and the characters — visible below it.
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, d.line, 952);
  const boxH = 62 + lines.length * 24 + 12 + d.options.length * 32 + 18;
  const box = { x: 140, y: 60, w: 1000, h: Math.min(boxH, 250) };
  ctx.fillStyle = 'rgba(16,12,8,0.94)';
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.fill();
  ctx.strokeStyle = '#c9a13a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.stroke();
  text(ctx, d.speaker.toUpperCase(), box.x + 24, box.y + 34, 'bold 15px Georgia, serif', '#c9a13a');
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#f2ead8';
  ctx.textAlign = 'left';
  lines.forEach((ln, i) => ctx.fillText(ln, box.x + 24, box.y + 62 + i * 24));
  // Options.
  uiRects.dialogueOptions = [];
  const optY0 = box.y + 62 + lines.length * 24 + 12;
  d.options.forEach((opt, i) => {
    const oy = optY0 + i * 32;
    if (oy + 26 > box.y + box.h - 8) return;
    ctx.font = '16px Georgia, serif';
    const w = ctx.measureText(opt.label).width + 24;
    ctx.fillStyle = '#2e4a4a';
    ctx.beginPath(); ctx.roundRect(box.x + 24, oy, w, 26, 6); ctx.fill();
    ctx.strokeStyle = '#5d8a8a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(box.x + 24, oy, w, 26, 6); ctx.stroke();
    ctx.fillStyle = '#e8f2f2';
    ctx.textAlign = 'left';
    ctx.fillText(opt.label, box.x + 36, oy + 18);
    uiRects.dialogueOptions.push({ x: box.x + 24, y: oy, w, h: 26, opt });
  });
}

function paintCaption(ctx, state) {
  if (!state.caption || performance.now() > state.captionUntil) return;
  ctx.font = 'italic 18px Georgia, serif';
  const w = Math.min(VIEW_W - 80, ctx.measureText(state.caption).width + 28);
  const x = (VIEW_W - w) / 2;
  const y = 596;
  ctx.fillStyle = 'rgba(16,12,8,0.88)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 32, 8); ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.textAlign = 'center';
  ctx.fillText(state.caption, VIEW_W / 2, y + 22);
}

function paintHud(ctx, state) {
  // Top bar: scene name, dawn clock, score, mute.
  ctx.fillStyle = 'rgba(12,10,16,0.72)';
  ctx.fillRect(0, 0, VIEW_W, 52);
  const sceneName = { cottage: "The Keeper's Cottage", stairs: 'The Spiral Stair', lamp: 'The Lamp Room' }[state.scene];
  text(ctx, sceneName, 20, 33, 'bold 17px Georgia, serif', '#e8dcc0');
  text(ctx, `Night ${clockText(state)}  ·  ${minutesLeftText(state)}`, VIEW_W / 2, 33, '17px Georgia, serif', '#c9a13a', 'center');
  text(ctx, `Score ${state.score}`, VIEW_W - 150, 33, '17px Georgia, serif', '#e8dcc0', 'right');
  const m = uiRects.muteBtn;
  ctx.fillStyle = '#33261a';
  ctx.beginPath(); ctx.roundRect(m.x, m.y, m.w, m.h, 6); ctx.fill();
  ctx.strokeStyle = '#5d4a30'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(m.x, m.y, m.w, m.h, 6); ctx.stroke();
  text(ctx, isMuted() ? 'Sound: off (M)' : 'Sound: on (M)', m.x + m.w / 2, m.y + 20, '13px Georgia, serif', '#e8dcc0', 'center');
}

export function paintPlay(ctx, state, mouse, showLabels, t) {
  const paint = { cottage: paintCottage, stairs: paintStairs, lamp: paintLamp }[state.scene];
  paint(ctx, state, t);
  // Mira walks the floor line of the scene.
  paintMira(ctx, state.mira.x, state.mira.y, state.mira.face, state.mira.walking, t, hasFlag(state, 'wallLampLit') || state.scene === 'lamp');
  paintHotspots(ctx, state, mouse, showLabels || state.shotMode);
  paintCaption(ctx, state);
  paintDialogue(ctx, state);
  paintStrip(ctx, state, slotAt(state, mouse.x, mouse.y));
  paintHud(ctx, state);
}

// --- ending -----------------------------------------------------------------

export function paintEnding(ctx, state, t) {
  const end = ENDINGS[state.ending] ?? ENDINGS.dark;
  const lit = state.ending !== 'dark';
  ctx.fillStyle = lit ? '#2a1f33' : '#0b0e1a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (lit) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#e8a34a');
    g.addColorStop(0.55, '#8a5a4a');
    g.addColorStop(1, '#2a1f33');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // The tower, lit at last, throwing its beam across the dawn.
    ctx.fillStyle = '#1a1420';
    ctx.beginPath();
    ctx.moveTo(560, 560); ctx.lineTo(600, 180); ctx.lineTo(680, 180); ctx.lineTo(720, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(592, 138, 96, 36);
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffdf7a';
    ctx.beginPath(); ctx.moveTo(640, 156); ctx.lineTo(VIEW_W, 60); ctx.lineTo(VIEW_W, 300); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(640, 156); ctx.lineTo(0, 60); ctx.lineTo(0, 300); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#101a2e';
    ctx.fillRect(0, 560, VIEW_W, 160);
  }
  text(ctx, end.title, VIEW_W / 2, 300, 'bold 46px Georgia, serif', '#f2ead8', 'center');
  text(ctx, end.line, VIEW_W / 2, 344, 'italic 20px Georgia, serif', '#e8dcc0', 'center');
  text(ctx, `Final score: ${state.score}  ·  Puzzles solved: ${state.solved.length} of 11  ·  Night ended ${clockText(state)}`, VIEW_W / 2, 392, '18px Georgia, serif', '#c9a13a', 'center');
  // The night's journal, newest first.
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#b8b0a0';
  ctx.textAlign = 'center';
  state.journal.slice(0, 6).forEach((line, i) => {
    ctx.fillText(`— ${line}`, VIEW_W / 2, 436 + i * 22);
  });
  const b = uiRects.againBtn;
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
  text(ctx, 'PLAY AGAIN', VIEW_W / 2, b.y + 37, 'bold 20px Georgia, serif', '#241a12', 'center');
  void t;
}

// --- cursor -----------------------------------------------------------------

// The cursor is drawn by the game, never the OS: a small brass pointer and,
// over a hotspot, the verb that will answer back ("Take: Oil Can").
export function paintCursor(ctx, state, mouse) {
  if (state.screen !== 'play') return;
  let label = '';
  let hotspot = null;
  for (const h of hotspotsFor(state)) {
    if (mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h) {
      hotspot = h;
      break;
    }
  }
  const slot = slotAt(state, mouse.x, mouse.y);
  if (hotspot) {
    label = state.selected
      ? `Use ${state.selected} on ${hotspot.label(state)}`
      : `${hotspot.verb(state)}: ${hotspot.label(state)}`;
  } else if (slot >= 0) {
    label = state.selected === state.inventory[slot] ? 'Put away' : `Take ${state.inventory[slot]}`;
  } else if (state.selected) {
    label = `Using: ${state.selected} — click the world, or the pack to put it away`;
  }
  ctx.save();
  ctx.translate(mouse.x, mouse.y);
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 18); ctx.lineTo(5, 13); ctx.lineTo(9, 21); ctx.lineTo(12, 19); ctx.lineTo(8, 11); ctx.lineTo(14, 11); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 1; ctx.stroke();
  if (label) {
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(20,16,10,0.92)';
    ctx.beginPath(); ctx.roundRect(16, 4, w, 22, 5); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(label, 24, 19);
  }
  ctx.restore();
}

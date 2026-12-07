// input.js — mouse and keyboard for Mira and the Last Lamp. A click on a
// hotspot does not act at once: Mira walks there first, and the action runs
// when she arrives (main.js owns the walk). A click on an inventory slot
// picks the item up; the next click on the world uses it there. Dialogue is
// modal while it is open. Keyboard: M mute, H hotspot labels, Esc close.

import { hotspotsFor } from './puzzles.js';
import { slotAt } from './inventory.js';
import { uiRects } from './render.js';
import { toggleMute, unlockAudio, sfxClick } from './audio.js';
import { spendMinutes } from './state.js';
import { COST } from './config.js';

function toGameCoords(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * 1280,
    y: ((clientY - r.top) / r.height) * 720,
  };
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function attachInput(canvas, state, api) {
  state.mouse = { x: 640, y: 360 };
  state.showLabels = false;

  canvas.addEventListener('mousemove', (e) => {
    state.mouse = toGameCoords(canvas, e.clientX, e.clientY);
  });

  canvas.addEventListener('click', (e) => {
    unlockAudio();
    const p = toGameCoords(canvas, e.clientX, e.clientY);
    state.mouse = p;

    // Mute is always clickable.
    if (state.screen === 'play' && inside(p, uiRects.muteBtn)) {
      toggleMute();
      sfxClick();
      return;
    }

    if (state.screen === 'title') {
      if (inside(p, uiRects.startBtn)) {
        sfxClick();
        api.start();
      }
      return;
    }
    if (state.screen === 'ending') {
      if (inside(p, uiRects.againBtn)) {
        sfxClick();
        api.restart();
      }
      return;
    }

    // Dialogue open: options first, anything else closes it.
    if (state.dialogue) {
      for (const o of uiRects.dialogueOptions) {
        if (inside(p, o)) {
          sfxClick();
          api.chooseOption(o.opt);
          return;
        }
      }
      state.dialogue = null;
      return;
    }

    // Inventory strip: pick an item up, or put it back down.
    const slot = slotAt(state, p.x, p.y);
    if (slot >= 0) {
      const id = state.inventory[slot];
      state.selected = state.selected === id ? null : id;
      sfxClick();
      return;
    }

    // A hotspot: walk there, then act (with the selected item, if any).
    for (const h of hotspotsFor(state)) {
      if (inside(p, h)) {
        state.pending = { hotspot: h, item: state.selected };
        state.selected = null;
        state.mira.targetX = h.at;
        state.mira.walking = true;
        state.mira.face = h.at >= state.mira.x ? 1 : -1;
        return;
      }
    }

    // Empty floor: just walk.
    if (p.y > 480 && p.y < 640) {
      state.mira.targetX = Math.max(60, Math.min(1220, p.x));
      state.mira.walking = true;
      state.mira.face = state.mira.targetX >= state.mira.x ? 1 : -1;
      state.pending = null;
      spendMinutes(state, COST.walk);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') toggleMute();
    if (e.key === 'h' || e.key === 'H') state.showLabels = !state.showLabels;
    if (e.key === 'Escape') {
      state.dialogue = null;
      state.selected = null;
    }
    if (e.key === 'Enter' && state.screen === 'title') api.start();
  });
}

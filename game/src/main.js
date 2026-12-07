// main.js — boot and the game loop for Mira and the Last Lamp. The loop moves
// Mira toward her walk target (260 px/s), runs a pending hotspot action when
// she arrives, watches the dawn clock, and paints title / play / ending.
// Test hooks: window.__game (the state), window.__screen, window.__shotReady.

import { VIEW_W, VIEW_H, DEFAULT_SEED } from './config.js';
import { newState, setFlag, say, log } from './state.js';
import { BRAM } from './dialogue.js';
import { attachInput } from './input.js';
import { paintTitle, paintPlay, paintEnding, paintCursor, uiRects } from './render.js';
import { applyShot } from './shots.js';
import { unlockAudio, sfxStep } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? DEFAULT_SEED) || DEFAULT_SEED;
let state = newState(seed);
state.mouse = { x: 640, y: 360 };

// Reset the same state object in place (input.js closes over it).
function resetState() {
  const fresh = newState(seed);
  const mouse = state.mouse;
  const showLabels = state.showLabels;
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, fresh);
  state.mouse = mouse;
  state.showLabels = showLabels;
}

const api = {
  start() {
    unlockAudio();
    state.screen = 'play';
    say(state, 'Six hours to dawn. The cottage smells of oil and rain — start with what is here.', 6000);
    log(state, 'The night began in the cottage.');
  },
  restart() {
    resetState();
    state.screen = 'title';
  },
  chooseOption(opt) {
    if (opt.act) setFlag(state, opt.act);
    if (opt.goto) {
      state.dialogue = BRAM[opt.goto];
    } else {
      state.dialogue = null;
    }
  },
};

attachInput(canvas, state, api);

const staged = applyShot(state, params);

const WALK_SPEED = 260; // px per second
let lastStepAt = 0;
let lastT = performance.now();

function tick(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;

  if (state.screen === 'play' && !state.dialogue) {
    // Walk Mira toward her target, then run the pending action on arrival.
    const m = state.mira;
    if (m.targetX !== null && m.targetX !== undefined) {
      const dx = m.targetX - m.x;
      const step = WALK_SPEED * dt;
      if (Math.abs(dx) <= step) {
        m.x = m.targetX;
        m.targetX = null;
        m.walking = false;
        if (state.pending) {
          const { hotspot, item } = state.pending;
          state.pending = null;
          hotspot.use(state, item);
          checkDawn();
        }
      } else {
        m.x += Math.sign(dx) * step;
        m.walking = true;
        m.face = dx >= 0 ? 1 : -1;
        if (now - lastStepAt > 320) {
          lastStepAt = now;
          sfxStep();
        }
      }
    }
  }

  // Paint.
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') paintTitle(ctx, state, now);
  else if (state.screen === 'ending') paintEnding(ctx, state, now);
  else paintPlay(ctx, state, state.mouse, state.showLabels, now);
  paintCursor(ctx, state, state.mouse);

  if (!window.__shotReady) window.__shotReady = staged || state.screen === 'title';
  requestAnimationFrame(tick);
}

function checkDawn() {
  if (state.screen !== 'play') return;
  if (state.minutesLeft <= 0 && state.ending === null) {
    state.ending = 'dark';
    state.screen = 'ending';
    log(state, 'Dawn came, and the tower stayed dark.');
  }
}

// Test hooks for the headless play-test.
window.__game = state;
window.__ui = uiRects;
Object.defineProperty(window, '__screen', { get: () => state.screen });
window.__shotReady = false;

requestAnimationFrame(tick);

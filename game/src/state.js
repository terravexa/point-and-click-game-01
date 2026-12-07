// state.js — the whole game state in one plain object, plus the small helpers
// that change it: inventory, flags, the dawn clock and the score. Nothing here
// draws or listens; render.js reads this, puzzles.js writes through it.

import { DAWN_MINUTES, SCORE } from './config.js';

export function newState(seed) {
  return {
    seed,
    screen: 'title',          // title | play | ending
    scene: 'cottage',         // cottage | stairs | lamp
    // Mira's position on the floor line of the current scene.
    mira: { x: 640, y: 470, targetX: null, walking: false, face: 1 },
    inventory: [],            // item ids, in the order taken
    selected: null,           // item id chosen to use on a hotspot, or null
    flags: {},                // one boolean per solved step / memory
    minutesLeft: DAWN_MINUTES,
    score: 0,
    solved: [],               // score keys, in the order solved
    // Dialogue: { speaker, line, options: [{label, next}] } or null.
    dialogue: null,
    // A one-line narrator caption shown under the scene (examines, results).
    caption: '',
    captionUntil: 0,
    // Ending record once the game ends.
    ending: null,
    // Shot staging (set by shots.js): forces hotspot labels visible, etc.
    shotMode: false,
    // Log of what happened, newest first — used by the ending screen.
    journal: [],
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

export function setFlag(state, key) {
  state.flags[key] = true;
}

export function hasFlag(state, key) {
  return state.flags[key] === true;
}

// Award a scored step once; returns true only the first time.
export function award(state, key) {
  if (state.solved.includes(key)) return false;
  state.solved.push(key);
  state.score += SCORE[key] ?? 0;
  return true;
}

export function spendMinutes(state, n) {
  state.minutesLeft = Math.max(0, state.minutesLeft - n);
}

export function say(state, line, ms = 4200) {
  state.caption = line;
  state.captionUntil = performance.now() + ms;
}

export function log(state, line) {
  state.journal.unshift(line);
  if (state.journal.length > 12) state.journal.length = 12;
}

// The dawn clock as "02:14" — the night runs 00:00 to 06:00.
export function clockText(state) {
  const used = DAWN_MINUTES - state.minutesLeft;
  const hh = Math.floor(used / 60);
  const mm = used % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function minutesLeftText(state) {
  const h = Math.floor(state.minutesLeft / 60);
  const m = state.minutesLeft % 60;
  return h > 0 ? `${h}h ${m}m to dawn` : `${m}m to dawn`;
}

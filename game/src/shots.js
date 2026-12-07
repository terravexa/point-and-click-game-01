// shots.js — screenshot staging for the maker's own screenshots (shots.json).
// `?shot=cover|stairs|lamp|dawn` puts the game into a real, playable state
// that shows the game at its best: the cover shows the cottage with Mira, a
// dialogue line, two items in the pack and every hotspot labelled. Nothing
// here is a mock render: each staged state is reachable by playing.

import { BRAM } from './dialogue.js';
import { setFlag, giveItem, award, say } from './state.js';

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  state.shotMode = true;

  if (shot === 'cover') {
    state.screen = 'play';
    state.scene = 'cottage';
    state.mira.x = 500;
    giveItem(state, 'oil');
    giveItem(state, 'matches');
    state.dialogue = {
      speaker: 'Mira',
      line: 'The lamp is dark, the fog is coming in, and dawn is six hours away. Oil, wick, crank, match — in that order.',
      options: [{ label: 'Get to work.', goto: null }],
    };
    return true;
  }

  if (shot === 'stairs') {
    state.screen = 'play';
    state.scene = 'stairs';
    state.mira.x = 420;
    setFlag(state, 'stairOpen');
    giveItem(state, 'oil');
    giveItem(state, 'matches');
    giveItem(state, 'pipe');
    giveItem(state, 'wick');
    state.dialogue = BRAM.needs;
    return true;
  }

  if (shot === 'lamp') {
    state.screen = 'play';
    state.scene = 'lamp';
    state.mira.x = 420;
    setFlag(state, 'stairOpen');
    setFlag(state, 'lampRoomOpen');
    setFlag(state, 'lampFilled');
    setFlag(state, 'wickFitted');
    setFlag(state, 'crankFitted');
    state.crankTurns = 2;
    giveItem(state, 'matches');
    giveItem(state, 'rag');
    say(state, 'Two turns done — one more, and the lamp rises into the lens.', 999999);
    return true;
  }

  if (shot === 'dawn') {
    state.screen = 'ending';
    state.ending = 'dawnkeeper';
    for (const k of ['keyFound', 'doorUnlocked', 'pipeGiven', 'wickReceived', 'wallLampLit', 'crankFound', 'lampFilled', 'wickFitted', 'lampRaised', 'lampLit', 'lensCleaned']) {
      award(state, k);
      setFlag(state, k === 'lensCleaned' ? 'lensCleaned' : k);
    }
    setFlag(state, 'lampLit');
    state.minutesLeft = 96;
    state.journal = [
      'The lamp is lit. Grey Gull shines again.',
      'Cleaned the great lens.',
      'Raised the lamp into the lens.',
      'Fitted the fresh wick.',
      'Filled the lamp with oil.',
      'Found the crank handle.',
    ];
    return true;
  }

  return false;
}

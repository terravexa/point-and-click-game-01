// dialogue.js — every spoken line in the game, and Bram's memory. The old
// keeper remembers what Mira did: whether she brought his pipe, whether he
// already gave her the spare wick, whether she asked about the lamp. His
// answers change with those flags, so the scene is worth re-reading.

import { hasFlag } from './state.js';

// A dialogue node: { speaker, line, options: [{ label, say?, goto?, act? }] }.
// `act` names a state change puzzles.js performs when the option is chosen.
export const BRAM = {
  first: {
    speaker: 'Bram',
    line: 'Mira. The lamp went dark an hour ago, and the fog is coming in thick. The ships out there are sailing blind.',
    options: [
      { label: '"What do I need to relight it?"', goto: 'needs' },
      { label: '"You look tired, Bram."', goto: 'tired' },
      { label: 'Leave him to his watch.', goto: null },
    ],
  },
  needs: {
    speaker: 'Bram',
    line: 'Oil first — the lamp drinks a full can. Then a fresh wick; the old one is burnt to a stump. Then crank her up slow, and strike a match. No shortcuts, girl.',
    options: [
      { label: '"Where is a fresh wick?"', goto: 'wick' },
      { label: '"What about the crank?"', goto: 'crank' },
      { label: 'Nod and get to work.', goto: null },
    ],
  },
  tired: {
    speaker: 'Bram',
    line: 'Forty years I kept this light, and my knees kept the score. You are the keeper now, Mira. Not tomorrow. Tonight.',
    options: [
      { label: '"What do I need to relight it?"', goto: 'needs' },
      { label: 'Leave him to his watch.', goto: null },
    ],
  },
  wick: {
    speaker: 'Bram',
    line: 'I keep a spare wick in my coat... but my hands shake too much to climb. Bring me my pipe from the cottage mantel — a man thinks better with his pipe — and the wick is yours.',
    options: [
      { label: '"I will fetch your pipe."', goto: null, act: 'askedWick' },
      { label: '"What about the crank?"', goto: 'crank' },
    ],
  },
  crank: {
    speaker: 'Bram',
    line: 'The crank handle? It hangs by the wall lamp on this landing. Dark corner, mind — light the wall lamp first or you will grope all night.',
    options: [
      { label: '"Where is a fresh wick?"', goto: 'wick' },
      { label: 'Nod and get to work.', goto: null },
    ],
  },
  pipeThanks: {
    speaker: 'Bram',
    line: 'Ah — my pipe! You remembered an old man. Here: the spare wick, braided tight. And take the stair key back — no, keep it. The lamp room is open to you now.',
    options: [
      { label: '"Thank you, Bram."', goto: null, act: 'gavePipe' },
    ],
  },
  afterPipe: {
    speaker: 'Bram',
    line: 'Oil, wick, crank, match — in that order, and slow on the crank. The lens likes a clean rag too, if you have the minutes. Go on, girl. The fog will not wait.',
    options: [
      { label: '"I will light it, Bram."', goto: null },
      { label: '"Tell me about the storm."', goto: 'storm' },
    ],
  },
  storm: {
    speaker: 'Bram',
    line: 'Worst fog in twenty years, they say. Three ships passed Grey Gull last night, and every one of them trusted my light. Tonight they trust yours.',
    options: [
      { label: '"I will not let them down."', goto: null },
    ],
  },
  noPipe: {
    speaker: 'Bram',
    line: 'My pipe, Mira. On the cottage mantel, where I left it this morning. A trade, then: pipe for wick. An old man has his prices.',
    options: [
      { label: '"I will fetch it."', goto: null },
    ],
  },
};

// Pick Bram's opening node from what he remembers.
export function bramOpening(state) {
  if (hasFlag(state, 'gavePipe')) return 'afterPipe';
  if (hasFlag(state, 'askedWick')) return 'noPipe';
  return 'first';
}

// Mira's own lines, spoken by the narrator when she examines things.
export const EXAMINE = {
  cottageWindow: 'Rain hammers the glass. Out past the breakwater, the lighthouse stands dark against the fog.',
  cottageRug: 'A braided rug, worn thin where Bram paces. Something small and hard is caught under one corner.',
  cottageDrawer: 'The workbench drawer is stuck fast — the wood swelled in the damp. It will not budge by hand.',
  cottageShelf: 'Shelves of oil, rags and spare parts. Everything a keeper needs, if you know where to look.',
  cottageMantel: "Bram's pipe rests on the mantel, beside a photograph of a younger keeper and a taller tower.",
  cottageDoor: 'The door to the spiral stair. It is locked, and the keyhole is old brass.',
  stairsChart: 'A chart of the coast, pricked with pins: every wreck Grey Gull ever failed to save. Three pins. Three names.',
  stairsWallLamp: 'A small wall lamp, unlit. The corner beyond it is pitch dark.',
  stairsDarkCorner: 'Too dark to see. Something metal glints, just out of reach.',
  stairsDoor: 'The lamp-room door. Heavy oak, iron-bound. Bram holds the only other key.',
  lampLens: 'The great Fresnel lens — prisms of glass, taller than Mira. It is filmed with salt and soot.',
  lampAssembly: 'The lamp assembly: an empty oil reservoir, a burnt wick stump, and a crank socket waiting for its handle.',
  lampCrankSocket: 'A square socket in the lamp base. It wants a crank handle.',
  lampLever: 'A brass lever, stiff with disuse. It raises and lowers the lamp — once the crank is in.',
  lampWindow: 'From up here the whole coast is fog. Somewhere out there, ships are waiting for a light.',
};

export const NARRATOR = {
  needKey: 'Locked. The keyhole is old brass — I need the key for it.',
  needOil: 'The reservoir is dry as bone. It needs oil first.',
  needWick: 'The old wick is burnt to a stump. It needs a fresh wick.',
  needCrank: 'The socket is empty. I need the crank handle.',
  needRaise: 'The lamp sits too low in its housing. I must crank it up first.',
  needMatch: 'Everything is ready. One match, and the night changes.',
  wickFrayed: 'The old wick sputters and dies. Bram was right — it needs a fresh one.',
  lensClean: 'The lens shines like a held breath. Thirty miles of light, at least.',
};

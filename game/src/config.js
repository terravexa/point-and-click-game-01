// config.js — the constants of Mira and the Last Lamp: canvas size, the dawn
// clock, the item catalogue and the tuning of every puzzle's cost in minutes.
// No game logic lives here, only the numbers and names the other files share.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The night lasts 360 in-game minutes (6 hours). Every action spends minutes;
// when the clock reaches zero, dawn arrives and the game ends unlit.
export const DAWN_MINUTES = 360;
export const COST = { walk: 2, examine: 2, take: 5, use: 8, talk: 10, crank: 6 };

// Item catalogue. Each item carries its inventory name, a one-line description
// and the key of the tiny canvas icon inventory.js draws for it.
export const ITEMS = {
  oil:    { name: 'Oil Can',      desc: 'Heavy with lamp oil. Smells of the sea.', icon: 'oil' },
  matches:{ name: 'Matches',     desc: 'A box of long storm matches.', icon: 'matches' },
  pipe:   { name: "Bram's Pipe", desc: 'Carved briar, still warm from his pocket.', icon: 'pipe' },
  key:    { name: 'Brass Key',   desc: 'Small, green at the edges, warm to the touch.', icon: 'key' },
  wick:   { name: 'Fresh Wick',  desc: 'Clean cotton wick, braided tight.', icon: 'wick' },
  crank:  { name: 'Crank Handle',desc: 'Iron handle, fits a square socket.', icon: 'crank' },
  rag:    { name: 'Soft Rag',    desc: 'For polishing glass without scratching.', icon: 'rag' },
  lamp:   { name: 'Lit Lamp',    desc: 'The lamp burns steady and gold.', icon: 'lamp' },
};

// Scene ids in the order the story visits them.
export const SCENES = ['cottage', 'stairs', 'lamp'];

// Score: each solved puzzle and the two optional graces.
export const SCORE = {
  keyFound: 10, doorUnlocked: 10, pipeGiven: 10, wickReceived: 10,
  wallLampLit: 10, crankFound: 10, lampFilled: 15, wickFitted: 10,
  lampRaised: 10, lampLit: 25, lensCleaned: 15,
};
export const ENDINGS = {
  dawnkeeper: { minScore: 130, title: 'DAWNKEEPER', line: 'The light is perfect. The ships will see Grey Gull for thirty miles.' },
  lit:        { minScore: 60,  title: 'THE LIGHT RETURNS', line: 'The lamp burns. It is enough — tonight, it is enough.' },
  dark:       { minScore: 0,   title: 'DAWN CAME DARK', line: 'The sun rose on a dark tower. Mira will try again tomorrow.' },
};

// Deterministic ambience: the same seed always draws the same rain and dust.
export const DEFAULT_SEED = 7;

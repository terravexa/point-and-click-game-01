// puzzles.js — every hotspot in every scene, and what happens when Mira uses
// it, with or without an item in hand. This is the puzzle chain, in order:
//   rug -> brass key -> stair door; shelf -> oil; mantel -> pipe; table -> matches
//   Bram + pipe -> fresh wick + lamp-room door; matches + wall lamp -> crank
//   lamp: oil -> wick -> crank (x3) -> match -> the light returns.
// The lens + rag is an optional grace for the best ending.

import { EXAMINE, NARRATOR, BRAM, bramOpening } from './dialogue.js';
import {
  hasItem, giveItem, takeItem, hasFlag, setFlag, award,
  spendMinutes, say, log,
} from './state.js';
import { COST, ENDINGS } from './config.js';
import { sfxPickup, sfxSolve, sfxError, sfxMatch, sfxLampLit } from './audio.js';

// A hotspot: { id, x, y, w, h, at, label, verb, visible, use }.
// x/y/w/h is the clickable box; `at` is where Mira walks to before acting.
// `use(state, itemId|null)` performs the action and returns nothing; it says
// its own lines. `visible` hides a hotspot until its moment comes.
function hs(o) {
  return { visible: () => true, verb: () => 'Look', ...o };
}

export const HOTSPOTS = {
  cottage: [
    hs({
      id: 'rug', x: 150, y: 560, w: 220, h: 90, at: 260,
      label: () => 'Braided rug', verb: () => 'Lift',
      use(state) {
        spendMinutes(state, COST.examine);
        if (!hasFlag(state, 'keyFound')) {
          setFlag(state, 'keyFound');
          giveItem(state, 'key');
          award(state, 'keyFound');
          sfxPickup();
          say(state, 'Under the rug — a small brass key! It fits the stair door, surely.');
          log(state, 'Found the brass key under the rug.');
        } else {
          say(state, EXAMINE.cottageRug);
        }
      },
    }),
    hs({
      id: 'drawer', x: 690, y: 330, w: 210, h: 110, at: 780,
      label: (state) => (hasFlag(state, 'drawerOpen') ? 'Open drawer' : 'Stuck drawer'),
      verb: (state) => (hasFlag(state, 'drawerOpen') ? 'Take' : 'Look'),
      use(state, item) {
        if (hasFlag(state, 'drawerOpen')) {
          if (!hasItem(state, 'rag')) {
            spendMinutes(state, COST.take);
            giveItem(state, 'rag');
            sfxPickup();
            say(state, 'Inside the drawer: a soft rag, folded neat. Perfect for the lens.');
            log(state, 'Took the soft rag from the drawer.');
          } else {
            say(state, 'The drawer is empty now, save for dust and old wick stubs.');
          }
          return;
        }
        if (item === 'oil') {
          spendMinutes(state, COST.use);
          setFlag(state, 'drawerOpen');
          sfxSolve();
          say(state, 'A drop of oil on the runners — the drawer slides open with a sigh.');
          log(state, 'Oiled the stuck drawer open.');
        } else {
          spendMinutes(state, COST.examine);
          say(state, EXAMINE.cottageDrawer + ' A little oil on the runners might free it.');
        }
      },
    }),
    hs({
      id: 'shelf', x: 950, y: 250, w: 220, h: 180, at: 1030,
      label: () => "Keeper's shelf", verb: (state) => (hasItem(state, 'oil') ? 'Look' : 'Take'),
      use(state) {
        if (!hasItem(state, 'oil')) {
          spendMinutes(state, COST.take);
          giveItem(state, 'oil');
          sfxPickup();
          say(state, 'Took the oil can. Heavy, full, smelling of the sea.');
          log(state, 'Took the oil can.');
        } else {
          spendMinutes(state, COST.examine);
          say(state, EXAMINE.cottageShelf);
        }
      },
    }),
    hs({
      id: 'mantel', x: 470, y: 230, w: 170, h: 110, at: 560,
      label: () => "Bram's pipe", verb: (state) => (hasItem(state, 'pipe') ? 'Look' : 'Take'),
      use(state) {
        if (!hasItem(state, 'pipe')) {
          spendMinutes(state, COST.take);
          giveItem(state, 'pipe');
          sfxPickup();
          say(state, "Took Bram's pipe. He will want this back — and I will want his wick.");
          log(state, "Took Bram's pipe.");
        } else {
          spendMinutes(state, COST.examine);
          say(state, EXAMINE.cottageMantel);
        }
      },
    }),
    hs({
      id: 'table', x: 330, y: 430, w: 130, h: 60, at: 400,
      label: () => 'Matchbox', verb: (state) => (hasItem(state, 'matches') ? 'Look' : 'Take'),
      use(state) {
        if (!hasItem(state, 'matches')) {
          spendMinutes(state, COST.take);
          giveItem(state, 'matches');
          sfxPickup();
          say(state, 'Took the box of storm matches. Long, dry, and sure.');
          log(state, 'Took the matches.');
        } else {
          spendMinutes(state, COST.examine);
          say(state, 'The table, bare now. The matchbox is in my pocket.');
        }
      },
    }),
    hs({
      id: 'window', x: 80, y: 170, w: 190, h: 170, at: 200,
      label: () => 'Storm window', verb: () => 'Look',
      use(state) {
        spendMinutes(state, COST.examine);
        say(state, EXAMINE.cottageWindow);
      },
    }),
    hs({
      id: 'door', x: 1120, y: 300, w: 110, h: 260, at: 1120,
      label: (state) => (hasFlag(state, 'stairOpen') ? 'Spiral stair' : 'Locked door'),
      verb: (state) => (hasFlag(state, 'stairOpen') ? 'Climb' : 'Unlock'),
      use(state, item) {
        if (hasFlag(state, 'stairOpen')) {
          spendMinutes(state, COST.walk);
          state.scene = 'stairs';
          state.mira.x = 200;
          state.mira.targetX = null;
          say(state, 'The stair winds up through the dark, smelling of salt and old rope.');
          return;
        }
        if (item === 'key' || hasItem(state, 'key')) {
          spendMinutes(state, COST.use);
          setFlag(state, 'stairOpen');
          takeItem(state, 'key');
          award(state, 'doorUnlocked');
          sfxSolve();
          say(state, 'The brass key turns. The stair door swings open onto the dark steps.');
          log(state, 'Unlocked the stair door.');
        } else {
          spendMinutes(state, COST.examine);
          sfxError();
          say(state, NARRATOR.needKey);
        }
      },
    }),
  ],

  stairs: [
    hs({
      id: 'bram', x: 540, y: 260, w: 170, h: 300, at: 620,
      label: () => 'Old Bram', verb: () => 'Talk',
      use(state, item) {
        spendMinutes(state, COST.talk);
        if (item === 'pipe' && !hasFlag(state, 'gavePipe')) {
          setFlag(state, 'gavePipe');
          takeItem(state, 'pipe');
          giveItem(state, 'wick');
          setFlag(state, 'lampRoomOpen');
          award(state, 'pipeGiven');
          award(state, 'wickReceived');
          sfxSolve();
          state.dialogue = BRAM.pipeThanks;
          log(state, "Gave Bram his pipe; he gave the spare wick and opened the lamp room.");
          return;
        }
        state.dialogue = BRAM[bramOpening(state)];
      },
    }),
    hs({
      id: 'chart', x: 130, y: 190, w: 180, h: 160, at: 220,
      label: () => 'Coast chart', verb: () => 'Look',
      use(state) {
        spendMinutes(state, COST.examine);
        say(state, EXAMINE.stairsChart);
      },
    }),
    hs({
      id: 'walllamp', x: 850, y: 260, w: 130, h: 130, at: 900,
      label: (state) => (hasFlag(state, 'wallLampLit') ? 'Burning wall lamp' : 'Unlit wall lamp'),
      verb: (state) => (hasFlag(state, 'wallLampLit') ? 'Look' : 'Light'),
      use(state, item) {
        if (hasFlag(state, 'wallLampLit')) {
          spendMinutes(state, COST.examine);
          say(state, 'The wall lamp burns steady, throwing gold across the landing.');
          return;
        }
        if (item === 'matches' || hasItem(state, 'matches')) {
          spendMinutes(state, COST.use);
          setFlag(state, 'wallLampLit');
          award(state, 'wallLampLit');
          sfxMatch();
          say(state, 'The match flares — the wall lamp catches, and the dark corner gives up its secret.');
          log(state, 'Lit the wall lamp.');
        } else {
          spendMinutes(state, COST.examine);
          say(state, EXAMINE.stairsWallLamp + ' A match would light it.');
        }
      },
    }),
    hs({
      id: 'darkcorner', x: 1000, y: 470, w: 190, h: 150, at: 1060,
      label: () => 'Dark corner', verb: (state) => (hasFlag(state, 'crankFound') ? 'Look' : 'Search'),
      visible: (state) => hasFlag(state, 'wallLampLit') || !hasFlag(state, 'crankFound'),
      use(state) {
        if (!hasFlag(state, 'wallLampLit')) {
          spendMinutes(state, COST.examine);
          say(state, EXAMINE.stairsDarkCorner);
          return;
        }
        if (!hasFlag(state, 'crankFound')) {
          spendMinutes(state, COST.take);
          setFlag(state, 'crankFound');
          giveItem(state, 'crank');
          award(state, 'crankFound');
          sfxPickup();
          say(state, 'There — the crank handle, hung on a nail behind the lamp. Heavy iron, square socket.');
          log(state, 'Found the crank handle.');
        } else {
          say(state, 'Only dust and a cobweb now. The crank is in my pack.');
        }
      },
    }),
    hs({
      id: 'lampdoor', x: 60, y: 280, w: 130, h: 300, at: 160,
      label: (state) => (hasFlag(state, 'lampRoomOpen') ? 'Lamp room' : 'Locked lamp-room door'),
      verb: (state) => (hasFlag(state, 'lampRoomOpen') ? 'Enter' : 'Unlock'),
      use(state) {
        if (!hasFlag(state, 'lampRoomOpen')) {
          spendMinutes(state, COST.examine);
          sfxError();
          say(state, EXAMINE.stairsDoor);
          return;
        }
        spendMinutes(state, COST.walk);
        state.scene = 'lamp';
        state.mira.x = 240;
        state.mira.targetX = null;
        say(state, 'The lamp room: glass, brass and the great dark lens waiting for its light.');
      },
    }),
    hs({
      id: 'down', x: 1120, y: 560, w: 130, h: 90, at: 1150,
      label: () => 'Down to the cottage', verb: () => 'Go down',
      use(state) {
        spendMinutes(state, COST.walk);
        state.scene = 'cottage';
        state.mira.x = 1050;
        state.mira.targetX = null;
        say(state, 'Back down the winding stair to the warm cottage.');
      },
    }),
  ],

  lamp: [
    hs({
      id: 'lens', x: 470, y: 110, w: 340, h: 330, at: 640,
      label: () => 'Great lens', verb: (state) => (hasFlag(state, 'lensCleaned') ? 'Look' : 'Clean'),
      use(state, item) {
        if (hasFlag(state, 'lensCleaned')) {
          spendMinutes(state, COST.examine);
          say(state, 'The lens gleams, every prism sharp. The light will carry for miles.');
          return;
        }
        if (item === 'rag' || hasItem(state, 'rag')) {
          spendMinutes(state, COST.use);
          setFlag(state, 'lensCleaned');
          award(state, 'lensCleaned');
          sfxSolve();
          say(state, NARRATOR.lensClean);
          log(state, 'Cleaned the great lens.');
        } else {
          spendMinutes(state, COST.examine);
          say(state, EXAMINE.lampLens + ' It wants a soft rag and a patient hand.');
        }
      },
    }),
    hs({
      id: 'assembly', x: 500, y: 430, w: 280, h: 150, at: 640,
      label: () => 'Lamp assembly', verb: () => 'Use',
      use(state, item) {
        if (item === 'oil' && !hasFlag(state, 'lampFilled')) {
          spendMinutes(state, COST.use);
          setFlag(state, 'lampFilled');
          takeItem(state, 'oil');
          award(state, 'lampFilled');
          sfxSolve();
          say(state, 'Oil glugs into the reservoir, dark and sweet. The lamp is fed.');
          log(state, 'Filled the lamp with oil.');
          return;
        }
        if (item === 'wick' && hasFlag(state, 'lampFilled') && !hasFlag(state, 'wickFitted')) {
          spendMinutes(state, COST.use);
          setFlag(state, 'wickFitted');
          takeItem(state, 'wick');
          award(state, 'wickFitted');
          sfxSolve();
          say(state, 'The fresh wick seats true, braided tight, ready to drink the oil.');
          log(state, 'Fitted the fresh wick.');
          return;
        }
        if (item === 'matches') {
          if (!hasFlag(state, 'lampFilled')) { say(state, NARRATOR.needOil); sfxError(); return; }
          if (!hasFlag(state, 'wickFitted')) { say(state, NARRATOR.wickFrayed); sfxError(); return; }
          if (!hasFlag(state, 'lampRaised')) { say(state, NARRATOR.needRaise); sfxError(); return; }
          lightTheLamp(state);
          return;
        }
        if (item) {
          spendMinutes(state, COST.examine);
          sfxError();
          say(state, 'That does not belong on the lamp.');
          return;
        }
        spendMinutes(state, COST.examine);
        const status = [
          hasFlag(state, 'lampFilled') ? 'oil: full' : 'oil: empty',
          hasFlag(state, 'wickFitted') ? 'wick: fresh' : 'wick: burnt stump',
          hasFlag(state, 'lampRaised') ? 'lamp: raised' : 'lamp: lowered',
        ].join(' · ');
        say(state, `${EXAMINE.lampAssembly} (${status})`);
      },
    }),
    hs({
      id: 'cranksocket', x: 830, y: 430, w: 130, h: 140, at: 880,
      label: (state) => (hasFlag(state, 'crankFitted') ? 'Crank' : 'Crank socket'),
      verb: (state) => (hasFlag(state, 'crankFitted') ? 'Turn' : 'Fit'),
      use(state, item) {
        if (!hasFlag(state, 'crankFitted')) {
          if (item === 'crank' || hasItem(state, 'crank')) {
            spendMinutes(state, COST.use);
            setFlag(state, 'crankFitted');
            takeItem(state, 'crank');
            sfxSolve();
            say(state, 'The crank seats into its socket with a clunk. Three turns should raise her.');
            log(state, 'Fitted the crank handle.');
          } else {
            spendMinutes(state, COST.examine);
            say(state, EXAMINE.lampCrankSocket);
          }
          return;
        }
        if (hasFlag(state, 'lampRaised')) {
          say(state, 'The lamp is already raised as high as she goes.');
          return;
        }
        spendMinutes(state, COST.crank);
        state.crankTurns = (state.crankTurns ?? 0) + 1;
        sfxSolve();
        if (state.crankTurns >= 3) {
          setFlag(state, 'lampRaised');
          award(state, 'lampRaised');
          say(state, 'Third turn — the lamp rises into the heart of the lens with a deep, happy groan.');
          log(state, 'Raised the lamp into the lens.');
        } else {
          say(state, `Turn ${state.crankTurns} of 3 — the lamp climbs, chains rattling.`);
        }
      },
    }),
    hs({
      id: 'lampwindow', x: 90, y: 140, w: 180, h: 200, at: 200,
      label: () => 'Fog window', verb: () => 'Look',
      use(state) {
        spendMinutes(state, COST.examine);
        say(state, EXAMINE.lampWindow);
      },
    }),
    hs({
      id: 'down', x: 1120, y: 560, w: 130, h: 90, at: 1150,
      label: () => 'Down to the landing', verb: () => 'Go down',
      use(state) {
        spendMinutes(state, COST.walk);
        state.scene = 'stairs';
        state.mira.x = 1050;
        state.mira.targetX = null;
        say(state, 'Down the stair again, to the landing where Bram keeps his watch.');
      },
    }),
  ],
};

export function hotspotsFor(state) {
  return HOTSPOTS[state.scene].filter((h) => h.visible(state));
}

// The final act: oil, wick and crank all ready, the match struck.
export function lightTheLamp(state) {
  spendMinutes(state, COST.use);
  setFlag(state, 'lampLit');
  award(state, 'lampLit');
  giveItem(state, 'lamp');
  sfxLampLit();
  state.ending = state.score >= ENDINGS.dawnkeeper.minScore ? 'dawnkeeper' : 'lit';
  state.screen = 'ending';
  log(state, 'The lamp is lit. Grey Gull shines again.');
}

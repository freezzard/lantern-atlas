// Run state for one Lantern Atlas expedition.
// The ink set is the heart of the game: tiles the lantern has
// reached stay drawn on the atlas forever, so the minimap quite
// literally fills in with the player's own footsteps.
import { LANTERN_RADIUS, mazeSizeForRun, secondsForRun } from './config.js';
import { generateMaze } from './maze.js';
import { tileIndex } from './pathfind.js';

export function createRun(seed, runNo, bestSeconds) {
  const size = mazeSizeForRun(runNo);
  const maze = generateMaze(seed, size.cols, size.rows);
  const run = {
    seed,
    runNo,
    cols: size.cols,
    rows: size.rows,
    grid: maze.grid,
    start: maze.start,
    gate: maze.gate,
    sigils: maze.sigils,
    floorTotal: maze.floorTotal,
    loopsOpened: maze.loopsOpened,
    player: {
      x: maze.start.x + 0.5,
      y: maze.start.y + 0.5,
      faceX: 1,
      faceY: 0,
      stepPhase: 0,
      moving: false,
    },
    ink: new Set(),
    trail: [],
    timeLeft: secondsForRun(runNo),
    elapsed: 0,
    phase: 'play',
    message: 'Find the 3 gold sigils. Your lantern inks the atlas.',
    messageUntil: 6,
    pulse: { x: maze.start.x + 0.5, y: maze.start.y + 0.5, age: 9 },
    clickPath: [],
    guidePath: [],
    guideTileKey: '',
    bestSeconds: bestSeconds || 0,
    frozenShot: 0,
  };
  inkAround(run);
  return run;
}

export function inkAround(run) {
  const reach = Math.ceil(LANTERN_RADIUS);
  const centerX = Math.floor(run.player.x);
  const centerY = Math.floor(run.player.y);
  let newlyInked = 0;
  for (let y = centerY - reach; y <= centerY + reach; y += 1) {
    for (let x = centerX - reach; x <= centerX + reach; x += 1) {
      const inside = x >= 0 && y >= 0 && x < run.cols && y < run.rows;
      const dx = x + 0.5 - run.player.x;
      const dy = y + 0.5 - run.player.y;
      const withinLantern = dx * dx + dy * dy <= LANTERN_RADIUS * LANTERN_RADIUS;
      if (inside && withinLantern) {
        const key = tileIndex(run.cols, x, y);
        const fresh = !run.ink.has(key);
        run.ink.add(key);
        newlyInked += fresh ? 1 : 0;
      }
    }
  }
  return newlyInked;
}

export function sigilsHeld(run) {
  return run.sigils.filter((sigil) => sigil.taken).length;
}

export function mapPercent(run) {
  let inkedFloor = 0;
  for (const key of run.ink) {
    inkedFloor += run.grid[key] === 0 ? 1 : 0;
  }
  return Math.round((inkedFloor / Math.max(1, run.floorTotal)) * 100);
}

export function scoreOf(run) {
  const sigilPoints = sigilsHeld(run) * 450;
  const mapPoints = mapPercent(run) * 12;
  const timePoints = run.phase === 'won' ? Math.round(run.timeLeft) * 8 : 0;
  const gatePoints = run.phase === 'won' ? 900 : 0;
  return sigilPoints + mapPoints + timePoints + gatePoints;
}

export function objectiveText(run) {
  const held = sigilsHeld(run);
  const wonText = 'Atlas complete. The gate stands open behind you.';
  const lostText = 'The lantern guttered out. Press R for a new seed.';
  const gateText = 'All sigils lit. Follow the emerald beam to the EXIT.';
  const huntText = `Recover sigil ${held + 1} of 3. Follow the amber chevron.`;
  const chosen = run.phase === 'won' ? wonText
    : run.phase === 'lost' ? lostText
      : held >= 3 ? gateText : huntText;
  return chosen;
}

export function playerTile(run) {
  return { x: Math.floor(run.player.x), y: Math.floor(run.player.y) };
}

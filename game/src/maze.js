// Procedural labyrinth carving for Lantern Atlas.
// A recursive-backtracker maze gives long readable corridors, then
// a braiding pass knocks through a share of walls so the player
// keeps meeting real branch choices instead of one forced thread.
import { makeAtlasRng } from './rng.js';
import { bfsDistances, tileIndex } from './pathfind.js';

function carvePassages(grid, cols, rows, rng) {
  const visited = new Set();
  const stack = [{ x: 1, y: 1 }];
  grid[tileIndex(cols, 1, 1)] = 0;
  visited.add(tileIndex(cols, 1, 1));
  const hops = [
    { dx: 2, dy: 0 },
    { dx: -2, dy: 0 },
    { dx: 0, dy: 2 },
    { dx: 0, dy: -2 },
  ];
  while (stack.length > 0) {
    const cell = stack[stack.length - 1];
    const options = hops.filter((hop) => {
      const nx = cell.x + hop.dx;
      const ny = cell.y + hop.dy;
      const inside = nx > 0 && ny > 0 && nx < cols - 1 && ny < rows - 1;
      return inside && !visited.has(tileIndex(cols, nx, ny));
    });
    const deadEnd = options.length === 0;
    if (deadEnd) {
      stack.pop();
    }
    if (!deadEnd) {
      const hop = options[rng.nextInt(options.length)];
      const wallX = cell.x + hop.dx / 2;
      const wallY = cell.y + hop.dy / 2;
      const nextX = cell.x + hop.dx;
      const nextY = cell.y + hop.dy;
      grid[tileIndex(cols, wallX, wallY)] = 0;
      grid[tileIndex(cols, nextX, nextY)] = 0;
      visited.add(tileIndex(cols, nextX, nextY));
      stack.push({ x: nextX, y: nextY });
    }
  }
}

function braidLoops(grid, cols, rows, rng) {
  let opened = 0;
  const target = Math.floor(cols * rows * 0.028);
  let guard = 0;
  while (opened < target && guard < cols * rows * 4) {
    guard += 1;
    const x = 1 + rng.nextInt(cols - 2);
    const y = 1 + rng.nextInt(rows - 2);
    const horizontalBridge = grid[tileIndex(cols, x - 1, y)] === 0
      && grid[tileIndex(cols, x + 1, y)] === 0
      && grid[tileIndex(cols, x, y - 1)] === 1
      && grid[tileIndex(cols, x, y + 1)] === 1;
    const verticalBridge = grid[tileIndex(cols, x, y - 1)] === 0
      && grid[tileIndex(cols, x, y + 1)] === 0
      && grid[tileIndex(cols, x - 1, y)] === 1
      && grid[tileIndex(cols, x + 1, y)] === 1;
    const bridge = grid[tileIndex(cols, x, y)] === 1 && (horizontalBridge || verticalBridge);
    if (bridge) {
      grid[tileIndex(cols, x, y)] = 0;
      opened += 1;
    }
  }
  return opened;
}

function floorCells(grid, cols, rows) {
  const cells = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (grid[tileIndex(cols, x, y)] === 0) {
        cells.push({ x, y });
      }
    }
  }
  return cells;
}

function farthestCell(cells, distance, cols) {
  let best = cells[0];
  let bestScore = -1;
  for (const cell of cells) {
    const score = distance[tileIndex(cols, cell.x, cell.y)];
    if (score > bestScore) {
      bestScore = score;
      best = cell;
    }
  }
  return best;
}

function placeSigils(grid, cols, rows, start, gate, rng) {
  const fromStart = bfsDistances(grid, cols, rows, start);
  const cells = floorCells(grid, cols, rows);
  const shuffled = rng.shuffle(cells);
  const anchors = [start, gate];
  const sigils = [];
  while (sigils.length < 3) {
    let best = shuffled[0];
    let bestScore = -1;
    for (const cell of shuffled) {
      const farFromStart = fromStart[tileIndex(cols, cell.x, cell.y)];
      const spacing = Math.min(...anchors.map((anchor) => {
        const apart = Math.abs(anchor.x - cell.x) + Math.abs(anchor.y - cell.y);
        return apart;
      }));
      const taken = sigils.some((sigil) => sigil.x === cell.x && sigil.y === cell.y);
      const score = taken ? -1 : farFromStart * 0.55 + spacing * 2.1;
      if (score > bestScore) {
        bestScore = score;
        best = cell;
      }
    }
    sigils.push({ x: best.x, y: best.y, taken: false, id: sigils.length });
    anchors.push(best);
  }
  return sigils;
}

export function generateMaze(seed, cols, rows) {
  const rng = makeAtlasRng(seed);
  const grid = new Uint8Array(cols * rows).fill(1);
  carvePassages(grid, cols, rows, rng);
  const loopsOpened = braidLoops(grid, cols, rows, rng);
  const start = { x: 1, y: 1 };
  const distance = bfsDistances(grid, cols, rows, start);
  const cells = floorCells(grid, cols, rows);
  const gate = farthestCell(cells, distance, cols);
  const sigils = placeSigils(grid, cols, rows, start, gate, rng);
  return { grid, start, gate, sigils, floorTotal: cells.length, loopsOpened };
}

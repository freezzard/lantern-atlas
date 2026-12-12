// Breadth-first routes over the tile grid.
// The guide beam, click-to-walk, sigil placement, and the staged
// screenshot walks all share these two searches, so the route the
// player is shown is always a route the feet can really take.
export const STEP_DIRS = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: 0, dy: -1 },
];

export function tileIndex(cols, x, y) {
  return y * cols + x;
}

export function isFloorTile(grid, cols, rows, x, y) {
  const inside = x >= 0 && y >= 0 && x < cols && y < rows;
  const open = inside && grid[tileIndex(cols, x, y)] === 0;
  return open;
}

export function bfsDistances(grid, cols, rows, from) {
  const distance = new Int32Array(cols * rows).fill(-1);
  const queue = [from];
  distance[tileIndex(cols, from.x, from.y)] = 0;
  let head = 0;
  while (head < queue.length) {
    const cell = queue[head];
    head += 1;
    const here = distance[tileIndex(cols, cell.x, cell.y)];
    for (const dir of STEP_DIRS) {
      const nx = cell.x + dir.dx;
      const ny = cell.y + dir.dy;
      const reachable = isFloorTile(grid, cols, rows, nx, ny);
      const unseen = reachable && distance[tileIndex(cols, nx, ny)] === -1;
      if (unseen) {
        distance[tileIndex(cols, nx, ny)] = here + 1;
        queue.push({ x: nx, y: ny });
      }
    }
  }
  return distance;
}

export function bfsPath(grid, cols, rows, from, to) {
  const parent = new Int32Array(cols * rows).fill(-2);
  const queue = [from];
  parent[tileIndex(cols, from.x, from.y)] = -1;
  let head = 0;
  while (head < queue.length) {
    const cell = queue[head];
    head += 1;
    const arrived = cell.x === to.x && cell.y === to.y;
    if (arrived) {
      head = queue.length;
    }
    if (!arrived) {
      for (const dir of STEP_DIRS) {
        const nx = cell.x + dir.dx;
        const ny = cell.y + dir.dy;
        const reachable = isFloorTile(grid, cols, rows, nx, ny);
        const unseen = reachable && parent[tileIndex(cols, nx, ny)] === -2;
        if (unseen) {
          parent[tileIndex(cols, nx, ny)] = tileIndex(cols, cell.x, cell.y);
          queue.push({ x: nx, y: ny });
        }
      }
    }
  }
  const goalIndex = tileIndex(cols, to.x, to.y);
  const found = parent[goalIndex] !== -2;
  const path = [];
  let cursor = found ? goalIndex : -1;
  while (cursor !== -1) {
    path.push({ x: cursor % cols, y: Math.floor(cursor / cols) });
    cursor = parent[cursor];
  }
  path.reverse();
  return path;
}

export function pathLengthTiles(path) {
  return Math.max(0, path.length - 1);
}

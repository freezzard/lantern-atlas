// Lantern Atlas shared dimensions, palette, and run tuning.
// One tile is the unit of the maze grid; the canvas is a fixed stage
// that CSS scales, so every screenshot and every player sees the
// same composition the cartographer drew.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const TILE = 52;
export const WALL_LIFT = 30;
export const LANTERN_RADIUS = 4.7;
export const PLAYER_SPEED = 4.65;
export const PLAYER_RADIUS = 0.31;
export const RUN_SECONDS = 210;
export const SIGIL_GOAL = 3;

export const PALETTE = {
  inkPlate: 'rgba(10,14,22,0.92)',
  inkPlateSoft: 'rgba(16,20,28,0.86)',
  parchment: '#f3dfae',
  parchmentDim: '#cdb488',
  amber: '#ffb84d',
  amberBright: '#ffd97a',
  teal: '#2dd4bf',
  tealDeep: '#0f766e',
  emerald: '#34d399',
  emeraldBright: '#6ee7b7',
  danger: '#fb7185',
  floorWarmA: '#5a4630',
  floorWarmB: '#4c3a28',
  floorEdge: '#2e2117',
  fogFloor: '#2b2620',
  fogFloorAlt: '#332c24',
  fogWallTop: '#453a2e',
  fogWallFace: '#33291f',
  wallTop: '#9a7748',
  wallTopLight: '#c9a061',
  wallFace: '#6b5136',
  wallFaceDark: '#4e3a27',
  wallOutline: '#241812',
};

export function mazeSizeForRun(runNo) {
  const growth = Math.min(4, Math.floor((runNo - 1) / 2));
  return { cols: 33 + growth * 2, rows: 23 + growth * 2 };
}

export function secondsForRun(runNo) {
  return RUN_SECONDS + Math.min(60, (runNo - 1) * 10);
}

export function formatClock(totalSeconds) {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped - minutes * 60;
  const secondText = seconds < 10 ? `0${seconds}` : `${seconds}`;
  return `${minutes}:${secondText}`;
}

export function clampAtlas(value, low, high) {
  const raised = Math.max(low, value);
  return Math.min(high, raised);
}

export function lerpAtlas(from, to, amount) {
  return from + (to - from) * amount;
}

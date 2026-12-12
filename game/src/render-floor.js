// Oblique stonework rendering for Lantern Atlas, second pass.
// Corridors are the bright parchment path and walls are the dark
// extruded blocks, so the maze route reads instantly even shrunk:
// inked ground glows warm sepia, un-inked ground is textured
// charcoal fog with faint wall silhouettes, never flat black.
import { PALETTE, TILE, VIEW_H, VIEW_W } from './config.js';
import { tileHash } from './rng.js';
import { tileIndex } from './pathfind.js';

export function cameraFor(run) {
  const worldW = run.cols * TILE;
  const worldH = run.rows * TILE;
  const wantedX = run.player.x * TILE - VIEW_W / 2 + (run.cameraBiasX || 0);
  const wantedY = run.player.y * TILE - VIEW_H / 2 + (run.cameraBiasY || 0);
  const maxX = Math.max(0, worldW - VIEW_W);
  const maxY = Math.max(0, worldH - VIEW_H);
  const margin = 340;
  return {
    x: Math.min(maxX + margin, Math.max(-margin, wantedX)),
    y: Math.min(maxY + margin, Math.max(-margin, wantedY)),
  };
}

export function tileScreen(cam, tileX, tileY) {
  return { x: tileX * TILE - cam.x, y: tileY * TILE - cam.y };
}

function visibleRange(run, cam) {
  return {
    x0: Math.max(0, Math.floor(cam.x / TILE) - 1),
    y0: Math.max(0, Math.floor(cam.y / TILE) - 1),
    x1: Math.min(run.cols - 1, Math.ceil((cam.x + VIEW_W) / TILE) + 1),
    y1: Math.min(run.rows - 1, Math.ceil((cam.y + VIEW_H) / TILE) + 1),
  };
}

function drawFogTile(ctx, run, x, y, sx, sy) {
  const alternate = (x + y) % 2 === 0;
  ctx.fillStyle = alternate ? '#4a4034' : '#524639';
  ctx.fillRect(sx, sy, TILE, TILE);
  const seedMark = tileHash(x, y, run.seed);
  ctx.strokeStyle = 'rgba(231,201,138,0.20)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx + TILE * (0.3 + seedMark * 0.4), sy + TILE * 0.58, 8 + seedMark * 11, 0.3, 2.3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(243,223,174,0.24)';
  ctx.beginPath();
  ctx.arc(sx + 11 + seedMark * 28, sy + 13 + seedMark * 24, 2.1, 0, Math.PI * 2);
  ctx.fill();
}

function drawWarmTile(ctx, run, x, y, sx, sy) {
  const alternate = (x + y) % 2 === 0;
  ctx.fillStyle = alternate ? '#a5855a' : '#977950';
  ctx.fillRect(sx, sy, TILE, TILE);
  ctx.strokeStyle = 'rgba(46,33,23,0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
  const speckle = tileHash(x * 3, y * 5, run.seed);
  ctx.fillStyle = 'rgba(255,230,180,0.30)';
  ctx.beginPath();
  ctx.arc(sx + 9 + speckle * 32, sy + 11 + speckle * 28, 2.4, 0, Math.PI * 2);
  ctx.arc(sx + TILE - 12 - speckle * 16, sy + TILE - 13, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,184,77,0.20)';
  ctx.fillRect(sx + 4, sy + 4, TILE - 8, 5);
}

function drawWallBlock(ctx, run, x, y, sx, sy, inked) {
  const topY = sy - 14;
  const topH = 36;
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.fillRect(sx + 4, sy + TILE - 6, TILE - 2, 8);
  ctx.fillStyle = inked ? '#3d2c1e' : '#28211a';
  ctx.fillRect(sx + 2, topY + topH, TILE - 4, TILE - topH + 12);
  ctx.fillStyle = inked ? '#2c1f15' : '#1f1913';
  ctx.fillRect(sx + 2, sy + TILE - 11, TILE - 4, 11);
  ctx.fillStyle = inked ? '#4e3a27' : '#2e2620';
  ctx.fillRect(sx + 2, topY, TILE - 4, topH);
  ctx.fillStyle = inked ? 'rgba(201,160,97,0.34)' : 'rgba(201,160,97,0.14)';
  ctx.fillRect(sx + TILE - 11, topY + 3, 7, topH - 6);
  const brick = tileHash(x * 7, y * 11, run.seed);
  ctx.strokeStyle = inked ? 'rgba(24,16,11,0.55)' : 'rgba(16,12,9,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx + 7, topY + 12 + brick * 9);
  ctx.lineTo(sx + TILE - 8, topY + 12 + brick * 9);
  ctx.stroke();
  ctx.fillStyle = inked ? 'rgba(243,223,174,0.28)' : 'rgba(243,223,174,0.12)';
  ctx.beginPath();
  ctx.arc(sx + 13 + brick * 24, topY + 24, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = inked ? '#e7c98a' : 'rgba(201,160,97,0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sx + 3, topY + 2);
  ctx.lineTo(sx + TILE - 3, topY + 2);
  ctx.stroke();
  ctx.strokeStyle = '#1d130c';
  ctx.lineWidth = 3;
  ctx.strokeRect(sx + 2, topY, TILE - 4, TILE + 12);
}

export function drawFloorAndWalls(ctx, run, cam) {
  ctx.fillStyle = '#2a2119';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const range = visibleRange(run, cam);
  for (let y = range.y0; y <= range.y1; y += 1) {
    for (let x = range.x0; x <= range.x1; x += 1) {
      const spot = tileScreen(cam, x, y);
      const inked = run.ink.has(tileIndex(run.cols, x, y));
      const wall = run.grid[tileIndex(run.cols, x, y)] === 1;
      if (!wall && inked) {
        drawWarmTile(ctx, run, x, y, spot.x, spot.y);
      }
      if (!wall && !inked) {
        drawFogTile(ctx, run, x, y, spot.x, spot.y);
      }
      if (wall) {
        ctx.fillStyle = inked ? '#6b5136' : '#332b22';
        ctx.fillRect(spot.x, spot.y, TILE, TILE);
      }
    }
  }
  for (let y = range.y0; y <= range.y1; y += 1) {
    for (let x = range.x0; x <= range.x1; x += 1) {
      const wall = run.grid[tileIndex(run.cols, x, y)] === 1;
      if (wall) {
        const spot = tileScreen(cam, x, y);
        const inked = run.ink.has(tileIndex(run.cols, x, y));
        drawWallBlock(ctx, run, x, y, spot.x, spot.y, inked);
      }
    }
  }
}

export function drawLanternLight(ctx, run, cam, elapsed) {
  const px = run.player.x * TILE - cam.x;
  const py = run.player.y * TILE - cam.y;
  const flicker = 1 + Math.sin(elapsed * 7.3) * 0.025 + Math.sin(elapsed * 13.1) * 0.015;
  const glow = ctx.createRadialGradient(px, py, 30, px, py, 330 * flicker);
  glow.addColorStop(0, 'rgba(255,197,92,0.30)');
  glow.addColorStop(0.45, 'rgba(255,150,60,0.14)');
  glow.addColorStop(1, 'rgba(255,130,40,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const shade = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 380, VIEW_W / 2, VIEW_H / 2, 840);
  shade.addColorStop(0, 'rgba(8,6,10,0)');
  shade.addColorStop(1, 'rgba(8,6,10,0.32)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  void PALETTE;
}

// HUD plates, the self-inking atlas minimap, and end overlays.
// Type stays at 16px or larger on dark plates so the whole story
// (sigils, timer, run number, map percent) survives the contact
// sheet shrink to thumbnail size.
import { PALETTE, VIEW_H, VIEW_W, formatClock } from './config.js';
import { describeControls } from './input.js';
import { seedLabel } from './rng.js';
import { mapPercent, objectiveText, scoreOf, sigilsHeld } from './state.js';
import { tileIndex } from './pathfind.js';

function plate(ctx, x, y, width, height, edge) {
  ctx.fillStyle = PALETTE.inkPlate;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 14);
  ctx.fill();
  ctx.stroke();
}

function hudText(ctx, text, x, y, size, color, align, weight) {
  ctx.font = `${weight || 700} ${size}px Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function drawSigilPips(ctx, run, centerX, centerY) {
  run.sigils.forEach((sigil, index) => {
    const cx = centerX + (index - 1) * 52;
    ctx.fillStyle = sigil.taken ? PALETTE.amber : '#3f3a33';
    ctx.strokeStyle = sigil.taken ? '#fff7d6' : '#a8a29e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, centerY - 19);
    ctx.lineTo(cx + 15, centerY);
    ctx.lineTo(cx, centerY + 19);
    ctx.lineTo(cx - 15, centerY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}

export function drawMinimap(ctx, run) {
  const panelW = 308;
  const panelH = 224;
  const panelX = VIEW_W - panelW - 18;
  const panelY = VIEW_H - panelH - 18;
  plate(ctx, panelX, panelY, panelW, panelH, PALETTE.teal);
  hudText(ctx, `ATLAS INKED ${mapPercent(run)}%`, panelX + 18, panelY + 25, 22, PALETTE.parchment, 'left', 800);
  const mapX = panelX + 16;
  const mapY = panelY + 46;
  const mapW = panelW - 32;
  const mapH = panelH - 64;
  const cellW = mapW / run.cols;
  const cellH = mapH / run.rows;
  ctx.fillStyle = '#1b1712';
  ctx.fillRect(mapX, mapY, mapW, mapH);
  for (let y = 0; y < run.rows; y += 1) {
    for (let x = 0; x < run.cols; x += 1) {
      const key = tileIndex(run.cols, x, y);
      const inked = run.ink.has(key);
      const wall = run.grid[key] === 1;
      if (inked) {
        ctx.fillStyle = wall ? '#8a6a44' : '#e7c98a';
        ctx.fillRect(mapX + x * cellW, mapY + y * cellH, Math.ceil(cellW), Math.ceil(cellH));
      }
    }
  }
  for (const sigil of run.sigils) {
    const known = run.ink.has(tileIndex(run.cols, sigil.x, sigil.y)) || sigil.taken;
    if (known) {
      ctx.fillStyle = sigil.taken ? PALETTE.teal : PALETTE.amberBright;
      ctx.beginPath();
      ctx.arc(mapX + (sigil.x + 0.5) * cellW, mapY + (sigil.y + 0.5) * cellH, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const gateKnown = run.ink.has(tileIndex(run.cols, run.gate.x, run.gate.y)) || sigilsHeld(run) >= 3;
  if (gateKnown) {
    ctx.fillStyle = PALETTE.emeraldBright;
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 2;
    const gateX = mapX + (run.gate.x + 0.5) * cellW;
    const gateY = mapY + (run.gate.y + 0.5) * cellH;
    ctx.fillRect(gateX - 6, gateY - 6, 12, 12);
    ctx.strokeRect(gateX - 6, gateY - 6, 12, 12);
  }
  const playerX = mapX + run.player.x * cellW;
  const playerY = mapY + run.player.y * cellH;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = PALETTE.tealDeep;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(playerX, playerY, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawHud(ctx, run) {
  plate(ctx, 18, 16, 372, 96, PALETTE.amber);
  hudText(ctx, 'LANTERN ATLAS', 38, 44, 30, PALETTE.parchment, 'left', 800);
  hudText(ctx, `RUN ${run.runNo}   SEED ${seedLabel(run.seed)}`, 38, 82, 19, PALETTE.parchmentDim, 'left', 700);
  plate(ctx, 408, 16, 464, 96, PALETTE.teal);
  drawSigilPips(ctx, run, 492, 48);
  hudText(ctx, `SIGILS ${sigilsHeld(run)}/3`, 600, 48, 27, '#ffffff', 'left', 800);
  hudText(ctx, objectiveText(run), 640, 86, 18, PALETTE.parchment, 'center', 700);
  const urgent = run.timeLeft <= 30 && run.phase === 'play';
  plate(ctx, 890, 16, 372, 96, urgent ? PALETTE.danger : PALETTE.emerald);
  hudText(ctx, formatClock(run.timeLeft), 918, 50, 44, urgent ? '#fecdd3' : '#ffffff', 'left', 800);
  hudText(ctx, `SCORE ${scoreOf(run)}`, 1092, 46, 24, PALETTE.parchment, 'left', 800);
  const bestText = run.bestSeconds > 0 ? `BEST ${formatClock(run.bestSeconds)}` : 'BEST --:--';
  hudText(ctx, bestText, 1092, 82, 19, PALETTE.parchmentDim, 'left', 700);
  plate(ctx, 18, VIEW_H - 72, 640, 54, 'rgba(201,160,97,0.85)');
  hudText(ctx, describeControls(), 38, VIEW_H - 45, 18, PALETTE.parchment, 'left', 700);
  const messageLive = run.elapsed < run.messageUntil && run.phase === 'play';
  if (messageLive) {
    plate(ctx, 300, 126, 680, 48, PALETTE.amberBright);
    hudText(ctx, run.message, VIEW_W / 2, 151, 21, '#ffffff', 'center', 800);
  }
  drawMinimap(ctx, run);
}

export function drawOverlay(ctx, run) {
  const paused = run.phase === 'paused';
  const finished = run.phase === 'won' || run.phase === 'lost';
  if (paused || finished) {
    ctx.fillStyle = 'rgba(8,8,12,0.24)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    plate(ctx, 64, 150, 584, 420, run.phase === 'won' ? PALETTE.emeraldBright : PALETTE.amber);
    const title = run.phase === 'won' ? 'ATLAS COMPLETE'
      : run.phase === 'lost' ? 'LANTERN OUT' : 'PAUSED';
    hudText(ctx, title, 356, 212, 46, '#ffffff', 'center', 800);
    const lines = [
      `RUN ${run.runNo}      SEED ${seedLabel(run.seed)}`,
      `TIME ${formatClock(run.elapsed)}      LEFT ${formatClock(run.timeLeft)}`,
      `SIGILS ${sigilsHeld(run)}/3      MAP INKED ${mapPercent(run)}%`,
      `SCORE ${scoreOf(run)}`,
      run.bestSeconds > 0 ? `BEST TIME ${formatClock(run.bestSeconds)}` : 'BEST TIME --:--',
    ];
    lines.forEach((line, index) => {
      hudText(ctx, line, 356, 282 + index * 46, 26, PALETTE.parchment, 'center', 800);
    });
    const hint = paused ? 'Press P to keep walking' : 'Press R or Enter for a new seed';
    hudText(ctx, hint, 356, 528, 22, PALETTE.amberBright, 'center', 800);
  }
}

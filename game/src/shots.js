// Deterministic screenshot staging for Lantern Atlas.
// Each shot walks the cartographer along real breadth-first routes
// with the lantern inking as she goes, then freezes a genuine
// moment of play near the exit gate: mid-hunt with the gate still
// locked, a deep-inked atlas, a last-seconds dash down the emerald
// beam, and the completed run summary beside the open gate.
import { bfsPath } from './pathfind.js';
import { inkAround, mapPercent, playerTile, sigilsHeld } from './state.js';

function collectNearby(run) {
  const cap = run.collectCap === undefined ? 3 : run.collectCap;
  for (const sigil of run.sigils) {
    const dx = sigil.x + 0.5 - run.player.x;
    const dy = sigil.y + 0.5 - run.player.y;
    if (!sigil.taken && sigilsHeld(run) < cap && dx * dx + dy * dy < 0.42) {
      sigil.taken = true;
      run.pulse = { x: sigil.x + 0.5, y: sigil.y + 0.5, age: 0.35 };
    }
  }
}

function walkPath(run, path, fraction) {
  const usable = Math.max(1, Math.floor(path.length * (fraction || 1)));
  const route = path.slice(0, usable);
  for (const cell of route) {
    const targetX = cell.x + 0.5;
    const targetY = cell.y + 0.5;
    const steps = 9;
    for (let step = 1; step <= steps; step += 1) {
      const fromX = run.player.x;
      const fromY = run.player.y;
      run.player.x = fromX + (targetX - fromX) / (steps - step + 1);
      run.player.y = fromY + (targetY - fromY) / (steps - step + 1);
      run.player.stepPhase += 0.55;
      inkAround(run);
      collectNearby(run);
    }
    run.trail.push({ x: run.player.x, y: run.player.y });
    if (run.trail.length > 300) {
      run.trail.shift();
    }
  }
  run.player.moving = true;
  run.player.faceX = 1;
}

function walkTo(run, cell, fraction) {
  const path = bfsPath(run.grid, run.cols, run.rows, playerTile(run), cell);
  walkPath(run, path, fraction);
  return path;
}

function nearestSigil(run) {
  const open = run.sigils.filter((sigil) => !sigil.taken);
  let best = open.length > 0 ? open[0] : run.gate;
  let bestLength = Number.MAX_SAFE_INTEGER;
  for (const sigil of open) {
    const path = bfsPath(run.grid, run.cols, run.rows, playerTile(run), sigil);
    if (path.length < bestLength) {
      bestLength = path.length;
      best = sigil;
    }
  }
  return best;
}

function exploreUntil(run, targetPercent) {
  let guard = 0;
  while (mapPercent(run) < targetPercent && guard < 26) {
    guard += 1;
    let farthest = null;
    let farthestScore = -1;
    for (let y = 1; y < run.rows; y += 2) {
      for (let x = 1; x < run.cols; x += 2) {
        const wall = run.grid[y * run.cols + x] === 1;
        const inked = run.ink.has(y * run.cols + x);
        const apart = Math.abs(x - run.player.x) + Math.abs(y - run.player.y);
        const score = wall || inked ? -1 : apart;
        if (score > farthestScore) {
          farthestScore = score;
          farthest = { x, y };
        }
      }
    }
    if (farthest) {
      walkTo(run, farthest, 1);
    }
    if (!farthest) {
      guard = 26;
    }
  }
}

function approachGate(run, stopTilesShort) {
  const gatePath = bfsPath(run.grid, run.cols, run.rows, playerTile(run), run.gate);
  const stopIndex = Math.max(0, gatePath.length - 1 - stopTilesShort);
  walkTo(run, gatePath[stopIndex], 1);
  return gatePath;
}

function refreshGuide(run) {
  run.guidePath = sigilsHeld(run) >= 3
    ? bfsPath(run.grid, run.cols, run.rows, playerTile(run), run.gate)
    : [];
}

export function stageShot(run, shotNo) {
  run.frozenShot = shotNo;
  if (shotNo === 1) {
    run.collectCap = 1;
    walkTo(run, nearestSigil(run), 1);
    exploreUntil(run, 40);
    approachGate(run, 7);
    run.cameraBiasX = -170;
    run.cameraBiasY = -155;
    run.timeLeft = 138;
    run.elapsed = 72;
    run.message = 'One sigil lit. The EXIT is still sealed ahead.';
    run.messageUntil = 0;
  }
  if (shotNo === 2) {
    run.collectCap = 2;
    walkTo(run, nearestSigil(run), 1);
    walkTo(run, nearestSigil(run), 1);
    exploreUntil(run, 68);
    approachGate(run, 6);
    run.cameraBiasY = -60;
    run.timeLeft = 84;
    run.elapsed = 126;
    run.message = 'Two sigils lit, most of the atlas inked.';
    run.messageUntil = 0;
  }
  if (shotNo === 3) {
    walkTo(run, nearestSigil(run), 1);
    walkTo(run, nearestSigil(run), 1);
    walkTo(run, nearestSigil(run), 1);
    exploreUntil(run, 56);
    approachGate(run, 4);
    run.timeLeft = 9.4;
    run.elapsed = 200.6;
    run.message = 'Nine seconds of lantern oil. Run the emerald beam.';
    run.messageUntil = 0;
  }
  if (shotNo === 4) {
    exploreUntil(run, 72);
    walkTo(run, nearestSigil(run), 1);
    walkTo(run, nearestSigil(run), 1);
    walkTo(run, nearestSigil(run), 1);
    walkTo(run, run.gate, 1);
    run.cameraBiasX = -310;
    run.cameraBiasY = -90;
    run.phase = 'won';
    run.timeLeft = 47;
    run.elapsed = 163;
    run.bestSeconds = 163;
    run.messageUntil = 0;
  }
  refreshGuide(run);
  inkAround(run);
  return run;
}

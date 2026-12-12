// Lantern Atlas boot, movement, and run lifecycle.
// A fog-of-war cartographer: walk the procedural labyrinth, let
// the lantern ink the atlas minimap, recover three gold sigils to
// unlock the emerald exit, and beat the lantern-oil timer.
import { PLAYER_RADIUS, PLAYER_SPEED, TILE } from './config.js';
import { createAtlasAudio } from './audio.js';
import { createInput } from './input.js';
import { bfsPath, isFloorTile } from './pathfind.js';
import { drawScene } from './render.js';
import { cameraFor } from './render-floor.js';
import { stageShot } from './shots.js';
import { createRun, inkAround, mapPercent, playerTile, scoreOf, sigilsHeld } from './state.js';
import { loadBestSeconds, loadRunCount, saveBestSeconds, saveRunCount } from './storage.js';

const canvas = document.getElementById('atlas-canvas');
const ctx = canvas.getContext('2d');
const fallback = document.getElementById('atlas-fallback');
const audio = createAtlasAudio();
const params = new URLSearchParams(window.location.search);
const shotNo = Number.parseInt(params.get('shot') || '0', 10);
const seedParam = Number.parseInt(params.get('seed') || '0', 10);

let runNo = loadRunCount();
let bestSeconds = loadBestSeconds();
let run = null;
let lastStamp = 0;
let stepSoundAt = 0;
let gateWarnAt = -9;

function freshSeed() {
  const mixed = (Date.now() ^ Math.imul(runNo + 7, 2654435761)) >>> 0;
  return mixed || 20261212;
}

function startRun(seed) {
  run = createRun(seed, runNo, bestSeconds);
  if (shotNo >= 1 && shotNo <= 4) {
    run.runNo = shotNo + 2;
    stageShot(run, shotNo);
  }
  return run;
}

function restartRun() {
  if (shotNo >= 1 && shotNo <= 4) {
    startRun(seedParam || 20261212);
  }
  if (!(shotNo >= 1 && shotNo <= 4)) {
    runNo += 1;
    saveRunCount(runNo);
    startRun(freshSeed());
  }
}

function collidesAt(x, y) {
  const corners = [
    { x: x - PLAYER_RADIUS, y: y - PLAYER_RADIUS },
    { x: x + PLAYER_RADIUS, y: y - PLAYER_RADIUS },
    { x: x - PLAYER_RADIUS, y: y + PLAYER_RADIUS },
    { x: x + PLAYER_RADIUS, y: y + PLAYER_RADIUS },
  ];
  return corners.some((corner) => {
    const tileX = Math.floor(corner.x);
    const tileY = Math.floor(corner.y);
    return !isFloorTile(run.grid, run.cols, run.rows, tileX, tileY);
  });
}

function movePlayer(dx, dy, dt) {
  const distance = PLAYER_SPEED * dt;
  const nextX = run.player.x + dx * distance;
  const nextY = run.player.y + dy * distance;
  if (!collidesAt(nextX, run.player.y)) {
    run.player.x = nextX;
  }
  if (!collidesAt(run.player.x, nextY)) {
    run.player.y = nextY;
  }
  const moving = Math.abs(dx) + Math.abs(dy) > 0.01;
  run.player.moving = moving;
  if (moving) {
    run.player.faceX = dx !== 0 ? Math.sign(dx) : run.player.faceX;
    run.player.faceY = dy;
    run.player.stepPhase += dt * 11;
    const lastCrumb = run.trail[run.trail.length - 1];
    const farFromCrumb = !lastCrumb
      || Math.hypot(run.player.x - lastCrumb.x, run.player.y - lastCrumb.y) > 0.34;
    if (farFromCrumb) {
      run.trail.push({ x: run.player.x, y: run.player.y });
      if (run.trail.length > 320) {
        run.trail.shift();
      }
    }
    if (run.elapsed - stepSoundAt > 0.34) {
      stepSoundAt = run.elapsed;
      audio.stepTick();
    }
  }
}

function followClickPath(dt) {
  const waypoint = run.clickPath[0];
  let steering = { x: 0, y: 0 };
  if (waypoint) {
    const dx = waypoint.x + 0.5 - run.player.x;
    const dy = waypoint.y + 0.5 - run.player.y;
    const length = Math.hypot(dx, dy);
    if (length < 0.16) {
      run.clickPath.shift();
    }
    if (length >= 0.16) {
      steering = { x: dx / length, y: dy / length };
    }
  }
  if (steering.x !== 0 || steering.y !== 0) {
    movePlayer(steering.x, steering.y, dt);
  }
  return steering;
}

function refreshGuideBeam() {
  const tile = playerTile(run);
  const key = `${tile.x},${tile.y},${sigilsHeld(run)}`;
  if (key !== run.guideTileKey) {
    run.guideTileKey = key;
    run.guidePath = sigilsHeld(run) >= 3
      ? bfsPath(run.grid, run.cols, run.rows, tile, run.gate)
      : [];
  }
}

function checkPickupsAndGate() {
  for (const sigil of run.sigils) {
    const dx = sigil.x + 0.5 - run.player.x;
    const dy = sigil.y + 0.5 - run.player.y;
    const reached = !sigil.taken && dx * dx + dy * dy < 0.36;
    if (reached) {
      sigil.taken = true;
      run.pulse = { x: sigil.x + 0.5, y: sigil.y + 0.5, age: 0 };
      run.message = sigilsHeld(run) >= 3
        ? 'Third sigil lit. The exit gate is open.'
        : `Sigil ${sigilsHeld(run)} of 3 recovered. Keep inking.`;
      run.messageUntil = run.elapsed + 4.5;
      audio.sigilChime(sigilsHeld(run));
    }
  }
  const gateDx = run.gate.x + 0.5 - run.player.x;
  const gateDy = run.gate.y + 0.5 - run.player.y;
  const atGate = gateDx * gateDx + gateDy * gateDy < 0.42;
  if (atGate && sigilsHeld(run) >= 3 && run.phase === 'play') {
    run.phase = 'won';
    run.pulse = { x: run.gate.x + 0.5, y: run.gate.y + 0.5, age: 0 };
    const improved = bestSeconds === 0 || run.elapsed < bestSeconds;
    if (improved) {
      bestSeconds = run.elapsed;
      run.bestSeconds = bestSeconds;
      saveBestSeconds(bestSeconds);
    }
    audio.winArpeggio();
  }
  if (atGate && sigilsHeld(run) < 3 && run.elapsed - gateWarnAt > 3) {
    gateWarnAt = run.elapsed;
    run.message = `The gate is sealed. ${3 - sigilsHeld(run)} sigil(s) still burn in the dark.`;
    run.messageUntil = run.elapsed + 4;
    audio.gateBell();
  }
}

function update(dt) {
  const frozen = shotNo >= 1 && shotNo <= 4;
  if (!frozen && run.phase === 'play') {
    run.elapsed += dt;
    run.timeLeft -= dt;
    run.pulse.age += dt;
    const steering = input.vector();
    if (input.anySteering()) {
      run.clickPath = [];
      movePlayer(steering.x, steering.y, dt);
    }
    if (!input.anySteering()) {
      const followed = followClickPath(dt);
      run.player.moving = followed.x !== 0 || followed.y !== 0;
    }
    inkAround(run);
    checkPickupsAndGate();
    refreshGuideBeam();
    if (run.timeLeft <= 0 && run.phase === 'play') {
      run.timeLeft = 0;
      run.phase = 'lost';
      audio.gateBell();
    }
  }
  if (!frozen && run.phase !== 'play') {
    run.pulse.age += dt;
  }
}

const input = createInput(canvas, {
  onRestart: () => restartRun(),
  onPause: () => {
    if (run.phase === 'play') {
      run.phase = 'paused';
    } else if (run.phase === 'paused') {
      run.phase = 'play';
    }
  },
  onConfirm: () => {
    audio.ensureContext();
    if (run.phase === 'won' || run.phase === 'lost') {
      restartRun();
    }
  },
  onStageClick: (stageX, stageY) => {
    audio.ensureContext();
    if (run.phase === 'won' || run.phase === 'lost') {
      restartRun();
    }
    if (run.phase === 'play') {
      const cam = cameraFor(run);
      const tileX = Math.floor((stageX + cam.x) / TILE);
      const tileY = Math.floor((stageY + cam.y) / TILE);
      const walkable = isFloorTile(run.grid, run.cols, run.rows, tileX, tileY);
      if (walkable) {
        run.clickPath = bfsPath(run.grid, run.cols, run.rows, playerTile(run), { x: tileX, y: tileY }).slice(1);
        run.message = 'Brass pin dropped. Pathfinding through the ink.';
        run.messageUntil = run.elapsed + 2.6;
      }
    }
  },
});

function frame(stamp) {
  const dt = lastStamp === 0 ? 0.016 : Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  update(dt);
  const elapsed = shotNo >= 1 && shotNo <= 4 ? 12.5 : stamp / 1000;
  drawScene(ctx, run, elapsed);
  window.__atlasReady = true;
  window.requestAnimationFrame(frame);
}

startRun(seedParam || (shotNo >= 1 && shotNo <= 4 ? 20261212 : freshSeed()));
if (fallback) {
  fallback.remove();
}
window.__atlasState = () => ({
  phase: run.phase,
  runNo: run.runNo,
  seed: run.seed,
  sigils: sigilsHeld(run),
  mapPercent: mapPercent(run),
  score: scoreOf(run),
  timeLeft: Math.round(run.timeLeft),
  player: { x: run.player.x, y: run.player.y },
  inked: run.ink.size,
});
window.requestAnimationFrame(frame);

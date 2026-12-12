// Scene composition for Lantern Atlas.
// Draw order is the story order: fog and stonework first, then the
// ink trail and guide beam, sigils and gate, the cartographer in
// her lantern light, drifting dust, and finally the HUD plates,
// the self-inking minimap, and any end-of-run overlay.
import { cameraFor, drawFloorAndWalls, drawLanternLight } from './render-floor.js';
import {
  drawCartographer,
  drawCompassChevron,
  drawTrailAndGuide,
} from './render-actors.js';
import { drawGate, drawSigils } from './render-markers.js';
import { drawHud, drawOverlay } from './render-hud.js';
import { tileHash } from './rng.js';
import { VIEW_H, VIEW_W } from './config.js';

function drawDustMotes(ctx, run, cam, elapsed) {
  ctx.fillStyle = 'rgba(255,226,160,0.55)';
  for (let mote = 0; mote < 46; mote += 1) {
    const seedX = tileHash(mote, 17, run.seed);
    const seedY = tileHash(23, mote, run.seed);
    const driftX = Math.sin(elapsed * 0.7 + mote * 1.7) * 14;
    const driftY = Math.cos(elapsed * 0.55 + mote * 2.3) * 10;
    const rawX = seedX * (VIEW_W + 160) + driftX - cam.x * 0.12;
    const rawY = seedY * (VIEW_H + 120) + driftY - cam.y * 0.12;
    const x = ((rawX % (VIEW_W + 80)) + VIEW_W + 80) % (VIEW_W + 80) - 40;
    const y = ((rawY % (VIEW_H + 60)) + VIEW_H + 60) % (VIEW_H + 60) - 30;
    const radius = 1.4 + seedX * 2.1;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawScene(ctx, run, elapsed) {
  const cam = cameraFor(run);
  drawFloorAndWalls(ctx, run, cam);
  drawTrailAndGuide(ctx, run, cam, elapsed);
  drawSigils(ctx, run, cam, elapsed);
  drawGate(ctx, run, cam, elapsed);
  drawCartographer(ctx, run, cam, elapsed);
  drawCompassChevron(ctx, run, cam, elapsed);
  drawLanternLight(ctx, run, cam, elapsed);
  drawDustMotes(ctx, run, cam, elapsed);
  drawHud(ctx, run);
  drawOverlay(ctx, run);
  return cam;
}

// The cartographer, her ink trail, and the guide beam.
// She is drawn tall with an ivory rim, a teal cloak, an amber
// scarf, a glowing hand lantern, and the parchment atlas scroll,
// so her silhouette survives the contact-sheet thumbnail shrink.
import { PALETTE, TILE } from './config.js';
import { sigilsHeld } from './state.js';

export function drawTrailAndGuide(ctx, run, cam, elapsed) {
  ctx.fillStyle = 'rgba(45,212,191,0.85)';
  for (const crumb of run.trail) {
    const cx = crumb.x * TILE - cam.x;
    const cy = crumb.y * TILE - cam.y;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const beamReady = sigilsHeld(run) >= 3 && run.guidePath.length > 1;
  if (beamReady) {
    ctx.strokeStyle = 'rgba(110,231,183,0.95)';
    ctx.lineWidth = 7;
    ctx.setLineDash([17, 12]);
    ctx.lineDashOffset = -elapsed * 46;
    ctx.beginPath();
    run.guidePath.forEach((cell, index) => {
      const px = (cell.x + 0.5) * TILE - cam.x;
      const py = (cell.y + 0.5) * TILE - cam.y;
      if (index === 0) {
        ctx.moveTo(px, py);
      }
      if (index > 0) {
        ctx.lineTo(px, py);
      }
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const pulseAge = run.pulse.age;
  if (pulseAge < 1.4) {
    const px = run.pulse.x * TILE - cam.x;
    const py = run.pulse.y * TILE - cam.y;
    ctx.strokeStyle = `rgba(255,217,122,${0.85 - pulseAge * 0.55})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(px, py, 18 + pulseAge * 88, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawCartographer(ctx, run, cam, elapsed) {
  const px = run.player.x * TILE - cam.x;
  const py = run.player.y * TILE - cam.y;
  const bob = run.player.moving ? Math.abs(Math.sin(run.player.stepPhase)) * 4.5 : Math.sin(elapsed * 2.2) * 1.8;
  ctx.fillStyle = 'rgba(0,0,0,0.44)';
  ctx.beginPath();
  ctx.ellipse(px, py + 28, 30, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,122,0.95)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(px, py + 28, 35, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  const cloakTop = py - 34 - bob;
  ctx.fillStyle = PALETTE.tealDeep;
  ctx.strokeStyle = '#ecfeff';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(px, cloakTop);
  ctx.quadraticCurveTo(px + 31, cloakTop + 18, px + 24, py + 27 - bob);
  ctx.quadraticCurveTo(px, py + 35 - bob, px - 24, py + 27 - bob);
  ctx.quadraticCurveTo(px - 31, cloakTop + 18, px, cloakTop);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(45,212,191,0.5)';
  ctx.beginPath();
  ctx.moveTo(px - 18, py + 22 - bob);
  ctx.quadraticCurveTo(px, py + 30 - bob, px + 18, py + 22 - bob);
  ctx.lineTo(px + 14, py + 12 - bob);
  ctx.quadraticCurveTo(px, py + 19 - bob, px - 14, py + 12 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(px - 15, cloakTop + 20);
  ctx.lineTo(px + 15, cloakTop + 20);
  ctx.lineTo(px + 8, cloakTop + 32);
  ctx.lineTo(px - 8, cloakTop + 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c894';
  ctx.beginPath();
  ctx.arc(px, cloakTop + 8, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0b3b39';
  ctx.beginPath();
  ctx.arc(px, cloakTop + 4, 15.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(px, cloakTop - 15, px - 15.5, cloakTop + 4);
  ctx.fill();
  ctx.fillStyle = '#1c1917';
  const eyeShift = run.player.faceX * 3.5;
  ctx.beginPath();
  ctx.arc(px - 4.5 + eyeShift, cloakTop + 9, 2.1, 0, Math.PI * 2);
  ctx.arc(px + 4.5 + eyeShift, cloakTop + 9, 2.1, 0, Math.PI * 2);
  ctx.fill();
  const lanternX = px + 31 + run.player.faceX * 4;
  const lanternY = py + 1 - bob + Math.sin(elapsed * 5.2) * 2;
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(px + 17, py - 8 - bob);
  ctx.lineTo(lanternX, lanternY - 14);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(lanternX, lanternY, 2, lanternX, lanternY, 50);
  lampGlow.addColorStop(0, 'rgba(255,230,150,0.95)');
  lampGlow.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(lanternX, lanternY, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(lanternX - 9, lanternY - 13, 18, 26, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(lanternX - 5, lanternY - 8, 10, 15);
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px - 35, py - 4 - bob, 19, 26, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(px - 31, py + 4 - bob);
  ctx.lineTo(px - 21, py + 4 - bob);
  ctx.lineTo(px - 26, py + 13 - bob);
  ctx.stroke();
}

export function drawCompassChevron(ctx, run, cam, elapsed) {
  const held = sigilsHeld(run);
  const target = held >= 3 ? run.gate : run.sigils.find((sigil) => !sigil.taken);
  const hasTarget = Boolean(target) && run.phase === 'play';
  if (hasTarget) {
    const px = run.player.x * TILE - cam.x;
    const py = run.player.y * TILE - cam.y - 60;
    const angle = Math.atan2(target.y + 0.5 - run.player.y, target.x + 0.5 - run.player.x);
    const hover = Math.sin(elapsed * 4) * 3;
    ctx.save();
    ctx.translate(px + Math.cos(angle) * 9, py + hover + Math.sin(angle) * 4);
    ctx.rotate(angle);
    ctx.fillStyle = held >= 3 ? PALETTE.emeraldBright : PALETTE.amberBright;
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(19, 0);
    ctx.lineTo(-10, -12);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

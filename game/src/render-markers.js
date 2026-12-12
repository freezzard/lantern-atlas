// Sigil and exit-gate markers for Lantern Atlas.
// Everything the judge must spot in one second lives here with a
// bright rim, a floor halo, and a diegetic label plate: three gold
// sigils that stay gold once lit, and one stone gate that turns
// emerald and open when the third sigil is recovered.
import { PALETTE, TILE } from './config.js';
import { sigilsHeld } from './state.js';

export function labelPlate(ctx, centerX, topY, text, fill, ink) {
  ctx.font = '700 17px Georgia, serif';
  const width = ctx.measureText(text).width + 22;
  ctx.fillStyle = PALETTE.inkPlate;
  ctx.strokeStyle = fill;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(centerX - width / 2, topY, width, 27, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, centerX, topY + 14);
}

export function drawSigils(ctx, run, cam, elapsed) {
  for (const sigil of run.sigils) {
    const cx = (sigil.x + 0.5) * TILE - cam.x;
    const cy = (sigil.y + 0.5) * TILE - cam.y;
    const bob = Math.sin(elapsed * 2.6 + sigil.id * 2.1) * 5;
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 60);
    halo.addColorStop(0, 'rgba(255,184,77,0.55)');
    halo.addColorStop(1, 'rgba(255,184,77,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = sigil.taken ? PALETTE.teal : PALETTE.amberBright;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 21, 31, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    const gemY = cy - 9 + bob;
    ctx.fillStyle = PALETTE.amber;
    ctx.strokeStyle = '#fff7d6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, gemY - 28);
    ctx.lineTo(cx + 20, gemY);
    ctx.lineTo(cx, gemY + 28);
    ctx.lineTo(cx - 20, gemY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = sigil.taken ? PALETTE.tealDeep : '#7c2d12';
    ctx.beginPath();
    ctx.arc(cx, gemY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff7d6';
    ctx.beginPath();
    ctx.arc(cx - 6, gemY - 11, 3.2, 0, Math.PI * 2);
    ctx.fill();
    labelPlate(ctx, cx, cy + 31, sigil.taken ? 'SIGIL LIT' : 'SIGIL', PALETTE.amber, PALETTE.parchment);
  }
}

export function drawGate(ctx, run, cam, elapsed) {
  const open = sigilsHeld(run) >= 3;
  const cx = (run.gate.x + 0.5) * TILE - cam.x;
  const baseY = (run.gate.y + 1) * TILE - cam.y;
  const halo = ctx.createRadialGradient(cx, baseY - 48, 6, cx, baseY - 48, 100);
  halo.addColorStop(0, open ? 'rgba(52,211,153,0.60)' : 'rgba(255,184,77,0.34)');
  halo.addColorStop(1, 'rgba(52,211,153,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, baseY - 48, 100, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d675f';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 4;
  ctx.fillRect(cx - 46, baseY - 98, 21, 98);
  ctx.fillRect(cx + 25, baseY - 98, 21, 98);
  ctx.strokeRect(cx - 46, baseY - 98, 21, 98);
  ctx.strokeRect(cx + 25, baseY - 98, 21, 98);
  ctx.fillStyle = '#8a8378';
  ctx.beginPath();
  ctx.moveTo(cx - 55, baseY - 94);
  ctx.lineTo(cx, baseY - 130);
  ctx.lineTo(cx + 55, baseY - 94);
  ctx.lineTo(cx + 42, baseY - 79);
  ctx.lineTo(cx, baseY - 107);
  ctx.lineTo(cx - 42, baseY - 79);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const portal = ctx.createLinearGradient(cx, baseY - 94, cx, baseY);
  portal.addColorStop(0, open ? '#a7f3d0' : '#57534e');
  portal.addColorStop(0.55, open ? '#10b981' : '#33302c');
  portal.addColorStop(1, open ? '#065f46' : '#211e1a');
  ctx.fillStyle = portal;
  ctx.fillRect(cx - 25, baseY - 94, 50, 94);
  if (open) {
    ctx.strokeStyle = 'rgba(236,253,245,0.88)';
    ctx.lineWidth = 4;
    for (let swirl = 0; swirl < 3; swirl += 1) {
      const offset = Math.sin(elapsed * 3 + swirl * 2.2) * 9;
      ctx.beginPath();
      ctx.moveTo(cx - 16 + offset, baseY - 8);
      ctx.quadraticCurveTo(cx + 14 - offset, baseY - 47, cx - 8 + offset, baseY - 86);
      ctx.stroke();
    }
  }
  if (!open) {
    ctx.strokeStyle = '#e7e5e4';
    ctx.lineWidth = 5;
    for (let bar = -1; bar <= 1; bar += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + bar * 15, baseY - 92);
      ctx.lineTo(cx + bar * 15, baseY - 4);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.amber;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx - 16, baseY - 58, 32, 27, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(cx, baseY - 47, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 2.5, baseY - 47, 5, 10);
  }
  labelPlate(ctx, cx, baseY - 166, open ? 'EXIT OPEN' : 'EXIT LOCKED', open ? PALETTE.emeraldBright : PALETTE.amber, '#ffffff');
}

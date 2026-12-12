// Keyboard and mouse input for Lantern Atlas.
// WASD and the arrow keys walk directly with wall sliding, while a
// mouse click drops a brass pin and the cartographer pathfinds to
// it, so the game plays with either hand the brief asks for.
const KEY_VECTORS = {
  KeyW: { x: 0, y: -1 },
  ArrowUp: { x: 0, y: -1 },
  KeyS: { x: 0, y: 1 },
  ArrowDown: { x: 0, y: 1 },
  KeyA: { x: -1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
  KeyD: { x: 1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

export function createInput(canvas, hooks) {
  const held = new Set();
  const onKeyDown = (event) => {
    const steering = KEY_VECTORS[event.code];
    if (steering) {
      held.add(event.code);
      event.preventDefault();
    }
    if (event.code === 'KeyR') {
      hooks.onRestart();
    }
    if (event.code === 'KeyP' || event.code === 'Escape') {
      hooks.onPause();
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      hooks.onConfirm();
      event.preventDefault();
    }
  };
  const onKeyUp = (event) => {
    held.delete(event.code);
  };
  const onPointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    const stageX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const stageY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    hooks.onStageClick(stageX, stageY);
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);
  const vector = () => {
    let x = 0;
    let y = 0;
    for (const code of held) {
      const step = KEY_VECTORS[code];
      x += step ? step.x : 0;
      y += step ? step.y : 0;
    }
    const length = Math.hypot(x, y);
    const scaled = length > 0 ? { x: x / length, y: y / length } : { x: 0, y: 0 };
    return scaled;
  };
  const anySteering = () => held.size > 0;
  return { vector, anySteering };
}

export function describeControls() {
  return 'WASD / arrows walk    Click: pathfind pin    R: new seed    P: pause';
}

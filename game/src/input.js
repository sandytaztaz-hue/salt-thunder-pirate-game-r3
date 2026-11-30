// Input: keyboard helm and sails, mouse cannon aim, and the shortcut keys.
// One shared object; the main loop reads it, the shot stager can preset it.
export function createInput() {
  return {
    left: false, right: false, up: false, down: false,
    mouse: { x: 640, y: 240, down: false, clicked: false },
    pressed: {}, // keys pressed this frame (edge-triggered)
  };
}

export function attachInput(input, canvas, handlers) {
  const keymap = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
  };
  window.addEventListener('keydown', (e) => {
    if (keymap[e.code]) { input[keymap[e.code]] = true; e.preventDefault(); }
    if (!e.repeat) {
      input.pressed[e.code] = true;
      if (handlers[e.code]) handlers[e.code]();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (keymap[e.code]) input[keymap[e.code]] = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    input.mouse.down = true;
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    if (handlers.click) handlers.click(input.mouse.x, input.mouse.y);
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
}

export function endFrame(input) {
  input.pressed = {};
  input.mouse.clicked = false;
}

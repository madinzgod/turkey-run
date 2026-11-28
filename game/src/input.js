// Gobble's Great Escape — keyboard and mouse input.
// One job: turn raw DOM events into a small, testable state object the game
// loop reads each frame. No game logic lives here.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered: cleared by consumePress()
  const clicks = []; // queued {x, y} in canvas coordinates
  let anyGesture = false;

  function toCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 1280,
      y: ((clientY - rect.top) / rect.height) * 720,
    };
  }

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.key.toLowerCase());
    keys.add(event.key.toLowerCase());
    anyGesture = true;
  }
  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }
  function onMouseDown(event) {
    clicks.push(toCanvas(event.clientX, event.clientY));
    anyGesture = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    held(key) {
      return keys.has(key);
    },
    // True once per physical press; callers consume it so a held key does
    // not re-trigger every frame.
    consumePress(...names) {
      for (const name of names) {
        if (pressed.has(name)) {
          pressed.delete(name);
          return true;
        }
      }
      return false;
    },
    clearPresses() {
      pressed.clear();
    },
    // Returns and clears queued clicks.
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    get anyGesture() {
      return anyGesture;
    },
    jumpHeld() {
      return keys.has(' ') || keys.has('arrowup') || keys.has('w');
    },
    hideHeld() {
      return keys.has('arrowdown') || keys.has('s');
    },
    dashHeld() {
      return keys.has('shift');
    },
  };
}

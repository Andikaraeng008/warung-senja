import { VIEW } from "./palette-and-tuning.js";

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * VIEW.width / rect.width,
    y: (event.clientY - rect.top) * VIEW.height / rect.height,
  };
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener("pointermove", (event) => {
    handlers.onMove(canvasPoint(canvas, event));
  });
  canvas.addEventListener("pointerdown", (event) => {
    canvas.focus();
    handlers.onPress(canvasPoint(canvas, event));
  });
  canvas.addEventListener("pointerleave", () => handlers.onMove(null));
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  window.addEventListener("keydown", (event) => {
    if (["Tab", "Space", "ArrowUp", "ArrowDown"].includes(event.code)) event.preventDefault();
    handlers.onKey(event);
  });
}

export function inventorySlotAt(point) {
  if (!point || point.y < 638 || point.y > 706) return -1;
  for (let i = 0; i < 8; i++) {
    const x = 166 + i * 92;
    if (point.x >= x && point.x <= x + 80) return i;
  }
  return -1;
}

export function pointInRect(point, rect) {
  return point && point.x >= rect.x && point.x <= rect.x + rect.w &&
    point.y >= rect.y && point.y <= rect.y + rect.h;
}

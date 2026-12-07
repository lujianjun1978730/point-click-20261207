// Pointer helpers: stage coordinates, hotspot picking, walk clamping.
import { SCENES } from "./data.js";

export function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 1280;
  const y = ((event.clientY - rect.top) / rect.height) * 720;
  return { x, y };
}

export function hotspotAt(state, x, y) {
  const scene = SCENES[state.scene];
  for (let i = scene.hotspots.length - 1; i >= 0; i--) {
    const h = scene.hotspots[i];
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

export function clampWalk(state, x, y) {
  const w = SCENES[state.scene].walk;
  return {
    x: Math.max(w.x1, Math.min(w.x2, x)),
    y: Math.max(w.y1, Math.min(w.y2, y)),
  };
}

export function verbLabel(state, hotspot) {
  if (!hotspot) return "";
  if (state.selectedItem) return `Use ${state.selectedItemName} on ${hotspot.label}`;
  const verb = state.verb === "walk" ? "Walk to" : state.verb[0].toUpperCase() + state.verb.slice(1);
  return `${verb} ${hotspot.label}`;
}

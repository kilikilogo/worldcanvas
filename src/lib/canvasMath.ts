import type { CanvasPoint } from "../types/canvas";

export interface ViewTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export function screenToWorld(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  transform: ViewTransform,
): CanvasPoint {
  return {
    x: (clientX - rect.left - transform.offsetX) / transform.scale,
    y: (clientY - rect.top - transform.offsetY) / transform.scale,
  };
}

export function clampZoom(value: number): number {
  return Math.min(4, Math.max(0.25, value));
}

export function distance(a: CanvasPoint, b: CanvasPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

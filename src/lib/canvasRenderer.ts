import type { Stroke } from "../types/canvas";
import type { ViewTransform } from "./canvasMath";

const ERASER_COLOR = "#ffffff";

export function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke): void {
  if (stroke.points.length < 2) return;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = stroke.size;
  ctx.strokeStyle = stroke.tool === "eraser" ? ERASER_COLOR : stroke.color;
  ctx.globalCompositeOperation = "source-over";

  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

  for (let i = 1; i < stroke.points.length - 1; i += 1) {
    const current = stroke.points[i];
    const next = stroke.points[i + 1];
    ctx.quadraticCurveTo(current.x, current.y, (current.x + next.x) / 2, (current.y + next.y) / 2);
  }

  const last = stroke.points[stroke.points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

export function drawCanvas(
  canvas: HTMLCanvasElement,
  strokes: Stroke[],
  transform: ViewTransform,
  activeStroke?: Stroke | null,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  ctx.save();
  ctx.setTransform(transform.scale, 0, 0, transform.scale, transform.offsetX, transform.offsetY);
  drawGrid(ctx);
  strokes.forEach((stroke) => drawStroke(ctx, stroke));
  if (activeStroke) drawStroke(ctx, activeStroke);
  ctx.restore();
}

function drawGrid(ctx: CanvasRenderingContext2D): void {
  const size = 64;
  const extent = 12000;

  ctx.save();
  ctx.strokeStyle = "#edf0f5";
  ctx.lineWidth = 1;
  ctx.beginPath();

  for (let x = -extent; x <= extent; x += size) {
    ctx.moveTo(x, -extent);
    ctx.lineTo(x, extent);
  }

  for (let y = -extent; y <= extent; y += size) {
    ctx.moveTo(-extent, y);
    ctx.lineTo(extent, y);
  }

  ctx.stroke();
  ctx.restore();
}

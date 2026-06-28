import { useCallback, useEffect, useRef, useState } from "react";
import { clampZoom, distance, screenToWorld, type ViewTransform } from "../lib/canvasMath";
import { drawCanvas } from "../lib/canvasRenderer";
import { throttle } from "../lib/throttle";
import type { CanvasPoint, DrawingTool, Stroke } from "../types/canvas";

interface CanvasBoardProps {
  anonymousId: string;
  color: string;
  protectedMode: boolean;
  room: string;
  size: number;
  strokes: Stroke[];
  tool: DrawingTool;
  zoom: number;
  onStrokeCommitted: (stroke: Stroke) => void;
  onZoomChange: (zoom: number) => void;
}

const INITIAL_TRANSFORM: ViewTransform = { scale: 1, offsetX: 0, offsetY: 0 };

export function CanvasBoard({
  anonymousId,
  color,
  protectedMode,
  room,
  size,
  strokes,
  tool,
  zoom,
  onStrokeCommitted,
  onZoomChange,
}: CanvasBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const pointersRef = useRef(new Map<number, PointerEvent>());
  const panStartRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const pinchStartRef = useRef<{ distance: number; scale: number } | null>(null);
  const [transform, setTransform] = useState(INITIAL_TRANSFORM);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);

  useEffect(() => {
    setTransform((current) => ({ ...current, scale: zoom }));
  }, [zoom]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawCanvas(canvas, strokes, transform, activeStrokeRef.current);
  }, [strokes, transform]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width);
      canvas.height = Math.floor(rect.height);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      redraw();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [redraw]);

  useEffect(() => {
    redraw();
  }, [activeStroke, redraw]);

  const throttledRedraw = useRef(throttle(() => redraw(), 16));

  const createStroke = useCallback(
    (point: CanvasPoint): Stroke => ({
      id: crypto.randomUUID(),
      userId: anonymousId,
      anonymousId,
      ownerId: anonymousId,
      points: [point],
      color,
      size,
      tool,
      createdAt: Date.now(),
      protected: protectedMode,
    }),
    [anonymousId, color, protectedMode, size, tool],
  );

  const updatePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.set(event.pointerId, event.nativeEvent);
  };

  const getWorldPoint = (event: React.PointerEvent<HTMLCanvasElement>): CanvasPoint => {
    const rect = event.currentTarget.getBoundingClientRect();
    return screenToWorld(event.clientX, event.clientY, rect, transform);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    updatePointer(event);

    if (event.pointerType === "touch" && pointersRef.current.size >= 2) {
      const points = Array.from(pointersRef.current.values());
      pinchStartRef.current = {
        distance: pointerDistance(points[0], points[1]),
        scale: transform.scale,
      };
      return;
    }

    if (event.button === 1 || event.altKey || event.metaKey || event.ctrlKey) {
      panStartRef.current = {
        x: event.clientX,
        y: event.clientY,
        offsetX: transform.offsetX,
        offsetY: transform.offsetY,
      };
      return;
    }

    const stroke = createStroke(getWorldPoint(event));
    activeStrokeRef.current = stroke;
    setActiveStroke(stroke);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    updatePointer(event);

    if (pinchStartRef.current && pointersRef.current.size >= 2) {
      const points = Array.from(pointersRef.current.values());
      const nextZoom = clampZoom((pointerDistance(points[0], points[1]) / pinchStartRef.current.distance) * pinchStartRef.current.scale);
      onZoomChange(nextZoom);
      return;
    }

    if (panStartRef.current) {
      const start = panStartRef.current;
      setTransform((current) => ({
        ...current,
        offsetX: start.offsetX + event.clientX - start.x,
        offsetY: start.offsetY + event.clientY - start.y,
      }));
      return;
    }

    const stroke = activeStrokeRef.current;
    if (!stroke) return;

    const point = getWorldPoint(event);
    const previous = stroke.points[stroke.points.length - 1];
    if (distance(previous, point) < 1.5) return;

    const nextStroke = { ...stroke, points: [...stroke.points, point] };
    activeStrokeRef.current = nextStroke;
    setActiveStroke(nextStroke);
    throttledRedraw.current();
  };

  const finishStroke = () => {
    const stroke = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setActiveStroke(null);
    panStartRef.current = null;
    pinchStartRef.current = null;

    if (stroke && stroke.points.length > 1) {
      onStrokeCommitted(stroke);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(event.pointerId);
    finishStroke();
  };

  const handleWheel = (event: React.WheelEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.08 : 0.08;
    onZoomChange(clampZoom(transform.scale + delta));
  };

  return (
    <section className="canvas-stage" aria-label={`${room} 共享画布`}>
      <canvas
        ref={canvasRef}
        className="drawing-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      />
    </section>
  );
}

function pointerDistance(a: PointerEvent, b: PointerEvent): number {
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
}

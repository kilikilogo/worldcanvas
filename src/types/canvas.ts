export type DrawingTool = "brush" | "eraser";

export type ConnectionState = "connecting" | "connected" | "reconnecting" | "offline";

export interface CanvasPoint {
  x: number;
  y: number;
  pressure?: number;
}

export interface Stroke {
  id: string;
  userId: string;
  anonymousId: string;
  ownerId: string;
  points: CanvasPoint[];
  color: string;
  size: number;
  tool: DrawingTool;
  createdAt: number;
  protected: boolean;
}

export type CanvasClientMessage =
  | { type: "hello"; anonymousId: string }
  | { type: "stroke"; stroke: Stroke }
  | { type: "clear-local"; userId: string; strokeIds: string[] }
  | { type: "cursor"; userId: string; point: CanvasPoint | null };

export type CanvasServerMessage =
  | { type: "init"; strokes: Stroke[]; onlineUsers: number }
  | { type: "stroke"; stroke: Stroke }
  | { type: "clear-local"; userId: string; strokeIds: string[] }
  | { type: "presence"; onlineUsers: number }
  | { type: "cursor"; userId: string; point: CanvasPoint | null }
  | { type: "error"; message: string };

export interface CanvasSnapshot {
  room: string;
  strokes: Stroke[];
  onlineUsers: number;
}

import { DurableObject } from "cloudflare:workers";
import type { CanvasClientMessage, CanvasServerMessage, Stroke } from "../src/types/canvas";

export interface Env {
  CANVAS_ROOM: DurableObjectNamespace<CanvasRoom>;
  ASSETS: Fetcher;
  WORLDCANVAS_DB?: D1Database;
  WORLDCANVAS_BUCKET?: R2Bucket;
  WORLDCANVAS_KV?: KVNamespace;
  PUBLIC_CANVAS_ROOM?: string;
  PUBLIC_TURNSTILE_SITE_KEY?: string;
}

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export class CanvasRoom extends DurableObject<Env> {
  private sessions = new Map<WebSocket, { anonymousId: string | null }>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS strokes (
          id TEXT PRIMARY KEY,
          owner_id TEXT NOT NULL,
          payload TEXT NOT NULL,
          created_at INTEGER NOT NULL
        )
      `);
      this.ctx.storage.sql.exec("CREATE INDEX IF NOT EXISTS idx_strokes_created_at ON strokes(created_at)");
    });
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.endsWith("/websocket")) {
      return this.handleWebSocket(request);
    }

    if (url.pathname.endsWith("/state")) {
      return Response.json(
        {
          room: this.roomName(url),
          strokes: this.getStrokes(),
          onlineUsers: this.sessions.size,
        },
        { headers: JSON_HEADERS },
      );
    }

    return Response.json({ error: "Not found" }, { status: 404, headers: JSON_HEADERS });
  }

  private handleWebSocket(request: Request): Response {
    if (request.headers.get("Upgrade") !== "websocket") {
      return Response.json({ error: "Expected websocket upgrade" }, { status: 426, headers: JSON_HEADERS });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    server.accept();
    this.sessions.set(server, { anonymousId: null });
    this.send(server, { type: "init", strokes: this.getStrokes(), onlineUsers: this.sessions.size });
    this.broadcastPresence();

    server.addEventListener("message", (event) => this.handleMessage(server, event));
    server.addEventListener("close", () => this.closeSession(server));
    server.addEventListener("error", () => this.closeSession(server));

    return new Response(null, { status: 101, webSocket: client });
  }

  private handleMessage(socket: WebSocket, event: MessageEvent): void {
    let message: CanvasClientMessage;

    try {
      message = JSON.parse(String(event.data)) as CanvasClientMessage;
    } catch {
      this.send(socket, { type: "error", message: "Invalid message format" });
      return;
    }

    if (message.type === "hello") {
      this.sessions.set(socket, { anonymousId: message.anonymousId });
      this.broadcastPresence();
      return;
    }

    if (message.type === "stroke") {
      if (!this.isValidStroke(message.stroke)) {
        this.send(socket, { type: "error", message: "Invalid stroke payload" });
        return;
      }

      this.saveStroke(message.stroke);
      this.broadcast({ type: "stroke", stroke: message.stroke }, socket);
      return;
    }

    if (message.type === "clear-local") {
      this.deleteStrokes(message.userId, message.strokeIds);
      this.broadcast({ type: "clear-local", userId: message.userId, strokeIds: message.strokeIds }, socket);
    }
  }

  private getStrokes(): Stroke[] {
    return this.ctx.storage.sql
      .exec<{ payload: string }>("SELECT payload FROM strokes ORDER BY created_at ASC LIMIT 5000")
      .toArray()
      .map((row) => JSON.parse(row.payload) as Stroke);
  }

  private saveStroke(stroke: Stroke): void {
    this.ctx.storage.sql.exec(
      "INSERT OR REPLACE INTO strokes (id, owner_id, payload, created_at) VALUES (?, ?, ?, ?)",
      stroke.id,
      stroke.ownerId,
      JSON.stringify(stroke),
      stroke.createdAt,
    );
  }

  private deleteStrokes(userId: string, strokeIds: string[]): void {
    for (const strokeId of strokeIds.slice(0, 500)) {
      this.ctx.storage.sql.exec("DELETE FROM strokes WHERE id = ? AND owner_id = ?", strokeId, userId);
    }
  }

  private closeSession(socket: WebSocket): void {
    this.sessions.delete(socket);
    this.broadcastPresence();
  }

  private broadcastPresence(): void {
    this.broadcast({ type: "presence", onlineUsers: this.sessions.size });
  }

  private broadcast(message: CanvasServerMessage, except?: WebSocket): void {
    const payload = JSON.stringify(message);
    for (const socket of this.sessions.keys()) {
      if (socket === except) continue;
      try {
        socket.send(payload);
      } catch {
        this.closeSession(socket);
      }
    }
  }

  private send(socket: WebSocket, message: CanvasServerMessage): void {
    socket.send(JSON.stringify(message));
  }

  private roomName(url: URL): string {
    const parts = url.pathname.split("/");
    return parts[3] || "global";
  }

  private isValidStroke(stroke: Stroke): boolean {
    return (
      typeof stroke.id === "string" &&
      typeof stroke.ownerId === "string" &&
      Array.isArray(stroke.points) &&
      stroke.points.length >= 2 &&
      stroke.points.length <= 3000 &&
      typeof stroke.createdAt === "number" &&
      (stroke.tool === "brush" || stroke.tool === "eraser")
    );
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    void ctx;
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/canvas/")) {
      const room = getRoomFromPath(url.pathname);
      if (!room) return Response.json({ error: "Missing canvas room" }, { status: 400, headers: JSON_HEADERS });

      const stub = env.CANVAS_ROOM.getByName(room);
      return stub.fetch(request);
    }

    return env.ASSETS.fetch(request);
  },
};

function getRoomFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/api\/canvas\/([^/]+)\/(?:state|websocket)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

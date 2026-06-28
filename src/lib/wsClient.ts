import type { CanvasClientMessage, CanvasServerMessage, ConnectionState } from "../types/canvas";

interface CanvasSocketOptions {
  room: string;
  anonymousId: string;
  onMessage: (message: CanvasServerMessage) => void;
  onStateChange: (state: ConnectionState) => void;
}

export class CanvasSocket {
  private socket: WebSocket | null = null;
  private reconnectTimer: number | undefined;
  private reconnectAttempts = 0;
  private manuallyClosed = false;

  constructor(private readonly options: CanvasSocketOptions) {}

  connect(): void {
    this.manuallyClosed = false;
    this.options.onStateChange(this.reconnectAttempts > 0 ? "reconnecting" : "connecting");

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${protocol}//${window.location.host}/api/canvas/${encodeURIComponent(
      this.options.room,
    )}/websocket`;

    this.socket = new WebSocket(url);
    this.socket.addEventListener("open", () => {
      this.reconnectAttempts = 0;
      this.options.onStateChange("connected");
      this.send({ type: "hello", anonymousId: this.options.anonymousId });
    });

    this.socket.addEventListener("message", (event) => {
      try {
        this.options.onMessage(JSON.parse(event.data as string) as CanvasServerMessage);
      } catch {
        this.options.onMessage({ type: "error", message: "收到无法解析的同步消息。" });
      }
    });

    this.socket.addEventListener("close", () => this.scheduleReconnect());
    this.socket.addEventListener("error", () => this.socket?.close());
  }

  send(message: CanvasClientMessage): void {
    if (this.socket?.readyState !== WebSocket.OPEN) return;
    this.socket.send(JSON.stringify(message));
  }

  close(): void {
    this.manuallyClosed = true;
    if (this.reconnectTimer !== undefined) window.clearTimeout(this.reconnectTimer);
    this.socket?.close();
    this.options.onStateChange("offline");
  }

  private scheduleReconnect(): void {
    if (this.manuallyClosed) return;
    this.options.onStateChange("reconnecting");
    this.reconnectAttempts += 1;
    const delay = Math.min(8000, 600 * 2 ** Math.min(this.reconnectAttempts, 5));
    this.reconnectTimer = window.setTimeout(() => this.connect(), delay);
  }
}

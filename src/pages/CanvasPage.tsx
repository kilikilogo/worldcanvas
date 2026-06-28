import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CanvasBoard } from "../components/CanvasBoard";
import { ConnectionStatus } from "../components/ConnectionStatus";
import { ErrorNotice } from "../components/ErrorNotice";
import { MiniMap } from "../components/MiniMap";
import { OnlineUsersBadge } from "../components/OnlineUsersBadge";
import { Toolbar } from "../components/Toolbar";
import { ZoomControls } from "../components/ZoomControls";
import { getAnonymousId } from "../lib/anonymousId";
import { CanvasSocket } from "../lib/wsClient";
import type { CanvasServerMessage, ConnectionState, DrawingTool, Stroke } from "../types/canvas";

const DEFAULT_ROOM = "global";

export function CanvasPage() {
  const anonymousId = useMemo(() => getAnonymousId(), []);
  const room = new URLSearchParams(window.location.search).get("room") || DEFAULT_ROOM;
  const socketRef = useRef<CanvasSocket | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [connection, setConnection] = useState<ConnectionState>("connecting");
  const [onlineUsers, setOnlineUsers] = useState(0);
  const [color, setColor] = useState("#1d4ed8");
  const [size, setSize] = useState(8);
  const [tool, setTool] = useState<DrawingTool>("brush");
  const [protectedMode, setProtectedMode] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const handleMessage = useCallback((message: CanvasServerMessage) => {
    if (message.type === "init") {
      setStrokes(message.strokes);
      setOnlineUsers(message.onlineUsers);
      return;
    }

    if (message.type === "stroke") {
      setStrokes((current) => (current.some((stroke) => stroke.id === message.stroke.id) ? current : [...current, message.stroke]));
      return;
    }

    if (message.type === "clear-local") {
      setStrokes((current) => current.filter((stroke) => !message.strokeIds.includes(stroke.id)));
      return;
    }

    if (message.type === "presence") {
      setOnlineUsers(message.onlineUsers);
      return;
    }

    if (message.type === "error") {
      setError(message.message);
    }
  }, []);

  useEffect(() => {
    const socket = new CanvasSocket({
      room,
      anonymousId,
      onMessage: handleMessage,
      onStateChange: setConnection,
    });

    socketRef.current = socket;
    socket.connect();

    return () => socket.close();
  }, [anonymousId, handleMessage, room]);

  const handleStrokeCommitted = useCallback((stroke: Stroke) => {
    setStrokes((current) => [...current, stroke]);
    socketRef.current?.send({ type: "stroke", stroke });
  }, []);

  const handleClearMine = useCallback(() => {
    const strokeIds = strokes.filter((stroke) => stroke.ownerId === anonymousId).map((stroke) => stroke.id);
    setStrokes((current) => current.filter((stroke) => stroke.ownerId !== anonymousId));
    socketRef.current?.send({ type: "clear-local", userId: anonymousId, strokeIds });
  }, [anonymousId, strokes]);

  return (
    <main className="canvas-page">
      <div className="canvas-topbar">
        <a className="canvas-brand" href="/">
          WorldCanvas
        </a>
        <div className="canvas-status-group">
          <OnlineUsersBadge count={onlineUsers} />
          <ConnectionStatus state={connection} />
        </div>
      </div>

      <CanvasBoard
        anonymousId={anonymousId}
        color={color}
        protectedMode={protectedMode}
        room={room}
        size={size}
        strokes={strokes}
        tool={tool}
        zoom={zoom}
        onStrokeCommitted={handleStrokeCommitted}
        onZoomChange={setZoom}
      />

      <Toolbar
        color={color}
        protectedMode={protectedMode}
        size={size}
        tool={tool}
        onClearMine={handleClearMine}
        onColorChange={setColor}
        onProtectedModeChange={setProtectedMode}
        onSizeChange={setSize}
        onToolChange={setTool}
      />

      <ZoomControls zoom={zoom} onZoomChange={setZoom} />
      <MiniMap />
      {error && <ErrorNotice message={error} onDismiss={() => setError(null)} />}
    </main>
  );
}

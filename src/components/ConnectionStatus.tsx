import { Wifi, WifiOff } from "lucide-react";
import type { ConnectionState } from "../types/canvas";

const LABELS: Record<ConnectionState, string> = {
  connecting: "连接中",
  connected: "已连接",
  reconnecting: "重连中",
  offline: "离线",
};

interface ConnectionStatusProps {
  state: ConnectionState;
}

export function ConnectionStatus({ state }: ConnectionStatusProps) {
  const online = state === "connected";
  return (
    <div className={`connection-status ${online ? "online" : "offline"}`} title="连接状态">
      {online ? <Wifi size={16} /> : <WifiOff size={16} />}
      <span>{LABELS[state]}</span>
    </div>
  );
}

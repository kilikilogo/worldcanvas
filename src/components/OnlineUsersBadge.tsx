import { Users } from "lucide-react";

interface OnlineUsersBadgeProps {
  count: number;
}

export function OnlineUsersBadge({ count }: OnlineUsersBadgeProps) {
  return (
    <div className="status-pill" title="在线人数">
      <Users size={16} />
      <span>{count}</span>
    </div>
  );
}

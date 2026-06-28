import { X } from "lucide-react";

interface ErrorNoticeProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorNotice({ message, onDismiss }: ErrorNoticeProps) {
  return (
    <div className="error-notice" role="alert">
      <span>{message}</span>
      <button type="button" aria-label="关闭错误提示" onClick={onDismiss}>
        <X size={16} />
      </button>
    </div>
  );
}

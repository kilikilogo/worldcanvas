import type { ReactNode } from "react";

interface ProtectedToggleProps {
  checked: boolean;
  children: ReactNode;
  onChange: (checked: boolean) => void;
}

export function ProtectedToggle({ checked, children, onChange }: ProtectedToggleProps) {
  return (
    <button
      className={checked ? "protected-toggle active" : "protected-toggle"}
      type="button"
      title="保护当前笔迹"
      aria-pressed={checked}
      onClick={() => onChange(!checked)}
    >
      {children}
      <span>保护</span>
    </button>
  );
}

import { Brush, Eraser, RotateCcw, Shield } from "lucide-react";
import type { DrawingTool } from "../types/canvas";
import { BrushSizeSelector } from "./BrushSizeSelector";
import { ColorPicker } from "./ColorPicker";
import { ProtectedToggle } from "./ProtectedToggle";

interface ToolbarProps {
  color: string;
  protectedMode: boolean;
  size: number;
  tool: DrawingTool;
  onClearMine: () => void;
  onColorChange: (color: string) => void;
  onProtectedModeChange: (enabled: boolean) => void;
  onSizeChange: (size: number) => void;
  onToolChange: (tool: DrawingTool) => void;
}

export function Toolbar({
  color,
  protectedMode,
  size,
  tool,
  onClearMine,
  onColorChange,
  onProtectedModeChange,
  onSizeChange,
  onToolChange,
}: ToolbarProps) {
  return (
    <aside className="toolbar" aria-label="绘画工具">
      <div className="tool-group">
        <button
          className={tool === "brush" ? "icon-button active" : "icon-button"}
          type="button"
          title="画笔"
          aria-label="画笔"
          onClick={() => onToolChange("brush")}
        >
          <Brush size={20} />
        </button>
        <button
          className={tool === "eraser" ? "icon-button active" : "icon-button"}
          type="button"
          title="橡皮擦"
          aria-label="橡皮擦"
          onClick={() => onToolChange("eraser")}
        >
          <Eraser size={20} />
        </button>
      </div>

      <ColorPicker value={color} onChange={onColorChange} />
      <BrushSizeSelector value={size} onChange={onSizeChange} />

      <ProtectedToggle checked={protectedMode} onChange={onProtectedModeChange}>
        <Shield size={17} />
      </ProtectedToggle>

      <button className="icon-button subtle" type="button" title="清空我当前的笔迹" aria-label="清空我当前的笔迹" onClick={onClearMine}>
        <RotateCcw size={19} />
      </button>
    </aside>
  );
}

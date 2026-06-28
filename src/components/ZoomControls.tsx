import { Minus, Plus, RotateCcw } from "lucide-react";
import { clampZoom } from "../lib/canvasMath";

interface ZoomControlsProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

export function ZoomControls({ zoom, onZoomChange }: ZoomControlsProps) {
  return (
    <div className="zoom-controls" aria-label="缩放控制">
      <button type="button" aria-label="缩小" title="缩小" onClick={() => onZoomChange(clampZoom(zoom - 0.15))}>
        <Minus size={17} />
      </button>
      <span>{Math.round(zoom * 100)}%</span>
      <button type="button" aria-label="放大" title="放大" onClick={() => onZoomChange(clampZoom(zoom + 0.15))}>
        <Plus size={17} />
      </button>
      <button type="button" aria-label="重置缩放" title="重置缩放" onClick={() => onZoomChange(1)}>
        <RotateCcw size={16} />
      </button>
    </div>
  );
}

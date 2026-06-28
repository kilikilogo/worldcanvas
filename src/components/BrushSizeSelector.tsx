interface BrushSizeSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

export function BrushSizeSelector({ value, onChange }: BrushSizeSelectorProps) {
  return (
    <label className="size-control">
      <span>{value}px</span>
      <input min="2" max="36" step="1" type="range" value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

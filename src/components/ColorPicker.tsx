const COLORS = ["#111827", "#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#2563eb", "#7c3aed", "#ec4899"];

interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="color-picker" aria-label="颜色选择">
      {COLORS.map((color) => (
        <button
          key={color}
          className={value === color ? "color-swatch active" : "color-swatch"}
          style={{ backgroundColor: color }}
          type="button"
          title={color}
          aria-label={`选择颜色 ${color}`}
          onClick={() => onChange(color)}
        />
      ))}
      <input aria-label="自定义颜色" type="color" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

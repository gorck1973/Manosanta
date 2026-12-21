import { Minus, Plus } from 'lucide-react';

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  unit: string;
  step?: number;
  min?: number;
  max?: number;
  hint?: string;
  onChange: (value: number) => void;
}

export function NumberField({
  id,
  label,
  value,
  unit,
  step = 0.5,
  min = 0,
  max = 500,
  hint,
  onChange,
}: NumberFieldProps) {
  const clamp = (n: number) => {
    const rounded = Math.round(n * 100) / 100;
    return Math.min(max, Math.max(min, rounded));
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      <div className="flex items-stretch rounded-lg border border-slate-300 bg-white overflow-hidden focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-700/15 transition-all">
        <button
          type="button"
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          aria-label={`Disminuir ${label}`}
          className="px-3 text-slate-600 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center border-r border-slate-200"
        >
          <Minus className="w-4 h-4" />
        </button>

        <div className="relative flex-1 flex items-center">
          <input
            id={id}
            type="number"
            inputMode="decimal"
            step={step}
            min={min}
            max={max}
            value={Number.isNaN(value) ? '' : value}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                onChange(min);
                return;
              }
              const parsed = parseFloat(raw.replace(',', '.'));
              if (!Number.isNaN(parsed)) {
                onChange(clamp(parsed));
              }
            }}
            className="w-full px-3 py-2 text-center font-mono text-base font-medium text-slate-900 tabular-nums bg-transparent focus:outline-none min-h-[44px]"
          />
          <span className="pr-3 text-xs font-medium text-slate-500 select-none shrink-0">
            {unit}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          aria-label={`Aumentar ${label}`}
          className="px-3 text-slate-600 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center border-l border-slate-200"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {hint && <p className="text-xs text-slate-500 leading-snug">{hint}</p>}
    </div>
  );
}

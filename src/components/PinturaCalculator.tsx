import { RotateCcw } from 'lucide-react';
import type {
  PaintMode,
  PaintType,
  PinturaInput,
  SurfaceCondition,
} from '../types/calculators';
import {
  calculatePintura,
  getConditionSpec,
  getPaintSpec,
} from '../utils/chileanStandards';
import { NumberField } from './NumberField';
import { PinturaBlueprint } from './PinturaBlueprint';
import { ResultsPanel } from './ResultsPanel';

export const DEFAULT_PINTURA: PinturaInput = {
  mode: 'room',
  roomLength: 4,
  roomWidth: 3.5,
  linearLength: 12,
  height: 2.4,
  includeCeiling: true,
  paintType: 'latex',
  condition: 'lisa',
  coats: 2,
  doors: 1,
  windows: 1,
  includePrimer: false,
  includeSupplies: true,
  wastePercent: 10,
};

interface PinturaCalculatorProps {
  value: PinturaInput;
  onChange: (next: PinturaInput) => void;
  onSave: (title: string, summaryText: string) => void;
  onNotify: (message: string) => void;
}

export function PinturaCalculator({
  value,
  onChange,
  onSave,
  onNotify,
}: PinturaCalculatorProps) {
  const result = calculatePintura(value);

  const update = <K extends keyof PinturaInput>(key: K, fieldValue: PinturaInput[K]) => {
    onChange({ ...value, [key]: fieldValue });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 lg:gap-8 items-start">
      <aside className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6 no-print">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Datos de Pintura</h1>
            <p className="text-xs text-slate-500 mt-0.5">Galones (3,785 L) y tinetas (4 gal)</p>
          </div>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_PINTURA)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        </div>

        {/* Step 1 */}
        <div className="space-y-4">
          <h2 className="text-xs font-semibold text-blue-800">1. ¿Cómo quieres medir?</h2>

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'room', label: 'Por pieza' },
                { id: 'linear', label: 'Por metros muro' },
              ] as Array<{ id: PaintMode; label: string }>
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => update('mode', mode.id)}
                className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                  value.mode === mode.id
                    ? 'bg-white text-blue-800 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {value.mode === 'room' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                <NumberField
                  id="pintura-largo"
                  label="Largo pieza"
                  value={value.roomLength}
                  unit="m"
                  step={0.5}
                  min={0.5}
                  max={40}
                  onChange={(v) => update('roomLength', v)}
                />
                <NumberField
                  id="pintura-ancho"
                  label="Ancho pieza"
                  value={value.roomWidth}
                  unit="m"
                  step={0.5}
                  min={0.5}
                  max={40}
                  onChange={(v) => update('roomWidth', v)}
                />
              </div>
              <label className="flex items-center gap-3 cursor-pointer min-h-[36px]">
                <input
                  type="checkbox"
                  checked={value.includeCeiling}
                  onChange={(e) => update('includeCeiling', e.target.checked)}
                  className="w-4.5 h-4.5 accent-blue-700 rounded cursor-pointer shrink-0"
                />
                <span className="text-sm text-slate-800">Incluir pintura del cielo</span>
              </label>
            </>
          ) : (
            <NumberField
              id="pintura-lineal"
              label="Largo total de muros"
              value={value.linearLength}
              unit="m"
              step={1}
              min={1}
              max={200}
              hint="Suma el largo de todas las paredes que vas a pintar."
              onChange={(v) => update('linearLength', v)}
            />
          )}

          <NumberField
            id="pintura-alto"
            label="Altura de muros"
            value={value.height}
            unit="m"
            step={0.1}
            min={1.2}
            max={6}
            onChange={(v) => update('height', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <NumberField
              id="pintura-puertas"
              label="Puertas"
              value={value.doors}
              unit="un."
              step={1}
              min={0}
              max={15}
              onChange={(v) => update('doors', Math.round(v))}
            />
            <NumberField
              id="pintura-ventanas"
              label="Ventanas"
              value={value.windows}
              unit="un."
              step={1}
              min={0}
              max={15}
              onChange={(v) => update('windows', Math.round(v))}
            />
          </div>
        </div>

        {/* Step 2 */}
        <div className="space-y-4 pt-5 border-t border-slate-200">
          <h2 className="text-xs font-semibold text-blue-800">2. Pintura y superficie</h2>

          <div className="space-y-1.5">
            <label htmlFor="pintura-tipo" className="block text-sm font-medium text-slate-800">
              Tipo de pintura
            </label>
            <select
              id="pintura-tipo"
              value={value.paintType}
              onChange={(e) => update('paintType', e.target.value as PaintType)}
              className="w-full px-3 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 min-h-[44px]"
            >
              <option value="latex">Látex Interior (~35 m²/galón)</option>
              <option value="esmalte_agua">Esmalte al Agua (~32 m²/galón)</option>
              <option value="esmalte_sintetico">Esmalte Sintético / Óleo (~38 m²/galón)</option>
              <option value="fachada">Fachada / Exterior (~28 m²/galón)</option>
            </select>
            <p className="text-xs text-slate-500">
              Uso ideal: {getPaintSpec(value.paintType).use}.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pintura-estado" className="block text-sm font-medium text-slate-800">
              Estado del muro
            </label>
            <select
              id="pintura-estado"
              value={value.condition}
              onChange={(e) => {
                const next = e.target.value as SurfaceCondition;
                onChange({
                  ...value,
                  condition: next,
                  includePrimer: next === 'nueva' ? true : value.includePrimer,
                });
              }}
              className="w-full px-3 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 min-h-[44px]"
            >
              <option value="lisa">Lisa ya pintada (consumo normal)</option>
              <option value="nueva">Nueva / yeso-cartón o estuco liso</option>
              <option value="aspera">Áspera / grano o ladrillo</option>
            </select>
            <p className="text-xs text-slate-500">{getConditionSpec(value.condition).desc}.</p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">Manos (capas)</span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {([1, 2, 3] as Array<1 | 2 | 3>).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => update('coats', c)}
                  className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                    value.coats === c
                      ? 'bg-white text-blue-800 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {c} {c === 1 ? 'mano' : 'manos'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="space-y-4 pt-5 border-t border-slate-200">
          <h2 className="text-xs font-semibold text-blue-800">3. Preparación e insumos</h2>

          <div className="space-y-2.5">
            <label className="flex items-center gap-3 cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={value.includePrimer}
                onChange={(e) => update('includePrimer', e.target.checked)}
                className="w-4.5 h-4.5 accent-blue-700 rounded cursor-pointer shrink-0"
              />
              <span className="text-sm text-slate-800">Agregar sellador / imprimante (1 mano)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={value.includeSupplies}
                onChange={(e) => update('includeSupplies', e.target.checked)}
                className="w-4.5 h-4.5 accent-blue-700 rounded cursor-pointer shrink-0"
              />
              <span className="text-sm text-slate-800">Incluir cinta, lijas, plástico y rodillo</span>
            </label>
          </div>

          <NumberField
            id="pintura-waste"
            label="Margen de merma"
            value={value.wastePercent}
            unit="%"
            step={1}
            min={0}
            max={25}
            hint="Recomendado: 10% por absorción del rodillo y recortes."
            onChange={(v) => update('wastePercent', v)}
          />
        </div>
      </aside>

      <div className="space-y-6 min-w-0">
        <ResultsPanel
          result={result}
          onSave={() =>
            onSave(
              result.title,
              `${result.subtitle} · ${result.summary[0].value} ${result.summary[0].unit} · ${result.summary[1].value} m²`
            )
          }
          onNotify={onNotify}
        />
        <PinturaBlueprint input={value} />
      </div>
    </div>
  );
}

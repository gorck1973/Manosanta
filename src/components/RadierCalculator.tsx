import { RotateCcw } from 'lucide-react';
import type {
  CementBagWeight,
  ConcreteGrade,
  MeshType,
  RadierInput,
} from '../types/calculators';
import { calculateRadier, getConcreteSpec } from '../utils/chileanStandards';
import { NumberField } from './NumberField';
import { RadierBlueprint } from './RadierBlueprint';
import { ResultsPanel } from './ResultsPanel';

export const DEFAULT_RADIER: RadierInput = {
  length: 6,
  width: 4,
  thicknessCm: 10,
  baseThicknessCm: 10,
  grade: 'G20',
  bagWeight: 25,
  includePolyethylene: true,
  meshType: 'C92',
  includeFormwork: true,
  wastePercent: 5,
};

interface RadierCalculatorProps {
  value: RadierInput;
  onChange: (next: RadierInput) => void;
  onSave: (title: string, summaryText: string) => void;
  onNotify: (message: string) => void;
}

const GRADES: ConcreteGrade[] = ['G15', 'G20', 'G25'];
const MESHES: Array<{ id: MeshType; label: string }> = [
  { id: 'none', label: 'Sin malla' },
  { id: 'C92', label: 'Acma C-92' },
  { id: 'C139', label: 'Acma C-139' },
];

export function RadierCalculator({
  value,
  onChange,
  onSave,
  onNotify,
}: RadierCalculatorProps) {
  const result = calculateRadier(value);

  const update = <K extends keyof RadierInput>(key: K, fieldValue: RadierInput[K]) => {
    onChange({ ...value, [key]: fieldValue });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 lg:gap-8 items-start">
      {/* Left column: Simple step-by-step form */}
      <aside className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6 no-print">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Datos del Radier</h1>
            <p className="text-xs text-slate-500 mt-0.5">Ingresa las medidas de la obra</p>
          </div>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_RADIER)}
            title="Restablecer valores de ejemplo"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        </div>

        {/* Step 1 */}
        <div className="space-y-4">
          <h2 className="text-xs font-semibold text-blue-800 tracking-normal">
            1. Medidas principales
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <NumberField
              id="radier-length"
              label="Largo"
              value={value.length}
              unit="m"
              step={0.5}
              min={0.5}
              max={100}
              onChange={(v) => update('length', v)}
            />
            <NumberField
              id="radier-width"
              label="Ancho"
              value={value.width}
              unit="m"
              step={0.5}
              min={0.5}
              max={100}
              onChange={(v) => update('width', v)}
            />
          </div>
          <NumberField
            id="radier-thickness"
            label="Espesor del hormigón"
            value={value.thicknessCm}
            unit="cm"
            step={1}
            min={5}
            max={35}
            hint="Estándar vivienda: 10 cm. Estacionamiento: 12 a 15 cm."
            onChange={(v) => update('thicknessCm', v)}
          />
          <NumberField
            id="radier-base"
            label="Base estabilizada / ripio"
            value={value.baseThicknessCm}
            unit="cm"
            step={5}
            min={0}
            max={40}
            hint="Pon 0 si ya existe una base compactada lista."
            onChange={(v) => update('baseThicknessCm', v)}
          />
        </div>

        {/* Step 2 */}
        <div className="space-y-4 pt-5 border-t border-slate-200">
          <h2 className="text-xs font-semibold text-blue-800">
            2. Hormigón y cemento
          </h2>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">
              Grado de resistencia (NCh 170)
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => update('grade', g)}
                  className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                    value.grade === g
                      ? 'bg-white text-blue-800 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              {getConcreteSpec(value.grade).label}: {getConcreteSpec(value.grade).use}.
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">
              Peso del saco de cemento
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {([25, 42.5] as CementBagWeight[]).map((weight) => (
                <button
                  key={weight}
                  type="button"
                  onClick={() => update('bagWeight', weight)}
                  className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                    value.bagWeight === weight
                      ? 'bg-white text-blue-800 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {weight === 25 ? '25 kg (ley Chile)' : '42,5 kg'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="space-y-4 pt-5 border-t border-slate-200">
          <h2 className="text-xs font-semibold text-blue-800">
            3. Capas y merma
          </h2>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">Malla electrosoldada</span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {MESHES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => update('meshType', m.id)}
                  className={`py-2 px-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                    value.meshType === m.id
                      ? 'bg-white text-blue-800 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-center gap-3 cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={value.includePolyethylene}
                onChange={(e) => update('includePolyethylene', e.target.checked)}
                className="w-4.5 h-4.5 accent-blue-700 rounded cursor-pointer shrink-0"
              />
              <span className="text-sm text-slate-800">Polietileno barrera humedad (200 µm)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={value.includeFormwork}
                onChange={(e) => update('includeFormwork', e.target.checked)}
                className="w-4.5 h-4.5 accent-blue-700 rounded cursor-pointer shrink-0"
              />
              <span className="text-sm text-slate-800">Incluir moldaje y estacas perimetrales</span>
            </label>
          </div>

          <NumberField
            id="radier-waste"
            label="Margen de merma / pérdida"
            value={value.wastePercent}
            unit="%"
            step={1}
            min={0}
            max={25}
            hint="Recomendado: 5% a 8%."
            onChange={(v) => update('wastePercent', v)}
          />
        </div>
      </aside>

      {/* Right column: Results + Technical Blueprint */}
      <div className="space-y-6 min-w-0">
        <ResultsPanel
          result={result}
          onSave={() =>
            onSave(
              result.title,
              `${result.subtitle} · ${result.summary[0].value} ${result.summary[0].unit} cemento · ${result.summary[1].value} m³`
            )
          }
          onNotify={onNotify}
        />
        <RadierBlueprint input={value} />
      </div>
    </div>
  );
}

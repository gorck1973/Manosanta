import { RotateCcw } from 'lucide-react';
import type {
  BoardLengthM,
  BoardType,
  FramingSystem,
  InsulationType,
  MetalSection,
  SidesCount,
  StudSpacingCm,
  TabiqueriaInput,
  WoodSection,
} from '../types/calculators';
import { calculateTabiqueria } from '../utils/chileanStandards';
import { NumberField } from './NumberField';
import { ResultsPanel } from './ResultsPanel';
import { TabiqueriaBlueprint } from './TabiqueriaBlueprint';

export const DEFAULT_TABIQUERIA: TabiqueriaInput = {
  length: 4,
  height: 2.4,
  system: 'madera',
  woodSection: '2x3',
  metalSection: 'C60',
  spacingCm: 60,
  boardType: 'ST',
  boardLength: 2.4,
  sides: 2,
  insulation: 'mineral50',
  doors: 1,
  windows: 0,
  includeFinishing: true,
  wastePercent: 10,
};

interface TabiqueriaCalculatorProps {
  value: TabiqueriaInput;
  onChange: (next: TabiqueriaInput) => void;
  onSave: (title: string, summaryText: string) => void;
  onNotify: (message: string) => void;
}

export function TabiqueriaCalculator({
  value,
  onChange,
  onSave,
  onNotify,
}: TabiqueriaCalculatorProps) {
  const result = calculateTabiqueria(value);

  const update = <K extends keyof TabiqueriaInput>(
    key: K,
    fieldValue: TabiqueriaInput[K]
  ) => {
    onChange({ ...value, [key]: fieldValue });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 lg:gap-8 items-start">
      <aside className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6 no-print">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Datos del Tabique</h1>
            <p className="text-xs text-slate-500 mt-0.5">Madera pino o Metalcon</p>
          </div>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_TABIQUERIA)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        </div>

        {/* Step 1 */}
        <div className="space-y-4">
          <h2 className="text-xs font-semibold text-blue-800">1. Medidas del muro</h2>
          <NumberField
            id="tabique-length"
            label="Largo del tabique"
            value={value.length}
            unit="m"
            step={0.5}
            min={0.5}
            max={60}
            onChange={(v) => update('length', v)}
          />
          <NumberField
            id="tabique-height"
            label="Altura"
            value={value.height}
            unit="m"
            step={0.1}
            min={1.2}
            max={5}
            hint="Altura estándar vivienda en Chile: 2,40 m."
            onChange={(v) => update('height', v)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <NumberField
              id="tabique-doors"
              label="Puertas"
              value={value.doors}
              unit="un."
              step={1}
              min={0}
              max={10}
              onChange={(v) => update('doors', Math.round(v))}
            />
            <NumberField
              id="tabique-windows"
              label="Ventanas"
              value={value.windows}
              unit="un."
              step={1}
              min={0}
              max={10}
              onChange={(v) => update('windows', Math.round(v))}
            />
          </div>
          <p className="text-xs text-slate-500 -mt-2">
            Descuento estándar: puerta 0,80×2,00 m y ventana 1,20×1,00 m.
          </p>
        </div>

        {/* Step 2 */}
        <div className="space-y-4 pt-5 border-t border-slate-200">
          <h2 className="text-xs font-semibold text-blue-800">2. Estructura</h2>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">Sistema constructivo</span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'madera', label: 'Madera pino' },
                  { id: 'metalcon', label: 'Metalcon' },
                ] as Array<{ id: FramingSystem; label: string }>
              ).map((sys) => (
                <button
                  key={sys.id}
                  type="button"
                  onClick={() => update('system', sys.id)}
                  className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                    value.system === sys.id
                      ? 'bg-white text-blue-800 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sys.label}
                </button>
              ))}
            </div>
          </div>

          {value.system === 'madera' ? (
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-800">Escuadría pino cepillado</span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {(['2x3', '2x4'] as WoodSection[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => update('woodSection', sec)}
                    className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                      value.woodSection === sec
                        ? 'bg-white text-blue-800 shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sec === '2x3' ? '2"×3"' : '2"×4"'}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-800">Perfil Metalcon</span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {(['C60', 'C90'] as MetalSection[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => update('metalSection', sec)}
                    className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                      value.metalSection === sec
                        ? 'bg-white text-blue-800 shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sec === 'C60' ? 'C60 (60 mm)' : 'C90 (90 mm)'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">
              Separación entre pie derechos
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {([40, 60] as StudSpacingCm[]).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => update('spacingCm', sp)}
                  className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                    value.spacingCm === sp
                      ? 'bg-white text-blue-800 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Cada {sp} cm
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="space-y-4 pt-5 border-t border-slate-200">
          <h2 className="text-xs font-semibold text-blue-800">
            3. Planchas, aislación y terminación
          </h2>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-800">
              Tipo de plancha yeso-cartón
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'ST', label: 'ST (10 mm)' },
                  { id: 'RH', label: 'RH (Verde)' },
                  { id: 'RF', label: 'RF (Fuego)' },
                ] as Array<{ id: BoardType; label: string }>
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => update('boardType', b.id)}
                  className={`py-2 px-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                    value.boardType === b.id
                      ? 'bg-white text-blue-800 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-800">Largo plancha</span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {([2.4, 3.0] as BoardLengthM[]).map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => update('boardLength', len)}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                      value.boardLength === len
                        ? 'bg-white text-blue-800 shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {len === 2.4 ? '2,40 m' : '3,00 m'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-800">Caras a forrar</span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {([1, 2] as SidesCount[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => update('sides', s)}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                      value.sides === s
                        ? 'bg-white text-blue-800 shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s} {s === 1 ? 'cara' : 'caras'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tabique-aislacion" className="block text-sm font-medium text-slate-800">
              Aislación interior (lana)
            </label>
            <select
              id="tabique-aislacion"
              value={value.insulation}
              onChange={(e) => update('insulation', e.target.value as InsulationType)}
              className="w-full px-3 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 min-h-[44px]"
            >
              <option value="none">Sin aislación</option>
              <option value="mineral50">Lana mineral 50 mm (rollo 12 m²)</option>
              <option value="vidrio50">Lana de vidrio 50 mm (rollo 14,4 m²)</option>
              <option value="vidrio80">Lana de vidrio 80 mm (rollo 9,6 m²)</option>
            </select>
          </div>

          <label className="flex items-center gap-3 cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={value.includeFinishing}
              onChange={(e) => update('includeFinishing', e.target.checked)}
              className="w-4.5 h-4.5 accent-blue-700 rounded cursor-pointer shrink-0"
            />
            <span className="text-sm text-slate-800">Incluir cinta y pasta para juntas</span>
          </label>

          <NumberField
            id="tabique-waste"
            label="Margen de merma / cortes"
            value={value.wastePercent}
            unit="%"
            step={1}
            min={0}
            max={25}
            hint="Recomendado: 10% para planchas y estructura."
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
              `${result.subtitle} · ${result.summary[0].value} planchas · ${result.summary[1].value} tiras`
            )
          }
          onNotify={onNotify}
        />
        <TabiqueriaBlueprint input={value} />
      </div>
    </div>
  );
}

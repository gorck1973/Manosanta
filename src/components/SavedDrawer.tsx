import { Trash2, ArrowUpRight, FolderOpen } from 'lucide-react';
import type { CalculatorTab, SavedCalculation } from '../types/calculators';

interface SavedSectionProps {
  items: SavedCalculation[];
  onLoad: (item: SavedCalculation) => void;
  onDelete: (id: string) => void;
}

const TAB_LABEL: Record<CalculatorTab, string> = {
  radier: 'Radier',
  tabiqueria: 'Tabiquería',
  pintura: 'Pintura',
};

export function SavedSection({ items, onLoad, onDelete }: SavedSectionProps) {
  if (items.length === 0) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-10 no-print">
        <div className="border-t border-slate-200 pt-6 flex items-center gap-3 text-sm text-slate-500">
          <FolderOpen className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span>
            Aquí aparecerán los cálculos que guardes con el botón <strong>Guardar</strong> para volver a revisarlos cuando los necesites.
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-10 no-print">
      <div className="border-t border-slate-200 pt-6">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="text-base font-semibold text-slate-900">Cálculos guardados</h2>
          <span className="text-xs text-slate-500">{items.length} en este equipo</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/70 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-medium text-sm text-slate-900 truncate">
                    {item.label}
                  </span>
                  <span className="text-xs text-slate-500">
                    {TAB_LABEL[item.tab]} · {item.createdAt}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 truncate">{item.summaryText}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onLoad(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap cursor-pointer min-h-[36px]"
                >
                  <span>Abrir</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Eliminar ${item.label}`}
                  className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

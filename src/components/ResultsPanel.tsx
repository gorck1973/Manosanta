import { Check, Copy, Bookmark, Info } from 'lucide-react';
import { useState } from 'react';
import type { CalculationResult } from '../types/calculators';
import { formatResultForWhatsApp } from '../utils/chileanStandards';

interface ResultsPanelProps {
  result: CalculationResult;
  onSave: () => void;
  onNotify: (message: string) => void;
}

export function ResultsPanel({ result, onSave, onNotify }: ResultsPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = formatResultForWhatsApp(result);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify('Lista copiada, lista para pegar en WhatsApp.');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      onNotify('No se pudo copiar automáticamente. Usa el botón Imprimir.');
    }
  };

  // Group materials sequentially preserving order
  const groups: Array<{ name: string; items: typeof result.materials }> = [];
  for (const item of result.materials) {
    const last = groups[groups.length - 1];
    if (!last || last.name !== item.group) {
      groups.push({ name: item.group, items: [item] });
    } else {
      last.items.push(item);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header summary + quick actions */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 print-break-inside-avoid">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {result.title}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{result.subtitle}</p>
            <p className="text-xs text-slate-500 mt-2">
              Normas de referencia:{' '}
              {result.norms.map((norm, i) => (
                <span key={norm}>
                  {i > 0 && <span aria-hidden="true"> · </span>}
                  <span>{norm}</span>
                </span>
              ))}
            </p>
          </div>

          <div className="flex items-center gap-2 no-print shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>Lista copiada</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>Copiar lista</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onSave}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-800 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <Bookmark className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <span>Guardar</span>
            </button>
          </div>
        </div>

        {/* 3 Clear KPI Totals (unboxed dividers, no cards within cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 pt-5">
          {result.summary.map((item, idx) => (
            <div
              key={item.label}
              className={`${idx === 0 ? 'sm:pr-5 pb-4 sm:pb-0' : idx === 1 ? 'sm:px-5 py-4 sm:py-0' : 'sm:pl-5 pt-4 sm:pt-0'}`}
            >
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                <span className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
                  {item.value}
                </span>
                <span className="text-sm font-medium text-slate-600">{item.unit}</span>
              </div>
              {item.detail && (
                <p className="text-xs text-slate-500 mt-1 leading-snug">{item.detail}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Detailed Material Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden print-break-inside-avoid">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-baseline justify-between gap-4">
          <h3 className="text-base font-semibold text-slate-900">
            Detalle de materiales para comprar
          </h3>
          <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
            {result.materials.length} partidas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-2.5 px-5">Material</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Especificación (Chile)</th>
                <th className="py-2.5 px-5 text-right whitespace-nowrap">Cantidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {groups.map((group) => (
                <GroupRows key={group.name} name={group.name} items={group.items} />
              ))}
            </tbody>
          </table>
        </div>

        {/* Technical notes & practical site tip */}
        <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-4 space-y-2.5">
          <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
            {result.notes.map((note) => (
              <li key={note} className="leading-relaxed">
                {note}
              </li>
            ))}
          </ul>

          <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/80">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs text-slate-800 leading-relaxed">
              <strong className="font-semibold text-amber-900">Ojo en obra: </strong>
              {result.siteTip}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function GroupRows({
  name,
  items,
}: {
  name: string;
  items: CalculationResult['materials'];
}) {
  return (
    <>
      <tr className="bg-slate-50/50">
        <td colSpan={3} className="py-1.5 px-5 text-xs font-semibold text-slate-700">
          {name}
        </td>
      </tr>
      {items.map((item) => (
        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
          <td className="py-3 px-5 align-top">
            <div className="font-medium text-slate-900">{item.name}</div>
            <div className="text-xs text-slate-500 mt-0.5 sm:hidden leading-snug">
              {item.spec}
            </div>
          </td>
          <td className="py-3 px-3 text-xs text-slate-600 align-top hidden sm:table-cell leading-relaxed">
            {item.spec}
          </td>
          <td className="py-3 px-5 text-right align-top whitespace-nowrap">
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {item.quantity}
            </span>{' '}
            <span className="text-xs text-slate-600">{item.unit}</span>
          </td>
        </tr>
      ))}
    </>
  );
}

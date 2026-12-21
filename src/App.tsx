import { useEffect, useState } from 'react';
import { FishLogo } from './components/FishLogo';
import { Header } from './components/Header';
import {
  DEFAULT_PINTURA,
  PinturaCalculator,
} from './components/PinturaCalculator';
import {
  DEFAULT_RADIER,
  RadierCalculator,
} from './components/RadierCalculator';
import { SavedSection } from './components/SavedDrawer';
import {
  DEFAULT_TABIQUERIA,
  TabiqueriaCalculator,
} from './components/TabiqueriaCalculator';
import type {
  CalculatorTab,
  PinturaInput,
  RadierInput,
  SavedCalculation,
  TabiqueriaInput,
} from './types/calculators';

const STORAGE_KEY = 'manosanta_saved_v1';

function loadSaved(): SavedCalculation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('radier');
  const [radier, setRadier] = useState<RadierInput>(DEFAULT_RADIER);
  const [tabiqueria, setTabiqueria] = useState<TabiqueriaInput>(DEFAULT_TABIQUERIA);
  const [pintura, setPintura] = useState<PinturaInput>(DEFAULT_PINTURA);
  const [saved, setSaved] = useState<SavedCalculation[]>(() => loadSaved());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Ignore storage quota errors
    }
  }, [saved]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2800);
  };

  const handleSave = (
    tab: CalculatorTab,
    title: string,
    summaryText: string,
    payload: RadierInput | TabiqueriaInput | PinturaInput
  ) => {
    const now = new Date();
    const createdAt = now.toLocaleDateString('es-CL', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    const entry: SavedCalculation = {
      id: `${Date.now()}`,
      label: title,
      tab,
      createdAt,
      summaryText,
      payload,
    };
    setSaved((prev) => [entry, ...prev].slice(0, 12));
    notify('Cálculo guardado en este equipo.');
  };

  const handleLoadSaved = (item: SavedCalculation) => {
    if (item.tab === 'radier') setRadier(item.payload as RadierInput);
    if (item.tab === 'tabiqueria') setTabiqueria(item.payload as TabiqueriaInput);
    if (item.tab === 'pintura') setPintura(item.payload as PinturaInput);
    setActiveTab(item.tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(`Se cargó: ${item.label}`);
  };

  const handleDeleteSaved = (id: string) => {
    setSaved((prev) => prev.filter((item) => item.id !== id));
    notify('Cálculo eliminado.');
  };

  return (
    <div id="inicio" className="min-h-screen flex flex-col bg-[#F5F7FA] text-slate-900">
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onPrint={() => window.print()}
      />

      {/* Print-only document header */}
      <div className="hidden print-only px-2 pb-4 mb-4 border-b border-slate-300">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-slate-900">
            <FishLogo className="w-8 h-5 shrink-0" />
            <span>MANOSANTA</span>
          </span>
          <span className="text-xs text-slate-600">
            Cálculo de materiales · Estándares de construcción chilenos (NCh / OGUC)
          </span>
        </div>
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-6">
        {activeTab === 'radier' && (
          <RadierCalculator
            value={radier}
            onChange={setRadier}
            onSave={(title, summary) => handleSave('radier', title, summary, radier)}
            onNotify={notify}
          />
        )}

        {activeTab === 'tabiqueria' && (
          <TabiqueriaCalculator
            value={tabiqueria}
            onChange={setTabiqueria}
            onSave={(title, summary) => handleSave('tabiqueria', title, summary, tabiqueria)}
            onNotify={notify}
          />
        )}

        {activeTab === 'pintura' && (
          <PinturaCalculator
            value={pintura}
            onChange={setPintura}
            onSave={(title, summary) => handleSave('pintura', title, summary, pintura)}
            onNotify={notify}
          />
        )}
      </main>

      <SavedSection
        items={saved}
        onLoad={handleLoadSaved}
        onDelete={handleDeleteSaved}
      />

      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 mt-6 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2 no-print">
        <p>
          MANOSANTA · Cubicaciones referenciales basadas en normativa chilena (NCh 170, NCh 1198, NCh 146, NCh 1007 y Ley 20.949).
        </p>
        <p className="text-slate-400">
          Confirme siempre las condiciones reales de terreno antes de comprar.
        </p>
      </footer>

      {/* Subtle toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 max-w-[calc(100vw-2rem)] text-center bg-slate-900 text-white text-sm font-medium rounded-lg shadow-lg no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

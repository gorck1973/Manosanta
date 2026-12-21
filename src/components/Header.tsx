import { Printer } from 'lucide-react';
import type { CalculatorTab } from '../types/calculators';
import { FishLogo } from './FishLogo';

interface HeaderProps {
  activeTab: CalculatorTab;
  onChangeTab: (tab: CalculatorTab) => void;
  onPrint: () => void;
}

const TABS: Array<{ id: CalculatorTab; label: string }> = [
  { id: 'radier', label: 'Radier' },
  { id: 'tabiqueria', label: 'Tabiquería' },
  { id: 'pintura', label: 'Pintura' },
];

export function Header({ activeTab, onChangeTab, onPrint }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 no-print">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Brand mark with fish icon */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            onChangeTab('radier');
          }}
          className="inline-flex items-center gap-1.5 sm:gap-2 font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          <FishLogo className="w-6 h-4 sm:w-7 sm:h-4.5 shrink-0" />
          <span>MANOSANTA</span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Calculadoras" className="hidden sm:flex items-center gap-6">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-blue-700' : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-blue-700" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 active:bg-blue-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Mobile tab strip inside compact sticky header (total height well under 15% of viewport) */}
      <nav
        aria-label="Calculadoras móvil"
        className="flex sm:hidden border-t border-slate-100 px-2"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`flex-1 py-2.5 text-sm font-medium text-center border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-600'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

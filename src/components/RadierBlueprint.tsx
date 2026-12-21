import { useState } from 'react';
import type { RadierInput } from '../types/calculators';
import { formatCL } from '../utils/chileanStandards';

interface RadierBlueprintProps {
  input: RadierInput;
}

type ViewMode = 'corte' | 'planta';

export function RadierBlueprint({ input }: RadierBlueprintProps) {
  const [view, setView] = useState<ViewMode>('corte');

  const length = Math.max(0.5, input.length);
  const width = Math.max(0.5, input.width);
  const area = length * width;
  const thicknessCm = Math.max(5, input.thicknessCm);
  const baseCm = Math.max(0, input.baseThicknessCm);

  // Planta scaling
  const planMaxW = 390;
  const planMaxH = 190;
  const scale = Math.min(planMaxW / length, planMaxH / width);
  const rectW = Math.max(120, length * scale);
  const rectH = Math.max(85, width * scale);
  const rectX = 280 - rectW / 2;
  const rectY = 148 - rectH / 2;

  // Contraction joints every ~3m
  const jointsX = Math.max(0, Math.floor(length / 3) - (length % 3 < 0.6 ? 1 : 0));
  const jointsY = Math.max(0, Math.floor(width / 3) - (width % 3 < 0.6 ? 1 : 0));

  // Section visual heights (bounded proportionally so every layer stays legible)
  const slabH = Math.min(68, Math.max(38, thicknessCm * 3.6));
  const baseH = baseCm > 0 ? Math.min(58, Math.max(30, baseCm * 2.8)) : 0;
  const slabTopY = 78;
  const slabBotY = slabTopY + slabH;
  const polyY = slabBotY + 3;
  const baseTopY = input.includePolyethylene ? slabBotY + 8 : slabBotY + 2;
  const baseBotY = baseTopY + baseH;
  const soilTopY = baseBotY;

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden print-break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Plano técnico — Radier</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Referencia constructiva · Medidas en metros (m) y centímetros (cm)
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg no-print">
          <button
            type="button"
            onClick={() => setView('corte')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'corte'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Corte constructivo
          </button>
          <button
            type="button"
            onClick={() => setView('planta')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'planta'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Vista en planta
          </button>
        </div>
      </div>

      <div className="blueprint-grid p-4">
        {view === 'corte' ? (
          <svg
            viewBox="0 0 600 280"
            className="w-full h-auto max-h-[300px] block"
            role="img"
            aria-label={`Corte constructivo de radier de ${thicknessCm} cm de espesor`}
          >
            <defs>
              <pattern id="concretePattern" width="22" height="22" patternUnits="userSpaceOnUse">
                <circle cx="4" cy="6" r="1.2" fill="#475569" opacity="0.45" />
                <circle cx="15" cy="4" r="0.9" fill="#334155" opacity="0.4" />
                <polygon points="9,14 13,11 14,16" fill="none" stroke="#475569" strokeWidth="0.7" opacity="0.45" />
                <circle cx="19" cy="17" r="1" fill="#475569" opacity="0.4" />
              </pattern>
              <pattern id="gravelPattern" width="24" height="16" patternUnits="userSpaceOnUse">
                <ellipse cx="6" cy="5" rx="4" ry="2.2" fill="none" stroke="#64748b" strokeWidth="0.9" />
                <ellipse cx="17" cy="6" rx="3.4" ry="2" fill="none" stroke="#64748b" strokeWidth="0.9" />
                <ellipse cx="12" cy="12" rx="4.2" ry="2.2" fill="none" stroke="#64748b" strokeWidth="0.9" />
                <ellipse cx="2" cy="13" rx="2.8" ry="1.8" fill="none" stroke="#64748b" strokeWidth="0.8" />
              </pattern>
              <pattern id="soilPattern" width="18" height="18" patternUnits="userSpaceOnUse">
                <line x1="0" y1="18" x2="18" y2="0" stroke="#94a3b8" strokeWidth="0.8" opacity="0.55" />
              </pattern>
            </defs>

            {/* Title block inside drawing */}
            <text x="20" y="24" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F" fontWeight="600">
              CORTE A–A · ESTRUCTURA DE RADIER ({input.grade})
            </text>
            <text x="20" y="39" fontFamily="Public Sans, sans-serif" fontSize="10" fill="#475569">
              Esquema sin escala exacta · Cotas reales indicadas
            </text>

            {/* Natural ground / soil */}
            <rect x="65" y={soilTopY} width="320" height="42" fill="#e2e8f0" />
            <rect x="65" y={soilTopY} width="320" height="42" fill="url(#soilPattern)" />
            <line x1="65" y1={soilTopY} x2="385" y2={soilTopY} stroke="#475569" strokeWidth="1.2" />

            {/* Base estabilizada / ripio */}
            {baseCm > 0 && (
              <>
                <rect x="65" y={baseTopY} width="320" height={baseH} fill="#f1f5f9" stroke="#334155" strokeWidth="1.2" />
                <rect x="65" y={baseTopY} width="320" height={baseH} fill="url(#gravelPattern)" />
              </>
            )}

            {/* Polietileno 200 micrones */}
            {input.includePolyethylene && (
              <path
                d={`M 65 ${slabTopY - 2} L 65 ${polyY} L 385 ${polyY} L 385 ${slabTopY - 2}`}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.4"
                strokeDasharray="6 2"
              />
            )}

            {/* Concrete slab */}
            <rect x="65" y={slabTopY} width="320" height={slabH} fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="65" y={slabTopY} width="320" height={slabH} fill="url(#concretePattern)" />

            {/* Malla Acma + separadores */}
            {input.meshType !== 'none' && (
              <>
                <line
                  x1="75"
                  y1={slabTopY + slabH * 0.62}
                  x2="375"
                  y2={slabTopY + slabH * 0.62}
                  stroke="#B45309"
                  strokeWidth="2.2"
                />
                {[95, 145, 195, 245, 295, 345].map((cx) => (
                  <g key={cx}>
                    <circle cx={cx} cy={slabTopY + slabH * 0.62} r="3" fill="#B45309" />
                    {cx % 100 === 45 && (
                      <rect
                        x={cx - 4}
                        y={slabTopY + slabH * 0.62 + 3}
                        width="8"
                        height={Math.max(4, slabBotY - (slabTopY + slabH * 0.62 + 3))}
                        fill="#475569"
                      />
                    )}
                  </g>
                ))}
              </>
            )}

            {/* Moldaje lateral */}
            {input.includeFormwork && (
              <>
                <rect x="52" y={slabTopY - 2} width="13" height={slabH + 10} fill="#d9b382" stroke="#78350f" strokeWidth="1.2" />
                <rect x="385" y={slabTopY - 2} width="13" height={slabH + 10} fill="#d9b382" stroke="#78350f" strokeWidth="1.2" />
              </>
            )}

            {/* Dimension lines on left */}
            <g fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#163A5F">
              {/* Slab thickness */}
              <line x1="36" y1={slabTopY} x2="36" y2={slabBotY} stroke="#163A5F" strokeWidth="1" />
              <line x1="31" y1={slabTopY} x2="48" y2={slabTopY} stroke="#163A5F" strokeWidth="1" />
              <line x1="31" y1={slabBotY} x2="48" y2={slabBotY} stroke="#163A5F" strokeWidth="1" />
              <text x="29" y={(slabTopY + slabBotY) / 2 + 3} textAnchor="end" fontWeight="600">
                {thicknessCm}cm
              </text>

              {/* Base thickness */}
              {baseCm > 0 && (
                <>
                  <line x1="36" y1={baseTopY} x2="36" y2={baseBotY} stroke="#163A5F" strokeWidth="1" />
                  <line x1="31" y1={baseTopY} x2="48" y2={baseTopY} stroke="#163A5F" strokeWidth="1" />
                  <line x1="31" y1={baseBotY} x2="48" y2={baseBotY} stroke="#163A5F" strokeWidth="1" />
                  <text x="29" y={(baseTopY + baseBotY) / 2 + 3} textAnchor="end" fontWeight="600">
                    {baseCm}cm
                  </text>
                </>
              )}
            </g>

            {/* Right callout annotations */}
            <g fontFamily="Public Sans, sans-serif" fontSize="10.5" fill="#0f172a">
              <line x1="385" y1={slabTopY + slabH * 0.28} x2="418" y2={slabTopY + slabH * 0.28} stroke="#163A5F" strokeWidth="0.9" />
              <circle cx="385" cy={slabTopY + slabH * 0.28} r="2.2" fill="#163A5F" />
              <text x="424" y={slabTopY + slabH * 0.28 + 3} fontWeight="600">
                Losa hormigón {input.grade} ({thicknessCm} cm)
              </text>

              {input.meshType !== 'none' && (
                <>
                  <line x1="345" y1={slabTopY + slabH * 0.62} x2="418" y2={slabTopY + slabH * 0.68} stroke="#B45309" strokeWidth="0.9" />
                  <circle cx="345" cy={slabTopY + slabH * 0.62} r="2.2" fill="#B45309" />
                  <text x="424" y={slabTopY + slabH * 0.68 + 3} fill="#92400e" fontWeight="600">
                    Malla Acma {input.meshType} + calugas
                  </text>
                </>
              )}

              {input.includePolyethylene && (
                <>
                  <line x1="378" y1={polyY} x2="418" y2={polyY + 12} stroke="#1D4ED8" strokeWidth="0.9" />
                  <circle cx="378" cy={polyY} r="2.2" fill="#1D4ED8" />
                  <text x="424" y={polyY + 15} fill="#1E40AF" fontWeight="600">
                    Polietileno 200 micrones
                  </text>
                </>
              )}

              {baseCm > 0 && (
                <>
                  <line x1="385" y1={baseTopY + baseH * 0.6} x2="418" y2={baseTopY + baseH * 0.6 + 6} stroke="#475569" strokeWidth="0.9" />
                  <circle cx="385" cy={baseTopY + baseH * 0.6} r="2.2" fill="#475569" />
                  <text x="424" y={baseTopY + baseH * 0.6 + 9} fill="#334155">
                    Base estabilizada ({baseCm} cm)
                  </text>
                </>
              )}

              <line x1="385" y1={soilTopY + 22} x2="418" y2={soilTopY + 22} stroke="#64748b" strokeWidth="0.9" />
              <circle cx="385" cy={soilTopY + 22} r="2.2" fill="#64748b" />
              <text x="424" y={soilTopY + 25} fill="#475569">
                Terreno natural compactado
              </text>
            </g>

            {/* Bottom note */}
            <text x="65" y={soilTopY + 58} fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#475569">
              Largo: {formatCL(length, 2)} m · Ancho: {formatCL(width, 2)} m · Área: {formatCL(area, 2)} m²
              {input.includeFormwork ? ' · Moldaje perimetral en pino bruto' : ''}
            </text>
          </svg>
        ) : (
          <svg
            viewBox="0 0 600 280"
            className="w-full h-auto max-h-[300px] block"
            role="img"
            aria-label={`Vista en planta de radier de ${formatCL(length, 1)} por ${formatCL(width, 1)} metros`}
          >
            <text x="20" y="24" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F" fontWeight="600">
              PLANTA SUPERIOR · {formatCL(length, 2)} × {formatCL(width, 2)} m
            </text>
            <text x="20" y="39" fontFamily="Public Sans, sans-serif" fontSize="10" fill="#475569">
              Juntas de retracción sugeridas cada ~3,0 m{input.meshType !== 'none' ? ` · Malla ${input.meshType}` : ''}
            </text>

            {/* Radier outline */}
            <rect
              x={rectX}
              y={rectY}
              width={rectW}
              height={rectH}
              fill="#e2e8f0"
              stroke="#0f172a"
              strokeWidth="2"
            />

            {/* Mesh subtle grid */}
            {input.meshType !== 'none' && (
              <g stroke="#B45309" strokeWidth="0.6" opacity="0.45">
                {Array.from({ length: 7 }).map((_, i) => {
                  const x = rectX + ((i + 1) * rectW) / 8;
                  return <line key={`mx-${i}`} x1={x} y1={rectY} x2={x} y2={rectY + rectH} />;
                })}
                {Array.from({ length: 4 }).map((_, i) => {
                  const y = rectY + ((i + 1) * rectH) / 5;
                  return <line key={`my-${i}`} x1={rectX} y1={y} x2={rectX + rectW} y2={y} />;
                })}
              </g>
            )}

            {/* Contraction joints */}
            <g stroke="#1D4ED8" strokeWidth="1.5" strokeDasharray="6 4">
              {Array.from({ length: jointsX }).map((_, i) => {
                const x = rectX + ((i + 1) * rectW) / (jointsX + 1);
                return <line key={`jx-${i}`} x1={x} y1={rectY} x2={x} y2={rectY + rectH} />;
              })}
              {Array.from({ length: jointsY }).map((_, i) => {
                const y = rectY + ((i + 1) * rectH) / (jointsY + 1);
                return <line key={`jy-${i}`} x1={rectX} y1={y} x2={rectX + rectW} y2={y} />;
              })}
            </g>

            {/* Center label */}
            <rect
              x={rectX + rectW / 2 - 58}
              y={rectY + rectH / 2 - 18}
              width="116"
              height="36"
              rx="4"
              fill="#ffffff"
              fillOpacity="0.9"
              stroke="#cbd5e1"
              strokeWidth="1"
            />
            <text
              x={rectX + rectW / 2}
              y={rectY + rectH / 2 - 2}
              textAnchor="middle"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="11"
              fontWeight="600"
              fill="#0f172a"
            >
              {formatCL(area, 1)} m²
            </text>
            <text
              x={rectX + rectW / 2}
              y={rectY + rectH / 2 + 12}
              textAnchor="middle"
              fontFamily="Public Sans, sans-serif"
              fontSize="9.5"
              fill="#475569"
            >
              e = {thicknessCm} cm · {input.grade}
            </text>

            {/* Top dimension (length) */}
            <g fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F">
              <line x1={rectX} y1={rectY - 18} x2={rectX + rectW} y2={rectY - 18} stroke="#163A5F" strokeWidth="1.1" />
              <line x1={rectX} y1={rectY - 24} x2={rectX} y2={rectY - 6} stroke="#163A5F" strokeWidth="1" />
              <line x1={rectX + rectW} y1={rectY - 24} x2={rectX + rectW} y2={rectY - 6} stroke="#163A5F" strokeWidth="1" />
              <text x={rectX + rectW / 2} y={rectY - 23} textAnchor="middle" fontWeight="600">
                {formatCL(length, 2)} m
              </text>
            </g>

            {/* Right dimension (width) */}
            <g fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F">
              <line x1={rectX + rectW + 20} y1={rectY} x2={rectX + rectW + 20} y2={rectY + rectH} stroke="#163A5F" strokeWidth="1.1" />
              <line x1={rectX + rectW + 8} y1={rectY} x2={rectX + rectW + 26} y2={rectY} stroke="#163A5F" strokeWidth="1" />
              <line x1={rectX + rectW + 8} y1={rectY + rectH} x2={rectX + rectW + 26} y2={rectY + rectH} stroke="#163A5F" strokeWidth="1" />
              <text x={rectX + rectW + 30} y={rectY + rectH / 2 + 4} textAnchor="start" fontWeight="600">
                {formatCL(width, 2)} m
              </text>
            </g>

            {/* Legend */}
            <g fontFamily="Public Sans, sans-serif" fontSize="10" fill="#334155">
              <line x1="20" y1="264" x2="46" y2="264" stroke="#1D4ED8" strokeWidth="1.6" strokeDasharray="5 3" />
              <text x="52" y="267">Junta de retracción (corte {formatCL(thicknessCm / 3, 1)} cm prof.)</text>
              {input.meshType !== 'none' && (
                <>
                  <line x1="295" y1="264" x2="321" y2="264" stroke="#B45309" strokeWidth="1.4" />
                  <text x="327" y="267">Malla Acma {input.meshType} (paño 2,60×5,00 m)</text>
                </>
              )}
            </g>
          </svg>
        )}
      </div>
    </section>
  );
}

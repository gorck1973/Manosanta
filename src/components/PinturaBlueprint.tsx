import { useState } from 'react';
import type { PinturaInput } from '../types/calculators';
import { formatCL, getPaintSpec } from '../utils/chileanStandards';

interface PinturaBlueprintProps {
  input: PinturaInput;
}

type ViewMode = 'desarrollo' | 'capas';

export function PinturaBlueprint({ input }: PinturaBlueprintProps) {
  const [view, setView] = useState<ViewMode>('desarrollo');

  const isRoom = input.mode === 'room';
  const height = Math.max(1.5, input.height);
  const paintSpec = getPaintSpec(input.paintType);

  const totalLinear = isRoom
    ? 2 * (Math.max(0.5, input.roomLength) + Math.max(0.5, input.roomWidth))
    : Math.max(1, input.linearLength);
  const grossWall = totalLinear * height;
  const doorArea = input.doors * 1.6;
  const winArea = input.windows * 1.2;
  const netWall = Math.max(0, grossWall - doorArea - winArea);
  const ceilingArea = isRoom && input.includeCeiling ? input.roomLength * input.roomWidth : 0;

  // Room segments for unfolded view
  const segments = isRoom
    ? [
        { label: 'Muro A', len: Math.max(0.5, input.roomLength) },
        { label: 'Muro B', len: Math.max(0.5, input.roomWidth) },
        { label: 'Muro C', len: Math.max(0.5, input.roomLength) },
        { label: 'Muro D', len: Math.max(0.5, input.roomWidth) },
      ]
    : [{ label: 'Superficie total de muros', len: totalLinear }];

  const drawX = 68;
  const drawY = 74;
  const drawW = 472;
  const drawH = 128;

  // Place sample doors & windows proportionally across unfolded strip
  const openingBadges: Array<{ type: 'door' | 'window'; x: number; y: number; w: number; h: number }> = [];
  let cursor = 24;
  for (let i = 0; i < Math.min(input.doors, 3); i++) {
    if (cursor + 32 < drawW - 12) {
      openingBadges.push({ type: 'door', x: drawX + cursor, y: drawY + drawH - 86, w: 30, h: 86 });
      cursor += 58;
    }
  }
  for (let i = 0; i < Math.min(input.windows, 4); i++) {
    if (cursor + 44 < drawW - 12) {
      openingBadges.push({ type: 'window', x: drawX + cursor, y: drawY + 28, w: 42, h: 42 });
      cursor += 64;
    }
  }

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden print-break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Plano técnico — Pintura</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isRoom ? 'Desarrollo de muros del ambiente' : 'Elevación de superficie lineal'} · Descuentos y capas
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg no-print">
          <button
            type="button"
            onClick={() => setView('desarrollo')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'desarrollo'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Desarrollo de muros
          </button>
          <button
            type="button"
            onClick={() => setView('capas')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'capas'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Capas y cielo
          </button>
        </div>
      </div>

      <div className="blueprint-grid p-4">
        {view === 'desarrollo' ? (
          <svg
            viewBox="0 0 600 265"
            className="w-full h-auto max-h-[290px] block"
            role="img"
            aria-label={`Desarrollo de muros de ${formatCL(netWall, 1)} metros cuadrados netos`}
          >
            <defs>
              <pattern id="skipHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#64748b" strokeWidth="1" opacity="0.45" />
              </pattern>
            </defs>

            <text x="20" y="24" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F" fontWeight="600">
              DESARROLLO DE MUROS · {formatCL(totalLinear, 1)} m × {formatCL(height, 2)} m
            </text>
            <text x="20" y="39" fontFamily="Public Sans, sans-serif" fontSize="10" fill="#475569">
              Área neta muros: {formatCL(netWall, 1)} m²
              {ceilingArea > 0 ? ` · Cielo incluido: ${formatCL(ceilingArea, 1)} m²` : ''}
            </text>

            {/* Wall strip segments */}
            {(() => {
              let xCursor = drawX;
              return segments.map((seg, idx) => {
                const segW = (seg.len / totalLinear) * drawW;
                const el = (
                  <g key={idx}>
                    <rect
                      x={xCursor}
                      y={drawY}
                      width={segW}
                      height={drawH}
                      fill="#dbeafe"
                      stroke="#163A5F"
                      strokeWidth="1.5"
                    />
                    <text
                      x={xCursor + segW / 2}
                      y={drawY + 18}
                      textAnchor="middle"
                      fontFamily="Public Sans, sans-serif"
                      fontSize="10"
                      fontWeight="600"
                      fill="#1e3a8a"
                    >
                      {seg.label}
                    </text>
                    <text
                      x={xCursor + segW / 2}
                      y={drawY + drawH + 16}
                      textAnchor="middle"
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="10"
                      fill="#163A5F"
                    >
                      {formatCL(seg.len, 1)} m
                    </text>
                  </g>
                );
                xCursor += segW;
                return el;
              });
            })()}

            {/* Subtracted doors / windows */}
            {openingBadges.map((op, i) => (
              <g key={i}>
                <rect
                  x={op.x}
                  y={op.y}
                  width={op.w}
                  height={op.h}
                  fill="#ffffff"
                  stroke="#475569"
                  strokeWidth="1.2"
                />
                <rect x={op.x} y={op.y} width={op.w} height={op.h} fill="url(#skipHatch)" />
                <text
                  x={op.x + op.w / 2}
                  y={op.y + op.h / 2 + 3}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="8.5"
                  fontWeight="600"
                  fill="#334155"
                >
                  {op.type === 'door' ? '-1,6' : '-1,2'}
                </text>
              </g>
            ))}

            {/* Height dimension */}
            <g fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F">
              <line x1={drawX - 18} y1={drawY} x2={drawX - 18} y2={drawY + drawH} stroke="#163A5F" strokeWidth="1.1" />
              <line x1={drawX - 24} y1={drawY} x2={drawX - 6} y2={drawY} stroke="#163A5F" strokeWidth="1" />
              <line x1={drawX - 24} y1={drawY + drawH} x2={drawX - 6} y2={drawY + drawH} stroke="#163A5F" strokeWidth="1" />
              <text x={drawX - 25} y={drawY + drawH / 2 + 4} textAnchor="end" fontWeight="600">
                {formatCL(height, 1)} m
              </text>
            </g>

            {/* Bottom legend */}
            <g fontFamily="Public Sans, sans-serif" fontSize="10" fill="#334155">
              <rect x="20" y="242" width="12" height="10" fill="#dbeafe" stroke="#163A5F" strokeWidth="1" />
              <text x="37" y="250">Superficie a pintar ({input.coats} {input.coats === 1 ? 'mano' : 'manos'})</text>
              <rect x="245" y="242" width="12" height="10" fill="url(#skipHatch)" stroke="#475569" strokeWidth="1" />
              <text x="262" y="250">Vanos descontados ({input.doors} pta. / {input.windows} vent.)</text>
            </g>
          </svg>
        ) : (
          <svg
            viewBox="0 0 600 265"
            className="w-full h-auto max-h-[290px] block"
            role="img"
            aria-label="Esquema de capas de pintura y resumen de cielo"
          >
            <text x="20" y="24" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F" fontWeight="600">
              SISTEMA DE PINTADO · {paintSpec.name.toUpperCase()}
            </text>
            <text x="20" y="39" fontFamily="Public Sans, sans-serif" fontSize="10" fill="#475569">
              Secuencia recomendada de aplicación en obra
            </text>

            {/* Layered wall cross-section */}
            {(() => {
              const layers = [
                { label: '1. Soporte base (muro limpio y lijado)', color: '#cbd5e1', stroke: '#475569', h: 52 },
                ...(input.includePrimer
                  ? [{ label: '2. Sellador / Imprimante fijador (1 mano)', color: '#fef3c7', stroke: '#b45309', h: 24 }]
                  : []),
                ...Array.from({ length: input.coats }).map((_, i) => ({
                  label: `${input.includePrimer ? i + 3 : i + 2}. ${paintSpec.name} — Mano ${i + 1}`,
                  color: i % 2 === 0 ? '#bfdbfe' : '#93c5fd',
                  stroke: '#1d4ed8',
                  h: 22,
                })),
              ];

              let y = 76;
              return layers.map((layer, idx) => {
                const el = (
                  <g key={idx}>
                    <rect
                      x="38"
                      y={y}
                      width="190"
                      height={layer.h}
                      fill={layer.color}
                      stroke={layer.stroke}
                      strokeWidth="1.2"
                    />
                    <line x1="228" y1={y + layer.h / 2} x2="262" y2={y + layer.h / 2} stroke={layer.stroke} strokeWidth="0.9" />
                    <circle cx="228" cy={y + layer.h / 2} r="2.2" fill={layer.stroke} />
                    <text
                      x="269"
                      y={y + layer.h / 2 + 4}
                      fontFamily="Public Sans, sans-serif"
                      fontSize="11"
                      fontWeight={idx === layers.length - 1 ? '600' : '400'}
                      fill="#0f172a"
                    >
                      {layer.label}
                    </text>
                  </g>
                );
                y += layer.h + 4;
                return el;
              });
            })()}

            {/* Room footprint mini box if room mode */}
            {isRoom && (
              <g transform="translate(38, 212)">
                <text x="0" y="0" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#163A5F" fontWeight="600">
                  AMBIENTE: {formatCL(input.roomLength, 1)} × {formatCL(input.roomWidth, 1)} m · Perímetro: {formatCL(totalLinear, 1)} m
                </text>
                <text x="0" y="16" fontFamily="Public Sans, sans-serif" fontSize="10" fill="#475569">
                  {input.includeCeiling
                    ? `Cielo incluido en el cálculo (+${formatCL(ceilingArea, 1)} m²)`
                    : 'Cielo no incluido (solo muros)'}
                </text>
              </g>
            )}
          </svg>
        )}
      </div>
    </section>
  );
}

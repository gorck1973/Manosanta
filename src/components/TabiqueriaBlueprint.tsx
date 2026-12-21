import { useState } from 'react';
import type { TabiqueriaInput } from '../types/calculators';
import { formatCL } from '../utils/chileanStandards';

interface TabiqueriaBlueprintProps {
  input: TabiqueriaInput;
}

type ViewMode = 'elevacion' | 'corte';

export function TabiqueriaBlueprint({ input }: TabiqueriaBlueprintProps) {
  const [view, setView] = useState<ViewMode>('elevacion');

  const length = Math.max(1, input.length);
  const height = Math.max(1.5, input.height);
  const spacingM = input.spacingCm / 100;
  const isWood = input.system === 'madera';

  // Frame colors
  const frameFill = isWood ? '#deb887' : '#cbd5e1';
  const frameStroke = isWood ? '#78350f' : '#334155';

  // Elevation scaling
  const maxW = 450;
  const maxH = 175;
  const scale = Math.min(maxW / length, maxH / height);
  const wallW = Math.max(180, length * scale);
  const wallH = Math.max(105, height * scale);
  const startX = 295 - wallW / 2;
  const startY = 142 - wallH / 2;
  const studW = Math.max(4, Math.min(8, 0.055 * scale));
  const trackH = Math.max(5, Math.min(9, 0.05 * scale));

  // Stud X positions
  const studPositions: number[] = [];
  const stepCount = Math.ceil(length / spacingM);
  for (let i = 0; i <= stepCount; i++) {
    const posM = Math.min(length, i * spacingM);
    const x = startX + posM * scale;
    if (studPositions.length === 0 || Math.abs(x - studPositions[studPositions.length - 1]) > 4) {
      studPositions.push(x);
    }
  }

  // Opening positions (if doors/windows fit)
  const openings: Array<{ type: 'door' | 'window'; x: number; y: number; w: number; h: number }> = [];
  let cursorM = 0.45;
  for (let d = 0; d < input.doors; d++) {
    if (cursorM + 0.85 <= length - 0.15) {
      const w = 0.8 * scale;
      const h = Math.min(wallH - trackH * 2, 2.0 * scale);
      openings.push({
        type: 'door',
        x: startX + cursorM * scale,
        y: startY + wallH - trackH - h,
        w,
        h,
      });
      cursorM += 1.25;
    }
  }
  for (let wn = 0; wn < input.windows; wn++) {
    if (cursorM + 1.2 <= length - 0.15) {
      const w = 1.2 * scale;
      const h = Math.min(wallH * 0.48, 1.0 * scale);
      const sillY = startY + wallH - Math.min(wallH * 0.85, Math.max(h + 24, 1.9 * scale));
      openings.push({
        type: 'window',
        x: startX + cursorM * scale,
        y: Math.max(startY + trackH + 10, sillY),
        w,
        h,
      });
      cursorM += 1.65;
    }
  }

  // Horizontal noggings (1 or 2 rows)
  const noggingRows = height > 2.45 ? [0.35, 0.68] : [0.5];

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden print-break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Plano técnico — Tabiquería</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isWood ? `Estructura madera pino ${input.woodSection}` : `Estructura Metalcon ${input.metalSection}`} · Modulación a eje {input.spacingCm} cm
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg no-print">
          <button
            type="button"
            onClick={() => setView('elevacion')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'elevacion'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Elevación frontal
          </button>
          <button
            type="button"
            onClick={() => setView('corte')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'corte'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Corte de capas
          </button>
        </div>
      </div>

      <div className="blueprint-grid p-4">
        {view === 'elevacion' ? (
          <svg
            viewBox="0 0 600 280"
            className="w-full h-auto max-h-[300px] block"
            role="img"
            aria-label={`Elevación de tabique de ${formatCL(length, 1)} por ${formatCL(height, 1)} metros`}
          >
            <text x="20" y="24" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F" fontWeight="600">
              ELEVACIÓN ESTRUCTURAL · {isWood ? `PINO ${input.woodSection}` : `METALCON ${input.metalSection}`}
            </text>
            <text x="20" y="39" fontFamily="Public Sans, sans-serif" fontSize="10" fill="#475569">
              {studPositions.length} ejes verticales cada {input.spacingCm} cm · {noggingRows.length} {noggingRows.length === 1 ? 'corrida' : 'corridas'} de cadenetas
            </text>

            {/* Backing panel subtle tint */}
            <rect x={startX} y={startY} width={wallW} height={wallH} fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />

            {/* Vertical studs */}
            {studPositions.map((sx, idx) => (
              <rect
                key={idx}
                x={idx === studPositions.length - 1 ? sx - studW : sx - studW / 2}
                y={startY + trackH}
                width={studW}
                height={wallH - trackH * 2}
                fill={frameFill}
                stroke={frameStroke}
                strokeWidth="0.9"
              />
            ))}

            {/* Horizontal noggings / cadenetas */}
            {noggingRows.map((ratio, idx) => {
              const ny = startY + wallH * ratio;
              return (
                <rect
                  key={idx}
                  x={startX}
                  y={ny - trackH / 2}
                  width={wallW}
                  height={trackH}
                  fill={frameFill}
                  stroke={frameStroke}
                  strokeWidth="0.9"
                  opacity="0.9"
                />
              );
            })}

            {/* Top and bottom tracks / soleras */}
            <rect x={startX} y={startY} width={wallW} height={trackH} fill={frameFill} stroke={frameStroke} strokeWidth="1.2" />
            <rect x={startX} y={startY + wallH - trackH} width={wallW} height={trackH} fill={frameFill} stroke={frameStroke} strokeWidth="1.2" />

            {/* Doors & Windows */}
            {openings.map((op, idx) => (
              <g key={idx}>
                <rect x={op.x} y={op.y} width={op.w} height={op.h} fill="#eff6ff" stroke="#1D4ED8" strokeWidth="1.8" />
                {/* Reinforcement jambs & lintel */}
                <rect x={op.x - 3} y={op.y - 4} width={op.w + 6} height="4.5" fill={frameFill} stroke={frameStroke} strokeWidth="1" />
                <text
                  x={op.x + op.w / 2}
                  y={op.y + op.h / 2 - 2}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="9"
                  fontWeight="600"
                  fill="#1E40AF"
                >
                  {op.type === 'door' ? 'PTA' : 'VENT'}
                </text>
                <text
                  x={op.x + op.w / 2}
                  y={op.y + op.h / 2 + 9}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="8"
                  fill="#3b82f6"
                >
                  {op.type === 'door' ? '0,80×2,00' : '1,20×1,00'}
                </text>
              </g>
            ))}

            {/* Dimension: top length */}
            <g fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F">
              <line x1={startX} y1={startY - 14} x2={startX + wallW} y2={startY - 14} stroke="#163A5F" strokeWidth="1.1" />
              <line x1={startX} y1={startY - 20} x2={startX} y2={startY - 4} stroke="#163A5F" strokeWidth="1" />
              <line x1={startX + wallW} y1={startY - 20} x2={startX + wallW} y2={startY - 4} stroke="#163A5F" strokeWidth="1" />
              <text x={startX + wallW / 2} y={startY - 19} textAnchor="middle" fontWeight="600">
                {formatCL(length, 2)} m
              </text>
            </g>

            {/* Dimension: left height */}
            <g fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F">
              <line x1={startX - 18} y1={startY} x2={startX - 18} y2={startY + wallH} stroke="#163A5F" strokeWidth="1.1" />
              <line x1={startX - 24} y1={startY} x2={startX - 6} y2={startY} stroke="#163A5F" strokeWidth="1" />
              <line x1={startX - 24} y1={startY + wallH} x2={startX - 6} y2={startY + wallH} stroke="#163A5F" strokeWidth="1" />
              <text x={startX - 26} y={startY + wallH / 2 + 4} textAnchor="end" fontWeight="600">
                {formatCL(height, 2)} m
              </text>
            </g>

            {/* Dimension: spacing between first two studs */}
            {studPositions.length >= 2 && (
              <g fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#B45309">
                <line
                  x1={studPositions[0]}
                  y1={startY + wallH + 16}
                  x2={studPositions[1]}
                  y2={startY + wallH + 16}
                  stroke="#B45309"
                  strokeWidth="1.1"
                />
                <line x1={studPositions[0]} y1={startY + wallH + 4} x2={studPositions[0]} y2={startY + wallH + 21} stroke="#B45309" strokeWidth="0.9" />
                <line x1={studPositions[1]} y1={startY + wallH + 4} x2={studPositions[1]} y2={startY + wallH + 21} stroke="#B45309" strokeWidth="0.9" />
                <text
                  x={(studPositions[0] + studPositions[1]) / 2}
                  y={startY + wallH + 29}
                  textAnchor="middle"
                  fontWeight="600"
                >
                  {input.spacingCm} cm eje
                </text>
              </g>
            )}

            {/* Legend */}
            <g fontFamily="Public Sans, sans-serif" fontSize="10" fill="#334155">
              <rect x="20" y="256" width="12" height="10" fill={frameFill} stroke={frameStroke} strokeWidth="0.9" />
              <text x="37" y="265">
                {isWood ? `Pino cepillado ${input.woodSection} (largo 3,20 m)` : `Perfil Metalcon ${input.metalSection} (largo 3,00 m)`}
              </text>
              <text x="290" y="265" fill="#475569">
                Plancha {input.boardType} 1,20×{formatCL(input.boardLength, 2)} m ({input.sides} {input.sides === 1 ? 'cara' : 'caras'})
              </text>
            </g>
          </svg>
        ) : (
          <svg
            viewBox="0 0 600 280"
            className="w-full h-auto max-h-[300px] block"
            role="img"
            aria-label="Detalle en planta de capas de tabique"
          >
            <defs>
              <pattern id="woolPattern" width="16" height="16" patternUnits="userSpaceOnUse">
                <path d="M 0 8 Q 4 2, 8 8 T 16 8" fill="none" stroke="#d97706" strokeWidth="1.2" opacity="0.65" />
              </pattern>
            </defs>

            <text x="20" y="24" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#163A5F" fontWeight="600">
              CORTE HORIZONTAL · ENCUENTRO DE CAPAS
            </text>
            <text x="20" y="39" fontFamily="Public Sans, sans-serif" fontSize="10" fill="#475569">
              Vista desde arriba · Detalle de revestimiento, estructura y aislación
            </text>

            {/* Insulation core */}
            <rect x="70" y="102" width="310" height="72" fill={input.insulation === 'none' ? '#f8fafc' : '#fef3c7'} stroke="#94a3b8" strokeWidth="1" />
            {input.insulation !== 'none' && (
              <rect x="70" y="102" width="310" height="72" fill="url(#woolPattern)" />
            )}

            {/* Studs in section */}
            {[115, 225, 335].map((sx) => (
              <rect
                key={sx}
                x={sx - 20}
                y="102"
                width="40"
                height="72"
                fill={frameFill}
                stroke={frameStroke}
                strokeWidth="1.8"
              />
            ))}

            {/* Board face 1 (always shown) */}
            <rect x="70" y="84" width="310" height="18" fill={input.boardType === 'RH' ? '#dcfce7' : input.boardType === 'RF' ? '#fce7f3' : '#f1f5f9'} stroke="#334155" strokeWidth="1.4" />

            {/* Board face 2 */}
            {input.sides === 2 && (
              <rect x="70" y="174" width="310" height="18" fill={input.boardType === 'RH' ? '#dcfce7' : input.boardType === 'RF' ? '#fce7f3' : '#f1f5f9'} stroke="#334155" strokeWidth="1.4" />
            )}

            {/* Callout lines */}
            <g fontFamily="Public Sans, sans-serif" fontSize="10.5" fill="#0f172a">
              <line x1="380" y1="93" x2="412" y2="86" stroke="#163A5F" strokeWidth="0.9" />
              <circle cx="380" cy="93" r="2.2" fill="#163A5F" />
              <text x="418" y="89" fontWeight="600">
                Volcanita {input.boardType} ({input.boardType === 'ST' ? '10 mm' : '12,5 mm'})
              </text>

              <line x1="355" y1="138" x2="412" y2="128" stroke="#78350f" strokeWidth="0.9" />
              <circle cx="355" cy="138" r="2.2" fill="#78350f" />
              <text x="418" y="131" fontWeight="600">
                {isWood ? `Pie derecho pino ${input.woodSection}` : `Montante ${input.metalSection}`}
              </text>

              <line x1="280" y1="145" x2="412" y2="162" stroke="#b45309" strokeWidth="0.9" />
              <circle cx="280" cy="145" r="2.2" fill="#b45309" />
              <text x="418" y="165" fill="#92400e">
                {input.insulation === 'none' ? 'Cámara de aire (sin lana)' : 'Lana termo-acústica interior'}
              </text>

              <line x1="380" y1={input.sides === 2 ? 183 : 174} x2="412" y2="196" stroke="#475569" strokeWidth="0.9" />
              <circle cx="380" cy={input.sides === 2 ? 183 : 174} r="2.2" fill="#475569" />
              <text x="418" y="199" fill="#334155">
                {input.sides === 2 ? 'Segunda cara revestida + cinta' : 'Cara posterior abierta'}
              </text>
            </g>

            {/* Spacing dimension */}
            <g fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#163A5F">
              <line x1="115" y1="216" x2="225" y2="216" stroke="#163A5F" strokeWidth="1.1" />
              <line x1="115" y1="202" x2="115" y2="222" stroke="#163A5F" strokeWidth="0.9" />
              <line x1="225" y1="202" x2="225" y2="222" stroke="#163A5F" strokeWidth="0.9" />
              <text x="170" y="232" textAnchor="middle" fontWeight="600">
                c/ {input.spacingCm} cm
              </text>

              {/* Total wall thickness estimate */}
              <line x1="46" y1="84" x2="46" y2={input.sides === 2 ? 192 : 174} stroke="#163A5F" strokeWidth="1.1" />
              <line x1="40" y1="84" x2="62" y2="84" stroke="#163A5F" strokeWidth="0.9" />
              <line x1="40" y1={input.sides === 2 ? 192 : 174} x2="62" y2={input.sides === 2 ? 192 : 174} stroke="#163A5F" strokeWidth="0.9" />
              <text x="38" y="142" textAnchor="end" fontWeight="600">
                {(() => {
                  const coreMm = isWood
                    ? input.woodSection === '2x3' ? 65 : 95
                    : input.metalSection === 'C60' ? 60 : 90;
                  const boardMm = input.boardType === 'ST' ? 10 : 12.5;
                  return `${formatCL((coreMm + boardMm * input.sides) / 10, 1)} cm`;
                })()}
              </text>
            </g>
          </svg>
        )}
      </div>
    </section>
  );
}

import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import {
  formatCount,
  getSexLabel,
} from '../lib/populationMetrics';
import {
  DEPRIVATION_MEASURE_MAP,
  getDeprivationDecileColor,
} from '../lib/deprivationMetrics';
import type {
  DeprivationThresholdId,
  PopulationByDeprivationResult,
} from '../lib/populationDeprivation';

export interface PopulationByDeprivationCardProps {
  result: PopulationByDeprivationResult;
  threshold: DeprivationThresholdId;
  onChangeThreshold: (next: DeprivationThresholdId) => void;
  selectedWardCode: string;
  onSelectWardCode: (wardCode: string) => void;
  onHoverWardCode?: (wardCode: string | null) => void;
}

export const PopulationByDeprivationCard: React.FC<PopulationByDeprivationCardProps> = ({
  result,
  threshold,
  onChangeThreshold,
  selectedWardCode,
  onSelectWardCode,
  onHoverWardCode,
}) => {
  const [wardsExpanded, setWardsExpanded] = useState(false);

  const is2025Model = result.vintage === '2025';
  const measureCfg = DEPRIVATION_MEASURE_MAP[result.measure];
  const groupDescription = is2025Model
    ? `2025 modelled residents aged ${result.ageBandShortLabel} (all sexes)`
    : result.sex === 'all'
      ? `all residents aged ${result.ageBandShortLabel} (2024 ONS)`
      : `${getSexLabel(result.sex)} residents aged ${result.ageBandShortLabel} (2024 ONS)`;

  return (
    <section
      aria-label="Population by deprivation"
      className="border-t border-slate-200 pt-3 space-y-2"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-xs font-bold tracking-tight text-slate-900">
          Population by deprivation
        </h2>
        <span className="text-[10.5px] text-slate-500 whitespace-nowrap">
          {measureCfg.shortLabel} · {is2025Model ? '2025 modelled estimate' : '2024 ONS'}
        </span>
      </div>

      {/* Threshold choice: Most deprived 10% (decile 1) vs Most deprived 20% (deciles 1-2) */}
      <div
        role="group"
        aria-label="Deprivation threshold"
        className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-0.5"
      >
        {(
          [
            { id: 'decile1', label: 'Most deprived 10%' },
            { id: 'decile1_2', label: 'Most deprived 20%' },
          ] as const
        ).map((opt) => {
          const isActive = threshold === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChangeThreshold(opt.id)}
              className={`min-h-[30px] rounded-md px-2 text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Natural plain-language headline describing the exact cross-tabulation */}
      <p className="text-[11px] font-medium leading-snug text-slate-800">
        {result.headline}
      </p>

      {/* Primary summary metrics — count kept separate from Oldham group share */}
      <div
        className="grid grid-cols-3 gap-2 border-y border-slate-100 py-2"
        aria-live="polite"
      >
        <div>
          <div className="text-[10px] text-slate-500">
            {is2025Model ? 'Modelled' : 'Residents'}
          </div>
          <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatCount(result.matchingCount)}
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            of {formatCount(result.oldhamGroupTotal)}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-slate-500">Oldham share</div>
          <div className="text-base font-bold tracking-tight text-teal-800 font-mono tabular-nums">
            {result.shareOfOldhamGroupPct.toFixed(1)}%
          </div>
          <div
            className="text-[9.5px] leading-tight text-slate-500"
            title={`Share of ${groupDescription} in Oldham`}
          >
            {is2025Model
              ? 'of 2025 cohort in Oldham'
              : 'of same age & sex in Oldham'}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-slate-500">Matching wards</div>
          <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {result.matchingWardCount}
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            of {result.totalWardCount} wards
          </div>
        </div>
      </div>

      {/* Expandable clickable matching wards list to reduce vertical scroll */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/60">
        <button
          type="button"
          aria-expanded={wardsExpanded}
          onClick={() => setWardsExpanded((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer"
        >
          <span className="truncate">
            Matching wards ({result.matchingWardCount} ·{' '}
            {threshold === 'decile1' ? 'Decile 1' : 'Deciles 1–2'})
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-teal-800 shrink-0">
            <span>{wardsExpanded ? 'Hide' : 'Show'}</span>
            {wardsExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
        </button>

        {wardsExpanded && (
          <ul
            className="max-h-44 divide-y divide-slate-100 overflow-y-auto border-t border-slate-200 bg-white rounded-b-lg"
            aria-label="Matching deprived wards"
          >
            {result.matchingWards.map((ward) => {
              const isSelected = selectedWardCode === ward.wardCode;
              return (
                <li key={ward.wardCode}>
                  <button
                    type="button"
                    onClick={() => onSelectWardCode(ward.wardCode)}
                    onMouseEnter={() => onHoverWardCode?.(ward.wardCode)}
                    onMouseLeave={() => onHoverWardCode?.(null)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11.5px] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700 cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50/90 font-semibold text-teal-950'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-xs border border-black/15"
                        style={{ backgroundColor: getDeprivationDecileColor(ward.englandDecile) }}
                      />
                      <span className="truncate">{ward.wardName}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-600">
                      {formatCount(ward.count)} · D{ward.englandDecile}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Explicit vintage source attribution directly on the card */}
      <p className="text-[10px] leading-snug text-slate-500">
        {is2025Model
          ? 'Sources: 2025 modelled estimate (Demographics.xlsx; 2025 borough age-band totals allocated using 2024 ward age profiles, all sexes) · 2025 deprivation (Oldham Council JSNA 2025, ward-level).'
          : 'Sources: 2024 population (ONS via Nomis, 30 June 2024) · 2025 deprivation (Oldham Council JSNA 2025, ward-level).'}
      </p>
    </section>
  );
};

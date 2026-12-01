import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Layers } from 'lucide-react';
import {
  OLDHAM_WARD_ATTAINMENT_META,
  OLDHAM_WARD_ATTAINMENT_RECORDS,
} from '../data/oldhamWardAttainmentData';
import type { ChoroplethScale, GeographyMode } from '../lib/populationMetrics';
import {
  WARD_ATTAINMENT_MEASURES,
  WARD_ATTAINMENT_MEASURE_MAP,
  YOUTH_UNEMPLOYMENT_META,
  formatWardAttainmentValue,
  formatYouthUnemploymentPct,
  getWardAttainmentRawValue,
  type WardAttainmentAreaSummary,
  type WardAttainmentMeasureId,
} from '../lib/wardAttainmentMetrics';

export const WardAttainmentFilterControls: React.FC<{
  measure: WardAttainmentMeasureId;
  onChangeMeasure: (next: WardAttainmentMeasureId) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
}> = ({ measure, onChangeMeasure, geography, onChangeGeography }) => {
  const activeCfg = WARD_ATTAINMENT_MEASURE_MAP[measure];

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-2">
        <div>
          <label
            htmlFor="ward-attainment-measure-select"
            className="mb-1 block text-[10.5px] font-semibold text-slate-700"
          >
            Indicator
          </label>
          <select
            id="ward-attainment-measure-select"
            value={measure}
            onChange={(e) => onChangeMeasure(e.target.value as WardAttainmentMeasureId)}
            className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none"
          >
            {WARD_ATTAINMENT_MEASURES.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Geography</span>
          <div
            role="group"
            aria-label="Ward attainment geography"
            className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
          >
            {(['wards', 'districts'] as const).map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={geography === g}
                onClick={() => onChangeGeography(g)}
                className={`min-h-[30px] rounded px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  geography === g
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g === 'wards' ? 'Wards' : 'Districts'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-[10px] leading-snug text-slate-500">
        <strong className="text-slate-700">{OLDHAM_WARD_ATTAINMENT_META.source}</strong> ·{' '}
        {activeCfg.description}.{' '}
        {geography === 'districts'
          ? 'District values show unweighted means across member wards.'
          : 'GLD is Good Level of Development at reception (2025); No quals 16+ is Census 2021.'}
      </p>
    </div>
  );
};

export const WardAttainmentLegend: React.FC<{
  measure: WardAttainmentMeasureId;
  geography: GeographyMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({ measure, geography, scale, activeValue, isActiveFillLayer, onFocusMapFill }) => {
  const cfg = WARD_ATTAINMENT_MEASURE_MAP[measure];
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks = scale.bins.length
    ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max]
    : [];

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">
          Ward attainment · {cfg.shortLabel}
        </div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-900 hover:bg-teal-100 cursor-pointer"
          >
            <Layers className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Show fill</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-5 gap-0.5 rounded-md bg-slate-200/80 p-0.5">
        {scale.bins.map((bin, idx) => (
          <div
            key={idx}
            title={bin.label}
            className={`h-3 first:rounded-l-[4px] last:rounded-r-[4px] border border-black/10 ${
              activeColor === bin.color ? 'ring-2 ring-slate-900 ring-offset-1 z-10' : ''
            }`}
            style={{ backgroundColor: bin.color }}
          />
        ))}
      </div>

      <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums text-slate-600">
        {breakTicks.map((t, i) => (
          <span key={i}>{formatWardAttainmentValue(t, measure, 1)}</span>
        ))}
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (Oldham JSNA)' : '5 districts (ward mean)'}</span>
        <span>
          {cfg.higherIsNeed ? 'Darker red = higher %' : 'Greener = higher attainment'}
        </span>
      </div>
    </div>
  );
};

export const WardAttainmentDetailCard: React.FC<{
  summary: WardAttainmentAreaSummary;
  measure: WardAttainmentMeasureId;
  onChangeMeasure: (next: WardAttainmentMeasureId) => void;
  scale: ChoroplethScale;
  selectedWardCode: string;
  onSelectWardCode: (wardCode: string) => void;
  onHoverWardCode?: (wardCode: string | null) => void;
}> = ({
  summary,
  measure,
  onChangeMeasure,
  scale,
  selectedWardCode,
  onSelectWardCode,
  onHoverWardCode,
}) => {
  const [wardsOpen, setWardsOpen] = useState(false);
  const cfg = WARD_ATTAINMENT_MEASURE_MAP[measure];

  const sortedWards = useMemo(() => {
    const list =
      summary.geography === 'district' && summary.wards.length > 0
        ? summary.wards
        : OLDHAM_WARD_ATTAINMENT_RECORDS;
    return [...list].sort((a, b) => {
      const va = getWardAttainmentRawValue(a, measure);
      const vb = getWardAttainmentRawValue(b, measure);
      return cfg.higherIsNeed ? vb - va : va - vb;
    });
  }, [summary.geography, summary.wards, measure, cfg.higherIsNeed]);

  const metrics: Array<{
    id: WardAttainmentMeasureId;
    label: string;
    value: number;
    sub: string;
  }> = [
    {
      id: 'ks4_eng_maths_9_5',
      label: 'KS4 9–5 E&M',
      value: summary.ks4EngMaths9to5Pct,
      sub: '2025 GCSE',
    },
    {
      id: 'attainment_8',
      label: 'Attainment 8',
      value: summary.attainment8_2025,
      sub: '2025 score',
    },
    {
      id: 'gld_2025',
      label: 'GLD 2025',
      value: summary.gld2025Pct,
      sub: 'Reception',
    },
    {
      id: 'no_quals_16_plus',
      label: 'No quals 16+',
      value: summary.noQuals16PlusPct,
      sub: 'Census 2021',
    },
  ];

  const isMean = summary.geography !== 'ward';

  return (
    <div className="rounded-lg border border-teal-200/90 bg-white px-2.5 py-2.5 space-y-2">
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="text-[11.5px] font-bold text-slate-900 truncate">
            Ward attainment · {summary.name}
          </div>
          <div className="text-[10px] text-slate-500">
            {summary.subtitle}
            {summary.geography === 'ward' && summary.needRank
              ? ` · #${summary.needRank}/20 need rank`
              : ''}
          </div>
        </div>
        {summary.wardRange && isMean && (
          <span className="shrink-0 font-mono text-[10px] text-slate-600 tabular-nums">
            {formatWardAttainmentValue(summary.wardRange.min, measure, 1)}–
            {formatWardAttainmentValue(summary.wardRange.max, measure, 1)}
          </span>
        )}
      </div>

      {/* 4 clickable attainment / qualifications indicators */}
      <div className="grid grid-cols-2 gap-1.5">
        {metrics.map((m) => {
          const isActive = measure === m.id;
          const itemCfg = WARD_ATTAINMENT_MEASURE_MAP[m.id];
          const formatted = formatWardAttainmentValue(
            m.value,
            m.id,
            isMean ? 1 : itemCfg.decimals
          );
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChangeMeasure(m.id)}
              className={`rounded border px-2 py-1 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-teal-700 bg-teal-50/75 ring-1 ring-teal-700/25'
                  : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/80'
              }`}
            >
              <div>
                <div className="text-[9.5px] font-semibold text-slate-700">{m.label}</div>
                <div className="text-[9px] text-slate-500">{m.sub}</div>
              </div>
              <div
                className={`mt-0.5 font-mono text-xs font-bold tabular-nums ${
                  itemCfg.higherIsNeed ? 'text-rose-800' : 'text-slate-900'
                }`}
              >
                {formatted}
              </div>
            </button>
          );
        })}
      </div>

      {/* Expandable 20-ward ranking table */}
      <div className="border-t border-slate-100 pt-1.5">
        <button
          type="button"
          aria-expanded={wardsOpen}
          onClick={() => setWardsOpen((v) => !v)}
          className="flex w-full items-center justify-between text-[10.5px] font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span>
            {summary.geography === 'district'
              ? `${summary.name} wards (${sortedWards.length}) · ${cfg.shortLabel}`
              : `All 20 wards · ${cfg.shortLabel} (click ward)`}
          </span>
          {wardsOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {wardsOpen && (
          <div className="mt-1.5 max-h-48 overflow-y-auto space-y-1 pr-0.5">
            {sortedWards.map((w, idx) => {
              const active = selectedWardCode === w.wardCode;
              const val = getWardAttainmentRawValue(w, measure);
              const color = scale.getColor(val);
              return (
                <button
                  key={w.wardCode}
                  type="button"
                  onClick={() => onSelectWardCode(active ? '' : w.wardCode)}
                  onMouseEnter={() => onHoverWardCode?.(w.wardCode)}
                  onMouseLeave={() => onHoverWardCode?.(null)}
                  className={`flex w-full items-center justify-between gap-2 rounded px-1.5 py-1 text-left text-[10.5px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-50 font-semibold text-teal-950 ring-1 ring-teal-700/30'
                      : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="w-4 shrink-0 font-mono text-[9.5px] text-slate-400 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-black/15"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate">{w.wardName}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10.5px] font-bold tabular-nums text-slate-900">
                    {formatWardAttainmentValue(val, measure)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const YouthUnemploymentFilterControls: React.FC<{
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
}> = ({ geography, onChangeGeography }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-semibold text-slate-700">Geography</span>
        <div
          role="group"
          aria-label="Youth unemployment geography"
          className="grid w-36 grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {(['wards', 'districts'] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={geography === g}
              onClick={() => onChangeGeography(g)}
              className={`min-h-[28px] rounded px-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                geography === g
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g === 'wards' ? 'Wards' : 'Districts'}
            </button>
          ))}
        </div>
      </div>

      <p className="text-[10px] leading-snug text-slate-500">
        <strong className="text-slate-700">{YOUTH_UNEMPLOYMENT_META.source}</strong> ·{' '}
        {geography === 'districts'
          ? 'District values show unweighted means across member wards.'
          : 'Ward-level claimant unemployment rate aged 18–24 (May 2026).'}
      </p>
    </div>
  );
};

export const YouthUnemploymentLegend: React.FC<{
  geography: GeographyMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({ geography, scale, activeValue, isActiveFillLayer, onFocusMapFill }) => {
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks = scale.bins.length
    ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max]
    : [];

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">
          Youth unemployment (18–24) · May 2026
        </div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <Layers className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Show fill</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-5 gap-0.5 rounded-md bg-slate-200/80 p-0.5">
        {scale.bins.map((bin, idx) => (
          <div
            key={idx}
            title={bin.label}
            className={`h-3 first:rounded-l-[4px] last:rounded-r-[4px] border border-black/10 ${
              activeColor === bin.color ? 'ring-2 ring-slate-900 ring-offset-1 z-10' : ''
            }`}
            style={{ backgroundColor: bin.color }}
          />
        ))}
      </div>

      <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums text-slate-600">
        {breakTicks.map((t, i) => (
          <span key={i}>{formatYouthUnemploymentPct(t, 1)}</span>
        ))}
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (Nomis May 2026)' : '5 districts (ward mean)'}</span>
        <span>Darker red = higher rate</span>
      </div>
    </div>
  );
};

export const YouthUnemploymentDetailCard: React.FC<{
  summary: WardAttainmentAreaSummary;
  scale: ChoroplethScale;
  selectedWardCode: string;
  onSelectWardCode: (wardCode: string) => void;
  onHoverWardCode?: (wardCode: string | null) => void;
}> = ({ summary, scale, selectedWardCode, onSelectWardCode, onHoverWardCode }) => {
  const [wardsOpen, setWardsOpen] = useState(false);

  const sortedWards = useMemo(() => {
    const list =
      summary.geography === 'district' && summary.wards.length > 0
        ? summary.wards
        : OLDHAM_WARD_ATTAINMENT_RECORDS;
    return [...list].sort((a, b) => b.unemployment18to24Pct - a.unemployment18to24Pct);
  }, [summary.geography, summary.wards]);

  const isMean = summary.geography !== 'ward';

  return (
    <div className="rounded-lg border border-amber-200/90 bg-white px-2.5 py-2.5 space-y-2">
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="text-[11.5px] font-bold text-slate-900 truncate">
            Youth unemployment (18–24) · {summary.name}
          </div>
          <div className="text-[10px] text-slate-500">
            {summary.subtitle}
            {summary.geography === 'ward' && summary.needRank
              ? ` · #${summary.needRank}/20 highest`
              : ''}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-mono text-sm font-bold text-rose-800 tabular-nums">
            {formatYouthUnemploymentPct(summary.unemployment18to24Pct, 1)}
          </div>
          {summary.wardRange && isMean && (
            <div className="font-mono text-[9.5px] text-slate-500 tabular-nums">
              {formatYouthUnemploymentPct(summary.wardRange.min, 1)}–
              {formatYouthUnemploymentPct(summary.wardRange.max, 1)}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-1.5">
        <button
          type="button"
          aria-expanded={wardsOpen}
          onClick={() => setWardsOpen((v) => !v)}
          className="flex w-full items-center justify-between text-[10.5px] font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span>
            {summary.geography === 'district'
              ? `${summary.name} wards (${sortedWards.length}) · highest first`
              : 'All 20 wards · 18–24 unemp. (click ward)'}
          </span>
          {wardsOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {wardsOpen && (
          <div className="mt-1.5 max-h-48 overflow-y-auto space-y-1 pr-0.5">
            {sortedWards.map((w, idx) => {
              const active = selectedWardCode === w.wardCode;
              const val = w.unemployment18to24Pct;
              const color = scale.getColor(val);
              return (
                <button
                  key={w.wardCode}
                  type="button"
                  onClick={() => onSelectWardCode(active ? '' : w.wardCode)}
                  onMouseEnter={() => onHoverWardCode?.(w.wardCode)}
                  onMouseLeave={() => onHoverWardCode?.(null)}
                  className={`flex w-full items-center justify-between gap-2 rounded px-1.5 py-1 text-left text-[10.5px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-50 font-semibold text-amber-950 ring-1 ring-amber-700/30'
                      : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="w-4 shrink-0 font-mono text-[9.5px] text-slate-400 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-black/15"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate">{w.wardName}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10.5px] font-bold tabular-nums text-rose-800">
                    {formatYouthUnemploymentPct(val, 1)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

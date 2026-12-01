import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Layers } from 'lucide-react';
import { OLDHAM_POP_PROJECTIONS_2022_DATA } from '../data/oldhamPopProjections2022Data';
import { OLDHAM_YOUNG_CARERS_DATA } from '../data/oldhamYoungCarersData';
import {
  POP_PROJ_AGE_BANDS,
  POP_PROJ_AGE_BAND_MAP,
  POP_PROJ_TARGET_YEARS,
  YOUNG_CARERS_AGE_MAP,
  YOUNG_CARERS_AGE_OPTIONS,
  YOUNG_CARERS_INTENSITY_OPTIONS,
  type PopProjAgeBandId,
  type PopProjAreaSummary,
  type PopProjTargetYear,
  type PopProjViewMode,
  type YoungCarersAgeGroup,
  type YoungCarersAreaSummary,
  type YoungCarersIntensity,
} from '../lib/projectionsAndCarersMetrics';
import {
  formatCount,
  type ChoroplethScale,
  type GeographyMode,
  type MetricMode,
} from '../lib/populationMetrics';

// ============================================================================
// 1. POPULATION PROJECTIONS (ONS 2022-based SNPP · 2024–2040)
// ============================================================================

export const PopProjectionsFilterControls: React.FC<{
  targetYear: PopProjTargetYear;
  onChangeTargetYear: (next: PopProjTargetYear) => void;
  ageBand: PopProjAgeBandId;
  onChangeAgeBand: (next: PopProjAgeBandId) => void;
  view: PopProjViewMode;
  onChangeView: (next: PopProjViewMode) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
}> = ({
  targetYear,
  onChangeTargetYear,
  ageBand,
  onChangeAgeBand,
  view,
  onChangeView,
  geography,
  onChangeGeography,
}) => (
  <div className="space-y-2.5">
    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
        Projection horizon (vs 2024 baseline)
      </span>
      <div
        role="group"
        aria-label="Projection horizon year"
        className="grid grid-cols-4 rounded-md bg-slate-200/75 p-0.5"
      >
        {POP_PROJ_TARGET_YEARS.map((yr) => (
          <button
            key={yr}
            type="button"
            aria-pressed={targetYear === yr}
            onClick={() => onChangeTargetYear(yr)}
            className={`min-h-[30px] rounded px-1 text-[11px] font-semibold font-mono tabular-nums transition-colors cursor-pointer ${
              targetYear === yr ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {yr}
          </button>
        ))}
      </div>
    </div>

    <div>
      <label
        htmlFor="pop-proj-age-select"
        className="mb-1 block text-[10.5px] font-semibold text-slate-700"
      >
        Age cohort
      </label>
      <select
        id="pop-proj-age-select"
        value={ageBand}
        onChange={(e) => onChangeAgeBand(e.target.value as PopProjAgeBandId)}
        className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-indigo-700 focus:outline-none"
      >
        {POP_PROJ_AGE_BANDS.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>

    <div className="grid grid-cols-2 gap-2">
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Map metric</span>
        <div
          role="group"
          aria-label="Projection map metric"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {(
            [
              { id: 'change_pct', label: '% Change' },
              { id: 'projected_count', label: 'Headcount' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={view === m.id}
              onClick={() => onChangeView(m.id)}
              className={`min-h-[30px] rounded px-1 text-[10.5px] font-semibold cursor-pointer ${
                view === m.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Geography</span>
        <div
          role="group"
          aria-label="Projection geography"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {(['wards', 'districts'] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={geography === g}
              onClick={() => onChangeGeography(g)}
              className={`min-h-[30px] rounded px-1 text-[11px] font-semibold cursor-pointer ${
                geography === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g === 'wards' ? 'Wards' : 'Districts'}
            </button>
          ))}
        </div>
      </div>
    </div>

    <p className="text-[10px] leading-snug text-slate-500">
      <strong className="text-slate-700">ONS 2022-based SNPP (NM_2006_1)</strong> · Official borough trajectory; ward &amp; district figures scale Mid-2024 single-year-of-age profiles by Oldham&apos;s ONS age-specific growth ratios.
    </p>
  </div>
);

export const PopProjectionsLegend: React.FC<{
  targetYear: PopProjTargetYear;
  ageBand: PopProjAgeBandId;
  view: PopProjViewMode;
  geography: GeographyMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({
  targetYear,
  ageBand,
  view,
  geography,
  scale,
  activeValue,
  isActiveFillLayer,
  onFocusMapFill,
}) => {
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks = scale.bins.length
    ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max]
    : [];
  const fmt = (v: number) =>
    view === 'change_pct'
      ? `${v > 0 ? '+' : ''}${v.toFixed(1)}%`
      : Math.round(v).toLocaleString('en-GB');
  const title = `Population projections · ${POP_PROJ_AGE_BAND_MAP[ageBand].shortLabel} (2024→${targetYear})`;

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">{title}</div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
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
          <span key={i}>
            {view === 'change_pct'
              ? `${t > 0 ? '+' : ''}${t.toFixed(1)}${i === breakTicks.length - 1 ? '%' : ''}`
              : Math.round(t).toLocaleString('en-GB')}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (SNPP age-scaled)' : '5 districts (SNPP age-scaled)'}</span>
        <span className="font-mono tabular-nums">
          {fmt(scale.min)}–{fmt(scale.max)}
        </span>
      </div>
    </div>
  );
};

export const PopProjectionsDetailCard: React.FC<{ summary: PopProjAreaSummary }> = ({ summary }) => {
  const [tableOpen, setTableOpen] = useState(true);
  const sign = summary.deltaCount > 0 ? '+' : '';
  const pctSign = summary.changePct > 0 ? '+' : '';
  const deltaColor =
    summary.changePct > 0.5
      ? 'text-teal-800'
      : summary.changePct < -0.5
        ? 'text-rose-800'
        : 'text-slate-800';

  // Inline compact SVG sparkline for area % change vs England % change (2024..2040)
  const pts = summary.milestones;
  const allPcts = pts.flatMap((p) => [p.changePctVs2024, p.englandChangePctVs2024, 0]);
  const yMin = Math.min(...allPcts) - 1;
  const yMax = Math.max(...allPcts) + 1;
  const ySpan = Math.max(2, yMax - yMin);
  const W = 240;
  const H = 56;
  const toX = (idx: number) => 12 + (idx / Math.max(1, pts.length - 1)) * (W - 24);
  const toY = (val: number) => 8 + ((yMax - val) / ySpan) * (H - 18);
  const zeroY = toY(0);
  const areaPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.changePctVs2024).toFixed(1)}`).join(' ');
  const engPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.englandChangePctVs2024).toFixed(1)}`).join(' ');

  return (
    <div className="rounded-lg border border-indigo-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11.5px] font-bold text-slate-900">
            Population projections · {summary.name}
          </div>
          <div className="text-[10px] text-slate-500">{summary.subtitle}</div>
        </div>
        <a
          href={OLDHAM_POP_PROJECTIONS_2022_DATA.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-indigo-800 hover:underline whitespace-nowrap"
        >
          <span>ONS SNPP</span>
          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
        <div>
          <div className="text-[10px] text-slate-500">
            Projected {summary.targetYear} ({POP_PROJ_AGE_BAND_MAP[summary.ageBand].shortLabel})
          </div>
          <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
            {formatCount(summary.projectedCount)}
          </div>
          <div className="text-[10px] text-slate-500 font-mono tabular-nums">
            2024: {formatCount(summary.base2024Count)} ({sign}{formatCount(summary.deltaCount)})
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">Change 2024 → {summary.targetYear}</div>
          <div className={`text-base font-bold font-mono tabular-nums ${deltaColor}`}>
            {pctSign}{summary.changePct.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 font-mono tabular-nums">
            NW {summary.northWestChangePct > 0 ? '+' : ''}{summary.northWestChangePct.toFixed(1)}% · Eng{' '}
            {summary.englandChangePct > 0 ? '+' : ''}{summary.englandChangePct.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Trajectory SVG comparing area vs England */}
      <div className="rounded bg-slate-50/80 px-2 py-1.5">
        <div className="mb-1 flex items-center justify-between text-[9.5px] text-slate-500">
          <span className="font-semibold text-slate-700">% change vs 2024 (2024–2040)</span>
          <span className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-3 rounded-xs bg-indigo-600 inline-block" />
              {summary.geography === 'borough' ? 'Oldham' : 'Area'}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-0.5 w-3 border-t border-dashed border-slate-400 inline-block" />
              England
            </span>
          </span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-14 w-full overflow-visible" aria-hidden="true">
          <line x1="8" y1={zeroY} x2={W - 8} y2={zeroY} stroke="#cbd5e1" strokeWidth="1" />
          <path d={engPath} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d={areaPath} fill="none" stroke="#4338ca" strokeWidth="2" />
          {pts.map((p, i) => (
            <circle
              key={p.year}
              cx={toX(i)}
              cy={toY(p.changePctVs2024)}
              r={p.year === summary.targetYear ? 3.5 : 2}
              fill={p.year === summary.targetYear ? '#312e81' : '#6366f1'}
              stroke="#ffffff"
              strokeWidth="1"
            />
          ))}
        </svg>
        <div className="flex justify-between px-1 text-[9px] font-mono text-slate-400 tabular-nums">
          {pts.map((p) => (
            <span key={p.year} className={p.year === summary.targetYear ? 'font-bold text-indigo-800' : ''}>
              {p.year}
            </span>
          ))}
        </div>
      </div>

      {/* Milestone table */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={tableOpen}
          onClick={() => setTableOpen((p) => !p)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-indigo-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {tableOpen ? <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> : <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
            <span>Projected trajectory (2024–2040)</span>
          </span>
          {summary.oldhamRank ? (
            <span className="text-[9.5px] font-mono text-slate-400">Rank #{summary.oldhamRank}/20</span>
          ) : null}
        </button>
        {tableOpen && (
          <table className="mt-1.5 w-full border-collapse text-[10px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1 text-left font-semibold">Year</th>
                <th className="py-1 px-1 text-right font-semibold">Projected</th>
                <th className="py-1 px-1 text-right font-semibold">vs 2024</th>
                <th className="py-1 text-right font-semibold">England</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {pts.map((row) => (
                <tr
                  key={row.year}
                  className={row.year === summary.targetYear ? 'bg-indigo-50/70 font-semibold' : ''}
                >
                  <td className="py-1 text-slate-800">{row.year}</td>
                  <td className="py-1 px-1 text-right text-slate-800">{formatCount(row.count)}</td>
                  <td
                    className={`py-1 px-1 text-right ${
                      row.changePctVs2024 > 0.2
                        ? 'text-teal-800'
                        : row.changePctVs2024 < -0.2
                          ? 'text-rose-800'
                          : 'text-slate-600'
                    }`}
                  >
                    {row.year === 2024
                      ? 'Base'
                      : `${row.changePctVs2024 > 0 ? '+' : ''}${row.changePctVs2024.toFixed(1)}%`}
                  </td>
                  <td className="py-1 text-right text-slate-500">
                    {row.year === 2024
                      ? 'Base'
                      : `${row.englandChangePctVs2024 > 0 ? '+' : ''}${row.englandChangePctVs2024.toFixed(1)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 2. YOUNG CARERS (ONS Census 2021 RM113 · 142 LSOAs + DfE Jan 2026 SPC)
// ============================================================================

export const YoungCarersFilterControls: React.FC<{
  ageGroup: YoungCarersAgeGroup;
  onChangeAgeGroup: (next: YoungCarersAgeGroup) => void;
  intensity: YoungCarersIntensity;
  onChangeIntensity: (next: YoungCarersIntensity) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
  metric: MetricMode;
  onChangeMetric: (next: MetricMode) => void;
}> = ({
  ageGroup,
  onChangeAgeGroup,
  intensity,
  onChangeIntensity,
  geography,
  onChangeGeography,
  metric,
  onChangeMetric,
}) => (
  <div className="space-y-2.5">
    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
        Age group (ONS Census 2021 RM113)
      </span>
      <div
        role="group"
        aria-label="Young carers age group"
        className="grid grid-cols-4 rounded-md bg-slate-200/75 p-0.5"
      >
        {YOUNG_CARERS_AGE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={ageGroup === opt.id}
            onClick={() => onChangeAgeGroup(opt.id)}
            className={`min-h-[30px] rounded px-1 text-[10.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              ageGroup === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.shortLabel}
          </button>
        ))}
      </div>
    </div>

    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
        Weekly care intensity
      </span>
      <div
        role="group"
        aria-label="Care intensity"
        className="grid grid-cols-3 rounded-md bg-slate-200/75 p-0.5"
      >
        {YOUNG_CARERS_INTENSITY_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={intensity === opt.id}
            onClick={() => onChangeIntensity(opt.id)}
            className={`min-h-[30px] rounded px-1 text-[10.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              intensity === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.shortLabel}
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-2 gap-2">
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Geography</span>
        <div
          role="group"
          aria-label="Young carers geography"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {(['wards', 'districts'] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={geography === g}
              onClick={() => onChangeGeography(g)}
              className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold cursor-pointer ${
                geography === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g === 'wards' ? 'Wards' : 'Districts'}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Display</span>
        <div
          role="group"
          aria-label="Young carers metric"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {(
            [
              { id: 'share', label: 'Rate %' },
              { id: 'count', label: 'Carers' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={metric === m.id}
              onClick={() => onChangeMetric(m.id)}
              className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold cursor-pointer ${
                metric === m.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>

    <p className="text-[10px] leading-snug text-slate-500">
      <strong className="text-slate-700">ONS Census 2021 RM113</strong> aggregated directly from all{' '}
      {OLDHAM_YOUNG_CARERS_DATA.lsoaCountTotal} Oldham LSOAs onto all 20 May 2024 wards, paired with{' '}
      <strong className="text-slate-700">DfE Jan 2026 School Census</strong> young carer returns.
    </p>
  </div>
);

export const YoungCarersLegend: React.FC<{
  ageGroup: YoungCarersAgeGroup;
  intensity: YoungCarersIntensity;
  geography: GeographyMode;
  metric: MetricMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({
  ageGroup,
  intensity,
  geography,
  metric,
  scale,
  activeValue,
  isActiveFillLayer,
  onFocusMapFill,
}) => {
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks = scale.bins.length
    ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max]
    : [];
  const fmt = (v: number) =>
    metric === 'share' ? `${v.toFixed(2)}%` : Math.round(v).toLocaleString('en-GB');
  const intensityLbl =
    YOUNG_CARERS_INTENSITY_OPTIONS.find((i) => i.id === intensity)?.shortLabel ?? 'All care';
  const title = `Young carers · ${YOUNG_CARERS_AGE_MAP[ageGroup].shortLabel} · ${intensityLbl}`;

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">{title}</div>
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
          <span key={i}>
            {metric === 'share'
              ? `${t.toFixed(1)}${i === breakTicks.length - 1 ? '%' : ''}`
              : Math.round(t).toLocaleString('en-GB')}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (142 LSOAs)' : '5 districts (142 LSOAs)'}</span>
        <span className="font-mono tabular-nums">
          {fmt(scale.min)}–{fmt(scale.max)}
        </span>
      </div>
    </div>
  );
};

export const YoungCarersDetailCard: React.FC<{ summary: YoungCarersAreaSummary }> = ({ summary }) => {
  const [schoolOpen, setSchoolOpen] = useState(true);
  const dfe = OLDHAM_YOUNG_CARERS_DATA.dfeSchoolCensus;
  const cinFactor = OLDHAM_YOUNG_CARERS_DATA.dfeCinYoungCarerFactor2025;
  const b = summary.bucket;
  const anyTotal = Math.max(1, b.anyCare);

  return (
    <div className="rounded-lg border border-amber-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11.5px] font-bold text-slate-900">
            Young carers · {summary.name}
          </div>
          <div className="text-[10px] text-slate-500">
            {summary.subtitle} · {formatCount(summary.totalResidents)} residents
          </div>
        </div>
        <a
          href={OLDHAM_YOUNG_CARERS_DATA.sources.onsRm113Url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-amber-800 hover:underline whitespace-nowrap"
        >
          <span>RM113</span>
          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
        <div>
          <div className="text-[10px] text-slate-500">
            Unpaid carers ({YOUNG_CARERS_AGE_MAP[summary.ageGroup].shortLabel})
          </div>
          <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
            {formatCount(summary.count)}
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            {summary.oldhamCountRank
              ? `Rank #${summary.oldhamCountRank}/20 (count)`
              : `of ${formatCount(summary.totalResidents)} cohort`}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">Prevalence rate</div>
          <div className="text-base font-bold text-amber-800 font-mono tabular-nums">
            {summary.ratePct.toFixed(2)}%
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            Oldham {summary.oldhamBenchmarkRatePct.toFixed(2)}% · Eng{' '}
            {summary.englandBenchmarkRatePct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Intensity split bar */}
      <div className="space-y-1">
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-amber-300"
            style={{ width: `${(b.h19OrLess / anyTotal) * 100}%` }}
            title={`19 hrs or less: ${b.h19OrLess}`}
          />
          <div
            className="h-full bg-amber-600"
            style={{ width: `${(b.h20to49 / anyTotal) * 100}%` }}
            title={`20–49 hrs: ${b.h20to49}`}
          />
          <div
            className="h-full bg-amber-900"
            style={{ width: `${(b.h50Plus / anyTotal) * 100}%` }}
            title={`50+ hrs: ${b.h50Plus}`}
          />
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-[10px]">
          <div className="rounded bg-amber-50/70 px-1.5 py-1">
            <div className="text-[9px] text-slate-600">≤19 hrs/wk</div>
            <div className="font-mono font-bold text-slate-900 tabular-nums">
              {formatCount(b.h19OrLess)}
            </div>
          </div>
          <div className="rounded bg-amber-100/70 px-1.5 py-1">
            <div className="text-[9px] text-amber-950">20–49 hrs</div>
            <div className="font-mono font-bold text-amber-900 tabular-nums">
              {formatCount(b.h20to49)}
            </div>
          </div>
          <div className="rounded bg-amber-200/70 px-1.5 py-1">
            <div className="text-[9px] text-amber-950">50+ hrs/wk</div>
            <div className="font-mono font-bold text-amber-950 tabular-nums">
              {formatCount(b.h50Plus)}
            </div>
          </div>
        </div>
      </div>

      {/* DfE Jan 2026 School Census & CSC Identification Gap */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={schoolOpen}
          onClick={() => setSchoolOpen((p) => !p)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-amber-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {schoolOpen ? <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> : <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
            <span>DfE School Census &amp; CSC (Oldham LA)</span>
          </span>
          <a
            href={OLDHAM_YOUNG_CARERS_DATA.sources.dfeSpcUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-[9.5px] font-semibold text-amber-800 hover:underline"
          >
            DfE SPC
          </a>
        </button>
        {schoolOpen && (
          <div className="mt-1.5 space-y-2">
            <div className="rounded bg-amber-50/70 border border-amber-200/60 px-2 py-1.5 text-[10px] text-slate-700 leading-snug">
              <strong className="text-amber-950">Identification gap:</strong> Oldham schools recorded{' '}
              <span className="font-mono font-semibold">173</span> young carers in Jan 2026 (
              <span className="font-mono font-semibold">0.38%</span> vs{' '}
              <span className="font-mono font-semibold">1.08%</span> England; Primary only{' '}
              <span className="font-mono font-semibold">24</span> / 0.09%), compared with{' '}
              <span className="font-mono font-semibold">328</span> aged 5–15 in Census 2021 and{' '}
              <span className="font-mono font-semibold">{cinFactor.count}</span> CSC assessments (
              {cinFactor.pctOfAssessed}%, {cinFactor.reportingYear}). Commissioned support:{' '}
              <strong>Positive Steps Young Carers (OFR-027)</strong>.
            </div>
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1 text-left font-semibold">Year</th>
                  <th className="py-1 px-1 text-right font-semibold">Pupils</th>
                  <th className="py-1 px-1 text-right font-semibold">Oldham</th>
                  <th className="py-1 text-right font-semibold">Eng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {dfe.trend.map((r) => (
                  <tr
                    key={r.academicYear}
                    className={r.academicYear === dfe.latestYear ? 'bg-amber-50/70 font-semibold' : ''}
                  >
                    <td className="py-1 font-sans text-slate-800">{r.academicYear}</td>
                    <td className="py-1 px-1 text-right text-slate-800">{formatCount(r.oldhamCount)}</td>
                    <td className="py-1 px-1 text-right text-amber-900">{r.oldhamPct.toFixed(2)}%</td>
                    <td className="py-1 text-right text-slate-500">{r.englandPct.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

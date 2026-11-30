import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Layers } from 'lucide-react';
import { OLDHAM_ETHNICITY_2021 } from '../data/oldhamEthnicity2021';
import { OLDHAM_LOW_INCOME_2025 } from '../data/oldhamLowIncome2025';
import {
  BROAD_ETHNICITY_COLORS,
  BROAD_ETHNICITY_OPTIONS,
  DETAILED_BY_BROAD_ID,
  ETHNICITY_AGE_BANDS,
  ETHNICITY_AGE_BAND_MAP,
  ETHNICITY_OPTION_MAP,
  type BroadEthnicityId,
  type EthnicityAgeBandId,
  type EthnicityAreaSummary,
  type EthnicityBroadBreakdownRow,
  type EthnicityGroupId,
  type EthnicityMapView,
} from '../lib/ethnicity2021Metrics';
import {
  LOW_INCOME_MEASURES,
  LOW_INCOME_MEASURE_MAP,
  type LowIncomeAreaSummary,
  type LowIncomeMeasureId,
} from '../lib/lowIncome2025Metrics';
import {
  formatCount,
  getSexLabel,
  getSexTitle,
  type ChoroplethScale,
  type GeographyMode,
  type MetricMode,
  type SexFilter,
} from '../lib/populationMetrics';

export interface EthnicityMiniDonutProps {
  breakdown: readonly EthnicityBroadBreakdownRow[];
  size?: number;
  selected?: boolean;
  hovered?: boolean;
  className?: string;
}

/**
 * Crisp multi-group SVG donut ring showing a ward or district's 5-group Census 2021
 * ethnic composition directly on the map. Segments sweep clockwise from 12 o'clock
 * in descending share order for immediate visual scanning.
 */
export const EthnicityMiniDonut: React.FC<EthnicityMiniDonutProps> = ({
  breakdown,
  size = 30,
  selected = false,
  hovered = false,
  className = '',
}) => {
  const r = 12.2;
  const circumference = 2 * Math.PI * r;
  const total = breakdown.reduce((sum, row) => sum + row.count, 0);
  const sorted = [...breakdown]
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);

  let runningOffset = 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={`block transition-transform duration-150 ${
        selected ? 'scale-115' : hovered ? 'scale-110' : ''
      } ${className}`}
    >
      {/* Crisp white outer collar for clean separation over roads, borders & fills */}
      <circle
        cx="20"
        cy="20"
        r="18.2"
        fill="#ffffff"
        stroke={selected ? '#0f172a' : hovered ? '#334155' : 'rgba(15, 23, 42, 0.28)'}
        strokeWidth={selected ? 2.4 : hovered ? 1.8 : 1.1}
      />

      {total > 0 ? (
        <g transform="rotate(-90 20 20)">
          {sorted.map((seg) => {
            const frac = seg.count / total;
            const segLen = frac * circumference;
            const offset = runningOffset;
            runningOffset += segLen;
            return (
              <circle
                key={seg.id}
                cx="20"
                cy="20"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="7.8"
                strokeDasharray={`${segLen} ${circumference}`}
                strokeDashoffset={-offset}
              />
            );
          })}
        </g>
      ) : (
        <circle cx="20" cy="20" r={r} fill="none" stroke="#cbd5e1" strokeWidth="7.8" />
      )}

      {/* Clean white inner core */}
      <circle cx="20" cy="20" r="8.2" fill="#ffffff" />
    </svg>
  );
};

export interface EthnicityFilterControlsProps {
  ethnicityView: EthnicityMapView;
  onChangeEthnicityView: (next: EthnicityMapView) => void;
  ethnicityGroup: EthnicityGroupId;
  onChangeEthnicityGroup: (next: EthnicityGroupId) => void;
  ethnicityAgeBand: EthnicityAgeBandId;
  onChangeEthnicityAgeBand: (next: EthnicityAgeBandId) => void;
  ethnicitySex: SexFilter;
  onChangeEthnicitySex: (next: SexFilter) => void;
  ethnicityGeography: GeographyMode;
  onChangeEthnicityGeography: (next: GeographyMode) => void;
  ethnicityMetric: MetricMode;
  onChangeEthnicityMetric: (next: MetricMode) => void;
}

export const EthnicityFilterControls: React.FC<EthnicityFilterControlsProps> = ({
  ethnicityView,
  onChangeEthnicityView,
  ethnicityGroup,
  onChangeEthnicityGroup,
  ethnicityAgeBand,
  onChangeEthnicityAgeBand,
  ethnicitySex,
  onChangeEthnicitySex,
  ethnicityGeography,
  onChangeEthnicityGeography,
  ethnicityMetric,
  onChangeEthnicityMetric,
}) => {
  const ageCfg = ETHNICITY_AGE_BAND_MAP[ethnicityAgeBand];
  const activeOpt = ETHNICITY_OPTION_MAP[ethnicityGroup] ?? BROAD_ETHNICITY_OPTIONS[0];
  const activeBroadId: BroadEthnicityId = activeOpt.parentBroadId;
  const subOptions = DETAILED_BY_BROAD_ID[activeBroadId] ?? [];

  return (
    <div className="space-y-2.5">
      {/* 1. Primary Map View Selector: Composition vs Single group vs Diversity */}
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
          Map view
        </span>
        <div
          role="group"
          aria-label="Ethnicity map visualization mode"
          className="grid grid-cols-3 rounded-md bg-slate-200/75 p-0.5"
        >
          {(
            [
              { id: 'composition', label: 'All groups' },
              { id: 'group', label: 'Single group' },
              { id: 'diversity', label: 'Diversity' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={ethnicityView === opt.id}
              onClick={() => onChangeEthnicityView(opt.id)}
              className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-700 cursor-pointer ${
                ethnicityView === opt.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. One-click Broad & Sub-group Picker when Single group view is active */}
      {ethnicityView === 'group' && (
        <div className="space-y-2">
          <div>
            <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
              Broad ethnic group
            </span>
            <div
              role="group"
              aria-label="Select broad ethnic group"
              className="grid grid-cols-5 gap-1"
            >
              {BROAD_ETHNICITY_OPTIONS.map((grp) => {
                const isSelectedBroad = activeBroadId === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    aria-pressed={isSelectedBroad}
                    onClick={() => onChangeEthnicityGroup(grp.id)}
                    className={`flex min-h-[32px] flex-col items-center justify-center gap-0.5 rounded-md border px-1 py-1 text-[10.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 cursor-pointer ${
                      isSelectedBroad
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full border border-white/60"
                      style={{ backgroundColor: grp.color }}
                    />
                    <span className="leading-none">{grp.compactLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {subOptions.length > 0 && (
            <div>
              <label
                htmlFor="ethnicity-filter-subgroup"
                className="mb-1 block text-[10.5px] font-semibold text-slate-700"
              >
                Detailed RM032 focus
              </label>
              <select
                id="ethnicity-filter-subgroup"
                value={ethnicityGroup}
                onChange={(e) => onChangeEthnicityGroup(e.target.value as EthnicityGroupId)}
                className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              >
                <option value={activeBroadId}>
                  {ETHNICITY_OPTION_MAP[activeBroadId].subLabel} (combined broad group)
                </option>
                {subOptions.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.shortLabel}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* 3. Cohort filters: Age band & Sex */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="ethnicity-filter-age-band"
            className="mb-1 block text-[10.5px] font-semibold text-slate-700"
          >
            Age band
          </label>
          <select
            id="ethnicity-filter-age-band"
            value={ethnicityAgeBand}
            onChange={(e) => onChangeEthnicityAgeBand(e.target.value as EthnicityAgeBandId)}
            className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
          >
            {ETHNICITY_AGE_BANDS.map((band) => (
              <option key={band.id} value={band.id}>
                {band.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="ethnicity-filter-sex"
            className="mb-1 block text-[10.5px] font-semibold text-slate-700"
          >
            Sex
          </label>
          <select
            id="ethnicity-filter-sex"
            value={ethnicitySex}
            onChange={(e) => onChangeEthnicitySex(e.target.value as SexFilter)}
            className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
          >
            <option value="all">All</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </div>
      </div>

      {/* 4. Geography (and Display % / Count in Single group view) */}
      <div className={ethnicityView === 'group' ? 'grid grid-cols-2 gap-2' : ''}>
        <div>
          <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
            Geography
          </span>
          <div
            role="group"
            aria-label="Ethnicity geography"
            className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
          >
            {(
              [
                { id: 'wards', label: 'Wards' },
                { id: 'districts', label: 'Districts' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={ethnicityGeography === opt.id}
                onClick={() => onChangeEthnicityGeography(opt.id)}
                className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-700 cursor-pointer ${
                  ethnicityGeography === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {ethnicityView === 'group' && (
          <div>
            <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
              Display
            </span>
            <div
              role="group"
              aria-label="Ethnicity display measure"
              className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
            >
              {(
                [
                  { id: 'share', label: 'Share %' },
                  { id: 'count', label: 'Count' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={ethnicityMetric === opt.id}
                  onClick={() => onChangeEthnicityMetric(opt.id)}
                  className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-700 cursor-pointer ${
                    ethnicityMetric === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {ageCfg.isAllAges && (
        <p className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] leading-snug text-slate-700">
          All-age Census 2021 profile selected (sum of all 5 RM032 age bands).
        </p>
      )}

      <p className="text-[10px] leading-snug text-slate-500">
        <strong className="text-slate-700">Census 2021 (ONS RM032)</strong> · 20 wards mapped via official ONS{' '}
        <span className="font-mono">LSOA21_WD24_LAD24_EW_LU</span> (142 LSOAs). Unscaled Census 2021 counts.
      </p>
    </div>
  );
};

export interface EthnicityLegendProps {
  ethnicityView: EthnicityMapView;
  ethnicityGroup: EthnicityGroupId;
  ethnicityAgeBand: EthnicityAgeBandId;
  ethnicitySex: SexFilter;
  ethnicityGeography: GeographyMode;
  ethnicityMetric: MetricMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
  onSelectBroadGroup?: (groupId: BroadEthnicityId) => void;
}

export const EthnicityLegend: React.FC<EthnicityLegendProps> = ({
  ethnicityView,
  ethnicityGroup,
  ethnicityAgeBand,
  ethnicitySex,
  ethnicityGeography,
  ethnicityMetric,
  scale,
  activeValue,
  isActiveFillLayer,
  onFocusMapFill,
  onSelectBroadGroup,
}) => {
  const ethCfg = ETHNICITY_OPTION_MAP[ethnicityGroup];
  const ageCfg = ETHNICITY_AGE_BAND_MAP[ethnicityAgeBand];

  if (ethnicityView === 'composition') {
    return (
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-semibold text-slate-700 leading-snug">
            Ethnicity (Census 2021) · All groups ({ageCfg.shortLabel}, {getSexLabel(ethnicitySex)})
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {BROAD_ETHNICITY_OPTIONS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => onSelectBroadGroup?.(grp.id as BroadEthnicityId)}
              title={`Focus map on ${grp.shortLabel}`}
              className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-slate-700 hover:text-slate-950 hover:underline cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                style={{ backgroundColor: grp.color }}
              />
              <span>{grp.compactLabel}</span>
            </button>
          ))}
        </div>

        <p className="text-[10px] leading-snug text-slate-500">
          Each ring shows the 5-group ethnic breakdown for that {ethnicityGeography === 'wards' ? 'ward' : 'district'}. Click any group above to isolate it on the map.
        </p>
      </div>
    );
  }

  const isDiversity = ethnicityView === 'diversity';
  const effectiveMetric: MetricMode = isDiversity ? 'share' : ethnicityMetric;
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks =
    scale.bins.length > 0
      ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max]
      : [];

  const fmtVal = (v: number) =>
    effectiveMetric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toLocaleString('en-GB');

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">
          {isDiversity
            ? `Ethnic Diversity Index · ${ageCfg.shortLabel}, ${getSexLabel(ethnicitySex)}`
            : `Ethnicity (Census 2021) · ${ethCfg.shortLabel} (${ageCfg.shortLabel}, ${getSexLabel(ethnicitySex)})`}
        </div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
          >
            <Layers className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Show fill</span>
          </button>
        )}
      </div>

      <div
        className="space-y-1"
        aria-label={`Census 2021 Ethnicity colour legend from ${fmtVal(scale.min)} to ${fmtVal(scale.max)}`}
      >
        <div className="grid grid-cols-5 gap-0.5 rounded-md bg-slate-200/80 p-0.5">
          {scale.bins.map((bin, idx) => {
            const isActiveBin = activeColor === bin.color;
            return (
              <div
                key={idx}
                title={bin.label}
                className={`h-3 first:rounded-l-[4px] last:rounded-r-[4px] border border-black/10 ${
                  isActiveBin ? 'ring-2 ring-slate-900 ring-offset-1 z-10' : ''
                }`}
                style={{ backgroundColor: bin.color }}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums text-slate-600">
          {breakTicks.map((tick, idx) => (
            <span key={idx} className="whitespace-nowrap">
              {effectiveMetric === 'share'
                ? idx === breakTicks.length - 1
                  ? `${tick.toFixed(1)}%`
                  : tick.toFixed(1)
                : Math.round(tick).toLocaleString('en-GB')}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-500">
          <span>
            {ethnicityGeography === 'wards' ? '20 wards (LSOA21 best-fit)' : '5 districts (LSOA21 best-fit)'}
          </span>
          <span className="font-mono tabular-nums">
            {fmtVal(scale.min)}–{fmtVal(scale.max)}
          </span>
        </div>
      </div>

      <p className="text-[10px] leading-snug text-slate-500">
        {isDiversity
          ? 'Simpson diversity index: probability that two randomly chosen residents in the cohort belong to different broad ethnic groups.'
          : ethnicityMetric === 'share'
            ? 'Share denominator: Census 2021 usual residents in the same area, age band and sex.'
            : 'Unscaled Census 2021 RM032 usual resident counts (LSOA21_WD24_LAD24_EW_LU best-fit).'}
      </p>
    </div>
  );
};

export interface EthnicityDetailCardProps {
  summary: EthnicityAreaSummary;
  ethnicityView: EthnicityMapView;
  onChangeEthnicityView: (next: EthnicityMapView) => void;
  ethnicityGroup: EthnicityGroupId;
  onChangeEthnicityGroup: (next: EthnicityGroupId) => void;
  ethnicityAgeBand: EthnicityAgeBandId;
  ethnicitySex: SexFilter;
}

export const EthnicityDetailCard: React.FC<EthnicityDetailCardProps> = ({
  summary,
  ethnicityView,
  onChangeEthnicityView,
  ethnicityGroup,
  onChangeEthnicityGroup,
  ethnicityAgeBand,
  ethnicitySex,
}) => {
  const [expandedBroadId, setExpandedBroadId] = useState<BroadEthnicityId | null>(null);
  const ethCfg = ETHNICITY_OPTION_MAP[ethnicityGroup];
  const ageCfg = ETHNICITY_AGE_BAND_MAP[ethnicityAgeBand];

  // Order broad groups by descending share for instant reading
  const rankedBroad = [...summary.broadBreakdown].sort((a, b) => b.count - a.count);

  const handleFocusGroup = (groupId: EthnicityGroupId) => {
    onChangeEthnicityGroup(groupId);
    if (ethnicityView !== 'group') {
      onChangeEthnicityView('group');
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11.5px] font-bold text-slate-900">
            Ethnicity (Census 2021) · {summary.name}
          </div>
          <div className="text-[10px] text-slate-500">
            {ageCfg.isAllAges ? 'All ages' : `Ages ${ageCfg.shortLabel}`} · {getSexTitle(ethnicitySex)} · {formatCount(summary.denominator)} residents
          </div>
        </div>
        <a
          href={OLDHAM_ETHNICITY_2021.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-blue-800 hover:underline whitespace-nowrap"
        >
          <span>RM032</span>
          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
        </a>
      </div>

      {/* 100% Proportional Stacked Composition Bar */}
      <div className="space-y-1">
        <div
          className="flex h-3 w-full overflow-hidden rounded-md bg-slate-100 ring-1 ring-black/10"
          role="group"
          aria-label={`Ethnic composition stacked bar for ${summary.name}`}
        >
          {rankedBroad.map((row) => {
            const pct = row.sharePct ?? 0;
            if (pct <= 0) return null;
            const isHighlighted =
              ethnicityView === 'group' && ethCfg.parentBroadId === row.id;
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => handleFocusGroup(row.id)}
                title={`${row.shortLabel}: ${formatCount(row.count)} (${pct.toFixed(1)}%) — click to map`}
                aria-label={`Map ${row.shortLabel}: ${pct.toFixed(1)}%`}
                className={`h-full transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-950 ${
                  ethnicityView === 'group' && !isHighlighted
                    ? 'opacity-45 hover:opacity-85'
                    : 'hover:opacity-90'
                }`}
                style={{
                  width: `${pct}%`,
                  backgroundColor: row.color,
                }}
              />
            );
          })}
        </div>

        {/* Headline KPI Strip */}
        <div className="grid grid-cols-2 gap-3 border-b border-slate-100 py-1.5">
          {ethnicityView === 'group' ? (
            <>
              <div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: ethCfg.color }}
                  />
                  <span className="truncate">{ethCfg.shortLabel}</span>
                </div>
                <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                  {formatCount(summary.count)}
                </div>
                <div className="text-[10px] text-slate-500 tabular-nums">
                  of {formatCount(summary.denominator)} residents
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Share of cohort</div>
                <div
                  className="text-base font-bold tracking-tight font-mono tabular-nums"
                  style={{ color: ethCfg.color }}
                >
                  {summary.sharePct !== null ? `${summary.sharePct.toFixed(1)}%` : 'Unavailable'}
                </div>
                <button
                  type="button"
                  onClick={() => onChangeEthnicityView('composition')}
                  className="text-[10px] font-semibold text-slate-600 hover:text-slate-900 hover:underline cursor-pointer"
                >
                  Show all groups on map
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="text-[10px] text-slate-500">Largest group</div>
                {summary.largestBroadGroup ? (
                  <>
                    <div className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-slate-900">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: summary.largestBroadGroup.color }}
                      />
                      <span className="truncate">{summary.largestBroadGroup.compactLabel}</span>
                      <span className="font-mono tabular-nums">
                        {summary.largestBroadGroup.sharePct?.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                      {formatCount(summary.largestBroadGroup.count)} residents
                    </div>
                  </>
                ) : (
                  <div className="text-sm font-semibold text-slate-400">–</div>
                )}
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Diversity index</div>
                <div className="text-sm font-bold tracking-tight text-indigo-800 font-mono tabular-nums">
                  {summary.diversityIndexPct !== null
                    ? `${summary.diversityIndexPct.toFixed(1)}%`
                    : '–'}
                </div>
                <div className="text-[10px] leading-tight text-slate-500">
                  {summary.secondBroadGroup && (summary.secondBroadGroup.sharePct ?? 0) >= 1
                    ? `2nd: ${summary.secondBroadGroup.compactLabel} (${summary.secondBroadGroup.sharePct?.toFixed(1)}%)`
                    : '5-group Simpson index'}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Interactive 5 Broad Groups Breakdown with Inline Detailed Sub-group Expansion */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600">
          <span>Breakdown (click to map · arrow for sub-groups)</span>
        </div>

        <div className="space-y-0.5" role="group" aria-label="Census 2021 ethnic group breakdown">
          {rankedBroad.map((row) => {
            const isDirectSelected =
              ethnicityView === 'group' && ethnicityGroup === row.id;
            const isParentSelected =
              ethnicityView === 'group' && ethCfg.parentBroadId === row.id;
            const isExpanded = expandedBroadId === row.id;
            const subRows = summary.detailedByBroad[row.id] ?? [];
            const barPct = row.sharePct !== null ? Math.max(1.2, row.sharePct) : 0;

            return (
              <div key={row.id} className="rounded-md">
                <div
                  className={`flex items-center gap-1 rounded px-1 py-0.5 transition-colors ${
                    isDirectSelected
                      ? 'bg-slate-100 ring-1 ring-slate-900/15'
                      : isParentSelected
                        ? 'bg-slate-50'
                        : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${row.shortLabel} sub-groups`}
                    onClick={() => setExpandedBroadId(isExpanded ? null : row.id)}
                    className="flex h-5 w-4 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    aria-pressed={isDirectSelected}
                    onClick={() => handleFocusGroup(row.id)}
                    className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_52px_auto] items-center gap-2 text-left text-[10.5px] focus-visible:outline-2 focus-visible:outline-slate-900 cursor-pointer"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: row.color }}
                      />
                      <span
                        className={`truncate ${
                          isDirectSelected || isParentSelected
                            ? 'font-semibold text-slate-950'
                            : 'font-medium text-slate-800'
                        }`}
                      >
                        {row.compactLabel}
                      </span>
                    </span>

                    <div className="h-1.5 overflow-hidden rounded-xs bg-slate-200/80">
                      <div
                        className="h-full rounded-xs"
                        style={{
                          width: `${Math.min(100, barPct)}%`,
                          backgroundColor: row.color,
                        }}
                      />
                    </div>

                    <span className="font-mono tabular-nums text-right whitespace-nowrap text-slate-800">
                      {row.sharePct !== null ? `${row.sharePct.toFixed(1)}%` : '–'}{' '}
                      <span className="text-[10px] text-slate-500">
                        ({formatCount(row.count)})
                      </span>
                    </span>
                  </button>
                </div>

                {/* Inline detailed RM032 sub-groups */}
                {isExpanded && subRows.length > 0 && (
                  <div className="ml-5 mt-0.5 mb-1 border-l border-slate-200 pl-2 space-y-0.5">
                    {subRows.map((sub) => {
                      const isSubActive =
                        ethnicityView === 'group' && ethnicityGroup === sub.id;
                      const subBarPct =
                        sub.sharePct !== null && sub.count > 0
                          ? Math.max(1.2, sub.sharePct)
                          : 0;

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          aria-pressed={isSubActive}
                          onClick={() => handleFocusGroup(sub.id)}
                          className={`grid w-full grid-cols-[minmax(0,1fr)_40px_auto] items-center gap-2 rounded px-1.5 py-0.5 text-left text-[10px] transition-colors cursor-pointer ${
                            isSubActive
                              ? 'bg-slate-100 font-semibold text-slate-950'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <span className="truncate">{sub.subLabel}</span>
                          <div className="h-1 overflow-hidden rounded-xs bg-slate-200/70">
                            <div
                              className="h-full rounded-xs opacity-80"
                              style={{
                                width: `${Math.min(100, subBarPct)}%`,
                                backgroundColor: BROAD_ETHNICITY_COLORS[row.id],
                              }}
                            />
                          </div>
                          <span className="font-mono tabular-nums text-right whitespace-nowrap">
                            {sub.sharePct !== null ? `${sub.sharePct.toFixed(1)}%` : '–'}{' '}
                            <span className="text-slate-400">
                              ({formatCount(sub.count)})
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-[10px] leading-snug text-slate-500">
        {summary.isBestFitWardAggregation ? (
          <>
            Census 2021 · Best-fit aggregation of {summary.lsoaCount} LSOAs via official ONS{' '}
            <span className="font-mono">LSOA21_WD24_LAD24_EW_LU</span>.
          </>
        ) : (
          <>
            Official ONS Census 2021 RM032 Oldham LTLA ({OLDHAM_ETHNICITY_2021.boroughCode}). Unscaled Census 2021 counts.
          </>
        )}
      </p>
    </div>
  );
};

export interface LowIncomeFilterControlsProps {
  measure: LowIncomeMeasureId;
  onChangeMeasure: (next: LowIncomeMeasureId) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
  metric: MetricMode;
  onChangeMetric: (next: MetricMode) => void;
}

export const LowIncomeFilterControls: React.FC<LowIncomeFilterControlsProps> = ({
  measure,
  onChangeMeasure,
  geography,
  onChangeGeography,
  metric,
  onChangeMetric,
}) => {
  const measureCfg = LOW_INCOME_MEASURE_MAP[measure];

  return (
    <div className="space-y-2">
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
          Housing-cost basis (Relative low income)
        </span>
        <div
          role="group"
          aria-label="Children in low-income families housing-cost basis"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {LOW_INCOME_MEASURES.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={measure === opt.id}
              onClick={() => onChangeMeasure(opt.id)}
              className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-700 cursor-pointer ${
                measure === opt.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
            Geography
          </span>
          <div
            role="group"
            aria-label="Children in low-income families geography"
            className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
          >
            {(
              [
                { id: 'wards', label: 'Wards' },
                { id: 'districts', label: 'Districts' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={geography === opt.id}
                onClick={() => onChangeGeography(opt.id)}
                className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-700 cursor-pointer ${
                  geography === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
            Display
          </span>
          <div
            role="group"
            aria-label="Children in low-income families display measure"
            className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
          >
            {(
              [
                { id: 'count', label: 'Count' },
                { id: 'share', label: 'Rate %' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={metric === opt.id}
                onClick={() => onChangeMetric(opt.id)}
                className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-700 cursor-pointer ${
                  metric === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-[10px] leading-snug text-slate-500">
        <strong className="text-slate-700">FYE 2025 (provisional) · Ages 0–15 · {measureCfg.housingBasisLabel}</strong>.
        Published DWP May 2024 ward figures (20/20 matched). Distinct from JSNA 2025 IMD/IDACI deprivation ranks.
      </p>
    </div>
  );
};

export interface LowIncomeLegendProps {
  measure: LowIncomeMeasureId;
  geography: GeographyMode;
  metric: MetricMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}

export const LowIncomeLegend: React.FC<LowIncomeLegendProps> = ({
  measure,
  geography,
  metric,
  scale,
  activeValue,
  isActiveFillLayer,
  onFocusMapFill,
}) => {
  const measureCfg = LOW_INCOME_MEASURE_MAP[measure];
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks =
    scale.bins.length > 0
      ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max]
      : [];

  const fmtVal = (v: number) =>
    metric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toLocaleString('en-GB');

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">
          Children in low-income families · FYE 2025 · Ages 0–15 · {measureCfg.shortLabel}
        </div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <Layers className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Show fill</span>
          </button>
        )}
      </div>

      <div
        className="space-y-1"
        aria-label={`Children in low-income families legend from ${fmtVal(scale.min)} to ${fmtVal(scale.max)}`}
      >
        <div className="grid grid-cols-5 gap-0.5 rounded-md bg-slate-200/80 p-0.5">
          {scale.bins.map((bin, idx) => {
            const isActiveBin = activeColor === bin.color;
            return (
              <div
                key={idx}
                title={bin.label}
                className={`h-3 first:rounded-l-[4px] last:rounded-r-[4px] border border-black/10 ${
                  isActiveBin ? 'ring-2 ring-slate-900 ring-offset-1 z-10' : ''
                }`}
                style={{ backgroundColor: bin.color }}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums text-slate-600">
          {breakTicks.map((tick, idx) => (
            <span key={idx} className="whitespace-nowrap">
              {metric === 'share'
                ? idx === breakTicks.length - 1
                  ? `${tick.toFixed(1)}%`
                  : tick.toFixed(1)
                : Math.round(tick).toLocaleString('en-GB')}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-500">
          <span>
            {geography === 'wards' ? '20 May 2024 wards' : '5 districts (summed counts ÷ denom.)'}
          </span>
          <span className="font-mono tabular-nums">
            {fmtVal(scale.min)}–{fmtVal(scale.max)}
          </span>
        </div>
      </div>

      <p className="text-[10px] leading-snug text-slate-500">
        DWP FYE 2025 (provisional), ages 0–15, {measureCfg.housingBasisLabel}. Rates use ONS mid-2024 ages 0–15 child population. Distinct from Deprivation (2025) IMD/IDACI ranks.
      </p>
    </div>
  );
};

export interface LowIncomeDetailCardProps {
  summary: LowIncomeAreaSummary;
}

export const LowIncomeDetailCard: React.FC<LowIncomeDetailCardProps> = ({ summary }) => {
  const measureCfg = LOW_INCOME_MEASURE_MAP[summary.measure];

  return (
    <div className="rounded-lg border border-amber-300/80 bg-amber-50/40 px-2.5 py-2 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11px] font-bold text-slate-900">
            Children in low-income families · {summary.name}
          </div>
          <div className="text-[10px] text-slate-600">
            FYE 2025 (provisional) · Ages 0–15 · {measureCfg.housingBasisLabel}
          </div>
        </div>
        <a
          href={OLDHAM_LOW_INCOME_2025.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-amber-900 hover:underline whitespace-nowrap"
        >
          <span>DWP</span>
          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 border-y border-amber-200/70 py-1.5">
        <div>
          <div className="text-[10px] text-slate-500">
            FYE 2025 count (ages 0–15)
          </div>
          <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {summary.count !== null ? formatCount(summary.count) : 'Unavailable'}
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            {summary.denominator !== null
              ? `of ${formatCount(summary.denominator)} aged 0–15 (mid-2024)`
              : 'Denominator unavailable'}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-slate-500">
            {measureCfg.shortLabel} rate
          </div>
          <div className="text-base font-bold tracking-tight text-amber-900 font-mono tabular-nums">
            {summary.ratePct !== null ? `${summary.ratePct.toFixed(1)}%` : 'Unavailable'}
          </div>
          <div className="text-[10px] leading-tight text-slate-500 tabular-nums">
            {summary.geography === 'district'
              ? 'Summed counts ÷ summed denom.'
              : summary.priorYearRatePct !== null
                ? `FYE 2024: ${summary.priorYearRatePct.toFixed(1)}%`
                : 'DWP published rate'}
          </div>
        </div>
      </div>

      {summary.geography === 'ward' &&
        summary.oldhamCountRank !== undefined &&
        summary.oldhamRateRank !== undefined && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] text-slate-700 tabular-nums">
            <span>
              Oldham count rank:{' '}
              <strong className="font-mono text-slate-900">#{summary.oldhamCountRank}/20</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Rate rank:{' '}
              <strong className="font-mono text-slate-900">#{summary.oldhamRateRank}/20</strong>
            </span>
          </div>
        )}

      {summary.trendCounts && summary.trendCounts.length > 1 && (
        <div className="space-y-1">
          <div className="text-[10px] font-semibold text-slate-700">
            Published counts trend ({measureCfg.shortLabel}, ages 0–15)
          </div>
          <div
            className={`grid gap-1 ${
              summary.trendCounts.length === 4 ? 'grid-cols-4' : 'grid-cols-2'
            }`}
          >
            {summary.trendCounts.map((pt, idx) => {
              const isLatest = idx === summary.trendCounts!.length - 1;
              return (
                <div
                  key={pt.year}
                  className={`rounded border px-1.5 py-1 text-center tabular-nums ${
                    isLatest
                      ? 'border-amber-300 bg-amber-100/70 text-amber-950'
                      : 'border-slate-200/80 bg-white/80 text-slate-700'
                  }`}
                >
                  <div className="text-[9.5px] text-slate-500">{pt.year.replace('FYE ', '')}</div>
                  <div className="font-mono text-[10.5px] font-semibold">
                    {formatCount(pt.count)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <p className="text-[10px] leading-snug text-slate-500">
        {measureCfg.tableRef} · Relative low income (&lt;60% contemporary UK median), {measureCfg.housingBasisLabel}. Separate measure from Deprivation (2025) IMD/IDACI ward ranks.
      </p>
    </div>
  );
};

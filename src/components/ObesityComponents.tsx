import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Database,
  ExternalLink,
  HeartPulse,
  Info,
  MapPin,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import {
  OBESITY_BENCHMARKS,
  OBESITY_FAMILY_HUBS,
  OBESITY_PACK_META,
  OBESITY_PUBLIC_SOURCES,
  getObesityOutlierForWard,
  getObesityOutliersForStage,
  type ObesityHubSite,
  type ObesityStageId,
  type ObesityWardOutlier,
} from '../lib/obesityMetrics';
import { MapOverlayMarker } from './MapOverlayMarker';

export const ObesityOverlay: React.FC<{
  visible: boolean;
  stage: ObesityStageId;
  showPins: boolean;
  selectedWardCode: string;
  onSelectOutlier: (outlier: ObesityWardOutlier) => void;
  onHoverOutlier: (outlier: ObesityWardOutlier | null) => void;
  onHoverHub: (hub: ObesityHubSite | null) => void;
  onFocusHub: (hub: ObesityHubSite) => void;
}> = ({
  visible,
  stage,
  showPins,
  selectedWardCode,
  onSelectOutlier,
  onHoverOutlier,
  onHoverHub,
  onFocusHub,
}) => {
  if (!visible || !showPins) return null;

  const outliers = getObesityOutliersForStage(stage);

  return (
    <>
      {outliers.map((outlier) => {
        const isSelected = selectedWardCode === outlier.wardCode;
        const isHighest = outlier.rankingRole === 'highest';
        return (
          <MapOverlayMarker
            key={outlier.id}
            position={outlier.position}
            anchor="center"
            zIndex={isSelected ? 82 : isHighest ? 72 : 66}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectOutlier(outlier);
              }}
              onMouseEnter={() => onHoverOutlier(outlier)}
              onMouseLeave={() => onHoverOutlier(null)}
              aria-label={`${outlier.wardName}: ${outlier.badgeText}`}
              className={`pointer-events-auto flex items-center gap-1 rounded-full border-2 border-white px-2 py-1 text-[10px] font-bold shadow-md transition-transform hover:scale-105 cursor-pointer ${
                isSelected
                  ? 'bg-slate-950 text-white ring-2 ring-rose-500'
                  : isHighest
                    ? 'bg-rose-700 text-white'
                    : 'bg-teal-700 text-white'
              }`}
            >
              <HeartPulse className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="max-w-[130px] truncate tabular-nums">{outlier.badgeText}</span>
            </button>
          </MapOverlayMarker>
        );
      })}

      {OBESITY_FAMILY_HUBS.map((hub) => (
        <MapOverlayMarker
          key={`obesity-fh-${hub.id}`}
          position={hub.position}
          anchor="center"
          zIndex={62}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFocusHub(hub);
            }}
            onMouseEnter={() => onHoverHub(hub)}
            onMouseLeave={() => onHoverHub(null)}
            aria-label={`${hub.name} (${hub.wardName})`}
            className="pointer-events-auto flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-amber-600 text-white shadow-sm transition-transform hover:scale-115 cursor-pointer"
          >
            <span className="text-[8.5px] font-black leading-none">FH</span>
          </button>
        </MapOverlayMarker>
      ))}
    </>
  );
};

export const ObesityFilterControls: React.FC<{
  stage: ObesityStageId;
  onChangeStage: (next: ObesityStageId) => void;
  showPins: boolean;
  onToggleShowPins: (next: boolean) => void;
  onFocusOutlier: (outlier: ObesityWardOutlier) => void;
}> = ({ stage, onChangeStage, showPins, onToggleShowPins, onFocusOutlier }) => {
  const outliers = getObesityOutliersForStage(stage);
  const topOutlier = outliers.find((o) => o.rankingRole === 'highest') ?? outliers[0];

  return (
    <div className="space-y-2">
      <div className="rounded-md border border-amber-200/90 bg-amber-50/75 px-2 py-1.5 text-[10px] leading-snug text-amber-950">
        <div className="flex items-center gap-1 font-bold uppercase tracking-wide text-[9.5px] text-amber-800">
          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{OBESITY_PACK_META.statusLabel} · FFP pp.50–54</span>
        </div>
        <p className="mt-0.5 text-amber-950/90">{OBESITY_PACK_META.evidenceAvailable}</p>
      </div>

      {/* Stage selector */}
      <div className="space-y-1">
        <div className="text-[10.5px] font-semibold text-slate-700">NCMP school year stage</div>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-0.5">
          {(
            [
              { id: 'year_6', label: 'Year 6 (10–11)' },
              { id: 'reception', label: 'Reception (4–5)' },
            ] as const
          ).map((opt) => {
            const active = stage === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeStage(opt.id)}
                className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-rose-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="obesity-pins-toggle"
          className="text-[10.5px] font-semibold text-slate-700 cursor-pointer"
        >
          Show JSNA ward highlights &amp; Family Hubs
        </label>
        <input
          id="obesity-pins-toggle"
          type="checkbox"
          checked={showPins}
          onChange={(e) => onToggleShowPins(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-rose-700 focus:ring-rose-700 cursor-pointer"
        />
      </div>

      {topOutlier && (
        <button
          type="button"
          onClick={() => onFocusOutlier(topOutlier)}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-900 hover:bg-rose-50 cursor-pointer"
        >
          <MapPin className="h-3 w-3 shrink-0 text-rose-700" aria-hidden="true" />
          <span>
            Focus {topOutlier.wardName} ({topOutlier.combinedExcessPct ?? '—'}% highest)
          </span>
        </button>
      )}
    </div>
  );
};

export const ObesityLegend: React.FC<{ stage: ObesityStageId }> = ({ stage }) => {
  const bench = OBESITY_BENCHMARKS[stage];
  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-slate-700 leading-snug">
          <span className="truncate">Obesity · {bench.stageLabel}</span>
          <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-900">
            Partial
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600 tabular-nums">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full border border-white bg-rose-700 shadow-xs" />
          <span>JSNA highest ward</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full border border-white bg-teal-700 shadow-xs" />
          <span>Lowest (Saddleworth N)</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full border border-white bg-amber-600 shadow-xs" />
          <span>Family Hub</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-2.5 text-[10px] font-mono text-slate-700 tabular-nums">
        <span className="font-semibold text-rose-900">
          Oldham: {bench.oldhamObesity2024_25Pct.toFixed(1)}% obese (24/25)
        </span>
        <span className="text-slate-500">
          Eng: {bench.englandObesity2024_25Pct.toFixed(1)}%
        </span>
      </div>
    </div>
  );
};

export const ObesityDetailCard: React.FC<{
  stage: ObesityStageId;
  onChangeStage: (next: ObesityStageId) => void;
  selectedWardCode: string;
  selectedWardName?: string;
  onFocusOutlier: (outlier: ObesityWardOutlier) => void;
  onHoverOutlier?: (outlier: ObesityWardOutlier | null) => void;
}> = ({
  stage,
  onChangeStage,
  selectedWardCode,
  selectedWardName,
  onFocusOutlier,
  onHoverOutlier,
}) => {
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const bench = OBESITY_BENCHMARKS[stage];
  const recBench = OBESITY_BENCHMARKS.reception;
  const y6Bench = OBESITY_BENCHMARKS.year_6;
  const outliers = getObesityOutliersForStage(stage);
  const selectedOutlier = selectedWardCode
    ? getObesityOutlierForWard(selectedWardCode, stage)
    : null;

  const y6GapPp = Number(
    (y6Bench.oldhamObesity2024_25Pct - y6Bench.englandObesity2024_25Pct).toFixed(1)
  );
  const recGapPp = Number(
    (recBench.oldhamObesity2024_25Pct - recBench.englandObesity2024_25Pct).toFixed(1)
  );

  return (
    <div className="rounded-lg border border-rose-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-900">
            <HeartPulse className="h-3.5 w-3.5 shrink-0 text-rose-700" aria-hidden="true" />
            <span className="truncate">Obesity (Reception &amp; Year 6)</span>
          </div>
          <div className="text-[10px] text-slate-500">
            NCMP Child Weight · Oldham (E08000004) vs England
          </div>
        </div>
        <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-900">
          {OBESITY_PACK_META.shortBadge}
        </span>
      </div>

      {/* Selected ward outlier context if applicable */}
      {selectedOutlier ? (
        <div className="rounded-md border border-rose-200 bg-rose-50/75 px-2.5 py-1.5 text-[10px]">
          <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
            <span>
              {selectedOutlier.wardName} ({selectedOutlier.district})
            </span>
            <span className="font-mono text-rose-900 tabular-nums">
              {selectedOutlier.combinedExcessPct !== null
                ? `${selectedOutlier.combinedExcessPct.toFixed(1)}%`
                : 'Lowest in borough'}
            </span>
          </div>
          <p className="mt-0.5 text-slate-700 leading-snug">{selectedOutlier.detailNote}</p>
        </div>
      ) : selectedWardName ? (
        <div className="rounded-md border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[10px] text-slate-700 leading-snug">
          <strong>{selectedWardName}:</strong> full 20-ward excess-weight percentages are held in{' '}
          <em>{OBESITY_PACK_META.evidenceLocation}</em> (not uploaded); Oldham &amp; England NCMP benchmarks shown below.
        </div>
      ) : null}

      {/* Reception vs Year 6 trajectory banner */}
      <div className="rounded-md border border-rose-200/80 bg-rose-50/55 px-2 py-1.5 text-[10px] leading-snug text-rose-950">
        <div className="flex items-center gap-1 font-bold text-rose-900">
          <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Reception → Year 6 step-up ({bench.stageLabel})</span>
        </div>
        <p className="mt-0.5 text-slate-700">{bench.trajectorySummary}</p>
      </div>

      {/* Headline tiles comparing Reception & Year 6 */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
        <button
          type="button"
          onClick={() => onChangeStage('reception')}
          className={`rounded border px-2 py-1.5 text-left transition-colors cursor-pointer ${
            stage === 'reception'
              ? 'border-rose-300 bg-rose-50/70'
              : 'border-slate-100 bg-slate-50 hover:bg-rose-50/40'
          }`}
        >
          <div className="text-[9.5px] text-slate-600 leading-tight">
            Reception obesity (2024/25)
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
            {recBench.oldhamObesity2024_25Pct.toFixed(1)}%
          </div>
          <div className="text-[9px] text-slate-500 tabular-nums">
            Eng {recBench.englandObesity2024_25Pct.toFixed(1)}% ({recGapPp >= 0 ? `+${recGapPp}` : recGapPp} pp) · 20.8% excess
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeStage('year_6')}
          className={`rounded border px-2 py-1.5 text-left transition-colors cursor-pointer ${
            stage === 'year_6'
              ? 'border-rose-300 bg-rose-50/70'
              : 'border-slate-100 bg-slate-50 hover:bg-rose-50/40'
          }`}
        >
          <div className="text-[9.5px] text-slate-600 leading-tight">
            Year 6 obesity (2024/25)
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-rose-950 tabular-nums">
            {y6Bench.oldhamObesity2024_25Pct.toFixed(1)}%
          </div>
          <div className="text-[9px] text-rose-800 tabular-nums">
            Eng {y6Bench.englandObesity2024_25Pct.toFixed(1)}% (+{y6GapPp} pp) · 42.4% excess
          </div>
        </button>

        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500 leading-tight">
            {stage === 'year_6' ? 'Y6 healthy weight (24/25)' : 'Reception 2023/24'}
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
            {stage === 'year_6'
              ? `${y6Bench.oldhamHealthyWeight2024_25Pct}% (↓ from 61.4%)`
              : `${recBench.oldhamObesity2023_24Pct}% (Eng ${recBench.englandObesity2023_24Pct}%)`}
          </div>
          <div className="text-[9px] text-slate-500">
            {stage === 'year_6'
              ? `Eng ${y6Bench.englandHealthyWeight2024_25Pct}% · ONS/OHID`
              : 'ONS / OHID NCMP'}
          </div>
        </div>

        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500 leading-tight">
            England deprivation gap
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
            {bench.englandDeprivationGap2024_25.mostDeprivedPct}% vs{' '}
            {bench.englandDeprivationGap2024_25.leastDeprivedPct}%
          </div>
          <div className="text-[9px] text-slate-500">
            Most vs least deprived (24/25)
          </div>
        </div>
      </div>

      {/* Oldham vs England bar comparison */}
      <div className="border-t border-slate-100 pt-2 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
          <span>Obesity prevalence comparison ({bench.ageLabel})</span>
          <span className="text-[9.5px] font-normal text-slate-400">ONS / OHID NCMP</span>
        </div>

        {[
          {
            label: 'Oldham 2024/25',
            pct: bench.oldhamObesity2024_25Pct,
            highlight: true,
          },
          {
            label: 'Oldham 2023/24',
            pct: bench.oldhamObesity2023_24Pct,
            highlight: false,
          },
          {
            label: 'England 2024/25',
            pct: bench.englandObesity2024_25Pct,
            highlight: false,
          },
          {
            label: 'England 2023/24',
            pct: bench.englandObesity2023_24Pct,
            highlight: false,
          },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-2 text-[10px]">
            <span
              className={`w-24 shrink-0 ${
                row.highlight ? 'font-bold text-rose-950' : 'text-slate-600'
              }`}
            >
              {row.label}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  row.highlight ? 'bg-rose-700' : 'bg-slate-400'
                }`}
                style={{ width: `${Math.min(100, (row.pct / 30) * 100)}%` }}
              />
            </div>
            <span
              className={`w-10 shrink-0 text-right font-mono tabular-nums ${
                row.highlight ? 'font-bold text-rose-900' : 'text-slate-700'
              }`}
            >
              {row.pct.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>

      {/* Verified JSNA Ward Outliers */}
      <div className="border-t border-slate-100 pt-2 space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
          <span>Verified JSNA ward outliers ({bench.stageLabel})</span>
          <span className="text-[9.5px] font-normal text-slate-400">Combined excess weight</span>
        </div>

        <div className="space-y-1">
          {outliers.map((outlier) => {
            const isSelected = selectedWardCode === outlier.wardCode;
            return (
              <button
                key={outlier.id}
                type="button"
                onClick={() => onFocusOutlier(outlier)}
                onMouseEnter={() => onHoverOutlier?.(outlier)}
                onMouseLeave={() => onHoverOutlier?.(null)}
                className={`flex w-full items-center justify-between gap-2 rounded border px-2 py-1 text-left text-[10px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-rose-300 bg-rose-50'
                    : 'border-slate-100 bg-slate-50/75 hover:bg-rose-50/50'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">
                    {outlier.wardName} ({outlier.district})
                  </div>
                  <div className="text-[9.5px] text-slate-500 truncate">{outlier.periodLabel}</div>
                </div>
                <span
                  className={`shrink-0 font-mono text-[10px] font-bold tabular-nums ${
                    outlier.rankingRole === 'highest' ? 'text-rose-800' : 'text-teal-800'
                  }`}
                >
                  {outlier.combinedExcessPct !== null
                    ? `${outlier.combinedExcessPct.toFixed(1)}%`
                    : 'Lowest'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible public sources */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={sourcesOpen}
          onClick={() => setSourcesOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-rose-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {sourcesOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Public NCMP &amp; JSNA sources ({OBESITY_PUBLIC_SOURCES.length})</span>
          </span>
          <Database className="h-3 w-3 text-rose-700" aria-hidden="true" />
        </button>

        {sourcesOpen && (
          <div className="mt-1.5 space-y-1.5">
            {OBESITY_PUBLIC_SOURCES.map((src) => (
              <div
                key={src.id}
                className="rounded border border-slate-100 bg-slate-50/70 px-2 py-1.5 text-[9.5px] leading-snug"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-slate-800">{src.title}</span>
                  <span className="shrink-0 rounded bg-white px-1 py-0.5 font-mono text-[9px] font-semibold text-rose-900 border border-rose-100">
                    {src.coverage}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-500">{src.notes}</p>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-semibold text-rose-800 hover:underline"
                >
                  <span>Open {src.publisher}</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* R031 Data Gap & Route footer */}
      <div className="border-t border-slate-100 pt-1.5 space-y-1 text-[9.5px] leading-snug text-slate-500">
        <div>
          <strong className="text-slate-700">Evidence location:</strong>{' '}
          {OBESITY_PACK_META.evidenceLocation}
        </div>
        <div>
          <strong className="text-slate-700">Data still needed (R031):</strong>{' '}
          {OBESITY_PACK_META.dataStillNeeded}
        </div>
        <div className="flex items-start gap-1 text-slate-700">
          <UserCheck className="mt-0.5 h-3 w-3 shrink-0 text-rose-700" aria-hidden="true" />
          <span>
            <strong>Contact / route:</strong> {OBESITY_PACK_META.contactRoute}
          </span>
        </div>
        <div className="flex items-start gap-1 text-amber-900">
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            <strong>Local workbook note:</strong> {OBESITY_PACK_META.localExtractLimitation}
          </span>
        </div>
      </div>
    </div>
  );
};

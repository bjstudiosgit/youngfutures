import React, { useMemo, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronRight, ExternalLink, GraduationCap, MapPin, X } from 'lucide-react';
import {
  formatHeadcountFigure,
  getHeadcountSourceLabel,
} from '../data/educationHeadcountsData';
import type { EducationPackBundle, NeetPeriodId } from '../lib/educationPackTypes';
import { formatCount } from '../lib/populationMetrics';
import {
  PARTICIPATION_BOROUGH_SUMMARY,
  PARTICIPATION_PARTIAL_EVIDENCE_META,
  PARTICIPATION_TIER_META,
  getParticipationSites,
  type ParticipationScopeFilter,
  type ParticipationSiteEntry,
} from '../lib/participationMetrics';
import { MapOverlayMarker } from './MapOverlayMarker';

export const ParticipationOverlay: React.FC<{
  visible: boolean;
  scope: ParticipationScopeFilter;
  selectedSiteId: string;
  onSelectSiteId: (siteId: string) => void;
  onHoverSite: (entry: ParticipationSiteEntry | null) => void;
}> = ({ visible, scope, selectedSiteId, onSelectSiteId, onHoverSite }) => {
  const sites = useMemo(() => getParticipationSites(scope), [scope]);

  if (!visible || sites.length === 0) return null;

  return (
    <>
      {sites.map((entry) => {
        const isSelected = selectedSiteId === entry.site.siteId;
        const meta = PARTICIPATION_TIER_META[entry.tier];
        const val = entry.primaryValue ?? 0;
        const baseSize =
          entry.tier === 'college_he'
            ? val >= 2000
              ? 20
              : 14
            : entry.tier === 'school_post16'
              ? val >= 1000
                ? 14
                : 11
              : entry.tier === 'careers_adult'
                ? 11
                : val >= 800
                  ? 11
                  : 8;
        const sizePx = isSelected ? Math.max(16, baseSize + 4) : baseSize;
        const zIndex = isSelected
          ? 85
          : entry.tier === 'college_he'
            ? 74
            : entry.tier === 'school_post16'
              ? 68
              : entry.tier === 'careers_adult'
                ? 64
                : 54;

        return (
          <MapOverlayMarker
            key={`part-pin-${entry.site.siteId}`}
            position={entry.site.position}
            zIndex={zIndex}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectSiteId(isSelected ? '' : entry.site.siteId);
              }}
              onMouseEnter={() => onHoverSite(entry)}
              onMouseLeave={() => onHoverSite(null)}
              aria-label={`${entry.site.name} (${meta.shortLabel})${
                entry.primaryRow
                  ? `: ${formatHeadcountFigure(entry.primaryRow)} ${entry.primaryLabel}`
                  : ''
              }`}
              className={`pointer-events-auto relative flex items-center justify-center rounded-full shadow-sm transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-800 cursor-pointer ${
                isSelected ? 'scale-120 ring-2 ring-slate-950 ring-offset-1' : ''
              }`}
              style={{
                width: `${sizePx}px`,
                height: `${sizePx}px`,
                backgroundColor: meta.color,
                border: '2px solid rgba(255,255,255,0.96)',
              }}
            >
              {entry.tier === 'college_he' && (
                <span className="h-1.5 w-1.5 rounded-full bg-white/90" aria-hidden="true" />
              )}
            </button>
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

export const ParticipationFilterControls: React.FC<{
  scope: ParticipationScopeFilter;
  onChangeScope: (next: ParticipationScopeFilter) => void;
}> = ({ scope, onChangeScope }) => (
  <div className="space-y-2">
    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
        Provider scope (institutional figures)
      </span>
      <div
        role="group"
        aria-label="Participation provider scope"
        className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
      >
        <button
          type="button"
          aria-pressed={scope === 'post_16'}
          onClick={() => onChangeScope('post_16')}
          className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            scope === 'post_16'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Post-16 &amp; colleges ({PARTICIPATION_BOROUGH_SUMMARY.post16SiteCount})
        </button>
        <button
          type="button"
          aria-pressed={scope === 'all_headcounts'}
          onClick={() => onChangeScope('all_headcounts')}
          className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            scope === 'all_headcounts'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All headcounts ({PARTICIPATION_BOROUGH_SUMMARY.allHeadcountSiteCount})
        </button>
      </div>
    </div>

    <div className="rounded-md border border-amber-200/80 bg-amber-50/75 px-2 py-1.5 text-[10px] leading-snug text-amber-950">
      <div className="flex items-center gap-1 font-bold uppercase tracking-wide text-[9.5px] text-amber-800">
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{PARTICIPATION_PARTIAL_EVIDENCE_META.statusLabel}</span>
      </div>
      <p className="mt-0.5 text-amber-950/90">
        {PARTICIPATION_PARTIAL_EVIDENCE_META.summaryNote}
      </p>
    </div>
  </div>
);

export const ParticipationLegend: React.FC<{
  scope: ParticipationScopeFilter;
}> = ({ scope }) => {
  const visibleTiers =
    scope === 'post_16'
      ? (['college_he', 'school_post16', 'careers_adult'] as const)
      : (['college_he', 'school_post16', 'careers_adult', 'school_roll'] as const);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-700">
        <span>Participation in education &amp; training</span>
        <span className="rounded border border-amber-300 bg-amber-50 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-900">
          Partial evidence
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600">
        {visibleTiers.map((tierId) => {
          const meta = PARTICIPATION_TIER_META[tierId];
          return (
            <span key={tierId} className="inline-flex items-center gap-1">
              <span
                className="h-2.5 w-2.5 rounded-full border border-white shadow-xs"
                style={{ backgroundColor: meta.color }}
              />
              <span>{meta.shortLabel}</span>
            </span>
          );
        })}
      </div>

      <p className="text-[9.5px] leading-snug text-slate-500">
        Provider sites sized by published headcounts (not resident participation % by ward).
      </p>
    </div>
  );
};

export const ParticipationDetailCard: React.FC<{
  scope: ParticipationScopeFilter;
  selectedSiteId: string;
  onSelectSiteId: (siteId: string) => void;
  onFocusSite: (entry: ParticipationSiteEntry) => void;
  onHoverSite?: (entry: ParticipationSiteEntry | null) => void;
  educationPack: EducationPackBundle | null;
  neetPeriod: NeetPeriodId;
}> = ({
  scope,
  selectedSiteId,
  onSelectSiteId,
  onFocusSite,
  onHoverSite,
  educationPack,
  neetPeriod,
}) => {
  const [providersOpen, setProvidersOpen] = useState(true);
  const sites = useMemo(() => getParticipationSites(scope), [scope]);

  const selectedEntry = useMemo(
    () => (selectedSiteId ? sites.find((s) => s.site.siteId === selectedSiteId) ?? null : null),
    [sites, selectedSiteId]
  );

  const ehc16to18 = educationPack?.borough.ehcPlans?.ages16to18 ?? null;
  const neetRate =
    neetPeriod === 'june_2026'
      ? educationPack?.neet.boroughBenchmark.june_2026 ?? 3.7
      : educationPack?.neet.boroughBenchmark.june_2024 ?? 4.7;

  return (
    <div className="rounded-lg border border-violet-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-900">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-violet-700" aria-hidden="true" />
            <span className="truncate">Participation in education &amp; training</span>
          </div>
          <div className="text-[10px] text-slate-500">
            College learner figures, post-16 sixth forms &amp; Jan 2026 school rolls
          </div>
        </div>
        <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-900">
          Partial
        </span>
      </div>

      {/* Selected provider detail banner */}
      {selectedEntry && (
        <div className="rounded-md border border-violet-200 bg-violet-50/75 px-2.5 py-2 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] font-bold text-slate-900 truncate">
                {selectedEntry.site.name}
              </div>
              <div className="text-[10px] text-slate-600 truncate">
                {selectedEntry.site.type} · {selectedEntry.site.ward} ({selectedEntry.site.district}) ·{' '}
                {selectedEntry.site.postcode}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectSiteId('')}
              aria-label="Clear selected provider"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-violet-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {selectedEntry.headcounts.length > 0 ? (
            <div className="grid grid-cols-2 gap-1 text-[10px]">
              {selectedEntry.headcounts.map((row) => (
                <div
                  key={`${row.siteId}-${row.metric}`}
                  className="rounded border border-violet-200/70 bg-white px-2 py-1"
                >
                  <div className="text-[9.5px] text-slate-500 truncate">
                    {row.metric.replace(/_/g, ' ')}
                  </div>
                  <div className="font-mono font-bold text-slate-900 tabular-nums">
                    {formatHeadcountFigure(row)}
                  </div>
                  <div className="text-[9px] text-slate-400 truncate">
                    {row.period} · {getHeadcountSourceLabel(row.sourceUrl)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[10px] text-slate-600">
              No published institutional headcount row in extract; included as verified Oldham{' '}
              {selectedEntry.site.category.toLowerCase()} hub.
            </div>
          )}
        </div>
      )}

      {/* College & Borough Headcounts Summary */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">Oldham College (16–18)</div>
          <div className="font-mono text-sm font-bold text-violet-900 tabular-nums">
            {formatCount(PARTICIPATION_BOROUGH_SUMMARY.oldhamCollege16to18)}
          </div>
          <div className="text-[9.5px] text-slate-600 tabular-nums">
            +{formatCount(PARTICIPATION_BOROUGH_SUMMARY.oldhamCollegeApprentices)} appr. ·{' '}
            {formatCount(PARTICIPATION_BOROUGH_SUMMARY.oldhamCollegeAdult)} adult
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">Oldham Sixth Form College</div>
          <div className="font-mono text-sm font-bold text-violet-900 tabular-nums">
            {formatCount(PARTICIPATION_BOROUGH_SUMMARY.sixthFormCollegeRoll)}
          </div>
          <div className="text-[9.5px] text-slate-600 tabular-nums">
            Oct 2025 census · cap 2,300
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">School rolls (Jan 2026)</div>
          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
            {formatCount(PARTICIPATION_BOROUGH_SUMMARY.schoolRollsTotal)}
          </div>
          <div className="text-[9.5px] text-slate-600 tabular-nums">
            {PARTICIPATION_BOROUGH_SUMMARY.schoolRollSites} schools ·{' '}
            {formatCount(PARTICIPATION_BOROUGH_SUMMARY.publishedCapacityTotal)} cap
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">Post-16 context (borough)</div>
          <div className="font-mono text-sm font-bold text-indigo-900 tabular-nums">
            {neetRate.toFixed(1)}% NEET
          </div>
          <div className="text-[9.5px] text-slate-600 tabular-nums">
            {ehc16to18 !== null ? `${formatCount(ehc16to18)} EHC plans (16–18)` : '16–17 NEET rate'}
          </div>
        </div>
      </div>

      {/* Clickable provider list */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={providersOpen}
          onClick={() => setProvidersOpen((p) => !p)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-violet-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {providersOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>
              {scope === 'post_16'
                ? `Post-16, college & careers sites (${sites.length})`
                : `All education headcount sites (${sites.length})`}
            </span>
          </span>
        </button>

        {providersOpen && (
          <div className="mt-1.5 max-h-48 overflow-y-auto divide-y divide-slate-100 rounded border border-slate-100">
            {sites.map((entry) => {
              const tierMeta = PARTICIPATION_TIER_META[entry.tier];
              const isSelected = selectedSiteId === entry.site.siteId;
              return (
                <button
                  key={entry.site.siteId}
                  type="button"
                  onClick={() => onFocusSite(entry)}
                  onMouseEnter={() => onHoverSite?.(entry)}
                  onMouseLeave={() => onHoverSite?.(null)}
                  className={`flex w-full items-start justify-between gap-2 px-2 py-1.5 text-left text-[10px] transition-colors cursor-pointer ${
                    isSelected ? 'bg-violet-50/90' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: tierMeta.color }}
                      />
                      <span className="truncate">{entry.site.name}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-[9.5px] text-slate-500 truncate">
                      <MapPin className="h-2.5 w-2.5 shrink-0 text-slate-400" />
                      <span className="truncate">
                        {entry.site.ward} · {tierMeta.shortLabel}
                        {entry.secondaryBadges.length > 0
                          ? ` · ${entry.secondaryBadges.slice(0, 2).join(' · ')}`
                          : ''}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    {entry.primaryRow ? (
                      <>
                        <div className="font-bold text-slate-900">
                          {formatHeadcountFigure(entry.primaryRow)}
                        </div>
                        <div className="text-[9px] font-sans text-slate-400">
                          {entry.primaryLabel}
                        </div>
                      </>
                    ) : (
                      <div className="text-[9.5px] font-sans text-slate-400">Hub</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Explicit BI gap note matching user spreadsheet */}
      <div className="border-t border-slate-100 pt-1.5 space-y-1 text-[9.5px] leading-snug text-slate-500">
        <div>
          <strong className="text-slate-700">BI data gap:</strong>{' '}
          {PARTICIPATION_PARTIAL_EVIDENCE_META.biGapNote}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span>
            <strong className="text-slate-700">Sources:</strong>{' '}
            {PARTICIPATION_PARTIAL_EVIDENCE_META.sourceNote}
          </span>
          <a
            href={PARTICIPATION_PARTIAL_EVIDENCE_META.dfeParticipationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-violet-800 hover:underline"
          >
            <span>DfE 16–17</span>
            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};

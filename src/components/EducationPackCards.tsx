import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Info,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { WARDS } from '../lib/populationMetrics';
import { EDUCATION_PLACES } from '../data/educationPlacesData';
import {
  EXCLUSIONS_HEATMAP_GRADIENT_CSS,
  EXCLUSIONS_HEATMAP_METRIC_OPTIONS,
  EXCLUSIONS_HEATMAP_RADIUS_OPTIONS,
  type ExclusionsHeatmapMetric,
  type ExclusionsHeatmapRadius,
} from './ExclusionsOverlay';
import {
  EXCLUSIONS_PERIOD_OPTIONS,
  NEET_COLOR_BANDS,
  NEET_MISSING_STYLE,
  formatDfeCell,
  getNeetBandStyle,
  getNeetPeriodEntry,
  getSchoolExclusionsForPeriod,
  type EducationPackBundle,
  type ExclusionsPeriodId,
  type NeetPeriodId,
  type SchoolEducationPackMetrics,
} from '../lib/educationPackTypes';

export interface SchoolEducationPackCardProps {
  metrics: SchoolEducationPackMetrics | null;
  schoolUrn: string | null;
  schoolCategory: string;
  packLoaded: boolean;
  exclusionsPeriod: ExclusionsPeriodId;
  onChangeExclusionsPeriod: (next: ExclusionsPeriodId) => void;
}

/**
 * School-level DfE Suspensions & exclusions, Persistent & severe absence, and SEN card
 * rendered directly beneath PupilProfileCard in the Education places detail panel
 * (joined by exact school URN; all figures explicitly labelled "By school attended").
 */
export const SchoolEducationPackCard: React.FC<SchoolEducationPackCardProps> = ({
  metrics,
  schoolUrn,
  schoolCategory,
  packLoaded,
  exclusionsPeriod,
  onChangeExclusionsPeriod,
}) => {
  if (!packLoaded) return null;

  const hasAnyExclusions = Boolean(
    metrics &&
      (metrics.exclusions ||
        (metrics.exclusionsByPeriod && Object.keys(metrics.exclusionsByPeriod).length > 0))
  );

  if (!metrics || (!metrics.absence && !hasAnyExclusions && !metrics.sen)) {
    return (
      <div className="border-t border-slate-100 pt-2 space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-[10.5px] font-bold tracking-tight text-slate-800">
            Suspensions, exclusions, absence &amp; SEN
          </div>
          <span className="text-[9px] font-medium text-slate-500">By school attended</span>
        </div>
        <p className="text-[10px] leading-snug text-slate-500">
          {schoolUrn
            ? `No matched school-level DfE exclusions, absence or SEN extract for URN ${schoolUrn} (${schoolCategory}). Recent academy conversions may appear under their previous URN in the unmatched URN review list.`
            : `Not included in school-level DfE exclusions, attendance or SEN tables (${schoolCategory}).`}
        </p>
      </div>
    );
  }

  const { absence, sen } = metrics;
  const activeExclusions = getSchoolExclusionsForPeriod(metrics, exclusionsPeriod);
  const activePeriodMeta =
    EXCLUSIONS_PERIOD_OPTIONS.find((opt) => opt.id === exclusionsPeriod) ??
    EXCLUSIONS_PERIOD_OPTIONS[0];

  const totalSenPupils =
    sen && sen.ehcp.value !== null && sen.senSupport.value !== null
      ? sen.ehcp.value + sen.senSupport.value
      : null;
  const totalSenPct =
    sen && totalSenPupils !== null && sen.totalPupils.value && sen.totalPupils.value > 0
      ? (totalSenPupils / sen.totalPupils.value) * 100
      : null;
  const ehcpPct =
    sen && sen.ehcp.value !== null && sen.totalPupils.value && sen.totalPupils.value > 0
      ? (sen.ehcp.value / sen.totalPupils.value) * 100
      : null;
  const senSupportPct =
    sen && sen.senSupport.value !== null && sen.totalPupils.value && sen.totalPupils.value > 0
      ? (sen.senSupport.value / sen.totalPupils.value) * 100
      : null;

  return (
    <section
      aria-label={`DfE suspensions, exclusions, absence and SEN statistics for ${metrics.schoolName}`}
      className="border-t border-slate-200/80 pt-2.5 space-y-2.5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-[11px] font-bold tracking-tight text-slate-900">
          Suspensions, exclusions, absence &amp; SEN
        </h4>
        <span className="font-mono text-[9.5px] text-slate-500 tabular-nums">
          By school attended · URN {metrics.urn}
        </span>
      </div>

      {/* 1. Suspensions and exclusions (Full 2024/25 default, switchable to Autumn 2024/25 & Autumn 2025/26) */}
      {hasAnyExclusions && (
        <div className="rounded-lg border border-slate-200/90 bg-slate-50/85 p-2 space-y-1.5">
          <div className="flex items-baseline justify-between gap-1.5">
            <span className="text-[10.5px] font-semibold text-slate-900">
              Suspensions and exclusions
            </span>
            <span className="text-[9px] font-medium text-slate-500">By school attended</span>
          </div>

          <div
            role="group"
            aria-label="Select school exclusions reporting period"
            className="grid grid-cols-3 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
          >
            {EXCLUSIONS_PERIOD_OPTIONS.map((opt) => {
              const active = exclusionsPeriod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeExclusionsPeriod(opt.id)}
                  className={`rounded px-1.5 py-1 text-[9.5px] font-semibold leading-tight transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          {activeExclusions ? (
            <>
              {activeExclusions.isAlternativeProvision && (
                <div className="text-[9.5px] font-semibold text-orange-900">
                  State-funded Alternative Provision (published separately by DfE)
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded border border-slate-200 bg-white px-1.5 py-1">
                  <div className="text-[8.5px] text-slate-500 leading-tight">
                    Permanent exclusions
                  </div>
                  <div className="font-mono text-[11.5px] font-bold text-slate-950 tabular-nums mt-0.5">
                    {formatDfeCell(activeExclusions.permExclusions, { decimals: 0 })}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeExclusions.permExclusionsRate, {
                      suffix: '%',
                      decimals: 2,
                    })}{' '}
                    rate
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-1.5 py-1">
                  <div className="text-[8.5px] text-slate-500 leading-tight">
                    Suspension events
                  </div>
                  <div className="font-mono text-[11.5px] font-bold text-slate-950 tabular-nums mt-0.5">
                    {formatDfeCell(activeExclusions.suspensions, { decimals: 0 })}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeExclusions.suspensionsRate, {
                      suffix: '%',
                      decimals: 2,
                    })}{' '}
                    rate
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-1.5 py-1">
                  <div className="text-[8.5px] text-slate-500 leading-tight">
                    Enrolments 1+ susp.
                  </div>
                  <div className="font-mono text-[11.5px] font-bold text-slate-950 tabular-nums mt-0.5">
                    {formatDfeCell(activeExclusions.pupilsOnePlusSusp, { decimals: 0 })}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeExclusions.pupilsOnePlusSuspRate, {
                      suffix: '%',
                      decimals: 2,
                    })}{' '}
                    rate
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[9.5px] text-slate-600 tabular-nums">
                <span>
                  Headcount:{' '}
                  <strong className="font-mono text-slate-900">
                    {formatDfeCell(activeExclusions.headcount, { decimals: 0 })}
                  </strong>{' '}
                  · {activeExclusions.phase}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[9px] text-slate-500">
                <span>
                  {activeExclusions.timeIdentifier ?? activePeriodMeta.timeIdentifier} (
                  {activeExclusions.timePeriod ?? activePeriodMeta.timePeriod}) ·{' '}
                  {activeExclusions.period}
                </span>
                {activeExclusions.sourceUrl && (
                  <a
                    href={activeExclusions.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-teal-800 hover:underline shrink-0"
                  >
                    <span>DfE source</span>
                    <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </>
          ) : (
            <p className="text-[10px] leading-snug text-slate-500">
              Unavailable for {activePeriodMeta.label} ({activePeriodMeta.timeIdentifier},{' '}
              {activePeriodMeta.timePeriod}) under URN {metrics.urn}.
            </p>
          )}
        </div>
      )}

      {/* 2. Persistent & severe absence (2025/26 autumn & spring) */}
      {absence && (
        <div className="rounded-lg border border-slate-200/90 bg-slate-50/80 p-2 space-y-1.5">
          <div className="flex items-baseline justify-between gap-1.5">
            <span className="text-[10.5px] font-semibold text-slate-800">
              Persistent &amp; severe absence
            </span>
            <span className="text-[9.5px] text-slate-500">{absence.period}</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded border border-slate-200 bg-white px-1.5 py-1">
              <div className="text-[9px] text-slate-500">Overall</div>
              <div className="font-mono text-[11.5px] font-bold text-slate-900 tabular-nums">
                {formatDfeCell(absence.overallPct, { suffix: '%', decimals: 1 })}
              </div>
            </div>
            <div className="rounded border border-amber-200/80 bg-amber-50/60 px-1.5 py-1">
              <div className="text-[9px] text-amber-900">Persistent ≥10%</div>
              <div className="font-mono text-[11.5px] font-bold text-amber-950 tabular-nums">
                {formatDfeCell(absence.persistentPct, { suffix: '%', decimals: 1 })}
              </div>
              <div className="font-mono text-[9px] text-amber-800 tabular-nums">
                {formatDfeCell(absence.persistentCount, { decimals: 0 })} pupils
              </div>
            </div>
            <div className="rounded border border-rose-200/80 bg-rose-50/60 px-1.5 py-1">
              <div className="text-[9px] text-rose-900">Severe ≥50%</div>
              <div className="font-mono text-[11.5px] font-bold text-rose-950 tabular-nums">
                {formatDfeCell(absence.severePct, { suffix: '%', decimals: 1 })}
              </div>
              <div className="font-mono text-[9px] text-rose-800 tabular-nums">
                {formatDfeCell(absence.severeCount, { decimals: 0 })} pupils
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[9.5px] text-slate-500 tabular-nums">
            <span>Enrolments: {formatDfeCell(absence.enrolments, { decimals: 0 })}</span>
            <span>
              Auth {formatDfeCell(absence.authorisedPct, { suffix: '%', decimals: 1 })} · Unauth{' '}
              {formatDfeCell(absence.unauthorisedPct, { suffix: '%', decimals: 1 })}
            </span>
          </div>
        </div>
      )}

      {/* 3. School-level SEN (January 2026) */}
      {sen && (
        <div className="rounded-lg border border-slate-200/90 bg-slate-50/80 p-2 space-y-1.5">
          <div className="flex items-baseline justify-between gap-1.5">
            <span className="text-[10.5px] font-semibold text-slate-800">
              Special educational needs (SEN)
            </span>
            <span className="text-[9.5px] text-slate-500">{sen.period}</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded border border-indigo-200/80 bg-indigo-50/60 px-1.5 py-1">
              <div className="text-[9px] text-indigo-900">EHC plans</div>
              <div className="font-mono text-[11.5px] font-bold text-indigo-950 tabular-nums">
                {formatDfeCell(sen.ehcp, { decimals: 0 })}
              </div>
              <div className="font-mono text-[9px] text-indigo-800 tabular-nums">
                {ehcpPct !== null ? `${ehcpPct.toFixed(1)}%` : 'Unavailable'}
              </div>
            </div>
            <div className="rounded border border-slate-200 bg-white px-1.5 py-1">
              <div className="text-[9px] text-slate-500">SEN support</div>
              <div className="font-mono text-[11.5px] font-bold text-slate-900 tabular-nums">
                {formatDfeCell(sen.senSupport, { decimals: 0 })}
              </div>
              <div className="font-mono text-[9px] text-slate-500 tabular-nums">
                {senSupportPct !== null ? `${senSupportPct.toFixed(1)}%` : 'Unavailable'}
              </div>
            </div>
            <div className="rounded border border-slate-200 bg-white px-1.5 py-1">
              <div className="text-[9px] text-slate-500">All SEN</div>
              <div className="font-mono text-[11.5px] font-bold text-slate-900 tabular-nums">
                {totalSenPupils !== null ? totalSenPupils.toLocaleString('en-GB') : 'Unavailable'}
              </div>
              <div className="font-mono text-[9px] text-slate-500 tabular-nums">
                {totalSenPct !== null ? `${totalSenPct.toFixed(1)}%` : 'Unavailable'}
              </div>
            </div>
          </div>
          {sen.specialistUnit && (
            <div className="text-[9.5px] font-medium text-indigo-900">
              Specialist provision: {sen.specialistUnit}
            </div>
          )}
          {sen.topNeeds.length > 0 && (
            <div className="space-y-0.5 pt-0.5">
              <div className="text-[9.5px] font-semibold text-slate-600">
                Published primary needs (SEN support + EHC)
              </div>
              {sen.topNeeds.slice(0, 4).map((n) => (
                <div
                  key={n.need}
                  className="flex items-center justify-between gap-2 text-[9.5px] text-slate-700"
                >
                  <span className="truncate">{n.need}</span>
                  <span className="font-mono font-semibold tabular-nums shrink-0">
                    {n.total}
                    {n.ehcp > 0 ? ` (${n.ehcp} EHC)` : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export interface BoroughExclusionsSummaryCardProps {
  pack: EducationPackBundle;
  period: ExclusionsPeriodId;
  onChangePeriod: (next: ExclusionsPeriodId) => void;
  defaultOpen?: boolean;
}

/**
 * Published Oldham borough-level Suspensions & Exclusions summary card
 * with Full 2024/25 | Autumn 2024/25 | Autumn 2025/26 period switcher,
 * separate Alternative Provision heading, and expandable Unmatched School URN review drawer.
 */
export const BoroughExclusionsSummaryCard: React.FC<BoroughExclusionsSummaryCardProps> = ({
  pack,
  period,
  onChangePeriod,
  defaultOpen = true,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [unmatchedOpen, setUnmatchedOpen] = useState(false);

  const boroughExcl = pack.borough.exclusions;
  const activeSummary = boroughExcl?.byPeriod[period] ?? null;
  const allUnmatched = pack.unmatchedExclusions ?? [];
  const periodUnmatched = useMemo(
    () => allUnmatched.filter((row) => row.periodId === period),
    [allUnmatched, period]
  );

  if (!boroughExcl || !activeSummary) return null;

  const joinSummary = pack.schoolUrnJoins.exclusions_all_periods;

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/75 overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[10.5px] font-bold text-slate-900 hover:bg-slate-100/70 cursor-pointer"
      >
        <span className="truncate">Oldham borough exclusions summary (DfE)</span>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="border-t border-slate-200 bg-white px-2.5 py-2 space-y-2 text-[10px]">
          {/* Period selector */}
          <div
            role="group"
            aria-label="Select Oldham borough exclusions reporting period"
            className="grid grid-cols-3 gap-0.5 rounded-md bg-slate-100 p-0.5"
          >
            {EXCLUSIONS_PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangePeriod(opt.id)}
                  className={`rounded px-1.5 py-1 text-[9.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          {/* State-funded borough headline totals */}
          {activeSummary.total && (
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-slate-800">
                  State-funded schools ({activeSummary.label})
                </span>
                <span className="font-mono text-[9px] text-slate-500 tabular-nums">
                  {activeSummary.timeIdentifier} · {activeSummary.timePeriod}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded border border-slate-200 bg-slate-50/70 px-1.5 py-1">
                  <div className="text-[8.5px] text-slate-500 leading-tight">
                    Permanent exclusions
                  </div>
                  <div className="font-mono text-xs font-bold text-slate-950 tabular-nums mt-0.5">
                    {formatDfeCell(activeSummary.total.permExclusions, { decimals: 0 })}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeSummary.total.permExclusionsRate, {
                      suffix: '%',
                      decimals: 2,
                    })}
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-slate-50/70 px-1.5 py-1">
                  <div className="text-[8.5px] text-slate-500 leading-tight">
                    Suspension events
                  </div>
                  <div className="font-mono text-xs font-bold text-slate-950 tabular-nums mt-0.5">
                    {formatDfeCell(activeSummary.total.suspensions, { decimals: 0 })}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeSummary.total.suspensionsRate, {
                      suffix: '%',
                      decimals: 2,
                    })}
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-slate-50/70 px-1.5 py-1">
                  <div className="text-[8.5px] text-slate-500 leading-tight">
                    Pupils 1+ suspension
                  </div>
                  <div className="font-mono text-xs font-bold text-slate-950 tabular-nums mt-0.5">
                    {formatDfeCell(activeSummary.total.pupilsOnePlusSusp, { decimals: 0 })}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeSummary.total.pupilsOnePlusSuspRate, {
                      suffix: '%',
                      decimals: 2,
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-[9px] text-slate-500 tabular-nums">
                <span>
                  {formatDfeCell(activeSummary.total.numSchools, { decimals: 0 })} schools ·
                  Headcount {formatDfeCell(activeSummary.total.headcount, { decimals: 0 })}
                </span>
                <a
                  href={activeSummary.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-teal-800 hover:underline shrink-0"
                >
                  <span>DfE LA data</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>

              {/* Phase breakdown */}
              {activeSummary.byPhase.length > 0 && (
                <div className="divide-y divide-slate-100 rounded border border-slate-200/80 bg-slate-50/40 px-2 py-1">
                  {activeSummary.byPhase.map((row) => (
                    <div
                      key={row.phase}
                      className="flex items-center justify-between gap-2 py-0.5 text-[9.5px] text-slate-700"
                    >
                      <span className="truncate font-medium">
                        {row.phase.replace('State-funded ', '')}
                      </span>
                      <span className="font-mono tabular-nums shrink-0 text-[9px]">
                        Perm <strong>{formatDfeCell(row.permExclusions, { decimals: 0 })}</strong> ·
                        Susp <strong>{formatDfeCell(row.suspensions, { decimals: 0 })}</strong> · 1+{' '}
                        <strong>{formatDfeCell(row.pupilsOnePlusSusp, { decimals: 0 })}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Separate Alternative Provision heading (never merged into state-funded totals) */}
          {activeSummary.alternativeProvision && (
            <div className="rounded-md border border-orange-200/90 bg-orange-50/55 p-2 space-y-1">
              <div className="flex items-baseline justify-between gap-1.5">
                <span className="text-[10px] font-bold text-orange-950">
                  Alternative provision (separate heading)
                </span>
                <a
                  href={activeSummary.alternativeProvision.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-orange-900 hover:underline shrink-0"
                >
                  <span>DfE AP</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
              <div className="grid grid-cols-3 gap-1 text-center">
                <div className="rounded border border-orange-200/70 bg-white px-1 py-0.5">
                  <div className="text-[8.5px] text-slate-500">Perm. excl.</div>
                  <div className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                    {formatDfeCell(activeSummary.alternativeProvision.permExclusions, {
                      decimals: 0,
                    })}
                  </div>
                  <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeSummary.alternativeProvision.permExclusionsRate, {
                      suffix: '%',
                      decimals: 2,
                    })}
                  </div>
                </div>
                <div className="rounded border border-orange-200/70 bg-white px-1 py-0.5">
                  <div className="text-[8.5px] text-slate-500">Suspensions</div>
                  <div className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                    {formatDfeCell(activeSummary.alternativeProvision.suspensions, {
                      decimals: 0,
                    })}
                  </div>
                  <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeSummary.alternativeProvision.suspensionsRate, {
                      suffix: '%',
                      decimals: 1,
                    })}
                  </div>
                </div>
                <div className="rounded border border-orange-200/70 bg-white px-1 py-0.5">
                  <div className="text-[8.5px] text-slate-500">1+ susp.</div>
                  <div className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                    {formatDfeCell(activeSummary.alternativeProvision.pupilsOnePlusSusp, {
                      decimals: 0,
                    })}
                  </div>
                  <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                    {formatDfeCell(activeSummary.alternativeProvision.pupilsOnePlusSuspRate, {
                      suffix: '%',
                      decimals: 1,
                    })}
                  </div>
                </div>
              </div>
              <div className="text-[9px] leading-snug text-orange-900/90 tabular-nums">
                Headcount:{' '}
                <strong>
                  {formatDfeCell(activeSummary.alternativeProvision.headcount, { decimals: 0 })}
                </strong>{' '}
                (1 Oldham AP school) · Not included in the state-funded school totals above.
              </div>
            </div>
          )}

          {/* Unmatched school URN rows kept available for review */}
          {allUnmatched.length > 0 && (
            <div className="border-t border-slate-100 pt-1.5 space-y-1">
              <button
                type="button"
                aria-expanded={unmatchedOpen}
                onClick={() => setUnmatchedOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 text-left text-[9.5px] font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
              >
                <span className="tabular-nums">
                  Unmatched school URNs for review ({periodUnmatched.length} in{' '}
                  {activeSummary.label} · {allUnmatched.length} total)
                </span>
                {unmatchedOpen ? (
                  <ChevronDown className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
                )}
              </button>

              {joinSummary && (
                <div className="text-[9px] text-slate-500 tabular-nums">
                  Exact URN join: {joinSummary.matched_rows} of {joinSummary.total_rows} school
                  records matched ({joinSummary.unmatched_rows} flagged — academy conversions with
                  predecessor URNs).
                </div>
              )}

              {unmatchedOpen && (
                <div className="space-y-1 pt-1">
                  <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                    {periodUnmatched.map((row) => (
                      <div
                        key={`${row.urn}-${row.periodId}`}
                        className="rounded border border-amber-200/80 bg-amber-50/50 px-2 py-1 text-[9px] leading-snug"
                      >
                        <div className="flex items-baseline justify-between gap-1.5">
                          <span className="font-semibold text-slate-900 truncate">
                            {row.schoolName}
                          </span>
                          <span className="font-mono text-slate-600 shrink-0">URN {row.urn}</span>
                        </div>
                        <div className="font-mono text-slate-700 tabular-nums">
                          Perm {formatDfeCell(row.permExclusions, { decimals: 0 })} · Susp{' '}
                          {formatDfeCell(row.suspensions, { decimals: 0 })} · 1+{' '}
                          {formatDfeCell(row.pupilsOnePlusSusp, { decimals: 0 })} · HC{' '}
                          {formatDfeCell(row.headcount, { decimals: 0 })}
                        </div>
                        <div className="text-[8.5px] text-amber-900">{row.reason}</div>
                      </div>
                    ))}
                  </div>
                  <a
                    href="/data/education-pack/oldham-school-unmatched-urns.csv"
                    download="oldham-school-unmatched-urns.csv"
                    className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-teal-800 hover:underline"
                  >
                    <Download className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>Download all {allUnmatched.length} unmatched URN rows (CSV)</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface NeetAndEducationPackSectionProps {
  pack: EducationPackBundle | null;
  packLoading: boolean;
  packError: string | null;
  neetPeriod: NeetPeriodId;
  onChangeNeetPeriod: (next: NeetPeriodId) => void;
  neetFillOpacity: number;
  onChangeNeetFillOpacity: (next: number) => void;
  selectedWardCode: string;
  onSelectWardCode: (wardCode: string) => void;
  onHoverWardCode?: (wardCode: string | null) => void;
  overlayOnHeatmap: boolean;
  publicTransportAccessVisible: boolean;
  onTogglePublicTransportAccessVisible: (next: boolean) => void;
}

/**
 * Ward-level NEET ages 16–17 inspector, adjustable ward fill opacity control,
 * 20-ward ranking table, Borough DfE Education context (Absence breakdowns,
 * Alternative Provision pupils vs placements, EHC Plans by age/setting), and downloadable pack files.
 */
export const NeetAndEducationPackSection: React.FC<NeetAndEducationPackSectionProps> = ({
  pack,
  packLoading,
  packError,
  neetPeriod,
  onChangeNeetPeriod,
  neetFillOpacity,
  onChangeNeetFillOpacity,
  selectedWardCode,
  onSelectWardCode,
  onHoverWardCode,
  overlayOnHeatmap,
  publicTransportAccessVisible,
  onTogglePublicTransportAccessVisible,
}) => {
  const [wardTableOpen, setWardTableOpen] = useState(true);
  const [boroughOpen, setBoroughOpen] = useState(false);
  const [downloadsOpen, setDownloadsOpen] = useState(false);

  const rankedWards = useMemo(() => {
    if (!pack) return [];
    return WARDS.map((w) => {
      const rec = pack.neet.byWardCode[w.wardCode];
      const entry = getNeetPeriodEntry(rec, neetPeriod);
      const r26 = rec?.june2026.ratePct ?? null;
      const r24 = rec?.june2024.ratePct ?? null;
      const changePp = r26 !== null && r24 !== null ? Number((r26 - r24).toFixed(1)) : null;
      return {
        wardCode: w.wardCode,
        wardName: w.wardName,
        district: w.district,
        ratePct: entry?.ratePct ?? null,
        r26,
        r24,
        changePp,
        entry,
        rec,
      };
    }).sort((a, b) => (b.ratePct ?? -1) - (a.ratePct ?? -1));
  }, [pack, neetPeriod]);

  const selectedWardItem = useMemo(
    () => rankedWards.find((w) => w.wardCode === selectedWardCode) ?? null,
    [rankedWards, selectedWardCode]
  );

  if (packLoading && !pack) {
    return (
      <div className="px-3 py-3 text-[11px] text-slate-600">
        Loading Oldham NEET &amp; public education data pack…
      </div>
    );
  }

  if (packError || !pack) {
    return (
      <div className="px-3 py-3 text-[11px] text-rose-700">
        {packError || 'Public education data pack unavailable.'}
      </div>
    );
  }

  const activePeriodMeta =
    pack.neet.periods.find((p) => p.id === neetPeriod) ?? pack.neet.periods[0];
  const boroughRate =
    neetPeriod === 'june_2026'
      ? pack.neet.boroughBenchmark.june_2026
      : pack.neet.boroughBenchmark.june_2024;
  const maxRate = Math.max(8, ...rankedWards.map((w) => w.ratePct ?? 0));

  const schoolArrangedTotalPupils =
    pack.borough.alternativeProvision.schoolArrangedByReason.find((r) => r.reason === 'Total')
      ?.pupils ?? null;
  const laFundedTotalPlacements =
    pack.borough.alternativeProvision.laFundedBySetting.find((s) => s.setting === 'Total')
      ?.placements ?? null;

  return (
    <div className="space-y-3">
      {/* Period switcher + adjustable ward fill + overlay status */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-semibold text-slate-700">
            NEET ages 16–17 period
          </span>
          <span className="font-mono text-[10px] font-semibold text-indigo-900 tabular-nums">
            {activePeriodMeta.verifiedWards}/20 wards verified
          </span>
        </div>

        <div
          role="group"
          aria-label="Select ward NEET reporting period"
          className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
        >
          {[
            {
              id: 'june_2026' as const,
              label: 'June 2026',
              sub: `Borough ${pack.neet.boroughBenchmark.june_2026.toFixed(1)}%`,
            },
            {
              id: 'june_2024' as const,
              label: 'June 2024',
              sub: `Borough ${pack.neet.boroughBenchmark.june_2024.toFixed(1)}%`,
            },
          ].map((opt) => {
            const active = neetPeriod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeNeetPeriod(opt.id)}
                className={`rounded-md px-2 py-1.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-700 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white/80'
                }`}
              >
                <div className="text-[11px] font-semibold leading-tight">{opt.label}</div>
                <div
                  className={`font-mono text-[9.5px] tabular-nums ${
                    active ? 'text-indigo-100' : 'text-slate-500'
                  }`}
                >
                  {opt.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* Adjustable ward fill opacity slider (useful standalone & overlaid on transport heat map) */}
        <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 space-y-1">
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <label htmlFor="neet-ward-fill-slider" className="font-semibold text-slate-700">
              Ward fill opacity
            </label>
            <span className="font-mono text-[10px] font-semibold text-indigo-900 tabular-nums">
              {neetFillOpacity === 0 ? 'Outlines only' : `${Math.round(neetFillOpacity * 100)}%`}
            </span>
          </div>
          <input
            id="neet-ward-fill-slider"
            type="range"
            min={0}
            max={0.8}
            step={0.05}
            value={neetFillOpacity}
            onChange={(e) => onChangeNeetFillOpacity(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-indigo-700"
          />
        </div>

        {/* Heat-map overlay synergy helper */}
        <div className="flex items-center justify-between gap-2 rounded-lg border border-indigo-200/80 bg-indigo-50/60 px-2.5 py-1.5">
          <div className="min-w-0 text-[10px] leading-snug text-indigo-950">
            {overlayOnHeatmap ? (
              <span>
                <strong>Overlay mode active:</strong> clear ward outlines, adjustable fill &amp;
                NEET % badges sit over the travel-time heat map. Click any travel cell or ward
                badge.
              </span>
            ) : (
              <span>
                Compare ward NEET rates against scheduled travel times to test candidate hub sites.
              </span>
            )}
          </div>
          {!publicTransportAccessVisible && (
            <button
              type="button"
              onClick={() => onTogglePublicTransportAccessVisible(true)}
              className="shrink-0 rounded-md bg-indigo-700 px-2 py-1 text-[10px] font-semibold text-white hover:bg-indigo-800 whitespace-nowrap cursor-pointer"
            >
              + Travel heat map
            </button>
          )}
        </div>
      </div>

      {/* Fixed Legend (identical colour bands across June 2024 & June 2026) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] text-slate-600">
          <span className="font-semibold text-slate-700">
            NEET ages 16–17 (%) · {activePeriodMeta.label}
          </span>
          <span className="font-mono tabular-nums">Oldham: {boroughRate.toFixed(1)}%</span>
        </div>
        <div className="grid grid-cols-5 gap-1">
          {NEET_COLOR_BANDS.map((band) => (
            <div key={band.id} className="space-y-0.5">
              <div
                className="h-2.5 rounded-sm border"
                style={{ backgroundColor: band.fill, borderColor: band.stroke }}
              />
              <div className="text-center font-mono text-[8.5px] text-slate-600 leading-tight">
                {band.label.replace('Under ', '<')}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
          <span
            className="inline-block h-2.5 w-3 rounded-xs border"
            style={{
              backgroundColor: NEET_MISSING_STYLE.fill,
              borderColor: NEET_MISSING_STYLE.stroke,
            }}
          />
          <span>Same colour scale across June 2024 &amp; June 2026 · Grey = unverified</span>
        </div>
      </div>

      {/* Selected Ward NEET Detail */}
      {selectedWardItem && (
        <div className="rounded-lg border border-indigo-200 bg-white p-2.5 space-y-1.5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11.5px] font-bold text-slate-900">
                {selectedWardItem.wardName}
              </div>
              <div className="text-[10px] text-slate-500">
                {selectedWardItem.district} district · {selectedWardItem.wardCode}
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-base font-bold text-indigo-900 tabular-nums leading-none">
                {selectedWardItem.ratePct !== null
                  ? `${selectedWardItem.ratePct.toFixed(1)}%`
                  : 'Unverified'}
              </div>
              <div className="text-[9.5px] text-slate-500 mt-0.5">
                {activePeriodMeta.label} NEET
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-1.5 text-center">
            <div className="rounded bg-slate-50 px-1.5 py-1">
              <div className="text-[9px] text-slate-500">June 2026</div>
              <div className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                {selectedWardItem.r26 !== null ? `${selectedWardItem.r26.toFixed(1)}%` : '—'}
              </div>
            </div>
            <div className="rounded bg-slate-50 px-1.5 py-1">
              <div className="text-[9px] text-slate-500">June 2024</div>
              <div className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                {selectedWardItem.r24 !== null ? `${selectedWardItem.r24.toFixed(1)}%` : '—'}
              </div>
            </div>
            <div className="rounded bg-slate-50 px-1.5 py-1">
              <div className="text-[9px] text-slate-500">2024→2026</div>
              <div
                className={`font-mono text-[11px] font-bold tabular-nums ${
                  selectedWardItem.changePp === null
                    ? 'text-slate-500'
                    : selectedWardItem.changePp > 0
                      ? 'text-rose-700'
                      : selectedWardItem.changePp < 0
                        ? 'text-emerald-700'
                        : 'text-slate-700'
                }`}
              >
                {selectedWardItem.changePp !== null
                  ? `${selectedWardItem.changePp > 0 ? '+' : ''}${selectedWardItem.changePp.toFixed(1)} pp`
                  : '—'}
              </div>
            </div>
          </div>

          {selectedWardItem.entry && (
            <div className="space-y-1 pt-0.5">
              <div className="flex items-center justify-between gap-2 text-[9.5px] text-slate-600">
                <span className="truncate">
                  {selectedWardItem.entry.sourceOrganisation ?? 'Positive Steps'} ·{' '}
                  {selectedWardItem.entry.sourcePage}
                </span>
                <a
                  href={selectedWardItem.entry.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-indigo-800 hover:underline shrink-0"
                >
                  <span>Source PDF</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
              {selectedWardItem.entry.note && (
                <div className="flex items-start gap-1.5 rounded bg-amber-50 px-2 py-1 text-[9px] leading-snug text-amber-950">
                  <Info className="mt-0.5 h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>{selectedWardItem.entry.note}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 20-ward clickable ranking table */}
      <div className="border-t border-slate-200/80 pt-2">
        <button
          type="button"
          onClick={() => setWardTableOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 cursor-pointer"
        >
          <span>All 20 wards · {activePeriodMeta.label} NEET (highest first)</span>
          {wardTableOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
          )}
        </button>

        {wardTableOpen && (
          <div className="mt-1.5 max-h-[210px] space-y-0.5 overflow-y-auto pr-1">
            {rankedWards.map((w) => {
              const isSelected = w.wardCode === selectedWardCode;
              const band = getNeetBandStyle(w.ratePct);
              const pctWidth = w.ratePct !== null ? Math.max(4, (w.ratePct / maxRate) * 100) : 0;
              return (
                <button
                  key={w.wardCode}
                  type="button"
                  onClick={() => onSelectWardCode(isSelected ? '' : w.wardCode)}
                  onMouseEnter={() => onHoverWardCode?.(w.wardCode)}
                  onMouseLeave={() => onHoverWardCode?.(null)}
                  className={`grid w-full grid-cols-[1fr_54px_42px] items-center gap-1.5 rounded px-1.5 py-1 text-left text-[10.5px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50 font-semibold text-indigo-950 ring-1 ring-indigo-300'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{w.wardName}</span>
                  <div className="h-2 overflow-hidden rounded-xs bg-slate-100">
                    <div
                      className="h-full rounded-xs"
                      style={{ width: `${pctWidth}%`, backgroundColor: band.stroke }}
                    />
                  </div>
                  <span className="font-mono text-right font-semibold tabular-nums">
                    {w.ratePct !== null ? `${w.ratePct.toFixed(1)}%` : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Borough DfE Education Context (Absence, Alternative Provision, EHC plans — Exclusions has its own layer!) */}
      <div className="border-t border-slate-200/80 pt-2">
        <button
          type="button"
          onClick={() => setBoroughOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 cursor-pointer"
        >
          <span>Oldham borough DfE views (Absence, AP &amp; EHC)</span>
          {boroughOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
          )}
        </button>

        {boroughOpen && (
          <div className="mt-2 space-y-2.5 text-[10px]">
            {/* Absence by phase & pupil characteristic */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2 space-y-1.5">
              <div className="flex items-baseline justify-between gap-1">
                <span className="font-semibold text-slate-800">
                  Borough absence ({pack.borough.absence.period})
                </span>
                <a
                  href={pack.borough.absence.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-indigo-800 hover:underline shrink-0"
                >
                  <span>DfE</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
              {pack.borough.absence.byPhase.map((p) => (
                <div
                  key={p.phase}
                  className="flex items-center justify-between gap-2 border-t border-slate-200/60 pt-1 text-slate-700"
                >
                  <span className="truncate">{p.phase}</span>
                  <span className="font-mono tabular-nums shrink-0">
                    PA <strong>{p.persistentPct !== null ? `${p.persistentPct.toFixed(1)}%` : 'Unavailable'}</strong>{' '}
                    · Sev{' '}
                    <strong>{p.severePct !== null ? `${p.severePct.toFixed(1)}%` : 'Unavailable'}</strong>
                  </span>
                </div>
              ))}

              {pack.borough.absence.byCharacteristic.length > 0 && (
                <div className="border-t border-slate-200 pt-1.5 space-y-0.5">
                  <div className="text-[9px] font-semibold text-slate-600">
                    Pupil characteristic breakdowns (persistent ≥10% / severe ≥50%)
                  </div>
                  {pack.borough.absence.byCharacteristic.slice(0, 6).map((c) => (
                    <div
                      key={`${c.characteristic}-${c.breakdown}`}
                      className="flex items-center justify-between gap-2 text-[9.5px] text-slate-700"
                    >
                      <span className="truncate">{c.breakdown}</span>
                      <span className="font-mono tabular-nums shrink-0">
                        {c.flag ? (
                          `Flag (${c.flag})`
                        ) : (
                          <>
                            PA {c.persistentPct !== null ? `${c.persistentPct.toFixed(1)}%` : 'Unavailable'} ·
                            Sev {c.severePct !== null ? `${c.severePct.toFixed(1)}%` : 'Unavailable'}
                          </>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Alternative Provision (distinct pupil counts vs placement counts) */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2 space-y-1.5">
              <div className="flex items-baseline justify-between gap-1">
                <span className="font-semibold text-slate-800">
                  Alternative provision ({pack.borough.alternativeProvision.period}, LA level)
                </span>
                <a
                  href={pack.borough.alternativeProvision.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-indigo-800 hover:underline shrink-0"
                >
                  <span>DfE</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded border border-slate-200 bg-white px-1.5 py-1">
                  <div className="text-[8.5px] text-slate-500 leading-tight">
                    School-arranged
                  </div>
                  <div className="font-mono text-[11.5px] font-bold text-slate-900 tabular-nums mt-0.5">
                    {schoolArrangedTotalPupils !== null
                      ? schoolArrangedTotalPupils.toLocaleString('en-GB')
                      : 'Unavailable'}
                  </div>
                  <div className="text-[8.5px] text-slate-500">pupils</div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-1.5 py-1">
                  <div className="text-[8.5px] text-slate-500 leading-tight">
                    LA-funded (pupils)
                  </div>
                  <div className="font-mono text-[11.5px] font-bold text-slate-900 tabular-nums mt-0.5">
                    {pack.borough.alternativeProvision.laFundedTotalPupils !== null
                      ? pack.borough.alternativeProvision.laFundedTotalPupils.toLocaleString(
                          'en-GB'
                        )
                      : 'Unavailable'}
                  </div>
                  <div className="text-[8.5px] text-slate-500">distinct pupils</div>
                </div>
                <div className="rounded border border-orange-200/80 bg-orange-50/50 px-1.5 py-1">
                  <div className="text-[8.5px] text-orange-900 leading-tight">
                    LA-funded (placements)
                  </div>
                  <div className="font-mono text-[11.5px] font-bold text-orange-950 tabular-nums mt-0.5">
                    {laFundedTotalPlacements !== null
                      ? laFundedTotalPlacements.toLocaleString('en-GB')
                      : 'Unavailable'}
                  </div>
                  <div className="text-[8.5px] text-orange-800">placements</div>
                </div>
              </div>
              <p className="text-[9px] leading-snug text-slate-500">
                Pupil counts and placement counts are distinct measures (a pupil can hold more than
                one placement).
              </p>
            </div>

            {/* Borough EHC Plans Jan 2026 */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2 space-y-1.5">
              <div className="flex items-baseline justify-between gap-1">
                <span className="font-semibold text-slate-800">
                  Active EHC plans ({pack.borough.ehcPlans.period})
                </span>
                <span className="font-mono font-bold text-indigo-900 tabular-nums">
                  {pack.borough.ehcPlans.totalPlans !== null
                    ? `${pack.borough.ehcPlans.totalPlans.toLocaleString('en-GB')} total`
                    : 'Unavailable'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-center">
                <div className="rounded border border-slate-200 bg-white px-1 py-1">
                  <div className="text-[8.5px] text-slate-500">Ages 10–15</div>
                  <div className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                    {pack.borough.ehcPlans.ages10to15.toLocaleString('en-GB')}
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-1 py-1">
                  <div className="text-[8.5px] text-slate-500">Ages 16–18</div>
                  <div className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                    {pack.borough.ehcPlans.ages16to18.toLocaleString('en-GB')}
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-1 py-1">
                  <div className="text-[8.5px] text-slate-500">Ages 19–25</div>
                  <div className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                    {pack.borough.ehcPlans.ages19to25.toLocaleString('en-GB')}
                  </div>
                </div>
              </div>
              <div className="space-y-0.5 pt-0.5">
                <div className="text-[9px] font-semibold text-slate-600">Top named settings</div>
                {pack.borough.ehcPlans.topSettings.slice(0, 5).map((s) => (
                  <div
                    key={s.setting}
                    className="flex items-center justify-between gap-2 text-[9.5px] text-slate-700"
                  >
                    <span className="truncate">{s.setting}</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {s.count !== null ? s.count.toLocaleString('en-GB') : s.raw} (
                      {s.pct !== null ? `${s.pct.toFixed(1)}%` : '—'})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Downloadable Data Pack Files & BI Gaps */}
      <div className="border-t border-slate-200/80 pt-2">
        <button
          type="button"
          onClick={() => setDownloadsOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 cursor-pointer"
        >
          <span>Import-ready data pack files ({pack.packFiles.length} + manifest)</span>
          {downloadsOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
          )}
        </button>

        {downloadsOpen && (
          <div className="mt-1.5 space-y-1">
            {pack.packFiles.map((f) => (
              <a
                key={f.file}
                href={`/data/education-pack/${f.file}`}
                download={f.file}
                className="flex items-center justify-between gap-2 rounded border border-slate-200/80 bg-slate-50/70 px-2 py-1 text-[9.5px] text-slate-700 hover:bg-indigo-50 hover:text-indigo-950"
              >
                <span className="min-w-0 truncate font-mono">{f.file}</span>
                <span className="inline-flex items-center gap-1 shrink-0 font-semibold text-indigo-800">
                  <Download className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>{f.rows ? `${f.rows} rows` : `${f.features} wards`}</span>
                </span>
              </a>
            ))}
            <div className="flex items-center gap-2 pt-0.5 text-[9.5px]">
              <a
                href="/data/education-pack/source-manifest.json"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-indigo-800 hover:underline"
              >
                <Download className="h-2.5 w-2.5" aria-hidden="true" />
                <span>source-manifest.json</span>
              </a>
              <span className="text-slate-300">·</span>
              <a
                href="/data/education-pack/IMPORT_INSTRUCTIONS.md"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-indigo-800 hover:underline"
              >
                <Download className="h-2.5 w-2.5" aria-hidden="true" />
                <span>IMPORT_INSTRUCTIONS.md</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export interface SuspensionsAndExclusionsTabProps {
  pack: EducationPackBundle | null;
  packLoading: boolean;
  packError: string | null;
  exclusionsPeriod: ExclusionsPeriodId;
  onChangeExclusionsPeriod: (next: ExclusionsPeriodId) => void;
  heatmapMetric: ExclusionsHeatmapMetric;
  onChangeHeatmapMetric: (next: ExclusionsHeatmapMetric) => void;
  heatmapRadius: ExclusionsHeatmapRadius;
  onChangeHeatmapRadius: (next: ExclusionsHeatmapRadius) => void;
  showSchoolDots: boolean;
  onToggleShowSchoolDots: (next: boolean) => void;
  selectedUrn: string;
  onSelectUrn: (urn: string) => void;
  onFocusSchoolByUrn: (urn: string) => void;
}

type SchoolExclusionsSortKey = 'suspensions' | 'susp_rate' | 'perm_excl' | 'one_plus_susp';

/**
 * Dedicated Suspensions & exclusions heat map layer section combining:
 * 1. Heat map controls & thermal legend (measure, spread radius, clickable school dots toggle).
 * 2. Selected school detail card ("By school attended", with period switcher, absence & SEN).
 * 3. Published Oldham borough summary (Full 2024/25, Autumn 2024/25, Autumn 2025/26),
 *    separate Alternative Provision heading, and expandable Unmatched School URN review.
 * 4. Searchable, phase-filterable list of all matched Oldham schools that pans to the school hotspot.
 */
export const SuspensionsAndExclusionsTab: React.FC<SuspensionsAndExclusionsTabProps> = ({
  pack,
  packLoading,
  packError,
  exclusionsPeriod,
  onChangeExclusionsPeriod,
  heatmapMetric,
  onChangeHeatmapMetric,
  heatmapRadius,
  onChangeHeatmapRadius,
  showSchoolDots,
  onToggleShowSchoolDots,
  selectedUrn,
  onSelectUrn,
  onFocusSchoolByUrn,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SchoolExclusionsSortKey>('suspensions');

  const siteByUrn = useMemo(() => {
    const map = new Map<string, (typeof EDUCATION_PLACES)[number]>();
    for (const p of EDUCATION_PLACES) {
      if (p.urn) map.set(p.urn.trim(), p);
    }
    return map;
  }, []);

  const activePeriodMeta =
    EXCLUSIONS_PERIOD_OPTIONS.find((opt) => opt.id === exclusionsPeriod) ??
    EXCLUSIONS_PERIOD_OPTIONS[0];

  const schoolRows = useMemo(() => {
    if (!pack) return [];
    const list: Array<{
      urn: string;
      schoolName: string;
      ward: string;
      phase: string;
      isAp: boolean;
      metrics: NonNullable<ReturnType<typeof getSchoolExclusionsForPeriod>>;
    }> = [];

    for (const [urn, entry] of Object.entries(pack.schoolsByUrn) as Array<
      [string, SchoolEducationPackMetrics]
    >) {
      const m = getSchoolExclusionsForPeriod(entry, exclusionsPeriod);
      if (!m) continue;
      const site = siteByUrn.get(urn);
      list.push({
        urn,
        schoolName: site?.name ?? entry.schoolName,
        ward: site?.ward ?? 'Oldham',
        phase: m.phase,
        isAp: Boolean(m.isAlternativeProvision),
        metrics: m,
      });
    }

    const q = searchQuery.trim().toLowerCase();
    return list
      .filter((row) => {
        if (phaseFilter !== 'all' && row.phase !== phaseFilter) return false;
        if (!q) return true;
        return (
          row.schoolName.toLowerCase().includes(q) ||
          row.urn.includes(q) ||
          row.ward.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const val = (r: typeof a) => {
          if (sortBy === 'perm_excl') return r.metrics.permExclusions.value ?? -1;
          if (sortBy === 'susp_rate') return r.metrics.suspensionsRate.value ?? -1;
          if (sortBy === 'one_plus_susp') return r.metrics.pupilsOnePlusSusp.value ?? -1;
          return r.metrics.suspensions.value ?? -1;
        };
        const diff = val(b) - val(a);
        if (diff !== 0) return diff;
        return a.schoolName.localeCompare(b.schoolName);
      });
  }, [pack, exclusionsPeriod, searchQuery, phaseFilter, sortBy, siteByUrn]);

  const availablePhases = useMemo(() => {
    if (!pack) return [];
    const set = new Set<string>();
    for (const entry of Object.values(pack.schoolsByUrn) as SchoolEducationPackMetrics[]) {
      const m = getSchoolExclusionsForPeriod(entry, exclusionsPeriod);
      if (m?.phase) set.add(m.phase);
    }
    return [...set].sort();
  }, [pack, exclusionsPeriod]);

  if (packLoading && !pack) {
    return (
      <div className="px-2 py-4 text-xs text-slate-600">
        Loading Oldham suspensions and exclusions data…
      </div>
    );
  }

  if (packError || !pack || !pack.borough.exclusions) {
    return (
      <div className="px-2 py-4 text-xs text-rose-700">
        {packError || 'Suspensions and exclusions data unavailable.'}
      </div>
    );
  }

  const selectedSite = selectedUrn ? siteByUrn.get(selectedUrn) ?? null : null;
  const selectedMetrics =
    selectedUrn && pack ? pack.schoolsByUrn[selectedUrn] ?? null : null;

  const activeMetricOption =
    EXCLUSIONS_HEATMAP_METRIC_OPTIONS.find((opt) => opt.id === heatmapMetric) ??
    EXCLUSIONS_HEATMAP_METRIC_OPTIONS[0];
  const activeRadiusOption =
    EXCLUSIONS_HEATMAP_RADIUS_OPTIONS.find((opt) => opt.meters === heatmapRadius) ??
    EXCLUSIONS_HEATMAP_RADIUS_OPTIONS[1];

  return (
    <div className="space-y-3">
      {/* 1. Heat map measure, spread radius, school dots toggle & thermal legend */}
      <div className="rounded-lg border border-slate-200 bg-white p-2 space-y-2">
        <div className="flex items-center justify-between gap-2 text-[10px]">
          <span className="font-semibold text-slate-800">
            Heat map · {activeMetricOption.title}
          </span>
          <span className="text-[9px] text-slate-500">By school attended</span>
        </div>

        <div
          role="group"
          aria-label="Heat map weighting measure"
          className="grid grid-cols-2 gap-1"
        >
          {EXCLUSIONS_HEATMAP_METRIC_OPTIONS.map((opt) => {
            const active = heatmapMetric === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onChangeHeatmapMetric(opt.id);
                  if (opt.id === 'suspensions') setSortBy('suspensions');
                  else if (opt.id === 'suspensions_rate') setSortBy('susp_rate');
                  else if (opt.id === 'pupils_one_plus_susp') setSortBy('one_plus_susp');
                  else setSortBy('perm_excl');
                }}
                className={`rounded-md border px-2 py-1 text-left text-[10px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-rose-700 bg-rose-700 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <span className="text-[9.5px] font-semibold text-slate-600">Spread:</span>
            <div role="group" aria-label="Heat map spread radius" className="inline-flex gap-0.5">
              {EXCLUSIONS_HEATMAP_RADIUS_OPTIONS.map((opt) => {
                const active = heatmapRadius === opt.meters;
                return (
                  <button
                    key={opt.meters}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeHeatmapRadius(opt.meters)}
                    className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="inline-flex items-center gap-1.5 text-[9.5px] font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showSchoolDots}
              onChange={(e) => onToggleShowSchoolDots(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 accent-rose-700 cursor-pointer"
            />
            <span>School dots</span>
          </label>
        </div>

        {/* Thermal intensity legend bar */}
        <div className="space-y-1 pt-0.5">
          <div
            className="h-2.5 w-full rounded-sm border border-black/10"
            style={{ background: EXCLUSIONS_HEATMAP_GRADIENT_CSS }}
            aria-label={`Thermal heat map scale from lower to higher ${activeMetricOption.title.toLowerCase()}`}
          />
          <div className="flex items-center justify-between text-[9px] text-slate-500">
            <span>Lower concentration</span>
            <span className="font-mono text-[8.5px] text-slate-500">
              {activePeriodMeta.shortLabel} · {activeRadiusOption.shortLabel}
            </span>
            <span className="font-semibold text-rose-900">Higher hotspot</span>
          </div>
        </div>

        {showSchoolDots && (
          <div className="flex items-center gap-1.5 border-t border-slate-100 pt-1 text-[9px] text-slate-600">
            <span className="inline-flex h-3 w-3 items-center justify-center rounded-full bg-slate-950 font-mono text-[7.5px] font-bold text-white">
              1
            </span>
            <span>Click any school dot for exact figures · Dark badge = permanent exclusions</span>
          </div>
        )}
      </div>

      {/* 2. Selected school pin card */}
      {selectedUrn && selectedMetrics && (
        <div className="rounded-lg border border-rose-300 bg-white p-2.5 space-y-1.5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-bold text-slate-950">
                {selectedSite?.name ?? selectedMetrics.schoolName}
              </div>
              <div className="text-[10px] text-slate-500">
                {selectedSite ? `${selectedSite.ward} · ${selectedSite.district} District · ` : ''}
                URN {selectedUrn}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectUrn('')}
              aria-label="Close selected school exclusions details"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <SchoolEducationPackCard
            metrics={selectedMetrics}
            schoolUrn={selectedUrn}
            schoolCategory={selectedSite?.category ?? 'School'}
            packLoaded={true}
            exclusionsPeriod={exclusionsPeriod}
            onChangeExclusionsPeriod={onChangeExclusionsPeriod}
          />
        </div>
      )}

      {/* 3. Published Oldham borough summary + Separate AP + Unmatched URNs */}
      <BoroughExclusionsSummaryCard
        pack={pack}
        period={exclusionsPeriod}
        onChangePeriod={onChangeExclusionsPeriod}
        defaultOpen={!selectedUrn}
      />

      {/* 4. Matched school-level list ("By school attended") */}
      <section aria-label="Matched Oldham schools suspensions and exclusions" className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h3 className="text-[11px] font-bold tracking-tight text-slate-900">
              Schools ({schoolRows.length}) · {activePeriodMeta.label}
            </h3>
            <p className="text-[9.5px] text-slate-500">
              By school attended · click any school to focus on map
            </p>
          </div>
        </div>

        {/* Search + Phase & Sort filters */}
        <div className="space-y-1.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search school name, URN or ward…"
              aria-label="Search schools in suspensions and exclusions"
              className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white pl-7 pr-7 py-1 text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear school exclusions search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <select
              aria-label="Filter schools by phase"
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value)}
              className="min-h-[28px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[10.5px] font-medium text-slate-800 focus:border-teal-700 focus:outline-none"
            >
              <option value="all">All phases</option>
              {availablePhases.map((ph) => (
                <option key={ph} value={ph}>
                  {ph.replace('State-funded ', '')}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort schools by exclusions metric"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SchoolExclusionsSortKey)}
              className="min-h-[28px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[10.5px] font-medium text-slate-800 focus:border-teal-700 focus:outline-none"
            >
              <option value="suspensions">Sort: Suspensions</option>
              <option value="susp_rate">Sort: Susp. rate %</option>
              <option value="perm_excl">Sort: Perm. excl.</option>
              <option value="one_plus_susp">Sort: 1+ suspension</option>
            </select>
          </div>
        </div>

        {/* School rows */}
        <div className="space-y-1.5">
          {schoolRows.length === 0 ? (
            <p className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-3 text-center text-[10.5px] text-slate-500">
              No matched schools for this filter in {activePeriodMeta.label}.
            </p>
          ) : (
            schoolRows.map((row) => (
              <button
                key={`${row.urn}-${exclusionsPeriod}`}
                type="button"
                onClick={() => onFocusSchoolByUrn(row.urn)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2 text-left transition-colors hover:border-teal-600/60 hover:bg-teal-50/35 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-[11px] font-bold text-slate-900">
                      {row.schoolName}
                    </div>
                    <div className="text-[9.5px] text-slate-500 truncate">
                      {row.ward} · {row.phase.replace('State-funded ', '')} ·{' '}
                      <span className="font-mono">URN {row.urn}</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-0.5 shrink-0 text-[9.5px] font-semibold text-teal-800">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    <span>Pin</span>
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1 pt-0.5 text-center">
                  <div className="rounded bg-slate-50 px-1 py-0.5">
                    <div className="text-[8.5px] text-slate-500">Perm. excl.</div>
                    <div className="font-mono text-[10.5px] font-bold text-slate-900 tabular-nums">
                      {formatDfeCell(row.metrics.permExclusions, { decimals: 0 })}
                    </div>
                    <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                      {formatDfeCell(row.metrics.permExclusionsRate, { suffix: '%', decimals: 2 })}
                    </div>
                  </div>
                  <div className="rounded bg-slate-50 px-1 py-0.5">
                    <div className="text-[8.5px] text-slate-500">Suspensions</div>
                    <div className="font-mono text-[10.5px] font-bold text-slate-900 tabular-nums">
                      {formatDfeCell(row.metrics.suspensions, { decimals: 0 })}
                    </div>
                    <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                      {formatDfeCell(row.metrics.suspensionsRate, { suffix: '%', decimals: 2 })}
                    </div>
                  </div>
                  <div className="rounded bg-slate-50 px-1 py-0.5">
                    <div className="text-[8.5px] text-slate-500">1+ susp.</div>
                    <div className="font-mono text-[10.5px] font-bold text-slate-900 tabular-nums">
                      {formatDfeCell(row.metrics.pupilsOnePlusSusp, { decimals: 0 })}
                    </div>
                    <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                      {formatDfeCell(row.metrics.pupilsOnePlusSuspRate, {
                        suffix: '%',
                        decimals: 2,
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[9px] text-slate-500 tabular-nums">
                  <span>
                    Headcount: {formatDfeCell(row.metrics.headcount, { decimals: 0 })}
                  </span>
                  <span>
                    {row.metrics.timeIdentifier ?? activePeriodMeta.timeIdentifier} ·{' '}
                    {row.metrics.timePeriod ?? activePeriodMeta.timePeriod}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

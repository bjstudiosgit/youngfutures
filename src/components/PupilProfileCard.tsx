import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Info } from 'lucide-react';
import {
  BROAD_ETHNICITY_GROUPS,
  DFE_SPC_RELEASE_URL,
  formatCensusCell,
  type BroadEthnicityGroupId,
  type CensusCell,
  type SchoolPupilProfile,
} from '../lib/pupilProfileTypes';

export interface PupilProfileCardProps {
  profile: SchoolPupilProfile | null;
  datasetLoaded: boolean;
  schoolUrn: string | null;
  schoolCategory: string;
  existingRollValue?: number | null;
}

const StatusBadge: React.FC<{ cell: CensusCell }> = ({ cell }) => {
  if (cell.status === 'suppressed') {
    return (
      <span className="font-mono text-[10px] font-semibold text-amber-800">
        Suppressed ({cell.raw})
      </span>
    );
  }
  if (cell.status === 'unknown') {
    return (
      <span className="font-mono text-[10px] font-semibold text-slate-600">
        Unknown ({cell.raw})
      </span>
    );
  }
  if (cell.status === 'unavailable') {
    return (
      <span className="text-[10px] font-medium text-slate-500">
        Unavailable{cell.reason ? ` (${cell.reason})` : ''}
      </span>
    );
  }
  return null;
};

export const PupilProfileCard: React.FC<PupilProfileCardProps> = ({
  profile,
  datasetLoaded,
  schoolUrn,
  schoolCategory,
  existingRollValue,
}) => {
  const [breakdownMode, setBreakdownMode] = useState<'year_group' | 'age'>(() =>
    profile && !profile.yearGroups.available && profile.ages.available ? 'age' : 'year_group'
  );
  const [ethnicityExpanded, setEthnicityExpanded] = useState(false);

  // If switching between a school with year groups and an independent school without them, keep tab helpful
  const effectiveBreakdownMode =
    breakdownMode === 'year_group' && profile && !profile.yearGroups.available && profile.ages.available
      ? 'year_group'
      : breakdownMode;

  const broadEthnicitySummary = useMemo(() => {
    if (!profile) return null;
    const cats = profile.ethnicity.categories;
    const anyNumeric = cats.some((c) => c.count.status === 'value');
    if (!anyNumeric) {
      const firstCell = cats[0]?.count ?? { status: 'unavailable' as const, raw: 'z' };
      return { available: false as const, statusCell: firstCell };
    }

    const byBroad: Record<BroadEthnicityGroupId, { count: number; pct: number }> = {
      white: { count: 0, pct: 0 },
      asian: { count: 0, pct: 0 },
      black: { count: 0, pct: 0 },
      mixed: { count: 0, pct: 0 },
      other: { count: 0, pct: 0 },
      unclassified: { count: 0, pct: 0 },
    };

    for (const c of cats) {
      const g = c.broadGroup ?? 'other';
      if (c.count.status === 'value') byBroad[g].count += c.count.value;
      if (c.pct.status === 'value') byBroad[g].pct += c.pct.value;
    }

    const totalRoll = profile.headcount.status === 'value' ? profile.headcount.value : 0;
    const segments = BROAD_ETHNICITY_GROUPS.map((meta) => {
      const agg = byBroad[meta.id];
      const pct = totalRoll > 0 ? (agg.count / totalRoll) * 100 : agg.pct;
      return {
        ...meta,
        count: agg.count,
        pct,
      };
    }).filter((seg) => seg.count > 0);

    const topPublishedCategories = [...cats]
      .filter((c) => c.count.status === 'value' && c.count.value > 0)
      .sort((a, b) => {
        const av = a.count.status === 'value' ? a.count.value : -1;
        const bv = b.count.status === 'value' ? b.count.value : -1;
        return bv - av;
      });

    return {
      available: true as const,
      segments,
      topPublishedCategories,
    };
  }, [profile]);

  if (!datasetLoaded) {
    return (
      <div className="border-t border-slate-100 pt-2 space-y-1">
        <div className="text-[10.5px] font-bold tracking-tight text-slate-800">Pupil Profile</div>
        <p className="text-[10px] leading-snug text-amber-900">
          Awaiting school census import. Upload the DfE January 2026 school census CSV above to view
          pupil profiles.
        </p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="border-t border-slate-100 pt-2 space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[10.5px] font-bold tracking-tight text-slate-800">
            Pupil Profile
          </span>
          <span className="text-[9.5px] text-slate-500">January 2026 census</span>
        </div>
        <p className="text-[10px] leading-snug text-slate-500">
          {schoolUrn
            ? `No published January 2026 school census profile for URN ${schoolUrn} (${schoolCategory}).`
            : `Not included in the DfE January 2026 school census (${schoolCategory}).`}
        </p>
      </div>
    );
  }

  const totalRoll = profile.headcount.status === 'value' ? profile.headcount.value : null;
  const rollReconciled =
    totalRoll !== null && existingRollValue !== undefined && existingRollValue !== null
      ? totalRoll === existingRollValue
      : null;

  const femaleCount = profile.sex.female.status === 'value' ? profile.sex.female.value : null;
  const maleCount = profile.sex.male.status === 'value' ? profile.sex.male.value : null;
  const femalePct =
    femaleCount !== null && totalRoll && totalRoll > 0 ? (femaleCount / totalRoll) * 100 : null;
  const malePct =
    maleCount !== null && totalRoll && totalRoll > 0 ? (maleCount / totalRoll) * 100 : null;

  const activeBreakdown =
    effectiveBreakdownMode === 'year_group' ? profile.yearGroups : profile.ages;
  const maxBreakdownCount = activeBreakdown.items.reduce(
    (max, item) => (item.count.status === 'value' && item.count.value > max ? item.count.value : max),
    1
  );

  const langAvailable =
    profile.firstLanguage.english.count.status === 'value' ||
    profile.firstLanguage.otherThanEnglish.count.status === 'value' ||
    profile.firstLanguage.unclassified.count.status === 'value';

  return (
    <section
      aria-label={`Pupil Profile for ${profile.schoolName}`}
      className="border-t border-slate-200/80 pt-2.5 space-y-2.5"
    >
      {/* Header */}
      <div className="space-y-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="text-[11px] font-bold tracking-tight text-slate-900">Pupil Profile</h4>
          <a
            href={DFE_SPC_RELEASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[9.5px] font-semibold text-teal-800 hover:underline shrink-0"
          >
            <span>DfE SPC 2025–26</span>
            <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
        <p className="text-[10px] font-semibold text-teal-900">
          Pupils enrolled at this school · January 2026
        </p>
        <p className="text-[9.5px] text-slate-500 tabular-nums">
          Census date: 15 Jan 2026 · {profile.phaseTypeGrouping} · URN {profile.urn}
        </p>
      </div>

      {/* Partial data notice when independent school census omits state-school fields */}
      {profile.hasPartialData && (
        <div className="flex items-start gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-[9.5px] leading-snug text-slate-600">
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
          <span>
            Partial published census profile ({profile.phaseTypeGrouping}):{' '}
            {profile.partialDomains.join(', ')} marked unavailable (<code className="font-mono">z</code>{' '}
            not applicable/collected).
          </span>
        </div>
      )}

      {/* 1. Pupils on roll (reconciled with Headcounts & capacity) + FT/PT/FTE */}
      <div className="rounded-md border border-slate-200/80 bg-slate-50/70 px-2 py-1.5 space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[10px] font-semibold text-slate-700">
            Pupils on roll (15 Jan 2026)
          </span>
          <span className="font-mono text-xs font-bold text-slate-950 tabular-nums">
            {formatCensusCell(profile.headcount, 'count')}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] text-slate-600 tabular-nums">
          <span>Full-time: {formatCensusCell(profile.fullTimePupils, 'count')}</span>
          <span aria-hidden="true">·</span>
          <span>Part-time: {formatCensusCell(profile.partTimePupils, 'count')}</span>
          <span aria-hidden="true">·</span>
          <span>FTE: {formatCensusCell(profile.ftePupils, 'decimal')}</span>
        </div>
        {rollReconciled === true && (
          <div className="text-[9.5px] text-teal-800">
            Reconciled with existing Headcounts &amp; capacity roll (exact match).
          </div>
        )}
        {rollReconciled === false && (
          <div className="text-[9.5px] font-medium text-amber-800 tabular-nums">
            Note: existing headcount table lists {existingRollValue?.toLocaleString('en-GB')}; Jan
            2026 census lists {totalRoll?.toLocaleString('en-GB')}.
          </div>
        )}
      </div>

      {/* 2. Free school meal eligibility & Young carers headline grid */}
      <div className="grid grid-cols-2 gap-1.5">
        <div className="rounded-md border border-slate-200 bg-white px-2 py-1.5 space-y-0.5">
          <div className="text-[9.5px] font-semibold text-slate-600">
            Free school meal eligibility
          </div>
          {profile.fsm.eligible.pct.status === 'value' &&
          profile.fsm.eligible.count.status === 'value' ? (
            <>
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="font-mono text-sm font-bold text-slate-950">
                  {profile.fsm.eligible.pct.value.toFixed(1)}%
                </span>
                <span className="font-mono text-[10px] text-slate-600">
                  ({profile.fsm.eligible.count.value.toLocaleString('en-GB')} pupils)
                </span>
              </div>
              <div className="text-[9px] leading-tight text-slate-500 tabular-nums">
                Denominator: {totalRoll !== null ? `${totalRoll.toLocaleString('en-GB')} pupils on roll` : 'all pupils'}
              </div>
              {profile.fsm.performanceTablesEligible.pct.status === 'value' &&
                profile.fsm.performanceTablesDenominator.status === 'value' &&
                profile.fsm.performanceTablesDenominator.value !== totalRoll && (
                  <div className="text-[9px] leading-tight text-slate-400 tabular-nums">
                    Perf. tables: {profile.fsm.performanceTablesEligible.pct.value.toFixed(1)}% (n=
                    {profile.fsm.performanceTablesDenominator.value.toLocaleString('en-GB')})
                  </div>
                )}
            </>
          ) : (
            <div className="pt-0.5">
              <StatusBadge cell={profile.fsm.eligible.pct} />
            </div>
          )}
        </div>

        <div className="rounded-md border border-slate-200 bg-white px-2 py-1.5 space-y-0.5">
          <div className="text-[9.5px] font-semibold text-slate-600">Young carers</div>
          {profile.youngCarers.count.status === 'value' &&
          profile.youngCarers.pct.status === 'value' ? (
            <>
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="font-mono text-sm font-bold text-slate-950">
                  {profile.youngCarers.pct.value.toFixed(1)}%
                </span>
                <span className="font-mono text-[10px] text-slate-600">
                  ({profile.youngCarers.count.value.toLocaleString('en-GB')} pupils)
                </span>
              </div>
              <div className="text-[9px] leading-tight text-slate-500 tabular-nums">
                Recorded on census · n={totalRoll?.toLocaleString('en-GB') ?? '–'}
              </div>
            </>
          ) : (
            <div className="pt-0.5">
              <StatusBadge cell={profile.youngCarers.count} />
            </div>
          )}
        </div>
      </div>

      {/* 3. Sex (published categories: Female / Male) */}
      <div className="space-y-1">
        <div className="flex items-baseline justify-between gap-2 text-[10px]">
          <span className="font-semibold text-slate-800">Sex</span>
          {totalRoll !== null && (
            <span className="text-[9.5px] text-slate-500 tabular-nums">
              n = {totalRoll.toLocaleString('en-GB')} pupils on roll
            </span>
          )}
        </div>

        {femaleCount !== null && maleCount !== null ? (
          <div className="space-y-1">
            <div className="flex h-2 w-full overflow-hidden rounded-sm bg-slate-100">
              <div
                style={{ width: `${femalePct ?? 0}%` }}
                className="bg-teal-600"
                title={`Female: ${femaleCount.toLocaleString('en-GB')} (${femalePct?.toFixed(1)}%)`}
              />
              <div
                style={{ width: `${malePct ?? 0}%` }}
                className="bg-sky-600"
                title={`Male: ${maleCount.toLocaleString('en-GB')} (${malePct?.toFixed(1)}%)`}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[10px] tabular-nums">
              <span className="inline-flex items-center gap-1 text-slate-700">
                <span className="h-2 w-2 rounded-xs bg-teal-600 shrink-0" aria-hidden="true" />
                Female:{' '}
                <strong className="font-mono text-slate-900">
                  {femaleCount.toLocaleString('en-GB')}
                </strong>
                {femalePct !== null && (
                  <span className="text-slate-500">({femalePct.toFixed(1)}%)</span>
                )}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-700">
                <span className="h-2 w-2 rounded-xs bg-sky-600 shrink-0" aria-hidden="true" />
                Male:{' '}
                <strong className="font-mono text-slate-900">
                  {maleCount.toLocaleString('en-GB')}
                </strong>
                {malePct !== null && (
                  <span className="text-slate-500">({malePct.toFixed(1)}%)</span>
                )}
              </span>
            </div>
          </div>
        ) : (
          <StatusBadge cell={profile.sex.female} />
        )}
      </div>

      {/* 4. National curriculum year group & Age breakdown (separate toggleable views) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[10px] font-semibold text-slate-800">
            {effectiveBreakdownMode === 'year_group' ? 'National curriculum year group' : 'Age breakdown'}
          </span>
          <div
            role="group"
            aria-label="Switch between national curriculum year group and age breakdown"
            className="inline-flex rounded-md bg-slate-100 p-0.5 text-[9.5px] font-semibold"
          >
            <button
              type="button"
              aria-pressed={effectiveBreakdownMode === 'year_group'}
              onClick={() => setBreakdownMode('year_group')}
              className={`rounded px-1.5 py-0.5 transition-colors cursor-pointer ${
                effectiveBreakdownMode === 'year_group'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Year group
            </button>
            <button
              type="button"
              aria-pressed={effectiveBreakdownMode === 'age'}
              onClick={() => setBreakdownMode('age')}
              className={`rounded px-1.5 py-0.5 transition-colors cursor-pointer ${
                effectiveBreakdownMode === 'age'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Age
            </button>
          </div>
        </div>

        {!activeBreakdown.available ? (
          <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-[10px] text-slate-600 space-y-1">
            <div>
              Unavailable (
              {activeBreakdown.unavailableReason ?? 'not published for this school type'}).
            </div>
            {effectiveBreakdownMode === 'year_group' && profile.ages.available && (
              <button
                type="button"
                onClick={() => setBreakdownMode('age')}
                className="font-semibold text-teal-800 hover:underline cursor-pointer"
              >
                View published age breakdown instead →
              </button>
            )}
          </div>
        ) : activeBreakdown.items.length === 0 ? (
          <p className="text-[10px] text-slate-500">No non-zero groups published.</p>
        ) : (
          <div className="space-y-0.5">
            {activeBreakdown.items.map((item) => {
              const val = item.count.status === 'value' ? item.count.value : 0;
              const widthPct = Math.max(3, (val / maxBreakdownCount) * 100);
              return (
                <div
                  key={item.code}
                  className="grid grid-cols-[74px_1fr_auto] items-center gap-1.5 text-[10px]"
                >
                  <span className="truncate font-medium text-slate-700">{item.label}</span>
                  <div className="h-1.5 overflow-hidden rounded-xs bg-slate-100">
                    <div
                      className="h-full rounded-xs bg-teal-700/80"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-slate-900 tabular-nums text-right">
                    {formatCensusCell(item.count, 'count')}
                  </span>
                </div>
              );
            })}
            {totalRoll !== null && (
              <div className="pt-0.5 text-[9px] text-slate-500 tabular-nums">
                Full-time + part-time pupils · denominator: {totalRoll.toLocaleString('en-GB')}{' '}
                pupils on roll
              </div>
            )}
          </div>
        )}
      </div>

      {/* 5. First language */}
      <div className="space-y-1">
        <div className="flex items-baseline justify-between gap-2 text-[10px]">
          <span className="font-semibold text-slate-800">First language</span>
          {langAvailable && totalRoll !== null && (
            <span className="text-[9.5px] text-slate-500 tabular-nums">
              n = {totalRoll.toLocaleString('en-GB')}
            </span>
          )}
        </div>

        {!langAvailable ? (
          <StatusBadge cell={profile.firstLanguage.english.count} />
        ) : (
          <div className="space-y-1">
            <div className="flex h-2 w-full overflow-hidden rounded-sm bg-slate-100">
              {profile.firstLanguage.english.pct.status === 'value' &&
                profile.firstLanguage.english.pct.value > 0 && (
                  <div
                    style={{ width: `${profile.firstLanguage.english.pct.value}%` }}
                    className="bg-sky-600"
                    title={`English: ${profile.firstLanguage.english.pct.value.toFixed(1)}%`}
                  />
                )}
              {profile.firstLanguage.otherThanEnglish.pct.status === 'value' &&
                profile.firstLanguage.otherThanEnglish.pct.value > 0 && (
                  <div
                    style={{ width: `${profile.firstLanguage.otherThanEnglish.pct.value}%` }}
                    className="bg-indigo-600"
                    title={`Other than English: ${profile.firstLanguage.otherThanEnglish.pct.value.toFixed(1)}%`}
                  />
                )}
              {profile.firstLanguage.unclassified.pct.status === 'value' &&
                profile.firstLanguage.unclassified.pct.value > 0 && (
                  <div
                    style={{ width: `${profile.firstLanguage.unclassified.pct.value}%` }}
                    className="bg-slate-400"
                    title={`Unclassified (unknown): ${profile.firstLanguage.unclassified.pct.value.toFixed(1)}%`}
                  />
                )}
            </div>
            <div className="space-y-0.5 text-[10px] tabular-nums">
              {(
                [
                  {
                    label: 'English',
                    color: 'bg-sky-600',
                    data: profile.firstLanguage.english,
                  },
                  {
                    label: 'Other than English',
                    color: 'bg-indigo-600',
                    data: profile.firstLanguage.otherThanEnglish,
                  },
                  {
                    label: 'Unclassified (unknown)',
                    color: 'bg-slate-400',
                    data: profile.firstLanguage.unclassified,
                  },
                ] as const
              ).map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <span className={`h-2 w-2 rounded-xs shrink-0 ${row.color}`} aria-hidden="true" />
                    {row.label}
                  </span>
                  <span className="font-mono text-slate-900">
                    <strong className="font-semibold">
                      {formatCensusCell(row.data.count, 'count')}
                    </strong>{' '}
                    <span className="text-slate-500">
                      ({formatCensusCell(row.data.pct, 'pct')})
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 6. Ethnicity: compact chart + expandable published DfE breakdown */}
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2 text-[10px]">
          <span className="font-semibold text-slate-800">Ethnicity</span>
          {broadEthnicitySummary?.available && totalRoll !== null && (
            <span className="text-[9.5px] text-slate-500 tabular-nums">
              n = {totalRoll.toLocaleString('en-GB')}
            </span>
          )}
        </div>

        {!broadEthnicitySummary || !broadEthnicitySummary.available ? (
          <StatusBadge
            cell={
              broadEthnicitySummary?.statusCell ?? { status: 'unavailable', raw: 'z' }
            }
          />
        ) : (
          <div className="space-y-1.5">
            {/* Compact stacked bar by DfE broad ethnic group */}
            <div
              className="flex h-2.5 w-full overflow-hidden rounded-sm bg-slate-100"
              aria-label="Ethnic composition stacked bar"
            >
              {broadEthnicitySummary.segments.map((seg) => (
                <div
                  key={seg.id}
                  style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                  title={`${seg.label}: ${seg.count.toLocaleString('en-GB')} (${seg.pct.toFixed(1)}%)`}
                />
              ))}
            </div>

            {/* Compact key showing broad group totals */}
            <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[9.5px] tabular-nums">
              {broadEthnicitySummary.segments.map((seg) => (
                <span key={seg.id} className="inline-flex items-center gap-1 text-slate-700">
                  <span
                    className="h-2 w-2 rounded-xs shrink-0"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span>{seg.shortLabel}</span>
                  <strong className="font-mono text-slate-900">{seg.pct.toFixed(1)}%</strong>
                </span>
              ))}
            </div>

            {/* Expandable full DfE published category breakdown */}
            <div className="rounded-md border border-slate-200 bg-slate-50/60">
              <button
                type="button"
                aria-expanded={ethnicityExpanded}
                onClick={() => setEthnicityExpanded((prev) => !prev)}
                className="flex w-full items-center justify-between gap-2 px-2 py-1 text-left text-[10px] font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
              >
                <span>
                  Published ethnicity breakdown (
                  {broadEthnicitySummary.topPublishedCategories.length} non-zero of 19 categories)
                </span>
                {ethnicityExpanded ? (
                  <ChevronDown className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
                )}
              </button>

              {ethnicityExpanded && (
                <div className="border-t border-slate-200 bg-white px-2 py-1.5 space-y-0.5 max-h-52 overflow-y-auto">
                  {profile.ethnicity.categories.map((cat) => {
                    const isZero = cat.count.status === 'value' && cat.count.value === 0;
                    return (
                      <div
                        key={cat.code}
                        className={`flex items-center justify-between gap-2 text-[9.5px] tabular-nums ${
                          isZero ? 'text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        <span className="truncate">{cat.label}</span>
                        <span className="shrink-0 font-mono">
                          <strong className={isZero ? 'font-normal' : 'font-semibold text-slate-950'}>
                            {formatCensusCell(cat.count, 'count')}
                          </strong>{' '}
                          <span className="text-slate-500">
                            ({formatCensusCell(cat.pct, 'pct')})
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

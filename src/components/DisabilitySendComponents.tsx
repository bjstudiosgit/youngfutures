import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Layers } from 'lucide-react';
import { OLDHAM_DISABILITY_SEND_DATA } from '../data/oldhamDisabilitySendData';
import {
  DISABILITY_MEASURES,
  DISABILITY_MEASURE_MAP,
  SEND_MEASURES,
  SEND_MEASURE_MAP,
  type DisabilityAreaSummary,
  type DisabilityMeasureId,
  type DisabilitySendDomain,
  type SchoolSendAreaSummary,
  type SendMeasureId,
} from '../lib/disabilitySendMetrics';
import {
  formatCount,
  type ChoroplethScale,
  type GeographyMode,
  type MetricMode,
  type SexFilter,
} from '../lib/populationMetrics';

export interface DisabilitySendFilterControlsProps {
  domain: DisabilitySendDomain;
  onChangeDomain: (next: DisabilitySendDomain) => void;
  disabilityMeasure: DisabilityMeasureId;
  onChangeDisabilityMeasure: (next: DisabilityMeasureId) => void;
  sendMeasure: SendMeasureId;
  onChangeSendMeasure: (next: SendMeasureId) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
  metric: MetricMode;
  onChangeMetric: (next: MetricMode) => void;
}

export const DisabilitySendFilterControls: React.FC<DisabilitySendFilterControlsProps> = ({
  domain,
  onChangeDomain,
  disabilityMeasure,
  onChangeDisabilityMeasure,
  sendMeasure,
  onChangeSendMeasure,
  geography,
  onChangeGeography,
  metric,
  onChangeMetric,
}) => {
  return (
    <div className="space-y-2.5">
      {/* 1. Primary dataset domain switcher: Resident Disability vs School SEND & EHCP */}
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
          Dataset lens
        </span>
        <div
          role="group"
          aria-label="Disability and SEND dataset lens"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {(
            [
              { id: 'disability', label: 'Resident disability' },
              { id: 'send', label: 'School SEND & EHCP' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={domain === opt.id}
              onClick={() => onChangeDomain(opt.id)}
              className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-purple-700 cursor-pointer ${
                domain === opt.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Measure selector */}
      {domain === 'disability' ? (
        <div>
          <label
            htmlFor="disability-measure-select"
            className="mb-1 block text-[10.5px] font-semibold text-slate-700"
          >
            Equality Act disability status (TS038)
          </label>
          <select
            id="disability-measure-select"
            value={disabilityMeasure}
            onChange={(e) => onChangeDisabilityMeasure(e.target.value as DisabilityMeasureId)}
            className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-700/20"
          >
            {DISABILITY_MEASURES.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div>
          <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
            School SEND tier (DfE Jan 2026)
          </span>
          <div
            role="group"
            aria-label="School SEND tier"
            className="grid grid-cols-3 rounded-md bg-slate-200/75 p-0.5"
          >
            {SEND_MEASURES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={sendMeasure === opt.id}
                onClick={() => onChangeSendMeasure(opt.id)}
                className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-purple-700 cursor-pointer ${
                  sendMeasure === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.shortLabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Geography & Display metric */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
            Geography
          </span>
          <div
            role="group"
            aria-label="Disability and SEND geography"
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
                className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-purple-700 cursor-pointer ${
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
            aria-label="Disability and SEND display metric"
            className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
          >
            {(
              [
                { id: 'share', label: 'Rate %' },
                { id: 'count', label: 'Count' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={metric === opt.id}
                onClick={() => onChangeMetric(opt.id)}
                className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-purple-700 cursor-pointer ${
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
        {domain === 'disability' ? (
          <>
            <strong className="text-slate-700">ONS Census 2021 TS038 &amp; RM073</strong> · 142 Oldham LSOAs mapped to 20 May 2024 wards via{' '}
            <span className="font-mono">LSOA21_WD24_LAD24_EW_LU</span>. Measures usual residents living in each ward.
          </>
        ) : (
          <>
            <strong className="text-slate-700">DfE SEN 2025/26 &amp; EHC Plans 2026</strong> · Aggregated across 123 in-borough schools by{' '}
            <strong className="text-slate-700">school location</strong> (wards with special schools naturally record higher rates).
          </>
        )}
      </p>
    </div>
  );
};

export interface DisabilitySendLegendProps {
  domain: DisabilitySendDomain;
  disabilityMeasure: DisabilityMeasureId;
  sendMeasure: SendMeasureId;
  geography: GeographyMode;
  metric: MetricMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}

export const DisabilitySendLegend: React.FC<DisabilitySendLegendProps> = ({
  domain,
  disabilityMeasure,
  sendMeasure,
  geography,
  metric,
  scale,
  activeValue,
  isActiveFillLayer,
  onFocusMapFill,
}) => {
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks =
    scale.bins.length > 0
      ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max]
      : [];

  const fmtVal = (v: number) =>
    metric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toLocaleString('en-GB');

  const title =
    domain === 'disability'
      ? `Resident disability · ${DISABILITY_MEASURE_MAP[disabilityMeasure].shortLabel}`
      : `School SEND · ${SEND_MEASURE_MAP[sendMeasure].shortLabel} (Jan 2026)`;

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">{title}</div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-purple-200 bg-purple-50 px-1.5 py-0.5 text-[10px] font-semibold text-purple-900 hover:bg-purple-100 cursor-pointer"
          >
            <Layers className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Show fill</span>
          </button>
        )}
      </div>

      <div
        className="space-y-1"
        aria-label={`${title} colour legend from ${fmtVal(scale.min)} to ${fmtVal(scale.max)}`}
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
            {domain === 'disability'
              ? geography === 'wards'
                ? '20 wards (142 LSOAs best-fit)'
                : '5 districts (142 LSOAs best-fit)'
              : geography === 'wards'
                ? '20 wards (by school location)'
                : '5 districts (by school location)'}
          </span>
          <span className="font-mono tabular-nums">
            {fmtVal(scale.min)}–{fmtVal(scale.max)}
          </span>
        </div>
      </div>
    </div>
  );
};

export interface DisabilitySendDetailCardProps {
  domain: DisabilitySendDomain;
  disabilitySummary: DisabilityAreaSummary;
  sendSummary: SchoolSendAreaSummary;
  onFocusSchoolByUrn?: (urn: string) => void;
}

export const DisabilitySendDetailCard: React.FC<DisabilitySendDetailCardProps> = ({
  domain,
  disabilitySummary,
  sendSummary,
  onFocusSchoolByUrn,
}) => {
  const [rm073Sex, setRm073Sex] = useState<SexFilter>('all');
  const [rm073Open, setRm073Open] = useState(true);
  const [schoolsListOpen, setSchoolsListOpen] = useState(false);
  const [ehcpBoroughOpen, setEhcpBoroughOpen] = useState(true);

  if (domain === 'disability') {
    const measureCfg = DISABILITY_MEASURE_MAP[disabilitySummary.measure];
    const diffVsOldham = disabilitySummary.ratePct - disabilitySummary.oldhamBenchmarkRatePct;
    const diffVsEngland = disabilitySummary.ratePct - disabilitySummary.englandBenchmarkRatePct;

    const categoryRows = [
      {
        id: 'limited_a_lot',
        label: 'Disabled: Limited a lot',
        count: disabilitySummary.limitedALot,
        color: '#581c87',
      },
      {
        id: 'limited_a_little',
        label: 'Disabled: Limited a little',
        count: disabilitySummary.limitedALittle,
        color: '#9333ea',
      },
      {
        id: 'ltc_not_limited',
        label: 'Long-term condition, not limited',
        count: disabilitySummary.ltcNotLimited,
        color: '#c084fc',
      },
      {
        id: 'no_condition',
        label: 'No long-term condition',
        count: disabilitySummary.noCondition,
        color: '#cbd5e1',
      },
    ];

    const rmRows = OLDHAM_DISABILITY_SEND_DATA.rm073.oldhamLtla;
    const rmEngById = new Map(
      OLDHAM_DISABILITY_SEND_DATA.rm073.england.map((row) => [row.id, row])
    );

    return (
      <div className="rounded-lg border border-purple-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 leading-tight">
            <div className="text-[11.5px] font-bold text-slate-900">
              Resident disability · {disabilitySummary.name}
            </div>
            <div className="text-[10px] text-slate-500">
              {disabilitySummary.subtitle} · {formatCount(disabilitySummary.totalResidents)} residents
            </div>
          </div>
          <a
            href={OLDHAM_DISABILITY_SEND_DATA.sources.onsTs038Url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-purple-800 hover:underline whitespace-nowrap"
          >
            <span>ONS TS038</span>
            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
        </div>

        {/* Headline KPI Strip */}
        <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
          <div>
            <div className="text-[10px] text-slate-500">{measureCfg.shortLabel}</div>
            <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
              {formatCount(disabilitySummary.count)}
            </div>
            <div className="text-[10px] text-slate-500 tabular-nums">
              {disabilitySummary.oldhamCountRank
                ? `Rank #${disabilitySummary.oldhamCountRank}/20 by count`
                : `of ${formatCount(disabilitySummary.totalResidents)} residents`}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">Prevalence rate</div>
            <div className="text-base font-bold tracking-tight text-purple-800 font-mono tabular-nums">
              {disabilitySummary.ratePct.toFixed(1)}%
            </div>
            <div className="text-[10px] text-slate-500 tabular-nums">
              {disabilitySummary.oldhamRateRank
                ? `#${disabilitySummary.oldhamRateRank}/20 · ${diffVsOldham >= 0 ? '+' : ''}${diffVsOldham.toFixed(1)}pp vs Oldham`
                : `${diffVsEngland >= 0 ? '+' : ''}${diffVsEngland.toFixed(1)}pp vs Eng (${disabilitySummary.englandBenchmarkRatePct.toFixed(1)}%)`}
            </div>
          </div>
        </div>

        {/* 4-Category Equality Act Breakdown */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600">
            <span>Equality Act status breakdown (all ages)</span>
            <span className="font-mono font-normal text-slate-500 tabular-nums">
              Eng: {disabilitySummary.englandBenchmarkRatePct.toFixed(1)}%
            </span>
          </div>

          <div className="space-y-1">
            {categoryRows.map((row) => {
              const pct =
                disabilitySummary.totalResidents > 0
                  ? (row.count / disabilitySummary.totalResidents) * 100
                  : 0;
              return (
                <div
                  key={row.id}
                  className="grid grid-cols-[minmax(0,1fr)_48px_auto] items-center gap-2 text-[10.5px]"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="truncate text-slate-700">{row.label}</span>
                  </span>
                  <div className="h-1.5 overflow-hidden rounded-xs bg-slate-100">
                    <div
                      className="h-full rounded-xs"
                      style={{ width: `${Math.min(100, pct)}%`, backgroundColor: row.color }}
                    />
                  </div>
                  <span className="font-mono tabular-nums text-right whitespace-nowrap text-slate-800">
                    {pct.toFixed(1)}%{' '}
                    <span className="text-[10px] text-slate-500">({formatCount(row.count)})</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Youth & Age Band Disability Table (ONS RM073 Borough Level) */}
        <div className="border-t border-slate-100 pt-2">
          <button
            type="button"
            aria-expanded={rm073Open}
            onClick={() => setRm073Open((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-purple-800 cursor-pointer"
          >
            <span className="flex items-center gap-1">
              {rm073Open ? (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span>Youth &amp; age disability profile (Oldham LTLA · RM073)</span>
            </span>
          </button>

          {rm073Open && (
            <div className="mt-1.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-500">
                  Household residents · Oldham vs England
                </span>
                <div
                  role="group"
                  aria-label="RM073 sex filter"
                  className="inline-flex rounded bg-slate-100 p-0.5"
                >
                  {(['all', 'female', 'male'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={rm073Sex === s}
                      onClick={() => setRm073Sex(s)}
                      className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold cursor-pointer ${
                        rm073Sex === s
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {s === 'all' ? 'All' : s === 'female' ? 'F' : 'M'}
                    </button>
                  ))}
                </div>
              </div>

              <table className="w-full border-collapse text-[10px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1 text-left font-semibold">Age band</th>
                    <th className="py-1 px-1 text-right font-semibold">Disabled</th>
                    <th className="py-1 px-1 text-right font-semibold">Oldham</th>
                    <th className="py-1 text-right font-semibold">Eng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {rmRows.map((row) => {
                    const o = row[rm073Sex];
                    const e = rmEngById.get(row.id)?.[rm073Sex];
                    const oPct = o.total > 0 ? (o.disabled / o.total) * 100 : 0;
                    const ePct = e && e.total > 0 ? (e.disabled / e.total) * 100 : 0;
                    const isYouthHighlight = row.id === '10-24' || row.id === '0-24';
                    return (
                      <tr
                        key={row.id}
                        className={isYouthHighlight ? 'bg-purple-50/70 font-semibold' : ''}
                      >
                        <td className="py-1 font-sans text-slate-800">{row.label}</td>
                        <td className="py-1 px-1 text-right text-slate-700">
                          {formatCount(o.disabled)}
                        </td>
                        <td className="py-1 px-1 text-right font-semibold text-purple-900">
                          {oPct.toFixed(1)}%
                        </td>
                        <td className="py-1 text-right text-slate-500">{ePct.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <p className="text-[9.5px] leading-snug text-slate-500">
                ONS suppresses RM073 age-by-disability at LSOA level; ward shading uses all-age TS038 across all 142 LSOAs.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // School SEND & EHCP Detail Card
  const sendMeasureCfg = SEND_MEASURE_MAP[sendSummary.measure];
  const ehcOldham = OLDHAM_DISABILITY_SEND_DATA.ehcPlans2026.oldham;
  const ehcEng = OLDHAM_DISABILITY_SEND_DATA.ehcPlans2026.england;
  const diffVsEngland = sendSummary.ratePct - sendSummary.englandBenchmarkRatePct;

  return (
    <div className="rounded-lg border border-purple-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11.5px] font-bold text-slate-900">
            School SEND &amp; EHCP · {sendSummary.name}
          </div>
          <div className="text-[10px] text-slate-500">
            {sendSummary.subtitle} · {formatCount(sendSummary.totalPupils)} pupils on roll
          </div>
        </div>
        <a
          href={OLDHAM_DISABILITY_SEND_DATA.sources.dfeSenUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-purple-800 hover:underline whitespace-nowrap"
        >
          <span>DfE SEN</span>
          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
        </a>
      </div>

      {/* Headline KPI Strip */}
      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
        <div>
          <div className="text-[10px] text-slate-500">{sendMeasureCfg.shortLabel}</div>
          <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatCount(sendSummary.count)}
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            {sendSummary.oldhamCountRank
              ? `Rank #${sendSummary.oldhamCountRank}/20 by pupils`
              : `of ${formatCount(sendSummary.totalPupils)} pupils`}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">Share of school roll</div>
          <div className="text-base font-bold tracking-tight text-purple-800 font-mono tabular-nums">
            {sendSummary.ratePct.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            {sendSummary.oldhamRateRank
              ? `#${sendSummary.oldhamRateRank}/20 · Eng ${sendSummary.englandBenchmarkRatePct.toFixed(1)}%`
              : `${diffVsEngland >= 0 ? '+' : ''}${diffVsEngland.toFixed(1)}pp vs Eng (${sendSummary.englandBenchmarkRatePct.toFixed(1)}%)`}
          </div>
        </div>
      </div>

      {/* EHCP vs SEN Support Split */}
      <div className="grid grid-cols-3 gap-1.5 text-[10.5px]">
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">EHC Plans</div>
          <div className="font-mono font-bold text-purple-900 tabular-nums">
            {formatCount(sendSummary.ehcpCount)}
          </div>
          <div className="font-mono text-[9.5px] text-slate-500 tabular-nums">
            {sendSummary.ehcpRatePct.toFixed(1)}% roll
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">SEN Support</div>
          <div className="font-mono font-bold text-slate-900 tabular-nums">
            {formatCount(sendSummary.senSupportCount)}
          </div>
          <div className="font-mono text-[9.5px] text-slate-500 tabular-nums">
            {sendSummary.senSupportRatePct.toFixed(1)}% roll
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">Specialist sites</div>
          <div className="font-mono font-bold text-slate-900 tabular-nums">
            {sendSummary.specialSchoolCount}
          </div>
          <div className="text-[9.5px] text-slate-500 truncate">
            {sendSummary.senUnitSchools + sendSummary.rpUnitSchools > 0
              ? `+${sendSummary.senUnitSchools + sendSummary.rpUnitSchools} SEN/RP`
              : `${sendSummary.schoolCount} schools`}
          </div>
        </div>
      </div>

      {/* Primary Type of Need Breakdown */}
      {sendSummary.rankedNeeds.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600">
            <span>Top primary types of need (schools in area)</span>
            <span className="font-mono font-normal text-slate-500">EHCP / Sup</span>
          </div>
          <div className="space-y-1">
            {sendSummary.rankedNeeds.slice(0, 7).map((need) => (
              <div
                key={need.id}
                className="grid grid-cols-[minmax(0,1fr)_44px_auto] items-center gap-2 text-[10px]"
              >
                <span className="truncate text-slate-700" title={need.label}>
                  <strong className="font-semibold text-slate-900">{need.shortLabel}</strong> ·{' '}
                  {need.label}
                </span>
                <div className="h-1.5 overflow-hidden rounded-xs bg-slate-100">
                  <div
                    className="h-full rounded-xs bg-purple-700"
                    style={{ width: `${Math.min(100, need.shareOfSendPct)}%` }}
                  />
                </div>
                <span className="font-mono tabular-nums text-right whitespace-nowrap text-slate-800">
                  {formatCount(need.total)}{' '}
                  <span className="text-slate-400">
                    ({need.ehcp}/{need.senSupport})
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expandable Schools in Selected Area */}
      {sendSummary.schools.length > 0 && (
        <div className="border-t border-slate-100 pt-2">
          <button
            type="button"
            aria-expanded={schoolsListOpen}
            onClick={() => setSchoolsListOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-purple-800 cursor-pointer"
          >
            <span className="flex items-center gap-1">
              {schoolsListOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span>
                Schools in {sendSummary.name} ({sendSummary.schools.length})
              </span>
            </span>
            <span className="text-[10px] font-normal text-slate-500">Top SEND</span>
          </button>

          {schoolsListOpen && (
            <div className="mt-1.5 max-h-44 overflow-y-auto divide-y divide-slate-100 rounded border border-slate-100">
              {sendSummary.schools.slice(0, 20).map((sch) => {
                const totSend = sch.ehcp + sch.senSupport;
                const pct = sch.totalPupils > 0 ? (totSend / sch.totalPupils) * 100 : 0;
                return (
                  <div
                    key={sch.urn}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 text-[10px] hover:bg-slate-50"
                  >
                    <div className="min-w-0 flex-1">
                      {onFocusSchoolByUrn ? (
                        <button
                          type="button"
                          onClick={() => onFocusSchoolByUrn(sch.urn)}
                          className="block max-w-full truncate text-left font-medium text-slate-900 hover:text-purple-800 hover:underline cursor-pointer"
                        >
                          {sch.schoolName}
                        </button>
                      ) : (
                        <div className="truncate font-medium text-slate-900">{sch.schoolName}</div>
                      )}
                      <div className="truncate text-[9.5px] text-slate-500">
                        {sch.isSpecial ? 'Special school · ' : ''}
                        {sch.hasSenUnit ? 'SEN Unit · ' : ''}
                        {sch.hasRpUnit ? 'Resourced Provision · ' : ''}
                        {formatCount(sch.totalPupils)} pupils
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div className="font-semibold text-purple-900">
                        {formatCount(totSend)} ({pct.toFixed(0)}%)
                      </div>
                      <div className="text-[9.5px] text-slate-500">
                        {sch.ehcp} EHCP · {sch.senSupport} Sup
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Oldham LA 0–25 EHC Plans Borough Summary (DfE Jan 2026 SEN2) */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={ehcpBoroughOpen}
          onClick={() => setEhcpBoroughOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-purple-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {ehcpBoroughOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span>Oldham 0–25 EHC Plans caseload (DfE Jan 2026)</span>
          </span>
          <span className="font-mono text-[10.5px] font-bold text-purple-800 tabular-nums">
            {formatCount(ehcOldham.totalPlans)}
          </span>
        </button>

        {ehcpBoroughOpen && (
          <div className="mt-1.5 space-y-2">
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <div className="rounded bg-purple-50/70 px-1.5 py-1">
                <div className="text-[9.5px] text-slate-600">Ages 10–15</div>
                <div className="font-mono font-bold text-purple-900 tabular-nums">
                  {formatCount(ehcOldham.youngFuturesAgeTotals.ages10to15)}
                </div>
              </div>
              <div className="rounded bg-purple-50/70 px-1.5 py-1">
                <div className="text-[9.5px] text-slate-600">Ages 16–18</div>
                <div className="font-mono font-bold text-purple-900 tabular-nums">
                  {formatCount(ehcOldham.youngFuturesAgeTotals.ages16to18)}
                </div>
              </div>
              <div className="rounded bg-purple-50/70 px-1.5 py-1">
                <div className="text-[9.5px] text-slate-600">Ages 19–25</div>
                <div className="font-mono font-bold text-purple-900 tabular-nums">
                  {formatCount(ehcOldham.youngFuturesAgeTotals.ages19to25)}
                </div>
              </div>
            </div>

            <div className="space-y-0.5 text-[10px]">
              {ehcOldham.byAgeBands.map((band) => {
                const sharePct =
                  ehcOldham.totalPlans > 0 ? (band.count / ehcOldham.totalPlans) * 100 : 0;
                return (
                  <div
                    key={band.id}
                    className="grid grid-cols-[72px_1fr_auto] items-center gap-2"
                  >
                    <span className="text-slate-700">{band.label}</span>
                    <div className="h-1.5 overflow-hidden rounded-xs bg-slate-100">
                      <div
                        className="h-full rounded-xs bg-purple-700"
                        style={{ width: `${Math.min(100, sharePct)}%` }}
                      />
                    </div>
                    <span className="font-mono tabular-nums text-right text-slate-800">
                      {formatCount(band.count)}{' '}
                      <span className="text-slate-400">({sharePct.toFixed(1)}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-t border-slate-100 pt-1.5 text-[10px] text-slate-600">
              <span>
                Mainstream <strong className="font-mono text-slate-900">{ehcOldham.placements.mainstreamPct?.toFixed(1)}%</strong> · Special{' '}
                <strong className="font-mono text-slate-900">{ehcOldham.placements.specialPct?.toFixed(1)}%</strong> · FE{' '}
                <strong className="font-mono text-slate-900">{ehcOldham.placements.fePct?.toFixed(1)}%</strong>
              </span>
              {ehcOldham.timeliness2025?.within20WeeksPct !== null &&
                ehcOldham.timeliness2025?.within20WeeksPct !== undefined && (
                  <span>
                    20-wk timeliness:{' '}
                    <strong className="font-mono text-emerald-700">
                      {ehcOldham.timeliness2025.within20WeeksPct.toFixed(1)}%
                    </strong>{' '}
                    <span className="text-slate-400">
                      (Eng {ehcEng.timeliness2025?.within20WeeksPct?.toFixed(1)}%)
                    </span>
                  </span>
                )}
            </div>

            <div className="flex items-center justify-between text-[9.5px] text-slate-500">
              <span>LA-maintained 0–25 caseload (home ward requires Council BI)</span>
              <a
                href={OLDHAM_DISABILITY_SEND_DATA.sources.dfeEhcpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-semibold text-purple-800 hover:underline whitespace-nowrap"
              >
                <span>SEN2</span>
                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

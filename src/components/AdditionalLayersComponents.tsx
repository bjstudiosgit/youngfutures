import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Layers, MapPin } from 'lucide-react';
import {
  OLDHAM_EARLY_HELP_CSC_DATA,
  type EarlyHelpHubSite,
} from '../data/oldhamEarlyHelpCscData';
import { OLDHAM_FSM_2026_DATA } from '../data/oldhamFsm2026Data';
import { OLDHAM_LGBTQ_2021_DATA } from '../data/oldhamLgbtq2021Data';
import {
  FSM_PHASE_OPTIONS,
  GENDER_AGE_BANDS,
  GENDER_AGE_BAND_MAP,
  GENDER_MEASURES,
  GENDER_MEASURE_MAP,
  type FsmAreaSummary,
  type FsmPhaseFilter,
  type GenderAgeBandId,
  type GenderAreaSummary,
  type GenderMeasureId,
  type LgbtqAreaSummary,
  type LgbtqDomain,
} from '../lib/additionalDemographicMetrics';
import {
  formatCount,
  type ChoroplethScale,
  type GeographyMode,
  type MetricMode,
} from '../lib/populationMetrics';

// ============================================================================
// 1. GENDER PROFILE CONTROLS, LEGEND & DETAIL CARD
// ============================================================================

export const GenderFilterControls: React.FC<{
  measure: GenderMeasureId;
  onChangeMeasure: (next: GenderMeasureId) => void;
  ageBand: GenderAgeBandId;
  onChangeAgeBand: (next: GenderAgeBandId) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
}> = ({ measure, onChangeMeasure, ageBand, onChangeAgeBand, geography, onChangeGeography }) => (
  <div className="space-y-2.5">
    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Measure</span>
      <div role="group" aria-label="Gender profile measure" className="grid grid-cols-3 rounded-md bg-slate-200/75 p-0.5">
        {GENDER_MEASURES.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={measure === opt.id}
            onClick={() => onChangeMeasure(opt.id)}
            className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-pink-700 cursor-pointer ${
              measure === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.shortLabel}
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-2">
      <div>
        <label htmlFor="gender-age-select" className="mb-1 block text-[10.5px] font-semibold text-slate-700">
          Age band
        </label>
        <select
          id="gender-age-select"
          value={ageBand}
          onChange={(e) => onChangeAgeBand(e.target.value as GenderAgeBandId)}
          className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-pink-700 focus:outline-none"
        >
          {GENDER_AGE_BANDS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Geography</span>
        <div role="group" aria-label="Gender geography" className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5">
          {(['wards', 'districts'] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={geography === g}
              onClick={() => onChangeGeography(g)}
              className={`min-h-[30px] rounded px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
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
      <strong className="text-slate-700">ONS Mid-2024 MYE</strong> · Resident Female / Male split across all 20 May 2024 wards and 5 districts.
    </p>
  </div>
);

export const GenderLegend: React.FC<{
  measure: GenderMeasureId;
  ageBand: GenderAgeBandId;
  geography: GeographyMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({ measure, ageBand, geography, scale, activeValue, isActiveFillLayer, onFocusMapFill }) => {
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks = scale.bins.length ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max] : [];
  const fmt = (v: number) => (measure === 'sex_ratio' ? v.toFixed(1) : `${v.toFixed(1)}%`);
  const title = `Gender profile · ${GENDER_MEASURE_MAP[measure].shortLabel} (${GENDER_AGE_BAND_MAP[ageBand].shortLabel})`;

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">{title}</div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-pink-200 bg-pink-50 px-1.5 py-0.5 text-[10px] font-semibold text-pink-900 hover:bg-pink-100 cursor-pointer"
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
          <span key={i}>{measure === 'sex_ratio' ? t.toFixed(1) : i === breakTicks.length - 1 ? `${t.toFixed(1)}%` : t.toFixed(1)}</span>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (ONS Mid-2024)' : '5 districts (ONS Mid-2024)'}</span>
        <span className="font-mono tabular-nums">{fmt(scale.min)}–{fmt(scale.max)}</span>
      </div>
    </div>
  );
};

export const GenderDetailCard: React.FC<{ summary: GenderAreaSummary }> = ({ summary }) => (
  <div className="rounded-lg border border-pink-200/90 bg-white px-2.5 py-2.5 space-y-2">
    <div className="leading-tight">
      <div className="text-[11.5px] font-bold text-slate-900">Gender profile · {summary.name}</div>
      <div className="text-[10px] text-slate-500">
        {summary.subtitle} · {formatCount(summary.totalCount)} residents
      </div>
    </div>

    {/* Female vs Male split bar */}
    <div className="space-y-1">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div className="h-full bg-pink-600" style={{ width: `${summary.femalePct}%` }} title={`Female ${summary.femalePct.toFixed(1)}%`} />
        <div className="h-full bg-sky-600" style={{ width: `${summary.malePct}%` }} title={`Male ${summary.malePct.toFixed(1)}%`} />
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-[10.5px]">
        <div className="rounded bg-pink-50/70 px-2 py-1">
          <div className="text-[9.5px] text-pink-900">Female</div>
          <div className="font-mono font-bold text-pink-900 tabular-nums">{summary.femalePct.toFixed(1)}%</div>
          <div className="font-mono text-[9.5px] text-slate-600 tabular-nums">{formatCount(summary.femaleCount)}</div>
        </div>
        <div className="rounded bg-sky-50/70 px-2 py-1">
          <div className="text-[9.5px] text-sky-900">Male</div>
          <div className="font-mono font-bold text-sky-900 tabular-nums">{summary.malePct.toFixed(1)}%</div>
          <div className="font-mono text-[9.5px] text-slate-600 tabular-nums">{formatCount(summary.maleCount)}</div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1">
          <div className="text-[9.5px] text-slate-600">Sex ratio</div>
          <div className="font-mono font-bold text-slate-900 tabular-nums">{summary.malesPer100Females.toFixed(1)}</div>
          <div className="text-[9.5px] text-slate-500">
            {summary.oldhamRank ? `Rank #${summary.oldhamRank}/20` : 'M per 100 F'}
          </div>
        </div>
      </div>
    </div>
  </div>
);

// ============================================================================
// 2. LGBTQ+ ESTIMATES CONTROLS, LEGEND & DETAIL CARD
// ============================================================================

export const LgbtqFilterControls: React.FC<{
  domain: LgbtqDomain;
  onChangeDomain: (next: LgbtqDomain) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
  metric: MetricMode;
  onChangeMetric: (next: MetricMode) => void;
}> = ({ domain, onChangeDomain, geography, onChangeGeography, metric, onChangeMetric }) => (
  <div className="space-y-2.5">
    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Census 2021 table (ages 16+)</span>
      <div role="group" aria-label="LGBTQ+ Census domain" className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5">
        {(
          [
            { id: 'sexual_orientation', label: 'Sexual orientation' },
            { id: 'gender_identity', label: 'Gender identity' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={domain === opt.id}
            onClick={() => onChangeDomain(opt.id)}
            className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-fuchsia-700 cursor-pointer ${
              domain === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-2 gap-2">
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Geography</span>
        <div role="group" aria-label="LGBTQ+ geography" className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5">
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
        <div role="group" aria-label="LGBTQ+ display metric" className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5">
          {([
            { id: 'share', label: 'Rate %' },
            { id: 'count', label: 'Count' },
          ] as const).map((m) => (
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
      <strong className="text-slate-700">ONS Census 2021 TS077 &amp; TS078</strong> (voluntary, ages 16+) apportioned from all {OLDHAM_LGBTQ_2021_DATA.msoaCountTotal} Oldham MSOAs using official LSOA population weights.
    </p>
  </div>
);

export const LgbtqLegend: React.FC<{
  domain: LgbtqDomain;
  geography: GeographyMode;
  metric: MetricMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({ domain, geography, metric, scale, activeValue, isActiveFillLayer, onFocusMapFill }) => {
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks = scale.bins.length ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max] : [];
  const fmt = (v: number) => (metric === 'share' ? `${v.toFixed(2)}%` : Math.round(v).toLocaleString('en-GB'));
  const title =
    domain === 'sexual_orientation'
      ? 'LGBTQ+ estimates · LGB+ residents (16+, TS077)'
      : 'LGBTQ+ estimates · Gender identity diff. from birth sex (16+, TS078)';

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">{title}</div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-fuchsia-200 bg-fuchsia-50 px-1.5 py-0.5 text-[10px] font-semibold text-fuchsia-900 hover:bg-fuchsia-100 cursor-pointer"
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
            {metric === 'share' ? (i === breakTicks.length - 1 ? `${t.toFixed(1)}%` : t.toFixed(1)) : Math.round(t).toLocaleString('en-GB')}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (MSOA-apportioned)' : '5 districts (MSOA-apportioned)'}</span>
        <span className="font-mono tabular-nums">{fmt(scale.min)}–{fmt(scale.max)}</span>
      </div>
    </div>
  );
};

export const LgbtqDetailCard: React.FC<{ summary: LgbtqAreaSummary }> = ({ summary }) => {
  const [ageOpen, setAgeOpen] = useState(true);
  const isSo = summary.domain === 'sexual_orientation';
  const rmRows = isSo ? OLDHAM_LGBTQ_2021_DATA.rm177.oldhamLtla : OLDHAM_LGBTQ_2021_DATA.rm035.oldhamLtla;
  const rmEng = new Map<string, { id: string; total: number; count: number }>(
    isSo
      ? OLDHAM_LGBTQ_2021_DATA.rm177.england.map((r) => [r.id, { id: r.id, total: r.total, count: r.lgbPlus }])
      : OLDHAM_LGBTQ_2021_DATA.rm035.england.map((r) => [r.id, { id: r.id, total: r.total, count: r.differentTotal }])
  );

  return (
    <div className="rounded-lg border border-fuchsia-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11.5px] font-bold text-slate-900">
            LGBTQ+ estimates · {summary.name}
          </div>
          <div className="text-[10px] text-slate-500">
            {summary.subtitle} · {formatCount(summary.total16Plus)} aged 16+
          </div>
        </div>
        <a
          href={isSo ? OLDHAM_LGBTQ_2021_DATA.sources.onsTs077Url : OLDHAM_LGBTQ_2021_DATA.sources.onsTs078Url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-fuchsia-800 hover:underline whitespace-nowrap"
        >
          <span>{isSo ? 'TS077' : 'TS078'}</span>
          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
        <div>
          <div className="text-[10px] text-slate-500">{isSo ? 'LGB+ residents (16+)' : 'Diff. from birth sex (16+)'}</div>
          <div className="text-base font-bold text-slate-900 font-mono tabular-nums">{formatCount(summary.count)}</div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            {summary.oldhamCountRank ? `Rank #${summary.oldhamCountRank}/20` : `${summary.notAnsweredPct.toFixed(1)}% not answered`}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">Share of 16+ residents</div>
          <div className="text-base font-bold text-fuchsia-800 font-mono tabular-nums">{summary.ratePct.toFixed(2)}%</div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            Oldham {summary.oldhamBenchmarkRatePct.toFixed(2)}% · Eng {summary.englandBenchmarkRatePct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Category breakdown */}
      {isSo && summary.soBreakdown && (
        <div className="space-y-1 text-[10px]">
          {[
            { label: 'Gay or Lesbian', count: summary.soBreakdown.gayLesbian, color: '#a21caf' },
            { label: 'Bisexual', count: summary.soBreakdown.bisexual, color: '#d946ef' },
            { label: 'All other sexual orientations', count: summary.soBreakdown.other, color: '#f0abfc' },
            { label: 'Not answered (voluntary)', count: summary.soBreakdown.notAnswered, color: '#cbd5e1' },
          ].map((row) => {
            const pct = summary.total16Plus > 0 ? (row.count / summary.total16Plus) * 100 : 0;
            return (
              <div key={row.label} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-slate-700 truncate">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="truncate">{row.label}</span>
                </span>
                <span className="font-mono tabular-nums text-slate-800 whitespace-nowrap">
                  {pct.toFixed(2)}% <span className="text-slate-400">({formatCount(row.count)})</span>
                </span>
              </div>
            );
          })}
        </div>
      )}

      {!isSo && summary.giBreakdown && (
        <div className="space-y-1 text-[10px]">
          {[
            { label: 'Different (no specific identity given)', count: summary.giBreakdown.differentNoSpecific, color: '#701a75' },
            { label: 'Trans woman', count: summary.giBreakdown.transWoman, color: '#a21caf' },
            { label: 'Trans man', count: summary.giBreakdown.transMan, color: '#d946ef' },
            { label: 'All other gender identities', count: summary.giBreakdown.other, color: '#f0abfc' },
            { label: 'Not answered (voluntary)', count: summary.giBreakdown.notAnswered, color: '#cbd5e1' },
          ].map((row) => {
            const pct = summary.total16Plus > 0 ? (row.count / summary.total16Plus) * 100 : 0;
            return (
              <div key={row.label} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-slate-700 truncate">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="truncate">{row.label}</span>
                </span>
                <span className="font-mono tabular-nums text-slate-800 whitespace-nowrap">
                  {pct.toFixed(2)}% <span className="text-slate-400">({formatCount(row.count)})</span>
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Age breakdown highlighting 16–24 */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={ageOpen}
          onClick={() => setAgeOpen((p) => !p)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-fuchsia-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {ageOpen ? <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> : <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
            <span>By age band (Oldham LTLA · {isSo ? 'RM177' : 'RM035'})</span>
          </span>
        </button>
        {ageOpen && (
          <table className="mt-1.5 w-full border-collapse text-[10px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1 text-left font-semibold">Age</th>
                <th className="py-1 px-1 text-right font-semibold">Count</th>
                <th className="py-1 px-1 text-right font-semibold">Oldham</th>
                <th className="py-1 text-right font-semibold">Eng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {rmRows.map((row) => {
                const count = 'lgbPlus' in row ? row.lgbPlus : row.differentTotal;
                const oPct = row.total > 0 ? (count / row.total) * 100 : 0;
                const er = rmEng.get(row.id);
                const eCount = er ? er.count : 0;
                const ePct = er && er.total > 0 ? (eCount / er.total) * 100 : 0;
                return (
                  <tr key={row.id} className={row.id === '16-24' ? 'bg-fuchsia-50/70 font-semibold' : ''}>
                    <td className="py-1 font-sans text-slate-800">{row.label}</td>
                    <td className="py-1 px-1 text-right text-slate-700">{formatCount(count)}</td>
                    <td className="py-1 px-1 text-right font-semibold text-fuchsia-900">{oPct.toFixed(2)}%</td>
                    <td className="py-1 text-right text-slate-500">{ePct.toFixed(2)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {!isSo && (
        <p className="text-[9.5px] leading-snug text-slate-500">
          ONS classifies Census 2021 gender identity statistics as <em>Official Statistics in Development</em> (English-proficiency wording effects noted by ONS).
        </p>
      )}
    </div>
  );
};

// ============================================================================
// 3. FREE SCHOOL MEALS (FSM) CONTROLS, LEGEND & DETAIL CARD
// ============================================================================

export const FsmFilterControls: React.FC<{
  phase: FsmPhaseFilter;
  onChangePhase: (next: FsmPhaseFilter) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
  metric: MetricMode;
  onChangeMetric: (next: MetricMode) => void;
}> = ({ phase, onChangePhase, geography, onChangeGeography, metric, onChangeMetric }) => (
  <div className="space-y-2.5">
    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">School phase (DfE Jan 2026)</span>
      <div role="group" aria-label="FSM school phase" className="grid grid-cols-4 rounded-md bg-slate-200/75 p-0.5">
        {FSM_PHASE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={phase === opt.id}
            onClick={() => onChangePhase(opt.id)}
            className={`min-h-[30px] rounded px-1 text-[10.5px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-orange-700 cursor-pointer ${
              phase === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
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
        <div role="group" aria-label="FSM geography" className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5">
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
        <div role="group" aria-label="FSM display metric" className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5">
          {([
            { id: 'share', label: 'Rate %' },
            { id: 'count', label: 'Pupils' },
          ] as const).map((m) => (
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
      <strong className="text-slate-700">DfE SPC 2025/26 (Jan 2026 census)</strong> · Aggregated across 107 state-funded, special &amp; PRU schools by school location (excludes independent schools where FSM is not collected).
    </p>
  </div>
);

export const FsmLegend: React.FC<{
  phase: FsmPhaseFilter;
  geography: GeographyMode;
  metric: MetricMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({ phase, geography, metric, scale, activeValue, isActiveFillLayer, onFocusMapFill }) => {
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks = scale.bins.length ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max] : [];
  const fmt = (v: number) => (metric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toLocaleString('en-GB'));
  const phaseLabel = FSM_PHASE_OPTIONS.find((p) => p.id === phase)?.label ?? 'All schools';
  const title = `Free school meals · ${phaseLabel} (Jan 2026)`;

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">{title}</div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-orange-200 bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-900 hover:bg-orange-100 cursor-pointer"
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
            {metric === 'share' ? (i === breakTicks.length - 1 ? `${t.toFixed(1)}%` : t.toFixed(1)) : Math.round(t).toLocaleString('en-GB')}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (by school location)' : '5 districts (by school location)'}</span>
        <span className="font-mono tabular-nums">{fmt(scale.min)}–{fmt(scale.max)}</span>
      </div>
    </div>
  );
};

export const FsmDetailCard: React.FC<{
  summary: FsmAreaSummary;
  onFocusSchoolByUrn?: (urn: string) => void;
}> = ({ summary, onFocusSchoolByUrn }) => {
  const [schoolsOpen, setSchoolsOpen] = useState(false);
  const diffEng = summary.fsmRatePct - summary.englandBenchmarkRatePct;

  return (
    <div className="rounded-lg border border-orange-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11.5px] font-bold text-slate-900">Free school meals · {summary.name}</div>
          <div className="text-[10px] text-slate-500">
            {summary.subtitle} · {formatCount(summary.pupils)} pupils
          </div>
        </div>
        <a
          href={OLDHAM_FSM_2026_DATA.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-orange-800 hover:underline whitespace-nowrap"
        >
          <span>DfE SPC</span>
          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
        </a>
      </div>

      {summary.pupils === 0 ? (
        <p className="text-[10.5px] text-slate-500">
          No {FSM_PHASE_OPTIONS.find((p) => p.id === summary.phase)?.label.toLowerCase()} schools located inside this ward.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
            <div>
              <div className="text-[10px] text-slate-500">FSM-eligible pupils</div>
              <div className="text-base font-bold text-slate-900 font-mono tabular-nums">{formatCount(summary.fsmCount)}</div>
              <div className="text-[10px] text-slate-500 tabular-nums">
                {summary.oldhamCountRank ? `Rank #${summary.oldhamCountRank}/20` : `of ${formatCount(summary.pupils)} roll`}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">FSM eligibility rate</div>
              <div className="text-base font-bold text-orange-800 font-mono tabular-nums">{summary.fsmRatePct.toFixed(1)}%</div>
              <div className="text-[10px] text-slate-500 tabular-nums">
                {diffEng >= 0 ? '+' : ''}{diffEng.toFixed(1)}pp vs Eng ({summary.englandBenchmarkRatePct.toFixed(1)}%)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
            <div className="rounded bg-slate-50 px-2 py-1">
              <div className="text-[9.5px] text-slate-500">Primary</div>
              <div className="font-mono font-bold text-slate-900 tabular-nums">
                {summary.primaryPct !== null ? `${summary.primaryPct.toFixed(1)}%` : '—'}
              </div>
            </div>
            <div className="rounded bg-slate-50 px-2 py-1">
              <div className="text-[9.5px] text-slate-500">Secondary</div>
              <div className="font-mono font-bold text-slate-900 tabular-nums">
                {summary.secondaryPct !== null ? `${summary.secondaryPct.toFixed(1)}%` : '—'}
              </div>
            </div>
            <div className="rounded bg-slate-50 px-2 py-1">
              <div className="text-[9.5px] text-slate-500">Special/AP</div>
              <div className="font-mono font-bold text-slate-900 tabular-nums">
                {summary.specialApPct !== null ? `${summary.specialApPct.toFixed(1)}%` : '—'}
              </div>
            </div>
          </div>

          {summary.schools.length > 0 && (
            <div className="border-t border-slate-100 pt-2">
              <button
                type="button"
                aria-expanded={schoolsOpen}
                onClick={() => setSchoolsOpen((p) => !p)}
                className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-orange-800 cursor-pointer"
              >
                <span className="flex items-center gap-1">
                  {schoolsOpen ? <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> : <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                  <span>Schools in {summary.name} ({summary.schools.length})</span>
                </span>
                <span className="text-[10px] font-normal text-slate-500">Highest FSM %</span>
              </button>
              {schoolsOpen && (
                <div className="mt-1.5 max-h-44 overflow-y-auto divide-y divide-slate-100 rounded border border-slate-100">
                  {summary.schools.slice(0, 20).map((sch) => (
                    <div key={sch.urn} className="flex items-center justify-between gap-2 px-2 py-1.5 text-[10px] hover:bg-slate-50">
                      <div className="min-w-0 flex-1">
                        {onFocusSchoolByUrn ? (
                          <button
                            type="button"
                            onClick={() => onFocusSchoolByUrn(sch.urn)}
                            className="block max-w-full truncate text-left font-medium text-slate-900 hover:text-orange-800 hover:underline cursor-pointer"
                          >
                            {sch.schoolName}
                          </button>
                        ) : (
                          <div className="truncate font-medium text-slate-900">{sch.schoolName}</div>
                        )}
                        <div className="truncate text-[9.5px] text-slate-500">
                          {sch.phaseLabel} · {formatCount(sch.pupils)} pupils
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono tabular-nums">
                        <div className="font-semibold text-orange-900">{sch.fsmPct.toFixed(1)}%</div>
                        <div className="text-[9.5px] text-slate-500">{formatCount(sch.fsm)} FSM</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ============================================================================
// 4. EARLY HELP & CSC (DfE CIN 2024/25 + CLA 2025/26 + Family Hubs on Map)
// ============================================================================

export const EarlyHelpCscLegend: React.FC = () => (
  <div className="space-y-1 text-[10.5px]">
    <div className="font-semibold text-slate-700">Early Help &amp; CSC access hubs ({OLDHAM_EARLY_HELP_CSC_DATA.earlyHelpHubs.length} sites)</div>
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600">
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 border border-white shadow-xs" />
        Best Start Family Hubs (5)
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full bg-cyan-600 border border-white shadow-xs" />
        District Hubs (3)
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-600 border border-white shadow-xs" />
        MASH Front Door (1)
      </span>
    </div>
  </div>
);

export const EarlyHelpCscDetailCard: React.FC<{
  onFocusHub?: (hub: EarlyHelpHubSite) => void;
}> = ({ onFocusHub }) => {
  const [factorsOpen, setFactorsOpen] = useState(true);
  const [hubsOpen, setHubsOpen] = useState(false);
  const d = OLDHAM_EARLY_HELP_CSC_DATA;
  const cinO = d.cin.oldham;
  const cinE = d.cin.england;
  const claO = d.cla.oldham;
  const claE = d.cla.england;
  const clO = d.careLeavers19to21.oldham;
  const clE = d.careLeavers19to21.england;

  return (
    <div className="rounded-lg border border-emerald-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11.5px] font-bold text-slate-900">Early Help &amp; CSC · Oldham Borough</div>
          <div className="text-[10px] text-slate-500">
            DfE statutory returns (CIN 2024/25 · CLA 2025/26) + 9 Early Help hubs
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-[10px] font-semibold">
          <a href={d.sources.dfeCinUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-800 hover:underline">
            CIN
          </a>
          <span className="text-slate-300">·</span>
          <a href={d.sources.dfeClaUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-800 hover:underline">
            CLA
          </a>
        </div>
      </div>

      {/* 4 Statutory Headline KPIs (Oldham vs England per 10,000) */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">Children in Need (31 Mar 25)</div>
          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
            {formatCount(cinO.cinAt31March ?? 0)}
          </div>
          <div className="font-mono text-[9.5px] text-emerald-800 tabular-nums">
            {cinO.cinRatePer10k}/10k <span className="text-slate-400">(Eng {cinE.cinRatePer10k})</span>
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">Child Protection Plans</div>
          <div className="font-mono text-sm font-bold text-rose-800 tabular-nums">
            {formatCount(cinO.cppAt31March ?? 0)}
          </div>
          <div className="font-mono text-[9.5px] text-rose-700 tabular-nums">
            {cinO.cppRatePer10k}/10k <span className="text-slate-400">(Eng {cinE.cppRatePer10k})</span>
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">Looked After (31 Mar 26)</div>
          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
            {formatCount(claO.claAt31 ?? 0)}
          </div>
          <div className="font-mono text-[9.5px] text-emerald-800 tabular-nums">
            {claO.claRatePer10k}/10k <span className="text-slate-400">(Eng {claE.claRatePer10k})</span>
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500">Referrals (2024/25)</div>
          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
            {formatCount(cinO.referrals ?? 0)}
          </div>
          <div className="font-mono text-[9.5px] text-slate-600 tabular-nums">
            {cinO.rereferralPct}% re-ref · {cinO.notInNeedStepDownPct}% step-down
          </div>
        </div>
      </div>

      {/* Early Help Front Door & Youth Cohort Strip */}
      <div className="rounded bg-emerald-50/70 border border-emerald-200/60 px-2 py-1.5 text-[10px] text-slate-700 space-y-0.5">
        <div>
          <strong className="text-emerald-950">Front door &amp; Early Help interface:</strong>{' '}
          <span className="font-mono font-semibold">{formatCount(cinO.notInNeedStepDown ?? 0)}</span> referrals assessed not statutory CIN (potential Early Help step-down),{' '}
          <span className="font-mono font-semibold">{formatCount(cinO.section47Enquiries ?? 0)}</span> S47 enquiries,{' '}
          <span className="font-mono font-semibold">{formatCount(cinO.icpcs ?? 0)}</span> ICPCs.
        </div>
        <div>
          <strong className="text-emerald-950">Young Futures cohort (CLA 2026):</strong>{' '}
          <span className="font-mono font-semibold">251</span> aged 10–15 (40%) &amp;{' '}
          <span className="font-mono font-semibold">122</span> aged 16+ (20%) ·{' '}
          <strong className="text-emerald-950">Care leavers 19–21:</strong>{' '}
          <span className="font-mono font-semibold">{clO.total}</span> ({clO.inTouchPct}% in touch, {clO.suitableAccomPct}% suitable accom, {clO.neetPct}% NEET vs {clE.neetPct}% Eng).
        </div>
      </div>

      {/* Top Assessment Factors (2024/25) */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={factorsOpen}
          onClick={() => setFactorsOpen((p) => !p)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-emerald-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {factorsOpen ? <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> : <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
            <span>Top factors at CSC assessment (2024/25)</span>
          </span>
          <span className="text-[9.5px] font-mono text-slate-400">{formatCount(d.cinEpisodesWithFactor)} eps</span>
        </button>
        {factorsOpen && (
          <div className="mt-1.5 space-y-1">
            {d.topAssessmentFactors.slice(0, 9).map((f) => (
              <div key={f.id} className="grid grid-cols-[minmax(0,1fr)_42px_auto] items-center gap-2 text-[10px]">
                <span className="truncate text-slate-700">{f.label}</span>
                <div className="h-1.5 overflow-hidden rounded-xs bg-slate-100">
                  <div className="h-full rounded-xs bg-emerald-600" style={{ width: `${Math.min(100, f.pctOfAssessed * 2)}%` }} />
                </div>
                <span className="font-mono tabular-nums text-right text-slate-800 whitespace-nowrap">
                  {formatCount(f.count)} <span className="text-slate-400">({f.pctOfAssessed}%)</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clickable Family Hubs & Early Help Sites */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={hubsOpen}
          onClick={() => setHubsOpen((p) => !p)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-emerald-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {hubsOpen ? <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> : <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
            <span>Family Hubs &amp; Early Help access points ({d.earlyHelpHubs.length})</span>
          </span>
        </button>
        {hubsOpen && (
          <div className="mt-1.5 max-h-40 overflow-y-auto divide-y divide-slate-100 rounded border border-slate-100">
            {d.earlyHelpHubs.map((hub) => (
              <button
                key={hub.id}
                type="button"
                onClick={() => onFocusHub?.(hub)}
                className="flex w-full items-start justify-between gap-2 px-2 py-1.5 text-left text-[10px] hover:bg-slate-50 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-medium text-slate-900 truncate flex items-center gap-1">
                    <MapPin className="h-2.5 w-2.5 shrink-0 text-emerald-700" />
                    <span className="truncate">{hub.name}</span>
                  </div>
                  <div className="text-[9.5px] text-slate-500 truncate">{hub.district} · {hub.postcode}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-[9.5px] leading-snug text-slate-500 border-t border-slate-100 pt-1.5">
        <strong className="text-slate-700">BI governance note:</strong> Ward-level CSC &amp; Early Help caseloads are disclosure-controlled and require an internal Oldham Council BI extract; map pins show public Family Hubs &amp; District Early Help access locations.
      </p>
    </div>
  );
};

import {
  OLDHAM_FSM_2026_DATA,
  type SchoolFsmRow,
} from '../data/oldhamFsm2026Data';
import {
  OLDHAM_LGBTQ_2021_DATA,
  type GenderIdentityCounts,
  type SexualOrientationCounts,
} from '../data/oldhamLgbtq2021Data';
import {
  DISTRICTS_BY_NAME,
  WARDS,
  WARDS_BY_CODE,
  type ChoroplethScale,
  type DistrictName,
  type MetricMode,
} from './populationMetrics';

// ============================================================================
// 1. GENDER PROFILE (ONS Mid-2024 MYE · Female / Male split across 20 wards)
// ============================================================================

export type GenderMeasureId = 'female_share' | 'male_share' | 'sex_ratio';
export type GenderAgeBandId = 'all' | '10-18' | '10-25' | '16-24' | '8-25';

export interface GenderMeasureConfig {
  id: GenderMeasureId;
  label: string;
  shortLabel: string;
  unit: '%' | 'per 100 F';
}

export interface GenderAgeBandConfig {
  id: GenderAgeBandId;
  label: string;
  shortLabel: string;
  minAge?: number;
  maxAge?: number;
}

export const GENDER_MEASURES: readonly GenderMeasureConfig[] = [
  { id: 'female_share', label: 'Female share (%)', shortLabel: 'Female %', unit: '%' },
  { id: 'male_share', label: 'Male share (%)', shortLabel: 'Male %', unit: '%' },
  {
    id: 'sex_ratio',
    label: 'Sex ratio (males per 100 females)',
    shortLabel: 'M per 100 F',
    unit: 'per 100 F',
  },
] as const;

export const GENDER_MEASURE_MAP: Record<GenderMeasureId, GenderMeasureConfig> =
  GENDER_MEASURES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<GenderMeasureId, GenderMeasureConfig>
  );

export const GENDER_AGE_BANDS: readonly GenderAgeBandConfig[] = [
  { id: 'all', label: 'All ages', shortLabel: 'All ages' },
  { id: '10-18', label: 'Ages 10–18 (Young Futures core)', shortLabel: '10–18', minAge: 10, maxAge: 18 },
  { id: '10-25', label: 'Ages 10–25 (incl. SEND)', shortLabel: '10–25', minAge: 10, maxAge: 25 },
  { id: '16-24', label: 'Ages 16–24 (Youth transition)', shortLabel: '16–24', minAge: 16, maxAge: 24 },
  { id: '8-25', label: 'Ages 8–25 (Extended youth)', shortLabel: '8–25', minAge: 8, maxAge: 25 },
] as const;

export const GENDER_AGE_BAND_MAP: Record<GenderAgeBandId, GenderAgeBandConfig> =
  GENDER_AGE_BANDS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<GenderAgeBandId, GenderAgeBandConfig>
  );

export const GENDER_FEMALE_COLORS = ['#fce7f3', '#f9a8d4', '#ec4899', '#be185d', '#831843'] as const;
export const GENDER_MALE_COLORS = ['#e0f2fe', '#7dd3fc', '#0ea5e9', '#0369a1', '#0c4a6e'] as const;
export const GENDER_RATIO_COLORS = ['#be185d', '#f472b6', '#e2e8f0', '#38bdf8', '#0369a1'] as const;

export interface GenderAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  ageBand: GenderAgeBandId;
  measure: GenderMeasureId;
  femaleCount: number;
  maleCount: number;
  totalCount: number;
  femalePct: number;
  malePct: number;
  malesPer100Females: number;
  /** Value plotted for the active measure */
  value: number;
  oldhamBenchmarkValue: number;
  oldhamRank?: number;
}

/** Sums single-year age counts in WardRecord.male/female arrays (index 0 = all ages, index 1..18 = ages 8..25). */
function sumAges(arr: number[], minAge: number, maxAge: number): number {
  const startIdx = Math.max(1, minAge - 7);
  const endIdx = Math.min(arr.length - 1, maxAge - 7);
  let total = 0;
  for (let i = startIdx; i <= endIdx; i++) {
    total += arr[i] ?? 0;
  }
  return total;
}

function getWardGenderCounts(wardCode: string, ageBand: GenderAgeBandId): { female: number; male: number } {
  const w = WARDS_BY_CODE[wardCode];
  if (!w) return { female: 0, male: 0 };
  const cfg = GENDER_AGE_BAND_MAP[ageBand];
  if (cfg.minAge === undefined || cfg.maxAge === undefined) {
    return { female: w.female[0] ?? 0, male: w.male[0] ?? 0 };
  }
  return {
    female: sumAges(w.female, cfg.minAge, cfg.maxAge),
    male: sumAges(w.male, cfg.minAge, cfg.maxAge),
  };
}

function calcGenderMeasureValue(female: number, male: number, measure: GenderMeasureId): number {
  const total = female + male;
  if (total <= 0) return 0;
  if (measure === 'female_share') return (female / total) * 100;
  if (measure === 'male_share') return (male / total) * 100;
  return female > 0 ? (male / female) * 100 : 0;
}

export function getGenderBoroughSummary(
  ageBand: GenderAgeBandId,
  measure: GenderMeasureId
): GenderAreaSummary {
  let female = 0;
  let male = 0;
  for (const w of WARDS) {
    const c = getWardGenderCounts(w.wardCode, ageBand);
    female += c.female;
    male += c.male;
  }
  const total = female + male;
  const val = calcGenderMeasureValue(female, male, measure);
  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: `ONS Mid-2024 MYE · ${GENDER_AGE_BAND_MAP[ageBand].label}`,
    geography: 'borough',
    ageBand,
    measure,
    femaleCount: female,
    maleCount: male,
    totalCount: total,
    femalePct: total > 0 ? (female / total) * 100 : 0,
    malePct: total > 0 ? (male / total) * 100 : 0,
    malesPer100Females: female > 0 ? (male / female) * 100 : 0,
    value: val,
    oldhamBenchmarkValue: val,
  };
}

export function getGenderWardSummary(
  wardCode: string,
  ageBand: GenderAgeBandId,
  measure: GenderMeasureId
): GenderAreaSummary | null {
  const w = WARDS_BY_CODE[wardCode];
  if (!w) return null;
  const { female, male } = getWardGenderCounts(wardCode, ageBand);
  const total = female + male;
  const val = calcGenderMeasureValue(female, male, measure);
  const borough = getGenderBoroughSummary(ageBand, measure);

  const ranked = WARDS.map((item) => {
    const c = getWardGenderCounts(item.wardCode, ageBand);
    return { wardCode: item.wardCode, val: calcGenderMeasureValue(c.female, c.male, measure) };
  }).sort((a, b) => b.val - a.val);
  const oldhamRank = ranked.findIndex((r) => r.wardCode === wardCode) + 1;

  return {
    id: w.wardCode,
    name: w.wardName,
    subtitle: `${w.district} District · ${GENDER_AGE_BAND_MAP[ageBand].shortLabel}`,
    geography: 'ward',
    wardCode: w.wardCode,
    district: w.district,
    ageBand,
    measure,
    femaleCount: female,
    maleCount: male,
    totalCount: total,
    femalePct: total > 0 ? (female / total) * 100 : 0,
    malePct: total > 0 ? (male / total) * 100 : 0,
    malesPer100Females: female > 0 ? (male / female) * 100 : 0,
    value: val,
    oldhamBenchmarkValue: borough.value,
    oldhamRank,
  };
}

export function getGenderDistrictSummary(
  districtName: DistrictName,
  ageBand: GenderAgeBandId,
  measure: GenderMeasureId
): GenderAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;
  let female = 0;
  let male = 0;
  for (const wc of dist.wardCodes) {
    const c = getWardGenderCounts(wc, ageBand);
    female += c.female;
    male += c.male;
  }
  const total = female + male;
  const val = calcGenderMeasureValue(female, male, measure);
  const borough = getGenderBoroughSummary(ageBand, measure);

  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${dist.wardCodes.length} wards · ${GENDER_AGE_BAND_MAP[ageBand].shortLabel}`,
    geography: 'district',
    district: districtName,
    ageBand,
    measure,
    femaleCount: female,
    maleCount: male,
    totalCount: total,
    femalePct: total > 0 ? (female / total) * 100 : 0,
    malePct: total > 0 ? (male / total) * 100 : 0,
    malesPer100Females: female > 0 ? (male / female) * 100 : 0,
    value: val,
    oldhamBenchmarkValue: borough.value,
  };
}

export function buildGenderChoroplethScale(
  values: number[],
  measure: GenderMeasureId
): ChoroplethScale {
  const palette =
    measure === 'female_share'
      ? GENDER_FEMALE_COLORS
      : measure === 'male_share'
        ? GENDER_MALE_COLORS
        : GENDER_RATIO_COLORS;
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;
  const range = max - min;
  const step = range / palette.length;

  const fmt = (v: number) =>
    measure === 'sex_ratio' ? v.toFixed(1) : `${v.toFixed(1)}%`;

  const bins = palette.map((color, idx) => {
    const binMin = min + step * idx;
    const binMax = idx === palette.length - 1 ? max : min + step * (idx + 1);
    return { min: binMin, max: binMax, color, label: `${fmt(binMin)} – ${fmt(binMax)}` };
  });

  const getColor = (value: number): string => {
    if (!Number.isFinite(value) || range <= 0) return palette[2];
    const normalized = Math.max(0, Math.min(0.999999, (value - min) / range));
    return palette[Math.floor(normalized * palette.length)];
  };

  return { min, max, bins, getColor };
}

// ============================================================================
// 2. LGBTQ+ ESTIMATES (ONS Census 2021 TS077 Sexual Orientation & TS078 Gender Identity)
// ============================================================================

export type LgbtqDomain = 'sexual_orientation' | 'gender_identity';

export const LGBTQ_CHOROPLETH_COLORS = [
  '#fae8ff',
  '#f0abfc',
  '#d946ef',
  '#a21caf',
  '#701a75',
] as const;

export interface LgbtqAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  domain: LgbtqDomain;
  total16Plus: number;
  /** Primary numerator: LGB+ count (for TS077) or Gender identity different from sex at birth (for TS078) */
  count: number;
  ratePct: number;
  notAnsweredCount: number;
  notAnsweredPct: number;
  oldhamBenchmarkRatePct: number;
  englandBenchmarkRatePct: number;
  oldhamRateRank?: number;
  oldhamCountRank?: number;
  soBreakdown?: SexualOrientationCounts;
  giBreakdown?: GenderIdentityCounts;
}

function getLgbtqRatesFromSo(rec: SexualOrientationCounts) {
  return {
    count: rec.lgbPlus,
    ratePct: rec.total > 0 ? (rec.lgbPlus / rec.total) * 100 : 0,
    notAnsweredPct: rec.total > 0 ? (rec.notAnswered / rec.total) * 100 : 0,
  };
}

function getLgbtqRatesFromGi(rec: GenderIdentityCounts) {
  return {
    count: rec.differentTotal,
    ratePct: rec.total > 0 ? (rec.differentTotal / rec.total) * 100 : 0,
    notAnsweredPct: rec.total > 0 ? (rec.notAnswered / rec.total) * 100 : 0,
  };
}

export function getLgbtqBoroughSummary(domain: LgbtqDomain): LgbtqAreaSummary {
  if (domain === 'sexual_orientation') {
    const o = OLDHAM_LGBTQ_2021_DATA.ts077.oldhamLtla;
    const e = OLDHAM_LGBTQ_2021_DATA.ts077.england;
    const or = getLgbtqRatesFromSo(o);
    const er = getLgbtqRatesFromSo(e);
    return {
      id: 'oldham-borough',
      name: 'Oldham Borough',
      subtitle: 'ONS Census 2021 TS077 · Residents aged 16+ · LA E08000004',
      geography: 'borough',
      domain,
      total16Plus: o.total,
      count: or.count,
      ratePct: or.ratePct,
      notAnsweredCount: o.notAnswered,
      notAnsweredPct: or.notAnsweredPct,
      oldhamBenchmarkRatePct: or.ratePct,
      englandBenchmarkRatePct: er.ratePct,
      soBreakdown: o,
    };
  }
  const o = OLDHAM_LGBTQ_2021_DATA.ts078.oldhamLtla;
  const e = OLDHAM_LGBTQ_2021_DATA.ts078.england;
  const or = getLgbtqRatesFromGi(o);
  const er = getLgbtqRatesFromGi(e);
  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: 'ONS Census 2021 TS078 · Residents aged 16+ · Official Stats in Development',
    geography: 'borough',
    domain,
    total16Plus: o.total,
    count: or.count,
    ratePct: or.ratePct,
    notAnsweredCount: o.notAnswered,
    notAnsweredPct: or.notAnsweredPct,
    oldhamBenchmarkRatePct: or.ratePct,
    englandBenchmarkRatePct: er.ratePct,
    giBreakdown: o,
  };
}

export function getLgbtqWardSummary(
  wardCode: string,
  domain: LgbtqDomain
): LgbtqAreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  if (!ward) return null;
  const borough = getLgbtqBoroughSummary(domain);

  if (domain === 'sexual_orientation') {
    const rec = OLDHAM_LGBTQ_2021_DATA.ts077.byWard[wardCode];
    if (!rec) return null;
    const r = getLgbtqRatesFromSo(rec);
    const all = WARDS.map((w) => {
      const wr = OLDHAM_LGBTQ_2021_DATA.ts077.byWard[w.wardCode];
      const rr = wr ? getLgbtqRatesFromSo(wr) : { count: 0, ratePct: 0 };
      return { wardCode: w.wardCode, count: rr.count, ratePct: rr.ratePct };
    });
    return {
      id: ward.wardCode,
      name: ward.wardName,
      subtitle: `${ward.district} District · MSOA-apportioned (${rec.msoaCount} MSOAs)`,
      geography: 'ward',
      wardCode: ward.wardCode,
      district: ward.district,
      domain,
      total16Plus: rec.total,
      count: r.count,
      ratePct: r.ratePct,
      notAnsweredCount: rec.notAnswered,
      notAnsweredPct: r.notAnsweredPct,
      oldhamBenchmarkRatePct: borough.oldhamBenchmarkRatePct,
      englandBenchmarkRatePct: borough.englandBenchmarkRatePct,
      oldhamRateRank: [...all].sort((a, b) => b.ratePct - a.ratePct).findIndex((x) => x.wardCode === wardCode) + 1,
      oldhamCountRank: [...all].sort((a, b) => b.count - a.count).findIndex((x) => x.wardCode === wardCode) + 1,
      soBreakdown: rec,
    };
  }

  const rec = OLDHAM_LGBTQ_2021_DATA.ts078.byWard[wardCode];
  if (!rec) return null;
  const r = getLgbtqRatesFromGi(rec);
  const all = WARDS.map((w) => {
    const wr = OLDHAM_LGBTQ_2021_DATA.ts078.byWard[w.wardCode];
    const rr = wr ? getLgbtqRatesFromGi(wr) : { count: 0, ratePct: 0 };
    return { wardCode: w.wardCode, count: rr.count, ratePct: rr.ratePct };
  });
  return {
    id: ward.wardCode,
    name: ward.wardName,
    subtitle: `${ward.district} District · MSOA-apportioned (${rec.msoaCount} MSOAs)`,
    geography: 'ward',
    wardCode: ward.wardCode,
    district: ward.district,
    domain,
    total16Plus: rec.total,
    count: r.count,
    ratePct: r.ratePct,
    notAnsweredCount: rec.notAnswered,
    notAnsweredPct: r.notAnsweredPct,
    oldhamBenchmarkRatePct: borough.oldhamBenchmarkRatePct,
    englandBenchmarkRatePct: borough.englandBenchmarkRatePct,
    oldhamRateRank: [...all].sort((a, b) => b.ratePct - a.ratePct).findIndex((x) => x.wardCode === wardCode) + 1,
    oldhamCountRank: [...all].sort((a, b) => b.count - a.count).findIndex((x) => x.wardCode === wardCode) + 1,
    giBreakdown: rec,
  };
}

export function getLgbtqDistrictSummary(
  districtName: DistrictName,
  domain: LgbtqDomain
): LgbtqAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;
  const borough = getLgbtqBoroughSummary(domain);

  if (domain === 'sexual_orientation') {
    const agg: SexualOrientationCounts = {
      total: 0,
      straight: 0,
      gayLesbian: 0,
      bisexual: 0,
      other: 0,
      notAnswered: 0,
      lgbPlus: 0,
    };
    for (const wc of dist.wardCodes) {
      const rec = OLDHAM_LGBTQ_2021_DATA.ts077.byWard[wc];
      if (!rec) continue;
      agg.total += rec.total;
      agg.straight += rec.straight;
      agg.gayLesbian += rec.gayLesbian;
      agg.bisexual += rec.bisexual;
      agg.other += rec.other;
      agg.notAnswered += rec.notAnswered;
      agg.lgbPlus += rec.lgbPlus;
    }
    const r = getLgbtqRatesFromSo(agg);
    return {
      id: districtName,
      name: `${districtName} District`,
      subtitle: `${dist.wardCodes.length} wards · MSOA-apportioned (ages 16+)`,
      geography: 'district',
      district: districtName,
      domain,
      total16Plus: agg.total,
      count: r.count,
      ratePct: r.ratePct,
      notAnsweredCount: agg.notAnswered,
      notAnsweredPct: r.notAnsweredPct,
      oldhamBenchmarkRatePct: borough.oldhamBenchmarkRatePct,
      englandBenchmarkRatePct: borough.englandBenchmarkRatePct,
      soBreakdown: agg,
    };
  }

  const agg: GenderIdentityCounts = {
    total: 0,
    sameAsBirth: 0,
    differentTotal: 0,
    differentNoSpecific: 0,
    transWoman: 0,
    transMan: 0,
    other: 0,
    notAnswered: 0,
  };
  for (const wc of dist.wardCodes) {
    const rec = OLDHAM_LGBTQ_2021_DATA.ts078.byWard[wc];
    if (!rec) continue;
    agg.total += rec.total;
    agg.sameAsBirth += rec.sameAsBirth;
    agg.differentTotal += rec.differentTotal;
    agg.differentNoSpecific += rec.differentNoSpecific;
    agg.transWoman += rec.transWoman;
    agg.transMan += rec.transMan;
    agg.other += rec.other;
    agg.notAnswered += rec.notAnswered;
  }
  const r = getLgbtqRatesFromGi(agg);
  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${dist.wardCodes.length} wards · MSOA-apportioned (ages 16+)`,
    geography: 'district',
    district: districtName,
    domain,
    total16Plus: agg.total,
    count: r.count,
    ratePct: r.ratePct,
    notAnsweredCount: agg.notAnswered,
    notAnsweredPct: r.notAnsweredPct,
    oldhamBenchmarkRatePct: borough.oldhamBenchmarkRatePct,
    englandBenchmarkRatePct: borough.englandBenchmarkRatePct,
    giBreakdown: agg,
  };
}

export function buildLgbtqChoroplethScale(
  values: number[],
  metric: MetricMode
): ChoroplethScale {
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;
  const range = max - min;
  const step = range / LGBTQ_CHOROPLETH_COLORS.length;
  const fmt = (v: number) =>
    metric === 'share' ? `${v.toFixed(2)}%` : Math.round(v).toLocaleString('en-GB');

  const bins = LGBTQ_CHOROPLETH_COLORS.map((color, idx) => {
    const binMin = min + step * idx;
    const binMax = idx === LGBTQ_CHOROPLETH_COLORS.length - 1 ? max : min + step * (idx + 1);
    return { min: binMin, max: binMax, color, label: `${fmt(binMin)} – ${fmt(binMax)}` };
  });

  const getColor = (value: number): string => {
    if (!Number.isFinite(value) || range <= 0) return LGBTQ_CHOROPLETH_COLORS[2];
    const normalized = Math.max(0, Math.min(0.999999, (value - min) / range));
    return LGBTQ_CHOROPLETH_COLORS[Math.floor(normalized * LGBTQ_CHOROPLETH_COLORS.length)];
  };

  return { min, max, bins, getColor };
}

// ============================================================================
// 3. FREE SCHOOL MEALS (DfE Jan 2026 School Census · SPC 2025/26)
// ============================================================================

export type FsmPhaseFilter = 'all' | 'primary' | 'secondary' | 'special_ap';

export const FSM_PHASE_OPTIONS: readonly { id: FsmPhaseFilter; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'All state schools', shortLabel: 'All' },
  { id: 'primary', label: 'Primary', shortLabel: 'Primary' },
  { id: 'secondary', label: 'Secondary', shortLabel: 'Secondary' },
  { id: 'special_ap', label: 'Special & AP', shortLabel: 'Special/AP' },
] as const;

export const FSM_CHOROPLETH_COLORS = [
  '#ffedd5',
  '#fdba74',
  '#f97316',
  '#c2410c',
  '#7c2d12',
] as const;

export interface FsmAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  phase: FsmPhaseFilter;
  schoolCount: number;
  pupils: number;
  fsmCount: number;
  fsmRatePct: number;
  oldhamBenchmarkRatePct: number;
  englandBenchmarkRatePct: number;
  oldhamRateRank?: number;
  oldhamCountRank?: number;
  primaryPct: number | null;
  secondaryPct: number | null;
  specialApPct: number | null;
  schools: readonly SchoolFsmRow[];
}

function getPhasePair(
  rec: {
    pupils: number;
    fsm: number;
    fsmReportedSchools?: number;
    primary: { schools?: number; pupils: number; fsm: number };
    secondary: { schools?: number; pupils: number; fsm: number };
    special_ap: { schools?: number; pupils: number; fsm: number };
  },
  phase: FsmPhaseFilter
) {
  if (phase === 'all') {
    return {
      pupils: rec.pupils,
      fsm: rec.fsm,
      schools: rec.fsmReportedSchools ?? 0,
    };
  }
  const p = rec[phase];
  return { pupils: p.pupils, fsm: p.fsm, schools: p.schools ?? 0 };
}

function getEnglandFsmRate(phase: FsmPhaseFilter): number {
  const e = OLDHAM_FSM_2026_DATA.england;
  const pair = phase === 'all' ? { pupils: e.pupils, fsm: e.fsm } : e[phase];
  return pair.pupils > 0 ? (pair.fsm / pair.pupils) * 100 : 0;
}

function getOldhamFsmRate(phase: FsmPhaseFilter): number {
  const o = OLDHAM_FSM_2026_DATA.oldhamBorough;
  const pair = phase === 'all' ? { pupils: o.pupils, fsm: o.fsm } : o[phase];
  return pair.pupils > 0 ? (pair.fsm / pair.pupils) * 100 : 0;
}

export function getFsmBoroughSummary(phase: FsmPhaseFilter): FsmAreaSummary {
  const o = OLDHAM_FSM_2026_DATA.oldhamBorough;
  const pair = getPhasePair(o, phase);
  const ratePct = pair.pupils > 0 ? (pair.fsm / pair.pupils) * 100 : 0;
  const allSchools = Object.values(OLDHAM_FSM_2026_DATA.byWard)
    .flatMap((w) => w.schoolList)
    .filter((s) => phase === 'all' || s.phase === phase)
    .sort((a, b) => b.fsmPct - a.fsmPct || b.fsm - a.fsm);

  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: `DfE Jan 2026 · ${pair.schools} state/special/AP schools`,
    geography: 'borough',
    phase,
    schoolCount: pair.schools,
    pupils: pair.pupils,
    fsmCount: pair.fsm,
    fsmRatePct: ratePct,
    oldhamBenchmarkRatePct: ratePct,
    englandBenchmarkRatePct: getEnglandFsmRate(phase),
    primaryPct: o.primary.pupils > 0 ? (o.primary.fsm / o.primary.pupils) * 100 : null,
    secondaryPct: o.secondary.pupils > 0 ? (o.secondary.fsm / o.secondary.pupils) * 100 : null,
    specialApPct: o.special_ap.pupils > 0 ? (o.special_ap.fsm / o.special_ap.pupils) * 100 : null,
    schools: allSchools,
  };
}

export function getFsmWardSummary(
  wardCode: string,
  phase: FsmPhaseFilter
): FsmAreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  const rec = OLDHAM_FSM_2026_DATA.byWard[wardCode];
  if (!ward || !rec) return null;

  const pair = getPhasePair(rec, phase);
  const ratePct = pair.pupils > 0 ? (pair.fsm / pair.pupils) * 100 : 0;
  const allWards = WARDS.map((w) => {
    const r = OLDHAM_FSM_2026_DATA.byWard[w.wardCode];
    const p = r ? getPhasePair(r, phase) : { pupils: 0, fsm: 0 };
    return {
      wardCode: w.wardCode,
      count: p.fsm,
      ratePct: p.pupils > 0 ? (p.fsm / p.pupils) * 100 : -1,
    };
  });

  const schools = rec.schoolList.filter((s) => phase === 'all' || s.phase === phase);

  return {
    id: ward.wardCode,
    name: ward.wardName,
    subtitle: `${ward.district} District · ${pair.schools} school${pair.schools === 1 ? '' : 's'} in ward`,
    geography: 'ward',
    wardCode: ward.wardCode,
    district: ward.district,
    phase,
    schoolCount: pair.schools,
    pupils: pair.pupils,
    fsmCount: pair.fsm,
    fsmRatePct: ratePct,
    oldhamBenchmarkRatePct: getOldhamFsmRate(phase),
    englandBenchmarkRatePct: getEnglandFsmRate(phase),
    oldhamRateRank:
      pair.pupils > 0
        ? [...allWards].sort((a, b) => b.ratePct - a.ratePct).findIndex((x) => x.wardCode === wardCode) + 1
        : undefined,
    oldhamCountRank:
      pair.pupils > 0
        ? [...allWards].sort((a, b) => b.count - a.count).findIndex((x) => x.wardCode === wardCode) + 1
        : undefined,
    primaryPct: rec.primary.pupils > 0 ? (rec.primary.fsm / rec.primary.pupils) * 100 : null,
    secondaryPct: rec.secondary.pupils > 0 ? (rec.secondary.fsm / rec.secondary.pupils) * 100 : null,
    specialApPct: rec.special_ap.pupils > 0 ? (rec.special_ap.fsm / rec.special_ap.pupils) * 100 : null,
    schools,
  };
}

export function getFsmDistrictSummary(
  districtName: DistrictName,
  phase: FsmPhaseFilter
): FsmAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;

  let schools = 0;
  let pupils = 0;
  let fsm = 0;
  let priP = 0, priF = 0, secP = 0, secF = 0, spP = 0, spF = 0;
  const list: SchoolFsmRow[] = [];

  for (const wc of dist.wardCodes) {
    const rec = OLDHAM_FSM_2026_DATA.byWard[wc];
    if (!rec) continue;
    const p = getPhasePair(rec, phase);
    schools += p.schools;
    pupils += p.pupils;
    fsm += p.fsm;
    priP += rec.primary.pupils; priF += rec.primary.fsm;
    secP += rec.secondary.pupils; secF += rec.secondary.fsm;
    spP += rec.special_ap.pupils; spF += rec.special_ap.fsm;
    list.push(...rec.schoolList.filter((s) => phase === 'all' || s.phase === phase));
  }
  list.sort((a, b) => b.fsmPct - a.fsmPct || b.fsm - a.fsm);

  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${dist.wardCodes.length} wards · ${schools} schools in district`,
    geography: 'district',
    district: districtName,
    phase,
    schoolCount: schools,
    pupils,
    fsmCount: fsm,
    fsmRatePct: pupils > 0 ? (fsm / pupils) * 100 : 0,
    oldhamBenchmarkRatePct: getOldhamFsmRate(phase),
    englandBenchmarkRatePct: getEnglandFsmRate(phase),
    primaryPct: priP > 0 ? (priF / priP) * 100 : null,
    secondaryPct: secP > 0 ? (secF / secP) * 100 : null,
    specialApPct: spP > 0 ? (spF / spP) * 100 : null,
    schools: list,
  };
}

export function buildFsmChoroplethScale(
  values: number[],
  metric: MetricMode
): ChoroplethScale {
  const finite = values.filter((v) => Number.isFinite(v) && v > 0);
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;
  const range = max - min;
  const step = range / FSM_CHOROPLETH_COLORS.length;
  const fmt = (v: number) =>
    metric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toLocaleString('en-GB');

  const bins = FSM_CHOROPLETH_COLORS.map((color, idx) => {
    const binMin = min + step * idx;
    const binMax = idx === FSM_CHOROPLETH_COLORS.length - 1 ? max : min + step * (idx + 1);
    return { min: binMin, max: binMax, color, label: `${fmt(binMin)} – ${fmt(binMax)}` };
  });

  const getColor = (value: number): string => {
    if (!Number.isFinite(value) || value <= 0) return '#f1f5f9';
    if (range <= 0) return FSM_CHOROPLETH_COLORS[2];
    const normalized = Math.max(0, Math.min(0.999999, (value - min) / range));
    return FSM_CHOROPLETH_COLORS[Math.floor(normalized * FSM_CHOROPLETH_COLORS.length)];
  };

  return { min, max, bins, getColor };
}

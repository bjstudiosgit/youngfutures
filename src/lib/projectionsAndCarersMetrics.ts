import {
  OLDHAM_POP_PROJECTIONS_2022_DATA,
  type PopProjectionYearPoint,
} from '../data/oldhamPopProjections2022Data';
import {
  OLDHAM_YOUNG_CARERS_DATA,
  type UnpaidCareAgeBucket,
  type UnpaidCareGeoBreakdown,
} from '../data/oldhamYoungCarersData';
import {
  DISTRICTS_BY_NAME,
  WARDS,
  WARDS_BY_CODE,
  type ChoroplethScale,
  type DistrictName,
  type MetricMode,
} from './populationMetrics';

// ============================================================================
// 1. POPULATION PROJECTIONS (ONS 2022-based SNPP · NM_2006_1 · 2024–2040)
// ============================================================================

export type PopProjTargetYear = 2026 | 2030 | 2035 | 2040;
export type PopProjAgeBandId = '10-18' | '10-25' | '8-25' | '16-24' | '18-25' | 'all';
export type PopProjViewMode = 'change_pct' | 'projected_count';

export const POP_PROJ_TARGET_YEARS: readonly PopProjTargetYear[] = [2026, 2030, 2035, 2040] as const;

export interface PopProjAgeBandConfig {
  id: PopProjAgeBandId;
  label: string;
  shortLabel: string;
  field: keyof Omit<PopProjectionYearPoint, 'year'>;
  minAge?: number;
  maxAge?: number;
}

export const POP_PROJ_AGE_BANDS: readonly PopProjAgeBandConfig[] = [
  { id: '10-18', label: 'Ages 10–18 (Young Futures core)', shortLabel: '10–18', field: 'age10to18', minAge: 10, maxAge: 18 },
  { id: '10-25', label: 'Ages 10–25 (incl. SEND)', shortLabel: '10–25', field: 'age10to25', minAge: 10, maxAge: 25 },
  { id: '8-25', label: 'Ages 8–25 (Extended youth)', shortLabel: '8–25', field: 'age8to25', minAge: 8, maxAge: 25 },
  { id: '16-24', label: 'Ages 16–24 (Youth transition)', shortLabel: '16–24', field: 'age16to24', minAge: 16, maxAge: 24 },
  { id: '18-25', label: 'Ages 18–25 (Young adults)', shortLabel: '18–25', field: 'age18to25', minAge: 18, maxAge: 25 },
  { id: 'all', label: 'All ages (Total residents)', shortLabel: 'All ages', field: 'allAges' },
] as const;

export const POP_PROJ_AGE_BAND_MAP: Record<PopProjAgeBandId, PopProjAgeBandConfig> =
  POP_PROJ_AGE_BANDS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<PopProjAgeBandId, PopProjAgeBandConfig>
  );

export const POP_PROJ_COUNT_COLORS = ['#e0e7ff', '#a5b4fc', '#6366f1', '#4338ca', '#312e81'] as const;
export const POP_PROJ_CHANGE_COLORS = ['#be123c', '#fda4af', '#e2e8f0', '#5eead4', '#0f766e'] as const;

export interface PopProjAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  targetYear: PopProjTargetYear;
  ageBand: PopProjAgeBandId;
  base2024Count: number;
  projectedCount: number;
  deltaCount: number;
  changePct: number;
  oldhamChangePct: number;
  northWestChangePct: number;
  englandChangePct: number;
  oldhamRank?: number;
  /** Trajectory for this area across all SNPP milestone years (2024..2040) */
  milestones: Array<{
    year: number;
    count: number;
    changePctVs2024: number;
    englandChangePctVs2024: number;
  }>;
}

function getSnppPoint(series: PopProjectionYearPoint[], year: number): PopProjectionYearPoint {
  return series.find((p) => p.year === year) ?? series[0];
}

function getSeriesChangePct(
  series: PopProjectionYearPoint[],
  targetYear: number,
  ageBand: PopProjAgeBandId
): number {
  const field = POP_PROJ_AGE_BAND_MAP[ageBand].field;
  const base = getSnppPoint(series, 2024)[field];
  const target = getSnppPoint(series, targetYear)[field];
  return base > 0 ? ((target - base) / base) * 100 : 0;
}

/** Projects a ward's single-year-of-age Mid-2024 cohort using Oldham's ONS 2022-based SNPP age-specific ratios. */
function projectWardCount(wardCode: string, year: number, ageBand: PopProjAgeBandId): number {
  const w = WARDS_BY_CODE[wardCode];
  if (!w) return 0;
  const ratios = OLDHAM_POP_PROJECTIONS_2022_DATA.oldhamAgeRatiosVs2024[String(year)];
  const cfg = POP_PROJ_AGE_BAND_MAP[ageBand];
  if (cfg.minAge === undefined || cfg.maxAge === undefined) {
    const baseAll = (w.male[0] ?? 0) + (w.female[0] ?? 0);
    const ratio = ratios ? (ratios[0] ?? 1) : 1;
    return Math.round(baseAll * ratio);
  }
  const startIdx = Math.max(1, cfg.minAge - 7);
  const endIdx = Math.min(w.male.length - 1, cfg.maxAge - 7);
  let sum = 0;
  for (let i = startIdx; i <= endIdx; i++) {
    const baseSingle = (w.male[i] ?? 0) + (w.female[i] ?? 0);
    const ratio = ratios ? (ratios[i] ?? 1) : 1;
    sum += baseSingle * ratio;
  }
  return Math.round(sum);
}

const MILESTONE_YEARS = [2024, 2026, 2030, 2035, 2040] as const;

export function getPopProjBoroughSummary(
  targetYear: PopProjTargetYear,
  ageBand: PopProjAgeBandId
): PopProjAreaSummary {
  const field = POP_PROJ_AGE_BAND_MAP[ageBand].field;
  const base2024Count = getSnppPoint(OLDHAM_POP_PROJECTIONS_2022_DATA.oldham, 2024)[field];
  const projectedCount = getSnppPoint(OLDHAM_POP_PROJECTIONS_2022_DATA.oldham, targetYear)[field];
  const deltaCount = projectedCount - base2024Count;
  const changePct = base2024Count > 0 ? (deltaCount / base2024Count) * 100 : 0;

  const milestones = MILESTONE_YEARS.map((yr) => {
    const c = getSnppPoint(OLDHAM_POP_PROJECTIONS_2022_DATA.oldham, yr)[field];
    return {
      year: yr,
      count: c,
      changePctVs2024: base2024Count > 0 ? ((c - base2024Count) / base2024Count) * 100 : 0,
      englandChangePctVs2024: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.england, yr, ageBand),
    };
  });

  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: `ONS 2022-based SNPP · ${POP_PROJ_AGE_BAND_MAP[ageBand].shortLabel} (2024→${targetYear})`,
    geography: 'borough',
    targetYear,
    ageBand,
    base2024Count,
    projectedCount,
    deltaCount,
    changePct,
    oldhamChangePct: changePct,
    northWestChangePct: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.northWest, targetYear, ageBand),
    englandChangePct: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.england, targetYear, ageBand),
    milestones,
  };
}

export function getPopProjWardSummary(
  wardCode: string,
  targetYear: PopProjTargetYear,
  ageBand: PopProjAgeBandId,
  view: PopProjViewMode
): PopProjAreaSummary | null {
  const w = WARDS_BY_CODE[wardCode];
  if (!w) return null;
  const base2024Count = projectWardCount(wardCode, 2024, ageBand);
  const projectedCount = projectWardCount(wardCode, targetYear, ageBand);
  const deltaCount = projectedCount - base2024Count;
  const changePct = base2024Count > 0 ? (deltaCount / base2024Count) * 100 : 0;

  const ranked = WARDS.map((item) => {
    const b = projectWardCount(item.wardCode, 2024, ageBand);
    const p = projectWardCount(item.wardCode, targetYear, ageBand);
    return {
      wardCode: item.wardCode,
      val: view === 'change_pct' ? (b > 0 ? ((p - b) / b) * 100 : 0) : p,
    };
  }).sort((a, b) => b.val - a.val);

  const milestones = MILESTONE_YEARS.map((yr) => {
    const c = projectWardCount(wardCode, yr, ageBand);
    return {
      year: yr,
      count: c,
      changePctVs2024: base2024Count > 0 ? ((c - base2024Count) / base2024Count) * 100 : 0,
      englandChangePctVs2024: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.england, yr, ageBand),
    };
  });

  return {
    id: w.wardCode,
    name: w.wardName,
    subtitle: `${w.district} District · ONS Mid-2024 scaled by SNPP age ratios`,
    geography: 'ward',
    wardCode: w.wardCode,
    district: w.district,
    targetYear,
    ageBand,
    base2024Count,
    projectedCount,
    deltaCount,
    changePct,
    oldhamChangePct: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.oldham, targetYear, ageBand),
    northWestChangePct: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.northWest, targetYear, ageBand),
    englandChangePct: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.england, targetYear, ageBand),
    oldhamRank: ranked.findIndex((r) => r.wardCode === wardCode) + 1,
    milestones,
  };
}

export function getPopProjDistrictSummary(
  districtName: DistrictName,
  targetYear: PopProjTargetYear,
  ageBand: PopProjAgeBandId
): PopProjAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;

  let base2024Count = 0;
  let projectedCount = 0;
  for (const wc of dist.wardCodes) {
    base2024Count += projectWardCount(wc, 2024, ageBand);
    projectedCount += projectWardCount(wc, targetYear, ageBand);
  }
  const deltaCount = projectedCount - base2024Count;
  const changePct = base2024Count > 0 ? (deltaCount / base2024Count) * 100 : 0;

  const milestones = MILESTONE_YEARS.map((yr) => {
    let c = 0;
    for (const wc of dist.wardCodes) c += projectWardCount(wc, yr, ageBand);
    return {
      year: yr,
      count: c,
      changePctVs2024: base2024Count > 0 ? ((c - base2024Count) / base2024Count) * 100 : 0,
      englandChangePctVs2024: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.england, yr, ageBand),
    };
  });

  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${dist.wardCodes.length} wards · ONS Mid-2024 scaled by SNPP age ratios`,
    geography: 'district',
    district: districtName,
    targetYear,
    ageBand,
    base2024Count,
    projectedCount,
    deltaCount,
    changePct,
    oldhamChangePct: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.oldham, targetYear, ageBand),
    northWestChangePct: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.northWest, targetYear, ageBand),
    englandChangePct: getSeriesChangePct(OLDHAM_POP_PROJECTIONS_2022_DATA.england, targetYear, ageBand),
    milestones,
  };
}

export function buildPopProjChoroplethScale(
  values: number[],
  view: PopProjViewMode
): ChoroplethScale {
  const palette = view === 'change_pct' ? POP_PROJ_CHANGE_COLORS : POP_PROJ_COUNT_COLORS;
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;
  const range = max - min;
  const step = range / palette.length;

  const fmt = (v: number) =>
    view === 'change_pct'
      ? `${v > 0 ? '+' : ''}${v.toFixed(1)}%`
      : Math.round(v).toLocaleString('en-GB');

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
// 2. YOUNG CARERS (ONS Census 2021 RM113 · 142 LSOAs + DfE School Census 2026)
// ============================================================================

export type YoungCarersAgeGroup = '5-24' | '5-15' | '16-24' | 'all_5_plus';
export type YoungCarersIntensity = 'any' | '20_plus' | '50_plus';

export const YOUNG_CARERS_AGE_OPTIONS: readonly {
  id: YoungCarersAgeGroup;
  label: string;
  shortLabel: string;
  key: keyof UnpaidCareGeoBreakdown;
}[] = [
  { id: '5-24', label: 'Ages 5–24 (Young & young adult carers)', shortLabel: '5–24', key: 'age5to24' },
  { id: '5-15', label: 'Ages 5–15 (School-age young carers)', shortLabel: '5–15', key: 'age5to15' },
  { id: '16-24', label: 'Ages 16–24 (Young adult carers)', shortLabel: '16–24', key: 'age16to24' },
  { id: 'all_5_plus', label: 'All residents aged 5+', shortLabel: 'All 5+', key: 'all5Plus' },
] as const;

export const YOUNG_CARERS_AGE_MAP: Record<
  YoungCarersAgeGroup,
  (typeof YOUNG_CARERS_AGE_OPTIONS)[number]
> = YOUNG_CARERS_AGE_OPTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<YoungCarersAgeGroup, (typeof YOUNG_CARERS_AGE_OPTIONS)[number]>
);

export const YOUNG_CARERS_INTENSITY_OPTIONS: readonly {
  id: YoungCarersIntensity;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'any', label: 'Any unpaid care', shortLabel: 'All care' },
  { id: '20_plus', label: '20+ hrs/week (heavy caring)', shortLabel: '20+ hrs' },
  { id: '50_plus', label: '50+ hrs/week (intensive)', shortLabel: '50+ hrs' },
] as const;

export const YOUNG_CARERS_CHOROPLETH_COLORS = [
  '#fef3c7',
  '#fcd34d',
  '#f59e0b',
  '#b45309',
  '#78350f',
] as const;

export interface YoungCarersAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  ageGroup: YoungCarersAgeGroup;
  intensity: YoungCarersIntensity;
  totalResidents: number;
  count: number;
  ratePct: number;
  bucket: UnpaidCareAgeBucket;
  oldhamBenchmarkRatePct: number;
  northWestBenchmarkRatePct: number;
  englandBenchmarkRatePct: number;
  oldhamRateRank?: number;
  oldhamCountRank?: number;
}

function getIntensityCount(bucket: UnpaidCareAgeBucket, intensity: YoungCarersIntensity): number {
  if (intensity === 'any') return bucket.anyCare;
  if (intensity === '20_plus') return bucket.h20Plus;
  return bucket.h50Plus;
}

function getBucketRatePct(bucket: UnpaidCareAgeBucket, intensity: YoungCarersIntensity): number {
  const c = getIntensityCount(bucket, intensity);
  return bucket.total > 0 ? (c / bucket.total) * 100 : 0;
}

export function getYoungCarersBoroughSummary(
  ageGroup: YoungCarersAgeGroup,
  intensity: YoungCarersIntensity
): YoungCarersAreaSummary {
  const key = YOUNG_CARERS_AGE_MAP[ageGroup].key;
  const o = OLDHAM_YOUNG_CARERS_DATA.rm113.oldhamLtla[key];
  const nw = OLDHAM_YOUNG_CARERS_DATA.rm113.northWest[key];
  const eng = OLDHAM_YOUNG_CARERS_DATA.rm113.england[key];
  const count = getIntensityCount(o, intensity);
  const ratePct = getBucketRatePct(o, intensity);

  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: `ONS Census 2021 RM113 · ${YOUNG_CARERS_AGE_MAP[ageGroup].shortLabel} · LA E08000004`,
    geography: 'borough',
    ageGroup,
    intensity,
    totalResidents: o.total,
    count,
    ratePct,
    bucket: o,
    oldhamBenchmarkRatePct: ratePct,
    northWestBenchmarkRatePct: getBucketRatePct(nw, intensity),
    englandBenchmarkRatePct: getBucketRatePct(eng, intensity),
  };
}

export function getYoungCarersWardSummary(
  wardCode: string,
  ageGroup: YoungCarersAgeGroup,
  intensity: YoungCarersIntensity
): YoungCarersAreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  const rec = OLDHAM_YOUNG_CARERS_DATA.rm113.byWard[wardCode];
  if (!ward || !rec) return null;

  const key = YOUNG_CARERS_AGE_MAP[ageGroup].key;
  const bucket = rec[key];
  const count = getIntensityCount(bucket, intensity);
  const ratePct = getBucketRatePct(bucket, intensity);
  const borough = getYoungCarersBoroughSummary(ageGroup, intensity);

  const all = WARDS.map((w) => {
    const wr = OLDHAM_YOUNG_CARERS_DATA.rm113.byWard[w.wardCode];
    const b = wr ? wr[key] : { total: 0, anyCare: 0, h19OrLess: 0, h20to49: 0, h50Plus: 0, h20Plus: 0 };
    return {
      wardCode: w.wardCode,
      count: getIntensityCount(b, intensity),
      ratePct: getBucketRatePct(b, intensity),
    };
  });

  return {
    id: ward.wardCode,
    name: ward.wardName,
    subtitle: `${ward.district} District · ${rec.lsoaCount} LSOAs (RM113 exact aggregation)`,
    geography: 'ward',
    wardCode: ward.wardCode,
    district: ward.district,
    ageGroup,
    intensity,
    totalResidents: bucket.total,
    count,
    ratePct,
    bucket,
    oldhamBenchmarkRatePct: borough.oldhamBenchmarkRatePct,
    northWestBenchmarkRatePct: borough.northWestBenchmarkRatePct,
    englandBenchmarkRatePct: borough.englandBenchmarkRatePct,
    oldhamRateRank: [...all].sort((a, b) => b.ratePct - a.ratePct).findIndex((x) => x.wardCode === wardCode) + 1,
    oldhamCountRank: [...all].sort((a, b) => b.count - a.count).findIndex((x) => x.wardCode === wardCode) + 1,
  };
}

export function getYoungCarersDistrictSummary(
  districtName: DistrictName,
  ageGroup: YoungCarersAgeGroup,
  intensity: YoungCarersIntensity
): YoungCarersAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;

  const key = YOUNG_CARERS_AGE_MAP[ageGroup].key;
  const agg: UnpaidCareAgeBucket = {
    total: 0,
    anyCare: 0,
    h19OrLess: 0,
    h20to49: 0,
    h50Plus: 0,
    h20Plus: 0,
  };
  for (const wc of dist.wardCodes) {
    const rec = OLDHAM_YOUNG_CARERS_DATA.rm113.byWard[wc];
    if (!rec) continue;
    const b = rec[key];
    agg.total += b.total;
    agg.anyCare += b.anyCare;
    agg.h19OrLess += b.h19OrLess;
    agg.h20to49 += b.h20to49;
    agg.h50Plus += b.h50Plus;
    agg.h20Plus += b.h20Plus;
  }

  const count = getIntensityCount(agg, intensity);
  const ratePct = getBucketRatePct(agg, intensity);
  const borough = getYoungCarersBoroughSummary(ageGroup, intensity);

  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${dist.wardCodes.length} wards · RM113 LSOA aggregation`,
    geography: 'district',
    district: districtName,
    ageGroup,
    intensity,
    totalResidents: agg.total,
    count,
    ratePct,
    bucket: agg,
    oldhamBenchmarkRatePct: borough.oldhamBenchmarkRatePct,
    northWestBenchmarkRatePct: borough.northWestBenchmarkRatePct,
    englandBenchmarkRatePct: borough.englandBenchmarkRatePct,
  };
}

export function buildYoungCarersChoroplethScale(
  values: number[],
  metric: MetricMode
): ChoroplethScale {
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;
  const range = max - min;
  const step = range / YOUNG_CARERS_CHOROPLETH_COLORS.length;
  const fmt = (v: number) =>
    metric === 'share' ? `${v.toFixed(2)}%` : Math.round(v).toLocaleString('en-GB');

  const bins = YOUNG_CARERS_CHOROPLETH_COLORS.map((color, idx) => {
    const binMin = min + step * idx;
    const binMax = idx === YOUNG_CARERS_CHOROPLETH_COLORS.length - 1 ? max : min + step * (idx + 1);
    return { min: binMin, max: binMax, color, label: `${fmt(binMin)} – ${fmt(binMax)}` };
  });

  const getColor = (value: number): string => {
    if (!Number.isFinite(value) || range <= 0) return YOUNG_CARERS_CHOROPLETH_COLORS[2];
    const normalized = Math.max(0, Math.min(0.999999, (value - min) / range));
    return YOUNG_CARERS_CHOROPLETH_COLORS[
      Math.floor(normalized * YOUNG_CARERS_CHOROPLETH_COLORS.length)
    ];
  };

  return { min, max, bins, getColor };
}

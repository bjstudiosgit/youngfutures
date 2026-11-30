import {
  OLDHAM_LOW_INCOME_2025,
  type LowIncomeWardRecord,
} from '../data/oldhamLowIncome2025';
import {
  DISTRICTS_BY_NAME,
  WARDS,
  WARDS_BY_CODE,
  type ChoroplethScale,
  type DistrictName,
  type MetricMode,
} from './populationMetrics';

export type LowIncomeMeasureId = 'bhc_relative' | 'ahc_relative';

export interface LowIncomeMeasureConfig {
  id: LowIncomeMeasureId;
  label: string;
  shortLabel: string;
  housingBasisLabel: string;
  tableRef: string;
}

export const LOW_INCOME_MEASURES: readonly LowIncomeMeasureConfig[] = [
  {
    id: 'bhc_relative',
    label: 'Relative low income (Before housing costs)',
    shortLabel: 'Relative BHC',
    housingBasisLabel: 'Before housing costs (BHC)',
    tableRef: 'DWP Table 7 (LA) & Table 11 (Ward)',
  },
  {
    id: 'ahc_relative',
    label: 'Relative low income (After housing costs)',
    shortLabel: 'Relative AHC',
    housingBasisLabel: 'After housing costs (AHC)',
    tableRef: 'DWP Table 2 (LA) & Table 4 (Ward)',
  },
] as const;

export const LOW_INCOME_MEASURE_MAP: Record<LowIncomeMeasureId, LowIncomeMeasureConfig> =
  LOW_INCOME_MEASURES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<LowIncomeMeasureId, LowIncomeMeasureConfig>
  );

export const LOW_INCOME_MATCHED_WARD_COUNT = WARDS.filter(
  (w) => Boolean(OLDHAM_LOW_INCOME_2025.wards[w.wardCode])
).length;

/** Distinct sequential amber-copper ramp for Children in low-income families (distinct from Deprivation purple & Population orange-red) */
export const LOW_INCOME_CHOROPLETH_COLORS = [
  '#fef3c7',
  '#fcd34d',
  '#f59e0b',
  '#d97706',
  '#92400e',
] as const;

export interface LowIncomeAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  measure: LowIncomeMeasureId;
  /** Published FYE 2025 count of children aged 0–15 in relative low-income families (null if missing/suppressed) */
  count: number | null;
  /** Exact ONS mid-2024 ages 0–15 population denominator underlying DWP FYE 2025 rate */
  denominator: number | null;
  /** Published or summed-count/summed-denominator FYE 2025 rate (%) */
  ratePct: number | null;
  /** FYE 2024 count & rate for year-on-year context */
  priorYearCount: number | null;
  priorYearRatePct: number | null;
  /** Multi-year trend counts for BHC (FYE 2022–2025) */
  trendCounts?: ReadonlyArray<{ year: string; count: number }>;
  /** Oldham rank out of 20 wards (1 = highest count or highest rate) when ward */
  oldhamCountRank?: number;
  oldhamRateRank?: number;
}

function getWardSeries(rec: LowIncomeWardRecord, measure: LowIncomeMeasureId) {
  return measure === 'bhc_relative' ? rec.bhcRelative : rec.ahcRelative;
}

export function getLowIncome2025BoroughSummary(
  measure: LowIncomeMeasureId
): LowIncomeAreaSummary {
  const b = OLDHAM_LOW_INCOME_2025.borough;
  const series = measure === 'bhc_relative' ? b.bhcRelative : b.ahcRelative;
  const trendCounts =
    measure === 'bhc_relative'
      ? [
          { year: 'FYE 2022', count: b.bhcRelative.fye2022Count },
          { year: 'FYE 2023', count: b.bhcRelative.fye2023Count },
          { year: 'FYE 2024', count: b.bhcRelative.fye2024Count },
          { year: 'FYE 2025', count: b.bhcRelative.fye2025Count },
        ]
      : [
          { year: 'FYE 2024', count: b.ahcRelative.fye2024Count },
          { year: 'FYE 2025', count: b.ahcRelative.fye2025Count },
        ];

  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: 'DWP FYE 2025 (provisional) · Ages 0–15 · LA E08000004',
    geography: 'borough',
    measure,
    count: series.fye2025Count,
    denominator: b.denominatorAges0to15,
    ratePct: series.fye2025RatePct,
    priorYearCount: series.fye2024Count,
    priorYearRatePct: series.fye2024RatePct,
    trendCounts,
  };
}

export function getLowIncome2025WardSummary(
  wardCode: string,
  measure: LowIncomeMeasureId
): LowIncomeAreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  const rec = OLDHAM_LOW_INCOME_2025.wards[wardCode];
  if (!ward || !rec) return null;

  const series = getWardSeries(rec, measure);
  const allWards = WARDS.map((w) => {
    const r = OLDHAM_LOW_INCOME_2025.wards[w.wardCode];
    const s = r ? getWardSeries(r, measure) : null;
    return {
      wardCode: w.wardCode,
      count: s?.fye2025Count ?? -1,
      ratePct: s?.fye2025RatePct ?? -1,
    };
  });

  const byCount = [...allWards].sort((a, b) => b.count - a.count);
  const byRate = [...allWards].sort((a, b) => b.ratePct - a.ratePct);
  const oldhamCountRank = byCount.findIndex((x) => x.wardCode === wardCode) + 1;
  const oldhamRateRank = byRate.findIndex((x) => x.wardCode === wardCode) + 1;

  const trendCounts =
    measure === 'bhc_relative'
      ? [
          { year: 'FYE 2022', count: rec.bhcRelative.fye2022Count },
          { year: 'FYE 2023', count: rec.bhcRelative.fye2023Count },
          { year: 'FYE 2024', count: rec.bhcRelative.fye2024Count },
          { year: 'FYE 2025', count: rec.bhcRelative.fye2025Count },
        ]
      : [
          { year: 'FYE 2024', count: rec.ahcRelative.fye2024Count },
          { year: 'FYE 2025', count: rec.ahcRelative.fye2025Count },
        ];

  return {
    id: ward.wardCode,
    name: ward.wardName,
    subtitle: `${ward.district} District · ${ward.wardCode} · May 2024 ward`,
    geography: 'ward',
    wardCode: ward.wardCode,
    district: ward.district,
    measure,
    count: series.fye2025Count,
    denominator: rec.denominatorAges0to15,
    ratePct: series.fye2025RatePct,
    priorYearCount: series.fye2024Count,
    priorYearRatePct: series.fye2024RatePct,
    trendCounts,
    oldhamCountRank,
    oldhamRateRank,
  };
}

/**
 * Aggregates ward-level DWP counts and underlying ONS mid-2024 ages 0–15 denominators
 * to Oldham's 5 districts. District rates are calculated strictly as
 * summed counts ÷ summed denominators (never by averaging ward percentages).
 */
export function getLowIncome2025DistrictSummary(
  districtName: DistrictName,
  measure: LowIncomeMeasureId
): LowIncomeAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;

  let count25 = 0;
  let count24 = 0;
  let count23 = 0;
  let count22 = 0;
  let denom25 = 0;
  let matched = 0;

  for (const wc of dist.wardCodes) {
    const rec = OLDHAM_LOW_INCOME_2025.wards[wc];
    if (!rec) continue;
    matched += 1;
    denom25 += rec.denominatorAges0to15;
    if (measure === 'bhc_relative') {
      count25 += rec.bhcRelative.fye2025Count;
      count24 += rec.bhcRelative.fye2024Count;
      count23 += rec.bhcRelative.fye2023Count;
      count22 += rec.bhcRelative.fye2022Count;
    } else {
      count25 += rec.ahcRelative.fye2025Count;
      count24 += rec.ahcRelative.fye2024Count;
    }
  }

  if (matched === 0) return null;

  const ratePct = denom25 > 0 ? (count25 / denom25) * 100 : null;
  const trendCounts =
    measure === 'bhc_relative'
      ? [
          { year: 'FYE 2022', count: count22 },
          { year: 'FYE 2023', count: count23 },
          { year: 'FYE 2024', count: count24 },
          { year: 'FYE 2025', count: count25 },
        ]
      : [
          { year: 'FYE 2024', count: count24 },
          { year: 'FYE 2025', count: count25 },
        ];

  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${matched} wards summed · Ages 0–15 · FYE 2025`,
    geography: 'district',
    district: districtName,
    measure,
    count: count25,
    denominator: denom25,
    ratePct,
    priorYearCount: count24,
    priorYearRatePct: null,
    trendCounts,
  };
}

export function getLowIncomeMetricValue(
  summary: LowIncomeAreaSummary,
  metric: MetricMode
): number {
  return metric === 'share' ? (summary.ratePct ?? 0) : (summary.count ?? 0);
}

export function buildLowIncomeChoroplethScale(
  values: number[],
  metric: MetricMode
): ChoroplethScale {
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;
  const range = max - min;
  const step = range / LOW_INCOME_CHOROPLETH_COLORS.length;

  const fmt = (v: number) =>
    metric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toLocaleString('en-GB');

  const bins = LOW_INCOME_CHOROPLETH_COLORS.map((color, idx) => {
    const binMin = min + step * idx;
    const binMax =
      idx === LOW_INCOME_CHOROPLETH_COLORS.length - 1 ? max : min + step * (idx + 1);
    return {
      min: binMin,
      max: binMax,
      color,
      label: `${fmt(binMin)} – ${fmt(binMax)}`,
    };
  });

  const getColor = (value: number): string => {
    if (!Number.isFinite(value) || range <= 0) {
      return LOW_INCOME_CHOROPLETH_COLORS[2];
    }
    const normalized = Math.max(0, Math.min(0.999999, (value - min) / range));
    const idx = Math.floor(normalized * LOW_INCOME_CHOROPLETH_COLORS.length);
    return LOW_INCOME_CHOROPLETH_COLORS[idx];
  };

  return { min, max, bins, getColor };
}

import {
  DISTRICT_ORDER,
  WARDS,
  type ChoroplethScale,
  type DistrictName,
} from './populationMetrics';
import {
  OLDHAM_WARD_ATTAINMENT_RECORDS,
  WARD_ATTAINMENT_BY_CODE,
  type WardAttainmentRecord,
} from '../data/oldhamWardAttainmentData';
import type { HoverInspectorMetricRow } from '../components/MapHoverInspector';

export type WardAttainmentMeasureId =
  | 'ks4_eng_maths_9_5'
  | 'attainment_8'
  | 'gld_2025'
  | 'no_quals_16_plus';

export interface WardAttainmentMeasureConfig {
  id: WardAttainmentMeasureId;
  label: string;
  shortLabel: string;
  periodLabel: string;
  unit: '%' | 'score';
  decimals: number;
  /** True when higher values reflect higher need/deprivation (e.g. no qualifications) */
  higherIsNeed: boolean;
  description: string;
}

export const WARD_ATTAINMENT_MEASURES: readonly WardAttainmentMeasureConfig[] = [
  {
    id: 'ks4_eng_maths_9_5',
    label: 'KS4 grades 9–5 English & maths (2025)',
    shortLabel: 'KS4 9–5 E&M',
    periodLabel: '2025 headline',
    unit: '%',
    decimals: 1,
    higherIsNeed: false,
    description: 'Share achieving grades 9–5 in GCSE English and maths',
  },
  {
    id: 'attainment_8',
    label: 'Attainment 8 score (2025)',
    shortLabel: 'Attainment 8',
    periodLabel: '2025 headline',
    unit: 'score',
    decimals: 1,
    higherIsNeed: false,
    description: 'Average GCSE Attainment 8 score per pupil',
  },
  {
    id: 'gld_2025',
    label: 'Good level of development at reception (GLD 2025)',
    shortLabel: 'GLD 2025',
    periodLabel: '2025 reception',
    unit: '%',
    decimals: 0,
    higherIsNeed: false,
    description: 'Children achieving a Good Level of Development at Reception',
  },
  {
    id: 'no_quals_16_plus',
    label: 'No qualifications age 16+ (2021)',
    shortLabel: 'No quals 16+',
    periodLabel: 'Census 2021',
    unit: '%',
    decimals: 0,
    higherIsNeed: true,
    description: 'Residents aged 16+ with no formal qualifications (Census 2021)',
  },
] as const;

export const WARD_ATTAINMENT_MEASURE_MAP: Record<
  WardAttainmentMeasureId,
  WardAttainmentMeasureConfig
> = WARD_ATTAINMENT_MEASURES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<WardAttainmentMeasureId, WardAttainmentMeasureConfig>
);

export const YOUTH_UNEMPLOYMENT_META = {
  label: 'Unemployment age 18–24 (May 2026)',
  shortLabel: '18–24 unemp.',
  periodLabel: 'Nomis · May 2026',
  source: 'Nomis (May 2026) via Oldham JSNA (pp. 6–7)',
  description: 'Youth unemployment rate aged 18–24',
} as const;

export const NEED_RAMP_COLORS = ['#fef3c7', '#fbbf24', '#f97316', '#dc2626', '#881337'] as const;
export const ATTAINMENT_RAMP_COLORS = ['#be123c', '#f97316', '#f59e0b', '#0d9488', '#047857'] as const;

export interface WardAttainmentAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  wardCount: number;
  gld2025Pct: number;
  attainment8_2025: number;
  ks4EngMaths9to5Pct: number;
  noQuals16PlusPct: number;
  unemployment18to24Pct: number;
  activeValue: number;
  /** 1 = highest priority need (lowest attainment or highest no-qualifications / unemployment) */
  needRank?: number;
  wardRange?: { min: number; max: number };
  wards: readonly WardAttainmentRecord[];
}

export function getWardAttainmentRawValue(
  rec: Pick<
    WardAttainmentRecord,
    'ks4EngMaths9to5Pct' | 'attainment8_2025' | 'gld2025Pct' | 'noQuals16PlusPct'
  >,
  measure: WardAttainmentMeasureId
): number {
  switch (measure) {
    case 'ks4_eng_maths_9_5':
      return rec.ks4EngMaths9to5Pct;
    case 'attainment_8':
      return rec.attainment8_2025;
    case 'gld_2025':
      return rec.gld2025Pct;
    case 'no_quals_16_plus':
      return rec.noQuals16PlusPct;
  }
}

export function formatWardAttainmentValue(
  value: number,
  measure: WardAttainmentMeasureId,
  forceDecimals?: number
): string {
  const cfg = WARD_ATTAINMENT_MEASURE_MAP[measure];
  const d = forceDecimals ?? cfg.decimals;
  return cfg.unit === '%' ? `${value.toFixed(d)}%` : value.toFixed(d);
}

export function formatYouthUnemploymentPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

function meanOf(nums: number[], decimals: number): number {
  if (nums.length === 0) return 0;
  const sum = nums.reduce((a, b) => a + b, 0);
  return Number((sum / nums.length).toFixed(decimals));
}

function aggregateRecords(
  id: string,
  name: string,
  subtitle: string,
  geography: 'borough' | 'district' | 'ward',
  records: readonly WardAttainmentRecord[],
  selectVal: (r: {
    gld2025Pct: number;
    attainment8_2025: number;
    ks4EngMaths9to5Pct: number;
    noQuals16PlusPct: number;
    unemployment18to24Pct: number;
  }) => number,
  wardCode?: string,
  district?: DistrictName,
  needRank?: number
): WardAttainmentAreaSummary {
  const gld2025Pct = meanOf(
    records.map((r) => r.gld2025Pct),
    1
  );
  const attainment8_2025 = meanOf(
    records.map((r) => r.attainment8_2025),
    1
  );
  const ks4EngMaths9to5Pct = meanOf(
    records.map((r) => r.ks4EngMaths9to5Pct),
    1
  );
  const noQuals16PlusPct = meanOf(
    records.map((r) => r.noQuals16PlusPct),
    1
  );
  const unemployment18to24Pct = meanOf(
    records.map((r) => r.unemployment18to24Pct),
    1
  );

  const vals = records.map((r) => selectVal(r));
  const activeValue = selectVal({
    gld2025Pct,
    attainment8_2025,
    ks4EngMaths9to5Pct,
    noQuals16PlusPct,
    unemployment18to24Pct,
  });

  return {
    id,
    name,
    subtitle,
    geography,
    wardCode,
    district,
    wardCount: records.length,
    gld2025Pct,
    attainment8_2025,
    ks4EngMaths9to5Pct,
    noQuals16PlusPct,
    unemployment18to24Pct,
    activeValue,
    needRank,
    wardRange:
      vals.length > 0 ? { min: Math.min(...vals), max: Math.max(...vals) } : undefined,
    wards: records,
  };
}

export function buildWardAttainmentSummaries(measure: WardAttainmentMeasureId): {
  byWardCode: Record<string, WardAttainmentAreaSummary>;
  byDistrict: Record<DistrictName, WardAttainmentAreaSummary>;
  borough: WardAttainmentAreaSummary;
} {
  const cfg = WARD_ATTAINMENT_MEASURE_MAP[measure];
  const selectVal = (r: Pick<
    WardAttainmentRecord,
    'ks4EngMaths9to5Pct' | 'attainment8_2025' | 'gld2025Pct' | 'noQuals16PlusPct'
  >) => getWardAttainmentRawValue(r, measure);

  // Rank all 20 wards so #1 = highest priority need (lowest attainment OR highest no-quals)
  const rankedCodes = [...OLDHAM_WARD_ATTAINMENT_RECORDS]
    .sort((a, b) => {
      const va = selectVal(a);
      const vb = selectVal(b);
      return cfg.higherIsNeed ? vb - va : va - vb;
    })
    .map((r) => r.wardCode);

  const rankByCode: Record<string, number> = {};
  rankedCodes.forEach((code, idx) => {
    rankByCode[code] = idx + 1;
  });

  const byWardCode: Record<string, WardAttainmentAreaSummary> = {};
  for (const w of WARDS) {
    const rec = WARD_ATTAINMENT_BY_CODE[w.wardCode];
    if (!rec) continue;
    byWardCode[w.wardCode] = aggregateRecords(
      w.wardCode,
      w.wardName,
      `${w.district} District · Oldham JSNA (pp. 6–7)`,
      'ward',
      [rec],
      selectVal,
      w.wardCode,
      w.district,
      rankByCode[w.wardCode]
    );
  }

  const byDistrict = {} as Record<DistrictName, WardAttainmentAreaSummary>;
  for (const dist of DISTRICT_ORDER) {
    const distRows = OLDHAM_WARD_ATTAINMENT_RECORDS.filter((r) => r.district === dist);
    byDistrict[dist] = aggregateRecords(
      dist,
      `${dist} District`,
      `Ward mean across ${distRows.length} wards · Oldham JSNA`,
      'district',
      distRows,
      selectVal,
      undefined,
      dist
    );
  }

  const borough = aggregateRecords(
    'oldham-borough',
    'Oldham Borough',
    '20-ward mean · Oldham JSNA (pp. 6–7)',
    'borough',
    OLDHAM_WARD_ATTAINMENT_RECORDS,
    selectVal
  );

  return { byWardCode, byDistrict, borough };
}

export function buildYouthUnemploymentSummaries(): {
  byWardCode: Record<string, WardAttainmentAreaSummary>;
  byDistrict: Record<DistrictName, WardAttainmentAreaSummary>;
  borough: WardAttainmentAreaSummary;
} {
  const selectVal = (r: { unemployment18to24Pct: number }) => r.unemployment18to24Pct;

  const rankedCodes = [...OLDHAM_WARD_ATTAINMENT_RECORDS]
    .sort((a, b) => b.unemployment18to24Pct - a.unemployment18to24Pct)
    .map((r) => r.wardCode);

  const rankByCode: Record<string, number> = {};
  rankedCodes.forEach((code, idx) => {
    rankByCode[code] = idx + 1;
  });

  const byWardCode: Record<string, WardAttainmentAreaSummary> = {};
  for (const w of WARDS) {
    const rec = WARD_ATTAINMENT_BY_CODE[w.wardCode];
    if (!rec) continue;
    byWardCode[w.wardCode] = aggregateRecords(
      w.wardCode,
      w.wardName,
      `${w.district} District · Nomis May 2026`,
      'ward',
      [rec],
      selectVal,
      w.wardCode,
      w.district,
      rankByCode[w.wardCode]
    );
  }

  const byDistrict = {} as Record<DistrictName, WardAttainmentAreaSummary>;
  for (const dist of DISTRICT_ORDER) {
    const distRows = OLDHAM_WARD_ATTAINMENT_RECORDS.filter((r) => r.district === dist);
    byDistrict[dist] = aggregateRecords(
      dist,
      `${dist} District`,
      `Ward mean across ${distRows.length} wards · Nomis May 2026`,
      'district',
      distRows,
      selectVal,
      undefined,
      dist
    );
  }

  const borough = aggregateRecords(
    'oldham-borough',
    'Oldham Borough',
    '20-ward mean · Nomis May 2026 (Oldham JSNA)',
    'borough',
    OLDHAM_WARD_ATTAINMENT_RECORDS,
    selectVal
  );

  return { byWardCode, byDistrict, borough };
}

function buildSequentialScale(
  values: number[],
  palette: readonly string[],
  formatFn: (v: number) => string
): ChoroplethScale {
  if (values.length === 0) {
    return {
      min: 0,
      max: 0,
      bins: palette.map((color) => ({ min: 0, max: 0, color, label: '—' })),
      getColor: () => palette[0],
    };
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = span / palette.length;

  const bins = palette.map((color, idx) => {
    const binMin = min + step * idx;
    const binMax = idx === palette.length - 1 ? max : min + step * (idx + 1);
    return {
      min: binMin,
      max: binMax,
      color,
      label: `${formatFn(binMin)}–${formatFn(binMax)}`,
    };
  });

  const getColor = (value: number): string => {
    if (span <= 0) return palette[2];
    const ratio = Math.max(0, Math.min(0.9999, (value - min) / span));
    const idx = Math.min(palette.length - 1, Math.floor(ratio * palette.length));
    return palette[idx];
  };

  return { min, max, bins, getColor };
}

export function buildWardAttainmentScale(
  values: number[],
  measure: WardAttainmentMeasureId
): ChoroplethScale {
  const cfg = WARD_ATTAINMENT_MEASURE_MAP[measure];
  const palette = cfg.higherIsNeed ? NEED_RAMP_COLORS : ATTAINMENT_RAMP_COLORS;
  return buildSequentialScale(values, palette, (v) => formatWardAttainmentValue(v, measure));
}

export function buildYouthUnemploymentScale(values: number[]): ChoroplethScale {
  return buildSequentialScale(values, NEED_RAMP_COLORS, (v) => formatYouthUnemploymentPct(v, 1));
}

export function buildWardAttainmentHoverRow(params: {
  summary: WardAttainmentAreaSummary;
  measure: WardAttainmentMeasureId;
  scale: ChoroplethScale;
}): HoverInspectorMetricRow {
  const { summary, measure, scale } = params;
  const cfg = WARD_ATTAINMENT_MEASURE_MAP[measure];
  const swatchHex = scale.getColor(summary.activeValue);

  const secondaryText =
    measure === 'ks4_eng_maths_9_5'
      ? `A8 ${summary.attainment8_2025.toFixed(1)} · GLD ${summary.gld2025Pct.toFixed(0)}%`
      : `KS4 9–5 ${summary.ks4EngMaths9to5Pct.toFixed(1)}% · GLD ${summary.gld2025Pct.toFixed(0)}%`;

  const valueText = formatWardAttainmentValue(
    summary.activeValue,
    measure,
    summary.geography === 'ward' ? cfg.decimals : 1
  );

  let pctColorClass = 'text-slate-900';
  if (cfg.higherIsNeed) {
    pctColorClass =
      summary.activeValue >= (scale.min + scale.max) / 2 ? 'text-rose-700' : 'text-amber-700';
  } else {
    pctColorClass =
      summary.activeValue >= (scale.min + scale.max) / 2 ? 'text-emerald-700' : 'text-rose-700';
  }

  return {
    id: 'ward-attainment',
    label: 'Ward attainment',
    context: `${cfg.shortLabel} (${cfg.periodLabel})`,
    countValue:
      summary.geography === 'ward' && summary.needRank
        ? `#${summary.needRank}/20`
        : `${summary.wardCount} wards`,
    countSub: summary.geography === 'ward' ? 'priority rank' : 'ward mean',
    pctValue: valueText,
    pctSub: secondaryText,
    pctColorClass,
    swatchHex,
  };
}

export function buildYouthUnemploymentHoverRow(params: {
  summary: WardAttainmentAreaSummary;
  scale: ChoroplethScale;
}): HoverInspectorMetricRow {
  const { summary, scale } = params;
  const swatchHex = scale.getColor(summary.activeValue);
  const valueText = formatYouthUnemploymentPct(summary.activeValue, 1);
  const secondaryText =
    summary.geography === 'ward'
      ? `No quals 16+ ${summary.noQuals16PlusPct.toFixed(0)}%`
      : summary.wardRange
        ? `${summary.wardRange.min.toFixed(1)}–${summary.wardRange.max.toFixed(1)}% ward range`
        : '20-ward mean';

  const pctColorClass =
    summary.activeValue >= (scale.min + scale.max) / 2 ? 'text-rose-700' : 'text-amber-700';

  return {
    id: 'youth-unemployment',
    label: 'Youth unemployment (18–24)',
    context: YOUTH_UNEMPLOYMENT_META.periodLabel,
    countValue:
      summary.geography === 'ward' && summary.needRank
        ? `#${summary.needRank}/20`
        : `${summary.wardCount} wards`,
    countSub: summary.geography === 'ward' ? 'highest rank' : 'ward mean',
    pctValue: valueText,
    pctSub: secondaryText,
    pctColorClass,
    swatchHex,
  };
}

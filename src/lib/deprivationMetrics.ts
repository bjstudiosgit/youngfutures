import { OLDHAM_DEPRIVATION_2025, type WardDeprivationRow } from '../data/oldhamDeprivation2025';
import { WARDS_BY_CODE, type DistrictName } from './populationMetrics';

export type MapLayerId = 'population' | 'deprivation';
export type DeprivationMeasureId = 'imd' | 'idaci';

export const ENGLAND_WARD_TOTAL = 6793;
export const OLDHAM_WARD_TOTAL = 20;

export interface DeprivationMeasureConfig {
  id: DeprivationMeasureId;
  label: string;
  shortLabel: string;
  description: string;
}

export const DEPRIVATION_MEASURES: readonly DeprivationMeasureConfig[] = [
  {
    id: 'imd',
    label: 'Overall deprivation (IMD)',
    shortLabel: 'Overall (IMD)',
    description: 'Index of Multiple Deprivation 2025 — ward rank and national decile.',
  },
  {
    id: 'idaci',
    label: 'Child income deprivation (IDACI)',
    shortLabel: 'Child income (IDACI)',
    description: 'Income Deprivation Affecting Children Index 2025 — relative ward rank and national decile.',
  },
] as const;

export const DEPRIVATION_MEASURE_MAP: Record<DeprivationMeasureId, DeprivationMeasureConfig> = {
  imd: DEPRIVATION_MEASURES[0],
  idaci: DEPRIVATION_MEASURES[1],
};

/**
 * Fixed 10-step sequential ramp (ColorBrewer RdPu 10-class progression):
 * Decile 1 = darkest (most deprived tenth in England)
 * Decile 10 = lightest (least deprived tenth in England)
 */
export const DEPRIVATION_DECILE_COLORS: readonly string[] = [
  '#49006a', // Decile 1 (most deprived tenth)
  '#7a0177', // Decile 2
  '#ae017e', // Decile 3
  '#dd3497', // Decile 4
  '#f768a1', // Decile 5
  '#fa9fb5', // Decile 6
  '#fcc5c0', // Decile 7
  '#fde0dd', // Decile 8
  '#feebe2', // Decile 9
  '#fff7f3', // Decile 10 (least deprived tenth)
] as const;

export function getDeprivationDecileColor(decile: number): string {
  const clamped = Math.min(10, Math.max(1, Math.round(decile)));
  return DEPRIVATION_DECILE_COLORS[clamped - 1];
}

export function buildWardJsnaReportUrl(sourceSlug: string): string {
  return `https://www.jsnaoldham.co.uk/cms-data/depot/places-depot/${sourceSlug}-Ward-IMD2025-Report.pdf`;
}

export interface WardDeprivationRecord extends WardDeprivationRow {
  wardName: string;
  district: DistrictName;
  reportUrl: string;
}

export interface WardDeprivationView {
  wardCode: string;
  wardName: string;
  district: DistrictName;
  measure: DeprivationMeasureId;
  englandRank: number;
  oldhamRank: number;
  englandDecile: number;
  /** Companion measure values for quick side-by-side rank/decile context */
  otherMeasure: DeprivationMeasureId;
  otherEnglandRank: number;
  otherOldhamRank: number;
  otherEnglandDecile: number;
  sourceSlug: string;
  reportUrl: string;
}

export interface DeprivationBoroughOverview {
  measure: DeprivationMeasureId;
  totalWards: number;
  wardsInMostDeprivedDecile: number;
  wardsInMostDeprived20Pct: number;
  decileCounts: Array<{ decile: number; count: number; color: string }>;
  mostDeprivedWard: WardDeprivationView;
  leastDeprivedWard: WardDeprivationView;
}

// Join exact static 2025 deprivation data onto existing ward geometry on ward_code
export const DEPRIVATION_WARDS: WardDeprivationRecord[] = OLDHAM_DEPRIVATION_2025.map((row) => {
  const geom = WARDS_BY_CODE[row.ward_code];
  if (!geom) {
    throw new Error(`Deprivation ward_code ${row.ward_code} not found in ward geometry`);
  }
  return {
    ...row,
    wardName: geom.wardName,
    district: geom.district,
    reportUrl: buildWardJsnaReportUrl(row.source_slug),
  };
});

export const DEPRIVATION_BY_CODE: Record<string, WardDeprivationRecord> = DEPRIVATION_WARDS.reduce(
  (acc, rec) => {
    acc[rec.ward_code] = rec;
    return acc;
  },
  {} as Record<string, WardDeprivationRecord>
);

export function getWardDeprivationView(
  wardCode: string,
  measure: DeprivationMeasureId
): WardDeprivationView | null {
  const rec = DEPRIVATION_BY_CODE[wardCode];
  if (!rec) return null;

  const isImd = measure === 'imd';
  return {
    wardCode: rec.ward_code,
    wardName: rec.wardName,
    district: rec.district,
    measure,
    englandRank: isImd ? rec.imd_england_rank : rec.idaci_england_rank,
    oldhamRank: isImd ? rec.imd_oldham_rank : rec.idaci_oldham_rank,
    englandDecile: isImd ? rec.imd_england_ward_decile : rec.idaci_england_ward_decile,
    otherMeasure: isImd ? 'idaci' : 'imd',
    otherEnglandRank: isImd ? rec.idaci_england_rank : rec.imd_england_rank,
    otherOldhamRank: isImd ? rec.idaci_oldham_rank : rec.imd_oldham_rank,
    otherEnglandDecile: isImd ? rec.idaci_england_ward_decile : rec.imd_england_ward_decile,
    sourceSlug: rec.source_slug,
    reportUrl: rec.reportUrl,
  };
}

export function getDeprivationDecileLabel(decile: number): string {
  if (decile === 1) return 'Most deprived tenth in England';
  if (decile === 10) return 'Least deprived tenth in England';
  if (decile <= 2) return `Most deprived ${decile * 10}% band in England`;
  return `National ward decile ${decile} of 10`;
}

/**
 * Summarises Oldham's 20 wards strictly via ward counts per national decile and
 * extreme ranked wards (never averages ranks).
 */
export function getDeprivationBoroughOverview(
  measure: DeprivationMeasureId
): DeprivationBoroughOverview {
  const views = DEPRIVATION_WARDS.map((w) => getWardDeprivationView(w.ward_code, measure)!);
  const counts = new Array<number>(10).fill(0);
  for (const v of views) {
    counts[v.englandDecile - 1] += 1;
  }

  const sortedByOldhamRank = [...views].sort((a, b) => a.oldhamRank - b.oldhamRank);
  const mostDeprivedWard = sortedByOldhamRank[0];
  const leastDeprivedWard = sortedByOldhamRank[sortedByOldhamRank.length - 1];

  return {
    measure,
    totalWards: views.length,
    wardsInMostDeprivedDecile: counts[0],
    wardsInMostDeprived20Pct: counts[0] + counts[1],
    decileCounts: DEPRIVATION_DECILE_COLORS.map((color, idx) => ({
      decile: idx + 1,
      count: counts[idx],
      color,
    })),
    mostDeprivedWard,
    leastDeprivedWard,
  };
}

export function formatRank(rank: number): string {
  return Math.round(rank).toLocaleString('en-GB');
}

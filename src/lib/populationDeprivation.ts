import {
  AGE_BAND_MAP,
  WARDS,
  getBoroughSummary,
  getWardSummary,
  type AgeBandId,
  type DistrictName,
  type SexFilter,
} from './populationMetrics';
import {
  MODEL_2025_AGE_BAND_MAP,
  getModel2025BoroughCohortTotal,
  getModel2025WardSummary,
  type Model2025AgeBandId,
} from './population2025Metrics';
import {
  DEPRIVATION_BY_CODE,
  OLDHAM_WARD_TOTAL,
  type DeprivationMeasureId,
} from './deprivationMetrics';

export type DeprivationThresholdId = 'decile1' | 'decile1_2';
export type PopulationVintageId = '2024' | '2025';

export interface MatchingDeprivationWard {
  wardCode: string;
  wardName: string;
  district: DistrictName;
  count: number;
  englandDecile: number;
  englandRank: number;
  oldhamRank: number;
}

export interface PopulationByDeprivationResult {
  vintage: PopulationVintageId;
  ageBandLabel: string;
  ageBandShortLabel: string;
  sex: SexFilter;
  measure: DeprivationMeasureId;
  threshold: DeprivationThresholdId;
  headline: string;
  matchingCount: number;
  oldhamGroupTotal: number;
  shareOfOldhamGroupPct: number;
  matchingWardCount: number;
  totalWardCount: number;
  matchingWards: MatchingDeprivationWard[];
}

function build2024Headline(
  ageBand: AgeBandId,
  sex: SexFilter,
  measure: DeprivationMeasureId,
  threshold: DeprivationThresholdId
): string {
  const bandShort = AGE_BAND_MAP[ageBand].shortLabel;
  const sexSubject =
    sex === 'female'
      ? 'Female residents'
      : sex === 'male'
        ? 'Male residents'
        : 'Residents';
  const decilePhrase =
    threshold === 'decile1'
      ? 'England’s most deprived tenth'
      : 'England’s most deprived 20%';
  const measurePhrase =
    measure === 'idaci' ? 'child income deprivation' : 'overall deprivation';

  return `${sexSubject} aged ${bandShort} living in Oldham wards in ${decilePhrase} for ${measurePhrase}`;
}

function build2025Headline(
  ageBand: Model2025AgeBandId,
  measure: DeprivationMeasureId,
  threshold: DeprivationThresholdId
): string {
  const bandShort = MODEL_2025_AGE_BAND_MAP[ageBand].shortLabel;
  const decilePhrase =
    threshold === 'decile1'
      ? 'England’s most deprived tenth'
      : 'England’s most deprived 20%';
  const measurePhrase =
    measure === 'idaci' ? 'child income deprivation' : 'overall deprivation';

  return `Modelled residents aged ${bandShort} living in wards in ${decilePhrase} for ${measurePhrase}`;
}

/**
 * Joins existing static Population (2024 ONS) and Deprivation (2025 JSNA) datasets on ward_code
 * and sums the selected age-and-sex population across matching England decile wards.
 */
export function computePopulationByDeprivation(
  ageBand: AgeBandId,
  sex: SexFilter,
  measure: DeprivationMeasureId,
  threshold: DeprivationThresholdId
): PopulationByDeprivationResult {
  const maxDecile = threshold === 'decile1' ? 1 : 2;
  const boroughGroup = getBoroughSummary(ageBand, sex);
  const matchingWards: MatchingDeprivationWard[] = [];

  for (const ward of WARDS) {
    const dep = DEPRIVATION_BY_CODE[ward.wardCode];
    if (!dep) continue;

    const englandDecile =
      measure === 'imd' ? dep.imd_england_ward_decile : dep.idaci_england_ward_decile;
    if (englandDecile > maxDecile) continue;

    const pop = getWardSummary(ward.wardCode, ageBand, sex);
    if (!pop) continue;

    matchingWards.push({
      wardCode: ward.wardCode,
      wardName: ward.wardName,
      district: ward.district,
      count: pop.count,
      englandDecile,
      englandRank: measure === 'imd' ? dep.imd_england_rank : dep.idaci_england_rank,
      oldhamRank: measure === 'imd' ? dep.imd_oldham_rank : dep.idaci_oldham_rank,
    });
  }

  matchingWards.sort((a, b) => a.oldhamRank - b.oldhamRank);

  const matchingCount = matchingWards.reduce((sum, w) => sum + w.count, 0);
  const oldhamGroupTotal = boroughGroup.count;
  const shareOfOldhamGroupPct =
    oldhamGroupTotal > 0 ? (matchingCount / oldhamGroupTotal) * 100 : 0;

  const bandCfg = AGE_BAND_MAP[ageBand];

  return {
    vintage: '2024',
    ageBandLabel: bandCfg.label,
    ageBandShortLabel: bandCfg.shortLabel,
    sex,
    measure,
    threshold,
    headline: build2024Headline(ageBand, sex, measure, threshold),
    matchingCount,
    oldhamGroupTotal,
    shareOfOldhamGroupPct,
    matchingWardCount: matchingWards.length,
    totalWardCount: OLDHAM_WARD_TOTAL,
    matchingWards,
  };
}

/**
 * Joins the 2025 modelled ward population dataset (all sexes) and Deprivation (2025 JSNA)
 * on ward_code, using the matching 2025 modelled Oldham cohort total as denominator.
 */
export function computeModel2025PopulationByDeprivation(
  ageBand: Model2025AgeBandId,
  measure: DeprivationMeasureId,
  threshold: DeprivationThresholdId
): PopulationByDeprivationResult {
  const maxDecile = threshold === 'decile1' ? 1 : 2;
  const oldhamGroupTotal = getModel2025BoroughCohortTotal(ageBand);
  const matchingWards: MatchingDeprivationWard[] = [];

  for (const ward of WARDS) {
    const dep = DEPRIVATION_BY_CODE[ward.wardCode];
    if (!dep) continue;

    const englandDecile =
      measure === 'imd' ? dep.imd_england_ward_decile : dep.idaci_england_ward_decile;
    if (englandDecile > maxDecile) continue;

    const pop = getModel2025WardSummary(ward.wardCode, ageBand);
    if (!pop) continue;

    matchingWards.push({
      wardCode: ward.wardCode,
      wardName: ward.wardName,
      district: ward.district,
      count: pop.count,
      englandDecile,
      englandRank: measure === 'imd' ? dep.imd_england_rank : dep.idaci_england_rank,
      oldhamRank: measure === 'imd' ? dep.imd_oldham_rank : dep.idaci_oldham_rank,
    });
  }

  matchingWards.sort((a, b) => a.oldhamRank - b.oldhamRank);

  const matchingCount = matchingWards.reduce((sum, w) => sum + w.count, 0);
  const shareOfOldhamGroupPct =
    oldhamGroupTotal > 0 ? (matchingCount / oldhamGroupTotal) * 100 : 0;

  const bandCfg = MODEL_2025_AGE_BAND_MAP[ageBand];

  return {
    vintage: '2025',
    ageBandLabel: bandCfg.label,
    ageBandShortLabel: bandCfg.shortLabel,
    sex: 'all',
    measure,
    threshold,
    headline: build2025Headline(ageBand, measure, threshold),
    matchingCount,
    oldhamGroupTotal,
    shareOfOldhamGroupPct,
    matchingWardCount: matchingWards.length,
    totalWardCount: OLDHAM_WARD_TOTAL,
    matchingWards,
  };
}

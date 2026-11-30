export type NeetPeriodId = 'june_2026' | 'june_2024';

export type ExclusionsPeriodId = 'full_2024_25' | 'autumn_2024_25' | 'autumn_2025_26';

export interface ExclusionsPeriodOption {
  id: ExclusionsPeriodId;
  label: string;
  shortLabel: string;
  timeIdentifier: 'Academic year' | 'Autumn term';
  timePeriod: '202425' | '202526';
}

export const EXCLUSIONS_PERIOD_OPTIONS: readonly ExclusionsPeriodOption[] = [
  {
    id: 'full_2024_25',
    label: 'Full year 2024/25',
    shortLabel: 'Full 2024/25',
    timeIdentifier: 'Academic year',
    timePeriod: '202425',
  },
  {
    id: 'autumn_2024_25',
    label: 'Autumn 2024/25',
    shortLabel: 'Aut 2024/25',
    timeIdentifier: 'Autumn term',
    timePeriod: '202425',
  },
  {
    id: 'autumn_2025_26',
    label: 'Autumn 2025/26',
    shortLabel: 'Aut 2025/26',
    timeIdentifier: 'Autumn term',
    timePeriod: '202526',
  },
] as const;

export interface DfeNumericCell {
  value: number | null;
  flag: string | null;
  raw: string;
}

export interface NeetWardPeriodEntry {
  ratePct: number | null;
  status: string;
  sourceOrganisation?: string;
  sourceUrl: string;
  sourcePage: string;
  sourceNotesPage?: string;
  note?: string;
}

export interface NeetWardRecord {
  wardCode: string;
  wardName: string;
  district: string;
  june2026: NeetWardPeriodEntry;
  june2024: NeetWardPeriodEntry;
}

export interface SchoolAbsenceMetrics {
  period: string;
  phase: string;
  enrolments: DfeNumericCell;
  overallPct: DfeNumericCell;
  authorisedPct: DfeNumericCell;
  unauthorisedPct: DfeNumericCell;
  persistentCount: DfeNumericCell;
  persistentPct: DfeNumericCell;
  severeCount: DfeNumericCell;
  severePct: DfeNumericCell;
}

export interface SchoolExclusionsMetrics {
  periodId?: ExclusionsPeriodId;
  period: string;
  timePeriod?: string;
  timeIdentifier?: string;
  phase: string;
  isAlternativeProvision?: boolean;
  sourceDataset?: string;
  sourceUrl?: string;
  headcount: DfeNumericCell;
  suspensions: DfeNumericCell;
  suspensionsRate: DfeNumericCell;
  pupilsOnePlusSusp: DfeNumericCell;
  pupilsOnePlusSuspRate: DfeNumericCell;
  permExclusions: DfeNumericCell;
  permExclusionsRate: DfeNumericCell;
}

export interface SchoolSenMetrics {
  period: string;
  phase: string;
  totalPupils: DfeNumericCell;
  ehcp: DfeNumericCell;
  senSupport: DfeNumericCell;
  specialistUnit: string | null;
  topNeeds: Array<{
    need: string;
    ehcp: number;
    senSupport: number;
    total: number;
  }>;
}

export interface SchoolEducationPackMetrics {
  urn: string;
  schoolName: string;
  absence?: SchoolAbsenceMetrics;
  exclusions?: SchoolExclusionsMetrics;
  exclusionsByPeriod?: Partial<Record<ExclusionsPeriodId, SchoolExclusionsMetrics>>;
  sen?: SchoolSenMetrics;
}

export interface UnmatchedSchoolExclusionRow {
  urn: string;
  schoolName: string;
  educationPhase: string;
  periodId: ExclusionsPeriodId;
  periodLabel: string;
  timePeriod: string;
  timeIdentifier: string;
  headcount: DfeNumericCell;
  permExclusions: DfeNumericCell;
  permExclusionsRate: DfeNumericCell;
  suspensions: DfeNumericCell;
  suspensionsRate: DfeNumericCell;
  pupilsOnePlusSusp: DfeNumericCell;
  pupilsOnePlusSuspRate: DfeNumericCell;
  sourceUrl: string;
  reason: string;
}

export interface BoroughExclusionRow {
  phase: string;
  numSchools: DfeNumericCell;
  headcount: DfeNumericCell;
  permExclusions: DfeNumericCell;
  permExclusionsRate: DfeNumericCell;
  suspensions: DfeNumericCell;
  suspensionsRate: DfeNumericCell;
  pupilsOnePlusSusp: DfeNumericCell;
  pupilsOnePlusSuspRate: DfeNumericCell;
  sourceDataset: string;
  sourceUrl: string;
  note?: string;
}

export interface BoroughExclusionsPeriodSummary {
  periodId: ExclusionsPeriodId;
  label: string;
  timeIdentifier: string;
  timePeriod: string;
  sourceUrl: string;
  total: BoroughExclusionRow | null;
  byPhase: BoroughExclusionRow[];
  alternativeProvision: BoroughExclusionRow | null;
}

export interface BoroughExclusionsSummary {
  sourceUrl: string;
  byPeriod: Record<ExclusionsPeriodId, BoroughExclusionsPeriodSummary>;
}

export interface BoroughAbsencePhase {
  phase: string;
  numSchools: number | null;
  enrolments: number | null;
  overallPct: number | null;
  persistentCount: number | null;
  persistentPct: number | null;
  severeCount: number | null;
  severePct: number | null;
}

export interface BoroughAbsenceCharacteristic {
  characteristic: string;
  breakdown: string;
  enrolments: number | null;
  overallPct: number | null;
  persistentPct: number | null;
  severePct: number | null;
  flag: string | null;
}

export interface BoroughAlternativeProvisionSummary {
  period: string;
  sourceUrl: string;
  schoolArrangedByReason: Array<{ reason: string; pupils: number | null; raw: string }>;
  schoolArrangedBySetting: Array<{ setting: string; pupils: number | null; raw: string }>;
  laFundedBySetting: Array<{ setting: string; placements: number | null; raw: string }>;
  laFundedTotalPupils: number | null;
  laFundedByAge: Array<{ age: string; pupils: number | null }>;
}

export interface BoroughEhcPlansSummary {
  period: string;
  sourceUrl: string;
  totalPlans: number | null;
  ages10to15: number;
  ages16to18: number;
  ages19to25: number;
  byAge: Array<{ age: string; count: number | null; raw: string }>;
  topSettings: Array<{ setting: string; count: number | null; pct: number | null; raw: string }>;
}

export interface BiDataGapItem {
  id: string;
  title: string;
  publishedGeography: string;
  gap: string;
}

export interface EducationPackFileEntry {
  file: string;
  rows?: number;
  features?: number;
  geography: string;
  periods: string;
}

export interface EducationPackBundle {
  generatedAt: string;
  laCode: string;
  laName: string;
  neet: {
    ageBand: string;
    boroughBenchmark: { june_2026: number; june_2024: number };
    periods: Array<{
      id: NeetPeriodId;
      label: string;
      source: string;
      verifiedWards: number;
    }>;
    saddleworthSouthNote: string;
    byWardCode: Record<string, NeetWardRecord>;
  };
  schoolsByUrn: Record<string, SchoolEducationPackMetrics>;
  schoolUrnJoins: {
    existing_education_sites_total: number;
    existing_sites_with_urn: number;
    absence_2025_26: { total_oldham_rows: number; matched_urns: number; unmatched_count: number };
    exclusions_2024_25: { total_oldham_rows: number; matched_urns: number; unmatched_count: number };
    exclusions_all_periods?: {
      total_rows: number;
      matched_rows: number;
      unmatched_rows: number;
      by_period: Record<
        ExclusionsPeriodId,
        { total: number; matched: number; unmatched: number }
      >;
    };
    sen_school_2025_26: { total_oldham_urns: number; matched_urns: number; unmatched_count: number };
  };
  unmatchedExclusions?: UnmatchedSchoolExclusionRow[];
  borough: {
    exclusions?: BoroughExclusionsSummary;
    absence: {
      period: string;
      sourceUrl: string;
      byPhase: BoroughAbsencePhase[];
      byCharacteristic: BoroughAbsenceCharacteristic[];
    };
    alternativeProvision: BoroughAlternativeProvisionSummary;
    ehcPlans: BoroughEhcPlansSummary;
  };
  biDataGaps: BiDataGapItem[];
  packFiles: EducationPackFileEntry[];
}

export interface NeetBandStyle {
  id: string;
  label: string;
  min: number;
  max: number;
  fill: string;
  stroke: string;
  badgeBg: string;
  badgeText: string;
  outlineWeight: number;
}

/**
 * 5-band cobalt-indigo NEET rate scale.
 * Identical across June 2024 and June 2026 so colours are directly comparable,
 * and high-contrast when overlaid on top of the green-yellow-orange-red
 * public transport travel-time heat map.
 */
export const NEET_COLOR_BANDS: readonly NeetBandStyle[] = [
  {
    id: 'under_2_5',
    label: 'Under 2.5%',
    min: 0,
    max: 2.5,
    fill: '#e0e7ff',
    stroke: '#6366f1',
    badgeBg: '#eef2ff',
    badgeText: '#312e81',
    outlineWeight: 1.5,
  },
  {
    id: '2_5_to_3_5',
    label: '2.5–3.4%',
    min: 2.5,
    max: 3.5,
    fill: '#c7d2fe',
    stroke: '#4f46e5',
    badgeBg: '#e0e7ff',
    badgeText: '#1e1b4b',
    outlineWeight: 2,
  },
  {
    id: '3_5_to_4_5',
    label: '3.5–4.4%',
    min: 3.5,
    max: 4.5,
    fill: '#818cf8',
    stroke: '#4338ca',
    badgeBg: '#4338ca',
    badgeText: '#ffffff',
    outlineWeight: 2.4,
  },
  {
    id: '4_5_to_5_5',
    label: '4.5–5.4%',
    min: 4.5,
    max: 5.5,
    fill: '#4338ca',
    stroke: '#312e81',
    badgeBg: '#312e81',
    badgeText: '#ffffff',
    outlineWeight: 3,
  },
  {
    id: '5_5_plus',
    label: '5.5%+',
    min: 5.5,
    max: Infinity,
    fill: '#1e1b4b',
    stroke: '#1e1b4b',
    badgeBg: '#1e1b4b',
    badgeText: '#ffffff',
    outlineWeight: 3.5,
  },
] as const;

export const NEET_MISSING_STYLE: NeetBandStyle = {
  id: 'missing',
  label: 'Unverified / missing',
  min: -1,
  max: -1,
  fill: '#cbd5e1',
  stroke: '#64748b',
  badgeBg: '#f1f5f9',
  badgeText: '#475569',
  outlineWeight: 1.5,
};

export function getNeetBandStyle(ratePct: number | null | undefined): NeetBandStyle {
  if (ratePct === null || ratePct === undefined || !Number.isFinite(ratePct)) {
    return NEET_MISSING_STYLE;
  }
  for (const band of NEET_COLOR_BANDS) {
    if (ratePct >= band.min && ratePct < band.max) return band;
  }
  return NEET_COLOR_BANDS[NEET_COLOR_BANDS.length - 1];
}

export function getNeetPeriodEntry(
  record: NeetWardRecord | null | undefined,
  period: NeetPeriodId
): NeetWardPeriodEntry | null {
  if (!record) return null;
  return period === 'june_2026' ? record.june2026 : record.june2024;
}

export function getSchoolExclusionsForPeriod(
  metrics: SchoolEducationPackMetrics | null | undefined,
  period: ExclusionsPeriodId
): SchoolExclusionsMetrics | null {
  if (!metrics) return null;
  if (metrics.exclusionsByPeriod && metrics.exclusionsByPeriod[period]) {
    return metrics.exclusionsByPeriod[period] ?? null;
  }
  if (period === 'full_2024_25' && metrics.exclusions) {
    return metrics.exclusions;
  }
  return null;
}

export function formatDfeCell(
  cell: DfeNumericCell | undefined,
  opts?: { suffix?: string; decimals?: number; missingLabel?: string }
): string {
  const missing = opts?.missingLabel ?? 'Unavailable';
  if (!cell) return missing;
  if (cell.value !== null && Number.isFinite(cell.value)) {
    const decimals = opts?.decimals ?? (Number.isInteger(cell.value) ? 0 : 1);
    const formatted =
      decimals === 0
        ? Math.round(cell.value).toLocaleString('en-GB')
        : cell.value.toFixed(decimals);
    return `${formatted}${opts?.suffix ?? ''}`;
  }
  if (cell.flag === 'c') return 'Suppressed (c)';
  if (cell.flag === 'x') return 'Unavailable (x)';
  if (cell.flag === 'z') return 'Not applicable (z)';
  if (cell.flag === 'u') return 'Low reliability (u)';
  return missing;
}

export const EDUCATION_PACK_JSON_URL = '/data/oldham-education-pack.json';

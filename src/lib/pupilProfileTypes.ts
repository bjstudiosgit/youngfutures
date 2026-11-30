export const OLDHAM_LA_CODE = 'E08000004';
export const DFE_SPC_CENSUS_DATE_ISO = '2026-01-15';
export const DFE_SPC_CENSUS_LABEL = 'January 2026';
export const DFE_SPC_RELEASE_URL =
  'https://explore-education-statistics.service.gov.uk/find-statistics/school-pupils-and-their-characteristics/2025-26/explore';
export const DFE_SPC_CSV_URL =
  'https://content.explore-education-statistics.service.gov.uk/api/releases/3169400e-e208-4e6c-be15-77f49efcb9c0/files/3d6359e3-0733-4a4c-a829-66aec003966d';

export type EducationPinColorMode = 'category' | 'fsm';

/**
 * Distinct published states for DfE Explore Education Statistics cells:
 * - value: published numeric count or percentage
 * - suppressed: DfE statistical disclosure suppression ('c' / 'low')
 * - unavailable: DfE 'z' (not applicable / not collected), 'x' (not available), ':' or blank
 * - unknown: DfE 'u' (unknown)
 */
export type CensusCell =
  | { status: 'value'; value: number }
  | { status: 'suppressed'; raw: string }
  | { status: 'unavailable'; raw: string; reason?: string }
  | { status: 'unknown'; raw: string };

export interface CensusCountAndPct {
  count: CensusCell;
  pct: CensusCell;
}

export interface CensusCategoryRow {
  code: string;
  label: string;
  broadGroup?: BroadEthnicityGroupId;
  count: CensusCell;
  pct: CensusCell;
}

export type BroadEthnicityGroupId =
  | 'white'
  | 'mixed'
  | 'asian'
  | 'black'
  | 'other'
  | 'unclassified';

export interface BroadEthnicityGroupMeta {
  id: BroadEthnicityGroupId;
  label: string;
  shortLabel: string;
  color: string;
}

export const BROAD_ETHNICITY_GROUPS: readonly BroadEthnicityGroupMeta[] = [
  { id: 'white', label: 'White', shortLabel: 'White', color: '#0284c7' },
  { id: 'asian', label: 'Asian or Asian British', shortLabel: 'Asian', color: '#0d9488' },
  { id: 'black', label: 'Black, Black British, Caribbean or African', shortLabel: 'Black', color: '#7c3aed' },
  { id: 'mixed', label: 'Mixed or Multiple ethnic groups', shortLabel: 'Mixed', color: '#d97706' },
  { id: 'other', label: 'Any other ethnic group', shortLabel: 'Other', color: '#db2777' },
  { id: 'unclassified', label: 'Unclassified (unknown)', shortLabel: 'Unclassified', color: '#94a3b8' },
] as const;

export interface CensusBreakdownItem {
  code: string;
  label: string;
  count: CensusCell;
}

export interface SchoolPupilProfile {
  urn: string;
  laestab: string;
  schoolName: string;
  phaseTypeGrouping: string;
  typeOfEstablishment: string;
  sexOfSchool: string;
  timePeriod: string;
  censusDate: string; // YYYY-MM-DD (2026-01-15)
  headcount: CensusCell;
  fullTimePupils: CensusCell;
  partTimePupils: CensusCell;
  ftePupils: CensusCell;
  sex: {
    female: CensusCell;
    male: CensusCell;
  };
  yearGroups: {
    available: boolean;
    unavailableReason?: string;
    items: CensusBreakdownItem[];
  };
  ages: {
    available: boolean;
    unavailableReason?: string;
    items: CensusBreakdownItem[];
  };
  fsm: {
    eligible: CensusCountAndPct;
    takingOnCensusDay: CensusCountAndPct;
    performanceTablesDenominator: CensusCell;
    performanceTablesEligible: CensusCountAndPct;
  };
  firstLanguage: {
    english: CensusCountAndPct;
    otherThanEnglish: CensusCountAndPct;
    unclassified: CensusCountAndPct;
  };
  ethnicity: {
    categories: CensusCategoryRow[];
  };
  youngCarers: CensusCountAndPct;
  compulsorySchoolAgeRounded: CensusCell;
  hasPartialData: boolean;
  partialDomains: string[];
}

export interface PupilProfileDatasetMeta {
  importedAt: string;
  sourceName: string;
  sourceReleaseUrl: string;
  sourceCsvUrl: string;
  laCode: string;
  laName: string;
  timePeriod: string;
  censusDate: string;
  totalOldhamSourceRows: number;
  matchedEducationSites: number;
  unmatchedSourceUrns: Array<{
    urn: string;
    schoolName: string;
    phaseTypeGrouping: string;
    headcount: number | null;
  }>;
  partialDataMatchedUrns: string[];
  fsmNumericMatchedCount: number;
  reconciledRollExactMatches: number;
  reconciledRollMismatches: Array<{
    urn: string;
    schoolName: string;
    existingRoll: number;
    censusRoll: number;
  }>;
}

export interface OldhamPupilProfileDataset {
  meta: PupilProfileDatasetMeta;
  profilesByUrn: Record<string, SchoolPupilProfile>;
}

export interface FsmColorBand {
  id: string;
  label: string;
  shortLabel: string;
  minInclusive: number;
  maxExclusive: number;
  color: string;
  selectedColor: string;
}

/**
 * 5-class sequential amber-to-burgundy ramp for Free school meal eligibility (%)
 * providing high contrast against map tiles and clear separation from neutral unavailable grey.
 */
export const FSM_COLOR_BANDS: readonly FsmColorBand[] = [
  {
    id: 'under-15',
    label: 'Under 15%',
    shortLabel: '<15%',
    minInclusive: 0,
    maxExclusive: 15,
    color: '#fef08a',
    selectedColor: '#a16207',
  },
  {
    id: '15-25',
    label: '15% to 24.9%',
    shortLabel: '15–24.9%',
    minInclusive: 15,
    maxExclusive: 25,
    color: '#fdba74',
    selectedColor: '#c2410c',
  },
  {
    id: '25-35',
    label: '25% to 34.9%',
    shortLabel: '25–34.9%',
    minInclusive: 25,
    maxExclusive: 35,
    color: '#f97316',
    selectedColor: '#9a3412',
  },
  {
    id: '35-50',
    label: '35% to 49.9%',
    shortLabel: '35–49.9%',
    minInclusive: 35,
    maxExclusive: 50,
    color: '#dc2626',
    selectedColor: '#7f1d1d',
  },
  {
    id: '50-plus',
    label: '50% and over',
    shortLabel: '50%+',
    minInclusive: 50,
    maxExclusive: Infinity,
    color: '#881337',
    selectedColor: '#4c0519',
  },
] as const;

export const FSM_UNAVAILABLE_COLOR = '#94a3b8';
export const FSM_UNAVAILABLE_SELECTED_COLOR = '#475569';

export function getFsmBandForPct(pct: number | null | undefined): FsmColorBand | null {
  if (typeof pct !== 'number' || !Number.isFinite(pct) || pct < 0) return null;
  for (const band of FSM_COLOR_BANDS) {
    if (pct >= band.minInclusive && pct < band.maxExclusive) {
      return band;
    }
  }
  return FSM_COLOR_BANDS[FSM_COLOR_BANDS.length - 1];
}

export function getFsmNumericPct(profile: SchoolPupilProfile | null | undefined): number | null {
  if (!profile) return null;
  return profile.fsm.eligible.pct.status === 'value' ? profile.fsm.eligible.pct.value : null;
}

export function formatCensusCell(
  cell: CensusCell,
  kind: 'count' | 'pct' | 'decimal' = 'count'
): string {
  if (cell.status === 'value') {
    if (kind === 'pct') return `${cell.value.toFixed(1)}%`;
    if (kind === 'decimal') return cell.value.toLocaleString('en-GB', { maximumFractionDigits: 1 });
    return Math.round(cell.value).toLocaleString('en-GB');
  }
  if (cell.status === 'suppressed') return 'Suppressed';
  if (cell.status === 'unknown') return 'Unknown';
  return cell.reason ? `Unavailable (${cell.reason})` : 'Unavailable';
}

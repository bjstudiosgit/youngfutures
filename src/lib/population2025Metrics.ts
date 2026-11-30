import {
  OLDHAM_POPULATION_2025,
  type Model2025WardTuple,
} from '../data/oldhamPopulation2025';
import {
  AGE_BAND_MAP,
  DISTRICTS_BY_NAME,
  WARDS,
  WARDS_BY_CODE,
  type AgeBandId,
  type DistrictName,
  type MetricMode,
  type SexFilter,
} from './populationMetrics';

export type Model2025AgeBandId =
  | '10-25'
  | '10-17'
  | '10-15'
  | '16-17'
  | '18-21'
  | '22-25';

export interface Model2025AgeBandConfig {
  id: Model2025AgeBandId;
  label: string;
  shortLabel: string;
  /** Indices into the 4-tuple [10-15, 16-17, 18-21, 22-25] */
  tupleIndices: readonly number[];
  /** Inclusive start/end indices in the 19-element official borough array (age 8 = index 1) */
  officialStartIndex: number;
  officialEndIndex: number;
  includes18to25: boolean;
}

export const MODEL_2025_AGE_BANDS: readonly Model2025AgeBandConfig[] = [
  {
    id: '10-25',
    label: 'Ages 10–25',
    shortLabel: '10–25',
    tupleIndices: [0, 1, 2, 3],
    officialStartIndex: 3,
    officialEndIndex: 18,
    includes18to25: true,
  },
  {
    id: '10-17',
    label: 'Ages 10–17',
    shortLabel: '10–17',
    tupleIndices: [0, 1],
    officialStartIndex: 3,
    officialEndIndex: 10,
    includes18to25: false,
  },
  {
    id: '10-15',
    label: 'Ages 10–15',
    shortLabel: '10–15',
    tupleIndices: [0],
    officialStartIndex: 3,
    officialEndIndex: 8,
    includes18to25: false,
  },
  {
    id: '16-17',
    label: 'Ages 16–17',
    shortLabel: '16–17',
    tupleIndices: [1],
    officialStartIndex: 9,
    officialEndIndex: 10,
    includes18to25: false,
  },
  {
    id: '18-21',
    label: 'Ages 18–21',
    shortLabel: '18–21',
    tupleIndices: [2],
    officialStartIndex: 11,
    officialEndIndex: 14,
    includes18to25: true,
  },
  {
    id: '22-25',
    label: 'Ages 22–25',
    shortLabel: '22–25',
    tupleIndices: [3],
    officialStartIndex: 15,
    officialEndIndex: 18,
    includes18to25: true,
  },
] as const;

export const MODEL_2025_SUB_BAND_IDS: readonly Model2025AgeBandId[] = [
  '10-15',
  '16-17',
  '18-21',
  '22-25',
] as const;

export const MODEL_2025_AGE_BAND_MAP: Record<Model2025AgeBandId, Model2025AgeBandConfig> =
  MODEL_2025_AGE_BANDS.reduce(
    (acc, band) => {
      acc[band.id] = band;
      return acc;
    },
    {} as Record<Model2025AgeBandId, Model2025AgeBandConfig>
  );

export interface Model2025AreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  memberWards?: string[];
  /** Modelled count for the selected 2025 age band (all sexes) */
  count: number;
  /** Matching 2025 Oldham modelled cohort total (denominator for Share of Oldham cohort) */
  oldhamCohortTotal: number;
  /** Exact percentage: (count / oldhamCohortTotal) * 100 */
  cohortSharePct: number;
  /** Total modelled ages 10–25 in this area */
  ages10to25Count: number;
  /** Total modelled ages 10–17 in this area */
  ages10to17Count: number;
  /** Breakdown across the 4 supplied non-overlapping model bands (10–15, 16–17, 18–21, 22–25) */
  subBands: Array<{
    id: Model2025AgeBandId;
    shortLabel: string;
    count: number;
    cohortSharePct: number;
  }>;
}

export interface Official2025BoroughSummary {
  allAgeAll: number;
  allAgeFemale: number;
  allAgeMale: number;
  /** All-age denominator for the requested sex */
  allAgeSelectedSex: number;
  ages8to25All: number;
  ages8to25Female: number;
  ages8to25Male: number;
  ages10to18All: number;
  ages10to18SelectedSex: number;
  /** Count matching the requested age band & sex */
  selectedBandCount: number;
  selectedBandSharePct: number;
  selectedBandFemaleCount: number;
  selectedBandMaleCount: number;
  selectedBandLabel: string;
  selectedBandShortLabel: string;
}

function sumTupleIndices(
  tuple: Model2025WardTuple,
  indices: readonly number[]
): number {
  let total = 0;
  for (const idx of indices) {
    total += tuple[idx] ?? 0;
  }
  return total;
}

function addTuples(
  a: readonly [number, number, number, number],
  b: Model2025WardTuple
): [number, number, number, number] {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]];
}

function sumOfficialRange(arr: readonly number[], startIdx: number, endIdx: number): number {
  let total = 0;
  for (let i = startIdx; i <= endIdx; i++) {
    total += arr[i] ?? 0;
  }
  return total;
}

const ZERO_TUPLE: [number, number, number, number] = [0, 0, 0, 0];

/** All 20 official wards joined strictly by ward_code to the 2025 modelled arrays */
export const MODEL_2025_MATCHED_WARD_COUNT: number = WARDS.filter(
  (w) => w.wardCode in OLDHAM_POPULATION_2025.wards
).length;

/** Borough modelled 4-tuple derived by summing all 20 matched wards */
export const MODEL_2025_BOROUGH_TUPLE: Model2025WardTuple = WARDS.reduce<
  [number, number, number, number]
>((acc, ward) => {
  const tuple = OLDHAM_POPULATION_2025.wards[ward.wardCode];
  return tuple ? addTuples(acc, tuple) : acc;
}, ZERO_TUPLE);

/** District modelled 4-tuples derived strictly by summing member wards */
export const MODEL_2025_DISTRICT_TUPLES: Record<DistrictName, Model2025WardTuple> = (
  ['Central', 'East', 'North', 'South', 'West'] as const
).reduce(
  (acc, districtName) => {
    const dist = DISTRICTS_BY_NAME[districtName];
    const summed = dist.wardCodes.reduce<[number, number, number, number]>(
      (sum, code) => {
        const tuple = OLDHAM_POPULATION_2025.wards[code];
        return tuple ? addTuples(sum, tuple) : sum;
      },
      ZERO_TUPLE
    );
    acc[districtName] = summed;
    return acc;
  },
  {} as Record<DistrictName, Model2025WardTuple>
);

export function getModel2025BoroughCohortTotal(ageBand: Model2025AgeBandId): number {
  const cfg = MODEL_2025_AGE_BAND_MAP[ageBand];
  return sumTupleIndices(MODEL_2025_BOROUGH_TUPLE, cfg.tupleIndices);
}

function buildModel2025Summary(
  id: string,
  name: string,
  subtitle: string,
  geography: 'borough' | 'district' | 'ward',
  tuple: Model2025WardTuple,
  ageBand: Model2025AgeBandId,
  extra?: {
    wardCode?: string;
    district?: DistrictName;
    memberWards?: string[];
  }
): Model2025AreaSummary {
  const cfg = MODEL_2025_AGE_BAND_MAP[ageBand];
  const count = sumTupleIndices(tuple, cfg.tupleIndices);
  const oldhamCohortTotal = getModel2025BoroughCohortTotal(ageBand);
  const cohortSharePct = oldhamCohortTotal > 0 ? (count / oldhamCohortTotal) * 100 : 0;

  const ages10to25Count = sumTupleIndices(
    tuple,
    MODEL_2025_AGE_BAND_MAP['10-25'].tupleIndices
  );
  const ages10to17Count = sumTupleIndices(
    tuple,
    MODEL_2025_AGE_BAND_MAP['10-17'].tupleIndices
  );

  const subBands = MODEL_2025_SUB_BAND_IDS.map((subId) => {
    const subCfg = MODEL_2025_AGE_BAND_MAP[subId];
    const subCount = sumTupleIndices(tuple, subCfg.tupleIndices);
    const subOldham = getModel2025BoroughCohortTotal(subId);
    return {
      id: subId,
      shortLabel: subCfg.shortLabel,
      count: subCount,
      cohortSharePct: subOldham > 0 ? (subCount / subOldham) * 100 : 0,
    };
  });

  return {
    id,
    name,
    subtitle,
    geography,
    ...extra,
    count,
    oldhamCohortTotal,
    cohortSharePct,
    ages10to25Count,
    ages10to17Count,
    subBands,
  };
}

export function getModel2025BoroughSummary(
  ageBand: Model2025AgeBandId
): Model2025AreaSummary {
  return buildModel2025Summary(
    'oldham-2025-model',
    'Oldham Borough',
    '20 wards · 5 districts · 2025 modelled estimate',
    'borough',
    MODEL_2025_BOROUGH_TUPLE,
    ageBand
  );
}

export function getModel2025WardSummary(
  wardCode: string,
  ageBand: Model2025AgeBandId
): Model2025AreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  const tuple = OLDHAM_POPULATION_2025.wards[wardCode];
  if (!ward || !tuple) return null;

  return buildModel2025Summary(
    ward.wardCode,
    ward.wardName,
    `${ward.district} District · ${ward.wardCode}`,
    'ward',
    tuple,
    ageBand,
    { wardCode: ward.wardCode, district: ward.district }
  );
}

export function getModel2025DistrictSummary(
  districtName: DistrictName,
  ageBand: Model2025AgeBandId
): Model2025AreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  const tuple = MODEL_2025_DISTRICT_TUPLES[districtName];
  if (!dist || !tuple) return null;

  return buildModel2025Summary(
    dist.district,
    `${dist.district} District`,
    `${dist.wardCodes.length} wards aggregated · 2025 modelled estimate`,
    'district',
    tuple,
    ageBand,
    { district: dist.district, memberWards: dist.wardNames }
  );
}

export function getModel2025MetricValue(
  summary: Model2025AreaSummary,
  metric: MetricMode
): number {
  return metric === 'share' ? summary.cohortSharePct : summary.count;
}

/**
 * Computes the official 30 June 2025 ONS via Nomis Oldham borough population summary
 * strictly by summing the supplied official borough arrays. Supports both 2024-style
 * exact age bands (with Male/Female) and 2025 model age bands.
 */
export function getOfficial2025BoroughSummary(
  ageBand: AgeBandId | Model2025AgeBandId,
  sex: SexFilter
): Official2025BoroughSummary {
  const { All, Female, Male } = OLDHAM_POPULATION_2025.borough;
  const activeArr = sex === 'female' ? Female : sex === 'male' ? Male : All;

  let startIdx: number;
  let endIdx: number;
  let label: string;
  let shortLabel: string;

  if (ageBand in AGE_BAND_MAP) {
    const cfg = AGE_BAND_MAP[ageBand as AgeBandId];
    startIdx = cfg.startIndex;
    endIdx = cfg.endIndex;
    label = cfg.label;
    shortLabel = cfg.shortLabel;
  } else {
    const cfg = MODEL_2025_AGE_BAND_MAP[ageBand as Model2025AgeBandId];
    startIdx = cfg.officialStartIndex;
    endIdx = cfg.officialEndIndex;
    label = cfg.label;
    shortLabel = cfg.shortLabel;
  }

  const allAgeAll = All[0];
  const allAgeFemale = Female[0];
  const allAgeMale = Male[0];
  const allAgeSelectedSex = activeArr[0];

  const ages8to25All = sumOfficialRange(All, 1, 18);
  const ages8to25Female = sumOfficialRange(Female, 1, 18);
  const ages8to25Male = sumOfficialRange(Male, 1, 18);
  const ages10to18All = sumOfficialRange(All, 3, 11);
  const ages10to18SelectedSex = sumOfficialRange(activeArr, 3, 11);

  const selectedBandCount = sumOfficialRange(activeArr, startIdx, endIdx);
  const selectedBandFemaleCount = sumOfficialRange(Female, startIdx, endIdx);
  const selectedBandMaleCount = sumOfficialRange(Male, startIdx, endIdx);
  const selectedBandSharePct =
    allAgeSelectedSex > 0 ? (selectedBandCount / allAgeSelectedSex) * 100 : 0;

  return {
    allAgeAll,
    allAgeFemale,
    allAgeMale,
    allAgeSelectedSex,
    ages8to25All,
    ages8to25Female,
    ages8to25Male,
    ages10to18All,
    ages10to18SelectedSex,
    selectedBandCount,
    selectedBandSharePct,
    selectedBandFemaleCount,
    selectedBandMaleCount,
    selectedBandLabel: label,
    selectedBandShortLabel: shortLabel,
  };
}

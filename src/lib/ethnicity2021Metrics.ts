import {
  OLDHAM_ETHNICITY_2021,
  type CensusCube,
} from '../data/oldhamEthnicity2021';
import {
  DISTRICTS,
  DISTRICTS_BY_NAME,
  WARDS,
  WARDS_BY_CODE,
  type ChoroplethScale,
  type DistrictName,
  type GeographyMode,
  type MetricMode,
  type SexFilter,
} from './populationMetrics';

export type EthnicityMapView = 'composition' | 'group' | 'diversity';

export type EthnicityAgeBandId = 'all' | 'age-1' | 'age-2' | 'age-3' | 'age-4' | 'age-5';

export interface EthnicityAgeBandConfig {
  id: EthnicityAgeBandId;
  label: string;
  shortLabel: string;
  /** Indices into the 5-element RM032 age axis (0=0–24, 1=25–34, 2=35–49, 3=50–64, 4=65+) */
  ageIndices: readonly number[];
  isAllAges: boolean;
}

export const ETHNICITY_AGE_BANDS: readonly EthnicityAgeBandConfig[] = [
  {
    id: 'age-1',
    label: 'Aged 24 years and under',
    shortLabel: '0–24',
    ageIndices: [0],
    isAllAges: false,
  },
  {
    id: 'all',
    label: 'All ages (Census 2021 profile)',
    shortLabel: 'All ages',
    ageIndices: [0, 1, 2, 3, 4],
    isAllAges: true,
  },
  {
    id: 'age-2',
    label: 'Aged 25 to 34 years',
    shortLabel: '25–34',
    ageIndices: [1],
    isAllAges: false,
  },
  {
    id: 'age-3',
    label: 'Aged 35 to 49 years',
    shortLabel: '35–49',
    ageIndices: [2],
    isAllAges: false,
  },
  {
    id: 'age-4',
    label: 'Aged 50 to 64 years',
    shortLabel: '50–64',
    ageIndices: [3],
    isAllAges: false,
  },
  {
    id: 'age-5',
    label: 'Aged 65 years and over',
    shortLabel: '65+',
    ageIndices: [4],
    isAllAges: false,
  },
] as const;

export const ETHNICITY_AGE_BAND_MAP: Record<EthnicityAgeBandId, EthnicityAgeBandConfig> =
  ETHNICITY_AGE_BANDS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<EthnicityAgeBandId, EthnicityAgeBandConfig>
  );

export type BroadEthnicityId = 'asian' | 'black' | 'mixed' | 'white' | 'other';

export type EthnicityGroupId =
  | BroadEthnicityId
  | `cat-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19}`;

/**
 * Curated colorblind-conscious categorical palette for the 5 broad Census 2021 groups.
 * Shared consistently across map mini-donuts, stacked bars, detail rows, and single-group ramps.
 */
export const BROAD_ETHNICITY_COLORS: Record<BroadEthnicityId, string> = {
  white: '#3b82f6', // Cobalt blue
  asian: '#d97706', // Warm amber
  black: '#7c3aed', // Rich violet
  mixed: '#0d9488', // Crisp teal
  other: '#e11d48', // Rose coral
};

export const BROAD_ETHNICITY_RAMPS: Record<BroadEthnicityId, readonly [string, string, string, string, string]> = {
  white: ['#eff6ff', '#bfdbfe', '#60a5fa', '#2563eb', '#1e3a8a'],
  asian: ['#fffbeb', '#fde68a', '#f59e0b', '#d97706', '#92400e'],
  black: ['#f5f3ff', '#ddd6fe', '#a78bfa', '#7c3aed', '#4c1d95'],
  mixed: ['#f0fdfa', '#99f6e4', '#2dd4bf', '#0d9488', '#115e59'],
  other: ['#fff1f2', '#fecdd3', '#fb7185', '#e11d48', '#881337'],
};

/** Sequential indigo ramp for Simpson's Ethnic Diversity Index */
export const ETHNICITY_DIVERSITY_COLORS = [
  '#f8fafc',
  '#e0e7ff',
  '#a5b4fc',
  '#6366f1',
  '#312e81',
] as const;

/** Default sequential blue ramp (kept for backwards-compatible exports) */
export const ETHNICITY_CHOROPLETH_COLORS = BROAD_ETHNICITY_RAMPS.white;

export interface EthnicityOptionConfig {
  id: EthnicityGroupId;
  label: string;
  shortLabel: string;
  compactLabel: string;
  subLabel: string;
  isBroadGroup: boolean;
  parentBroadId: BroadEthnicityId;
  color: string;
  /** Zero-based indices into the 19-category RM032 ethnic axis */
  ethnicIndices: readonly number[];
}

export const BROAD_ETHNICITY_OPTIONS: readonly EthnicityOptionConfig[] = [
  {
    id: 'white',
    label: 'White',
    shortLabel: 'White',
    compactLabel: 'White',
    subLabel: 'All White',
    isBroadGroup: true,
    parentBroadId: 'white',
    color: BROAD_ETHNICITY_COLORS.white,
    ethnicIndices: [12, 13, 14, 15, 16],
  },
  {
    id: 'asian',
    label: 'Asian, Asian British or Asian Welsh',
    shortLabel: 'Asian / Asian British',
    compactLabel: 'Asian',
    subLabel: 'All Asian',
    isBroadGroup: true,
    parentBroadId: 'asian',
    color: BROAD_ETHNICITY_COLORS.asian,
    ethnicIndices: [0, 1, 2, 3, 4],
  },
  {
    id: 'black',
    label: 'Black, Black British, Black Welsh, Caribbean or African',
    shortLabel: 'Black / Black British',
    compactLabel: 'Black',
    subLabel: 'All Black',
    isBroadGroup: true,
    parentBroadId: 'black',
    color: BROAD_ETHNICITY_COLORS.black,
    ethnicIndices: [5, 6, 7],
  },
  {
    id: 'mixed',
    label: 'Mixed or Multiple ethnic groups',
    shortLabel: 'Mixed / Multiple',
    compactLabel: 'Mixed',
    subLabel: 'All Mixed',
    isBroadGroup: true,
    parentBroadId: 'mixed',
    color: BROAD_ETHNICITY_COLORS.mixed,
    ethnicIndices: [8, 9, 10, 11],
  },
  {
    id: 'other',
    label: 'Other ethnic group',
    shortLabel: 'Other ethnic group',
    compactLabel: 'Other',
    subLabel: 'All Other',
    isBroadGroup: true,
    parentBroadId: 'other',
    color: BROAD_ETHNICITY_COLORS.other,
    ethnicIndices: [17, 18],
  },
] as const;

function getParentBroadId(code: number): BroadEthnicityId {
  if (code >= 1 && code <= 5) return 'asian';
  if (code >= 6 && code <= 8) return 'black';
  if (code >= 9 && code <= 12) return 'mixed';
  if (code >= 13 && code <= 17) return 'white';
  return 'other';
}

function extractSubLabel(fullLabel: string): string {
  const parts = fullLabel.split(': ');
  if (parts.length < 2) return fullLabel;
  const sub = parts[1];
  if (sub === 'English, Welsh, Scottish, Northern Irish or British') {
    return 'British';
  }
  if (sub === 'Other Mixed or Multiple ethnic groups') {
    return 'Other Mixed';
  }
  if (sub === 'Any other ethnic group') {
    return 'Any other';
  }
  return sub;
}

function shortenDetailedLabel(fullLabel: string): string {
  const parts = fullLabel.split(': ');
  if (parts.length < 2) return fullLabel;
  const sub = extractSubLabel(fullLabel);
  return `${parts[0].split(',')[0].split(' ')[0]}: ${sub}`;
}

export const DETAILED_ETHNICITY_OPTIONS: readonly EthnicityOptionConfig[] =
  OLDHAM_ETHNICITY_2021.ethnicCategories.map((cat, idx) => {
    const parentBroadId = getParentBroadId(cat.code);
    return {
      id: `cat-${cat.code}` as EthnicityGroupId,
      label: cat.label,
      shortLabel: shortenDetailedLabel(cat.label),
      compactLabel: extractSubLabel(cat.label),
      subLabel: extractSubLabel(cat.label),
      isBroadGroup: false,
      parentBroadId,
      color: BROAD_ETHNICITY_COLORS[parentBroadId],
      ethnicIndices: [idx],
    };
  });

export const DETAILED_BY_BROAD_ID: Record<BroadEthnicityId, readonly EthnicityOptionConfig[]> = {
  white: DETAILED_ETHNICITY_OPTIONS.filter((o) => o.parentBroadId === 'white'),
  asian: DETAILED_ETHNICITY_OPTIONS.filter((o) => o.parentBroadId === 'asian'),
  black: DETAILED_ETHNICITY_OPTIONS.filter((o) => o.parentBroadId === 'black'),
  mixed: DETAILED_ETHNICITY_OPTIONS.filter((o) => o.parentBroadId === 'mixed'),
  other: DETAILED_ETHNICITY_OPTIONS.filter((o) => o.parentBroadId === 'other'),
};

export const ALL_ETHNICITY_OPTIONS: readonly EthnicityOptionConfig[] = [
  ...BROAD_ETHNICITY_OPTIONS,
  ...DETAILED_ETHNICITY_OPTIONS,
];

export const ETHNICITY_OPTION_MAP: Record<EthnicityGroupId, EthnicityOptionConfig> =
  ALL_ETHNICITY_OPTIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<EthnicityGroupId, EthnicityOptionConfig>
  );

export function getEthnicityColorRamp(groupId: EthnicityGroupId): readonly string[] {
  const cfg = ETHNICITY_OPTION_MAP[groupId];
  return BROAD_ETHNICITY_RAMPS[cfg?.parentBroadId ?? 'white'];
}

/**
 * Subtle neutral-slate wash behind Composition mini-donuts so all 5 categorical
 * donut hues maintain crisp visual contrast across both urban and moorland wards.
 */
export function getCompositionBackdropColor(diversityIndexPct: number | null): string {
  const v = diversityIndexPct ?? 0;
  if (v < 15) return '#f8fafc';
  if (v < 30) return '#f1f5f9';
  if (v < 45) return '#e2e8f0';
  if (v < 58) return '#dbeafe';
  return '#e0e7ff';
}

export const ETHNICITY_MATCHED_WARD_COUNT = WARDS.filter(
  (w) => Boolean(OLDHAM_ETHNICITY_2021.wardCounts[w.wardCode])
).length;

export interface EthnicityBroadBreakdownRow {
  id: BroadEthnicityId;
  label: string;
  shortLabel: string;
  compactLabel: string;
  color: string;
  count: number;
  sharePct: number | null;
}

export interface EthnicityDetailedBreakdownRow {
  id: EthnicityGroupId;
  shortLabel: string;
  subLabel: string;
  parentBroadId: BroadEthnicityId;
  color: string;
  count: number;
  sharePct: number | null;
}

export interface EthnicityAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  lsoaCount: number;
  isBestFitWardAggregation: boolean;
  /** Selected ethnic group count in this area, age band & sex */
  count: number;
  /** Total residents across all 19 ethnic groups in the exact same area, age band & sex */
  denominator: number;
  /** Exact percentage of residents in the same area, age band & sex (null only if denominator === 0) */
  sharePct: number | null;
  /** Simpson's Diversity Index across the 5 broad groups: (1 - sum(p_i^2)) * 100 */
  diversityIndexPct: number | null;
  /** Broad group with the highest resident count in this area/age/sex cohort */
  largestBroadGroup: EthnicityBroadBreakdownRow | null;
  /** Second largest broad group in this area/age/sex cohort (if count > 0) */
  secondBroadGroup: EthnicityBroadBreakdownRow | null;
  broadBreakdown: EthnicityBroadBreakdownRow[];
  detailedByBroad: Record<BroadEthnicityId, EthnicityDetailedBreakdownRow[]>;
  topDetailed: EthnicityDetailedBreakdownRow[];
}

function getSexIndices(sex: SexFilter): readonly number[] {
  if (sex === 'female') return [0];
  if (sex === 'male') return [1];
  return [0, 1];
}

function sumCube(
  cube: CensusCube,
  ethnicIndices: readonly number[],
  sexIndices: readonly number[],
  ageIndices: readonly number[]
): number {
  let total = 0;
  for (const e of ethnicIndices) {
    const bySex = cube[e];
    if (!bySex) continue;
    for (const s of sexIndices) {
      const byAge = bySex[s];
      if (!byAge) continue;
      for (const a of ageIndices) {
        total += byAge[a] ?? 0;
      }
    }
  }
  return total;
}

function sumCubes(cubes: readonly CensusCube[]): CensusCube {
  const out: number[][][] = Array.from({ length: 19 }, () =>
    Array.from({ length: 2 }, () => [0, 0, 0, 0, 0])
  );
  for (const cube of cubes) {
    for (let e = 0; e < 19; e++) {
      for (let s = 0; s < 2; s++) {
        for (let a = 0; a < 5; a++) {
          out[e][s][a] += cube[e]?.[s]?.[a] ?? 0;
        }
      }
    }
  }
  return out;
}

const ALL_ETHNIC_INDICES = Array.from({ length: 19 }, (_, i) => i);

function buildEthnicitySummary(
  id: string,
  name: string,
  subtitle: string,
  geography: 'borough' | 'district' | 'ward',
  cube: CensusCube,
  lsoaCount: number,
  isBestFitWardAggregation: boolean,
  ethnicityId: EthnicityGroupId,
  ageBand: EthnicityAgeBandId,
  sex: SexFilter,
  extra?: { wardCode?: string; district?: DistrictName }
): EthnicityAreaSummary {
  const ethCfg = ETHNICITY_OPTION_MAP[ethnicityId] ?? BROAD_ETHNICITY_OPTIONS[0];
  const ageCfg = ETHNICITY_AGE_BAND_MAP[ageBand] ?? ETHNICITY_AGE_BANDS[0];
  const sexIndices = getSexIndices(sex);

  const denominator = sumCube(cube, ALL_ETHNIC_INDICES, sexIndices, ageCfg.ageIndices);
  const count = sumCube(cube, ethCfg.ethnicIndices, sexIndices, ageCfg.ageIndices);
  const sharePct = denominator > 0 ? (count / denominator) * 100 : null;

  const broadBreakdown: EthnicityBroadBreakdownRow[] = BROAD_ETHNICITY_OPTIONS.map((grp) => {
    const grpCount = sumCube(cube, grp.ethnicIndices, sexIndices, ageCfg.ageIndices);
    return {
      id: grp.id as BroadEthnicityId,
      label: grp.label,
      shortLabel: grp.shortLabel,
      compactLabel: grp.compactLabel,
      color: grp.color,
      count: grpCount,
      sharePct: denominator > 0 ? (grpCount / denominator) * 100 : null,
    };
  });

  // Simpson's Diversity Index: probability two randomly chosen residents belong to different broad groups
  let diversityIndexPct: number | null = null;
  if (denominator > 0) {
    let sumSquares = 0;
    for (const row of broadBreakdown) {
      const p = row.count / denominator;
      sumSquares += p * p;
    }
    diversityIndexPct = Math.max(0, (1 - sumSquares) * 100);
  }

  const rankedBroad = [...broadBreakdown].sort((a, b) => b.count - a.count);
  const largestBroadGroup = rankedBroad[0] && rankedBroad[0].count > 0 ? rankedBroad[0] : null;
  const secondBroadGroup = rankedBroad[1] && rankedBroad[1].count > 0 ? rankedBroad[1] : null;

  const allDetailed: EthnicityDetailedBreakdownRow[] = DETAILED_ETHNICITY_OPTIONS.map((opt) => {
    const optCount = sumCube(cube, opt.ethnicIndices, sexIndices, ageCfg.ageIndices);
    return {
      id: opt.id,
      shortLabel: opt.shortLabel,
      subLabel: opt.subLabel,
      parentBroadId: opt.parentBroadId,
      color: opt.color,
      count: optCount,
      sharePct: denominator > 0 ? (optCount / denominator) * 100 : null,
    };
  });

  const detailedByBroad: Record<BroadEthnicityId, EthnicityDetailedBreakdownRow[]> = {
    white: [],
    asian: [],
    black: [],
    mixed: [],
    other: [],
  };
  for (const row of allDetailed) {
    detailedByBroad[row.parentBroadId].push(row);
  }
  (Object.keys(detailedByBroad) as BroadEthnicityId[]).forEach((k) => {
    detailedByBroad[k].sort((a, b) => b.count - a.count);
  });

  const topDetailed = allDetailed
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    id,
    name,
    subtitle,
    geography,
    wardCode: extra?.wardCode,
    district: extra?.district,
    lsoaCount,
    isBestFitWardAggregation,
    count,
    denominator,
    sharePct,
    diversityIndexPct,
    largestBroadGroup,
    secondBroadGroup,
    broadBreakdown,
    detailedByBroad,
    topDetailed,
  };
}

export function getEthnicity2021BoroughSummary(
  ethnicityId: EthnicityGroupId,
  ageBand: EthnicityAgeBandId,
  sex: SexFilter
): EthnicityAreaSummary {
  return buildEthnicitySummary(
    'oldham-borough',
    'Oldham Borough',
    'Official ONS Census 2021 RM032 (LTLA E08000004)',
    'borough',
    OLDHAM_ETHNICITY_2021.boroughCounts,
    OLDHAM_ETHNICITY_2021.totalLsoasMatched,
    false,
    ethnicityId,
    ageBand,
    sex
  );
}

export function getEthnicity2021WardSummary(
  wardCode: string,
  ethnicityId: EthnicityGroupId,
  ageBand: EthnicityAgeBandId,
  sex: SexFilter
): EthnicityAreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  const cube = OLDHAM_ETHNICITY_2021.wardCounts[wardCode];
  if (!ward || !cube) return null;
  const lsoaCount = OLDHAM_ETHNICITY_2021.wardLsoaCounts[wardCode] ?? 0;

  return buildEthnicitySummary(
    ward.wardCode,
    ward.wardName,
    `${ward.district} District · ${ward.wardCode} · ${lsoaCount} Census 2021 LSOAs`,
    'ward',
    cube,
    lsoaCount,
    true,
    ethnicityId,
    ageBand,
    sex,
    { wardCode: ward.wardCode, district: ward.district }
  );
}

export function getEthnicity2021DistrictSummary(
  districtName: DistrictName,
  ethnicityId: EthnicityGroupId,
  ageBand: EthnicityAgeBandId,
  sex: SexFilter
): EthnicityAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;
  const memberCubes: CensusCube[] = [];
  let lsoaTotal = 0;
  for (const wc of dist.wardCodes) {
    const cube = OLDHAM_ETHNICITY_2021.wardCounts[wc];
    if (cube) {
      memberCubes.push(cube);
      lsoaTotal += OLDHAM_ETHNICITY_2021.wardLsoaCounts[wc] ?? 0;
    }
  }
  if (memberCubes.length === 0) return null;
  const summedCube = sumCubes(memberCubes);

  return buildEthnicitySummary(
    districtName,
    `${districtName} District`,
    `${memberCubes.length} wards · ${lsoaTotal} Census 2021 LSOAs`,
    'district',
    summedCube,
    lsoaTotal,
    true,
    ethnicityId,
    ageBand,
    sex,
    { district: districtName }
  );
}

export function getEthnicityMetricValue(
  summary: EthnicityAreaSummary,
  metric: MetricMode
): number {
  return metric === 'share' ? (summary.sharePct ?? 0) : summary.count;
}

export function buildEthnicityChoroplethScale(
  values: number[],
  metric: MetricMode,
  palette: readonly string[] = ETHNICITY_CHOROPLETH_COLORS
): ChoroplethScale {
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;
  const range = max - min;
  const step = range / palette.length;

  const fmt = (v: number) =>
    metric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toLocaleString('en-GB');

  const bins = palette.map((color, idx) => {
    const binMin = min + step * idx;
    const binMax = idx === palette.length - 1 ? max : min + step * (idx + 1);
    return {
      min: binMin,
      max: binMax,
      color,
      label: `${fmt(binMin)} – ${fmt(binMax)}`,
    };
  });

  const getColor = (value: number): string => {
    if (!Number.isFinite(value) || range <= 0) {
      return palette[2] ?? palette[0];
    }
    const normalized = Math.max(0, Math.min(0.999999, (value - min) / range));
    const idx = Math.floor(normalized * palette.length);
    return palette[idx];
  };

  return { min, max, bins, getColor };
}

export function getEthnicityGeographyOptions(): readonly { id: GeographyMode; label: string }[] {
  return [
    { id: 'wards', label: 'Wards' },
    { id: 'districts', label: 'Districts' },
  ];
}

export { DISTRICTS };

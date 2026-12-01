import {
  OLDHAM_DISABILITY_SEND_DATA,
  type DisabilityCounts,
  type PrimaryNeedsRecord,
  type SchoolSendRow,
  type SendPrimaryNeedId,
} from '../data/oldhamDisabilitySendData';
import {
  DISTRICTS_BY_NAME,
  WARDS,
  WARDS_BY_CODE,
  type ChoroplethScale,
  type DistrictName,
  type MetricMode,
} from './populationMetrics';

export type DisabilitySendDomain = 'disability' | 'send';

export type DisabilityMeasureId =
  | 'disabled_all'
  | 'limited_a_lot'
  | 'limited_a_little'
  | 'ltc_not_limited';

export type SendMeasureId = 'total_send' | 'ehcp' | 'sen_support';

export interface DisabilityMeasureConfig {
  id: DisabilityMeasureId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface SendMeasureConfig {
  id: SendMeasureId;
  label: string;
  shortLabel: string;
  description: string;
}

export const DISABILITY_MEASURES: readonly DisabilityMeasureConfig[] = [
  {
    id: 'disabled_all',
    label: 'Disabled under the Equality Act',
    shortLabel: 'Equality Act disabled',
    description: 'Day-to-day activities limited a lot or a little (Census 2021 TS038)',
  },
  {
    id: 'limited_a_lot',
    label: 'Day-to-day activities limited a lot',
    shortLabel: 'Limited a lot',
    description: 'Long-term physical or mental health condition limiting day-to-day activities a lot',
  },
  {
    id: 'limited_a_little',
    label: 'Day-to-day activities limited a little',
    shortLabel: 'Limited a little',
    description: 'Long-term physical or mental health condition limiting day-to-day activities a little',
  },
  {
    id: 'ltc_not_limited',
    label: 'Long-term condition (not limited)',
    shortLabel: 'LTC (not limited)',
    description: 'Not disabled under Equality Act, but has a long-term health condition not limiting activities',
  },
] as const;

export const DISABILITY_MEASURE_MAP: Record<DisabilityMeasureId, DisabilityMeasureConfig> =
  DISABILITY_MEASURES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<DisabilityMeasureId, DisabilityMeasureConfig>
  );

export const SEND_MEASURES: readonly SendMeasureConfig[] = [
  {
    id: 'total_send',
    label: 'Total SEND (EHC Plan + SEN Support)',
    shortLabel: 'Total SEND',
    description: 'All school pupils with an EHC Plan or receiving SEN Support (DfE Jan 2026)',
  },
  {
    id: 'ehcp',
    label: 'Education, Health & Care Plans (EHCP)',
    shortLabel: 'EHC Plans',
    description: 'School pupils with a statutory Education, Health and Care Plan (DfE Jan 2026)',
  },
  {
    id: 'sen_support',
    label: 'SEN Support (without EHC Plan)',
    shortLabel: 'SEN Support',
    description: 'School pupils receiving SEN Support without a statutory EHC Plan (DfE Jan 2026)',
  },
] as const;

export const SEND_MEASURE_MAP: Record<SendMeasureId, SendMeasureConfig> =
  SEND_MEASURES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<SendMeasureId, SendMeasureConfig>
  );

export const PRIMARY_NEED_META: Readonly<
  Record<SendPrimaryNeedId, { label: string; shortLabel: string }>
> = {
  asd: { label: 'Autistic Spectrum Disorder', shortLabel: 'ASD' },
  slcn: { label: 'Speech, Language & Communication', shortLabel: 'SLCN' },
  semh: { label: 'Social, Emotional & Mental Health', shortLabel: 'SEMH' },
  mld: { label: 'Moderate Learning Difficulty', shortLabel: 'MLD' },
  spld: { label: 'Specific Learning Difficulty', shortLabel: 'SpLD' },
  sld: { label: 'Severe Learning Difficulty', shortLabel: 'SLD' },
  pd: { label: 'Physical Disability', shortLabel: 'PD' },
  pmld: { label: 'Profound & Multiple Learning Difficulty', shortLabel: 'PMLD' },
  hi: { label: 'Hearing Impairment', shortLabel: 'HI' },
  vi: { label: 'Visual Impairment', shortLabel: 'VI' },
  msi: { label: 'Multi-Sensory Impairment', shortLabel: 'MSI' },
  ds: { label: 'Down Syndrome', shortLabel: 'DS' },
  oth: { label: 'Other Difficulty / Disability', shortLabel: 'Other' },
  nsa: { label: 'SEN Support (No Specialist Assessment)', shortLabel: 'NSA' },
};

const PRIMARY_NEED_KEYS = Object.keys(PRIMARY_NEED_META) as SendPrimaryNeedId[];

/** Distinct sequential purple-plum ramp (clearly separated from blue Ethnicity, amber Low-Income, indigo NEET, teal Population & red-green Deprivation) */
export const DISABILITY_SEND_CHOROPLETH_COLORS = [
  '#f3e8ff',
  '#d8b4fe',
  '#a855f7',
  '#7e22ce',
  '#581c87',
] as const;

export interface RankedPrimaryNeedRow {
  id: SendPrimaryNeedId;
  label: string;
  shortLabel: string;
  ehcp: number;
  senSupport: number;
  total: number;
  shareOfSendPct: number;
}

export interface DisabilityAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  lsoaCount: number;
  measure: DisabilityMeasureId;
  totalResidents: number;
  disabledCount: number;
  limitedALot: number;
  limitedALittle: number;
  ltcNotLimited: number;
  noCondition: number;
  /** Value for the currently selected DisabilityMeasureId */
  count: number;
  ratePct: number;
  oldhamBenchmarkRatePct: number;
  englandBenchmarkRatePct: number;
  oldhamRateRank?: number;
  oldhamCountRank?: number;
}

export interface SchoolSendAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  measure: SendMeasureId;
  schoolCount: number;
  specialSchoolCount: number;
  senUnitSchools: number;
  rpUnitSchools: number;
  totalPupils: number;
  ehcpCount: number;
  senSupportCount: number;
  totalSendCount: number;
  ehcpRatePct: number;
  senSupportRatePct: number;
  totalSendRatePct: number;
  /** Value for the currently selected SendMeasureId */
  count: number;
  ratePct: number;
  oldhamBenchmarkRatePct: number;
  englandBenchmarkRatePct: number;
  oldhamRateRank?: number;
  oldhamCountRank?: number;
  rankedNeeds: readonly RankedPrimaryNeedRow[];
  schools: readonly SchoolSendRow[];
}

function getDisabilityMeasureCount(
  rec: DisabilityCounts,
  measure: DisabilityMeasureId
): number {
  switch (measure) {
    case 'disabled_all':
      return rec.disabled;
    case 'limited_a_lot':
      return rec.limitedALot;
    case 'limited_a_little':
      return rec.limitedALittle;
    case 'ltc_not_limited':
      return rec.ltcNotLimited;
  }
}

function getDisabilityBenchmarkPct(
  rec: DisabilityCounts,
  measure: DisabilityMeasureId
): number {
  if (rec.total <= 0) return 0;
  return (getDisabilityMeasureCount(rec, measure) / rec.total) * 100;
}

function getSendMeasureCount(
  ehcp: number,
  senSupport: number,
  measure: SendMeasureId
): number {
  switch (measure) {
    case 'total_send':
      return ehcp + senSupport;
    case 'ehcp':
      return ehcp;
    case 'sen_support':
      return senSupport;
  }
}

function getSendBenchmarkPct(
  totals: { totalPupils: number; ehcp: number; senSupport: number },
  measure: SendMeasureId
): number {
  if (totals.totalPupils <= 0) return 0;
  return (getSendMeasureCount(totals.ehcp, totals.senSupport, measure) / totals.totalPupils) * 100;
}

function rankPrimaryNeeds(needs: PrimaryNeedsRecord): RankedPrimaryNeedRow[] {
  let grandTotal = 0;
  for (const key of PRIMARY_NEED_KEYS) {
    grandTotal += needs[key].ehcp + needs[key].senSupport;
  }
  return PRIMARY_NEED_KEYS.map((id) => {
    const pair = needs[id];
    const total = pair.ehcp + pair.senSupport;
    return {
      id,
      label: PRIMARY_NEED_META[id].label,
      shortLabel: PRIMARY_NEED_META[id].shortLabel,
      ehcp: pair.ehcp,
      senSupport: pair.senSupport,
      total,
      shareOfSendPct: grandTotal > 0 ? (total / grandTotal) * 100 : 0,
    };
  })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function getDisabilityBoroughSummary(
  measure: DisabilityMeasureId
): DisabilityAreaSummary {
  const b = OLDHAM_DISABILITY_SEND_DATA.ts038.oldhamLtla;
  const eng = OLDHAM_DISABILITY_SEND_DATA.ts038.england;
  const count = getDisabilityMeasureCount(b, measure);
  const ratePct = b.total > 0 ? (count / b.total) * 100 : 0;

  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: 'ONS Census 2021 TS038 · All usual residents · LA E08000004',
    geography: 'borough',
    lsoaCount: 142,
    measure,
    totalResidents: b.total,
    disabledCount: b.disabled,
    limitedALot: b.limitedALot,
    limitedALittle: b.limitedALittle,
    ltcNotLimited: b.ltcNotLimited,
    noCondition: b.noCondition,
    count,
    ratePct,
    oldhamBenchmarkRatePct: ratePct,
    englandBenchmarkRatePct: getDisabilityBenchmarkPct(eng, measure),
  };
}

export function getDisabilityWardSummary(
  wardCode: string,
  measure: DisabilityMeasureId
): DisabilityAreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  const rec = OLDHAM_DISABILITY_SEND_DATA.ts038.byWard[wardCode];
  if (!ward || !rec) return null;

  const count = getDisabilityMeasureCount(rec, measure);
  const ratePct = rec.total > 0 ? (count / rec.total) * 100 : 0;

  const allWards = WARDS.map((w) => {
    const r = OLDHAM_DISABILITY_SEND_DATA.ts038.byWard[w.wardCode];
    const c = r ? getDisabilityMeasureCount(r, measure) : 0;
    const p = r && r.total > 0 ? (c / r.total) * 100 : 0;
    return { wardCode: w.wardCode, count: c, ratePct: p };
  });
  const oldhamRateRank =
    [...allWards].sort((a, b) => b.ratePct - a.ratePct).findIndex((x) => x.wardCode === wardCode) + 1;
  const oldhamCountRank =
    [...allWards].sort((a, b) => b.count - a.count).findIndex((x) => x.wardCode === wardCode) + 1;

  return {
    id: ward.wardCode,
    name: ward.wardName,
    subtitle: `${ward.district} District · ${rec.lsoaCount} LSOAs best-fit`,
    geography: 'ward',
    wardCode: ward.wardCode,
    district: ward.district,
    lsoaCount: rec.lsoaCount,
    measure,
    totalResidents: rec.total,
    disabledCount: rec.disabled,
    limitedALot: rec.limitedALot,
    limitedALittle: rec.limitedALittle,
    ltcNotLimited: rec.ltcNotLimited,
    noCondition: rec.noCondition,
    count,
    ratePct,
    oldhamBenchmarkRatePct: getDisabilityBenchmarkPct(
      OLDHAM_DISABILITY_SEND_DATA.ts038.oldhamLtla,
      measure
    ),
    englandBenchmarkRatePct: getDisabilityBenchmarkPct(
      OLDHAM_DISABILITY_SEND_DATA.ts038.england,
      measure
    ),
    oldhamRateRank,
    oldhamCountRank,
  };
}

export function getDisabilityDistrictSummary(
  districtName: DistrictName,
  measure: DisabilityMeasureId
): DisabilityAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;

  let lsoaCount = 0;
  let total = 0;
  let disabled = 0;
  let limitedALot = 0;
  let limitedALittle = 0;
  let ltcNotLimited = 0;
  let noCondition = 0;

  for (const wc of dist.wardCodes) {
    const rec = OLDHAM_DISABILITY_SEND_DATA.ts038.byWard[wc];
    if (!rec) continue;
    lsoaCount += rec.lsoaCount;
    total += rec.total;
    disabled += rec.disabled;
    limitedALot += rec.limitedALot;
    limitedALittle += rec.limitedALittle;
    ltcNotLimited += rec.ltcNotLimited;
    noCondition += rec.noCondition;
  }

  const agg: DisabilityCounts = {
    total,
    disabled,
    limitedALot,
    limitedALittle,
    ltcNotLimited,
    noCondition,
  };
  const count = getDisabilityMeasureCount(agg, measure);
  const ratePct = total > 0 ? (count / total) * 100 : 0;

  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${dist.wardCodes.length} wards · ${lsoaCount} LSOAs best-fit`,
    geography: 'district',
    district: districtName,
    lsoaCount,
    measure,
    totalResidents: total,
    disabledCount: disabled,
    limitedALot,
    limitedALittle,
    ltcNotLimited,
    noCondition,
    count,
    ratePct,
    oldhamBenchmarkRatePct: getDisabilityBenchmarkPct(
      OLDHAM_DISABILITY_SEND_DATA.ts038.oldhamLtla,
      measure
    ),
    englandBenchmarkRatePct: getDisabilityBenchmarkPct(
      OLDHAM_DISABILITY_SEND_DATA.ts038.england,
      measure
    ),
  };
}

export function getSchoolSendBoroughSummary(
  measure: SendMeasureId
): SchoolSendAreaSummary {
  const b = OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.oldhamBorough;
  const eng = OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.england;
  const totalSendCount = b.ehcp + b.senSupport;
  const count = getSendMeasureCount(b.ehcp, b.senSupport, measure);
  const ratePct = b.totalPupils > 0 ? (count / b.totalPupils) * 100 : 0;

  // Gather all in-borough schools sorted by total SEND
  const allSchools = Object.values(OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.byWard)
    .flatMap((w) => w.schools)
    .sort((a, c) => c.ehcp + c.senSupport - (a.ehcp + a.senSupport) || c.ehcp - a.ehcp);

  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: `DfE Jan 2026 · ${b.schoolCount} Oldham LA schools (${b.inBoroughWardSchools} in-borough + 1 cross-border)`,
    geography: 'borough',
    measure,
    schoolCount: b.schoolCount,
    specialSchoolCount: b.specialSchoolCount,
    senUnitSchools: b.senUnitSchools,
    rpUnitSchools: b.rpUnitSchools,
    totalPupils: b.totalPupils,
    ehcpCount: b.ehcp,
    senSupportCount: b.senSupport,
    totalSendCount,
    ehcpRatePct: b.totalPupils > 0 ? (b.ehcp / b.totalPupils) * 100 : 0,
    senSupportRatePct: b.totalPupils > 0 ? (b.senSupport / b.totalPupils) * 100 : 0,
    totalSendRatePct: b.totalPupils > 0 ? (totalSendCount / b.totalPupils) * 100 : 0,
    count,
    ratePct,
    oldhamBenchmarkRatePct: ratePct,
    englandBenchmarkRatePct: getSendBenchmarkPct(eng, measure),
    rankedNeeds: rankPrimaryNeeds(b.needs),
    schools: allSchools,
  };
}

export function getSchoolSendWardSummary(
  wardCode: string,
  measure: SendMeasureId
): SchoolSendAreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  const rec = OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.byWard[wardCode];
  if (!ward || !rec) return null;

  const totalSendCount = rec.ehcp + rec.senSupport;
  const count = getSendMeasureCount(rec.ehcp, rec.senSupport, measure);
  const ratePct = rec.totalPupils > 0 ? (count / rec.totalPupils) * 100 : 0;

  const allWards = WARDS.map((w) => {
    const r = OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.byWard[w.wardCode];
    const c = r ? getSendMeasureCount(r.ehcp, r.senSupport, measure) : 0;
    const p = r && r.totalPupils > 0 ? (c / r.totalPupils) * 100 : 0;
    return { wardCode: w.wardCode, count: c, ratePct: p };
  });
  const oldhamRateRank =
    [...allWards].sort((a, b) => b.ratePct - a.ratePct).findIndex((x) => x.wardCode === wardCode) + 1;
  const oldhamCountRank =
    [...allWards].sort((a, b) => b.count - a.count).findIndex((x) => x.wardCode === wardCode) + 1;

  return {
    id: ward.wardCode,
    name: ward.wardName,
    subtitle: `${ward.district} District · ${rec.schoolCount} schools located in ward`,
    geography: 'ward',
    wardCode: ward.wardCode,
    district: ward.district,
    measure,
    schoolCount: rec.schoolCount,
    specialSchoolCount: rec.specialSchoolCount,
    senUnitSchools: rec.senUnitSchools,
    rpUnitSchools: rec.rpUnitSchools,
    totalPupils: rec.totalPupils,
    ehcpCount: rec.ehcp,
    senSupportCount: rec.senSupport,
    totalSendCount,
    ehcpRatePct: rec.totalPupils > 0 ? (rec.ehcp / rec.totalPupils) * 100 : 0,
    senSupportRatePct: rec.totalPupils > 0 ? (rec.senSupport / rec.totalPupils) * 100 : 0,
    totalSendRatePct: rec.totalPupils > 0 ? (totalSendCount / rec.totalPupils) * 100 : 0,
    count,
    ratePct,
    oldhamBenchmarkRatePct: getSendBenchmarkPct(
      OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.oldhamBorough,
      measure
    ),
    englandBenchmarkRatePct: getSendBenchmarkPct(
      OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.england,
      measure
    ),
    oldhamRateRank,
    oldhamCountRank,
    rankedNeeds: rankPrimaryNeeds(rec.needs),
    schools: rec.schools,
  };
}

export function getSchoolSendDistrictSummary(
  districtName: DistrictName,
  measure: SendMeasureId
): SchoolSendAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;

  let schoolCount = 0;
  let specialSchoolCount = 0;
  let senUnitSchools = 0;
  let rpUnitSchools = 0;
  let totalPupils = 0;
  let ehcp = 0;
  let senSupport = 0;
  const aggNeeds: Record<SendPrimaryNeedId, { ehcp: number; senSupport: number }> = {} as Record<
    SendPrimaryNeedId,
    { ehcp: number; senSupport: number }
  >;
  for (const key of PRIMARY_NEED_KEYS) {
    aggNeeds[key] = { ehcp: 0, senSupport: 0 };
  }
  const schools: SchoolSendRow[] = [];

  for (const wc of dist.wardCodes) {
    const rec = OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.byWard[wc];
    if (!rec) continue;
    schoolCount += rec.schoolCount;
    specialSchoolCount += rec.specialSchoolCount;
    senUnitSchools += rec.senUnitSchools;
    rpUnitSchools += rec.rpUnitSchools;
    totalPupils += rec.totalPupils;
    ehcp += rec.ehcp;
    senSupport += rec.senSupport;
    for (const key of PRIMARY_NEED_KEYS) {
      aggNeeds[key].ehcp += rec.needs[key].ehcp;
      aggNeeds[key].senSupport += rec.needs[key].senSupport;
    }
    schools.push(...rec.schools);
  }

  schools.sort((a, b) => b.ehcp + b.senSupport - (a.ehcp + a.senSupport) || b.ehcp - a.ehcp);
  const totalSendCount = ehcp + senSupport;
  const count = getSendMeasureCount(ehcp, senSupport, measure);
  const ratePct = totalPupils > 0 ? (count / totalPupils) * 100 : 0;

  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${dist.wardCodes.length} wards · ${schoolCount} schools located in district`,
    geography: 'district',
    district: districtName,
    measure,
    schoolCount,
    specialSchoolCount,
    senUnitSchools,
    rpUnitSchools,
    totalPupils,
    ehcpCount: ehcp,
    senSupportCount: senSupport,
    totalSendCount,
    ehcpRatePct: totalPupils > 0 ? (ehcp / totalPupils) * 100 : 0,
    senSupportRatePct: totalPupils > 0 ? (senSupport / totalPupils) * 100 : 0,
    totalSendRatePct: totalPupils > 0 ? (totalSendCount / totalPupils) * 100 : 0,
    count,
    ratePct,
    oldhamBenchmarkRatePct: getSendBenchmarkPct(
      OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.oldhamBorough,
      measure
    ),
    englandBenchmarkRatePct: getSendBenchmarkPct(
      OLDHAM_DISABILITY_SEND_DATA.schoolSend2026.england,
      measure
    ),
    rankedNeeds: rankPrimaryNeeds(aggNeeds),
    schools,
  };
}

export function buildDisabilitySendChoroplethScale(
  values: number[],
  metric: MetricMode
): ChoroplethScale {
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 0;
  const range = max - min;
  const step = range / DISABILITY_SEND_CHOROPLETH_COLORS.length;

  const fmt = (v: number) =>
    metric === 'share' ? `${v.toFixed(1)}%` : Math.round(v).toLocaleString('en-GB');

  const bins = DISABILITY_SEND_CHOROPLETH_COLORS.map((color, idx) => {
    const binMin = min + step * idx;
    const binMax =
      idx === DISABILITY_SEND_CHOROPLETH_COLORS.length - 1 ? max : min + step * (idx + 1);
    return {
      min: binMin,
      max: binMax,
      color,
      label: `${fmt(binMin)} – ${fmt(binMax)}`,
    };
  });

  const getColor = (value: number): string => {
    if (!Number.isFinite(value) || range <= 0) {
      return DISABILITY_SEND_CHOROPLETH_COLORS[2];
    }
    const normalized = Math.max(0, Math.min(0.999999, (value - min) / range));
    const idx = Math.floor(normalized * DISABILITY_SEND_CHOROPLETH_COLORS.length);
    return DISABILITY_SEND_CHOROPLETH_COLORS[idx];
  };

  return { min, max, bins, getColor };
}

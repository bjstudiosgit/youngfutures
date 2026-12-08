import {
  OLDHAM_PARKS_OPEN_SPACE_DATA,
  type AuditedOpenSpaceSite,
  type OldhamParkSite,
  type OpenSpaceTypologyId,
  type OpenSpaceTypologyRecord,
} from '../data/oldhamParksOpenSpaceData';
import {
  DISTRICTS_BY_NAME,
  WARDS,
  WARDS_BY_CODE,
  type ChoroplethScale,
  type DistrictName,
} from './populationMetrics';

export type OpenSpaceMetricMode = 'surplus' | 'ha_per_1000' | 'count';
export type ParkPinFilter = 'all' | 'youth_only' | 'parks' | 'country_nature' | 'skate_youth';

export interface OpenSpaceTypologyMeta {
  id: OpenSpaceTypologyId;
  label: string;
  shortLabel: string;
  hasStandard: boolean;
  standardLabel: string;
}

export const OPEN_SPACE_TYPOLOGIES: readonly OpenSpaceTypologyMeta[] = [
  {
    id: 'youthPlay',
    label: 'Provision for Children & Young People',
    shortLabel: 'Youth & Play',
    hasStandard: true,
    standardLabel: '0.25 ha/1,000',
  },
  {
    id: 'parksGardens',
    label: 'Parks and Gardens',
    shortLabel: 'Parks & Gardens',
    hasStandard: true,
    standardLabel: '0.40 ha/1,000',
  },
  {
    id: 'outdoorSports',
    label: 'Outdoor Sports Facilities',
    shortLabel: 'Outdoor Sports',
    hasStandard: true,
    standardLabel: '1.35 ha/1,000',
  },
  {
    id: 'natural',
    label: 'Natural & Semi-Natural Greenspace',
    shortLabel: 'Natural Green',
    hasStandard: true,
    standardLabel: '1.95 ha/1,000',
  },
  {
    id: 'amenity',
    label: 'Amenity Greenspace',
    shortLabel: 'Amenity Green',
    hasStandard: true,
    standardLabel: '0.46 ha/1,000',
  },
  {
    id: 'total',
    label: 'All Open Space (all 9 typologies)',
    shortLabel: 'All Open Space',
    hasStandard: false,
    standardLabel: 'n/a',
  },
] as const;

export const OPEN_SPACE_TYPOLOGY_MAP: Record<OpenSpaceTypologyId, OpenSpaceTypologyMeta> =
  OPEN_SPACE_TYPOLOGIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<OpenSpaceTypologyId, OpenSpaceTypologyMeta>
  );

export const PARK_PIN_FILTER_OPTIONS: readonly { id: ParkPinFilter; label: string }[] = [
  { id: 'all', label: 'All sites' },
  { id: 'youth_only', label: 'Youth-equipped' },
  { id: 'parks', label: 'Parks' },
  { id: 'country_nature', label: 'Country & Nature' },
  { id: 'skate_youth', label: 'Skateparks' },
] as const;

// 6-step botanical green ramp (pale spring-leaf → vibrant meadow → lush emerald → deep woodland → pine forest)
// Calibrated for strong luminance separation over the Google Maps basemap and colourblind accessibility.
export const PARKS_GREEN_RAMP_6 = [
  '#e4f5cc',
  '#b4e38c',
  '#6cc96e',
  '#2ea043',
  '#167437',
  '#064021',
] as const;

export const PARKS_GREEN_RAMP_5 = [
  '#e4f5cc',
  '#a9df85',
  '#52ba62',
  '#1d833d',
  '#064021',
] as const;

export const PARKS_SEQ_COLORS = PARKS_GREEN_RAMP_6;
export const PARKS_DIV_COLORS = PARKS_GREEN_RAMP_6;

export interface ParksOpenSpaceAreaSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  typology: OpenSpaceTypologyId;
  activeRecord: OpenSpaceTypologyRecord;
  allTypologies: Record<string, OpenSpaceTypologyRecord>;
  mappedParkCount: number;
  mappedYouthParkCount: number;
  mappedPlaygroundCount: number;
  auditedSiteCount: number;
  avgQualityScore: number;
  avgValueScore: number;
  boroughBenchmarkHaPer1000: number;
  boroughBenchmarkSurplus: number | null;
  oldhamRank?: number;
  keyAuditedSites: AuditedOpenSpaceSite[];
  mappedParks: OldhamParkSite[];
}

const EMPTY_REC: OpenSpaceTypologyRecord = {
  areaHa: 0,
  count: 0,
  haPer1000_2021: 0,
  haPer1000_2037: 0,
  standardHaPer1000: null,
  surplus2021: null,
  surplus2037: null,
};

export function getParksMetricNumeric(
  rec: OpenSpaceTypologyRecord,
  metric: OpenSpaceMetricMode
): number {
  if (metric === 'surplus') {
    return rec.surplus2021 !== null ? rec.surplus2021 : rec.haPer1000_2021;
  }
  if (metric === 'ha_per_1000') return rec.haPer1000_2021;
  return rec.count;
}

export function getParksBoroughSummary(
  typology: OpenSpaceTypologyId
): ParksOpenSpaceAreaSummary {
  const b = OLDHAM_PARKS_OPEN_SPACE_DATA.boroughOpenSpace;
  const activeRecord = b[typology] ?? EMPTY_REC;
  const wardProfiles = Object.values(OLDHAM_PARKS_OPEN_SPACE_DATA.byWard);
  const totalAudited = OLDHAM_PARKS_OPEN_SPACE_DATA.totalAuditedSites;
  const weightedQ = wardProfiles.reduce((acc, w) => acc + w.avgQualityScore * w.auditedSiteCount, 0);
  const weightedV = wardProfiles.reduce((acc, w) => acc + w.avgValueScore * w.auditedSiteCount, 0);
  const sites = OLDHAM_PARKS_OPEN_SPACE_DATA.sites;

  return {
    id: 'oldham-borough',
    name: 'Oldham Borough',
    subtitle: `Open Space Study 2022 · ${OPEN_SPACE_TYPOLOGY_MAP[typology].shortLabel}`,
    geography: 'borough',
    typology,
    activeRecord,
    allTypologies: b,
    mappedParkCount: sites.length,
    mappedYouthParkCount: sites.filter(
      (s) => s.hasPlayArea || s.hasSkatePark || s.hasMugaOrCourts || s.hasOutdoorGym
    ).length,
    mappedPlaygroundCount: OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length,
    auditedSiteCount: totalAudited,
    avgQualityScore: totalAudited > 0 ? Math.round((weightedQ / totalAudited) * 10) / 10 : 0,
    avgValueScore: totalAudited > 0 ? Math.round((weightedV / totalAudited) * 10) / 10 : 0,
    boroughBenchmarkHaPer1000: activeRecord.haPer1000_2021,
    boroughBenchmarkSurplus: activeRecord.surplus2021,
    keyAuditedSites: [],
    mappedParks: sites.slice(0, 12),
  };
}

export function getParksWardSummary(
  wardCode: string,
  typology: OpenSpaceTypologyId,
  metric: OpenSpaceMetricMode
): ParksOpenSpaceAreaSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  const profile = OLDHAM_PARKS_OPEN_SPACE_DATA.byWard[wardCode];
  if (!ward || !profile) return null;

  const activeRecord = profile.typologies[typology] ?? EMPTY_REC;
  const bRec = OLDHAM_PARKS_OPEN_SPACE_DATA.boroughOpenSpace[typology] ?? EMPTY_REC;
  const mappedParks = OLDHAM_PARKS_OPEN_SPACE_DATA.sites.filter((s) => s.wardCode === wardCode);
  const mappedPlaygrounds = OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.filter(
    (p) => p.wardCode === wardCode
  );

  const ranked = WARDS.map((w) => {
    const wp = OLDHAM_PARKS_OPEN_SPACE_DATA.byWard[w.wardCode];
    const r = wp?.typologies[typology] ?? EMPTY_REC;
    return { wardCode: w.wardCode, val: getParksMetricNumeric(r, metric) };
  }).sort((a, b) => b.val - a.val);

  return {
    id: ward.wardCode,
    name: ward.wardName,
    subtitle: `${ward.district} District · Open Space Study 2022`,
    geography: 'ward',
    wardCode: ward.wardCode,
    district: ward.district,
    typology,
    activeRecord,
    allTypologies: profile.typologies,
    mappedParkCount: mappedParks.length,
    mappedYouthParkCount: mappedParks.filter(
      (s) => s.hasPlayArea || s.hasSkatePark || s.hasMugaOrCourts || s.hasOutdoorGym
    ).length,
    mappedPlaygroundCount: mappedPlaygrounds.length,
    auditedSiteCount: profile.auditedSiteCount,
    avgQualityScore: profile.avgQualityScore,
    avgValueScore: profile.avgValueScore,
    boroughBenchmarkHaPer1000: bRec.haPer1000_2021,
    boroughBenchmarkSurplus: bRec.surplus2021,
    oldhamRank: ranked.findIndex((r) => r.wardCode === wardCode) + 1,
    keyAuditedSites: profile.keyAuditedSites,
    mappedParks,
  };
}

export function getParksDistrictSummary(
  districtName: DistrictName,
  typology: OpenSpaceTypologyId
): ParksOpenSpaceAreaSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;

  const bRec = OLDHAM_PARKS_OPEN_SPACE_DATA.boroughOpenSpace[typology] ?? EMPTY_REC;
  const keys: OpenSpaceTypologyId[] = [
    'youthPlay',
    'parksGardens',
    'outdoorSports',
    'natural',
    'amenity',
    'total',
  ];

  // Estimate district population weight from Open Space Study implied ward populations (areaHa / haPer1000 * 1000)
  const wardPopK: Record<string, number> = {};
  for (const wc of dist.wardCodes) {
    const tot = OLDHAM_PARKS_OPEN_SPACE_DATA.byWard[wc]?.typologies.total;
    wardPopK[wc] = tot && tot.haPer1000_2021 > 0 ? tot.areaHa / tot.haPer1000_2021 : 12;
  }
  const distPopK = Object.values(wardPopK).reduce((a, b) => a + b, 0) || 1;

  const allTypologies: Record<string, OpenSpaceTypologyRecord> = {};
  for (const k of keys) {
    let areaHa = 0;
    let count = 0;
    let standard: number | null = null;
    for (const wc of dist.wardCodes) {
      const r = OLDHAM_PARKS_OPEN_SPACE_DATA.byWard[wc]?.typologies[k];
      if (!r) continue;
      areaHa += r.areaHa;
      count += r.count;
      if (r.standardHaPer1000 !== null) standard = r.standardHaPer1000;
    }
    const ha21 = Math.round((areaHa / distPopK) * 100) / 100;
    const ha37 = Math.round((ha21 * 0.938) * 100) / 100;
    allTypologies[k] = {
      areaHa: Math.round(areaHa * 100) / 100,
      count,
      haPer1000_2021: ha21,
      haPer1000_2037: ha37,
      standardHaPer1000: standard,
      surplus2021: standard !== null ? Math.round((ha21 - standard) * 100) / 100 : null,
      surplus2037: standard !== null ? Math.round((ha37 - standard) * 100) / 100 : null,
    };
  }

  let auditedSiteCount = 0;
  let wQ = 0;
  let wV = 0;
  const keyAuditedSites: AuditedOpenSpaceSite[] = [];
  for (const wc of dist.wardCodes) {
    const wp = OLDHAM_PARKS_OPEN_SPACE_DATA.byWard[wc];
    if (!wp) continue;
    auditedSiteCount += wp.auditedSiteCount;
    wQ += wp.avgQualityScore * wp.auditedSiteCount;
    wV += wp.avgValueScore * wp.auditedSiteCount;
    keyAuditedSites.push(...wp.keyAuditedSites.slice(0, 3));
  }

  const mappedParks = OLDHAM_PARKS_OPEN_SPACE_DATA.sites.filter(
    (s) => s.district === districtName
  );
  const mappedPlaygrounds = OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.filter(
    (p) => p.district === districtName
  );

  return {
    id: districtName,
    name: `${districtName} District`,
    subtitle: `${dist.wardCodes.length} wards · Open Space Study 2022`,
    geography: 'district',
    district: districtName,
    typology,
    activeRecord: allTypologies[typology] ?? EMPTY_REC,
    allTypologies,
    mappedParkCount: mappedParks.length,
    mappedYouthParkCount: mappedParks.filter(
      (s) => s.hasPlayArea || s.hasSkatePark || s.hasMugaOrCourts || s.hasOutdoorGym
    ).length,
    mappedPlaygroundCount: mappedPlaygrounds.length,
    auditedSiteCount,
    avgQualityScore: auditedSiteCount > 0 ? Math.round((wQ / auditedSiteCount) * 10) / 10 : 0,
    avgValueScore: auditedSiteCount > 0 ? Math.round((wV / auditedSiteCount) * 10) / 10 : 0,
    boroughBenchmarkHaPer1000: bRec.haPer1000_2021,
    boroughBenchmarkSurplus: bRec.surplus2021,
    keyAuditedSites: keyAuditedSites.slice(0, 10),
    mappedParks,
  };
}

export function buildParksChoroplethScale(
  values: number[],
  metric: OpenSpaceMetricMode,
  typology: OpenSpaceTypologyId
): ChoroplethScale {
  const isSurplusMode = metric === 'surplus' && OPEN_SPACE_TYPOLOGY_MAP[typology].hasStandard;
  const finite = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  const palette: readonly string[] =
    finite.length <= 5 ? PARKS_GREEN_RAMP_5 : PARKS_GREEN_RAMP_6;
  const nBins = palette.length;

  const min = finite.length ? finite[0] : 0;
  const max = finite.length ? finite[finite.length - 1] : 0;
  const range = max - min;

  const fmt = (v: number) => {
    if (metric === 'count') return Math.round(v).toLocaleString('en-GB');
    if (isSurplusMode) return `${v > 0 ? '+' : ''}${v.toFixed(2)}`;
    return v.toFixed(2);
  };

  // Quantile cut-points prevent extreme rural outliers (e.g. Saddleworth) from crushing
  // urban wards into a single flat shade, ensuring clear green variation across all 20 wards.
  const quantileAt = (p: number): number => {
    if (finite.length === 0) return 0;
    if (finite.length === 1) return finite[0];
    const pos = p * (finite.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    const frac = pos - lo;
    return finite[lo] + (finite[hi] - finite[lo]) * frac;
  };

  const breaks: number[] = [];
  for (let i = 0; i <= nBins; i++) {
    if (i === 0) {
      breaks.push(min);
    } else if (i === nBins) {
      breaks.push(max);
    } else if (range <= 0) {
      breaks.push(min);
    } else {
      breaks.push(quantileAt(i / nBins));
    }
  }

  // If heavy ties collapse any interior quantile tick to the same formatted label, fall back to clean equal steps
  const formattedBreaks = breaks.map((b) => fmt(b));
  const hasDuplicateBreak = formattedBreaks.some((lbl, idx) => idx > 0 && lbl === formattedBreaks[idx - 1]);
  if (range > 0 && hasDuplicateBreak) {
    const step = range / nBins;
    for (let i = 1; i < nBins; i++) {
      breaks[i] = min + step * i;
    }
  }

  const bins = palette.map((color, idx) => {
    const binMin = breaks[idx];
    const binMax = breaks[idx + 1];
    return {
      min: binMin,
      max: binMax,
      color,
      label: `${fmt(binMin)} to ${fmt(binMax)}`,
    };
  });

  const getColor = (value: number): string => {
    if (!Number.isFinite(value) || range <= 0) return palette[Math.floor(nBins / 2)];
    for (let i = 0; i < nBins - 1; i++) {
      if (value <= bins[i].max) {
        return bins[i].color;
      }
    }
    return bins[nBins - 1].color;
  };

  return { min, max, bins, getColor };
}

export function filterOldhamParkSites(filter: ParkPinFilter): OldhamParkSite[] {
  const all = OLDHAM_PARKS_OPEN_SPACE_DATA.sites;
  if (filter === 'all') return all;
  if (filter === 'youth_only') {
    return all.filter(
      (s) => s.hasPlayArea || s.hasSkatePark || s.hasMugaOrCourts || s.hasOutdoorGym
    );
  }
  if (filter === 'parks') return all.filter((s) => s.category === 'park');
  if (filter === 'country_nature') {
    return all.filter((s) => s.category === 'country_park' || s.category === 'nature_reserve');
  }
  return all.filter((s) => s.category === 'skate_youth' || s.hasSkatePark);
}

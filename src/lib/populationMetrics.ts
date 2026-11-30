import populationGeoJson from '../data/oldhamPopulation2024.ts';
import type { LatLngPoint } from '../data/oldhamBoundary.ts';

export type GeographyMode = 'wards' | 'districts';
export type SexFilter = 'all' | 'female' | 'male';
export type MetricMode = 'share' | 'count';
export type AgeBandId = '8-25' | '10-18' | '8-9' | '10-12' | '13-15' | '16-18' | '19-25';

export interface AgeBandConfig {
  id: AgeBandId;
  label: string;
  shortLabel: string;
  minAge: number;
  maxAge: number;
  /** Inclusive start index in the male/female array (age 8 = index 1) */
  startIndex: number;
  /** Inclusive end index in the male/female array (age 25 = index 18) */
  endIndex: number;
  includes19to25: boolean;
}

export const AGE_BANDS: AgeBandConfig[] = [
  { id: '8-25', label: 'Ages 8–25', shortLabel: '8–25', minAge: 8, maxAge: 25, startIndex: 1, endIndex: 18, includes19to25: true },
  { id: '10-18', label: 'Ages 10–18', shortLabel: '10–18', minAge: 10, maxAge: 18, startIndex: 3, endIndex: 11, includes19to25: false },
  { id: '8-9', label: 'Ages 8–9', shortLabel: '8–9', minAge: 8, maxAge: 9, startIndex: 1, endIndex: 2, includes19to25: false },
  { id: '10-12', label: 'Ages 10–12', shortLabel: '10–12', minAge: 10, maxAge: 12, startIndex: 3, endIndex: 5, includes19to25: false },
  { id: '13-15', label: 'Ages 13–15', shortLabel: '13–15', minAge: 13, maxAge: 15, startIndex: 6, endIndex: 8, includes19to25: false },
  { id: '16-18', label: 'Ages 16–18', shortLabel: '16–18', minAge: 16, maxAge: 18, startIndex: 9, endIndex: 11, includes19to25: false },
  { id: '19-25', label: 'Ages 19–25', shortLabel: '19–25', minAge: 19, maxAge: 25, startIndex: 12, endIndex: 18, includes19to25: true },
];

export const SUB_BAND_IDS: AgeBandId[] = ['8-9', '10-12', '13-15', '16-18', '19-25'];

export const AGE_BAND_MAP: Record<AgeBandId, AgeBandConfig> = AGE_BANDS.reduce(
  (acc, band) => {
    acc[band.id] = band;
    return acc;
  },
  {} as Record<AgeBandId, AgeBandConfig>
);

export const DISTRICT_ORDER = ['Central', 'East', 'North', 'South', 'West'] as const;
export type DistrictName = (typeof DISTRICT_ORDER)[number];

/** Distinct, high-contrast civic shades for Oldham's 5 districts */
export const DISTRICT_SHADE_COLORS: Record<
  DistrictName,
  { fill: string; stroke: string; text: string }
> = {
  North: { fill: '#38bdf8', stroke: '#0369a1', text: '#0c4a6e' },
  East: { fill: '#34d399', stroke: '#047857', text: '#064e3b' },
  South: { fill: '#fbbf24', stroke: '#b45309', text: '#78350f' },
  West: { fill: '#a78bfa', stroke: '#6d28d9', text: '#4c1d95' },
  Central: { fill: '#fb7185', stroke: '#be123c', text: '#881337' },
};

export interface WardRecord {
  wardCode: string;
  wardName: string;
  district: DistrictName;
  male: number[];
  female: number[];
  /** Polygon rings converted to Google Maps LatLngPoint[][] */
  paths: LatLngPoint[][];
  /** Visual interior center point for proportional circle placement */
  center: LatLngPoint;
}

export interface DistrictRecord {
  district: DistrictName;
  wardCodes: string[];
  wardNames: string[];
  male: number[];
  female: number[];
  /** Visual center point for district proportional circle placement */
  center: LatLngPoint;
}

export interface AreaMetricSummary {
  id: string;
  name: string;
  subtitle: string;
  geography: 'borough' | 'district' | 'ward';
  wardCode?: string;
  district?: DistrictName;
  memberWards?: string[];
  /** Selected sex + selected age band count */
  count: number;
  /** All-age population of selected sex in the same area (percentage denominator) */
  denominator: number;
  /** Exact percentage: (count / denominator) * 100 */
  sharePct: number;
  /** All-age total (both sexes) in the same area */
  allAgeTotal: number;
  /** Breakdown by sex for the selected age band */
  maleCount: number;
  femaleCount: number;
  /** All-age by sex */
  maleAllAge: number;
  femaleAllAge: number;
  /** 10-18 count for selected sex (useful policy benchmark) */
  ages10to18Count: number;
  /** 8-25 count for selected sex */
  ages8to25Count: number;
  /** Exact counts for each of the 5 non-overlapping sub-bands (8-9, 10-12, 13-15, 16-18, 19-25) */
  subBands: Array<{
    id: AgeBandId;
    shortLabel: string;
    count: number;
    sharePct: number;
  }>;
}

// 5-class ColorBrewer OrRd sequential palette: high contrast against the cool teal (#008299) outer mask
// and monotonically decreasing lightness for colorblind accessibility.
export const SEQUENTIAL_COLORS = [
  '#fef0d9',
  '#fdcc8a',
  '#fc8d59',
  '#e34a33',
  '#b30000',
] as const;

export interface LegendBin {
  color: string;
  min: number;
  max: number;
  label: string;
}

export interface ChoroplethScale {
  min: number;
  max: number;
  bins: LegendBin[];
  getColor: (value: number) => string;
}

function addArrays(a: number[], b: number[]): number[] {
  return a.map((val, idx) => val + (b[idx] ?? 0));
}

function sumBand(arr: number[], band: AgeBandConfig): number {
  let total = 0;
  for (let i = band.startIndex; i <= band.endIndex; i++) {
    total += arr[i] ?? 0;
  }
  return total;
}

function isPointInRing(point: LatLngPoint, ring: LatLngPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].lng;
    const yi = ring[i].lat;
    const xj = ring[j].lng;
    const yj = ring[j].lat;
    const intersects =
      yi > point.lat !== yj > point.lat &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

/**
 * Computes a guaranteed-interior visual center for a ward polygon using a
 * latitude-corrected Pole of Inaccessibility gently balanced toward the
 * shoelace centroid so labels always land cleanly in the open middle of each ward.
 */
function computePolygonVisualCenter(paths: LatLngPoint[][]): LatLngPoint {
  const ring = paths[0];
  if (!ring || ring.length === 0) {
    return { lat: 53.54, lng: -2.11 };
  }

  let area2 = 0;
  let cx = 0;
  let cy = 0;
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const p1 = ring[j];
    const p2 = ring[i];
    const cross = p1.lng * p2.lat - p2.lng * p1.lat;
    area2 += cross;
    cx += (p1.lng + p2.lng) * cross;
    cy += (p1.lat + p2.lat) * cross;
    if (p2.lat < minLat) minLat = p2.lat;
    if (p2.lat > maxLat) maxLat = p2.lat;
    if (p2.lng < minLng) minLng = p2.lng;
    if (p2.lng > maxLng) maxLng = p2.lng;
  }

  const centroid: LatLngPoint =
    Math.abs(area2) > 1e-12
      ? { lat: cy / (3 * area2), lng: cx / (3 * area2) }
      : { lat: (minLat + maxLat) / 2, lng: (minLng + maxLng) / 2 };

  const cosLat = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);

  const edgeDistance = (p: LatLngPoint): number => {
    const px = p.lng * cosLat;
    const py = p.lat;
    let minD = Infinity;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const ax = ring[j].lng * cosLat;
      const ay = ring[j].lat;
      const bx = ring[i].lng * cosLat;
      const by = ring[i].lat;
      const dx = bx - ax;
      const dy = by - ay;
      const lenSq = dx * dx + dy * dy;
      const t =
        lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
      const ex = ax + t * dx - px;
      const ey = ay + t * dy - py;
      const d = Math.hypot(ex, ey);
      if (d < minD) minD = d;
    }
    return minD;
  };

  let best: LatLngPoint = centroid;
  let bestScore = isPointInRing(centroid, ring) ? edgeDistance(centroid) : -Infinity;

  const steps = 26;
  for (let r = 1; r < steps; r++) {
    const lat = minLat + ((maxLat - minLat) * r) / steps;
    for (let c = 1; c < steps; c++) {
      const lng = minLng + ((maxLng - minLng) * c) / steps;
      const candidate = { lat, lng };
      if (!isPointInRing(candidate, ring)) continue;
      const d = edgeDistance(candidate);
      const fromCentroid = Math.hypot((lng - centroid.lng) * cosLat, lat - centroid.lat);
      const score = d - 0.22 * fromCentroid;
      if (score > bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
  }

  return best;
}

// Parse all 20 official wards once from the static ONS/Nomis dataset
export const WARDS: WardRecord[] = populationGeoJson.features.map((feature) => {
  const { ward_code, ward_name, district, male, female } = feature.properties;
  const paths: LatLngPoint[][] = feature.geometry.coordinates.map((ring) =>
    ring.map(([lng, lat]) => ({ lat, lng }))
  );

  return {
    wardCode: ward_code,
    wardName: ward_name,
    district: district as DistrictName,
    male,
    female,
    paths,
    center: computePolygonVisualCenter(paths),
  };
});

export const WARDS_BY_CODE: Record<string, WardRecord> = WARDS.reduce(
  (acc, ward) => {
    acc[ward.wardCode] = ward;
    return acc;
  },
  {} as Record<string, WardRecord>
);

// Aggregate member wards strictly into the 5 Oldham districts
export const DISTRICTS: DistrictRecord[] = DISTRICT_ORDER.map((districtName) => {
  const members = WARDS.filter((w) => w.district === districtName);
  const zeroArr = new Array<number>(19).fill(0);
  const male = members.reduce((acc, w) => addArrays(acc, w.male), zeroArr);
  const female = members.reduce((acc, w) => addArrays(acc, w.female), zeroArr);
  const center: LatLngPoint =
    members.length > 0
      ? {
          lat: members.reduce((s, w) => s + w.center.lat, 0) / members.length,
          lng: members.reduce((s, w) => s + w.center.lng, 0) / members.length,
        }
      : { lat: 53.54, lng: -2.11 };

  return {
    district: districtName,
    wardCodes: members.map((w) => w.wardCode),
    wardNames: members.map((w) => w.wardName).sort((a, b) => a.localeCompare(b)),
    male,
    female,
    center,
  };
});

export const DISTRICTS_BY_NAME: Record<DistrictName, DistrictRecord> = DISTRICTS.reduce(
  (acc, d) => {
    acc[d.district] = d;
    return acc;
  },
  {} as Record<DistrictName, DistrictRecord>
);

// Borough totals aggregated strictly across all 20 wards
const ZERO_19 = new Array<number>(19).fill(0);
export const BOROUGH_MALE: number[] = WARDS.reduce((acc, w) => addArrays(acc, w.male), ZERO_19);
export const BOROUGH_FEMALE: number[] = WARDS.reduce((acc, w) => addArrays(acc, w.female), ZERO_19);

function getSexValue(maleVal: number, femaleVal: number, sex: SexFilter): number {
  if (sex === 'male') return maleVal;
  if (sex === 'female') return femaleVal;
  return maleVal + femaleVal;
}

function buildAreaSummary(
  meta: {
    id: string;
    name: string;
    subtitle: string;
    geography: 'borough' | 'district' | 'ward';
    wardCode?: string;
    district?: DistrictName;
    memberWards?: string[];
  },
  male: number[],
  female: number[],
  ageBand: AgeBandId,
  sex: SexFilter
): AreaMetricSummary {
  const bandCfg = AGE_BAND_MAP[ageBand];
  const maleAllAge = male[0] ?? 0;
  const femaleAllAge = female[0] ?? 0;
  const allAgeTotal = maleAllAge + femaleAllAge;

  const maleCount = sumBand(male, bandCfg);
  const femaleCount = sumBand(female, bandCfg);
  const count = getSexValue(maleCount, femaleCount, sex);
  const denominator = getSexValue(maleAllAge, femaleAllAge, sex);
  const sharePct = denominator > 0 ? (count / denominator) * 100 : 0;

  const ages10to18Count = getSexValue(
    sumBand(male, AGE_BAND_MAP['10-18']),
    sumBand(female, AGE_BAND_MAP['10-18']),
    sex
  );
  const ages8to25Count = getSexValue(
    sumBand(male, AGE_BAND_MAP['8-25']),
    sumBand(female, AGE_BAND_MAP['8-25']),
    sex
  );

  const subBands = SUB_BAND_IDS.map((id) => {
    const cfg = AGE_BAND_MAP[id];
    const subCount = getSexValue(sumBand(male, cfg), sumBand(female, cfg), sex);
    return {
      id,
      shortLabel: cfg.shortLabel,
      count: subCount,
      sharePct: denominator > 0 ? (subCount / denominator) * 100 : 0,
    };
  });

  return {
    ...meta,
    count,
    denominator,
    sharePct,
    allAgeTotal,
    maleCount,
    femaleCount,
    maleAllAge,
    femaleAllAge,
    ages10to18Count,
    ages8to25Count,
    subBands,
  };
}

export function getBoroughSummary(ageBand: AgeBandId, sex: SexFilter): AreaMetricSummary {
  return buildAreaSummary(
    {
      id: 'borough-oldham',
      name: 'Oldham Borough',
      subtitle: '20 wards · 5 districts',
      geography: 'borough',
    },
    BOROUGH_MALE,
    BOROUGH_FEMALE,
    ageBand,
    sex
  );
}

export function getWardSummary(
  wardCode: string,
  ageBand: AgeBandId,
  sex: SexFilter
): AreaMetricSummary | null {
  const ward = WARDS_BY_CODE[wardCode];
  if (!ward) return null;
  return buildAreaSummary(
    {
      id: ward.wardCode,
      name: ward.wardName,
      subtitle: `${ward.district} district · ${ward.wardCode}`,
      geography: 'ward',
      wardCode: ward.wardCode,
      district: ward.district,
    },
    ward.male,
    ward.female,
    ageBand,
    sex
  );
}

export function getDistrictSummary(
  districtName: DistrictName,
  ageBand: AgeBandId,
  sex: SexFilter
): AreaMetricSummary | null {
  const dist = DISTRICTS_BY_NAME[districtName];
  if (!dist) return null;
  return buildAreaSummary(
    {
      id: dist.district,
      name: `${dist.district} District`,
      subtitle: `${dist.wardNames.length} member wards`,
      geography: 'district',
      district: dist.district,
      memberWards: dist.wardNames,
    },
    dist.male,
    dist.female,
    ageBand,
    sex
  );
}

export function getMetricValue(summary: AreaMetricSummary, metric: MetricMode): number {
  return metric === 'share' ? summary.sharePct : summary.count;
}

export function formatMetricValue(value: number, metric: MetricMode): string {
  if (metric === 'share') {
    return `${value.toFixed(1)}%`;
  }
  return Math.round(value).toLocaleString('en-GB');
}

export function formatCount(value: number): string {
  return Math.round(value).toLocaleString('en-GB');
}

export function getSexLabel(sex: SexFilter): string {
  if (sex === 'female') return 'female';
  if (sex === 'male') return 'male';
  return 'all';
}

export function getSexTitle(sex: SexFilter): string {
  if (sex === 'female') return 'Female';
  if (sex === 'male') return 'Male';
  return 'All residents';
}

/**
 * Builds an accurately labelled 5-class equal-interval sequential choropleth scale
 * over the active geography's real min..max range.
 */
export function buildChoroplethScale(
  values: number[],
  metric: MetricMode
): ChoroplethScale {
  if (values.length === 0) {
    return {
      min: 0,
      max: 0,
      bins: [],
      getColor: () => SEQUENTIAL_COLORS[0],
    };
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const numClasses = SEQUENTIAL_COLORS.length;

  const bins: LegendBin[] = SEQUENTIAL_COLORS.map((color, idx) => {
    const binMin = min + (span * idx) / numClasses;
    const binMax = idx === numClasses - 1 ? max : min + (span * (idx + 1)) / numClasses;
    return {
      color,
      min: binMin,
      max: binMax,
      label: `${formatMetricValue(binMin, metric)}–${formatMetricValue(binMax, metric)}`,
    };
  });

  const getColor = (value: number): string => {
    if (span <= 0) return SEQUENTIAL_COLORS[2];
    const ratio = (value - min) / span;
    const clampedIndex = Math.min(numClasses - 1, Math.max(0, Math.floor(ratio * numClasses)));
    return SEQUENTIAL_COLORS[clampedIndex];
  };

  return { min, max, bins, getColor };
}

/**
 * Computes area-proportional circle diameter in pixels for dual-overlay Population circles.
 * Guarantees crisp visual differentiation across the active min..max range while staying
 * legible over dark purple ward fills without crowding adjacent urban wards.
 */
export function computeCircleDiameterPx(
  value: number,
  min: number,
  max: number,
  geography: GeographyMode
): number {
  const minR = geography === 'districts' ? 9 : 6;
  const maxR = geography === 'districts' ? 19 : 15;
  const span = max - min;
  const t = span > 0 ? Math.max(0, Math.min(1, (value - min) / span)) : 0.5;
  const radius = Math.sqrt(minR * minR + t * (maxR * maxR - minR * minR));
  return Math.round(radius * 2);
}

import type { LatLngPoint } from './oldhamBoundary';

export interface PublicSupportVenue {
  id: string;
  name: string;
  shortName: string;
  provider: string;
  offer: string;
  ageRange: string;
  eligibility: string;
  referralRoute: string;
  publicAddress: string;
  postcode: string;
  wardCode: string;
  wardName: string;
  district: string;
  position: LatLngPoint;
  sourceLabel: string;
  sourceUrl: string;
}

export interface AsylumBoroughFigure {
  id: string;
  label: string;
  /** Confirmed count or strictly null when missing (0 reserved for confirmed zero counts) */
  value: number | null;
  status: 'available' | 'data_needed';
  availabilityLabel: string;
  date?: string;
  definition: string;
  source?: string;
}

/**
 * Verified public service venues only (never accommodation or residential addresses).
 * Coordinates verified inside Oldham borough (Coldhurst ward, Central district).
 * Unknown operational details are marked strictly as "To confirm".
 */
export const ASYLUM_SUPPORT_VENUES: readonly PublicSupportVenue[] = [
  {
    id: 'the-welcome-project',
    name: 'The Welcome Project',
    shortName: 'The Welcome Project',
    provider: 'Oldham Baptist Church, Oldham Unity, and British Red Cross (partnership)',
    offer:
      'Practical aid, food parcels, and welcoming drop-in support for destitute asylum seekers and people awaiting asylum support or benefits.',
    ageRange: 'To confirm',
    eligibility:
      'Destitute asylum seekers and people awaiting asylum support or benefits (exact criteria: To confirm).',
    referralRoute: 'To confirm',
    publicAddress: 'Oldham Baptist Church, Chaucer Street, Oldham, OL1 1BA',
    postcode: 'OL1 1BA',
    wardCode: 'E05014650',
    wardName: 'Coldhurst',
    district: 'Central',
    position: { lat: 53.53843, lng: -2.11527 },
    sourceLabel: 'Oldham Baptist Church — The Welcome Project',
    sourceUrl: 'http://www.oldhambaptistchurch.com/what-s-on/welcome-project.html',
  },
  {
    id: 'oldham-migrant-housing-advice',
    name: 'Oldham Migrant Community Housing and Advice Project',
    shortName: 'Migrant Housing & Advice Project',
    provider: 'Home of Justice Community Interest Company (CIC)',
    offer:
      'Accommodation guidance, housing advice, and advocacy for newly recognised refugees and migrants in Oldham.',
    ageRange: 'To confirm',
    eligibility:
      'Newly recognised refugees and migrants in Oldham (exact criteria: To confirm).',
    referralRoute: 'To confirm',
    publicAddress: '1 Ripon Street, Oldham, OL1 2EH',
    postcode: 'OL1 2EH',
    wardCode: 'E05014650',
    wardName: 'Coldhurst',
    district: 'Central',
    position: { lat: 53.5489, lng: -2.1232 },
    sourceLabel: 'Action Together Oldham Directory',
    sourceUrl: 'https://www.actiontogether.org.uk/',
  },
  {
    id: 'oldham-library',
    name: 'Oldham Library',
    shortName: 'Oldham Library',
    provider: 'Oldham Council (Library of Sanctuary)',
    offer:
      'Library of Sanctuary safe public space, free computers and Wi-Fi, ESOL/language and digital inclusion sessions, and council/community signposting.',
    ageRange: 'All ages (youth-specific sessions: To confirm)',
    eligibility: 'Open to all residents, asylum seekers, and refugees.',
    referralRoute: 'Open-access public venue (partner sessions: To confirm)',
    publicAddress: 'Oldham Library and Lifelong Learning Centre, Cultural Quarter, Greaves Street, Oldham, OL1 1AL',
    postcode: 'OL1 1AL',
    wardCode: 'E05014650',
    wardName: 'Coldhurst',
    district: 'Central',
    position: { lat: 53.5401, lng: -2.1096 },
    sourceLabel: 'Oldham Council — Libraries',
    sourceUrl: 'https://www.oldham.gov.uk/libraries',
  },
] as const;

export const ASYLUM_VENUES_BY_ID: Record<string, PublicSupportVenue> = ASYLUM_SUPPORT_VENUES.reduce(
  (acc, venue) => {
    acc[venue.id] = venue;
    return acc;
  },
  {} as Record<string, PublicSupportVenue>
);

export interface UascTrendPoint {
  yearEnding31Mar: number;
  oldhamUasc: number;
  oldhamTotalCla: number;
  oldhamUascPct: number;
}

export interface AsylumSupportBreakdownRow {
  supportType: string;
  accommodationType: string;
  people: number;
}

/**
 * Official DfE Children Looked After (2025/26 release) — Oldham LA (E08000004) UASC trend at 31 March.
 * Benchmarks at 31 March 2026: North West 700 (5% of 14,670 CLA); England 6,000 (7% of 82,910 CLA).
 */
export const OLDHAM_UASC_TREND: readonly UascTrendPoint[] = [
  { yearEnding31Mar: 2022, oldhamUasc: 12, oldhamTotalCla: 539, oldhamUascPct: 2 },
  { yearEnding31Mar: 2023, oldhamUasc: 20, oldhamTotalCla: 540, oldhamUascPct: 4 },
  { yearEnding31Mar: 2024, oldhamUasc: 25, oldhamTotalCla: 590, oldhamUascPct: 4 },
  { yearEnding31Mar: 2025, oldhamUasc: 27, oldhamTotalCla: 582, oldhamUascPct: 5 },
  { yearEnding31Mar: 2026, oldhamUasc: 25, oldhamTotalCla: 622, oldhamUascPct: 4 },
] as const;

export const OLDHAM_UASC_BENCHMARKS_2026 = {
  oldhamPct: 4,
  northWestCount: 700,
  northWestPct: 5,
  englandCount: 6000,
  englandPct: 7,
  sourceUrl:
    'https://explore-education-statistics.service.gov.uk/find-statistics/children-looked-after-in-england-including-adoptions/2026',
} as const;

/**
 * Official Home Office Immigration System Statistics (Asy_D11, as at 30 September 2026) for Oldham (E08000004).
 * Total: 775 (up from 733 as at 30 June 2026). Resettlement scheme arrivals (Res_D01): 0.
 */
export const OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL = 775;

export const OLDHAM_ASYLUM_SUPPORT_BREAKDOWN: readonly AsylumSupportBreakdownRow[] = [
  { supportType: 'Section 95', accommodationType: 'Dispersal Accommodation', people: 603 },
  { supportType: 'Section 95', accommodationType: 'Contingency Accommodation – Hotel', people: 107 },
  { supportType: 'Section 4', accommodationType: 'Dispersal Accommodation', people: 43 },
  { supportType: 'Section 95', accommodationType: 'Subsistence Only', people: 20 },
  { supportType: 'Section 98', accommodationType: 'Contingency Accommodation – Hotel', people: 2 },
] as const;

/**
 * Borough-wide planning context figures for Asylum, Young Refugees & UASC.
 * Missing breakdowns are strictly null (empty); 0 is reserved for confirmed zero counts.
 */
export const ASYLUM_BOROUGH_FIGURES: readonly AsylumBoroughFigure[] = [
  {
    id: 'asylum-support-all-ages',
    label: 'People receiving Home Office asylum support (all ages)',
    value: 775,
    status: 'available',
    availabilityLabel: 'Borough only',
    date: '30 September 2026',
    definition:
      'People of all ages in Oldham receiving Home Office asylum support (603 S95 dispersal, 107 S95 hotel, 43 S4 dispersal, 20 S95 subsistence only, 2 S98 hotel; up from 733 at 30 June 2026).',
    source: 'Home Office Immigration System Statistics (Asy_D11, Sep 2026)',
  },
  {
    id: 'uasc-in-care',
    label: 'Unaccompanied asylum-seeking children (UASC) in Oldham’s care',
    value: 25,
    status: 'available',
    availabilityLabel: 'Borough only (4% of CLA)',
    date: '31 March 2026',
    definition:
      'Unaccompanied asylum-seeking children (UASC) looked after by Oldham Council as at 31 March 2026 (4% of 622 CLA vs 5% North West and 7% England; 5-yr trend: 12 → 20 → 25 → 27 → 25).',
    source: 'DfE Children Looked After in England (2025/26 release, LA E08000004)',
  },
  {
    id: 'resettlement-scheme-arrivals',
    label: 'Formal Home Office resettlement scheme arrivals (Res_D01)',
    value: 0,
    status: 'available',
    availabilityLabel: 'Borough only',
    date: '2014 Q1 – 2026 Q3',
    definition:
      'Confirmed zero arrivals recorded for Oldham under Home Office local authority resettlement schemes (Res_D01); local asylum arrivals are via Home Office dispersal/contingency and UASC routes.',
    source: 'Home Office Immigration System Statistics (Res_D01, Sep 2026)',
  },
  {
    id: 'asylum-children-in-families',
    label: 'Children in families receiving asylum support (under-18 split)',
    value: null,
    status: 'data_needed',
    availabilityLabel: 'Not published by LA',
    definition:
      'Home Office Asy_D11 publishes local authority asylum support totals for all ages combined without an under-18 / family breakdown; local count requires Oldham BI / Home Office dispersal return.',
  },
  {
    id: 'former-uasc-leaving-care',
    label: 'Former UASC receiving leaving-care support (ages 18–25)',
    value: null,
    status: 'data_needed',
    availabilityLabel: 'National only in DfE',
    definition:
      'DfE CLA 2025/26 publishes former UASC care leavers by age at England national level only; Oldham LA count requires Oldham Council Leaving Care BI extract.',
  },
] as const;


import type { DistrictName } from './populationMetrics';
import type { LatLngPoint } from '../data/oldhamBoundary';

export const DESTINATION_MEASURES_META = {
  title: 'Destination measures',
  statusLabel: 'Partial evidence',
  periodLabel: 'Dec 2025',
  summaryNote:
    'Historical Positive Steps NEET service destination categories include seeking employment/training and not yet ready for work.',
  sourceNote: 'FFP evidence (p.57 & p.55) · Needs Assessment Report PDF',
  biGapNote:
    'Obtain intended and sustained destinations, EET progression and unknown outcomes for defined leaver cohorts.',
  leadNote: 'Amanda Youlden, Post-16 Lead, Education & Skills (work in progress)',
} as const;

export interface FfpDestinationOutcomeRow {
  id: 'seeking_employment_or_training' | 'not_yet_ready_for_work' | 'year_12_male_share';
  label: string;
  shortLabel: string;
  valuePct: number;
  period: string;
  area: string;
  cohortService: string;
  page: string;
  note: string;
}

export const FFP_DESTINATION_OUTCOMES: readonly FfpDestinationOutcomeRow[] = [
  {
    id: 'seeking_employment_or_training',
    label: 'Seeking employment or training at end of time in service',
    shortLabel: 'Seeking EET / training',
    valuePct: 42.09,
    period: 'Dec 2025',
    area: 'Oldham',
    cohortService: 'Positive Steps NEET service',
    page: 'p. 57',
    note: 'Historical Positive Steps NEET service destination category',
  },
  {
    id: 'not_yet_ready_for_work',
    label: 'Not yet ready for work at end of time in service',
    shortLabel: 'Not yet ready for work',
    valuePct: 36.99,
    period: 'Dec 2025',
    area: 'Oldham',
    cohortService: 'Positive Steps NEET service',
    page: 'p. 57',
    note: 'Historical Positive Steps NEET service destination category',
  },
  {
    id: 'year_12_male_share',
    label: 'Share last in year 12 who were male',
    shortLabel: 'Last in Yr 12 (male)',
    valuePct: 60,
    period: 'Dec 2025',
    area: 'Oldham',
    cohortService: 'Positive Steps NEET service',
    page: 'p. 55',
    note: 'Historical Positive Steps NEET service cohort profile',
  },
] as const;

export const DESTINATION_REMAINING_OTHER_PCT = Number(
  (100 - 42.09 - 36.99).toFixed(2)
); // 20.92% across other unitemised categories in FFP extract

export interface FfpNeetDistrictShare {
  district: DistrictName;
  sharePct: number | null;
  fillHex: string;
  period: string;
  page: string;
  coverageNote: string;
}

export const FFP_NEET_DISTRICT_SHARES: Record<DistrictName, FfpNeetDistrictShare> = {
  South: {
    district: 'South',
    sharePct: 28.4,
    fillHex: '#0e7490',
    period: 'Dec 2025',
    page: 'p. 55',
    coverageNote: 'Service cohort distribution (FFP p. 55)',
  },
  Central: {
    district: 'Central',
    sharePct: 23.74,
    fillHex: '#0891b2',
    period: 'Dec 2025',
    page: 'p. 55',
    coverageNote: 'Service cohort distribution (FFP p. 55)',
  },
  East: {
    district: 'East',
    sharePct: 21.22,
    fillHex: '#22d3ee',
    period: 'Dec 2025',
    page: 'p. 55',
    coverageNote: 'Service cohort distribution (FFP p. 55)',
  },
  West: {
    district: 'West',
    sharePct: null,
    fillHex: '#e2e8f0',
    period: 'Dec 2025',
    page: 'p. 55',
    coverageNote: 'Not separately split in FFP p. 55 (West & North combined 26.64%)',
  },
  North: {
    district: 'North',
    sharePct: null,
    fillHex: '#e2e8f0',
    period: 'Dec 2025',
    page: 'p. 55',
    coverageNote: 'Not separately split in FFP p. 55 (West & North combined 26.64%)',
  },
};

export const DESTINATION_WEST_NORTH_COMBINED_PCT = Number(
  (100 - 28.4 - 23.74 - 21.22).toFixed(2)
); // 26.64%

export const POSITIVE_STEPS_DESTINATION_HUB: {
  name: string;
  address: string;
  postcode: string;
  wardCode: string;
  wardName: string;
  district: DistrictName;
  position: LatLngPoint;
} = {
  name: 'Positive Steps (NEET & Careers Hub)',
  address: 'Medtia Place, 80 Union Street, Oldham',
  postcode: 'OL1 1DJ',
  wardCode: 'E05014650',
  wardName: 'Coldhurst',
  district: 'Central',
  position: { lat: 53.540287, lng: -2.110474 },
};

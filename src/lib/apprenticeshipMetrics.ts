import { EDUCATION_PLACES, type EducationPlaceRecord } from '../data/educationPlacesData';

export interface ApprenticeshipHeadlineIndicator {
  id: string;
  label: string;
  period: string;
  valueLabel: string;
  numericValue: number;
  unit: string;
  source: string;
  geography: string;
  note: string;
}

export interface ApprenticeshipPer100kYear {
  academicYear: string;
  shortYear: string;
  ratePer100k: number;
}

export interface ApprenticeshipDatasetDownload {
  id: string;
  title: string;
  coverage: string;
  publisher: 'DfE' | 'ONS';
  url: string;
  notes: string;
}

export type ApprenticeshipAvailabilityStatus =
  | 'available'
  | 'separate_data'
  | 'further_investigation'
  | 'not_isolated'
  | 'not_established';

export interface ApprenticeshipExtractabilityItem {
  requirement: string;
  availabilityLabel: string;
  status: ApprenticeshipAvailabilityStatus;
}

export interface ApprenticeshipAnchorSite {
  siteId: string;
  name: string;
  roleLabel: string;
  address: string;
  postcode: string;
  wardName: string;
  district: string;
  position: EducationPlaceRecord['position'];
  headlineStat: string;
  detailNote: string;
  sourceUrl: string;
}

export const APPRENTICESHIP_HEADLINE_INDICATORS: readonly ApprenticeshipHeadlineIndicator[] = [
  {
    id: 'part_16_17_oldham',
    label: 'Apprenticeship participation, aged 16–17',
    period: 'March 2026',
    valueLabel: '3.3%',
    numericValue: 3.3,
    unit: '% of 16–17 cohort',
    source: 'DfE Explore Education Statistics',
    geography: 'Oldham (E08000004)',
    note: 'Below England (3.6%) and North West (5.1%) comparators.',
  },
  {
    id: 'starts_16_24_oldham',
    label: 'Apprenticeship starts, aged 16–24',
    period: '2023/24 (reported July 2024)',
    valueLabel: '540',
    numericValue: 540,
    unit: 'starts',
    source: 'Oldham Council',
    geography: 'Oldham (E08000004)',
    note: 'Approx. 2% of Oldham’s 16–24 population.',
  },
  {
    id: 'starts_per_100k_2024_25',
    label: 'Apprenticeship starts per 100,000, aged 16+',
    period: '2024/25',
    valueLabel: '1,042',
    numericValue: 1042,
    unit: 'per 100,000 aged 16+',
    source: 'ONS Explore Local Statistics (DfE ILR)',
    geography: 'Oldham (E08000004)',
    note: 'Based on learner home postcode (+1.4% vs 1,028 in 2023/24).',
  },
];

export const APPRENTICESHIP_16_17_COMPARATORS = [
  { area: 'Oldham', period: 'March 2026', pct: 3.3, source: 'DfE', highlight: true },
  { area: 'England', period: 'March 2026', pct: 3.6, source: 'DfE', highlight: false },
  { area: 'North West', period: 'March 2026', pct: 5.1, source: 'DfE', highlight: false },
] as const;

/**
 * Full 6-year Oldham (E08000004) ONS Explore Local Statistics time series
 * for Apprenticeship starts aged 16+ per 100,000 population (home postcode).
 */
export const APPRENTICESHIP_STARTS_PER_100K_SERIES: readonly ApprenticeshipPer100kYear[] = [
  { academicYear: '2019/20', shortYear: '19/20', ratePer100k: 1036 },
  { academicYear: '2020/21', shortYear: '20/21', ratePer100k: 981 },
  { academicYear: '2021/22', shortYear: '21/22', ratePer100k: 1178 },
  { academicYear: '2022/23', shortYear: '22/23', ratePer100k: 983 },
  { academicYear: '2023/24', shortYear: '23/24', ratePer100k: 1028 },
  { academicYear: '2024/25', shortYear: '24/25', ratePer100k: 1042 },
];

export const APPRENTICESHIP_ENGLAND_CONTEXT = {
  final2024_25Starts: 353500,
  final2024_25YoYPct: '+4.1%',
  provisional2025_26AugAprStarts: 308770,
  provisional2025_26YoYPct: '+8.7%',
  final2025_26ReleaseDate: '10 December 2026',
} as const;

export const APPRENTICESHIP_PUBLIC_DATASETS: readonly ApprenticeshipDatasetDownload[] = [
  {
    id: 'dfe-geo-age-level',
    title: 'Apprenticeship starts, participation and achievements by geography, age and level',
    coverage: '2019/20–2024/25',
    publisher: 'DfE',
    url: 'https://explore-education-statistics.service.gov.uk/find-statistics/apprenticeships',
    notes: 'Covers Oldham (E08000004) by learner home postcode across ages 16–18, 19–24 and 25+.',
  },
  {
    id: 'dfe-la-age-sex-level',
    title: 'Apprenticeships by local authority, age, sex and level',
    coverage: '2019/20–2024/25',
    publisher: 'DfE',
    url: 'https://explore-education-statistics.service.gov.uk/find-statistics/apprenticeships',
    notes: 'Provides male/female split and Intermediate, Advanced and Higher breakdown for E08000004.',
  },
  {
    id: 'dfe-provisional-2526',
    title: 'Apprenticeships, provisional 2025/26',
    coverage: '2025/26',
    publisher: 'DfE',
    url: 'https://explore-education-statistics.service.gov.uk/find-statistics/apprenticeships',
    notes: 'In-year provisional release; final 2025/26 figures scheduled 10 December 2026 (GOV.UK).',
  },
  {
    id: 'dfe-individual-age-16-21',
    title: 'Participation by individual age, 16–21, including SEND and deprivation characteristics',
    coverage: '2015–2025',
    publisher: 'DfE',
    url: 'https://explore-education-statistics.service.gov.uk/find-statistics/participation-in-education-and-training-and-employment',
    notes: 'Links post-16 participation trajectories with SEND and deprivation breakdowns.',
  },
  {
    id: 'dfe-activity-16-17',
    title: 'Participation by activity type, aged 16–17',
    coverage: '2019–2026',
    publisher: 'DfE',
    url: 'https://explore-education-statistics.service.gov.uk/find-statistics/participation-in-education-and-training-and-employment',
    notes: 'Source for Oldham 3.3% vs England 3.6% and North West 5.1% (March 2026).',
  },
  {
    id: 'ons-starts-per-100k',
    title: 'Apprenticeship starts per 100,000 population',
    coverage: '2019/20–2024/25',
    publisher: 'ONS',
    url: 'https://www.ons.gov.uk/explore-local-statistics/indicators/apprenticeship-starts',
    notes: 'ONS Explore Local Statistics series for E08000004 (1,042 in 2024/25; 1,028 in 2023/24; 983 in 2022/23).',
  },
];

export const APPRENTICESHIP_EXTRACTABILITY_MATRIX: readonly ApprenticeshipExtractabilityItem[] = [
  { requirement: 'Borough-wide apprenticeship starts (E08000004)', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Borough-wide apprenticeship participation', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Apprenticeship completions / achievements', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Ages 16–18', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Ages 19–24', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Ages 25+', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Exactly age 25', availabilityLabel: 'Not isolated in main dataset', status: 'not_isolated' },
  { requirement: 'Male and female breakdown', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Intermediate apprenticeships (Level 2)', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Advanced apprenticeships (Level 3)', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Higher apprenticeships (Level 4+)', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Historical trends (2019/20–2024/25)', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Participation rates per 100,000 population', availabilityLabel: 'Available', status: 'available' },
  { requirement: 'Individual training providers', availabilityLabel: 'Separate provider data available', status: 'separate_data' },
  { requirement: 'Resident breakdown by individual provider', availabilityLabel: 'Further investigation required', status: 'further_investigation' },
  { requirement: 'Ward-level breakdown', availabilityLabel: 'Not established', status: 'not_established' },
];

export const APPRENTICESHIP_PACK_META = {
  requirement: 'Apprenticeship take-up',
  statusLabel: 'Public dataset identified – partial extraction completed',
  shortBadge: 'Partial extraction',
  laCode: 'E08000004',
  geography: 'Oldham borough (learner home postcode)',
  period: '2019/20–2024/25 finalised; 2025/26 provisional',
  source: 'Department for Education – Individualised Learner Record (ILR) & ONS Explore Local Statistics',
  evidenceSummary:
    'DfE publishes borough-wide apprenticeship starts, participation and achievements based on the learner’s home postcode (not training provider location), covering ages 16–18, 19–24 and 25+.',
  over18ResolutionNote:
    'Over-18 data uncertainty removed from the requirements matrix: public DfE/ONS datasets cover 19–24 and 25+ residents across Oldham (E08000004).',
  upcomingReleaseNote:
    'Final 2025/26 apprenticeship statistics are scheduled for 10 December 2026 following a DfE delay (GOV.UK).',
  outstandingRequirements:
    'Extract full historical CSV counts from Explore Education Statistics, establish ward-level availability, isolate age 25, and investigate resident-by-provider breakdowns.',
  internalDependency:
    'Local officers required only for additional granularity, validation or unpublished information.',
  extractionLimitationNote:
    'Official downloadable DfE/ONS datasets are located and verified; underlying age-specific CSV headcounts (16–18, 19–24, 25+) could not be extracted directly in this session and are not invented.',
} as const;

function buildAnchorSites(): readonly ApprenticeshipAnchorSite[] {
  const byId = new Map<string, EducationPlaceRecord>();
  for (const r of EDUCATION_PLACES) {
    byId.set(r.siteId, r);
  }

  const specs: Array<{
    siteId: string;
    roleLabel: string;
    headlineStat: string;
    detailNote: string;
  }> = [
    {
      siteId: 'gias-130505',
      roleLabel: 'FE & apprenticeship provider',
      headlineStat: '892 apprentices (2024/25)',
      detailNote:
        'Published provider-wide figure in Oldham College 2024/25 financial statements (note: DfE ILR resident figures cover all Oldham residents regardless of provider location).',
    },
    {
      siteId: 'get-oldham-working',
      roleLabel: 'Council employability & apprenticeship matching',
      headlineStat: '540 starts aged 16–24 (2023/24)',
      detailNote:
        'Council 16–25 employability, apprenticeship matching and “100 Apprentices in 100 Days” campaign hub with Oldham College.',
    },
    {
      siteId: 'positive-steps',
      roleLabel: 'Post-16 careers & transition guidance',
      headlineStat: '3.3% aged 16–17 (Mar 2026)',
      detailNote:
        'Careers guidance and post-16 apprenticeship/EET transition support tracked across Oldham.',
    },
    {
      siteId: 'university-campus-oldham',
      roleLabel: 'Higher & degree-level pathways',
      headlineStat: 'Higher / L4+ pathway hub',
      detailNote:
        'Town-centre higher technical and degree progression hub; Level 4+ apprenticeship data is published at borough level in DfE ILR.',
    },
  ];

  const out: ApprenticeshipAnchorSite[] = [];
  for (const s of specs) {
    const rec = byId.get(s.siteId);
    if (!rec) continue;
    out.push({
      siteId: rec.siteId,
      name: rec.name,
      roleLabel: s.roleLabel,
      address: rec.address,
      postcode: rec.postcode,
      wardName: rec.ward,
      district: rec.district,
      position: rec.position,
      headlineStat: s.headlineStat,
      detailNote: s.detailNote,
      sourceUrl: rec.sourceUrl,
    });
  }
  return out;
}

export const APPRENTICESHIP_ANCHOR_SITES: readonly ApprenticeshipAnchorSite[] = buildAnchorSites();

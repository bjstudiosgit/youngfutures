import {
  HEALTH_SERVICES,
  HEALTH_VENUES,
  type HealthServiceRecord,
  type HealthVenueRecord,
} from '../data/healthServicesData';
import type { LatLngPoint } from '../data/oldhamBoundary';

export type CamhsViewTab = 'waits' | 'referrals' | 'targets';

export interface CamhsWaitingIndicator {
  id: string;
  label: string;
  figure: string;
  period: string;
  category: 'backlog' | 'wait_time' | 'timeliness' | 'neuro' | 'benchmark';
  distinctCohortFlag?: boolean;
  note: string;
}

export interface CamhsReferralYearRow {
  financialYear: string;
  shortYear: string;
  totalReferrals: number;
  acceptedPct: number | null;
  autismReferrals: number;
}

export interface CamhsReductionTargetRow {
  id: string;
  period: string;
  shortLabel: string;
  waitingList: number;
  targetReductionLabel: string;
  isBaseline: boolean;
}

export interface CamhsSourceDocument {
  id: string;
  title: string;
  dateLabel: string;
  sourceLabel: string;
  sectionRef: string;
  url: string;
  notes: string;
}

export interface CamhsServiceSite {
  venueId: string;
  serviceId: string;
  name: string;
  shortLabel: string;
  provider: string;
  roleLabel: string;
  ageEligibility: string;
  address: string;
  postcode: string;
  wardCode: string;
  wardName: string;
  district: string;
  position: LatLngPoint;
  headlineNote: string;
  telephone: string;
  sourceUrl: string;
}

export const CAMHS_PACK_META = {
  requirement: 'CAMHS waiting times',
  secondaryRequirement: 'Mental health referrals (2019/20–2024/25 trend)',
  theme: 'Health and Wellbeing',
  statusLabel: 'Partial evidence – substantial data obtained',
  shortBadge: 'Partial',
  laCode: 'E08000004',
  geography: 'Oldham borough',
  ageCoverage: 'CAMHS provision up to age 18',
  latestWaitingListPeriod: 'Q4 2025/26',
  latestAvgWaitPeriod: 'September 2025',
  dataOwner: 'Pennine Care NHS Foundation Trust / Oldham Integrated Care Partnership',
  outstandingRequirement:
    'Updated 2026/27 figures, ward and district breakdowns, age, ethnicity, SEND and referral pathway breakdowns.',
  cohortComparisonCaveat:
    'Important: The 744 waiting list figure (Q4 2025/26) and the 618 awaiting initial assessment (17 September 2025) measure potentially different populations, so they should not be treated as a directly comparable trend without confirmation.',
  wardGapCaveat:
    'Borough-level evidence only: no ward-level CAMHS waiting-time or referral dataset has been identified, and no ward breakdown is modelled without evidence.',
} as const;

export const CAMHS_WAITING_INDICATORS: readonly CamhsWaitingIndicator[] = [
  {
    id: 'total_waiting_list',
    label: 'Total CAMHS waiting list',
    figure: '744',
    period: 'Q4 2025/26',
    category: 'backlog',
    distinctCohortFlag: true,
    note: 'SEND Reform Plan 2026 baseline. Distinct population basis from the 618 initial-assessment snapshot below.',
  },
  {
    id: 'avg_wait_weeks',
    label: 'Average CAMHS waiting time',
    figure: '12.2 weeks',
    period: 'September 2025',
    category: 'wait_time',
    note: 'Mean wait reported to Oldham Children & Young People Scrutiny / Oldham ICP (ranked 2nd best in Pennine Care).',
  },
  {
    id: 'treatment_within_18w',
    label: 'Receiving treatment within 18 weeks',
    figure: '62.7%',
    period: 'September 2025',
    category: 'timeliness',
    note: 'Ranked 2nd across Pennine Care NHS Foundation Trust footprint in September 2025 reporting.',
  },
  {
    id: 'awaiting_initial_assessment',
    label: 'Awaiting initial assessment',
    figure: '618',
    period: '17 September 2025',
    category: 'backlog',
    distinctCohortFlag: true,
    note: 'Point-in-time initial assessment queue; do not subtract directly from Q4 total list (744) without cohort confirmation.',
  },
  {
    id: 'waiting_over_12w_initial',
    label: 'Waiting >12 weeks for initial assessment',
    figure: '447 (72%)',
    period: '17 September 2025',
    category: 'wait_time',
    note: '72% of the 618 young people awaiting initial assessment had waited longer than 12 weeks.',
  },
  {
    id: 'autism_wait_months',
    label: 'Autism assessment waiting time',
    figure: '17 months',
    period: 'September 2025',
    category: 'neuro',
    note: 'Neurodevelopmental pathway wait reported in September 2025 scrutiny update.',
  },
  {
    id: 'adhd_wait_weeks',
    label: 'ADHD assessment waiting time',
    figure: '16 weeks',
    period: 'September 2025',
    category: 'neuro',
    note: 'ADHD pathway wait reported in September 2025 scrutiny update.',
  },
  {
    id: 'pennine_care_rank',
    label: 'Ranking within Pennine Care (avg wait)',
    figure: '2nd',
    period: 'September 2025',
    category: 'benchmark',
    note: '2nd across Pennine Care boroughs for both average waiting time (12.2 wks) and 18-week treatment timeliness (62.7%).',
  },
];

export const CAMHS_HISTORICAL_REFERRALS: readonly CamhsReferralYearRow[] = [
  {
    financialYear: '2019/20',
    shortYear: '19/20',
    totalReferrals: 1055,
    acceptedPct: null,
    autismReferrals: 129,
  },
  {
    financialYear: '2020/21',
    shortYear: '20/21',
    totalReferrals: 933,
    acceptedPct: null,
    autismReferrals: 43,
  },
  {
    financialYear: '2021/22',
    shortYear: '21/22',
    totalReferrals: 2427,
    acceptedPct: 62,
    autismReferrals: 166,
  },
  {
    financialYear: '2022/23',
    shortYear: '22/23',
    totalReferrals: 2583,
    acceptedPct: 60,
    autismReferrals: 239,
  },
  {
    financialYear: '2023/24',
    shortYear: '23/24',
    totalReferrals: 2849,
    acceptedPct: 65,
    autismReferrals: 493,
  },
  {
    financialYear: '2024/25',
    shortYear: '24/25',
    totalReferrals: 3162,
    acceptedPct: 83,
    autismReferrals: 710,
  },
];

export const CAMHS_REFERRAL_TREND_NOTE =
  'Total Oldham CAMHS referrals grew by ~200% between 2019/20 (1,055) and 2024/25 (3,162), while autism referrals rose 5.5× (129 → 710) and acceptance climbed from 60–65% to 83%.';

export const CAMHS_REDUCTION_TARGETS: readonly CamhsReductionTargetRow[] = [
  {
    id: 'baseline',
    period: 'Baseline Q4 2025/26',
    shortLabel: 'Q4 25/26',
    waitingList: 744,
    targetReductionLabel: '—',
    isBaseline: true,
  },
  {
    id: 'year-1',
    period: 'Year 1',
    shortLabel: 'Yr 1',
    waitingList: 669,
    targetReductionLabel: '10% target',
    isBaseline: false,
  },
  {
    id: 'year-2',
    period: 'Year 2',
    shortLabel: 'Yr 2',
    waitingList: 595,
    targetReductionLabel: '20% target',
    isBaseline: false,
  },
  {
    id: 'year-3',
    period: 'Year 3',
    shortLabel: 'Yr 3',
    waitingList: 520,
    targetReductionLabel: '30% target',
    isBaseline: false,
  },
];

export const CAMHS_TARGET_CAVEAT =
  'These are planned targets in the Oldham SEND Reform Plan 2026 (not achieved reductions).';

export const CAMHS_HEALTHWATCH_FINDINGS =
  'Healthwatch in Greater Manchester (Pathways to CAMHS, November 2024; incl. Healthwatch Oldham) also highlighted >1 year waits between assessment and treatment, complex referral thresholds, and ~80% of surveyed families considering or funding private care.';

export const CAMHS_SOURCE_DOCUMENTS: readonly CamhsSourceDocument[] = [
  {
    id: 'send-reform-plan-2026',
    title: 'Oldham SEND Reform Plan 2026',
    dateLabel: 'October 2026 scrutiny pack',
    sourceLabel: 'Oldham Committees (PDF — Page 8)',
    sectionRef: 'Page 8',
    url: 'https://committees.oldham.gov.uk/',
    notes: 'Sets the 744 Q4 2025/26 waiting list baseline and Year 1–3 planned reduction targets (669 / 595 / 520).',
  },
  {
    id: 'send-scrutiny-sep-2025',
    title: 'Oldham SEND Scrutiny Report',
    dateLabel: '30 September 2025',
    sourceLabel: 'Oldham Committees (PDF — Section 4)',
    sectionRef: 'Section 4',
    url: 'https://committees.oldham.gov.uk/',
    notes: 'Reports 618 awaiting initial assessment (447 / 72% >12 weeks), 17-month autism and 16-week ADHD assessment waits.',
  },
  {
    id: 'icp-mh-update-oct-2025',
    title: 'Oldham Integrated Care Partnership Mental Health Update',
    dateLabel: '7 October 2025 scrutiny meeting',
    sourceLabel: 'Oldham Committees (PDF — Pages 6–7)',
    sectionRef: 'Pages 6–7',
    url: 'https://committees.oldham.gov.uk/',
    notes: 'Reports 12.2-week average wait, 62.7% treated within 18 weeks (2nd in Pennine Care) and 2019/20–2024/25 referrals.',
  },
  {
    id: 'healthwatch-camhs-2024',
    title: 'Healthwatch in Greater Manchester — Pathways to CAMHS Report',
    dateLabel: 'November 2024',
    sourceLabel: 'Healthwatch Oldham / GM',
    sectionRef: 'Lived experience pathways',
    url: 'https://www.healthwatcholdham.co.uk/',
    notes: 'Documents post-assessment intervention waits (>1 yr), navigation barriers and calls for clearer wait-list communication.',
  },
  {
    id: 'pennine-care-oldham-camhs',
    title: 'Pennine Care NHS FT — Oldham CAMHS Service Directory',
    dateLabel: 'Verified 27 Nov 2026',
    sourceLabel: 'Pennine Care NHS FT (ODS RT2HC)',
    sectionRef: 'Reflections Building hub',
    url: 'https://www.penninecare.nhs.uk/oldhamcamhs',
    notes: 'Confirms specialist CAMHS hub at Reflections Building, Royal Oldham Hospital (OL1 2JH), up to age 18 (self-referral 13+).',
  },
];

export const CAMHS_UNMAPPED_PATHWAYS = [
  'Oldham Mental Health Support Team (MHST — Thrive in Education, ages 5–18, school-delivered)',
  'Oldham CYP Crisis Service / NHS 111 Option 2 (24/7 phone & text crisis outreach, up to 18)',
  'Soluna by Kooth (free anonymous online CYP mental health platform, no referral required)',
  'Oldham Parent-Infant Mental Health Service (PIMHS — pregnancy to age 2, home/family hub outreach)',
] as const;

function buildCamhsServiceSites(): readonly CamhsServiceSite[] {
  const venueById = new Map<string, HealthVenueRecord>(
    HEALTH_VENUES.map((v) => [v.venueId, v])
  );
  const serviceById = new Map<string, HealthServiceRecord>(
    HEALTH_SERVICES.map((s) => [s.serviceId, s])
  );

  const specs: Array<{
    serviceId: string;
    shortLabel: string;
    roleLabel: string;
    headlineNote: string;
  }> = [
    {
      serviceId: 'mh-oldham-camhs',
      shortLabel: 'Oldham CAMHS · 12.2w avg',
      roleLabel: 'Specialist NHS CAMHS (up to age 18)',
      headlineNote:
        'Main Pennine Care specialist CAMHS hub: 744 total waiting list (Q4 2025/26), 12.2 wks avg wait & 62.7% treated ≤18 wks (Sep 2025).',
    },
    {
      serviceId: 'mh-togs-youth-in-mind',
      shortLabel: 'TOGS Mind (8–18)',
      roleLabel: 'VCSE early support & MHST partner (ages 8–18)',
      headlineNote:
        'Voluntary mental health hub at 19–25 Union Street delivering Youth in Mind / Take 5 and Thrive in Education MHST support.',
    },
    {
      serviceId: 'mh-oldham-talking-therapies',
      shortLabel: 'Talking Therapies (16+)',
      roleLabel: '16+ / young adult transition pathway',
      headlineNote:
        'Pennine Care NHS Talking Therapies at 111 Union Street (ages 16+, covering 16–25 transition beyond under-18 CAMHS cap).',
    },
  ];

  const sites: CamhsServiceSite[] = [];
  for (const spec of specs) {
    const svc = serviceById.get(spec.serviceId);
    if (!svc || !svc.venueId) continue;
    const venue = venueById.get(svc.venueId);
    if (!venue) continue;
    sites.push({
      venueId: venue.venueId,
      serviceId: svc.serviceId,
      name: svc.serviceName,
      shortLabel: spec.shortLabel,
      provider: svc.provider,
      roleLabel: spec.roleLabel,
      ageEligibility: svc.ageEligibility,
      address: venue.address,
      postcode: venue.postcode,
      wardCode: venue.wardCode,
      wardName: venue.wardName,
      district: venue.district,
      position: { lat: venue.lat, lng: venue.lng },
      headlineNote: spec.headlineNote,
      telephone: svc.telephone,
      sourceUrl: svc.sourceUrl,
    });
  }
  return sites;
}

export const CAMHS_SERVICE_SITES: readonly CamhsServiceSite[] = buildCamhsServiceSites();

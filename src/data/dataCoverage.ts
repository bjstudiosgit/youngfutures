import type { DistrictName } from '../lib/populationMetrics';
import { HEALTH_SERVICES_CHECKED_DATE, HEALTH_SUMMARY } from './healthServicesData';
import { ACTIVITIES_CHECKED_DATE, ACTIVITIES_SUMMARY } from './activitiesAccessData';

export type GeographyCoverageState = 'available' | 'unavailable' | 'data_needed';

export interface MeasureGeographyCoverage {
  borough: GeographyCoverageState;
  district: GeographyCoverageState;
  ward: GeographyCoverageState;
}

export interface CoverageSummaryRow {
  id: string;
  group: string;
  label: string;
  hasMapOverlay: boolean;
  coverageLabel: string;
  coverage: MeasureGeographyCoverage;
}

export interface CoverageMeasureItem {
  id: string;
  label: string;
  /**
   * Confirmed integer count when verified data exists; strictly null when missing.
   * Zero (0) is reserved exclusively for confirmed zero counts.
   */
  value: number | null;
  status: 'available' | 'data_needed';
  /** Short coverage indicator such as "Borough only" or "Data needed" */
  availabilityLabel: string;
  date?: string;
  definition: string;
  source?: string;
  coverage: MeasureGeographyCoverage;
}

/**
 * Optional verified sub-borough dataset that enables an interactive map overlay
 * directly from the same coverage card once district or ward data is added.
 */
export interface VerifiedCoverageOverlay {
  geography: 'district' | 'ward';
  measureId: string;
  label: string;
  /** Map from ward_code (when ward) or DistrictName (when district) to confirmed numeric value */
  valuesByAreaId: Partial<Record<string | DistrictName, number>>;
}

export interface CoverageCardDefinition {
  id: string;
  title: string;
  coverage: MeasureGeographyCoverage;
  measures: CoverageMeasureItem[];
  /** Present only when verified district or ward figures are available to plot */
  verifiedOverlay?: VerifiedCoverageOverlay;
}

/**
 * Reusable high-level coverage overview across all Young Futures measures
 * at borough, district, and ward level (including measures with no map overlay).
 */
export const ALL_MEASURE_COVERAGE_ROWS: readonly CoverageSummaryRow[] = [
  {
    id: 'population-2025-ons-borough',
    group: 'Population (2025 ONS)',
    label: 'Official borough population (all-age, exact ages 8–25, by sex)',
    hasMapOverlay: false,
    coverageLabel: 'Borough only (30 June 2025 ONS)',
    coverage: { borough: 'available', district: 'unavailable', ward: 'unavailable' },
  },
  {
    id: 'population-2025-model',
    group: 'Population (2025 model)',
    label: 'Modelled residents aged 10–25 (4 broad bands, all sexes)',
    hasMapOverlay: true,
    coverageLabel: 'Borough sum, district & ward (modelled)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'population-2024',
    group: 'Population (2024 ONS)',
    label: 'Official residents aged 8–25 (all-age, by sex & exact band)',
    hasMapOverlay: true,
    coverageLabel: 'Borough, district & ward (30 June 2024 ONS)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'population-projections-snpp2022',
    group: 'Population projections',
    label: 'ONS 2022-based Subnational Population Projections (2024–2040, youth age cohorts vs NW & England)',
    hasMapOverlay: true,
    coverageLabel: 'Borough official (NM_2006_1); 20 wards & 5 districts (SNPP age-scaled)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'ward-send-eligibility',
    group: 'Population / SEND',
    label: 'Ward-level SEND eligibility (ages 18–25 / 19–25)',
    hasMapOverlay: false,
    coverageLabel: 'Data needed',
    coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'ethnicity-census-2021',
    group: 'Ethnicity Profile',
    label: 'Ethnic group by age band & sex (ONS RM032)',
    hasMapOverlay: true,
    coverageLabel: 'Borough official; 20 wards & 5 districts (LSOA best-fit)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'disability-send-prevalence',
    group: 'Disability & SEND prevalence',
    label: 'Resident disability (ONS Census 2021 TS038 & RM073) + School SEND & 0–25 EHC Plans (DfE Jan 2026)',
    hasMapOverlay: true,
    coverageLabel: 'Borough, 5 districts & 20 wards (LSOA best-fit & school location)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'gender-profile-ons2024',
    group: 'Gender profile',
    label: 'Resident Female / Male split & sex ratio by age band (ONS Mid-2024 MYE)',
    hasMapOverlay: true,
    coverageLabel: 'Borough, 5 districts & 20 wards (May 2024)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'lgbtq-estimates-census2021',
    group: 'LGBTQ+ estimates',
    label: 'Sexual orientation (TS077/RM177) & Gender identity (TS078/RM035, ages 16+, ONS Census 2021)',
    hasMapOverlay: true,
    coverageLabel: 'Borough official; 20 wards & 5 districts (MSOA-apportioned)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'free-school-meals-jan2026',
    group: 'Free school meals',
    label: 'FSM eligibility across 107 state, special & AP schools by phase (DfE SPC Jan 2026)',
    hasMapOverlay: true,
    coverageLabel: 'Borough, 5 districts & 20 wards (by school location)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'early-help-csc-dfe',
    group: 'Early Help & CSC',
    label: 'DfE Children in Need (2024/25), Looked After & Care Leavers (2025/26) + 9 Oldham Family & Early Help Hubs',
    hasMapOverlay: true,
    coverageLabel: 'Borough statutory DfE totals + 9 hubs mapped (ward caseloads BI-restricted)',
    coverage: { borough: 'available', district: 'unavailable', ward: 'data_needed' },
  },
  {
    id: 'young-carers-rm113-dfe2026',
    group: 'Young carers',
    label: 'Unpaid care aged 5–15 & 16–24 by weekly hours (ONS Census 2021 RM113, 142 LSOAs) + DfE Jan 2026 School Census & CIN factor',
    hasMapOverlay: true,
    coverageLabel: 'Borough, 5 districts & 20 wards (LSOA exact aggregation) + DfE LA trend',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'children-low-income-fye2025',
    group: 'Children in low-income families',
    label: 'Relative low income, ages 0–15, BHC & AHC (DWP FYE 2025)',
    hasMapOverlay: true,
    coverageLabel: 'Borough, 5 districts (summed) & 20 wards (May 2024)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'observed-age-by-ethnicity',
    group: 'Demographics',
    label: 'Observed current (post-2021) age-by-ethnicity population',
    hasMapOverlay: false,
    coverageLabel: 'Data needed',
    coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'deprivation-imd-2025',
    group: 'Deprivation (2025)',
    label: 'Overall deprivation (IMD)',
    hasMapOverlay: true,
    coverageLabel: 'Ward only',
    coverage: { borough: 'unavailable', district: 'unavailable', ward: 'available' },
  },
  {
    id: 'deprivation-idaci-2025',
    group: 'Deprivation (2025)',
    label: 'Child income deprivation (IDACI)',
    hasMapOverlay: true,
    coverageLabel: 'Ward only',
    coverage: { borough: 'unavailable', district: 'unavailable', ward: 'available' },
  },
  {
    id: 'ward-neet-16-17',
    group: 'NEET (16–17)',
    label: 'Ward-level 16–17 NEET rate (June 2026 JSNA & June 2024 Council baseline; Positive Steps)',
    hasMapOverlay: true,
    coverageLabel: 'Borough & all 20 wards (rate %; counts/denominators BI gap)',
    coverage: { borough: 'available', district: 'unavailable', ward: 'available' },
  },
  {
    id: 'participation-education-training',
    group: 'Participation in education and training',
    label: 'College learner & Jan 2026 school roll headcounts mapped (Partial evidence; DfE LA 16–17 participation release identified)',
    hasMapOverlay: true,
    coverageLabel: 'Provider sites mapped (resident counts/activity by area BI gap)',
    coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'school-attendance-persistent-absence',
    group: 'School attendance & Persistent absence',
    label: 'Overall attendance, persistent absence (≥10%) & severe absence (≥50%) across all 106 state-funded schools (2025/26 & 2024/25 Aut–Spr)',
    hasMapOverlay: true,
    coverageLabel: 'Borough, 5 districts & 20 wards (106/106 schools by school location)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'ward-attainment-jsna',
    group: 'Ward attainment',
    label: 'KS4 9–5 English & maths (2025), Attainment 8 (2025), GLD (2025) & No qualifications 16+ (2021)',
    hasMapOverlay: true,
    coverageLabel: 'Borough mean, 5 districts & all 20 wards (Oldham JSNA pp. 6–7)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'apprenticeship-take-up',
    group: 'Apprenticeship take-up',
    label: 'DfE ILR & ONS starts/participation by home postcode (16–17: 3.3%; 16+: 1,042/100k; 16–24: 540; covers 16–18, 19–24 & 25+)',
    hasMapOverlay: true,
    coverageLabel: 'Oldham borough (E08000004) + 4 hubs (ward split not established)',
    coverage: { borough: 'available', district: 'unavailable', ward: 'data_needed' },
  },
  {
    id: 'youth-unemployment-18-24',
    group: 'Youth unemployment',
    label: 'Unemployment rate aged 18–24 (Nomis May 2026)',
    hasMapOverlay: true,
    coverageLabel: 'Borough mean, 5 districts & all 20 wards (Nomis / Oldham JSNA)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'destination-measures-ffp',
    group: 'Destination measures',
    label: 'Historical Positive Steps NEET service destinations & cohort district shares (Partial evidence; FFP p.55 & p.57)',
    hasMapOverlay: true,
    coverageLabel: 'Borough outcomes + 3 district shares (S/C/E); leaver cohorts BI gap',
    coverage: { borough: 'available', district: 'available', ward: 'data_needed' },
  },
  {
    id: 'education-places-locations',
    group: 'Education places',
    label: 'Schools, colleges, SEND, AP, adult learning & careers (135 sites; Jan 2026 Pupil Profile + DfE Absence, Exclusions & SEN joined by URN)',
    hasMapOverlay: true,
    coverageLabel: '135 locations across 20 wards (school URN)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'dfe-borough-absence-ap-ehcp',
    group: 'Education & SEND (DfE)',
    label: 'Persistent/severe absence by characteristics (2025/26), school-arranged & LA-funded AP (2025/26), and EHC plans by age & setting (Jan 2026)',
    hasMapOverlay: false,
    coverageLabel: 'Borough only (E08000004); home-ward × age BI gap',
    coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'camhs-waiting-times',
    group: 'Health and Wellbeing · CAMHS waiting times',
    label: 'Oldham CAMHS waiting times (12.2w avg, 62.7% ≤18w, 744 waiting list Q4 25/26; Autism 17m / ADHD 16w) & 2019/20–2024/25 referrals (+200%)',
    hasMapOverlay: true,
    coverageLabel: 'Borough evidence (Pennine Care / Oldham ICP); ward & 2026/27 splits pending',
    coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'obesity-reception-year6',
    group: 'Health and Wellbeing · Obesity (Reception & yr 6)',
    label: 'NCMP Reception & Year 6 child weight (Partial evidence; R031 FFP pp.50–54 · Oldham vs England)',
    hasMapOverlay: true,
    coverageLabel: 'Borough NCMP (24/25) + JSNA ward outliers (full ward workbook pending)',
    coverage: { borough: 'available', district: 'unavailable', ward: 'data_needed' },
  },
  {
    id: 'public-health-services-mapped',
    group: 'Community and Neighbourhood Assets · Health services',
    label: `Verified public health services (${HEALTH_SUMMARY.verifiedPatientFacingServices} patient-facing clinic services across ${HEALTH_SUMMARY.verifiedMappedVenues} venues; ${HEALTH_SUMMARY.verifiedNonMappedServices} outreach/school-delivered/online services kept unmapped)`,
    hasMapOverlay: true,
    coverageLabel: `${HEALTH_SUMMARY.verifiedMappedVenues} venues across ${HEALTH_SUMMARY.wardsWithMappedVenues} wards (checked ${HEALTH_SERVICES_CHECKED_DATE})`,
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'public-health-services-audit',
    group: 'Community and Neighbourhood Assets · Health services',
    label: `Unresolved / excluded directory entries (${HEALTH_SUMMARY.unresolvedOrExcludedAuditRecords} inactive, merged, duplicate, private/non-GP or BI-gap records kept out of mapped totals)`,
    hasMapOverlay: false,
    coverageLabel: 'Audit CSV only (excluded from map)',
    coverage: { borough: 'available', district: 'unavailable', ward: 'unavailable' },
  },
  {
    id: 'public-health-operational-bi',
    group: 'Community and Neighbourhood Assets · Health services',
    label: 'GP registration availability, exact practice catchments, opening hours, waiting times & home-ward referrals',
    hasMapOverlay: false,
    coverageLabel: 'Data needed (NHS GM ICB / provider BI)',
    coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'activities-and-access-pack',
    group: 'Existing Youth Offer · Activities and access',
    label: `Verified public youth & family activities (${ACTIVITIES_SUMMARY.distinctVenues} venues, ${ACTIVITIES_SUMMARY.confirmedTimedActivities} timed + ${ACTIVITIES_SUMMARY.unconfirmedOrWithheldActivities} unconfirmed/withheld activities, ${ACTIVITIES_SUMMARY.activeSessionOccurrences} active + ${ACTIVITIES_SUMMARY.expiredHistoricalOccurrences} historical sessions)`,
    hasMapOverlay: true,
    coverageLabel: `${ACTIVITIES_SUMMARY.distinctVenues} venues + 250 m Access Gap Map (checked ${ACTIVITIES_CHECKED_DATE})`,
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'activities-provider-bi-gaps',
    group: 'Existing Youth Offer · Activities and access',
    label: 'Session capacity, attendance, waiting lists, holiday timetables, Oldham Active youth slots & physical accessibility',
    hasMapOverlay: false,
    coverageLabel: 'Data needed (provider / BI confirmation)',
    coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'haf-provision-2026',
    group: 'Existing Youth Offer · HAF (Holiday Activities & Food)',
    label: 'Oldham HAF 2026 venue register (30 mapped venues including 6 confirmed Winter 2026 sites, against 2025/26 Annual Report baseline of 70 venues, 45 providers & 33,955 sessions)',
    hasMapOverlay: true,
    coverageLabel: '30 mapped venues · 6 confirmed Winter 2026 (baseline: 70 venues)',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'parks-open-space-oss2022',
    group: 'Community and Neighbourhood Assets · Parks & Open Spaces',
    label: 'Oldham Open Space Study 2022 (1,159 sites / 1,578.09 Ha across 20 wards, 387 quality/value audits) + 59 mapped parks, country parks & skateparks + 116 public playgrounds',
    hasMapOverlay: true,
    coverageLabel: 'Borough, 5 districts, 20 wards & verified site pins',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'libraries-oldham-hla',
    group: 'Community and Neighbourhood Assets · Oldham Libraries (R062)',
    label: 'Central Library + 11 district/community branches verified from Oldham HLA (postcodes, current opening hours, accessibility, Royton temp relocation & live youth activities)',
    hasMapOverlay: true,
    coverageLabel: '12 verified branch pins + 800 m catchment rings',
    coverage: { borough: 'available', district: 'available', ward: 'available' },
  },
  {
    id: 'faith-buildings-2010',
    group: 'Community and Neighbourhood Assets · Faith buildings',
    label: '148 historical faith building leads (112 Christian, 34 Muslim, 2 Hindu) across 6 historical 2010 District Partnership areas (Oldham Infrastructure Study Sep 2010, pp. 72–75)',
    hasMapOverlay: true,
    coverageLabel: '148 historical leads across 6 2010 districts (current use & addresses unverified)',
    coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'asylum-public-venues',
    group: 'Asylum and Refugee Provision',
    label: 'Verified public support venues (3 pins)',
    hasMapOverlay: true,
    coverageLabel: 'Public venue pins',
    coverage: { borough: 'available', district: 'unavailable', ward: 'unavailable' },
  },
  {
    id: 'asylum-support-all-ages',
    group: 'Asylum and Refugee Provision',
    label: 'Home Office asylum support — 775 people by accommodation & support type (Asy_D11, 30 Sep 2026) & Res_D01 (0 resettlement)',
    hasMapOverlay: false,
    coverageLabel: 'Borough only',
    coverage: { borough: 'available', district: 'unavailable', ward: 'unavailable' },
  },
  {
    id: 'uasc-in-care',
    group: 'Asylum and Refugee Provision',
    label: 'Unaccompanied asylum-seeking children (UASC) in care — 25 at 31 Mar 2026 (4% of CLA; 5-yr DfE trend 12→25)',
    hasMapOverlay: false,
    coverageLabel: 'Borough only (DfE CLA 2025/26)',
    coverage: { borough: 'available', district: 'unavailable', ward: 'unavailable' },
  },
  {
    id: 'asylum-children-in-families',
    group: 'Asylum and Refugee Provision',
    label: 'Children in families receiving asylum support',
    hasMapOverlay: false,
    coverageLabel: 'Data needed',
    coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'former-uasc-leaving-care',
    group: 'Asylum and Refugee Provision',
    label: 'Former unaccompanied children receiving leaving-care support',
    hasMapOverlay: false,
    coverageLabel: 'Data needed',
    coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
  },
  {
    id: 'individual-income-deprivation-age-sex',
    group: 'Deprivation (2025)',
    label: 'Individual income deprivation by age and sex',
    hasMapOverlay: false,
    coverageLabel: 'Data needed',
    coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
  },
] as const;

/**
 * Reusable registry of Data Coverage cards for non-layer data gaps.
 * Adding verified district or ward data via `verifiedOverlay` on any card
 * automatically activates an overlay switch on that card at that geography.
 */
export const DATA_COVERAGE_CARDS: readonly CoverageCardDefinition[] = [
  {
    id: 'population-demographics-gaps',
    title: 'SEND & age-by-ethnicity gaps',
    coverage: {
      borough: 'data_needed',
      district: 'data_needed',
      ward: 'data_needed',
    },
    measures: [
      {
        id: 'ward-send-eligibility',
        label: 'Ward-level SEND eligibility (ages 18–25 / 19–25)',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Data needed',
        definition:
          'All 18–25 and 19–25 resident counts describe total residents by age only. Separate SEND / EHCP data is required to assess SEND-specific Young Futures eligibility.',
        coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
      },
      {
        id: 'observed-age-by-ethnicity',
        label: 'Observed current age-by-ethnicity population',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Data needed',
        definition:
          'Observed current resident counts by age and ethnicity are not available at ward level. Illustrative workbook figures derived from school pupil shares are excluded.',
        coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
      },
    ],
  },
  {
    id: 'education-home-ward-bi-gaps',
    title: 'Education, SEND & NEET — BI request (home-ward × age)',
    coverage: {
      borough: 'available',
      district: 'data_needed',
      ward: 'data_needed',
    },
    measures: [
      {
        id: 'neet-ward-counts',
        label: 'Ward 16–17 NEET headcounts, denominators & Not Known split',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Rates published; counts needed',
        definition:
          'JSNA (June 2026) and Council (June 2024) publish ward NEET % rates only. Headcounts, cohort denominators, age 16 vs 17 split, and Not Known counts by ward require an Oldham BI / Positive Steps extract.',
        coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
      },
      {
        id: 'participation-resident-area-activity',
        label: 'Participation in education & training by age, activity & resident area (Partial evidence)',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Partial evidence (provider rolls only)',
        definition:
          'Selected college learner figures (Oldham Sixth Form 2,376; The Oldham College 3,114 aged 16–18 & 892 apprentices) and Jan 2026 school rolls (45,460 across 116 schools) are mapped by site, and DfE LA 16–17 participation release is identified. Resident participation counts, denominators by age, activity breakdown, and unknown activity separately by ward require Oldham BI / DfE LA extract.',
        coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
      },
      {
        id: 'absence-exclusions-ap-home-ward',
        label: 'Absence, exclusions & alternative provision by pupil home ward × age',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'School/LA published; home ward needed',
        definition:
          'DfE publishes absence and exclusions by school URN (school location) and AP at Local Authority level only. Pupil home-ward × age-band breakdowns require Oldham BI.',
        coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
      },
      {
        id: 'apprenticeship-take-up-extract',
        label: 'Apprenticeship take-up (E08000004): public datasets cover 16–18, 19–24 & 25+ (partial extraction)',
        value: 1042,
        status: 'available',
        availabilityLabel: 'Public DfE/ONS (partial extraction)',
        date: '2019/20–2024/25 (prov. 2025/26)',
        definition:
          'Over-18 data uncertainty removed: DfE publishes Oldham (E08000004) starts, participation and achievements by learner home postcode across ages 16–18, 19–24 and 25+, plus Intermediate/Advanced/Higher levels and sex. Confirmed indicators: 3.3% (16–17, Mar 2026), 540 starts (16–24, 2023/24), and 1,042 per 100,000 (16+, 2024/25). Outstanding: extract full CSV age headcounts, isolate age 25, test ward availability and resident-by-provider split. Final 2025/26 DfE release due 10 December 2026.',
        source: 'DfE ILR (Explore Education Statistics) · ONS Explore Local Statistics · Oldham Council',
        coverage: { borough: 'available', district: 'unavailable', ward: 'data_needed' },
      },
      {
        id: 'destination-measures-leaver-cohorts',
        label: 'Destination measures: intended & sustained destinations, EET progression & unknown outcomes (Partial evidence)',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Partial evidence (FFP p.57; WIP)',
        definition:
          'Historical Positive Steps NEET service destination categories include seeking employment/training (42.09%) and not yet ready for work (36.99%), plus Dec 2025 cohort shares for South (28.4%), Central (23.74%) and East (21.22%) from FFP evidence (pp. 55 & 57). Intended and sustained destinations, EET progression and unknown outcomes for defined leaver cohorts are a work in progress (Amanda Youlden, Post-16 Lead, Education & Skills).',
        source: 'FFP evidence (p.57 & p.55) · Needs Assessment Report PDF',
        coverage: { borough: 'available', district: 'available', ward: 'data_needed' },
      },
      {
        id: 'ehcp-resident-home-ward',
        label: 'Active EHC plans (ages 8–25 / 16–25) by resident home ward',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Borough by age published; home ward needed',
        definition:
          'DfE Jan 2026 publishes 3,959 Oldham EHC plans by single year of age (including 1,501 ages 10–15, 693 ages 16–18, 366 ages 19–25) and setting at LA level, plus school-level SEN by URN. Resident home-ward counts require Oldham BI.',
        coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
      },
    ],
  },
  {
    id: 'public-health-services-coverage',
    title: 'Health services — verified totals, audit & BI gaps',
    coverage: {
      borough: 'available',
      district: 'available',
      ward: 'available',
    },
    measures: [
      {
        id: 'camhs-waiting-times-pack',
        label: 'CAMHS waiting times & referrals: 744 waiting list (Q4 25/26), 12.2 wks avg (Sep 25), 62.7% ≤18w, 3,162 referrals in 24/25 (+200%)',
        value: 744,
        status: 'available',
        availabilityLabel: 'Partial evidence – substantial data',
        date: 'Sep 2025 – Q4 2025/26',
        definition:
          'Confirmed Oldham borough figures (up to age 18): 744 waiting list (Q4 25/26; targets 669/595/520 not achieved), 12.2 wks avg wait & 62.7% within 18 wks (2nd in Pennine Care, Sep 2025), 618 awaiting initial assessment (447/72% >12w, 17 Sep 2025 — distinct population basis from 744), Autism 17 months, ADHD 16 weeks, and 2019/20–2024/25 referrals (1,055 → 3,162; autism 129 → 710). Still needed: updated 2026/27 figures, ward/district, age, ethnicity, SEND & referral pathway breakdowns.',
        source: 'Oldham SEND Reform Plan 2026 · SEND Scrutiny Report (Sep 2025) · Oldham ICP MH Update (Oct 2025) · Healthwatch CAMHS (Nov 2024)',
        coverage: { borough: 'available', district: 'data_needed', ward: 'data_needed' },
      },
      {
        id: 'obesity-reception-year6-ncmp',
        label: 'Obesity Reception and yr 6 (R031): Reception 10.2% obese / 20.8% excess; Year 6 26.1% obese / 42.4% excess',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Partial evidence (FFP pp.50–54)',
        date: '2023/24–2024/25 NCMP',
        definition:
          'Ward Reception and Year 6 combined overweight/obesity rates are available in Ward child weight (FFP pp.50–54), with Oldham (R 10.2% / Y6 26.1% obesity in 2024/25) and England (R 10.5% / Y6 22.2%) benchmarks. Still needed: obesity-only rates and measured pupil bases if needed as separate indicators, plus upload of the local Ward child weight workbook. Contact: Public Health / NHS and commissioned services.',
        source: 'Ward child weight (FFP pp.50–54) · OHID / ONS NCMP · Oldham JSNA',
        coverage: { borough: 'available', district: 'unavailable', ward: 'data_needed' },
      },
      {
        id: 'health-verified-mapped-venues',
        label: 'Verified patient-facing health venues mapped (incl. 10 shared sites & 3 reused IDs)',
        value: HEALTH_SUMMARY.verifiedMappedVenues,
        status: 'available',
        availabilityLabel: 'Mapped venues',
        date: HEALTH_SERVICES_CHECKED_DATE,
        definition:
          'Distinct physical NHS / commissioned buildings with at least one verified patient-facing service (GP surgeries & branches, community health centres/CDC, CAMHS, Talking Therapies, Sexual Health Oldham, ROAR, TOGS Mind, Positive Steps). Ward denotes physical location only.',
        source: 'NHS England ODS, Pennine Care, NCA, HCRG Care Group, Oldham Council',
        coverage: { borough: 'available', district: 'available', ward: 'available' },
      },
      {
        id: 'health-verified-clinic-services',
        label: 'Verified patient-facing clinic services linked to mapped venues',
        value: HEALTH_SUMMARY.verifiedPatientFacingServices,
        status: 'available',
        availabilityLabel: 'Linked services',
        date: HEALTH_SERVICES_CHECKED_DATE,
        definition:
          'Individual active services operating at the 31 mapped venues (35 NHS GP practices & branches, 9 community health centre/CDC clinics, 3 CYP mental health clinics, 3 sexual health/substance/early help clinics).',
        source: 'NHS England ODS (00Y), Pennine Care, NCA, HCRG Care Group',
        coverage: { borough: 'available', district: 'available', ward: 'available' },
      },
      {
        id: 'health-verified-non-mapped-services',
        label: 'Verified outreach, school-delivered & digital services (kept unmapped)',
        value: HEALTH_SUMMARY.verifiedNonMappedServices,
        status: 'available',
        availabilityLabel: 'Unmapped list only',
        date: HEALTH_SERVICES_CHECKED_DATE,
        definition:
          'School nursing teams (5), ChatHealth text, MHST Thrive in Education, Parent-Infant Mental Health, CYP Crisis 111/outreach, MYNO/Early Break youth outreach, Soluna/Kooth, and online STI testing. Not mapped as walk-in clinic pins.',
        source: 'NCA, Pennine Care, Early Break (MYNO), HCRG Care Group',
        coverage: { borough: 'available', district: 'unavailable', ward: 'unavailable' },
      },
      {
        id: 'health-unresolved-excluded-audit',
        label: 'Unresolved, inactive, duplicate or private directory records excluded from map',
        value: HEALTH_SUMMARY.unresolvedOrExcludedAuditRecords,
        status: 'available',
        availabilityLabel: 'Excluded (audit CSV)',
        date: HEALTH_SERVICES_CHECKED_DATE,
        definition:
          'Inactive/merged practices (Jarvis, Duru, Sun Valley, Failsworth Group), demolished Cannon St HC, 2 duplicate GP listings, 9 private aesthetics/medical clinics, 1 admin office, 1 out-of-scope MSK provider, 1 generic building row, 1 corrected postcode (OL2 8ST→OL2 8BF), and GP hours/registration BI gap.',
        source: 'Oldham GP Directory vs NHS England ODS audit',
        coverage: { borough: 'available', district: 'unavailable', ward: 'unavailable' },
      },
      {
        id: 'health-provider-bi-gaps',
        label: 'GP registration open/closed status, catchments, waiting times & home-ward demand',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'BI / provider input needed',
        definition:
          'Not published in NHS ODS or public directories: GP list acceptance, practice boundary polygons, verified surgery/extended-access hours, CAMHS/Talking Therapies/MYNO wait times and referral volumes by resident home ward, and entrance-level accessibility.',
        coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
      },
    ],
  },
  {
    id: 'activities-and-access-coverage',
    title: 'Activities and access — verified records & provider/BI gaps',
    coverage: {
      borough: 'available',
      district: 'available',
      ward: 'available',
    },
    measures: [
      {
        id: 'activities-distinct-venues',
        label: `Distinct verified activity venues (${ACTIVITIES_SUMMARY.reusedExistingVenueIds} reused existing IDs + ${ACTIVITIES_SUMMARY.newVerifiedVenues} newly geocoded)`,
        value: ACTIVITIES_SUMMARY.distinctVenues,
        status: 'available',
        availabilityLabel: 'Verified venues',
        date: ACTIVITIES_CHECKED_DATE,
        definition:
          'Distinct youth, library, leisure, family hub and community buildings linked to verified public activity records across Oldham.',
        source: 'Oldham Youth Services, HLA, What’s On Oldham, Best Start Family Hubs, Mahdlo',
        coverage: { borough: 'available', district: 'available', ward: 'available' },
      },
      {
        id: 'activities-confirmed-timed',
        label: `Distinct activities with confirmed schedules (+${ACTIVITIES_SUMMARY.unconfirmedOrWithheldActivities} unconfirmed/withheld kept separate)`,
        value: ACTIVITIES_SUMMARY.confirmedTimedActivities,
        status: 'available',
        availabilityLabel: 'Timed activities',
        date: ACTIVITIES_CHECKED_DATE,
        definition:
          'Published dated or weekly recurring activities with verified start and finish times. Building opening hours are never treated as activity times.',
        source: 'Oldham Youth Services, HLA Tribe API, What’s On Tribe API, Mahdlo',
        coverage: { borough: 'available', district: 'available', ward: 'available' },
      },
      {
        id: 'activities-active-occurrences',
        label: `Active dated session occurrences (27 Nov–13 Dec 2026; ${ACTIVITIES_SUMMARY.expiredHistoricalOccurrences} expired kept separate)`,
        value: ACTIVITIES_SUMMARY.activeSessionOccurrences,
        status: 'available',
        availabilityLabel: 'Routable sessions',
        date: ACTIVITIES_CHECKED_DATE,
        definition:
          'Individual dated occurrences connectable to TfGM round-trip public transport routing (outward arrive-before-start and return depart-after-finish).',
        source: 'Oldham public activity feeds + TfGM GTFS timetable',
        coverage: { borough: 'available', district: 'available', ward: 'available' },
      },
      {
        id: 'activities-bi-gaps',
        label: 'Capacity, attendance, waiting lists, school holidays, Oldham Active slots & physical accessibility',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Provider / BI input needed',
        definition:
          'Not published in public calendars: session places/uptake, waiting lists, Mahdlo Ability/Girls Zone exact times (HTTP 403), Oldham Active junior session timetables, Family Hub 11–19 timetables, holiday exceptions, and small voluntary/school clubs.',
        coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
      },
    ],
  },
  {
    id: 'individual-income-deprivation',
    title: 'Individual income deprivation',
    coverage: {
      borough: 'data_needed',
      district: 'data_needed',
      ward: 'data_needed',
    },
    measures: [
      {
        id: 'individual-income-deprivation-age-sex',
        label: 'Individual income deprivation by age and sex',
        value: null,
        status: 'data_needed',
        availabilityLabel: 'Data needed',
        definition:
          'Individual-level income deprivation disaggregated by age band and sex. Area-based IMD/IDACI statistics show ward-level relative deprivation rather than individual residents’ income.',
        coverage: { borough: 'data_needed', district: 'data_needed', ward: 'data_needed' },
      },
    ],
  },
] as const;

export function hasVerifiedSubBoroughOverlay(card: CoverageCardDefinition): boolean {
  if (!card.verifiedOverlay) return false;
  const entries = Object.values(card.verifiedOverlay.valuesByAreaId).filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v)
  );
  return entries.length > 0;
}

export function formatConfirmedCount(value: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '';
  }
  return Math.round(value).toLocaleString('en-GB');
}

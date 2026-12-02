import {
  EDUCATION_HEADCOUNT_ROWS,
  EDUCATION_HEADCOUNTS_BY_SITE_ID,
  EDUCATION_HEADCOUNTS_SUMMARY,
  formatHeadcountFigure,
  type EducationHeadcountRow,
} from '../data/educationHeadcountsData';
import { EDUCATION_PLACES, type EducationPlaceRecord } from '../data/educationPlacesData';
import type { DistrictName } from './populationMetrics';

export type ParticipationScopeFilter = 'post_16' | 'all_headcounts';

export type ParticipationProviderTier =
  | 'college_he'
  | 'school_post16'
  | 'careers_adult'
  | 'school_roll';

export interface ParticipationTierMeta {
  id: ParticipationProviderTier;
  label: string;
  shortLabel: string;
  color: string;
  ringColor: string;
}

export const PARTICIPATION_TIER_META: Record<ParticipationProviderTier, ParticipationTierMeta> = {
  college_he: {
    id: 'college_he',
    label: 'FE, Sixth Form College & HE',
    shortLabel: 'Colleges & HE',
    color: '#6d28d9',
    ringColor: '#ede9fe',
  },
  school_post16: {
    id: 'school_post16',
    label: 'School Sixth Forms & 16–19 / 19–25 SEND',
    shortLabel: 'Post-16 schools',
    color: '#4338ca',
    ringColor: '#e0e7ff',
  },
  careers_adult: {
    id: 'careers_adult',
    label: 'Careers, Employment & Adult Learning',
    shortLabel: 'Careers & Adult',
    color: '#0e7490',
    ringColor: '#cffafe',
  },
  school_roll: {
    id: 'school_roll',
    label: 'Schools (Jan 2026 rolls & capacity)',
    shortLabel: 'School rolls',
    color: '#0f766e',
    ringColor: '#ccfbf1',
  },
};

export interface ParticipationSiteEntry {
  site: EducationPlaceRecord;
  tier: ParticipationProviderTier;
  isPost16: boolean;
  headcounts: readonly EducationHeadcountRow[];
  primaryRow: EducationHeadcountRow | null;
  primaryValue: number | null;
  primaryLabel: string;
  capacityValue: number | null;
  secondaryBadges: string[];
}

export const PARTICIPATION_PARTIAL_EVIDENCE_META = {
  statusLabel: 'Partial evidence',
  summaryNote:
    'Selected college learner and school roll figures are in the pack. The DfE local authority 16–17 participation release is identified.',
  sourceNote: 'Education headcounts (Oldham-education-headcounts.csv) · DfE 16–17 participation',
  biGapNote:
    'Obtain resident participation counts and denominator by age, activity and area, with unknown activity separately.',
  dfeParticipationUrl:
    'https://explore-education-statistics.service.gov.uk/find-statistics/participation-in-education-and-training-and-employment',
} as const;

function classifyParticipationTier(site: EducationPlaceRecord): {
  tier: ParticipationProviderTier;
  isPost16: boolean;
} {
  if (site.category === 'College and university') {
    return { tier: 'college_he', isPost16: true };
  }
  if (site.category === 'Careers and employment' || site.category === 'Adult learning') {
    return { tier: 'careers_adult', isPost16: true };
  }
  if (site.sixthForm || (site.ageTo !== null && site.ageTo >= 18)) {
    return { tier: 'school_post16', isPost16: true };
  }
  return { tier: 'school_roll', isPost16: false };
}

function pickPrimaryRow(rows: readonly EducationHeadcountRow[]): {
  primaryRow: EducationHeadcountRow | null;
  primaryLabel: string;
} {
  const priority: Array<{ metric: EducationHeadcountRow['metric']; label: string }> = [
    { metric: 'students_aged_16_to_18', label: 'Aged 16–18 learners' },
    { metric: 'students_on_roll', label: 'Students on roll' },
    { metric: 'pupils_on_roll', label: 'Pupils on roll' },
    { metric: 'annual_student_enrolments', label: 'Annual enrolments' },
    { metric: 'published_capacity', label: 'Published capacity' },
  ];
  for (const p of priority) {
    const match = rows.find((r) => r.metric === p.metric);
    if (match) {
      return { primaryRow: match, primaryLabel: p.label };
    }
  }
  return { primaryRow: rows[0] ?? null, primaryLabel: 'Headcount' };
}

function buildSecondaryBadges(
  site: EducationPlaceRecord,
  rows: readonly EducationHeadcountRow[]
): string[] {
  const badges: string[] = [];
  const cap = rows.find((r) => r.metric === 'published_capacity');
  const appr = rows.find((r) => r.metric === 'apprentices');
  const he = rows.find((r) => r.metric === 'higher_education_students');
  const adult = rows.find((r) => r.metric === 'adult_learners');
  const enrol = rows.find((r) => r.metric === 'annual_student_enrolments');

  if (appr) badges.push(`${formatHeadcountFigure(appr)} apprentices`);
  if (he) badges.push(`${formatHeadcountFigure(he)} HE`);
  if (adult) badges.push(`${formatHeadcountFigure(adult)} adult`);
  if (enrol) badges.push(`${formatHeadcountFigure(enrol)} enrolments`);
  if (cap) badges.push(`Cap ${formatHeadcountFigure(cap)}`);
  if (site.ageFrom !== null && site.ageTo !== null) {
    badges.push(`Ages ${site.ageFrom}–${site.ageTo === 99 ? '19+' : site.ageTo}`);
  } else if (site.sixthForm) {
    badges.push('Sixth form');
  }
  return badges;
}

const ALL_SITE_ENTRIES: readonly ParticipationSiteEntry[] = (() => {
  const entries: ParticipationSiteEntry[] = [];
  for (const site of EDUCATION_PLACES) {
    const headcounts = EDUCATION_HEADCOUNTS_BY_SITE_ID[site.siteId] ?? [];
    const { tier, isPost16 } = classifyParticipationTier(site);
    // Include if it has any headcount row OR is a post-16 / careers / adult / college site
    if (headcounts.length === 0 && !isPost16) continue;
    const { primaryRow, primaryLabel } = pickPrimaryRow(headcounts);
    const capRow = headcounts.find((r) => r.metric === 'published_capacity') ?? null;

    entries.push({
      site,
      tier,
      isPost16,
      headcounts,
      primaryRow,
      primaryValue: primaryRow ? primaryRow.value : null,
      primaryLabel: primaryRow ? primaryLabel : site.type,
      capacityValue: capRow ? capRow.value : null,
      secondaryBadges: buildSecondaryBadges(site, headcounts),
    });
  }

  const tierWeight: Record<ParticipationProviderTier, number> = {
    college_he: 0,
    school_post16: 1,
    careers_adult: 2,
    school_roll: 3,
  };

  entries.sort((a, b) => {
    const tw = tierWeight[a.tier] - tierWeight[b.tier];
    if (tw !== 0) return tw;
    const va = a.primaryValue ?? -1;
    const vb = b.primaryValue ?? -1;
    if (vb !== va) return vb - va;
    return a.site.name.localeCompare(b.site.name);
  });

  return entries;
})();

export function getParticipationSites(
  scope: ParticipationScopeFilter
): readonly ParticipationSiteEntry[] {
  if (scope === 'post_16') {
    return ALL_SITE_ENTRIES.filter((e) => e.isPost16);
  }
  return ALL_SITE_ENTRIES;
}

function sumMetric(metric: EducationHeadcountRow['metric']): number {
  let total = 0;
  for (const r of EDUCATION_HEADCOUNT_ROWS) {
    if (r.metric === metric) total += r.value;
  }
  return total;
}

export const PARTICIPATION_BOROUGH_SUMMARY = {
  schoolRollsTotal: sumMetric('pupils_on_roll'),
  schoolRollSites: EDUCATION_HEADCOUNTS_SUMMARY.schoolRollCount,
  publishedCapacityTotal: sumMetric('published_capacity'),
  publishedCapacitySites: EDUCATION_HEADCOUNTS_SUMMARY.publishedCapacityCount,
  sixthFormCollegeRoll: sumMetric('students_on_roll'),
  oldhamCollege16to18: sumMetric('students_aged_16_to_18'),
  oldhamCollegeApprentices: sumMetric('apprentices'),
  oldhamCollegeHe: sumMetric('higher_education_students'),
  oldhamCollegeAdult: sumMetric('adult_learners'),
  oldhamCollegeEnrolments: sumMetric('annual_student_enrolments'),
  fe16to18Combined: sumMetric('students_on_roll') + sumMetric('students_aged_16_to_18'),
  post16SiteCount: ALL_SITE_ENTRIES.filter((e) => e.isPost16).length,
  allHeadcountSiteCount: ALL_SITE_ENTRIES.length,
  matchedHeadcountSiteCount: EDUCATION_HEADCOUNTS_SUMMARY.matchedSiteCount,
} as const;

export interface ParticipationAreaSummary {
  areaLabel: string;
  post16SiteCount: number;
  allSiteCount: number;
  schoolRollTotal: number;
  schoolRollSiteCount: number;
  college16to18Total: number;
  apprenticesTotal: number;
  publishedCapacityTotal: number;
  topSites: ParticipationSiteEntry[];
}

export function getParticipationAreaSummary(params: {
  wardCodes: ReadonlySet<string>;
  districtName?: DistrictName | null;
  areaLabel: string;
}): ParticipationAreaSummary {
  const matching = ALL_SITE_ENTRIES.filter(
    (e) =>
      params.wardCodes.has(e.site.wardCode) ||
      (params.districtName ? e.site.district === params.districtName : false)
  );

  let post16SiteCount = 0;
  let schoolRollTotal = 0;
  let schoolRollSiteCount = 0;
  let college16to18Total = 0;
  let apprenticesTotal = 0;
  let publishedCapacityTotal = 0;

  for (const entry of matching) {
    if (entry.isPost16) post16SiteCount += 1;
    for (const row of entry.headcounts) {
      if (row.metric === 'pupils_on_roll') {
        schoolRollTotal += row.value;
        schoolRollSiteCount += 1;
      } else if (
        row.metric === 'students_on_roll' ||
        row.metric === 'students_aged_16_to_18'
      ) {
        college16to18Total += row.value;
      } else if (row.metric === 'apprentices') {
        apprenticesTotal += row.value;
      } else if (row.metric === 'published_capacity') {
        publishedCapacityTotal += row.value;
      }
    }
  }

  return {
    areaLabel: params.areaLabel,
    post16SiteCount,
    allSiteCount: matching.length,
    schoolRollTotal,
    schoolRollSiteCount,
    college16to18Total,
    apprenticesTotal,
    publishedCapacityTotal,
    topSites: matching.slice(0, 5),
  };
}

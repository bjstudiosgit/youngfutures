import { EDUCATION_PLACES, type EducationPlaceRecord } from './educationPlacesData.ts';

export type EducationHeadcountMetric =
  | 'pupils_on_roll'
  | 'published_capacity'
  | 'students_on_roll'
  | 'annual_student_enrolments'
  | 'students_aged_16_to_18'
  | 'adult_learners'
  | 'apprentices'
  | 'higher_education_students';

export interface EducationHeadcountRow {
  siteId: string;
  urn: string | null;
  siteName: string;
  metric: EducationHeadcountMetric;
  value: number;
  period: string;
  asAtDate: string | null;
  sourceSnapshotDate: string | null;
  basis: string;
  sourceUrl: string;
}

export interface EducationHeadcountMetricMeta {
  metric: EducationHeadcountMetric;
  label: string;
  order: number;
  isApproximateByDefault: boolean;
}

export const EDUCATION_HEADCOUNT_METRIC_META: Record<
  EducationHeadcountMetric,
  EducationHeadcountMetricMeta
> = {
  pupils_on_roll: {
    metric: 'pupils_on_roll',
    label: 'Pupils on roll',
    order: 1,
    isApproximateByDefault: false,
  },
  students_on_roll: {
    metric: 'students_on_roll',
    label: 'Students on roll',
    order: 2,
    isApproximateByDefault: false,
  },
  annual_student_enrolments: {
    metric: 'annual_student_enrolments',
    label: 'Annual student enrolments',
    order: 3,
    isApproximateByDefault: true,
  },
  published_capacity: {
    metric: 'published_capacity',
    label: 'Published capacity',
    order: 4,
    isApproximateByDefault: false,
  },
  students_aged_16_to_18: {
    metric: 'students_aged_16_to_18',
    label: 'Students aged 16 to 18',
    order: 5,
    isApproximateByDefault: false,
  },
  adult_learners: {
    metric: 'adult_learners',
    label: 'Adult learners',
    order: 6,
    isApproximateByDefault: false,
  },
  apprentices: {
    metric: 'apprentices',
    label: 'Apprentices',
    order: 7,
    isApproximateByDefault: false,
  },
  higher_education_students: {
    metric: 'higher_education_students',
    label: 'Higher education students',
    order: 8,
    isApproximateByDefault: false,
  },
};

export function isApproximateHeadcountRow(row: EducationHeadcountRow): boolean {
  return (
    EDUCATION_HEADCOUNT_METRIC_META[row.metric].isApproximateByDefault ||
    row.basis.toLowerCase().includes('approximate')
  );
}

export function isProviderWideHeadcountRow(row: EducationHeadcountRow): boolean {
  return row.basis.toLowerCase().includes('provider-wide');
}

export function formatHeadcountFigure(row: EducationHeadcountRow): string {
  const formatted = row.value.toLocaleString('en-GB');
  return isApproximateHeadcountRow(row) ? `Approx. ${formatted}` : formatted;
}

const UK_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatExactCensusDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return isoDate;
  return `${day} ${UK_MONTHS[monthIdx]} ${year}`;
}

export function getHeadcountSourceLabel(sourceUrl: string): string {
  const lower = sourceUrl.toLowerCase();
  if (lower.includes('get-information-schools.service.gov.uk')) {
    return 'DfE GIAS register';
  }
  if (lower.includes('company-information.service.gov.uk')) {
    return 'Companies House filing';
  }
  if (lower.includes('oldham.ac.uk')) {
    return 'Oldham College financial statements';
  }
  return 'Published source';
}

export interface EducationHeadcountsJoinResult {
  bySiteId: Record<string, EducationHeadcountRow[]>;
  matchedRows: number;
  matchedBySiteId: number;
  matchedByUrn: number;
  unmatchedRows: EducationHeadcountRow[];
  matchedSiteCount: number;
  totalSiteCount: number;
}

/**
 * Joins headcount & capacity rows to existing EducationPlaceRecord entries.
 * Primary key: exact site_id match.
 * Fallback: exact, unique URN match (only when exactly one education record has that URN).
 */
export function joinEducationHeadcounts(
  sites: readonly EducationPlaceRecord[],
  rows: readonly EducationHeadcountRow[]
): EducationHeadcountsJoinResult {
  const siteById = new Map<string, EducationPlaceRecord>();
  const sitesByUrn = new Map<string, EducationPlaceRecord[]>();

  for (const site of sites) {
    siteById.set(site.siteId, site);
    const trimmedUrn = site.urn?.trim();
    if (trimmedUrn) {
      const existing = sitesByUrn.get(trimmedUrn);
      if (existing) {
        existing.push(site);
      } else {
        sitesByUrn.set(trimmedUrn, [site]);
      }
    }
  }

  const bySiteId: Record<string, EducationHeadcountRow[]> = {};
  const unmatchedRows: EducationHeadcountRow[] = [];
  let matchedBySiteId = 0;
  let matchedByUrn = 0;

  for (const row of rows) {
    let targetSite = siteById.get(row.siteId);
    if (targetSite) {
      matchedBySiteId += 1;
    } else if (row.urn) {
      const urnCandidates = sitesByUrn.get(row.urn.trim());
      if (urnCandidates && urnCandidates.length === 1) {
        targetSite = urnCandidates[0];
        matchedByUrn += 1;
      }
    }

    if (!targetSite) {
      unmatchedRows.push(row);
      continue;
    }

    if (!bySiteId[targetSite.siteId]) {
      bySiteId[targetSite.siteId] = [];
    }
    bySiteId[targetSite.siteId].push(row);
  }

  for (const key of Object.keys(bySiteId)) {
    bySiteId[key].sort((a, b) => {
      const orderDiff =
        EDUCATION_HEADCOUNT_METRIC_META[a.metric].order -
        EDUCATION_HEADCOUNT_METRIC_META[b.metric].order;
      if (orderDiff !== 0) return orderDiff;
      return a.period.localeCompare(b.period);
    });
  }

  return {
    bySiteId,
    matchedRows: matchedBySiteId + matchedByUrn,
    matchedBySiteId,
    matchedByUrn,
    unmatchedRows,
    matchedSiteCount: Object.keys(bySiteId).length,
    totalSiteCount: sites.length,
  };
}

/**
 * Bundled verbatim from Oldham-education-headcounts.csv (250 rows).
 */
export const EDUCATION_HEADCOUNT_ROWS: readonly EducationHeadcountRow[] = [
  {
    "siteId": "gias-150694",
    "urn": "150694",
    "siteName": "Alexandra Park Junior School",
    "metric": "published_capacity",
    "value": 360,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150694",
    "urn": "150694",
    "siteName": "Alexandra Park Junior School",
    "metric": "pupils_on_roll",
    "value": 342,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-141333",
    "urn": "141333",
    "siteName": "Alt Academy",
    "metric": "published_capacity",
    "value": 335,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-141333",
    "urn": "141333",
    "siteName": "Alt Academy",
    "metric": "pupils_on_roll",
    "value": 343,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-135258",
    "urn": "135258",
    "siteName": "Bare Trees Primary School",
    "metric": "published_capacity",
    "value": 700,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-135258",
    "urn": "135258",
    "siteName": "Bare Trees Primary School",
    "metric": "pupils_on_roll",
    "value": 636,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-147368",
    "urn": "147368",
    "siteName": "Beal Vale Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-147368",
    "urn": "147368",
    "siteName": "Beal Vale Primary School",
    "metric": "pupils_on_roll",
    "value": 202,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105627",
    "urn": "105627",
    "siteName": "Beever Primary School",
    "metric": "published_capacity",
    "value": 244,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105627",
    "urn": "105627",
    "siteName": "Beever Primary School",
    "metric": "pupils_on_roll",
    "value": 221,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150121",
    "urn": "150121",
    "siteName": "Blackshaw Lane Primary & Nursery School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150121",
    "urn": "150121",
    "siteName": "Blackshaw Lane Primary & Nursery School",
    "metric": "pupils_on_roll",
    "value": 176,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105748",
    "urn": "105748",
    "siteName": "Bright Futures School",
    "metric": "published_capacity",
    "value": 18,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105748",
    "urn": "105748",
    "siteName": "Bright Futures School",
    "metric": "pupils_on_roll",
    "value": 15,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149609",
    "urn": "149609",
    "siteName": "Broadfield Primary School",
    "metric": "published_capacity",
    "value": 399,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149609",
    "urn": "149609",
    "siteName": "Broadfield Primary School",
    "metric": "pupils_on_roll",
    "value": 384,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105671",
    "urn": "105671",
    "siteName": "Buckstones Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105671",
    "urn": "105671",
    "siteName": "Buckstones Primary School",
    "metric": "pupils_on_roll",
    "value": 207,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105680",
    "urn": "105680",
    "siteName": "Burnley Brow Community School",
    "metric": "published_capacity",
    "value": 480,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105680",
    "urn": "105680",
    "siteName": "Burnley Brow Community School",
    "metric": "pupils_on_roll",
    "value": 473,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151219",
    "urn": "151219",
    "siteName": "Chances Mentoring",
    "metric": "published_capacity",
    "value": 60,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151219",
    "urn": "151219",
    "siteName": "Chances Mentoring",
    "metric": "pupils_on_roll",
    "value": 17,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105693",
    "urn": "105693",
    "siteName": "Christ Church CofE Primary School",
    "metric": "published_capacity",
    "value": 105,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105707",
    "urn": "105707",
    "siteName": "Christ Church CofE Primary School",
    "metric": "published_capacity",
    "value": 280,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105693",
    "urn": "105693",
    "siteName": "Christ Church CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 47,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105707",
    "urn": "105707",
    "siteName": "Christ Church CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 273,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144627",
    "urn": "144627",
    "siteName": "Co-op Academy Failsworth",
    "metric": "published_capacity",
    "value": 1500,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144627",
    "urn": "144627",
    "siteName": "Co-op Academy Failsworth",
    "metric": "pupils_on_roll",
    "value": 1434,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144508",
    "urn": "144508",
    "siteName": "Co-op Academy Strinesdale",
    "metric": "published_capacity",
    "value": 1500,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144508",
    "urn": "144508",
    "siteName": "Co-op Academy Strinesdale",
    "metric": "pupils_on_roll",
    "value": 761,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-139704",
    "urn": "139704",
    "siteName": "Coppice Primary Academy",
    "metric": "published_capacity",
    "value": 490,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-139704",
    "urn": "139704",
    "siteName": "Coppice Primary Academy",
    "metric": "pupils_on_roll",
    "value": 525,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152016",
    "urn": "152016",
    "siteName": "Corpus Christi RC Primary School, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 280,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-133286",
    "urn": "133286",
    "siteName": "Crompton Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-133286",
    "urn": "133286",
    "siteName": "Crompton Primary School",
    "metric": "pupils_on_roll",
    "value": 235,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-138568",
    "urn": "138568",
    "siteName": "Darul Hadis Latifiah Northwest",
    "metric": "published_capacity",
    "value": 110,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-138568",
    "urn": "138568",
    "siteName": "Darul Hadis Latifiah Northwest",
    "metric": "pupils_on_roll",
    "value": 67,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105669",
    "urn": "105669",
    "siteName": "Delph Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105669",
    "urn": "105669",
    "siteName": "Delph Primary School",
    "metric": "pupils_on_roll",
    "value": 205,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105665",
    "urn": "105665",
    "siteName": "Diggle School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105665",
    "urn": "105665",
    "siteName": "Diggle School",
    "metric": "pupils_on_roll",
    "value": 169,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146316",
    "urn": "146316",
    "siteName": "E-ACT Royton and Crompton Academy",
    "metric": "published_capacity",
    "value": 1200,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146316",
    "urn": "146316",
    "siteName": "E-ACT Royton and Crompton Academy",
    "metric": "pupils_on_roll",
    "value": 975,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-136115",
    "urn": "136115",
    "siteName": "E-ACT the Oldham Academy North",
    "metric": "published_capacity",
    "value": 1380,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-136115",
    "urn": "136115",
    "siteName": "E-ACT the Oldham Academy North",
    "metric": "pupils_on_roll",
    "value": 1258,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142271",
    "urn": "142271",
    "siteName": "East Crompton St George's CofE School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142271",
    "urn": "142271",
    "siteName": "East Crompton St George's CofE School",
    "metric": "pupils_on_roll",
    "value": 122,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105710",
    "urn": "105710",
    "siteName": "East Crompton St James CofE Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105710",
    "urn": "105710",
    "siteName": "East Crompton St James CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 185,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151393",
    "urn": "151393",
    "siteName": "EdStart Schools Oldham and Rochdale",
    "metric": "published_capacity",
    "value": 35,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151393",
    "urn": "151393",
    "siteName": "EdStart Schools Oldham and Rochdale",
    "metric": "pupils_on_roll",
    "value": 16,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150669",
    "urn": "150669",
    "siteName": "Ellen House Secondary",
    "metric": "published_capacity",
    "value": 180,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150669",
    "urn": "150669",
    "siteName": "Ellen House Secondary",
    "metric": "pupils_on_roll",
    "value": 54,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105747",
    "urn": "105747",
    "siteName": "Farrowdale House School",
    "metric": "published_capacity",
    "value": 146,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105747",
    "urn": "105747",
    "siteName": "Farrowdale House School",
    "metric": "pupils_on_roll",
    "value": 37,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146813",
    "urn": "146813",
    "siteName": "Fir Bank Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146813",
    "urn": "146813",
    "siteName": "Fir Bank Primary School",
    "metric": "pupils_on_roll",
    "value": 238,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142425",
    "urn": "142425",
    "siteName": "Freehold Community Academy",
    "metric": "published_capacity",
    "value": 420,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142425",
    "urn": "142425",
    "siteName": "Freehold Community Academy",
    "metric": "pupils_on_roll",
    "value": 447,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105666",
    "urn": "105666",
    "siteName": "Friezland Primary School",
    "metric": "published_capacity",
    "value": 105,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105666",
    "urn": "105666",
    "siteName": "Friezland Primary School",
    "metric": "pupils_on_roll",
    "value": 97,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146551",
    "urn": "146551",
    "siteName": "Future Finders Employability College",
    "metric": "published_capacity",
    "value": 20,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105645",
    "urn": "105645",
    "siteName": "Glodwick Infant and Nursery School",
    "metric": "published_capacity",
    "value": 360,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105645",
    "urn": "105645",
    "siteName": "Glodwick Infant and Nursery School",
    "metric": "pupils_on_roll",
    "value": 365,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146773",
    "urn": "146773",
    "siteName": "Greater Manchester Independent School",
    "metric": "published_capacity",
    "value": 40,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146773",
    "urn": "146773",
    "siteName": "Greater Manchester Independent School",
    "metric": "pupils_on_roll",
    "value": 62,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-145537",
    "urn": "145537",
    "siteName": "Greenacres Primary Academy",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-145537",
    "urn": "145537",
    "siteName": "Greenacres Primary Academy",
    "metric": "pupils_on_roll",
    "value": 254,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105667",
    "urn": "105667",
    "siteName": "Greenfield Primary School",
    "metric": "published_capacity",
    "value": 480,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105667",
    "urn": "105667",
    "siteName": "Greenfield Primary School",
    "metric": "pupils_on_roll",
    "value": 347,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105723",
    "urn": "105723",
    "siteName": "Greenfield St Mary's CofE School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105723",
    "urn": "105723",
    "siteName": "Greenfield St Mary's CofE School",
    "metric": "pupils_on_roll",
    "value": 158,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140579",
    "urn": "140579",
    "siteName": "Greenhill Academy",
    "metric": "published_capacity",
    "value": 500,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140579",
    "urn": "140579",
    "siteName": "Greenhill Academy",
    "metric": "pupils_on_roll",
    "value": 524,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-143762",
    "urn": "143762",
    "siteName": "Halcyon Way School",
    "metric": "published_capacity",
    "value": 140,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-143762",
    "urn": "143762",
    "siteName": "Halcyon Way School",
    "metric": "pupils_on_roll",
    "value": 130,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150562",
    "urn": "150562",
    "siteName": "Hey-with-Zion Primary School",
    "metric": "published_capacity",
    "value": 320,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150562",
    "urn": "150562",
    "siteName": "Hey-with-Zion Primary School",
    "metric": "pupils_on_roll",
    "value": 281,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-134784",
    "urn": "134784",
    "siteName": "Higher Failsworth Primary School",
    "metric": "published_capacity",
    "value": 474,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-134784",
    "urn": "134784",
    "siteName": "Higher Failsworth Primary School",
    "metric": "pupils_on_roll",
    "value": 396,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-136223",
    "urn": "136223",
    "siteName": "Hodge Clough Primary School",
    "metric": "published_capacity",
    "value": 420,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-136223",
    "urn": "136223",
    "siteName": "Hodge Clough Primary School",
    "metric": "pupils_on_roll",
    "value": 443,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140388",
    "urn": "140388",
    "siteName": "Hollinwood Academy",
    "metric": "published_capacity",
    "value": 280,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140388",
    "urn": "140388",
    "siteName": "Hollinwood Academy",
    "metric": "pupils_on_roll",
    "value": 294,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-135720",
    "urn": "135720",
    "siteName": "Holy Cross Ceva Primary School",
    "metric": "published_capacity",
    "value": 480,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-135720",
    "urn": "135720",
    "siteName": "Holy Cross Ceva Primary School",
    "metric": "pupils_on_roll",
    "value": 412,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149454",
    "urn": "149454",
    "siteName": "Holy Family RC Primary School",
    "metric": "published_capacity",
    "value": 225,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149454",
    "urn": "149454",
    "siteName": "Holy Family RC Primary School",
    "metric": "pupils_on_roll",
    "value": 206,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151821",
    "urn": "151821",
    "siteName": "Holy Rosary RC Primary School, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151821",
    "urn": "151821",
    "siteName": "Holy Rosary RC Primary School, a Voluntary Academy",
    "metric": "pupils_on_roll",
    "value": 226,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152193",
    "urn": "152193",
    "siteName": "Holy Trinity CofE Dobcross Primary School",
    "metric": "published_capacity",
    "value": 236,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152193",
    "urn": "152193",
    "siteName": "Holy Trinity CofE Dobcross Primary School",
    "metric": "pupils_on_roll",
    "value": 232,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105679",
    "urn": "105679",
    "siteName": "Horton Mill Community Primary School",
    "metric": "published_capacity",
    "value": 253,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105679",
    "urn": "105679",
    "siteName": "Horton Mill Community Primary School",
    "metric": "pupils_on_roll",
    "value": 238,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105745",
    "urn": "105745",
    "siteName": "Hulme Grammar School",
    "metric": "published_capacity",
    "value": 900,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105745",
    "urn": "105745",
    "siteName": "Hulme Grammar School",
    "metric": "pupils_on_roll",
    "value": 579,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-143304",
    "urn": "143304",
    "siteName": "Kingfisher Special School",
    "metric": "published_capacity",
    "value": 246,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-143304",
    "urn": "143304",
    "siteName": "Kingfisher Special School",
    "metric": "pupils_on_roll",
    "value": 218,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105670",
    "urn": "105670",
    "siteName": "Knowsley Junior School",
    "metric": "published_capacity",
    "value": 270,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105670",
    "urn": "105670",
    "siteName": "Knowsley Junior School",
    "metric": "pupils_on_roll",
    "value": 216,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105638",
    "urn": "105638",
    "siteName": "Limehurst Community Primary School",
    "metric": "published_capacity",
    "value": 354,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105638",
    "urn": "105638",
    "siteName": "Limehurst Community Primary School",
    "metric": "pupils_on_roll",
    "value": 323,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-148848",
    "urn": "148848",
    "siteName": "Littlemoor Primary School",
    "metric": "published_capacity",
    "value": 341,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-148848",
    "urn": "148848",
    "siteName": "Littlemoor Primary School",
    "metric": "pupils_on_roll",
    "value": 313,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142471",
    "urn": "142471",
    "siteName": "Lyndhurst Primary and Nursery School",
    "metric": "published_capacity",
    "value": 472,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142471",
    "urn": "142471",
    "siteName": "Lyndhurst Primary and Nursery School",
    "metric": "pupils_on_roll",
    "value": 460,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152652",
    "urn": "152652",
    "siteName": "Maple Leaf Primary School",
    "metric": "published_capacity",
    "value": 100,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105649",
    "urn": "105649",
    "siteName": "Mather Street Primary School",
    "metric": "published_capacity",
    "value": 240,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105649",
    "urn": "105649",
    "siteName": "Mather Street Primary School",
    "metric": "pupils_on_roll",
    "value": 204,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142550",
    "urn": "142550",
    "siteName": "Mayfield Primary School",
    "metric": "published_capacity",
    "value": 450,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142550",
    "urn": "142550",
    "siteName": "Mayfield Primary School",
    "metric": "pupils_on_roll",
    "value": 413,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-147453",
    "urn": "147453",
    "siteName": "Medlock Valley Primary School",
    "metric": "published_capacity",
    "value": 341,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-147453",
    "urn": "147453",
    "siteName": "Medlock Valley Primary School",
    "metric": "pupils_on_roll",
    "value": 337,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105648",
    "urn": "105648",
    "siteName": "Mills Hill Primary School",
    "metric": "published_capacity",
    "value": 656,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105648",
    "urn": "105648",
    "siteName": "Mills Hill Primary School",
    "metric": "pupils_on_roll",
    "value": 604,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-138697",
    "urn": "138697",
    "siteName": "New Bridge School",
    "metric": "published_capacity",
    "value": 800,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-138697",
    "urn": "138697",
    "siteName": "New Bridge School",
    "metric": "pupils_on_roll",
    "value": 728,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-141248",
    "urn": "141248",
    "siteName": "North Chadderton School",
    "metric": "published_capacity",
    "value": 1656,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-141248",
    "urn": "141248",
    "siteName": "North Chadderton School",
    "metric": "pupils_on_roll",
    "value": 1524,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142412",
    "urn": "142412",
    "siteName": "Northmoor Academy",
    "metric": "published_capacity",
    "value": 630,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-142412",
    "urn": "142412",
    "siteName": "Northmoor Academy",
    "metric": "pupils_on_roll",
    "value": 346,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146767",
    "urn": "146767",
    "siteName": "Oasis Academy Clarksfield",
    "metric": "published_capacity",
    "value": 420,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146767",
    "urn": "146767",
    "siteName": "Oasis Academy Clarksfield",
    "metric": "pupils_on_roll",
    "value": 461,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-145723",
    "urn": "145723",
    "siteName": "Oasis Academy Leesbrook",
    "metric": "published_capacity",
    "value": 1500,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-145723",
    "urn": "145723",
    "siteName": "Oasis Academy Leesbrook",
    "metric": "pupils_on_roll",
    "value": 1349,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137479",
    "urn": "137479",
    "siteName": "Oasis Academy Limeside",
    "metric": "published_capacity",
    "value": 459,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137479",
    "urn": "137479",
    "siteName": "Oasis Academy Limeside",
    "metric": "pupils_on_roll",
    "value": 452,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-136027",
    "urn": "136027",
    "siteName": "Oasis Academy Oldham",
    "metric": "published_capacity",
    "value": 1500,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-136027",
    "urn": "136027",
    "siteName": "Oasis Academy Oldham",
    "metric": "pupils_on_roll",
    "value": 1415,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-145002",
    "urn": "145002",
    "siteName": "Oldham Sixth Form College",
    "metric": "published_capacity",
    "value": 2300,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-145002",
    "urn": "145002",
    "siteName": "Oldham Sixth Form College",
    "metric": "students_on_roll",
    "value": 2376,
    "period": "October 2025 college census",
    "asAtDate": "2025-10-02",
    "sourceSnapshotDate": null,
    "basis": "Trust-reported college census roll",
    "sourceUrl": "https://find-and-update.company-information.service.gov.uk/company/07687135/filing-history/MzUwNzg1MDY1NWFkaXF6a2N4/document"
  },
  {
    "siteId": "gias-151426",
    "urn": "151426",
    "siteName": "Path 4",
    "metric": "published_capacity",
    "value": 60,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151426",
    "urn": "151426",
    "siteName": "Path 4",
    "metric": "pupils_on_roll",
    "value": 13,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105663",
    "urn": "105663",
    "siteName": "Propps Hall Junior Infant and Nursery School",
    "metric": "published_capacity",
    "value": 236,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105663",
    "urn": "105663",
    "siteName": "Propps Hall Junior Infant and Nursery School",
    "metric": "pupils_on_roll",
    "value": 237,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-139651",
    "urn": "139651",
    "siteName": "Richmond Academy",
    "metric": "published_capacity",
    "value": 510,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-139651",
    "urn": "139651",
    "siteName": "Richmond Academy",
    "metric": "pupils_on_roll",
    "value": 389,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140100",
    "urn": "140100",
    "siteName": "Roundthorn Primary Academy",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140100",
    "urn": "140100",
    "siteName": "Roundthorn Primary Academy",
    "metric": "pupils_on_roll",
    "value": 245,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-135341",
    "urn": "135341",
    "siteName": "Royton Hall Primary School",
    "metric": "published_capacity",
    "value": 391,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-135341",
    "urn": "135341",
    "siteName": "Royton Hall Primary School",
    "metric": "pupils_on_roll",
    "value": 324,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105659",
    "urn": "105659",
    "siteName": "Rushcroft Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105659",
    "urn": "105659",
    "siteName": "Rushcroft Primary School",
    "metric": "pupils_on_roll",
    "value": 164,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151361",
    "urn": "151361",
    "siteName": "Saddleworth School",
    "metric": "published_capacity",
    "value": 1406,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151361",
    "urn": "151361",
    "siteName": "Saddleworth School",
    "metric": "pupils_on_roll",
    "value": 1444,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149461",
    "urn": "149461",
    "siteName": "Saint John Henry Newman Roman Catholic College, A Voluntary Academy",
    "metric": "published_capacity",
    "value": 1650,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149461",
    "urn": "149461",
    "siteName": "Saint John Henry Newman Roman Catholic College, A Voluntary Academy",
    "metric": "pupils_on_roll",
    "value": 1469,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149339",
    "urn": "149339",
    "siteName": "Sapience Girls Academy",
    "metric": "published_capacity",
    "value": 100,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149339",
    "urn": "149339",
    "siteName": "Sapience Girls Academy",
    "metric": "pupils_on_roll",
    "value": 51,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149808",
    "urn": "149808",
    "siteName": "SEE (Oldham)",
    "metric": "published_capacity",
    "value": 56,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149808",
    "urn": "149808",
    "siteName": "SEE (Oldham)",
    "metric": "pupils_on_roll",
    "value": 22,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146646",
    "urn": "146646",
    "siteName": "SMS Changing Lives School",
    "metric": "published_capacity",
    "value": 80,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146646",
    "urn": "146646",
    "siteName": "SMS Changing Lives School",
    "metric": "pupils_on_roll",
    "value": 35,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105656",
    "urn": "105656",
    "siteName": "South Failsworth Community Primary School",
    "metric": "published_capacity",
    "value": 420,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105656",
    "urn": "105656",
    "siteName": "South Failsworth Community Primary School",
    "metric": "pupils_on_roll",
    "value": 441,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-143472",
    "urn": "143472",
    "siteName": "Spring Brook Academy",
    "metric": "published_capacity",
    "value": 78,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-143472",
    "urn": "143472",
    "siteName": "Spring Brook Academy",
    "metric": "pupils_on_roll",
    "value": 113,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105668",
    "urn": "105668",
    "siteName": "Springhead Infant and Nursery School",
    "metric": "published_capacity",
    "value": 207,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105668",
    "urn": "105668",
    "siteName": "Springhead Infant and Nursery School",
    "metric": "pupils_on_roll",
    "value": 150,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152540",
    "urn": "152540",
    "siteName": "Ss Aidan and Oswald's RC Primary School, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 400,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105700",
    "urn": "105700",
    "siteName": "St Agnes CofE Primary School",
    "metric": "published_capacity",
    "value": 105,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105700",
    "urn": "105700",
    "siteName": "St Agnes CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 107,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144000",
    "urn": "144000",
    "siteName": "St Anne's CofE Lydgate Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144000",
    "urn": "144000",
    "siteName": "St Anne's CofE Lydgate Primary School",
    "metric": "pupils_on_roll",
    "value": 209,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152636",
    "urn": "152636",
    "siteName": "St Anne's CofE Primary School",
    "metric": "published_capacity",
    "value": 306,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152018",
    "urn": "152018",
    "siteName": "St Anne's RC Primary School, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140589",
    "urn": "140589",
    "siteName": "St Chad's Church of England Primary School",
    "metric": "published_capacity",
    "value": 300,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140589",
    "urn": "140589",
    "siteName": "St Chad's Church of England Primary School",
    "metric": "pupils_on_roll",
    "value": 269,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149868",
    "urn": "149868",
    "siteName": "St Edwards Roman Catholic Primary, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 245,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149868",
    "urn": "149868",
    "siteName": "St Edwards Roman Catholic Primary, a Voluntary Academy",
    "metric": "pupils_on_roll",
    "value": 244,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151822",
    "urn": "151822",
    "siteName": "St Herbert's RC Primary School, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 315,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151822",
    "urn": "151822",
    "siteName": "St Herbert's RC Primary School, a Voluntary Academy",
    "metric": "pupils_on_roll",
    "value": 322,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105702",
    "urn": "105702",
    "siteName": "St Hilda's CofE Primary School",
    "metric": "published_capacity",
    "value": 459,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105702",
    "urn": "105702",
    "siteName": "St Hilda's CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 377,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150039",
    "urn": "150039",
    "siteName": "St Hugh's CofE Primary School",
    "metric": "published_capacity",
    "value": 236,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150039",
    "urn": "150039",
    "siteName": "St Hugh's CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 211,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146670",
    "urn": "146670",
    "siteName": "St John's Church of England Primary School",
    "metric": "published_capacity",
    "value": 311,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146670",
    "urn": "146670",
    "siteName": "St John's Church of England Primary School",
    "metric": "pupils_on_roll",
    "value": 255,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152017",
    "urn": "152017",
    "siteName": "St Joseph's RC Junior, Infant and Nursery School, A Voluntary Academy",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105708",
    "urn": "105708",
    "siteName": "St Luke's CofE Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105708",
    "urn": "105708",
    "siteName": "St Luke's CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 191,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105705",
    "urn": "105705",
    "siteName": "St Margaret's CofE Junior Infant and Nursery School",
    "metric": "published_capacity",
    "value": 334,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105705",
    "urn": "105705",
    "siteName": "St Margaret's CofE Junior Infant and Nursery School",
    "metric": "pupils_on_roll",
    "value": 333,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105703",
    "urn": "105703",
    "siteName": "St Martin's CofE Junior Infant and Nursery School",
    "metric": "published_capacity",
    "value": 240,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105703",
    "urn": "105703",
    "siteName": "St Martin's CofE Junior Infant and Nursery School",
    "metric": "pupils_on_roll",
    "value": 225,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152635",
    "urn": "152635",
    "siteName": "St Mary's CofE Primary School High Crompton",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151360",
    "urn": "151360",
    "siteName": "St Mary's RC Primary School, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 480,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151360",
    "urn": "151360",
    "siteName": "St Mary's RC Primary School, a Voluntary Academy",
    "metric": "pupils_on_roll",
    "value": 450,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151460",
    "urn": "151460",
    "siteName": "St Matthew's CofE Primary School",
    "metric": "published_capacity",
    "value": 420,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151460",
    "urn": "151460",
    "siteName": "St Matthew's CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 400,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151455",
    "urn": "151455",
    "siteName": "St Patrick's RC Primary School, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 236,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151455",
    "urn": "151455",
    "siteName": "St Patrick's RC Primary School, a Voluntary Academy",
    "metric": "pupils_on_roll",
    "value": 166,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152538",
    "urn": "152538",
    "siteName": "St Theresa's RC Primary School, a Voluntary Academy",
    "metric": "published_capacity",
    "value": 236,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150014",
    "urn": "150014",
    "siteName": "St Thomas CofE Primary School",
    "metric": "published_capacity",
    "value": 522,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-150014",
    "urn": "150014",
    "siteName": "St Thomas CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 491,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105695",
    "urn": "105695",
    "siteName": "St Thomas Moorside CofE (VA) Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105695",
    "urn": "105695",
    "siteName": "St Thomas Moorside CofE (VA) Primary School",
    "metric": "pupils_on_roll",
    "value": 223,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105714",
    "urn": "105714",
    "siteName": "St Thomas' Leesfield CofE Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105714",
    "urn": "105714",
    "siteName": "St Thomas' Leesfield CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 200,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151472",
    "urn": "151472",
    "siteName": "St. Paul's CofE Primary School",
    "metric": "published_capacity",
    "value": 248,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151472",
    "urn": "151472",
    "siteName": "St. Paul's CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 231,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105686",
    "urn": "105686",
    "siteName": "Stanley Road Primary School",
    "metric": "published_capacity",
    "value": 472,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105686",
    "urn": "105686",
    "siteName": "Stanley Road Primary School",
    "metric": "pupils_on_roll",
    "value": 443,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151243",
    "urn": "151243",
    "siteName": "Supreme Start Ltd",
    "metric": "published_capacity",
    "value": 10,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149857",
    "urn": "149857",
    "siteName": "Teenage Kicks",
    "metric": "published_capacity",
    "value": 80,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149857",
    "urn": "149857",
    "siteName": "Teenage Kicks",
    "metric": "pupils_on_roll",
    "value": 64,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137133",
    "urn": "137133",
    "siteName": "The Blue Coat CofE School",
    "metric": "published_capacity",
    "value": 1550,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137133",
    "urn": "137133",
    "siteName": "The Blue Coat CofE School",
    "metric": "pupils_on_roll",
    "value": 1702,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149137",
    "urn": "149137",
    "siteName": "The Brian Clarke Church of England Academy",
    "metric": "published_capacity",
    "value": 1200,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-149137",
    "urn": "149137",
    "siteName": "The Brian Clarke Church of England Academy",
    "metric": "pupils_on_roll",
    "value": 950,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105587",
    "urn": "105587",
    "siteName": "The Chadderton Preparatory School",
    "metric": "published_capacity",
    "value": 143,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105587",
    "urn": "105587",
    "siteName": "The Chadderton Preparatory School",
    "metric": "pupils_on_roll",
    "value": 121,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137294",
    "urn": "137294",
    "siteName": "The Crompton House Church of England Academy",
    "metric": "published_capacity",
    "value": 1840,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137294",
    "urn": "137294",
    "siteName": "The Crompton House Church of England Academy",
    "metric": "pupils_on_roll",
    "value": 1865,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-134759",
    "urn": "134759",
    "siteName": "The Grove Partnership",
    "metric": "pupils_on_roll",
    "value": 68,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137039",
    "urn": "137039",
    "siteName": "The Hathershaw College",
    "metric": "published_capacity",
    "value": 1050,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137039",
    "urn": "137039",
    "siteName": "The Hathershaw College",
    "metric": "pupils_on_roll",
    "value": 1034,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-130505",
    "urn": "130505",
    "siteName": "The Oldham College",
    "metric": "adult_learners",
    "value": 2099,
    "period": "2024/25 academic year",
    "asAtDate": null,
    "sourceSnapshotDate": null,
    "basis": "Provider-wide academic-year group",
    "sourceUrl": "https://www.oldham.ac.uk/wp-content/uploads/2026/06/Oldham-College-Financial-Statements-2024-25.pdf"
  },
  {
    "siteId": "gias-130505",
    "urn": "130505",
    "siteName": "The Oldham College",
    "metric": "annual_student_enrolments",
    "value": 6685,
    "period": "2024/25 academic year",
    "asAtDate": null,
    "sourceSnapshotDate": null,
    "basis": "Approximate provider-wide academic-year enrolments",
    "sourceUrl": "https://www.oldham.ac.uk/wp-content/uploads/2026/06/Oldham-College-Financial-Statements-2024-25.pdf"
  },
  {
    "siteId": "gias-130505",
    "urn": "130505",
    "siteName": "The Oldham College",
    "metric": "apprentices",
    "value": 892,
    "period": "2024/25 academic year",
    "asAtDate": null,
    "sourceSnapshotDate": null,
    "basis": "Provider-wide academic-year group",
    "sourceUrl": "https://www.oldham.ac.uk/wp-content/uploads/2026/06/Oldham-College-Financial-Statements-2024-25.pdf"
  },
  {
    "siteId": "gias-130505",
    "urn": "130505",
    "siteName": "The Oldham College",
    "metric": "higher_education_students",
    "value": 580,
    "period": "2024/25 academic year",
    "asAtDate": null,
    "sourceSnapshotDate": null,
    "basis": "Provider-wide academic-year group",
    "sourceUrl": "https://www.oldham.ac.uk/wp-content/uploads/2026/06/Oldham-College-Financial-Statements-2024-25.pdf"
  },
  {
    "siteId": "gias-130505",
    "urn": "130505",
    "siteName": "The Oldham College",
    "metric": "published_capacity",
    "value": 10000,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-130505",
    "urn": "130505",
    "siteName": "The Oldham College",
    "metric": "students_aged_16_to_18",
    "value": 3114,
    "period": "2024/25 academic year",
    "asAtDate": null,
    "sourceSnapshotDate": null,
    "basis": "Provider-wide academic-year group",
    "sourceUrl": "https://www.oldham.ac.uk/wp-content/uploads/2026/06/Oldham-College-Financial-Statements-2024-25.pdf"
  },
  {
    "siteId": "gias-151610",
    "urn": "151610",
    "siteName": "The Radclyffe School",
    "metric": "published_capacity",
    "value": 1500,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151610",
    "urn": "151610",
    "siteName": "The Radclyffe School",
    "metric": "pupils_on_roll",
    "value": 1430,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-145922",
    "urn": "145922",
    "siteName": "The Springboard Project",
    "metric": "published_capacity",
    "value": 127,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-145922",
    "urn": "145922",
    "siteName": "The Springboard Project",
    "metric": "pupils_on_roll",
    "value": 155,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151315",
    "urn": "151315",
    "siteName": "Thornham St. James CofE Primary School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-151315",
    "urn": "151315",
    "siteName": "Thornham St. James CofE Primary School",
    "metric": "pupils_on_roll",
    "value": 197,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-152361",
    "urn": "152361",
    "siteName": "Thornycroft School",
    "metric": "published_capacity",
    "value": 70,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146811",
    "urn": "146811",
    "siteName": "Thorp Primary School",
    "metric": "published_capacity",
    "value": 236,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-146811",
    "urn": "146811",
    "siteName": "Thorp Primary School",
    "metric": "pupils_on_roll",
    "value": 217,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140597",
    "urn": "140597",
    "siteName": "Werneth Primary School",
    "metric": "published_capacity",
    "value": 450,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-140597",
    "urn": "140597",
    "siteName": "Werneth Primary School",
    "metric": "pupils_on_roll",
    "value": 429,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-141401",
    "urn": "141401",
    "siteName": "Westwood Academy",
    "metric": "published_capacity",
    "value": 245,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-141401",
    "urn": "141401",
    "siteName": "Westwood Academy",
    "metric": "pupils_on_roll",
    "value": 242,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-147912",
    "urn": "147912",
    "siteName": "Westwood Boys School",
    "metric": "published_capacity",
    "value": 80,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-147912",
    "urn": "147912",
    "siteName": "Westwood Boys School",
    "metric": "pupils_on_roll",
    "value": 44,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137822",
    "urn": "137822",
    "siteName": "Westwood High",
    "metric": "published_capacity",
    "value": 360,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-137822",
    "urn": "137822",
    "siteName": "Westwood High",
    "metric": "pupils_on_roll",
    "value": 349,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105658",
    "urn": "105658",
    "siteName": "Whitegate End Primary and Nursery School",
    "metric": "published_capacity",
    "value": 210,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105658",
    "urn": "105658",
    "siteName": "Whitegate End Primary and Nursery School",
    "metric": "pupils_on_roll",
    "value": 208,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144507",
    "urn": "144507",
    "siteName": "Willowpark Primary Academy",
    "metric": "published_capacity",
    "value": 222,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144507",
    "urn": "144507",
    "siteName": "Willowpark Primary Academy",
    "metric": "pupils_on_roll",
    "value": 226,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105688",
    "urn": "105688",
    "siteName": "Woodhouses Voluntary Primary School",
    "metric": "published_capacity",
    "value": 140,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-105688",
    "urn": "105688",
    "siteName": "Woodhouses Voluntary Primary School",
    "metric": "pupils_on_roll",
    "value": 133,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144025",
    "urn": "144025",
    "siteName": "Woodlands Primary Academy",
    "metric": "published_capacity",
    "value": 315,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-144025",
    "urn": "144025",
    "siteName": "Woodlands Primary Academy",
    "metric": "pupils_on_roll",
    "value": 292,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-133712",
    "urn": "133712",
    "siteName": "Yew Tree Community School",
    "metric": "published_capacity",
    "value": 660,
    "period": "November 2026 DfE register extract",
    "asAtDate": null,
    "sourceSnapshotDate": "2026-11-25",
    "basis": "Published capacity field in the DfE register",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  },
  {
    "siteId": "gias-133712",
    "urn": "133712",
    "siteName": "Yew Tree Community School",
    "metric": "pupils_on_roll",
    "value": 619,
    "period": "January 2026 school census",
    "asAtDate": "2026-01-15",
    "sourceSnapshotDate": "2026-11-25",
    "basis": "School census roll",
    "sourceUrl": "https://get-information-schools.service.gov.uk/Downloads"
  }
];

export const EDUCATION_HEADCOUNTS_JOIN: EducationHeadcountsJoinResult = joinEducationHeadcounts(
  EDUCATION_PLACES,
  EDUCATION_HEADCOUNT_ROWS
);

export const EDUCATION_HEADCOUNTS_BY_SITE_ID: Readonly<Record<string, readonly EducationHeadcountRow[]>> =
  EDUCATION_HEADCOUNTS_JOIN.bySiteId;

export interface EducationHeadcountsSummary {
  totalRows: number;
  matchedRows: number;
  matchedSiteCount: number;
  totalSiteCount: number;
  schoolRollCount: number;
  publishedCapacityCount: number;
  collegeFigureCount: number;
}

export const EDUCATION_HEADCOUNTS_SUMMARY: EducationHeadcountsSummary = {
  totalRows: EDUCATION_HEADCOUNT_ROWS.length,
  matchedRows: EDUCATION_HEADCOUNTS_JOIN.matchedRows,
  matchedSiteCount: EDUCATION_HEADCOUNTS_JOIN.matchedSiteCount,
  totalSiteCount: EDUCATION_HEADCOUNTS_JOIN.totalSiteCount,
  schoolRollCount: EDUCATION_HEADCOUNT_ROWS.filter((r) => r.metric === 'pupils_on_roll').length,
  publishedCapacityCount: EDUCATION_HEADCOUNT_ROWS.filter((r) => r.metric === 'published_capacity').length,
  collegeFigureCount: EDUCATION_HEADCOUNT_ROWS.filter(
    (r) => r.metric !== 'pupils_on_roll' && r.metric !== 'published_capacity'
  ).length,
};

export function getHeadcountsForSite(siteId: string): readonly EducationHeadcountRow[] {
  return EDUCATION_HEADCOUNTS_BY_SITE_ID[siteId] ?? [];
}

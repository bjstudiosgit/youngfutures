import { WARDS, type DistrictName } from './populationMetrics';
import { OLDHAM_EARLY_HELP_CSC_DATA, type EarlyHelpHubSite } from '../data/oldhamEarlyHelpCscData';
import type { LatLngPoint } from '../data/oldhamBoundary';

export type ObesityStageId = 'year_6' | 'reception';

export interface ObesityBenchmarkSeries {
  stage: ObesityStageId;
  stageLabel: string;
  ageLabel: string;
  /** Latest ONS/OHID obesity-only prevalence (including severe obesity) */
  oldhamObesity2024_25Pct: number;
  oldhamObesity2023_24Pct: number;
  englandObesity2024_25Pct: number;
  englandObesity2023_24Pct: number;
  /** Published healthy weight prevalence where verified from ONS/OHID */
  oldhamHealthyWeight2024_25Pct: number | null;
  oldhamHealthyWeight2023_24Pct: number | null;
  englandHealthyWeight2024_25Pct: number;
  englandHealthyWeight2023_24Pct: number;
  /** Combined overweight + obesity (excess weight) from Oldham JSNA / Council NCMP reporting */
  oldhamExcessWeightLabel: string;
  englandSevereObesity2024_25Pct: number;
  englandDeprivationGap2024_25: {
    mostDeprivedPct: number;
    leastDeprivedPct: number;
  };
  trajectorySummary: string;
}

export interface ObesityWardOutlier {
  id: string;
  wardCode: string;
  wardName: string;
  district: DistrictName;
  position: LatLngPoint;
  stage: ObesityStageId;
  rankingRole: 'highest' | 'lowest';
  combinedExcessPct: number | null;
  badgeText: string;
  periodLabel: string;
  sourceNote: string;
  detailNote: string;
}

export interface ObesityHubSite {
  id: string;
  name: string;
  wardName: string;
  district: DistrictName;
  address: string;
  postcode: string;
  position: LatLngPoint;
  notes: string;
}

export interface ObesityPublicSource {
  id: string;
  title: string;
  publisher: string;
  coverage: string;
  url: string;
  notes: string;
}

export const OBESITY_PACK_META = {
  requirement: 'Obesity Reception and yr 6',
  csvRequirement: 'Obesity data. Reception and yr 6',
  statusLabel: 'Partial evidence',
  shortBadge: 'Partial',
  laCode: 'E08000004',
  evidenceAvailable:
    'Ward Reception and Year 6 combined overweight/obesity rates are available, with Oldham and England benchmarks.',
  evidenceLocation: 'Ward child weight, FFP pp.50–54',
  dataStillNeeded:
    'Obtain the obesity-only rates and measured pupil bases if these are needed as separate indicators.',
  contactRoute: 'Public Health / NHS and commissioned services',
  localExtractLimitation:
    'The local "Ward child weight" workbook / FFP pp. 50–54 ward table was not uploaded in this session; verified Oldham & England NCMP indicators and named JSNA ward outliers are shown without inventing unverified ward percentages.',
} as const;

export const OBESITY_BENCHMARKS: Record<ObesityStageId, ObesityBenchmarkSeries> = {
  year_6: {
    stage: 'year_6',
    stageLabel: 'Year 6 (ages 10–11)',
    ageLabel: 'Ages 10–11',
    oldhamObesity2024_25Pct: 26.1,
    oldhamObesity2023_24Pct: 25.0,
    englandObesity2024_25Pct: 22.2,
    englandObesity2023_24Pct: 22.1,
    oldhamHealthyWeight2024_25Pct: 57.2,
    oldhamHealthyWeight2023_24Pct: 61.4,
    englandHealthyWeight2024_25Pct: 62.2,
    englandHealthyWeight2023_24Pct: 62.5,
    oldhamExcessWeightLabel: '42.4% (JSNA combined; ~2 in 5)',
    englandSevereObesity2024_25Pct: 5.6,
    englandDeprivationGap2024_25: {
      mostDeprivedPct: 29.3,
      leastDeprivedPct: 13.5,
    },
    trajectorySummary:
      'Oldham Year 6 obesity rose from 25.0% (2023/24) to 26.1% (2024/25) — +3.9 pp above England (22.2%) — while healthy weight fell from 61.4% to 57.2%.',
  },
  reception: {
    stage: 'reception',
    stageLabel: 'Reception (ages 4–5)',
    ageLabel: 'Ages 4–5',
    oldhamObesity2024_25Pct: 10.2,
    oldhamObesity2023_24Pct: 9.4,
    englandObesity2024_25Pct: 10.5,
    englandObesity2023_24Pct: 9.6,
    oldhamHealthyWeight2024_25Pct: null,
    oldhamHealthyWeight2023_24Pct: null,
    englandHealthyWeight2024_25Pct: 75.4,
    englandHealthyWeight2023_24Pct: 76.8,
    oldhamExcessWeightLabel: '20.8% (JSNA combined; ~1 in 5)',
    englandSevereObesity2024_25Pct: 2.9,
    englandDeprivationGap2024_25: {
      mostDeprivedPct: 14.0,
      leastDeprivedPct: 6.9,
    },
    trajectorySummary:
      'At Reception, Oldham obesity (10.2% in 2024/25; 9.4% in 2023/24) tracks slightly below England (10.5% / 9.6%) before climbing sharply through primary school to Year 6.',
  },
};

function buildWardOutliers(): readonly ObesityWardOutlier[] {
  const wardByCode = new Map(WARDS.map((w) => [w.wardCode, w]));

  const specs: Array<Omit<ObesityWardOutlier, 'wardName' | 'district' | 'position'>> = [
    {
      id: 'outlier-coldhurst-y6',
      wardCode: 'E05014650',
      stage: 'year_6',
      rankingRole: 'highest',
      combinedExcessPct: 47.2,
      badgeText: 'Coldhurst · Y6 47.2%',
      periodLabel: 'Multi-year NCMP (Oldham JSNA)',
      sourceNote: 'Oldham Council / JSNA ward NCMP analysis',
      detailNote:
        'Highest Year 6 overweight & obesity prevalence recorded across Oldham wards (47.2%), aligning with deep child poverty and Central deprivation.',
    },
    {
      id: 'outlier-saddleworth-north-y6',
      wardCode: 'E05014658',
      stage: 'year_6',
      rankingRole: 'lowest',
      combinedExcessPct: null,
      badgeText: 'Saddleworth N · Lowest',
      periodLabel: 'Oldham JSNA ward summary',
      sourceNote: 'Oldham Council / JSNA ward NCMP analysis',
      detailNote:
        'Identified in Oldham JSNA as having the lowest overweight/obesity prevalence in the borough for both Year 6 and Reception (exact % held in FFP pp. 50–54).',
    },
    {
      id: 'outlier-failsworth-east-rec',
      wardCode: 'E05014652',
      stage: 'reception',
      rankingRole: 'highest',
      combinedExcessPct: 28.0,
      badgeText: 'Failsworth E · R 28.0%',
      periodLabel: '2017/18–2021/22 pooled NCMP',
      sourceNote: 'Oldham Council / JSNA ward NCMP analysis',
      detailNote:
        'Highest Reception overweight & obesity prevalence among Oldham wards (28.0% across pooled 2017/18–2021/22 NCMP tracking).',
    },
    {
      id: 'outlier-medlock-vale-rec',
      wardCode: 'E05014655',
      stage: 'reception',
      rankingRole: 'highest',
      combinedExcessPct: 27.4,
      badgeText: 'Medlock Vale · R 27.4%',
      periodLabel: '2017/18–2021/22 pooled NCMP',
      sourceNote: 'Oldham Council / JSNA ward NCMP analysis',
      detailNote:
        'Second highest Reception overweight & obesity prevalence across Oldham wards (27.4% across pooled 2017/18–2021/22 NCMP tracking).',
    },
    {
      id: 'outlier-chadderton-south-rec',
      wardCode: 'E05014649',
      stage: 'reception',
      rankingRole: 'highest',
      combinedExcessPct: 27.0,
      badgeText: 'Chadderton S · R 27.0%',
      periodLabel: '2017/18–2021/22 pooled NCMP',
      sourceNote: 'Oldham Council / JSNA ward NCMP analysis',
      detailNote:
        'Third highest Reception overweight & obesity prevalence across Oldham wards (27.0% across pooled 2017/18–2021/22 NCMP tracking).',
    },
    {
      id: 'outlier-saddleworth-north-rec',
      wardCode: 'E05014658',
      stage: 'reception',
      rankingRole: 'lowest',
      combinedExcessPct: null,
      badgeText: 'Saddleworth N · Lowest',
      periodLabel: 'Oldham JSNA ward summary',
      sourceNote: 'Oldham Council / JSNA ward NCMP analysis',
      detailNote:
        'Lowest Reception and Year 6 overweight/obesity prevalence in the borough per Oldham JSNA reporting (exact % held in FFP pp. 50–54).',
    },
  ];

  const out: ObesityWardOutlier[] = [];
  for (const s of specs) {
    const ward = wardByCode.get(s.wardCode);
    if (!ward) continue;
    out.push({
      ...s,
      wardName: ward.wardName,
      district: ward.district,
      position: ward.center,
    });
  }
  return out;
}

export const OBESITY_WARD_OUTLIERS: readonly ObesityWardOutlier[] = buildWardOutliers();

export const OBESITY_FAMILY_HUBS: readonly ObesityHubSite[] = OLDHAM_EARLY_HELP_CSC_DATA.earlyHelpHubs
  .filter((h: EarlyHelpHubSite) => h.hubType === 'family_hub')
  .map((h: EarlyHelpHubSite) => ({
    id: h.id,
    name: h.name,
    wardName: h.wardName,
    district: h.district,
    address: h.address,
    postcode: h.postcode,
    position: { lat: h.lat, lng: h.lng },
    notes: 'Best Start Family Hub & early-years healthy weight / health visiting support base.',
  }));

export const OBESITY_PUBLIC_SOURCES: readonly ObesityPublicSource[] = [
  {
    id: 'ohid-ncmp-report',
    title: 'National Child Measurement Programme (NCMP), England 2024/25',
    publisher: 'OHID / NHS England',
    coverage: '2024/25 & 2023/24',
    url: 'https://digital.nhs.uk/data-and-information/publications/statistical/national-child-measurement-programme',
    notes:
      'Official England & local authority NCMP obesity, overweight, healthy weight and deprivation-gap benchmarks.',
  },
  {
    id: 'ohid-fingertips-ncmp',
    title: 'OHID Fingertips — Child Health & Obesity, Physical Activity and Nutrition Profiles',
    publisher: 'OHID Fingertips',
    coverage: 'LA & Ward (MSOA/Ward)',
    url: 'https://fingertips.phe.org.uk/profile/national-child-measurement-programme',
    notes:
      'Public indicators for Reception & Year 6 overweight (including obesity) and obesity-only prevalence for Oldham (E08000004).',
  },
  {
    id: 'ons-explore-local-ncmp',
    title: 'ONS Explore Local Statistics — Childhood obesity (Oldham E08000004)',
    publisher: 'ONS / OHID',
    coverage: '2023/24–2024/25',
    url: 'https://www.ons.gov.uk/explore-local-statistics/areas/E08000004-oldham',
    notes:
      'Confirmed Oldham Year 6 obesity (25.0% → 26.1%) and Reception obesity (9.4% → 10.2%) time series.',
  },
  {
    id: 'oldham-jsna-obesity',
    title: 'Oldham JSNA — Childhood Obesity & Ward Profiles',
    publisher: 'Oldham Council Public Health',
    coverage: 'Borough & 20 wards',
    url: 'https://www.jsnaoldham.co.uk/',
    notes:
      'Local ward NCMP commentary identifying Coldhurst (47.2% Y6), Failsworth East (28.0% R), Medlock Vale (27.4% R), Chadderton South (27.0% R) and Saddleworth North (lowest).',
  },
];

export function getObesityOutliersForStage(stage: ObesityStageId): readonly ObesityWardOutlier[] {
  return OBESITY_WARD_OUTLIERS.filter((o) => o.stage === stage);
}

export function getObesityOutlierForWard(
  wardCode: string,
  stage: ObesityStageId
): ObesityWardOutlier | null {
  return (
    OBESITY_WARD_OUTLIERS.find((o) => o.wardCode === wardCode && o.stage === stage) ?? null
  );
}

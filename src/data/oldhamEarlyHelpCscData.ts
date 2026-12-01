// AUTO-GENERATED from official DfE Explore Education Statistics:
// 1. Characteristics of children in need (reporting year ending 31 March 2025)
// 2. Children looked after in England including adoptions (reporting year ending 31 March 2026)
// Plus Oldham Best Start Family Hubs & Early Help District Hub locations.
// Sub-borough (ward-level) CSC / Early Help caseloads require Oldham Council BI extract.

export interface CinGeoStats {
  pop0to17: number | null;
  cinAt31March: number | null;
  cinRatePer10k: number | null;
  cinAnyPointYear: number | null;
  cinAwaitingAssessment: number | null;
  referrals: number | null;
  referralsRatePer10k: number | null;
  rereferrals: number | null;
  rereferralPct: number | null;
  notInNeedStepDown: number | null;
  notInNeedStepDownPct: number | null;
  noFurtherAction: number | null;
  noFurtherActionPct: number | null;
  section47Enquiries: number | null;
  icpcs: number | null;
  cppAt31March: number | null;
  cppRatePer10k: number | null;
  cppStarted: number | null;
  cppEnded: number | null;
}

export interface ClaGeoStats {
  pop0to17: number | null;
  claAt31: number | null;
  claRatePer10k: number | null;
  claStarted: number | null;
  claCeased: number | null;
}

export interface CareLeaverGeoStats {
  total: number | null;
  inTouchPct: number | null;
  suitableAccomPct: number | null;
  eetPct: number | null;
  neetPct: number | null;
}

export interface AssessmentFactorRow {
  id: string;
  label: string;
  count: number;
  pctOfAssessed: number;
}

export interface CppCategoryRow {
  id: string;
  label: string;
  count: number;
}

export interface ClaAgeRow {
  label: string;
  count: number | null;
  pct: number | null;
}

export type EarlyHelpHubType = 'family_hub' | 'district_hub' | 'front_door';

export interface EarlyHelpHubSite {
  id: string;
  name: string;
  hubType: EarlyHelpHubType;
  district: 'Central' | 'East' | 'North' | 'South' | 'West';
  wardName: string;
  address: string;
  postcode: string;
  lat: number;
  lng: number;
  notes: string;
}

export interface OldhamEarlyHelpCscDataset {
  sources: {
    dfeCinUrl: string;
    dfeClaUrl: string;
    oldhamFamilyHubsUrl: string;
  };
  cinReportingYear: string;
  claReportingYear: string;
  cin: {
    oldham: CinGeoStats;
    northWest: CinGeoStats;
    england: CinGeoStats;
  };
  cinEpisodesWithFactor: number;
  topAssessmentFactors: AssessmentFactorRow[];
  cppAbuseCategories: CppCategoryRow[];
  cla: {
    oldham: ClaGeoStats;
    northWest: ClaGeoStats;
    england: ClaGeoStats;
  };
  claOldhamAgeGroups: ClaAgeRow[];
  claOldhamUascCount: number | null;
  careLeavers19to21: {
    oldham: CareLeaverGeoStats;
    northWest: CareLeaverGeoStats;
    england: CareLeaverGeoStats;
  };
  earlyHelpHubs: EarlyHelpHubSite[];
}

export const OLDHAM_EARLY_HELP_CSC_DATA: OldhamEarlyHelpCscDataset = {
  "sources": {
    "dfeCinUrl": "https://explore-education-statistics.service.gov.uk/find-statistics/characteristics-of-children-in-need/2025",
    "dfeClaUrl": "https://explore-education-statistics.service.gov.uk/find-statistics/children-looked-after-in-england-including-adoptions/2026",
    "oldhamFamilyHubsUrl": "https://www.oldham.gov.uk/familyhubs"
  },
  "cinReportingYear": "2024/25 (at 31 March 2025)",
  "claReportingYear": "2025/26 (at 31 March 2026)",
  "cin": {
    "oldham": {
      "pop0to17": 63310,
      "cinAt31March": 2653,
      "cinRatePer10k": 419.0,
      "cinAnyPointYear": 5697,
      "cinAwaitingAssessment": 430,
      "referrals": 4196,
      "referralsRatePer10k": 662.8,
      "rereferrals": 887,
      "rereferralPct": 21.1,
      "notInNeedStepDown": 634,
      "notInNeedStepDownPct": 15.1,
      "noFurtherAction": 70,
      "noFurtherActionPct": 1.7,
      "section47Enquiries": 1846,
      "icpcs": 543,
      "cppAt31March": 441,
      "cppRatePer10k": 69.7,
      "cppStarted": 489,
      "cppEnded": 555
    },
    "northWest": {
      "pop0to17": 1609165,
      "cinAt31March": 62450,
      "cinRatePer10k": 388.1,
      "cinAnyPointYear": 106870,
      "cinAwaitingAssessment": 1470,
      "referrals": 86120,
      "referralsRatePer10k": 535.2,
      "rereferrals": 18730,
      "rereferralPct": 21.7,
      "notInNeedStepDown": 23620,
      "notInNeedStepDownPct": 27.4,
      "noFurtherAction": 4420,
      "noFurtherActionPct": 5.1,
      "section47Enquiries": 36060,
      "icpcs": 11770,
      "cppAt31March": 8280,
      "cppRatePer10k": 51.5,
      "cppStarted": 10150,
      "cppEnded": 9660
    },
    "england": {
      "pop0to17": 12024697,
      "cinAt31March": 402400,
      "cinRatePer10k": 334.6,
      "cinAnyPointYear": 704430,
      "cinAwaitingAssessment": 16290,
      "referrals": 632830,
      "referralsRatePer10k": 526.3,
      "rereferrals": 142900,
      "rereferralPct": 22.6,
      "notInNeedStepDown": 194620,
      "notInNeedStepDownPct": 30.8,
      "noFurtherAction": 41340,
      "noFurtherActionPct": 6.5,
      "section47Enquiries": 230590,
      "icpcs": 72100,
      "cppAt31March": 49420,
      "cppRatePer10k": 41.1,
      "cppStarted": 61840,
      "cppEnded": 62300
    }
  },
  "cinEpisodesWithFactor": 4368,
  "topAssessmentFactors": [
    {
      "id": "domestic_abuse_parent",
      "label": "Domestic abuse (parent)",
      "count": 1625,
      "pctOfAssessed": 37.2
    },
    {
      "id": "mental_health_parent",
      "label": "Mental health (parent)",
      "count": 1465,
      "pctOfAssessed": 33.5
    },
    {
      "id": "emotional_abuse",
      "label": "Emotional abuse",
      "count": 1155,
      "pctOfAssessed": 26.4
    },
    {
      "id": "physical_abuse_adult",
      "label": "Physical abuse (adult on child)",
      "count": 935,
      "pctOfAssessed": 21.4
    },
    {
      "id": "alcohol_parent",
      "label": "Alcohol misuse (parent)",
      "count": 659,
      "pctOfAssessed": 15.1
    },
    {
      "id": "drug_parent",
      "label": "Drug misuse (parent)",
      "count": 631,
      "pctOfAssessed": 14.4
    },
    {
      "id": "neglect",
      "label": "Neglect",
      "count": 619,
      "pctOfAssessed": 14.2
    },
    {
      "id": "domestic_abuse_child",
      "label": "Domestic abuse (child)",
      "count": 521,
      "pctOfAssessed": 11.9
    },
    {
      "id": "mental_health_child",
      "label": "Mental health (child)",
      "count": 508,
      "pctOfAssessed": 11.6
    },
    {
      "id": "learning_disability_child",
      "label": "Learning disability (child)",
      "count": 457,
      "pctOfAssessed": 10.5
    },
    {
      "id": "going_missing",
      "label": "Going missing",
      "count": 363,
      "pctOfAssessed": 8.3
    },
    {
      "id": "socially_unacceptable",
      "label": "Socially unacceptable behaviour",
      "count": 347,
      "pctOfAssessed": 7.9
    },
    {
      "id": "drug_child",
      "label": "Drug misuse (child)",
      "count": 208,
      "pctOfAssessed": 4.8
    },
    {
      "id": "self_harm",
      "label": "Self-harm",
      "count": 132,
      "pctOfAssessed": 3.0
    },
    {
      "id": "young_carer",
      "label": "Young carer",
      "count": 113,
      "pctOfAssessed": 2.6
    },
    {
      "id": "cce",
      "label": "Child criminal exploitation (CCE)",
      "count": 106,
      "pctOfAssessed": 2.4
    },
    {
      "id": "cse",
      "label": "Child sexual exploitation (CSE)",
      "count": 42,
      "pctOfAssessed": 1.0
    }
  ],
  "cppAbuseCategories": [
    {
      "id": "emotional",
      "label": "Emotional abuse",
      "count": 255
    },
    {
      "id": "neglect",
      "label": "Neglect",
      "count": 133
    },
    {
      "id": "sexual",
      "label": "Sexual abuse",
      "count": 18
    },
    {
      "id": "multiple",
      "label": "Multiple categories",
      "count": 18
    },
    {
      "id": "physical",
      "label": "Physical abuse",
      "count": 17
    }
  ],
  "cla": {
    "oldham": {
      "claCeased": 193,
      "pop0to17": 63211,
      "claAt31": 622,
      "claRatePer10k": 98,
      "claStarted": 231
    },
    "northWest": {
      "claCeased": 4900,
      "pop0to17": 1607494,
      "claAt31": 14670,
      "claRatePer10k": 91,
      "claStarted": 4930
    },
    "england": {
      "claCeased": 32990,
      "pop0to17": 11957603,
      "claAt31": 82910,
      "claRatePer10k": 69,
      "claStarted": 33790
    }
  },
  "claOldhamAgeGroups": [
    {
      "label": "1 to 4 years",
      "count": 88,
      "pct": 14
    },
    {
      "label": "10 to 15 years",
      "count": 251,
      "pct": 40
    },
    {
      "label": "16 years and over",
      "count": 122,
      "pct": 20
    },
    {
      "label": "5 to 9 years",
      "count": 134,
      "pct": 22
    },
    {
      "label": "Under 1 year",
      "count": 27,
      "pct": 4
    }
  ],
  "claOldhamUascCount": 25,
  "careLeavers19to21": {
    "oldham": {
      "total": 224,
      "inTouchPct": 100,
      "suitableAccomPct": 95,
      "eetPct": 50,
      "neetPct": 50
    },
    "northWest": {
      "total": 6210,
      "inTouchPct": 96,
      "suitableAccomPct": 92,
      "eetPct": 54,
      "neetPct": 42
    },
    "england": {
      "total": 40850,
      "inTouchPct": 93,
      "suitableAccomPct": 89,
      "eetPct": 54,
      "neetPct": 40
    }
  },
  "earlyHelpHubs": [
    {
      "id": "fh-beever",
      "name": "Beever Family Hub",
      "hubType": "family_hub",
      "district": "Central",
      "wardName": "St Mary's",
      "address": "Moorby Street, Oldham, OL1 3QU",
      "postcode": "OL1 3QU",
      "lat": 53.5488,
      "lng": -2.1049,
      "notes": "Oldham Best Start Family Hub & Early Help access base serving Central Oldham."
    },
    {
      "id": "fh-stanley-road",
      "name": "Stanley Road Family Hub",
      "hubType": "family_hub",
      "district": "West",
      "wardName": "Chadderton South",
      "address": "Derby Street, Chadderton, Oldham, OL9 7HX",
      "postcode": "OL9 7HX",
      "lat": 53.5335,
      "lng": -2.1387,
      "notes": "Oldham Best Start Family Hub & Early Help access base serving West / Chadderton."
    },
    {
      "id": "fh-medlock-vale",
      "name": "Medlock Vale Family Hub",
      "hubType": "family_hub",
      "district": "South",
      "wardName": "Medlock Vale",
      "address": "Hathershaw Lane, Oldham, OL8 2JP",
      "postcode": "OL8 2JP",
      "lat": 53.5269,
      "lng": -2.1086,
      "notes": "Oldham Best Start Family Hub & Early Help access base serving South / Hathershaw & Fitton Hill."
    },
    {
      "id": "fh-spring-meadows",
      "name": "Spring Meadows Family Hub",
      "hubType": "family_hub",
      "district": "East",
      "wardName": "Waterhead",
      "address": "246 Huddersfield Road, Oldham, OL4 2RB",
      "postcode": "OL4 2RB",
      "lat": 53.5446,
      "lng": -2.0837,
      "notes": "Oldham Best Start Family Hub & Early Help access base serving East Oldham & Waterhead."
    },
    {
      "id": "fh-shaw-crompton",
      "name": "Shaw & Crompton Family Hub",
      "hubType": "family_hub",
      "district": "North",
      "wardName": "Shaw",
      "address": "High Street, Shaw, Oldham, OL2 8RF",
      "postcode": "OL2 8RF",
      "lat": 53.5772,
      "lng": -2.0928,
      "notes": "Oldham Best Start Family Hub & Early Help access base serving North / Shaw & Crompton."
    },
    {
      "id": "eh-chadderton-wellbeing",
      "name": "Chadderton Wellbeing Centre (District Hub)",
      "hubType": "district_hub",
      "district": "West",
      "wardName": "Chadderton Central",
      "address": "Burnley Street, Chadderton, Oldham, OL9 0JW",
      "postcode": "OL9 0JW",
      "lat": 53.5453,
      "lng": -2.1426,
      "notes": "District Community Hub co-locating library, council services & early help signposting."
    },
    {
      "id": "eh-failsworth-town-hall",
      "name": "Failsworth Town Hall (District Hub)",
      "hubType": "district_hub",
      "district": "South",
      "wardName": "Failsworth West",
      "address": "Oldham Road, Failsworth, M35 0FJ",
      "postcode": "M35 0FJ",
      "lat": 53.5105,
      "lng": -2.1592,
      "notes": "District Community Hub & Family Help drop-in location serving Failsworth & Hollinwood."
    },
    {
      "id": "eh-royton-town-hall",
      "name": "Royton Town Hall (District Hub)",
      "hubType": "district_hub",
      "district": "North",
      "wardName": "Royton South",
      "address": "Rochdale Road, Royton, Oldham, OL2 6QG",
      "postcode": "OL2 6QG",
      "lat": 53.5656,
      "lng": -2.1211,
      "notes": "District Community Hub & Early Help partner base serving Royton North & South."
    },
    {
      "id": "eh-mash-civic",
      "name": "Oldham MASH & Early Help Front Door (Spindles / Civic)",
      "hubType": "front_door",
      "district": "Central",
      "wardName": "Coldhurst",
      "address": "Spindles / West Street, Oldham, OL1 1NL",
      "postcode": "OL1 1NL",
      "lat": 53.5425,
      "lng": -2.1149,
      "notes": "Multi-Agency Safeguarding Hub (MASH) & Children's Social Care / Early Help front door."
    }
  ]
};

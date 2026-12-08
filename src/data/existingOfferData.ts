import type { LatLngPoint } from './oldhamBoundary';
import {
  MASTER_MATRIX_OUTREACH_RECORDS,
  MASTER_MATRIX_PINNED_RECORDS,
  MASTER_MATRIX_VENUES,
} from './existingOfferMatrixData';

export const EXISTING_OFFER_CHECKED_DATE = '7 Dec 2026';
export const EXISTING_OFFER_SUBTITLE = 'Oldham Young Futures Existing Offers';
export const EXISTING_OFFER_SCOPE_NOTE =
  'Updated 7 Dec 2026: 185 curated youth offers across 95 verified venues (146 pinned offers) plus 39 borough-wide, online, outreach, multi-venue, and confidential/unconfirmed-venue services. Map pins use verified Oldham postcode/park coordinates; confirm live times with providers.';

export type ExistingOfferCategory =
  | 'Council youth'
  | 'School-based'
  | 'Family support'
  | 'Voluntary and community'
  | 'Arts and culture'
  | 'Leisure'
  | 'Health'
  | 'Employment'
  | 'Housing'
  | 'Faith'
  | 'School and college';

export type OfferGroupCode =
  | 'G01'
  | 'G02'
  | 'G03'
  | 'G04'
  | 'G05'
  | 'G06'
  | 'G07'
  | 'G08'
  | 'G09'
  | 'G10'
  | 'G11'
  | 'G12';

export type OfferDcmsPillarId =
  | 'pillar_1'
  | 'pillar_2'
  | 'pillar_3'
  | 'pillar_4'
  | 'pillar_5';

export interface OfferDcmsPillarMeta {
  id: OfferDcmsPillarId;
  code: string;
  label: string;
  shortLabel: string;
}

export const OFFER_DCMS_PILLARS: readonly OfferDcmsPillarMeta[] = [
  {
    id: 'pillar_5',
    code: 'P5',
    label: '5. Community, Voluntary & Peer Support',
    shortLabel: '5. Community & Peer',
  },
  {
    id: 'pillar_3',
    code: 'P3',
    label: '3. Education, Employment & Enterprise',
    shortLabel: '3. Education & Work',
  },
  {
    id: 'pillar_4',
    code: 'P4',
    label: '4. Family, Housing & Systems Transformation',
    shortLabel: '4. Family & Housing',
  },
  {
    id: 'pillar_1',
    code: 'P1',
    label: '1. Public Health, Wellbeing & Clinical',
    shortLabel: '1. Health & Clinical',
  },
  {
    id: 'pillar_2',
    code: 'P2',
    label: '2. Safety, Justice & Safeguarding',
    shortLabel: '2. Safety & Justice',
  },
] as const;

export interface ExistingOfferGroupMeta {
  code: OfferGroupCode;
  name: string;
  shortLabel: string;
  supportTier: string;
  dcmsPillarId: OfferDcmsPillarId;
  dcmsPillarLabel: string;
  youthMattersPillar: string;
  baBriefLink: string;
  whatToCollate: string;
  whereToPull: string;
  color: string;
  relatedLayerHint?: string;
}

export const EXISTING_OFFER_MASTER_MATRIX_SOURCE =
  'DCMS Young Futures Hubs Guidance (Sept 2026), Local Landscape Review Part A (NYA Nine Essentials) & Oldham BA Support Brief';

export const EXISTING_OFFER_GROUPS: readonly ExistingOfferGroupMeta[] = [
  {
    code: 'G01',
    name: 'Open-Access Youth Clubs & Youth Centres',
    shortLabel: 'Open-Access Youth Clubs',
    supportTier: '1. Universal (Open Access)',
    dcmsPillarId: 'pillar_5',
    dcmsPillarLabel: '5. Community, Voluntary & Peer Support',
    youthMattersPillar: 'Places to go / Things to do',
    baBriefLink: 'Youth services; Existing youth provision locations',
    whatToCollate:
      'Council youth clubs, Mahdlo Youth Zone, district youth sessions, detached/mobile youth work routes, after-school youth drop-ins (especially 4–6pm weekdays, weekends, school holidays).',
    whereToPull: 'Oldham Youth Service inventory (S1), Mahdlo What’s On (S7), NYA Youth Sector Census.',
    color: '#2563eb',
  },
  {
    code: 'G02',
    name: 'Sports, Gyms, Leisure Centres & Physical Activity',
    shortLabel: 'Sports, Gyms & Leisure',
    supportTier: '1. Universal / 2. Targeted',
    dcmsPillarId: 'pillar_5',
    dcmsPillarLabel: '5. Community, Voluntary & Peer Support',
    youthMattersPillar: 'Things to do / Places to go',
    baBriefLink: 'Existing youth provision; Community facilities',
    whatToCollate:
      'Oldham Active (OCL) leisure centres & junior gyms, boxing/martial arts clubs, grassroots football/cricket/rugby/table tennis, StreetGames / targeted sports diversion, skateparks & MUGAs.',
    whereToPull:
      'Oldham Active (OCL) centres, Oldham Service Directory (S2), Action Together directory (S3), club listings.',
    color: '#059669',
  },
  {
    code: 'G03',
    name: 'Arts, Culture, Libraries & Creative Spaces',
    shortLabel: 'Arts, Culture & Libraries',
    supportTier: '1. Universal (Open Access)',
    dcmsPillarId: 'pillar_5',
    dcmsPillarLabel: '5. Community, Voluntary & Peer Support',
    youthMattersPillar: 'Things to do / Places to go',
    baBriefLink: 'Libraries and community facilities; VCSE youth orgs',
    whatToCollate:
      'Oldham Libraries (12 branches + Homework/ Lego/ teen clubs), Gallery Oldham, Oldham Theatre Workshop, music/media/creative arts projects, museum & heritage youth groups.',
    whereToPull:
      'Oldham Libraries directory, Oldham Theatre Workshop, Cultural Quarter listings, Action Together (S3).',
    color: '#db2777',
  },
  {
    code: 'G04',
    name: 'VCSE, Faith, Uniformed & Grassroots Youth Groups',
    shortLabel: 'VCSE, Faith & Grassroots',
    supportTier: '1. Universal / 2. Early Help',
    dcmsPillarId: 'pillar_5',
    dcmsPillarLabel: '5. Community, Voluntary & Peer Support',
    youthMattersPillar: 'People who care / Community',
    baBriefLink: 'VCSE youth organisations',
    whatToCollate:
      'Faith-based youth outreach (mosques, churches, interfaith), Scouts/Guides/Cadets, grassroots neighbourhood associations, youth social action, volunteering & peer-led groups.',
    whereToPull:
      'Action Together Community Activity Directory (S3 - filter 8–25), Strategic Youth Partnership survey.',
    color: '#7c3aed',
  },
  {
    code: 'G05',
    name: 'Schools, Colleges, AP & Enrichment / HAF',
    shortLabel: 'Schools, Colleges & HAF',
    supportTier: '1. Universal / 2. Targeted',
    dcmsPillarId: 'pillar_3',
    dcmsPillarLabel: '3. Education, Employment & Enterprise',
    youthMattersPillar: 'Places to go / Things to do',
    baBriefLink: 'Schools and colleges; Alternative provision',
    whatToCollate:
      '135 mapped Oldham education sites (Primary, Secondary, Sixth Form, FE College, UCO, PRU/The Grove, Special schools) — specifically tracking after-school community access, enrichment & HAF holiday clubs.',
    whereToPull: 'Pre-loaded in Tab 4 from DfE GIAS (Oldham-education-sites.csv) + Oldham HAF team returns.',
    color: '#4f46e5',
    relatedLayerHint:
      'Full 135-site DfE GIAS footprint is also available in the Education places map layer.',
  },
  {
    code: 'G06',
    name: 'Community Hubs & Best Start Family Hubs',
    shortLabel: 'Community & Family Hubs',
    supportTier: '1. Universal / 2. Early Help',
    dcmsPillarId: 'pillar_4',
    dcmsPillarLabel: '4. Family, Housing & Systems Transformation',
    youthMattersPillar: 'Places to go / People who care',
    baBriefLink: 'Family Hubs; Existing building assets',
    whatToCollate:
      '4 District Community Hubs (Failsworth TH, Chadderton Wellbeing, Royton TH, Gallery Building + East feasibility) and Oldham Best Start Family Hubs footprint (separate youth age offer vs 0–5).',
    whereToPull: 'Community Hub Brief (B2), Oldham Best Start Family Hubs site list (S22), Council Estates.',
    color: '#0284c7',
  },
  {
    code: 'G07',
    name: 'Careers, NEET, Employability & Skills',
    shortLabel: 'Careers, NEET & Skills',
    supportTier: '1. Universal / 2. Targeted / 3. Specialist',
    dcmsPillarId: 'pillar_3',
    dcmsPillarLabel: '3. Education, Employment & Enterprise',
    youthMattersPillar: 'Opportunities to thrive',
    baBriefLink: 'Employability support; NEET levels',
    whatToCollate:
      'Positive Steps career guidance & post-16 transition, Get Oldham Working, DWP Youth Hub / Jobcentre youth offer, work-readiness, apprenticeships & lifelong learning centres.',
    whereToPull: 'Positive Steps, Get Oldham Working, DWP Oldham, Lifelong Learning Centres (pre-seeded in Tabs 2 & 4).',
    color: '#334155',
  },
  {
    code: 'G08',
    name: 'SEND, Inclusion & Neurodiversity Provision',
    shortLabel: 'SEND & Neurodiversity',
    supportTier: '2. Targeted / 3. Specialist',
    dcmsPillarId: 'pillar_4',
    dcmsPillarLabel: '4. Family, Housing & Systems Transformation',
    youthMattersPillar: 'Someone who cares / Inclusion',
    baBriefLink: 'SEND services',
    whatToCollate:
      'Short breaks & inclusive sessions (ages 10–25), POINT (Parents of Oldham In Touch), specialist SEND youth clubs, neurodiversity & sensory-friendly spaces, Preparing for Adulthood.',
    whereToPull: 'Oldham SEND Local Offer directory (S4), POINT, Mahdlo Ability/Inclusion strand (S7).',
    color: '#0d9488',
  },
  {
    code: 'G09',
    name: 'Mental Health, Emotional Wellbeing & Health',
    shortLabel: 'Mental Health & Wellbeing',
    supportTier: '2. Early Help / 3. Specialist Clinical',
    dcmsPillarId: 'pillar_1',
    dcmsPillarLabel: '1. Public Health, Wellbeing & Clinical',
    youthMattersPillar: 'People who care / Wellbeing',
    baBriefLink: 'CAMHS; School nursing; Substance misuse services',
    whatToCollate:
      'TOG Mind youth wellbeing, Kooth, Mental Health Support Teams (MHSTs) in schools, YIACS counselling, School Nursing, sexual health drop-ins, young people’s substance misuse support, NHS CAMHS.',
    whereToPull: 'Public Health, NHS GM / Pennine Care CAMHS, TOG Mind, Oldham Service Directory (S2).',
    color: '#dc2626',
    relatedLayerHint:
      'Additional verified GP, CAMHS, sexual health & recovery clinics are mapped in the Health services layer.',
  },
  {
    code: 'G10',
    name: 'Early Help, Mentoring, Care Experience & Housing',
    shortLabel: 'Early Help, Care & Housing',
    supportTier: '2. Early Help & Targeted Support',
    dcmsPillarId: 'pillar_4',
    dcmsPillarLabel: '4. Family, Housing & Systems Transformation',
    youthMattersPillar: 'People who care',
    baBriefLink: 'Targeted youth support; Early Help; Housing/homelessness',
    whatToCollate:
      'District Early Help / Family Help teams, 1:1 asset-based mentoring, Young Carers service (Positive Steps), Care Leavers offer, youth housing/homelessness advice (e.g. Depaul/council housing).',
    whereToPull: 'Oldham Early Help / Family Help, Positive Steps Young Carers, Leaving Care & Housing Options.',
    color: '#b45309',
  },
  {
    code: 'G11',
    name: 'Youth Justice, Safety & Violence Prevention',
    shortLabel: 'Youth Justice & Safety',
    supportTier: '2. Targeted / 3. Specialist Intensive',
    dcmsPillarId: 'pillar_2',
    dcmsPillarLabel: '2. Safety, Justice & Safeguarding',
    youthMattersPillar: 'Safer communities / People who care',
    baBriefLink: 'Youth Justice Service; Community safety',
    whatToCollate:
      'Oldham Youth Justice Service (Positive Steps), GM VRU / Young Futures Panel diversionary pathways, Turnaround, detached hotspot outreach, contextual safeguarding / MASH links.',
    whereToPull: 'Oldham YJS, Community Safety Partnership, GM VRU / GMP neighbourhood youth leads.',
    color: '#991b1b',
    relatedLayerHint:
      'No G11 records are collated in this first-pass public pack yet — confirm partner-shared routes via Oldham YJS, CSP & GM VRU (keep individual case files with BI).',
  },
  {
    code: 'G12',
    name: 'Youth Voice, Leadership & Participation',
    shortLabel: 'Youth Voice & Leadership',
    supportTier: '1. Universal / Cross-cutting',
    dcmsPillarId: 'pillar_5',
    dcmsPillarLabel: '5. Community, Voluntary & Peer Support',
    youthMattersPillar: 'Voice in decisions',
    baBriefLink: 'Young people’s lived experience',
    whatToCollate:
      'Oldham Youth Council, Make Your Mark, Barrier Breakers, SEND youth forum, Young Health/Safeguarding Champions, peer researchers & co-design panels.',
    whereToPull: 'Oldham Youth Council (S12), Research & Engagement team, Big Oldham Convo / Over to Youth (S11).',
    color: '#0369a1',
  },
] as const;

export const EXISTING_OFFER_GROUPS_BY_CODE: Record<OfferGroupCode, ExistingOfferGroupMeta> =
  EXISTING_OFFER_GROUPS.reduce(
    (acc, group) => {
      acc[group.code] = group;
      return acc;
    },
    {} as Record<OfferGroupCode, ExistingOfferGroupMeta>
  );

export interface ExistingOfferBaGuardrail {
  id: string;
  title: string;
  detail: string;
}

export const EXISTING_OFFER_BA_GUARDRAILS: readonly ExistingOfferBaGuardrail[] = [
  {
    id: 'public-facts-first',
    title: '1. Stick to Public & Partner-Shared Offer Facts First',
    detail:
      'Capture WHAT exists, WHERE it is (venue/postcode/ward/district), WHO runs it, WHO can attend (age, open access vs referral, cost), and WHEN it runs (especially 4–6pm weekdays, weekends, holidays).',
  },
  {
    id: 'separate-offer-vs-bi',
    title: '2. Separate Offer Collation from BI Restricted Data',
    detail:
      'Do NOT chase raw individual-level safeguarding/CAMHS/police case files in this sheet. Leave caseloads, waiting-list snapshots, and disclosure-controlled crime/CSC rates to Business Intelligence (BI).',
  },
  {
    id: 'reference-existing-work',
    title: '3. Reference Existing Work (NYA Rule #1)',
    detail:
      'The Local Landscape Review states: “Start with what you already have — reference evidence rather than reproducing it.” Log whether a row came from Oldham Service Directory, Action Together, DfE GIAS, or Provider Return.',
  },
  {
    id: 'venue-vs-activity',
    title: '4. Distinguish Venue vs Activity',
    detail:
      'A school, gym, or library is a VENUE/ASSET. An after-school boxing session or homework club inside it is an OFFER/SESSION. Keep unverified items marked “Unverified - To Check” rather than guessing.',
  },
] as const;

export interface ExistingOfferResearchNote {
  id: string;
  topic: string;
  detail: string;
}

export const EXISTING_OFFER_RESEARCH_UPDATE_DATE = '7 December 2026';

export const EXISTING_OFFER_RESEARCH_NOTES: readonly ExistingOfferResearchNote[] = [
  {
    id: 'research-update-dec-2026',
    topic: 'Directory update – 7 December 2026',
    detail:
      'Existing Offers directory refreshed with 185 curated youth offers (95 verified pinned venues covering 146 offers + 39 borough-wide, online, outreach, multi-venue, and unconfirmed-venue services), including 35 additional Action Together Oldham community listings across Youth Clubs, Sports & Physical Activity, Arts/Music/Creativity, SEND Clubs & Short Breaks, Scouts/Guides, Holiday Activities, Mental Health, Jobs/Skills, and Family Hubs.',
  },
  {
    id: 'scope-and-inclusion',
    topic: 'Scope and inclusion',
    detail:
      'Focus: ages 10–18, and up to 25 with SEND. Wider-age services included where published range overlaps, or as clearly marked leads where exact ages are missing. Adult provision does not imply guaranteed acceptance, funding or personal care.',
  },
  {
    id: 'verification-status',
    topic: 'Verification status',
    detail:
      '“Public listing checked” means a retrieved public source supports the described offer; it does not confirm operation today, a vacancy, access suitability or a booking. Dated/conflicting and interest-only records require follow-up.',
  },
  {
    id: 'unknown-data-send',
    topic: 'Unknown data and SEND eligibility',
    detail:
      'Blank numeric ages mean no defensible numeric limit was found; “Not published / TBC” means unknown. Universal provision, accessible premises and Local Offer inclusion do not establish specialist support.',
  },
  {
    id: 'geography',
    topic: 'Geography',
    detail:
      'Districts describe venue locality where identifiable, not participant reach. Ward is blank for additions unless verified. Boroughwide can mean multiple venues, online or a borough service with venue pending; it is not evidence of delivery in every ward.',
  },
  {
    id: 'deduplication-counting',
    topic: 'Deduplication and counting',
    detail:
      'Existing umbrella/asset/template rows are retained and new distinct activities/locations cross-referenced to parents where identifiable. Do not sum parent programmes, constituent sessions, libraries or day services as unique providers or places.',
  },
  {
    id: 'timetable-interpretation',
    topic: 'Timetable interpretation',
    detail:
      '4–6pm “Yes” on additions means some weekday overlap with 16:00–18:00, not continuous two-hour coverage. TBC is not No. Times are published examples; term dates, school holidays and bank holidays must be checked.',
  },
  {
    id: 'coverage-gaps',
    topic: 'Coverage and remaining gaps',
    detail:
      'All five districts plus boroughwide/online provision are represented. Stronger detail for council clubs, SEND activities, libraries/arts, sports, community groups and transition; statutory health, housing, youth justice and inherited umbrella entries still need service-level checks.',
  },
  {
    id: 'priority-follow-up',
    topic: 'Priority follow-up',
    detail:
      'Confirm conflicting youth-club and short-break rotas; age-25 eligibility; current fees, referral/funding and vacancies; wheelchair access, travel, personal care, 1:1 staffing and carer attendance. Extend ward-level, rural and evening/weekend mapping.',
  },
  {
    id: 'rollup-caution',
    topic: 'Rollup caution',
    detail:
      'Matrix record counts include umbrellas and unverified leads and are not a sufficiency assessment or unique-provider count. School list is an asset inventory, not 135 confirmed open-access youth offers.',
  },
] as const;

export type ScheduleType = 'programme' | 'opening_hours' | 'appointments';

export const SCHEDULE_TYPE_LABEL: Record<ScheduleType, string> = {
  programme: 'Programme times',
  opening_hours: 'Opening hours',
  appointments: 'Appointments',
};

export interface OfferSourceLink {
  label: string;
  url: string;
}

export type SourceKey =
  | 'Y'
  | 'YO'
  | 'M'
  | 'OTW'
  | 'FA'
  | 'FB'
  | 'FM'
  | 'FL'
  | 'FS'
  | 'FP'
  | 'FT'
  | 'LA'
  | 'LV'
  | 'T'
  | 'N'
  | 'PC'
  | 'PY'
  | 'G'
  | 'H'
  | 'E'
  | 'D'
  | 'C'
  | 'Q'
  | 'HP';

export const EXISTING_OFFER_SOURCES: Record<SourceKey, readonly OfferSourceLink[]> = {
  Y: [
    {
      label: 'Oldham Youth Services',
      url: 'https://www.oldham.gov.uk/homepage/1581/oldham_youth_services',
    },
  ],
  YO: [
    {
      label: 'Oldham Council – Things to do',
      url: 'https://www.oldham.gov.uk/info/100003/about_oldham/3047/things_to_do',
    },
  ],
  M: [
    {
      label: 'Mahdlo membership',
      url: 'https://www.mahdloyz.org/membership/',
    },
    {
      label: 'Opening times',
      url: 'https://www.mahdloyz.org/whats-on/opening-times/',
    },
    {
      label: 'Council listing',
      url: 'https://services.oldham.gov.uk/activity/mahdlo-youth-zone/',
    },
  ],
  OTW: [
    {
      label: 'Oldham Theatre Workshop at Mahdlo',
      url: 'https://www.mahdloyz.org/oldham-theatre-workshop-at-mahdlo/',
    },
  ],
  FA: [
    {
      label: 'Alexandra Family Hub',
      url: 'https://familyhubs.oldham.gov.uk/alexandra-childrens-centre/',
    },
  ],
  FB: [
    {
      label: 'Beever Family Hub',
      url: 'https://familyhubs.oldham.gov.uk/beever-family-hub/',
    },
  ],
  FM: [
    {
      label: 'Medlock Vale Family Hub',
      url: 'https://familyhubs.oldham.gov.uk/medlock-vale-childrens-centre/',
    },
  ],
  FL: [
    {
      label: 'Oldham Library Family Hub',
      url: 'https://familyhubs.oldham.gov.uk/oldham-library-family-hub/',
    },
  ],
  FS: [
    {
      label: 'Shaw and Crompton Family Hub',
      url: 'https://familyhubs.oldham.gov.uk/shaw-and-crompton-childrens-centre/',
    },
  ],
  FP: [
    {
      label: 'Spring Meadows Family Hub',
      url: 'https://familyhubs.oldham.gov.uk/spring-meadows-family-hub/',
    },
  ],
  FT: [
    {
      label: 'Stanley Road Family Hub',
      url: 'https://familyhubs.oldham.gov.uk/stanley-road-family-hub/',
    },
  ],
  LA: [
    {
      label: 'Oldham Active young-person membership',
      url: 'https://www.oldhamactive.co.uk/memberships/young-person-gym-membership-oldham/',
    },
    {
      label: 'Venues directory',
      url: 'https://www.oldhamactive.co.uk/venues/',
    },
    {
      label: 'Addresses & support',
      url: 'https://www.oldhamactive.co.uk/help-support/',
    },
  ],
  LV: [
    {
      label: 'Oldham Active venues',
      url: 'https://www.oldhamactive.co.uk/venues/',
    },
    {
      label: 'Addresses & support',
      url: 'https://www.oldhamactive.co.uk/help-support/',
    },
  ],
  T: [
    {
      label: 'TOGS Mind Take 5',
      url: 'https://www.togsmind.org/youth-in-mind/take-5/',
    },
  ],
  N: [
    {
      label: 'Pennine Care – Oldham CAMHS',
      url: 'https://www.penninecare.nhs.uk/oldhamcamhs',
    },
  ],
  PC: [
    {
      label: 'Positive Steps career guidance',
      url: 'https://positive-steps.org.uk/services/career-guidance/',
    },
    {
      label: 'Contact Positive Steps',
      url: 'https://positive-steps.org.uk/contact-us/',
    },
  ],
  PY: [
    {
      label: 'Oldham Young Carers project',
      url: 'https://www.oldham.gov.uk/info/200244/caring_for_someone/470/young_carers_project',
    },
  ],
  G: [
    {
      label: 'Get Oldham Working',
      url: 'https://www.oldham.gov.uk/gow',
    },
  ],
  H: [
    {
      label: 'Access Oldham / Customer Service Centre',
      url: 'https://www.oldham.gov.uk/info/200609/contact/937/access_oldham',
    },
  ],
  E: [
    {
      label: 'Action Together directory listing',
      url: 'https://www.actiontogether.org.uk/community-activities/community-activity-directory/104910',
    },
  ],
  D: [
    {
      label: 'Action Together directory listing',
      url: 'https://www.actiontogether.org.uk/community-activities/community-activity-directory/132386',
    },
  ],
  C: [
    {
      label: 'Oldham College post-16 SEND listing',
      url: 'https://www.oldham.gov.uk/hsc/services/records/81/773?send=1',
    },
  ],
  Q: [
    {
      label: 'Oldham HAF programme',
      url: 'https://www.oldham.gov.uk/a_to_z/service/541/holiday_activities_and_food_programme_haf',
    },
  ],
  HP: [
    {
      label: 'Homeless England – Depaul UK pathway',
      url: 'https://homeless.org.uk/homeless-england/service/depaul-uk-oldham-young-peoples-pathway/',
    },
  ],
};

export interface ExistingOfferVenue {
  venueId: string;
  name: string;
  postcode: string;
  position: LatLngPoint;
}

export interface ExistingOfferRecord {
  id: string;
  offerId?: string;
  venueId: string;
  provider: string;
  activity: string;
  category: ExistingOfferCategory;
  primaryGroup: OfferGroupCode;
  groups: readonly OfferGroupCode[];
  supportTier?: string;
  sector?: string;
  ageAndEligibility: string;
  scheduleType: ScheduleType;
  sessionOrOpening: string;
  termHolidayPattern: string;
  price: string;
  bookingOrReferral: string;
  accessibility: string;
  verificationStatus?: string;
  baNotes?: string;
  directSourceUrl?: string;
  directSourceLabel?: string;
  sourceKeys: readonly SourceKey[];
  isPublicContactPoint?: boolean;
  checkedDate: string;
}

export interface OutreachReferralRecord {
  id: string;
  offerId?: string;
  provider: string;
  activity: string;
  primaryGroup: OfferGroupCode;
  groups: readonly OfferGroupCode[];
  supportTier?: string;
  sector?: string;
  coverage: string;
  ageAndEligibility: string;
  scheduleType: ScheduleType;
  sessionOrOpening: string;
  termHolidayPattern: string;
  price: string;
  contactOrReferralRoute: string;
  accessibility: string;
  verificationStatus?: string;
  baNotes?: string;
  directSourceUrl?: string;
  directSourceLabel?: string;
  sourceKeys: readonly SourceKey[];
  checkedDate: string;
}

export const EXISTING_OFFER_VENUES: readonly ExistingOfferVenue[] = MASTER_MATRIX_VENUES;

export const EXISTING_OFFER_RECORDS: readonly ExistingOfferRecord[] = MASTER_MATRIX_PINNED_RECORDS;

export const EXISTING_OFFER_OUTREACH_RECORDS: readonly OutreachReferralRecord[] =
  MASTER_MATRIX_OUTREACH_RECORDS;

export const EXISTING_OFFER_CATEGORIES: readonly ExistingOfferCategory[] = [
  'Council youth',
  'School-based',
  'Family support',
  'Voluntary and community',
  'Arts and culture',
  'Leisure',
  'Health',
  'Employment',
  'Housing',
  'Faith',
  'School and college',
] as const;

export const EXISTING_OFFER_VENUES_BY_ID: Record<string, ExistingOfferVenue> =
  EXISTING_OFFER_VENUES.reduce(
    (acc, venue) => {
      acc[venue.venueId] = venue;
      return acc;
    },
    {} as Record<string, ExistingOfferVenue>
  );

export function getOfferSourceLinks(
  sourceKeys: readonly SourceKey[],
  directSourceUrl?: string,
  directSourceLabel?: string
): OfferSourceLink[] {
  const seen = new Set<string>();
  const links: OfferSourceLink[] = [];
  if (directSourceUrl && directSourceUrl.trim()) {
    const url = directSourceUrl.trim();
    seen.add(url);
    links.push({
      label: directSourceLabel?.trim() || 'Published source',
      url,
    });
  }
  for (const key of sourceKeys) {
    const entries = EXISTING_OFFER_SOURCES[key] ?? [];
    for (const entry of entries) {
      if (!seen.has(entry.url)) {
        seen.add(entry.url);
        links.push(entry);
      }
    }
  }
  return links;
}

export interface ExistingOfferVenueWithOffers {
  venue: ExistingOfferVenue;
  offers: ExistingOfferRecord[];
  categories: ExistingOfferCategory[];
  groupCodes: OfferGroupCode[];
  hasPublicContactPoint: boolean;
}

export interface ExistingOfferGroupCountSummary {
  code: OfferGroupCode;
  pinnedVenues: number;
  pinnedOffers: number;
  outreachCount: number;
  totalRecords: number;
}

function recordMatchesGroups(
  primaryGroup: OfferGroupCode,
  groups: readonly OfferGroupCode[],
  selectedGroups: readonly OfferGroupCode[],
  primaryGroupOnly: boolean
): boolean {
  if (selectedGroups.length === 0) return true;
  if (primaryGroupOnly) {
    return selectedGroups.includes(primaryGroup);
  }
  return groups.some((g) => selectedGroups.includes(g));
}

function recordMatchesPillar(
  primaryGroup: OfferGroupCode,
  groups: readonly OfferGroupCode[],
  pillarFilter: OfferDcmsPillarId | 'all',
  primaryGroupOnly: boolean
): boolean {
  if (pillarFilter === 'all') return true;
  if (primaryGroupOnly) {
    return EXISTING_OFFER_GROUPS_BY_CODE[primaryGroup].dcmsPillarId === pillarFilter;
  }
  return groups.some((g) => EXISTING_OFFER_GROUPS_BY_CODE[g].dcmsPillarId === pillarFilter);
}

function offerMatchesSearch(offer: ExistingOfferRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const venue = EXISTING_OFFER_VENUES_BY_ID[offer.venueId];
  const groupText = offer.groups
    .map((code) => `${code} ${EXISTING_OFFER_GROUPS_BY_CODE[code].name}`)
    .join(' ');
  const haystack = [
    offer.offerId ?? '',
    venue?.name ?? '',
    venue?.postcode ?? '',
    offer.provider,
    offer.activity,
    offer.category,
    groupText,
    offer.ageAndEligibility,
    offer.sessionOrOpening,
    offer.verificationStatus ?? '',
    offer.baNotes ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(normalizedQuery);
}

function outreachMatchesSearch(record: OutreachReferralRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const groupText = record.groups
    .map((code) => `${code} ${EXISTING_OFFER_GROUPS_BY_CODE[code].name}`)
    .join(' ');
  const haystack = [
    record.offerId ?? '',
    record.provider,
    record.activity,
    record.coverage,
    groupText,
    record.ageAndEligibility,
    record.sessionOrOpening,
    record.contactOrReferralRoute,
    record.verificationStatus ?? '',
    record.baNotes ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(normalizedQuery);
}

export function getFilteredExistingOfferVenues(
  category: ExistingOfferCategory | 'all',
  searchQuery: string,
  selectedGroups: readonly OfferGroupCode[] = [],
  pillarFilter: OfferDcmsPillarId | 'all' = 'all',
  primaryGroupOnly = false
): {
  venues: ExistingOfferVenueWithOffers[];
  totalOffers: number;
  outreachRecords: OutreachReferralRecord[];
} {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingOffers = EXISTING_OFFER_RECORDS.filter((offer) => {
    if (category !== 'all' && offer.category !== category) {
      return false;
    }
    if (!recordMatchesPillar(offer.primaryGroup, offer.groups, pillarFilter, primaryGroupOnly)) {
      return false;
    }
    if (!recordMatchesGroups(offer.primaryGroup, offer.groups, selectedGroups, primaryGroupOnly)) {
      return false;
    }
    return offerMatchesSearch(offer, normalizedQuery);
  });

  const matchingOutreach = EXISTING_OFFER_OUTREACH_RECORDS.filter((record) => {
    if (!recordMatchesPillar(record.primaryGroup, record.groups, pillarFilter, primaryGroupOnly)) {
      return false;
    }
    if (
      !recordMatchesGroups(record.primaryGroup, record.groups, selectedGroups, primaryGroupOnly)
    ) {
      return false;
    }
    return outreachMatchesSearch(record, normalizedQuery);
  });

  const grouped = new Map<string, ExistingOfferRecord[]>();
  for (const offer of matchingOffers) {
    const list = grouped.get(offer.venueId);
    if (list) {
      list.push(offer);
    } else {
      grouped.set(offer.venueId, [offer]);
    }
  }

  const venues: ExistingOfferVenueWithOffers[] = [];
  for (const venue of EXISTING_OFFER_VENUES) {
    const offers = grouped.get(venue.venueId);
    if (!offers || offers.length === 0) continue;
    const categorySet = Array.from(new Set(offers.map((o) => o.category)));
    const groupSet = Array.from(
      new Set(
        offers.flatMap((o) => (primaryGroupOnly ? [o.primaryGroup] : o.groups))
      )
    ).sort();
    venues.push({
      venue,
      offers,
      categories: categorySet,
      groupCodes: groupSet,
      hasPublicContactPoint: offers.some((o) => Boolean(o.isPublicContactPoint)),
    });
  }

  return {
    venues,
    totalOffers: matchingOffers.length,
    outreachRecords: matchingOutreach,
  };
}

export function getExistingOfferGroupCounts(
  category: ExistingOfferCategory | 'all' = 'all',
  searchQuery = '',
  primaryGroupOnly = false
): Record<OfferGroupCode, ExistingOfferGroupCountSummary> {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const baseOffers = EXISTING_OFFER_RECORDS.filter((offer) => {
    if (category !== 'all' && offer.category !== category) return false;
    return offerMatchesSearch(offer, normalizedQuery);
  });
  const baseOutreach = EXISTING_OFFER_OUTREACH_RECORDS.filter((record) =>
    outreachMatchesSearch(record, normalizedQuery)
  );

  const result = {} as Record<OfferGroupCode, ExistingOfferGroupCountSummary>;

  for (const group of EXISTING_OFFER_GROUPS) {
    const venueIds = new Set<string>();
    let pinnedOffers = 0;
    for (const offer of baseOffers) {
      const matches = primaryGroupOnly
        ? offer.primaryGroup === group.code
        : offer.groups.includes(group.code);
      if (matches) {
        pinnedOffers += 1;
        venueIds.add(offer.venueId);
      }
    }
    let outreachCount = 0;
    for (const record of baseOutreach) {
      const matches = primaryGroupOnly
        ? record.primaryGroup === group.code
        : record.groups.includes(group.code);
      if (matches) {
        outreachCount += 1;
      }
    }
    result[group.code] = {
      code: group.code,
      pinnedVenues: venueIds.size,
      pinnedOffers,
      outreachCount,
      totalRecords: pinnedOffers + outreachCount,
    };
  }

  return result;
}

export function getExistingOfferCategoryCounts(): Record<ExistingOfferCategory, number> {
  const counts = {} as Record<ExistingOfferCategory, number>;
  for (const cat of EXISTING_OFFER_CATEGORIES) {
    counts[cat] = 0;
  }
  for (const offer of EXISTING_OFFER_RECORDS) {
    counts[offer.category] = (counts[offer.category] ?? 0) + 1;
  }
  return counts;
}

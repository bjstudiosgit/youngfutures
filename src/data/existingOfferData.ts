import type { LatLngPoint } from './oldhamBoundary';

export const EXISTING_OFFER_CHECKED_DATE = '26 Nov 2026';
export const EXISTING_OFFER_SUBTITLE = 'Published offer · Web checked 26 Nov 2026';
export const EXISTING_OFFER_SCOPE_NOTE =
  'First pass covering published records for internal planning. Map pins use approximate UK postcode positions, not entrance coordinates.';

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
  venueId: string;
  provider: string;
  activity: string;
  category: ExistingOfferCategory;
  ageAndEligibility: string;
  scheduleType: ScheduleType;
  sessionOrOpening: string;
  termHolidayPattern: string;
  price: string;
  bookingOrReferral: string;
  accessibility: string;
  sourceKeys: readonly SourceKey[];
  isPublicContactPoint?: boolean;
  checkedDate: string;
}

export interface OutreachReferralRecord {
  id: string;
  provider: string;
  activity: string;
  coverage: string;
  ageAndEligibility: string;
  scheduleType: ScheduleType;
  sessionOrOpening: string;
  termHolidayPattern: string;
  price: string;
  contactOrReferralRoute: string;
  accessibility: string;
  sourceKeys: readonly SourceKey[];
  checkedDate: string;
}

export const EXISTING_OFFER_VENUES: readonly ExistingOfferVenue[] = [
  {
    venueId: 'royton-town-hall',
    name: 'Royton Town Hall',
    postcode: 'OL2 5BE',
    position: { lat: 53.5566, lng: -2.1263 },
  },
  {
    venueId: 'shaw-youth',
    name: '1 Newtown Street, Shaw',
    postcode: 'OL2 8NX',
    position: { lat: 53.5763, lng: -2.0934 },
  },
  {
    venueId: 'alt-cafe',
    name: 'Alt Community Café, Cherry Avenue',
    postcode: 'OL8 2HS',
    position: { lat: 53.526268, lng: -2.086017 },
  },
  {
    venueId: 'roc-academy',
    name: 'E-ACT Royton and Crompton Academy, Blackshaw Lane',
    postcode: 'OL2 6NT',
    position: { lat: 53.5669, lng: -2.1067 },
  },
  {
    venueId: 'broadfield',
    name: 'Broadfield Primary School, Goddard Street',
    postcode: 'OL8 1LH',
    position: { lat: 53.532602, lng: -2.110636 },
  },
  {
    venueId: 'park-hub',
    name: 'The Park Community Hub, Limeside',
    postcode: 'OL8 3SH',
    position: { lat: 53.518636, lng: -2.12728 },
  },
  {
    venueId: 'failsworth-campus',
    name: 'Failsworth School and Sports Centre campus, Brierley Avenue',
    postcode: 'M35 9HA',
    position: { lat: 53.507693, lng: -2.146336 },
  },
  {
    venueId: 'sholver-centre',
    name: 'Sholver Community Centre',
    postcode: 'OL1 4NT',
    position: { lat: 53.565123, lng: -2.074454 },
  },
  {
    venueId: 'mahdlo',
    name: 'Mahdlo Youth Zone, Egerton Street',
    postcode: 'OL1 3SE',
    position: { lat: 53.543641, lng: -2.109714 },
  },
  {
    venueId: 'alexandra-family',
    name: 'Alexandra Family Hub, Wildmoor Avenue',
    postcode: 'OL4 5PU',
    position: { lat: 53.5316, lng: -2.0686 },
  },
  {
    venueId: 'beever-family',
    name: 'Beever Family Hub, Beever Primary School grounds, Moorby Street',
    postcode: 'OL1 3QU',
    position: { lat: 53.547466, lng: -2.103898 },
  },
  {
    venueId: 'medlock-family',
    name: 'Medlock Vale Family Hub, Honeywell Centre grounds, Hadfield Street',
    postcode: 'OL8 3BP',
    position: { lat: 53.527657, lng: -2.112448 },
  },
  {
    venueId: 'oldham-library',
    name: 'Oldham Library, Greaves Street',
    postcode: 'OL1 1AL',
    position: { lat: 53.54018, lng: -2.109252 },
  },
  {
    venueId: 'shaw-family',
    name: 'Shaw and Crompton Family Hub, High Street, Shaw',
    postcode: 'OL2 8RF',
    position: { lat: 53.575013, lng: -2.095599 },
  },
  {
    venueId: 'spring-family',
    name: 'Spring Meadows Family Hub, Littlemoor Primary School grounds, Leamington Street',
    postcode: 'OL4 2RN',
    position: { lat: 53.548992, lng: -2.08404 },
  },
  {
    venueId: 'stanley-family',
    name: 'Stanley Road Family Hub, Stanley Road Primary School grounds, Derby Street',
    postcode: 'OL9 7HX',
    position: { lat: 53.529183, lng: -2.139893 },
  },
  {
    venueId: 'oldham-leisure',
    name: 'Oldham Leisure Centre, Middleton Road',
    postcode: 'OL9 6AF',
    position: { lat: 53.541222, lng: -2.119319 },
  },
  {
    venueId: 'royton-leisure',
    name: 'Royton Leisure Centre, Byron Street',
    postcode: 'OL2 6QZ',
    position: { lat: 53.5673, lng: -2.1206 },
  },
  {
    venueId: 'saddleworth-leisure',
    name: 'Saddleworth Pool and Leisure Centre, Station Road, Uppermill',
    postcode: 'OL3 6HQ',
    position: { lat: 53.547754, lng: -2.002978 },
  },
  {
    venueId: 'chadderton-leisure',
    name: 'Chadderton Wellbeing Centre, Burnley Street',
    postcode: 'OL9 0JW',
    position: { lat: 53.547625, lng: -2.141568 },
  },
  {
    venueId: 'radclyffe',
    name: 'Radclyffe Athletics Centre, Hunt Lane',
    postcode: 'OL9 0LS',
    position: { lat: 53.545345, lng: -2.153633 },
  },
  {
    venueId: 'togs',
    name: 'TOGS Mind, 19–25 Union Street',
    postcode: 'OL1 1HA',
    position: { lat: 53.539833, lng: -2.115604 },
  },
  {
    venueId: 'camhs',
    name: 'Parklands House, Royal Oldham Hospital, Rochdale Road',
    postcode: 'OL1 2JH',
    position: { lat: 53.553966, lng: -2.120668 },
  },
  {
    venueId: 'medtia',
    name: 'Medtia Place, 80 Union Street',
    postcode: 'OL1 1DJ',
    position: { lat: 53.540287, lng: -2.110474 },
  },
  {
    venueId: 'first-place',
    name: 'First Place, 22 Union Street',
    postcode: 'OL1 1BE',
    position: { lat: 53.5396, lng: -2.1145 },
  },
  {
    venueId: 'spindles',
    name: 'Oldham Customer Service Centre, Spindles Shopping Centre',
    postcode: 'OL1 1HD',
    position: { lat: 53.5411, lng: -2.1149 },
  },
  {
    venueId: 'eic',
    name: 'European Islamic Centre, 79 Manchester Road',
    postcode: 'OL8 4LN',
    position: { lat: 53.528704, lng: -2.134551 },
  },
  {
    venueId: 'uppermill-civic',
    name: 'Uppermill Civic Hall',
    postcode: 'OL3 6AE',
    position: { lat: 53.54779, lng: -2.004246 },
  },
  {
    venueId: 'oldham-college',
    name: 'Oldham College, Rochdale Road',
    postcode: 'OL9 6AA',
    position: { lat: 53.542642, lng: -2.119957 },
  },
] as const;

export const EXISTING_OFFER_RECORDS: readonly ExistingOfferRecord[] = [
  // 1–8: Oldham Youth Service sessions (defaults expanded)
  {
    id: 'oys-royton-youth-club',
    venueId: 'royton-town-hall',
    provider: 'Oldham Youth Service',
    activity: 'Royton Youth Club',
    category: 'Council youth',
    ageAndEligibility: 'Ages 11–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Monday 18:00–20:00',
    termHolidayPattern: 'Weekly as published; term and holiday dates to confirm',
    price: 'Free',
    bookingOrReferral: 'Open access without booking',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oys-shaw-youth-club',
    venueId: 'shaw-youth',
    provider: 'Oldham Youth Service',
    activity: 'Shaw Youth Club',
    category: 'Council youth',
    ageAndEligibility: 'Ages 11–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Tuesday 18:00–20:00',
    termHolidayPattern: 'Weekly as published; term and holiday dates to confirm',
    price: 'Free',
    bookingOrReferral: 'Open access without booking',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oys-alt-youth-club',
    venueId: 'alt-cafe',
    provider: 'Oldham Youth Service',
    activity: 'Alt Youth Club',
    category: 'Council youth',
    ageAndEligibility: 'Ages 11–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Wednesday 18:00–20:00',
    termHolidayPattern: 'Weekly as published; term and holiday dates to confirm',
    price: 'Free',
    bookingOrReferral: 'Open access without booking',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oys-the-hub',
    venueId: 'roc-academy',
    provider: 'Oldham Youth Service',
    activity: 'The Hub',
    category: 'School-based',
    ageAndEligibility: 'Ages 11–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Wednesday 15:00–16:30',
    termHolidayPattern: 'Weekly as published; term and holiday dates to confirm',
    price: 'Free',
    bookingOrReferral: 'Open access without booking',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oys-hathershaw-sports',
    venueId: 'broadfield',
    provider: 'Oldham Youth Service',
    activity: 'Hathershaw Sports',
    category: 'School-based',
    ageAndEligibility: 'Ages 11–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Thursday 15:30–17:30',
    termHolidayPattern: 'Weekly as published; term and holiday dates to confirm',
    price: 'Free',
    bookingOrReferral: 'Open access without booking',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oys-limeside-youth-club',
    venueId: 'park-hub',
    provider: 'Oldham Youth Service',
    activity: 'Limeside Youth Club',
    category: 'Council youth',
    ageAndEligibility: 'Ages 11–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Thursday 18:00–20:00',
    termHolidayPattern: 'Weekly as published; term and holiday dates to confirm',
    price: 'Free',
    bookingOrReferral: 'Open access without booking',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oys-failsworth-muga',
    venueId: 'failsworth-campus',
    provider: 'Oldham Youth Service',
    activity: 'Failsworth Youth Session, school MUGA',
    category: 'School-based',
    ageAndEligibility: 'Ages 11–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Friday 18:00–20:00',
    termHolidayPattern: 'Weekly as published; term and holiday dates to confirm',
    price: 'Free',
    bookingOrReferral: 'Open access without booking',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oys-sholver-youth-club',
    venueId: 'sholver-centre',
    provider: 'Oldham Youth Service',
    activity: 'Sholver Youth Club',
    category: 'Council youth',
    ageAndEligibility: 'Ages 11–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Friday 18:30–20:30',
    termHolidayPattern: 'Weekly as published; term and holiday dates to confirm',
    price: 'Free',
    bookingOrReferral: 'Open access without booking',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },

  // 9–15: Oldham Best Start Family Hubs (defaults expanded; hours are centre opening only)
  {
    id: 'fh-alexandra',
    venueId: 'alexandra-family',
    provider: 'Oldham Best Start Family Hubs',
    activity: 'Family information, advice and onward support',
    category: 'Family support',
    ageAndEligibility:
      'Programme-level family advice covers ages 0–19, up to 25 with additional needs; individual activity ages vary',
    scheduleType: 'opening_hours',
    sessionOrOpening: 'Centre opening hours: Mon–Fri 09:00–17:00',
    termHolidayPattern: 'Use linked local activity calendar for session dates; holiday dates to confirm',
    price: 'To confirm per activity',
    bookingOrReferral: 'Check linked local activity calendar or contact hub',
    accessibility: 'To confirm per activity',
    sourceKeys: ['FA'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'fh-beever',
    venueId: 'beever-family',
    provider: 'Oldham Best Start Family Hubs',
    activity: 'Family information, advice and onward support',
    category: 'Family support',
    ageAndEligibility:
      'Programme-level family advice covers ages 0–19, up to 25 with additional needs; individual activity ages vary',
    scheduleType: 'opening_hours',
    sessionOrOpening: 'Centre opening hours: Mon–Fri 09:00–17:00',
    termHolidayPattern: 'Use linked local activity calendar for session dates; holiday dates to confirm',
    price: 'To confirm per activity',
    bookingOrReferral: 'Check linked local activity calendar or contact hub',
    accessibility: 'To confirm per activity',
    sourceKeys: ['FB'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'fh-medlock',
    venueId: 'medlock-family',
    provider: 'Oldham Best Start Family Hubs',
    activity: 'Family information, advice and onward support',
    category: 'Family support',
    ageAndEligibility:
      'Programme-level family advice covers ages 0–19, up to 25 with additional needs; individual activity ages vary',
    scheduleType: 'opening_hours',
    sessionOrOpening: 'Centre opening hours: Mon–Fri 09:00–17:00',
    termHolidayPattern: 'Use linked local activity calendar for session dates; holiday dates to confirm',
    price: 'To confirm per activity',
    bookingOrReferral: 'Check linked local activity calendar or contact hub',
    accessibility: 'To confirm per activity',
    sourceKeys: ['FM'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'fh-oldham-library',
    venueId: 'oldham-library',
    provider: 'Oldham Best Start Family Hubs',
    activity: 'Family information, advice and onward support',
    category: 'Family support',
    ageAndEligibility:
      'Programme-level family advice covers ages 0–19, up to 25 with additional needs; individual activity ages vary',
    scheduleType: 'opening_hours',
    sessionOrOpening: 'Centre opening hours: Mon–Thu 09:00–19:00; Fri–Sat 09:00–17:00',
    termHolidayPattern: 'Use linked local activity calendar for session dates; holiday dates to confirm',
    price: 'To confirm per activity',
    bookingOrReferral: 'Check linked local activity calendar or contact hub',
    accessibility: 'To confirm per activity',
    sourceKeys: ['FL'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'fh-shaw',
    venueId: 'shaw-family',
    provider: 'Oldham Best Start Family Hubs',
    activity: 'Family information, advice and onward support',
    category: 'Family support',
    ageAndEligibility:
      'Programme-level family advice covers ages 0–19, up to 25 with additional needs; individual activity ages vary',
    scheduleType: 'opening_hours',
    sessionOrOpening: 'Centre opening hours: Mon–Fri 09:00–17:00',
    termHolidayPattern: 'Use linked local activity calendar for session dates; holiday dates to confirm',
    price: 'To confirm per activity',
    bookingOrReferral: 'Check linked local activity calendar or contact hub',
    accessibility: 'To confirm per activity',
    sourceKeys: ['FS'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'fh-spring',
    venueId: 'spring-family',
    provider: 'Oldham Best Start Family Hubs',
    activity: 'Family information, advice and onward support',
    category: 'Family support',
    ageAndEligibility:
      'Programme-level family advice covers ages 0–19, up to 25 with additional needs; individual activity ages vary',
    scheduleType: 'opening_hours',
    sessionOrOpening: 'Centre opening hours: Mon–Fri 09:00–17:00',
    termHolidayPattern: 'Use linked local activity calendar for session dates; holiday dates to confirm',
    price: 'To confirm per activity',
    bookingOrReferral: 'Check linked local activity calendar or contact hub',
    accessibility: 'To confirm per activity',
    sourceKeys: ['FP'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'fh-stanley',
    venueId: 'stanley-family',
    provider: 'Oldham Best Start Family Hubs',
    activity: 'Family information, advice and onward support',
    category: 'Family support',
    ageAndEligibility:
      'Programme-level family advice covers ages 0–19, up to 25 with additional needs; individual activity ages vary',
    scheduleType: 'opening_hours',
    sessionOrOpening: 'Centre opening hours: Mon–Fri 09:00–17:00',
    termHolidayPattern: 'Use linked local activity calendar for session dates; holiday dates to confirm',
    price: 'To confirm per activity',
    bookingOrReferral: 'Check linked local activity calendar or contact hub',
    accessibility: 'To confirm per activity',
    sourceKeys: ['FT'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },

  // 16–33: Remaining published offer records
  {
    id: 'mahdlo-zones',
    venueId: 'mahdlo',
    provider: 'Mahdlo Youth Zone',
    activity: 'Junior and Senior Zones, sport, arts and youth work',
    category: 'Voluntary and community',
    ageAndEligibility: 'Ages 8–19; up to 25 with additional needs',
    scheduleType: 'programme',
    sessionOrOpening: 'Open seven days; consult session timetable',
    termHolidayPattern: 'Provider describes year-round opening',
    price: '£5 annual membership plus 50p per visit',
    bookingOrReferral: 'Become a member; check which zone applies',
    accessibility: 'Additional needs offer available; venue adjustments to confirm',
    sourceKeys: ['M'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'mahdlo-otw-create-company',
    venueId: 'mahdlo',
    provider: 'Oldham Theatre Workshop and Mahdlo',
    activity: 'Create as a Company',
    category: 'Arts and culture',
    ageAndEligibility: 'Ages 11+',
    scheduleType: 'programme',
    sessionOrOpening: 'Mondays 16:30–18:30 from 28 September 2026',
    termHolidayPattern: '11-week autumn course; breaks to confirm',
    price: '£5 for the full course',
    bookingOrReferral: 'Separately booked in advance via programme page',
    accessibility: 'Confirm adjustments with provider',
    sourceKeys: ['OTW'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'mahdlo-otw-performance-lab',
    venueId: 'mahdlo',
    provider: 'Oldham Theatre Workshop and Mahdlo',
    activity: 'Performance Lab',
    category: 'Arts and culture',
    ageAndEligibility: 'Ages 13–19; up to 25 with a disability',
    scheduleType: 'programme',
    sessionOrOpening: 'Mondays 19:00–21:00 from 28 September 2026',
    termHolidayPattern: '11-week autumn course; breaks to confirm',
    price: '£5 for the full course',
    bookingOrReferral: 'Separately booked in advance via programme page',
    accessibility: 'Confirm adjustments with provider',
    sourceKeys: ['OTW'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'mahdlo-otw-show-makers',
    venueId: 'mahdlo',
    provider: 'Oldham Theatre Workshop and Mahdlo',
    activity: 'Mahdlo Show Makers',
    category: 'Arts and culture',
    ageAndEligibility: 'Ages 8–13',
    scheduleType: 'programme',
    sessionOrOpening: 'Tuesdays 17:30–19:30 from 29 September 2026',
    termHolidayPattern: '11-week autumn course; breaks to confirm',
    price: '£5 for the full course',
    bookingOrReferral: 'Separately booked in advance via programme page',
    accessibility: 'Confirm adjustments with provider',
    sourceKeys: ['OTW'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oa-oldham-leisure',
    venueId: 'oldham-leisure',
    provider: 'Oldham Active',
    activity: 'Young-person gym, swim and fitness',
    category: 'Leisure',
    ageAndEligibility: 'Membership ages 13–18; age-specific access rules',
    scheduleType: 'programme',
    sessionOrOpening: 'Use venue timetable',
    termHolidayPattern: 'Check bank holidays and holiday timetable',
    price: 'Membership from £19 per month',
    bookingOrReferral: 'Sign up and complete induction; under-16s need parent or guardian',
    accessibility: 'To confirm by activity',
    sourceKeys: ['LA'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oa-royton-leisure',
    venueId: 'royton-leisure',
    provider: 'Oldham Active',
    activity: 'Young-person gym, swim and fitness',
    category: 'Leisure',
    ageAndEligibility: 'Membership ages 13–18; age-specific access rules',
    scheduleType: 'programme',
    sessionOrOpening: 'Use venue timetable',
    termHolidayPattern: 'Check bank holidays and holiday timetable',
    price: 'Membership from £19 per month',
    bookingOrReferral: 'Sign up and complete induction; under-16s need parent or guardian',
    accessibility: 'To confirm by activity',
    sourceKeys: ['LA'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oa-saddleworth-leisure',
    venueId: 'saddleworth-leisure',
    provider: 'Oldham Active',
    activity: 'Young-person gym, swim and fitness',
    category: 'Leisure',
    ageAndEligibility: 'Membership ages 13–18; age-specific access rules',
    scheduleType: 'programme',
    sessionOrOpening: 'Use venue timetable',
    termHolidayPattern: 'Check bank holidays and holiday timetable',
    price: 'Membership from £19 per month',
    bookingOrReferral: 'Sign up and complete induction; under-16s need parent or guardian',
    accessibility: 'To confirm by activity',
    sourceKeys: ['LA'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oa-chadderton-leisure',
    venueId: 'chadderton-leisure',
    provider: 'Oldham Active',
    activity: 'Young-person gym, swim and fitness',
    category: 'Leisure',
    ageAndEligibility: 'Membership ages 13–18; age-specific access rules',
    scheduleType: 'programme',
    sessionOrOpening: 'Use venue timetable',
    termHolidayPattern: 'Check bank holidays and holiday timetable',
    price: 'Membership from £19 per month',
    bookingOrReferral: 'Sign up and complete induction; under-16s need parent or guardian',
    accessibility: 'To confirm by activity',
    sourceKeys: ['LA'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oa-failsworth-campus',
    venueId: 'failsworth-campus',
    provider: 'Oldham Active',
    activity: 'Failsworth Sports Centre gym, swim and fitness',
    category: 'Leisure',
    ageAndEligibility: 'Membership ages 13–18; age-specific access rules',
    scheduleType: 'programme',
    sessionOrOpening: 'Use venue timetable',
    termHolidayPattern: 'Check bank holidays and holiday timetable',
    price: 'Membership from £19 per month',
    bookingOrReferral: 'Sign up and complete induction; under-16s need parent or guardian',
    accessibility: 'To confirm by activity',
    sourceKeys: ['LA'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oa-radclyffe',
    venueId: 'radclyffe',
    provider: 'Oldham Active',
    activity: 'Athletics track and field',
    category: 'Leisure',
    ageAndEligibility: 'Session-specific age and eligibility',
    scheduleType: 'programme',
    sessionOrOpening: 'Check venue or club timetable',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    bookingOrReferral: 'Check venue or club access details',
    accessibility: 'To confirm',
    sourceKeys: ['LV'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'togs-take-5',
    venueId: 'togs',
    provider: 'TOGS Mind',
    activity: 'Take 5 wellbeing hub',
    category: 'Health',
    ageAndEligibility: 'Ages 8–18; under-13s accompanied at drop-in',
    scheduleType: 'opening_hours',
    sessionOrOpening: 'Hub Mon–Thu 15:00–20:00; assessment drop-in Thursday, arrive by 19:00',
    termHolidayPattern: 'Holiday changes to confirm',
    price: 'To confirm',
    bookingOrReferral: 'Start with Thursday drop-in assessment',
    accessibility: 'To confirm',
    sourceKeys: ['T'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'camhs-oldham',
    venueId: 'camhs',
    provider: 'Pennine Care NHS Foundation Trust',
    activity: 'Oldham CAMHS',
    category: 'Health',
    ageAndEligibility: 'Up to age 18',
    scheduleType: 'appointments',
    sessionOrOpening: 'Most appointments Mon–Fri 09:00–17:00',
    termHolidayPattern: 'Appointment-based',
    price: 'NHS service',
    bookingOrReferral: 'Professional referrals accepted; self-referral from age 13',
    accessibility: 'Provider lists parking; other adjustments to confirm',
    sourceKeys: ['N'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'ps-careers',
    venueId: 'medtia',
    provider: 'Positive Steps',
    activity: 'Careers guidance and transition support',
    category: 'Employment',
    ageAndEligibility: 'Young people; up to 25 if NEET with an EHCP, per service criteria',
    scheduleType: 'appointments',
    sessionOrOpening: 'Contact to arrange appointment',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    bookingOrReferral: 'Contact Positive Steps for route and appointment',
    accessibility: 'To confirm',
    sourceKeys: ['PC'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'ps-young-carers',
    venueId: 'medtia',
    provider: 'Positive Steps',
    activity: 'Oldham Young Carers project',
    category: 'Voluntary and community',
    ageAndEligibility: 'Ages 8–18 with caring responsibilities',
    scheduleType: 'appointments',
    sessionOrOpening: 'Contact for respite activity venues and times',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    bookingOrReferral: 'Contact project; this pin is its public contact point',
    accessibility: 'To confirm',
    sourceKeys: ['PY'],
    isPublicContactPoint: true,
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'gow-youth',
    venueId: 'first-place',
    provider: 'Get Oldham Working, Oldham Council',
    activity: 'GOW Youth, careers and employability',
    category: 'Employment',
    ageAndEligibility: 'Ages 16–25 including care leavers',
    scheduleType: 'appointments',
    sessionOrOpening: 'Contact for appointment',
    termHolidayPattern: 'To confirm',
    price: 'Free',
    bookingOrReferral: 'Contact Get Oldham Working',
    accessibility: 'To confirm',
    sourceKeys: ['G'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'spindles-housing-advice',
    venueId: 'spindles',
    provider: 'Oldham Council and Oldham Advice Service',
    activity: 'Housing advice and signposting',
    category: 'Housing',
    ageAndEligibility: 'General public contact point; includes families and young people seeking advice',
    scheduleType: 'opening_hours',
    sessionOrOpening:
      'Customer Service Centre Mon–Fri 09:00–17:00; first Wednesday monthly opens at 10:00',
    termHolidayPattern: 'Bank holidays to confirm',
    price: 'Free advice',
    bookingOrReferral:
      'Contact the advice service or ask at Customer Service Centre; youth pathway listed below',
    accessibility: 'Venue arrangements to confirm',
    sourceKeys: ['H'],
    isPublicContactPoint: true,
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'eic-youth-club',
    venueId: 'eic',
    provider: 'European Islamic Centre',
    activity: 'Youth Club',
    category: 'Faith',
    ageAndEligibility: 'Age limits to confirm',
    scheduleType: 'programme',
    sessionOrOpening:
      'Directory lists Friday 17:00–18:00 for students and Saturday 12:00–13:00 for non-students; reconfirm with provider',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    bookingOrReferral: 'Contact centre',
    accessibility: 'To confirm',
    sourceKeys: ['E'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'sj-dance-saddleworth',
    venueId: 'uppermill-civic',
    provider: 'SJ Dance Academy',
    activity: 'Saddleworth street dance',
    category: 'Arts and culture',
    ageAndEligibility: 'Ages 5–18 in separate classes',
    scheduleType: 'programme',
    sessionOrOpening:
      'Wed 17:00–18:00 ages 12–18; Thu 16:45–17:15 ages 5–7 and 18:45–19:45 ages 7–12',
    termHolidayPattern: 'Weekly; term and holiday dates to confirm',
    price: '£3–£5 per directory',
    bookingOrReferral: 'Contact SJ Dance Academy',
    accessibility: 'Directory lists disability and language accessibility; confirm specific needs',
    sourceKeys: ['D'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'oldham-college-send',
    venueId: 'oldham-college',
    provider: 'Oldham College',
    activity: 'Personalised post-16 SEND courses',
    category: 'School and college',
    ageAndEligibility: '16+; admissions criteria apply',
    scheduleType: 'programme',
    sessionOrOpening: 'Course timetable via college',
    termHolidayPattern: 'Academic calendar via college',
    price: 'To confirm',
    bookingOrReferral: 'Contact admissions or SEND team',
    accessibility: 'SEND provision; individual adjustments to confirm',
    sourceKeys: ['C'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
] as const;

export const EXISTING_OFFER_OUTREACH_RECORDS: readonly OutreachReferralRecord[] = [
  {
    id: 'outreach-detached-youth',
    provider: 'Oldham Youth Service',
    activity: 'Detached youth work',
    coverage: 'Borough outreach (unpinned)',
    ageAndEligibility: 'To confirm',
    scheduleType: 'programme',
    sessionOrOpening: 'To confirm',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    contactOrReferralRoute: 'Contact Oldham Youth Service',
    accessibility: 'To confirm',
    sourceKeys: ['Y', 'YO'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'outreach-barrier-breakers',
    provider: 'Oldham Youth Service',
    activity: 'Barrier Breakers',
    coverage: 'Borough-wide targeted group (unpinned)',
    ageAndEligibility: 'Ages 11–21 with additional needs or disabilities',
    scheduleType: 'programme',
    sessionOrOpening: 'Monday 18:00–20:00',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    contactOrReferralRoute: 'Contact Oldham Youth Service before attending',
    accessibility: 'Targeted additional needs/disabilities group; venue details to confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'outreach-man-project',
    provider: 'Oldham Youth Service',
    activity: 'MAN Project',
    coverage: 'Targeted youth group (venue on contact, unpinned)',
    ageAndEligibility: 'Contact Youth Service for eligibility',
    scheduleType: 'programme',
    sessionOrOpening: 'Monday 18:00–20:00',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    contactOrReferralRoute: 'Contact Oldham Youth Service for eligibility and venue',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'outreach-lgbtqia',
    provider: 'Oldham Youth Service',
    activity: 'LGBTQIA+ Group',
    coverage: 'Targeted youth group (unpinned)',
    ageAndEligibility: 'Ages 13–18',
    scheduleType: 'programme',
    sessionOrOpening: 'Tuesday 18:00–20:00',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    contactOrReferralRoute: 'Contact Oldham Youth Service before attending',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'outreach-youth-council',
    provider: 'Oldham Youth Service',
    activity: 'Oldham Youth Council',
    coverage: 'Borough-wide elected youth voice (unpinned)',
    ageAndEligibility: 'Ages 11–21; up to 25 with additional needs or care experience (elected members)',
    scheduleType: 'programme',
    sessionOrOpening: 'Wednesday 18:00–20:30',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    contactOrReferralRoute: 'Elected members via Oldham Youth Service',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'outreach-that-thursday-thing',
    provider: 'Oldham Youth Service',
    activity: 'That Thursday Thing',
    coverage: 'Targeted care-experienced group (unpinned)',
    ageAndEligibility: 'Care-experienced young people ages 11–21',
    scheduleType: 'programme',
    sessionOrOpening: 'Thursday 15:30–17:30',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    contactOrReferralRoute: 'Contact Oldham Youth Service before attending',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'outreach-autism-youth-club',
    provider: 'Oldham Youth Service',
    activity: 'Autism Youth Club',
    coverage: 'Targeted youth group (unpinned)',
    ageAndEligibility: 'To confirm (contact before attending)',
    scheduleType: 'programme',
    sessionOrOpening: 'Thursday 18:00–20:00',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    contactOrReferralRoute: 'Contact Oldham Youth Service before attending',
    accessibility: 'To confirm',
    sourceKeys: ['Y'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'outreach-haf',
    provider: 'Oldham Council',
    activity: 'Holiday Activities and Food (HAF)',
    coverage: 'Borough-wide school holiday programme (locations via booking link, unpinned)',
    ageAndEligibility: 'Ages 5–16 with benefits-related free school meals',
    scheduleType: 'programme',
    sessionOrOpening: 'Free school-holiday slots; session locations and dates via council booking link',
    termHolidayPattern: 'School holidays',
    price: 'Free school-holiday slots for eligible children',
    contactOrReferralRoute: 'Book via Oldham Council HAF booking link',
    accessibility: 'To confirm by provider',
    sourceKeys: ['Q'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
  {
    id: 'outreach-depaul-pathway',
    provider: 'Depaul UK',
    activity: 'Oldham Young People’s Pathway',
    coverage: 'Borough pathway (no private accommodation locations pinned)',
    ageAndEligibility: 'Young single people aged 16–25 needing homelessness support',
    scheduleType: 'appointments',
    sessionOrOpening: 'To confirm (referral pathway)',
    termHolidayPattern: 'To confirm',
    price: 'To confirm',
    contactOrReferralRoute: 'Referrals via Oldham Housing Options and Central Access Point',
    accessibility: 'To confirm',
    sourceKeys: ['HP'],
    checkedDate: EXISTING_OFFER_CHECKED_DATE,
  },
] as const;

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

export function getOfferSourceLinks(sourceKeys: readonly SourceKey[]): OfferSourceLink[] {
  const seen = new Set<string>();
  const links: OfferSourceLink[] = [];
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
  hasPublicContactPoint: boolean;
}

export function getFilteredExistingOfferVenues(
  category: ExistingOfferCategory | 'all',
  searchQuery: string
): {
  venues: ExistingOfferVenueWithOffers[];
  totalOffers: number;
} {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingOffers = EXISTING_OFFER_RECORDS.filter((offer) => {
    if (category !== 'all' && offer.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const venue = EXISTING_OFFER_VENUES_BY_ID[offer.venueId];
    const haystack = [
      venue?.name ?? '',
      venue?.postcode ?? '',
      offer.provider,
      offer.activity,
      offer.category,
      offer.ageAndEligibility,
      offer.sessionOrOpening,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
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
    venues.push({
      venue,
      offers,
      categories: categorySet,
      hasPublicContactPoint: offers.some((o) => Boolean(o.isPublicContactPoint)),
    });
  }

  return {
    venues,
    totalOffers: matchingOffers.length,
  };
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

/**
 * Official Oldham Libraries Network Dataset (R062 — Community & Neighbourhood Assets).
 *
 * Verified directly against Oldham Council Heritage, Libraries & Arts (hla.oldham.gov.uk/libraries/local-libraries/)
 * and live HLA Tribe Events API (hla.oldham.gov.uk/wp-json/tribe/events/v1/events), December 2026.
 * Coordinates verified via ONS Postcodes.io & OpenStreetMap against ONS May 2024 Oldham ward boundaries.
 */

import type { DistrictName } from '../lib/populationMetrics';

export type LibraryTier = 'central' | 'hub_branch' | 'community_branch';
export type LibraryStatus = 'open' | 'temp_relocated';
export type LibraryAccessStatus = 'step_free' | 'steps_only';
export type LibraryFilterMode =
  | 'all'
  | 'youth_activities'
  | 'evening_open'
  | 'step_free'
  | 'central_hubs';

export interface LibraryOpeningSlot {
  days: string;
  hours: string;
}

export interface OldhamLibraryBranch {
  id: string;
  name: string;
  shortName: string;
  tier: LibraryTier;
  status: LibraryStatus;
  statusNote?: string;
  address: string;
  postcode: string;
  permanentAddress?: string;
  permanentPostcode?: string;
  lat: number;
  lng: number;
  wardCode: string;
  wardName: string;
  district: DistrictName;
  phone: string;
  email: string;
  officialUrl: string;
  openingHoursSummary: string;
  openingSchedule: LibraryOpeningSlot[];
  weeklyHours: number;
  openWeekdayEvening: boolean;
  openSaturday: boolean;
  accessStatus: LibraryAccessStatus;
  accessibilityNote: string;
  hasYouthClub: boolean;
  youthActivities: string[];
  familyAndDigitalActivities: string[];
  digitalOffer: string[];
  offerMatrixRef: string;
}

export interface OldhamLibrariesDataset {
  sourceTitle: string;
  sourceUrl: string;
  digitalOfferUrl: string;
  checkedDate: string;
  totalBranches: number;
  centralCount: number;
  districtBranchCount: number;
  branches: OldhamLibraryBranch[];
}

const SHARED_DIGITAL_OFFER = [
  'Free Wi-Fi & public PCs',
  'Device lending',
  'Greater Manchester / National Databank SIMs',
  'Free eBooks & eAudiobooks (BorrowBox)',
];

export const OLDHAM_LIBRARIES_DATA: OldhamLibrariesDataset = {
  sourceTitle: 'Oldham Council Heritage, Libraries & Arts (hla.oldham.gov.uk)',
  sourceUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/',
  digitalOfferUrl: 'https://hla.oldham.gov.uk/libraries/digital-offer/',
  checkedDate: 'Dec 2026',
  totalBranches: 12,
  centralCount: 1,
  districtBranchCount: 11,
  branches: [
    {
      id: 'lib-oldham-central',
      name: 'Oldham Library and Lifelong Learning Centre',
      shortName: 'Oldham Central Library',
      tier: 'central',
      status: 'open',
      address: 'Cultural Quarter, Greaves Street, Oldham',
      postcode: 'OL1 1AL',
      lat: 53.54018,
      lng: -2.109252,
      wardCode: 'E05014650',
      wardName: 'Coldhurst',
      district: 'Central',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/oldham_library/',
      openingHoursSummary: 'Mon–Thu 9am–9.30pm (Express 8–9.30pm) · Fri–Sat 9am–5pm',
      openingSchedule: [
        { days: 'Mon–Thu', hours: '9:00am – 9:30pm (Express self-service 8:00–9:30pm, last entry 9:15pm)' },
        { days: 'Friday', hours: '9:00am – 5:00pm' },
        { days: 'Saturday', hours: '9:00am – 5:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 66,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote:
        'Wheelchair access & lifts to upper floors, induction hearing loops at reception & performance space, accessible Sensory Room',
      hasYouthClub: true,
      youthActivities: [
        'Children’s Reading Group (Mon 5:30–7pm)',
        'Live@thelibrary family theatre (incl. Relaxed & BSL shows)',
        'Study space & late Express PC access (until 9:30pm Mon–Thu)',
      ],
      familyAndDigitalActivities: [
        'Oldham Library Family Hub',
        'Bounce & Rhyme (Fri 10am)',
        'Bedtime Stories (5:30–6:30pm)',
        'Digital Confidence & Digital Drop-In',
        'Sexual Health Drop-in Clinic & With You in Mind',
      ],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-010 (Central Library)',
    },
    {
      id: 'lib-chadderton',
      name: 'Chadderton Library and Wellbeing Centre',
      shortName: 'Chadderton Library',
      tier: 'hub_branch',
      status: 'open',
      address: 'Burnley Street, Chadderton, Oldham',
      postcode: 'OL9 0JW',
      lat: 53.547625,
      lng: -2.141568,
      wardCode: 'E05014647',
      wardName: 'Chadderton Central',
      district: 'West',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/chadderton_library/',
      openingHoursSummary: 'Mon–Thu 9am–8pm · Fri–Sat 9am–5pm',
      openingSchedule: [
        { days: 'Mon–Thu', hours: '9:00am – 8:00pm' },
        { days: 'Fri–Sat', hours: '9:00am – 5:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 60,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Level access to ground floor with lift to mezzanine floor',
      hasYouthClub: false,
      youthActivities: ['After-school study space & public PCs (open until 8pm Mon–Thu)'],
      familyAndDigitalActivities: [
        'Bounce & Rhyme (Tue 1:30–2:30pm)',
        'NHS Baby Clinic (Tue 1:30–3:30pm)',
        'Digital Confidence & Online Basics',
        'English Conversation & Citizens Advice drop-in',
      ],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-crompton',
      name: 'Crompton Library',
      shortName: 'Crompton Library (Shaw)',
      tier: 'hub_branch',
      status: 'open',
      address: 'Farrow Street East, Shaw, Oldham',
      postcode: 'OL2 8QY',
      lat: 53.576271,
      lng: -2.095723,
      wardCode: 'E05014661',
      wardName: 'Shaw',
      district: 'North',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/crompton_library/',
      openingHoursSummary: 'Mon–Thu 9am–7pm · Fri 9am–5pm · Sat 9.30am–1pm',
      openingSchedule: [
        { days: 'Mon–Thu', hours: '9:00am – 7:00pm' },
        { days: 'Friday', hours: '9:00am – 5:00pm' },
        { days: 'Saturday', hours: '9:30am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 51.5,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Level access; public PCs with screen reading & magnification software',
      hasYouthClub: false,
      youthActivities: ['After-school study space & PCs (open until 7pm Mon–Thu)'],
      familyAndDigitalActivities: ['Bounce & Rhyme', 'Citizens Advice drop-in'],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-failsworth',
      name: 'Failsworth Library',
      shortName: 'Failsworth Library',
      tier: 'hub_branch',
      status: 'open',
      address: 'Oldham Road, Failsworth (Town Hall building)',
      postcode: 'M35 0FJ',
      lat: 53.510385,
      lng: -2.158417,
      wardCode: 'E05014653',
      wardName: 'Failsworth West',
      district: 'South',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/failsworth_library/',
      openingHoursSummary: 'Mon–Thu 9am–7pm · Fri 9am–5pm · Sat 9.30am–1pm',
      openingSchedule: [
        { days: 'Mon–Thu', hours: '9:00am – 7:00pm' },
        { days: 'Friday', hours: '9:00am – 5:00pm' },
        { days: 'Saturday', hours: '9:30am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 51.5,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Fully accessible through the front door',
      hasYouthClub: true,
      youthActivities: [
        'Lego Club (Young People & Families, Sat 10:30am–12pm)',
        'After-school study space & PCs (until 7pm Mon–Thu)',
      ],
      familyAndDigitalActivities: [
        'Bounce & Rhyme (Wed 1:30–2:30pm)',
        'Little Reads (Fri 10–10:30am)',
        'Digital Confidence & Digital Drop-In',
        'Citizens Advice drop-in',
      ],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-lees',
      name: 'Lees Library Community Hub',
      shortName: 'Lees Library Hub',
      tier: 'hub_branch',
      status: 'open',
      address: 'Thomas Street, Lees, Oldham',
      postcode: 'OL4 5DA',
      lat: 53.536812,
      lng: -2.071885,
      wardCode: 'E05014660',
      wardName: 'Saddleworth West & Lees',
      district: 'East',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/lees_library/',
      openingHoursSummary: 'Mon–Thu 9am–7pm · Fri 9am–5pm · Sat 9.30am–1pm',
      openingSchedule: [
        { days: 'Mon–Thu', hours: '9:00am – 7:00pm' },
        { days: 'Friday', hours: '9:00am – 5:00pm' },
        { days: 'Saturday', hours: '9:30am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 51.5,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Level access to all areas of the building',
      hasYouthClub: true,
      youthActivities: [
        'Bricks and Books LEGO Club (Thu 4:00–5:30pm)',
        'After-school study space & PCs (until 7pm Mon–Thu)',
      ],
      familyAndDigitalActivities: [
        'Bounce & Rhyme (Mon 10am & Wed 2pm)',
        'Seasonal Storytime',
        'Citizens Advice & Health Walks',
      ],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-uppermill',
      name: 'Uppermill Library',
      shortName: 'Uppermill Library',
      tier: 'hub_branch',
      status: 'open',
      address: 'St. Chad’s, High Street, Uppermill',
      postcode: 'OL3 6AP',
      lat: 53.548428,
      lng: -2.00574,
      wardCode: 'E05014659',
      wardName: 'Saddleworth South',
      district: 'East',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/uppermill_library/',
      openingHoursSummary: 'Mon–Thu 9am–7pm · Fri 9am–5pm · Sat 9.30am–1pm',
      openingSchedule: [
        { days: 'Mon–Thu', hours: '9:00am – 7:00pm' },
        { days: 'Friday', hours: '9:00am – 5:00pm' },
        { days: 'Saturday', hours: '9:30am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 51.5,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Accessible access through the main front door',
      hasYouthClub: false,
      youthActivities: ['After-school study space & PCs (until 7pm Mon–Thu)'],
      familyAndDigitalActivities: [
        'Bounce & Rhyme (Tue 10am & Thu 2pm)',
        'Chat & Choose (all ages)',
      ],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-fitton-hill',
      name: 'Fitton Hill Library',
      shortName: 'Fitton Hill Library',
      tier: 'community_branch',
      status: 'open',
      address: 'Fitton Hill Neighbourhood Centre, Fircroft Road',
      postcode: 'OL8 2QD',
      lat: 53.520126,
      lng: -2.100755,
      wardCode: 'E05014655',
      wardName: 'Medlock Vale',
      district: 'South',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/fitton_hill_library/',
      openingHoursSummary: 'Tue 2–5pm · Wed–Thu 2–7pm · Fri–Sat 9.30am–1pm',
      openingSchedule: [
        { days: 'Monday', hours: 'Closed' },
        { days: 'Tuesday', hours: '2:00pm – 5:00pm' },
        { days: 'Wed–Thu', hours: '2:00pm – 7:00pm' },
        { days: 'Fri–Sat', hours: '9:30am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 20,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Fully accessible through the front door and level access throughout',
      hasYouthClub: true,
      youthActivities: [
        'Game On! (Young People & Families, Wed/Thu 5:30–6:30pm & Sat 10am–12pm)',
        'Lego Club (Young People & Families, Thu 3:30–5:00pm)',
      ],
      familyAndDigitalActivities: [
        'Bounce & Rhyme (Fri 10–11am)',
        'Digital Confidence (Wed 2:30–3:30pm)',
      ],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-greenfield',
      name: 'Greenfield Library',
      shortName: 'Greenfield Library',
      tier: 'community_branch',
      status: 'open',
      address: 'Chew Vale, Greenfield, Oldham',
      postcode: 'OL3 7EQ',
      lat: 53.535683,
      lng: -2.007035,
      wardCode: 'E05014659',
      wardName: 'Saddleworth South',
      district: 'East',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/greenfield_library/',
      openingHoursSummary: 'Tue 2–5pm · Wed–Thu 2–7pm · Fri–Sat 9.30am–1pm',
      openingSchedule: [
        { days: 'Monday', hours: 'Closed' },
        { days: 'Tuesday', hours: '2:00pm – 5:00pm' },
        { days: 'Wed–Thu', hours: '2:00pm – 7:00pm' },
        { days: 'Fri–Sat', hours: '9:30am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 20,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Ramped access to main door',
      hasYouthClub: false,
      youthActivities: ['After-school study space & PCs (Wed–Thu until 7pm)'],
      familyAndDigitalActivities: ['Bounce & Rhyme (Fri 10–11am)', 'Chat & Choose'],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-limehurst',
      name: 'Limehurst Library',
      shortName: 'Limehurst Library',
      tier: 'community_branch',
      status: 'open',
      address: 'St. Chad’s Centre, Lime Green Parade, Limehurst',
      postcode: 'OL8 3HH',
      lat: 53.515239,
      lng: -2.126787,
      wardCode: 'E05014654',
      wardName: 'Hollinwood',
      district: 'South',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/limehurst_library/',
      openingHoursSummary: 'Tue 2–5pm · Wed–Thu 2–7pm · Fri–Sat 9.30am–1pm',
      openingSchedule: [
        { days: 'Monday', hours: 'Closed' },
        { days: 'Tuesday', hours: '2:00pm – 5:00pm' },
        { days: 'Wed–Thu', hours: '2:00pm – 7:00pm' },
        { days: 'Fri–Sat', hours: '9:30am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 20,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Stairs or a fully accessible lift',
      hasYouthClub: true,
      youthActivities: [
        'Lego Club (Young People & Families, Wed 3:30–5:00pm)',
        'Family Craft & Board Game Session (Thu 3:30–5:00pm)',
      ],
      familyAndDigitalActivities: ['Digital Confidence (Thu 2:00–3:30pm)'],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-northmoor',
      name: 'Northmoor Library',
      shortName: 'Northmoor Library',
      tier: 'community_branch',
      status: 'open',
      address: 'Chadderton Way, Oldham',
      postcode: 'OL9 6DH',
      lat: 53.546925,
      lng: -2.123938,
      wardCode: 'E05014650',
      wardName: 'Coldhurst',
      district: 'Central',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/northmoor_library/',
      openingHoursSummary: 'Tue 2–5pm · Wed–Thu 2–7pm · Fri–Sat 9.30am–1pm',
      openingSchedule: [
        { days: 'Monday', hours: 'Closed' },
        { days: 'Tuesday', hours: '2:00pm – 5:00pm' },
        { days: 'Wed–Thu', hours: '2:00pm – 7:00pm' },
        { days: 'Fri–Sat', hours: '9:30am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 20,
      openWeekdayEvening: true,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Ramped access to front door',
      hasYouthClub: true,
      youthActivities: [
        'Lego Club (Young People & Families, Wed 3:30–5:00pm)',
        'After-school study space & PCs (Wed–Thu until 7pm)',
      ],
      familyAndDigitalActivities: [
        'Stay & Play (Thu 2:30–3:30pm)',
        'Digital Confidence (Fri 10:00–11:30am)',
      ],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-delph',
      name: 'Delph Library',
      shortName: 'Delph Library',
      tier: 'community_branch',
      status: 'open',
      address: 'Millgate, Delph, Oldham',
      postcode: 'OL3 5JG',
      lat: 53.56669,
      lng: -2.02285,
      wardCode: 'E05014658',
      wardName: 'Saddleworth North',
      district: 'East',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/delph_library/',
      openingHoursSummary: 'Tue–Thu 2–5pm · Fri–Sat 10am–1pm (No evening hours)',
      openingSchedule: [
        { days: 'Monday', hours: 'Closed' },
        { days: 'Tue–Thu', hours: '2:00pm – 5:00pm' },
        { days: 'Fri–Sat', hours: '10:00am – 1:00pm' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 15,
      openWeekdayEvening: false,
      openSaturday: true,
      accessStatus: 'steps_only',
      accessibilityNote: 'Steps to main entrance (only Oldham library without step-free access)',
      hasYouthClub: false,
      youthActivities: ['No regular scheduled youth session currently listed on HLA calendar'],
      familyAndDigitalActivities: ['Free Wi-Fi, public PCs & device lending'],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
    {
      id: 'lib-royton',
      name: 'Royton Library (Temp: Downey House)',
      shortName: 'Royton Library (Temp)',
      tier: 'hub_branch',
      status: 'temp_relocated',
      statusNote:
        'Main building on Rochdale Road (OL2 6QG) temporarily closed from 24 Aug for essential building works. Temporary service open at Downey House, Church Street (OL2 5JS) from 19 Oct.',
      address: 'Temporary: Downey House, Church Street, Royton',
      postcode: 'OL2 5JS',
      permanentAddress: 'Rochdale Road, Royton',
      permanentPostcode: 'OL2 6QG',
      lat: 53.564871,
      lng: -2.127222,
      wardCode: 'E05014656',
      wardName: 'Royton North',
      district: 'North',
      phone: '0161 770 8000',
      email: 'galleryoldham@oldham.gov.uk',
      officialUrl: 'https://hla.oldham.gov.uk/libraries/local-libraries/royton_library/',
      openingHoursSummary: 'Temp hours: Mon 9am–5pm · Sat 9.30am–1pm (Downey House)',
      openingSchedule: [
        { days: 'Monday', hours: '9:00am – 5:00pm (Temporary service at Downey House)' },
        { days: 'Tue–Fri', hours: 'Closed during building works' },
        { days: 'Saturday', hours: '9:30am – 1:00pm (Temporary service at Downey House)' },
        { days: 'Sunday', hours: 'Closed' },
      ],
      weeklyHours: 11.5,
      openWeekdayEvening: false,
      openSaturday: true,
      accessStatus: 'step_free',
      accessibilityNote: 'Level access (permanent Rochdale Road building); temp pop-up at Downey House',
      hasYouthClub: false,
      youthActivities: [
        'Children’s & young people’s book borrowing & reservations collection at Downey House',
      ],
      familyAndDigitalActivities: [
        'Bounce & Rhyme (Tue 10am when main library open)',
        'Digital Confidence (scheduled when main library open)',
      ],
      digitalOffer: SHARED_DIGITAL_OFFER,
      offerMatrixRef: 'OFR-011 (District Branches)',
    },
  ],
};

export const LIBRARY_FILTER_OPTIONS: readonly { id: LibraryFilterMode; label: string }[] = [
  { id: 'all', label: 'All (12)' },
  { id: 'youth_activities', label: 'Youth clubs (6)' },
  { id: 'evening_open', label: 'Evening 7pm+ (10)' },
  { id: 'step_free', label: 'Step-free (11)' },
  { id: 'central_hubs', label: 'Central & Hubs (7)' },
] as const;

export function filterOldhamLibraries(mode: LibraryFilterMode): OldhamLibraryBranch[] {
  const all = OLDHAM_LIBRARIES_DATA.branches;
  if (mode === 'all') return all;
  if (mode === 'youth_activities') return all.filter((b) => b.hasYouthClub);
  if (mode === 'evening_open') return all.filter((b) => b.openWeekdayEvening);
  if (mode === 'step_free') return all.filter((b) => b.accessStatus === 'step_free');
  return all.filter((b) => b.tier === 'central' || b.tier === 'hub_branch');
}

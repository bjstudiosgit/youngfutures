import type { LatLngPoint } from './oldhamBoundary';

export interface PublicSupportVenue {
  id: string;
  name: string;
  shortName: string;
  provider: string;
  offer: string;
  ageRange: string;
  eligibility: string;
  referralRoute: string;
  publicAddress: string;
  postcode: string;
  wardCode: string;
  wardName: string;
  district: string;
  position: LatLngPoint;
  sourceLabel: string;
  sourceUrl: string;
}

export interface AsylumBoroughFigure {
  id: string;
  label: string;
  /** Confirmed count or strictly null when missing (0 reserved for confirmed zero counts) */
  value: number | null;
  status: 'available' | 'data_needed';
  availabilityLabel: string;
  date?: string;
  definition: string;
  source?: string;
}

/**
 * Verified public service venues only (never accommodation or residential addresses).
 * Coordinates verified inside Oldham borough (Coldhurst ward, Central district).
 * Unknown operational details are marked strictly as "To confirm".
 */
export const ASYLUM_SUPPORT_VENUES: readonly PublicSupportVenue[] = [
  {
    id: 'the-welcome-project',
    name: 'The Welcome Project',
    shortName: 'The Welcome Project',
    provider: 'Oldham Baptist Church, Oldham Unity, and British Red Cross (partnership)',
    offer:
      'Practical aid, food parcels, and welcoming drop-in support for destitute asylum seekers and people awaiting asylum support or benefits.',
    ageRange: 'To confirm',
    eligibility:
      'Destitute asylum seekers and people awaiting asylum support or benefits (exact criteria: To confirm).',
    referralRoute: 'To confirm',
    publicAddress: 'Oldham Baptist Church, Chaucer Street, Oldham, OL1 1BA',
    postcode: 'OL1 1BA',
    wardCode: 'E05014650',
    wardName: 'Coldhurst',
    district: 'Central',
    position: { lat: 53.53843, lng: -2.11527 },
    sourceLabel: 'Oldham Baptist Church — The Welcome Project',
    sourceUrl: 'http://www.oldhambaptistchurch.com/what-s-on/welcome-project.html',
  },
  {
    id: 'oldham-migrant-housing-advice',
    name: 'Oldham Migrant Community Housing and Advice Project',
    shortName: 'Migrant Housing & Advice Project',
    provider: 'Home of Justice Community Interest Company (CIC)',
    offer:
      'Accommodation guidance, housing advice, and advocacy for newly recognised refugees and migrants in Oldham.',
    ageRange: 'To confirm',
    eligibility:
      'Newly recognised refugees and migrants in Oldham (exact criteria: To confirm).',
    referralRoute: 'To confirm',
    publicAddress: '1 Ripon Street, Oldham, OL1 2EH',
    postcode: 'OL1 2EH',
    wardCode: 'E05014650',
    wardName: 'Coldhurst',
    district: 'Central',
    position: { lat: 53.5489, lng: -2.1232 },
    sourceLabel: 'Action Together Oldham Directory',
    sourceUrl: 'https://www.actiontogether.org.uk/',
  },
  {
    id: 'oldham-library',
    name: 'Oldham Library',
    shortName: 'Oldham Library',
    provider: 'Oldham Council (Library of Sanctuary)',
    offer:
      'Library of Sanctuary safe public space, free computers and Wi-Fi, ESOL/language and digital inclusion sessions, and council/community signposting.',
    ageRange: 'All ages (youth-specific sessions: To confirm)',
    eligibility: 'Open to all residents, asylum seekers, and refugees.',
    referralRoute: 'Open-access public venue (partner sessions: To confirm)',
    publicAddress: 'Oldham Library and Lifelong Learning Centre, Cultural Quarter, Greaves Street, Oldham, OL1 1AL',
    postcode: 'OL1 1AL',
    wardCode: 'E05014650',
    wardName: 'Coldhurst',
    district: 'Central',
    position: { lat: 53.5401, lng: -2.1096 },
    sourceLabel: 'Oldham Council — Libraries',
    sourceUrl: 'https://www.oldham.gov.uk/libraries',
  },
] as const;

export const ASYLUM_VENUES_BY_ID: Record<string, PublicSupportVenue> = ASYLUM_SUPPORT_VENUES.reduce(
  (acc, venue) => {
    acc[venue.id] = venue;
    return acc;
  },
  {} as Record<string, PublicSupportVenue>
);

/**
 * Borough-wide planning context figures for Asylum and Refugee Provision.
 * Missing breakdowns are strictly null (empty); 0 is reserved for confirmed zero counts.
 */
export const ASYLUM_BOROUGH_FIGURES: readonly AsylumBoroughFigure[] = [
  {
    id: 'asylum-support-all-ages',
    label: 'People receiving Home Office asylum support (all ages)',
    value: 733,
    status: 'available',
    availabilityLabel: 'Borough only',
    date: '30 June 2026',
    definition:
      'People of all ages in Oldham receiving Home Office asylum support (Section 95, Section 4, or initial accommodation support).',
    source: 'Home Office Immigration System Statistics (asylum support by local authority)',
  },
  {
    id: 'uasc-in-care',
    label: 'Unaccompanied asylum-seeking children in Oldham Council’s care',
    value: 25,
    status: 'available',
    availabilityLabel: 'Borough only',
    date: '31 March 2026',
    definition:
      'Unaccompanied asylum-seeking children (UASC) looked after in Oldham Council’s care as at 31 March 2026.',
    source: 'Oldham Council / Department for Education Children Looked After statistics',
  },
  {
    id: 'asylum-children-in-families',
    label: 'Children in families receiving asylum support',
    value: null,
    status: 'data_needed',
    availabilityLabel: 'Data needed',
    definition:
      'Children living in families receiving Home Office asylum support in Oldham (age-group breakdown not yet supplied).',
  },
  {
    id: 'former-uasc-leaving-care',
    label: 'Former unaccompanied children receiving leaving-care support',
    value: null,
    status: 'data_needed',
    availabilityLabel: 'Data needed',
    definition:
      'Former unaccompanied asylum-seeking children receiving Oldham Council leaving-care support.',
  },
] as const;

/**
 * Oldham Young Futures — Authoritative Existing Offer Data Extraction & Reconciliation Engine
 *
 * Uses the updated 185-record Existing Offers directory (7 Dec 2026, from
 * Young_Futures_Existing_Offers_ea560ec8.csv) as the authoritative core, then
 * deduplicates and reconciles supplementary verified NHS primary/community health,
 * youth-phase education/SEND institutions, family-support sessions, and parks datasets.
 */

import {
  MASTER_MATRIX_OUTREACH_RECORDS,
  MASTER_MATRIX_PINNED_RECORDS,
  MASTER_MATRIX_VENUES,
} from '../src/data/existingOfferMatrixData.ts';
import {
  getOfferSourceLinks,
  type ExistingOfferRecord,
  type OutreachReferralRecord,
} from '../src/data/existingOfferData.ts';
import {
  ACTIVITY_DISCREPANCIES,
  ACTIVITY_RECORDS,
  ACTIVITY_VENUE_BY_ID,
} from '../src/data/activitiesAccessData.ts';
import {
  HEALTH_SERVICES,
  HEALTH_UNRESOLVED_AUDIT,
  HEALTH_VENUE_BY_ID,
} from '../src/data/healthServicesData.ts';
import { OLDHAM_LIBRARIES_DATA } from '../src/data/oldhamLibrariesData.ts';
import { OLDHAM_EARLY_HELP_CSC_DATA } from '../src/data/oldhamEarlyHelpCscData.ts';
import { ASYLUM_SUPPORT_VENUES } from '../src/data/asylumProvisionVenues.ts';
import { EDUCATION_PLACES } from '../src/data/educationPlacesData.ts';
import { EDUCATION_HEADCOUNT_ROWS } from '../src/data/educationHeadcountsData.ts';
import { OLDHAM_PARKS_OPEN_SPACE_DATA } from '../src/data/oldhamParksOpenSpaceData.ts';
import { FAITH_BUILDINGS_PACK_META } from '../src/lib/faithBuildingsMetrics.ts';
import { DISTRICT_ORDER, WARDS, type DistrictName } from '../src/lib/populationMetrics.ts';

// ---------------------------------------------------------------------------
// 1. Standardised Taxonomy Constants
// ---------------------------------------------------------------------------

export const PRIMARY_THEMES = [
  'Youth Clubs and Youth Provision',
  'Sports and Physical Activity',
  'Arts, Music and Culture',
  'Education and Learning',
  'Employment, Skills and Careers',
  'Mental Health and Emotional Wellbeing',
  'Physical Health and Healthy Lifestyles',
  'SEND and Inclusive Provision',
  'Youth Justice and Prevention',
  'Community Engagement and Volunteering',
  'Digital and Technology',
  'Family and Early Help Support',
  'Care-Experienced Young People',
  'Young Carers',
  'Targeted and Vulnerable Groups',
  'Information, Advice and Guidance',
] as const;

export type PrimaryTheme = (typeof PRIMARY_THEMES)[number];

export const PROVIDER_SECTORS = [
  'Local Authority (Oldham Council)',
  'NHS / Statutory Health',
  'Education (School / Academy / College / HE)',
  'Voluntary, Community, Faith & Social Enterprise (VCFSE)',
  'Leisure Trust / Social Enterprise',
  'Youth Justice / Statutory Partnership',
  'Private / Independent Provider',
  'Not yet confirmed',
] as const;

export type ProviderSector = (typeof PROVIDER_SECTORS)[number];

export const SEND_PROVISION_VALUES = [
  'SEND-Specific',
  'SEND-Inclusive',
  'Universal (SEND Suitability Not Yet Confirmed)',
] as const;

export type SendProvisionStatus = (typeof SEND_PROVISION_VALUES)[number];

export const VERIFICATION_STATUS_VALUES = [
  'Confirmed – Public Source',
  'Requires Validation – Partial Detail',
  'Requires Validation – Conflicting / Dated',
  'Requires Validation – Unverified Lead',
] as const;

export type VerificationStatus = (typeof VERIFICATION_STATUS_VALUES)[number];

export const DELIVERY_MODEL_VALUES = [
  'Venue-based',
  'Outreach / Detached',
  'School / College-based',
  'Online / Digital / Telephone',
  'Hybrid (Venue & Outreach / Online)',
  'Outdoor Open-Access Space',
  'Not yet confirmed',
] as const;

export type DeliveryModel = (typeof DELIVERY_MODEL_VALUES)[number];

export const ACTION_STATUS_VALUES = [
  'Not Started',
  'In Progress',
  'Awaiting Provider Response',
  'Completed',
  'On Hold',
] as const;

export type ActionStatus = (typeof ACTION_STATUS_VALUES)[number];

export const DISTRICT_VALUES = [
  ...DISTRICT_ORDER,
  'Borough-wide / Online',
  'District not yet confirmed',
] as const;

export const WARD_VALUES = [
  ...WARDS.map((w) => w.wardName).sort((a, b) => a.localeCompare(b)),
  'Borough-wide / Online',
  'Ward not yet confirmed',
] as const;

// ---------------------------------------------------------------------------
// 2. Master Record & Summary Types
// ---------------------------------------------------------------------------

export interface MasterOfferRow {
  referenceId: string;
  commonServiceId: string;
  provider: string;
  providerSector: ProviderSector;
  serviceName: string;
  primaryTheme: PrimaryTheme;
  secondaryTheme: PrimaryTheme | 'None';
  description: string;
  district: string;
  ward: string;
  venue: string;
  address: string;
  postcode: string;
  minAge: number | 'Not yet confirmed';
  maxAge: number | 'Not yet confirmed';
  sendProvision: SendProvisionStatus;
  targetAudience: string;
  eligibilityCriteria: string;
  deliveryDays: string;
  deliveryTimes: string;
  frequency: string;
  costToYoungPerson: string;
  accessReferralRoute: string;
  deliveryModel: DeliveryModel;
  capacity: string;
  accessibility: string;
  providerContact: string;
  website: string;
  evidenceSource: string;
  evidenceSourceUrl: string;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
  identifiedGaps: string;
  developmentOpportunities: string;
  stakeholderNotes: string;
  followUpActions: string;
  actionOwner: string;
  actionStatus: ActionStatus;
  _sourceDataset: string;
  _originalRef: string;
}

export interface ProviderSummaryRow {
  providerId: string;
  provider: string;
  providerSector: ProviderSector;
  recordCount: number;
  distinctServices: number;
  primaryThemes: string;
  districtsCovered: string;
  sendOfferSummary: string;
  contact: string;
  website: string;
  verificationSummary: string;
  stakeholderNotes: string;
}

export interface SourceAuditRow {
  sourceId: string;
  sourceName: string;
  category: string;
  sourceOwner: string;
  rawRecordCount: number;
  includedRows: number;
  mergedOrExpandedCount: number;
  excludedOrSupplementaryCount: number;
  lastReviewedDate: string;
  reliabilityNote: string;
  sourceUrl: string;
  reconciliationNotes: string;
}

export interface GapOpportunityRow {
  gapId: string;
  category: string;
  geographicScope: string;
  themeAffected: string;
  potentialGapDescription: string;
  evidenceBasis: string;
  validationNeeded: string;
  developmentOpportunity: string;
  priority: 'High' | 'Medium' | 'Low';
  suggestedLead: string;
  stakeholderStatus: string;
}

export interface ActionTrackerRow {
  actionId: string;
  priority: 'High' | 'Medium' | 'Low';
  themeOrArea: string;
  relatedRefIds: string;
  actionDescription: string;
  owner: string;
  targetDate: string;
  status: ActionStatus;
  notes: string;
}

export interface ReconciliationSummary {
  totalRawSourceRecords: number;
  totalMasterMatrixRows: number;
  uniqueProviders: number;
  distinctCommonServices: number;
  pinnedDeliveryLocations: number;
  boroughWideOrOnlineRows: number;
  duplicatesMergedOrExpanded: number;
  outOfScopeAgeRecords: number;
  supplementaryInventoryExcluded: number;
  historicalUnverifiedLeadsExcluded: number;
  healthAuditExclusions: number;
  confirmedRows: number;
  requiresValidationRows: number;
  sendSpecificRows: number;
  sendInclusiveRows: number;
  byTheme: Record<PrimaryTheme, number>;
  byDistrict: Record<string, number>;
  byWard: Record<string, number>;
  missingFieldCounts: Record<string, number>;
}

export interface ExtractionResult {
  records: MasterOfferRow[];
  providers: ProviderSummaryRow[];
  sources: SourceAuditRow[];
  gapsAndOpportunities: GapOpportunityRow[];
  actionTracker: ActionTrackerRow[];
  reconciliation: ReconciliationSummary;
}

// ---------------------------------------------------------------------------
// 3. Authoritative Geography Helpers (Point-in-Polygon against ONS 2024 Wards)
// ---------------------------------------------------------------------------

function pointInRing(lat: number, lng: number, ring: ReadonlyArray<{ lat: number; lng: number }>): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].lng;
    const yi = ring[i].lat;
    const xj = ring[j].lng;
    const yj = ring[j].lat;
    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function resolveWardAndDistrict(lat: number, lng: number): { ward: string; district: DistrictName } | null {
  for (const w of WARDS) {
    for (const ring of w.paths) {
      if (pointInRing(lat, lng, ring)) {
        return { ward: w.wardName, district: w.district };
      }
    }
  }
  let best = WARDS[0];
  let bestDist = Infinity;
  for (const w of WARDS) {
    const d = (w.center.lat - lat) ** 2 + (w.center.lng - lng) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = w;
    }
  }
  return bestDist < 0.002 ? { ward: best.wardName, district: best.district } : null;
}

function normalizeDistrict(raw: string | undefined | null): string {
  if (!raw) return 'Borough-wide / Online';
  const s = raw.trim();
  if (/across oldham|online|phone|borough|multiple|all|delivery to confirm|surrounding area/i.test(s)) {
    return 'Borough-wide / Online';
  }
  for (const d of DISTRICT_ORDER) {
    if (s.toLowerCase().includes(d.toLowerCase())) return d;
  }
  const low = s.toLowerCase();
  if (/chadderton|werneth/i.test(low)) return 'West';
  if (/failsworth|hollinwood|limeside|medlock vale/i.test(low)) return 'South';
  if (/royton|shaw|crompton/i.test(low)) return 'North';
  if (/saddleworth|uppermill|lees|waterhead|greenacres|sholver/i.test(low)) return 'East';
  if (/coldhurst|alexandra|st mary|glodwick/i.test(low)) return 'Central';
  return 'Borough-wide / Online';
}

function normalizeWard(raw: string | undefined | null): string {
  if (!raw) return 'Ward not yet confirmed';
  const s = raw.trim();
  const match = WARDS.find((w) => w.wardName.toLowerCase() === s.toLowerCase());
  if (match) return match.wardName;
  if (/borough|online|across oldham/i.test(s)) return 'Borough-wide / Online';
  return 'Ward not yet confirmed';
}

// ---------------------------------------------------------------------------
// 4. Field Standardisation & Parsing Helpers
// ---------------------------------------------------------------------------

function cleanText(val: string | undefined | null, fallback = 'Not yet confirmed'): string {
  if (!val) return fallback;
  const trimmed = val.replace(/\s+/g, ' ').trim();
  if (!trimmed || /^(tbc|to confirm|not published|unknown|n\/a|-|—)$/i.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

function extractContactFromText(text: string): string {
  const phones = text.match(/(?:0\d{3,4}\s?\d{3}\s?\d{3,4}|07\d{3}\s?\d{6}|111(?:\s+Option\s+2)?)/gi) ?? [];
  const emails = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? [];
  const parts = Array.from(new Set([...phones.map((p) => p.trim()), ...emails.map((e) => e.trim())]));
  return parts.length > 0 ? parts.join(' / ') : 'Not yet confirmed';
}

function normalizeSector(rawSector: string | undefined, provider: string, category?: string): ProviderSector {
  const s = `${rawSector ?? ''} ${provider} ${category ?? ''}`.toLowerCase();
  if (
    s.includes('nhs') ||
    s.includes('pennine care') ||
    s.includes('northern care alliance') ||
    s.includes('hcrg') ||
    s.includes('kooth') ||
    s.includes('gp') ||
    s.includes('primary care') ||
    s.includes('pcn') ||
    s.includes('surgery') ||
    s.includes('medical practice') ||
    s.includes('medical centre')
  ) {
    return 'NHS / Statutory Health';
  }
  if (s.includes('youth justice') || s.includes('vru')) {
    return 'Youth Justice / Statutory Partnership';
  }
  if (s.includes('oldham active') || s.includes('leisure trust')) {
    return 'Leisure Trust / Social Enterprise';
  }
  if (
    s.includes('oldham council') ||
    s.includes('oldham youth service') ||
    s.includes('oldham libraries') ||
    s.includes('gallery oldham') ||
    s.includes('oldham music') ||
    s.includes('oldham theatre workshop') ||
    s.includes('best start family hub') ||
    s.includes('lifelong learning') ||
    s.includes('get oldham working') ||
    s.includes('miocare') ||
    s.includes('local authority')
  ) {
    return 'Local Authority (Oldham Council)';
  }
  if (s.includes('cookery school') || s.includes('private') || s.includes('independent')) {
    return 'Private / Independent Provider';
  }
  if (s.includes('college') || s.includes('university') || s.includes('academy') || s.includes('school')) {
    return 'Education (School / Academy / College / HE)';
  }
  return 'Voluntary, Community, Faith & Social Enterprise (VCFSE)';
}

function parseAgesFromText(text: string): {
  minAge: number | 'Not yet confirmed';
  maxAge: number | 'Not yet confirmed';
} {
  if (!text) return { minAge: 'Not yet confirmed', maxAge: 'Not yet confirmed' };
  const s = text.trim();
  if (/^all ages|all youth age groups/i.test(s)) {
    return { minAge: 0, maxAge: 99 };
  }
  const rangeMatch = s.match(/\b(\d{1,2})(?:½)?\s*[–-]\s*(\d{1,2})\b|\b(\d{1,2})\s+to\s+(\d{1,2})\b/i);
  if (rangeMatch) {
    const a = Number(rangeMatch[1] ?? rangeMatch[3]);
    const b = Number(rangeMatch[2] ?? rangeMatch[4]);
    const send25 = /up to 25|to 25\b|25 with send/i.test(s);
    return { minAge: a, maxAge: send25 && b < 25 ? 25 : b };
  }
  const upToMatch = s.match(/up to\s*(?:age\s*|under-?)?(\d{1,2})\b|under[- ]?(\d{1,2})\b/i);
  if (upToMatch) {
    const max = Number(upToMatch[1] ?? upToMatch[2]);
    return { minAge: 0, maxAge: max };
  }
  const plusMatch = s.match(/\b(\d{1,2})\+\b|over\s+(\d{1,2})\b/i);
  if (plusMatch) {
    const min = Number(plusMatch[1] ?? plusMatch[2]);
    return { minAge: min, maxAge: 99 };
  }
  return { minAge: 'Not yet confirmed', maxAge: 'Not yet confirmed' };
}

function parseScheduleParts(sessionText: string): { days: string; times: string; frequency: string } {
  const s = cleanText(sessionText);
  if (s === 'Not yet confirmed') {
    return { days: 'Not yet confirmed', times: 'Not yet confirmed', frequency: 'Not yet confirmed' };
  }

  let days = 'Not yet confirmed';
  const dayMatches = s.match(
    /(?:Mon(?:days?)?|Tue(?:sdays?)?|Wed(?:nesdays?)?|Thu(?:rsdays?)?|Fri(?:days?)?|Sat(?:urdays?)?|Sun(?:days?)?|Daily|Weekdays|Weekends|7 days|24 hours|Term[- ]?time)(?:[\s,&/–-]+(?:Mon(?:days?)?|Tue(?:sdays?)?|Wed(?:nesdays?)?|Thu(?:rsdays?)?|Fri(?:days?)?|Sat(?:urdays?)?|Sun(?:days?)?))*/gi
  );
  if (dayMatches && dayMatches.length > 0) {
    days = Array.from(new Set(dayMatches.map((d) => d.trim()))).join(', ');
  }

  let times = 'Not yet confirmed';
  const timeMatches = s.match(
    /\b\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?\s*[–-]\s*\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)\b|\b\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}\b|\bdaylight hours\b|\b24 hours\b|\b24\/7\b/gi
  );
  if (timeMatches && timeMatches.length > 0) {
    times = Array.from(new Set(timeMatches.map((t) => t.trim()))).join('; ');
  } else if (/opening hours|daytime|appointment|bookable slots/i.test(s)) {
    times = s;
  }

  let frequency = 'Not yet confirmed';
  if (/24\/7|24 hours/i.test(s)) frequency = '24/7 continuous access';
  else if (/open daily|daily|mon[–-]fri|mon[–-]sat|mon[–-]thu|tue[–-]thu/i.test(s)) frequency = 'Daily / Multi-day weekly';
  else if (/monthly|one\s+(?:saturday|friday)/i.test(s)) frequency = 'Monthly';
  else if (/school holiday|easter|summer/i.test(s) && !/weekly/i.test(s)) frequency = 'School holidays';
  else if (/term-time|termly|11-week|academic year/i.test(s)) frequency = 'Weekly (term time)';
  else if (/weekly|mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays/i.test(s)) frequency = 'Weekly';
  else if (/appointment|pre-booked|arranged|varies|seasonal/i.test(s)) frequency = 'By appointment / scheduled';

  return { days, times, frequency };
}

function deriveSendProvision(text: string): SendProvisionStatus {
  const t = text.toLowerCase();
  if (
    /dedicated send|dedicated learning-disability|dedicated group for autistic|dedicated disability|dedicated pan-disability|dedicated session for autistic|dedicated adapted|dedicated sensory|special needs|special school|ehcp required|short breaks|barrier breakers|sendias/i.test(
      t
    )
  ) {
    return 'SEND-Specific';
  }
  if (/send-inclusive|inclusive up to age 25|send-friendly|accessible|step-free|wheelchair|lift/i.test(t)) {
    return 'SEND-Inclusive';
  }
  return 'Universal (SEND Suitability Not Yet Confirmed)';
}

function classifyUpdatedOfferThemes(rec: ExistingOfferRecord | OutreachReferralRecord): {
  primaryTheme: PrimaryTheme;
  secondaryTheme: PrimaryTheme | 'None';
} {
  const text = `${rec.activity} ${rec.provider} ${rec.baNotes ?? ''}`.toLowerCase();

  if (/category: youth clubs/i.test(text)) {
    if (/care-experienced|that thursday thing/i.test(text)) {
      return { primaryTheme: 'Care-Experienced Young People', secondaryTheme: 'Youth Clubs and Youth Provision' };
    }
    if (/lgbtqia|man project|girls/i.test(text)) {
      return { primaryTheme: 'Targeted and Vulnerable Groups', secondaryTheme: 'Youth Clubs and Youth Provision' };
    }
    if (/family zone/i.test(text)) {
      return { primaryTheme: 'Family and Early Help Support', secondaryTheme: 'Youth Clubs and Youth Provision' };
    }
    return { primaryTheme: 'Youth Clubs and Youth Provision', secondaryTheme: 'None' };
  }
  if (
    /category: sports & fitness|category: sports & physical activity|category: park, courts & skatepark|category: park & sports facilities/i.test(
      text
    )
  ) {
    return {
      primaryTheme: 'Sports and Physical Activity',
      secondaryTheme: /disability|ability counts/i.test(text)
        ? 'SEND and Inclusive Provision'
        : 'Physical Health and Healthy Lifestyles',
    };
  }
  if (/category: arts, music & drama|category: arts, music & creativity/i.test(text)) {
    return {
      primaryTheme: 'Arts, Music and Culture',
      secondaryTheme: /wellbeing|tog mind/i.test(text) ? 'Mental Health and Emotional Wellbeing' : 'None',
    };
  }
  if (/category: send clubs & short breaks|category: send advice & young adult support/i.test(text)) {
    return {
      primaryTheme: 'SEND and Inclusive Provision',
      secondaryTheme: /sendiass|advice/i.test(text)
        ? 'Information, Advice and Guidance'
        : /music|choir|performing arts/i.test(text)
        ? 'Arts, Music and Culture'
        : /cycling|multisport|fitness|cricket/i.test(text)
        ? 'Sports and Physical Activity'
        : 'Youth Clubs and Youth Provision',
    };
  }
  if (/category: gaming, coding & hobbies/i.test(text)) {
    if (/nintendo switch|code club/i.test(text)) {
      return { primaryTheme: 'Digital and Technology', secondaryTheme: 'Youth Clubs and Youth Provision' };
    }
    return { primaryTheme: 'Youth Clubs and Youth Provision', secondaryTheme: 'Arts, Music and Culture' };
  }
  if (/category: scouts, guides & youth voice/i.test(text)) {
    if (/children in care council/i.test(text)) {
      return { primaryTheme: 'Care-Experienced Young People', secondaryTheme: 'Community Engagement and Volunteering' };
    }
    if (/barrier breakers/i.test(text)) {
      return { primaryTheme: 'SEND and Inclusive Provision', secondaryTheme: 'Community Engagement and Volunteering' };
    }
    return { primaryTheme: 'Community Engagement and Volunteering', secondaryTheme: 'Youth Clubs and Youth Provision' };
  }
  if (/category: holiday activities/i.test(text)) {
    return { primaryTheme: 'Youth Clubs and Youth Provision', secondaryTheme: 'Sports and Physical Activity' };
  }
  if (/category: mental health & wellbeing/i.test(text)) {
    if (/knife crime/i.test(text)) {
      return { primaryTheme: 'Youth Justice and Prevention', secondaryTheme: 'Mental Health and Emotional Wellbeing' };
    }
    return { primaryTheme: 'Mental Health and Emotional Wellbeing', secondaryTheme: 'Information, Advice and Guidance' };
  }
  if (/category: jobs, skills & training/i.test(text)) {
    if (/lifelong learning|tuition|raising achievement/i.test(text)) {
      return { primaryTheme: 'Education and Learning', secondaryTheme: 'Employment, Skills and Careers' };
    }
    if (/refugee|asylum/i.test(text)) {
      return { primaryTheme: 'Employment, Skills and Careers', secondaryTheme: 'Targeted and Vulnerable Groups' };
    }
    return {
      primaryTheme: 'Employment, Skills and Careers',
      secondaryTheme: /send|internship/i.test(text) ? 'SEND and Inclusive Provision' : 'Information, Advice and Guidance',
    };
  }
  if (/category: health & substance support/i.test(text)) {
    return {
      primaryTheme: 'Physical Health and Healthy Lifestyles',
      secondaryTheme: /myno|roar|substance/i.test(text) ? 'Targeted and Vulnerable Groups' : 'Information, Advice and Guidance',
    };
  }
  if (/category: young carers, care leavers & youth support/i.test(text)) {
    const act = rec.activity.toLowerCase();
    if (/young carers/i.test(act)) return { primaryTheme: 'Young Carers', secondaryTheme: 'Family and Early Help Support' };
    if (/youth justice|turnaround/i.test(act)) return { primaryTheme: 'Youth Justice and Prevention', secondaryTheme: 'Targeted and Vulnerable Groups' };
    if (/care leavers/i.test(act)) return { primaryTheme: 'Care-Experienced Young People', secondaryTheme: 'Family and Early Help Support' };
    if (/front door/i.test(act)) return { primaryTheme: 'Information, Advice and Guidance', secondaryTheme: 'Targeted and Vulnerable Groups' };
    return { primaryTheme: 'Targeted and Vulnerable Groups', secondaryTheme: 'Information, Advice and Guidance' };
  }
  if (/category: family & community hubs/i.test(text)) {
    if (/community hub/i.test(rec.activity)) {
      return { primaryTheme: 'Information, Advice and Guidance', secondaryTheme: 'Family and Early Help Support' };
    }
    return { primaryTheme: 'Family and Early Help Support', secondaryTheme: 'Information, Advice and Guidance' };
  }
  if (/category: library & study space/i.test(text)) {
    return { primaryTheme: 'Education and Learning', secondaryTheme: 'Digital and Technology' };
  }
  return { primaryTheme: 'Youth Clubs and Youth Provision', secondaryTheme: 'None' };
}

function deriveCommonServiceId(rec: ExistingOfferRecord | OutreachReferralRecord): string {
  const low = `${rec.provider} ${rec.activity}`.toLowerCase();
  if (low.includes('mahdlo') && low.includes('zone')) return 'SVC-MAHDLO-ZONES';
  if (low.includes('mahdlo') && (low.includes('ability') || low.includes('short breaks'))) return 'SVC-MAHDLO-SEND';
  if (low.includes('theatre workshop') || low.includes('create as a company') || low.includes('performance lab') || low.includes('show makers')) return 'SVC-OTW-DRAMA';
  if (low.includes('oldham youth service') && low.includes('youth club') || low.includes('after-school youth') || low.includes('friday night youth')) return 'SVC-OYS-CLUBS';
  if (low.includes('oldham youth service')) return 'SVC-OYS-TARGETED-VOICE';
  if (low.includes('oldham active')) return 'SVC-OLDHAM-ACTIVE';
  if (low.includes('lego club')) return 'SVC-OLDHAM-LIBRARIES-LEGO';
  if (low.includes('oldham libraries') && /library|gallery/i.test(rec.activity)) return 'SVC-OLDHAM-LIBRARIES';
  if (low.includes('family hub')) return 'SVC-FAMILY-HUBS';
  if (low.includes('community hub') && low.includes('oldham council')) return 'SVC-DISTRICT-HUBS';
  if (low.includes('oldham council parks')) return 'SVC-OLDHAM-PARKS-YOUTH-FACILITIES';
  if (low.includes('pennine mencap')) return 'SVC-PENNINE-MENCAP';
  if (low.includes('yuvanis')) return 'SVC-YUVANIS-FOUNDATION';
  if (low.includes('fullcircle')) return 'SVC-FULLCIRCLE-YEW-TREE';
  if (low.includes('positive steps')) return 'SVC-POSITIVE-STEPS';
  if (low.includes('pennine care')) return 'SVC-OLDHAM-CAMHS-PATHWAY';
  if (low.includes('sexual health') || low.includes('sti home')) return 'SVC-SEXUAL-HEALTH-OLDHAM';
  if (low.includes('school nursing') || low.includes('chathealth')) return 'SVC-OLDHAM-SCHOOL-NURSING';
  if (low.includes('scouts')) return 'SVC-OLDHAM-SCOUTS';
  if (low.includes('supported internships')) return 'SVC-SEND-INTERNSHIPS';
  return `SVC-${rec.provider.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24)}`;
}

function buildMissingFieldFollowUp(row: Partial<MasterOfferRow>): { gaps: string; followUp: string } {
  const missing: string[] = [];
  if (row.minAge === 'Not yet confirmed' || row.maxAge === 'Not yet confirmed') missing.push('exact age range');
  if (row.deliveryDays === 'Not yet confirmed' || row.deliveryTimes === 'Not yet confirmed') missing.push('confirmed days/times');
  if (row.costToYoungPerson === 'Not yet confirmed') missing.push('cost/fees');
  if (row.capacity === 'Not yet confirmed') missing.push('capacity/vacancies');
  if (row.providerContact === 'Not yet confirmed') missing.push('direct provider contact');
  if (missing.length === 0) {
    return {
      gaps: 'Live vacancy and session capacity require routine confirmation',
      followUp: `Confirm live session capacity with ${row.provider ?? 'provider'}`,
    };
  }
  return {
    gaps: `Not yet confirmed: ${missing.join(', ')}`,
    followUp: `Confirm ${missing.slice(0, 4).join(', ')} with ${row.provider ?? 'provider'}`,
  };
}

// ---------------------------------------------------------------------------
// 5. Main Extraction & Reconciliation Function
// ---------------------------------------------------------------------------

export function extractExistingOfferDataset(): ExtractionResult {
  const venuesById = new Map(MASTER_MATRIX_VENUES.map((v) => [v.venueId, v]));
  const headcountsBySite = new Map<string, Array<(typeof EDUCATION_HEADCOUNT_ROWS)[number]>>();
  for (const hc of EDUCATION_HEADCOUNT_ROWS) {
    const arr = headcountsBySite.get(hc.siteId) ?? [];
    arr.push(hc);
    headcountsBySite.set(hc.siteId, arr);
  }

  const rows: MasterOfferRow[] = [];
  let seq = 1;
  const nextRefId = () => `YF-${String(seq++).padStart(3, '0')}`;

  // -------------------------------------------------------------------------
  // A. Ingest ALL 150 Updated Curated Existing Offers (7 Dec 2026)
  // -------------------------------------------------------------------------
  const allCurated: Array<
    ({ kind: 'pinned' } & ExistingOfferRecord) | ({ kind: 'outreach' } & OutreachReferralRecord)
  > = [
    ...MASTER_MATRIX_PINNED_RECORDS.map((r) => ({ kind: 'pinned' as const, ...r })),
    ...MASTER_MATRIX_OUTREACH_RECORDS.map((r) => ({ kind: 'outreach' as const, ...r })),
  ].sort((a, b) => Number((a.offerId ?? a.id).replace(/\D/g, '')) - Number((b.offerId ?? b.id).replace(/\D/g, '')));

  const coveredParkNames = new Set<string>();

  for (const rec of allCurated) {
    const offerId = (rec.offerId ?? rec.id).toUpperCase();
    const { primaryTheme, secondaryTheme } = classifyUpdatedOfferThemes(rec);

    let district = 'Borough-wide / Online';
    let ward = 'Borough-wide / Online';
    let venue = 'Borough-wide / Multiple Venues';
    let address = 'Borough-wide / Multiple Locations';
    let postcode = 'Not yet confirmed';
    let deliveryModel: DeliveryModel = 'Venue-based';

    if (rec.kind === 'pinned') {
      const v = venuesById.get(rec.venueId);
      if (v) {
        venue = v.name.split(',')[0].trim();
        address = v.name;
        postcode = v.postcode && v.postcode !== 'Oldham' ? v.postcode : 'Not yet confirmed';
        const geo = resolveWardAndDistrict(v.position.lat, v.position.lng);
        if (geo) {
          district = geo.district;
          ward = geo.ward;
        }
        if (/park|skatepark|recreation ground/i.test(`${rec.activity} ${v.name}`)) {
          deliveryModel = 'Outdoor Open-Access Space';
          coveredParkNames.add(v.venueId);
          coveredParkNames.add(venue.toLowerCase());
        } else if (rec.category === 'School-based' || rec.category === 'School and college') {
          deliveryModel = 'School / College-based';
        }
      }
    } else {
      const cov = rec.coverage ?? '';
      if (/online|phone|sms|by post/i.test(cov)) {
        deliveryModel = 'Online / Digital / Telephone';
      } else if (/school/i.test(cov)) {
        deliveryModel = 'School / College-based';
      } else {
        deliveryModel = 'Outreach / Detached';
      }

      const [areaPart, ...whereParts] = cov.split(' · ');
      const wherePart = whereParts.join(' · ') || cov;
      venue = cleanText(wherePart, 'Borough-wide / Multiple Venues');
      address = cleanText(wherePart, 'Borough-wide / Multiple Locations');

      if (/across oldham|online|phone|confidential|confirmed when you get in touch|confirmed directly|confirmed on booking/i.test(cov)) {
        district = 'Borough-wide / Online';
        ward = 'Borough-wide / Online';
      } else {
        district = normalizeDistrict(areaPart);
        ward = district === 'Borough-wide / Online' ? 'Borough-wide / Online' : 'Ward not yet confirmed';
      }
    }

    const { minAge, maxAge } = parseAgesFromText(rec.ageAndEligibility);
    const sched = parseScheduleParts(rec.sessionOrOpening);
    const contactText = rec.kind === 'pinned' ? rec.bookingOrReferral : rec.contactOrReferralRoute;
    const providerContact = extractContactFromText(contactText);
    const sendProvision = deriveSendProvision(`${rec.activity} ${rec.ageAndEligibility} ${rec.accessibility}`);

    const isCheckNeeded = /check live dates|confirm/i.test(rec.verificationStatus ?? '');
    const verificationStatus: VerificationStatus = isCheckNeeded
      ? 'Requires Validation – Partial Detail'
      : 'Confirmed – Public Source';

    const sourceLinks = getOfferSourceLinks(rec.sourceKeys, rec.directSourceUrl, rec.directSourceLabel);
    const website = sourceLinks[0]?.url ?? 'Not yet confirmed';
    const capacity = deliveryModel === 'Outdoor Open-Access Space' ? 'Open outdoor public facility' : 'Not yet confirmed';

    const partial: Partial<MasterOfferRow> = {
      provider: rec.provider,
      minAge,
      maxAge,
      deliveryDays: sched.days,
      deliveryTimes: sched.times,
      costToYoungPerson: cleanText(rec.price),
      capacity,
      providerContact,
    };
    const { gaps, followUp } = buildMissingFieldFollowUp(partial);

    rows.push({
      referenceId: nextRefId(),
      commonServiceId: deriveCommonServiceId(rec),
      provider: rec.provider,
      providerSector: normalizeSector(rec.sector, rec.provider, rec.kind === 'pinned' ? rec.category : undefined),
      serviceName: rec.activity,
      primaryTheme,
      secondaryTheme,
      description: cleanText(rec.baNotes, rec.activity),
      district,
      ward,
      venue,
      address,
      postcode,
      minAge,
      maxAge,
      sendProvision,
      targetAudience: cleanText(rec.ageAndEligibility),
      eligibilityCriteria: cleanText(rec.supportTier ? `${rec.supportTier} — ${rec.ageAndEligibility}` : rec.ageAndEligibility),
      deliveryDays: sched.days,
      deliveryTimes: sched.times,
      frequency: sched.frequency,
      costToYoungPerson: cleanText(rec.price),
      accessReferralRoute: cleanText(contactText),
      deliveryModel,
      capacity,
      accessibility: cleanText(rec.accessibility),
      providerContact,
      website,
      evidenceSource: `Oldham Young Futures Existing Offers Directory (${offerId})`,
      evidenceSourceUrl: sourceLinks[0]?.url ?? '',
      lastVerifiedDate: rec.checkedDate || '7 Dec 2026',
      verificationStatus,
      identifiedGaps: gaps,
      developmentOpportunities:
        sendProvision === 'Universal (SEND Suitability Not Yet Confirmed)'
          ? 'Confirm SEND accessibility, 1:1 support options, and Young Futures Hub referral links'
          : 'Strengthen Young Futures Hub signposting and coordinate evening/holiday capacity',
      stakeholderNotes: '',
      followUpActions: followUp,
      actionOwner: 'Not yet assigned',
      actionStatus: 'Not Started',
      _sourceDataset: 'Updated Existing Offers Directory (7 Dec 2026)',
      _originalRef: offerId,
    });
  }

  // -------------------------------------------------------------------------
  // B. Add Supplementary Verified NHS Services Not Already in the 150 Directory
  //    (35 GP surgeries + 9 Community Health Centres/CDC + PIMHS + Special Needs School Nursing = 46)
  // -------------------------------------------------------------------------
  const alreadyCoveredHealthIds = new Set([
    'mh-oldham-camhs',
    'mh-togs-youth-in-mind',
    'mh-oldham-talking-therapies',
    'mh-oldham-cyp-crisis',
    'mh-oldham-mhst',
    'mh-soluna-kooth',
    'sn-team-east',
    'sn-team-central',
    'sn-team-chadderton',
    'sn-immunisation-team',
    'sn-chathealth-text',
    'sh-sexual-health-oldham-icc',
    'sh-online-sti-kits',
    'sm-early-break-myno',
    'sm-turning-point-roar',
    'sh-positive-steps-yp',
  ]);

  let healthIncluded = 0;
  let healthMergedIntoCore = 0;
  for (const hs of HEALTH_SERVICES) {
    if (alreadyCoveredHealthIds.has(hs.serviceId)) {
      healthMergedIntoCore++;
      continue;
    }

    const hv = hs.venueId ? HEALTH_VENUE_BY_ID[hs.venueId] : undefined;
    let district = 'Borough-wide / Online';
    let ward = 'Borough-wide / Online';
    let venue = 'Borough-wide / Outreach';
    let address = 'Borough-wide / Multiple Locations';
    let postcode = 'Not yet confirmed';
    if (hv) {
      const geo = resolveWardAndDistrict(hv.lat, hv.lng);
      district = geo?.district ?? normalizeDistrict(hv.district);
      ward = geo?.ward ?? normalizeWard(hv.wardName);
      venue = hv.venueName;
      address = hv.address;
      postcode = hv.postcode;
    }

    const primaryTheme: PrimaryTheme =
      hs.serviceId === 'sn-special-needs-team'
        ? 'SEND and Inclusive Provision'
        : hs.category === 'cyp_mental_health'
        ? 'Mental Health and Emotional Wellbeing'
        : 'Physical Health and Healthy Lifestyles';

    const secondaryTheme: PrimaryTheme | 'None' =
      hs.serviceId === 'sn-special-needs-team'
        ? 'Physical Health and Healthy Lifestyles'
        : hs.category === 'gp_surgery'
        ? 'Mental Health and Emotional Wellbeing'
        : hs.serviceId === 'mh-oldham-pimhs'
        ? 'Family and Early Help Support'
        : 'Information, Advice and Guidance';

    const commonServiceId =
      hs.category === 'gp_surgery'
        ? 'SVC-NHS-GP-PRIMARY-CARE'
        : hs.category === 'community_health_centre'
        ? 'SVC-NHS-COMMUNITY-HEALTH-CENTRES'
        : hs.serviceId === 'sn-special-needs-team'
        ? 'SVC-OLDHAM-SCHOOL-NURSING'
        : `SVC-NHS-${hs.serviceId.toUpperCase()}`;

    const { minAge, maxAge } = parseAgesFromText(hs.ageEligibility);
    const sched = parseScheduleParts(hs.openingTimes);

    rows.push({
      referenceId: nextRefId(),
      commonServiceId,
      provider: hs.provider,
      providerSector: 'NHS / Statutory Health',
      serviceName: hs.serviceName,
      primaryTheme,
      secondaryTheme,
      description: `${hs.serviceName}. ${cleanText(hs.notes, hs.accessArrangements)}`,
      district,
      ward,
      venue,
      address,
      postcode,
      minAge,
      maxAge,
      sendProvision:
        hs.serviceId === 'sn-special-needs-team'
          ? 'SEND-Specific'
          : hs.category === 'cyp_mental_health'
          ? 'SEND-Inclusive'
          : 'Universal (SEND Suitability Not Yet Confirmed)',
      targetAudience: hs.ageEligibility,
      eligibilityCriteria: `${hs.geographicEligibility}. ${hs.accessArrangements}`,
      deliveryDays: sched.days,
      deliveryTimes: cleanText(hs.openingTimes),
      frequency: sched.frequency,
      costToYoungPerson: 'Free (NHS / Public Health funded)',
      accessReferralRoute: hs.accessArrangements,
      deliveryModel:
        hs.deliverySetting === 'school_delivered'
          ? 'School / College-based'
          : hs.deliverySetting === 'outreach'
          ? 'Outreach / Detached'
          : 'Venue-based',
      capacity: 'Not yet confirmed',
      accessibility: 'NHS healthcare venue (confirm youth-friendly & SEND reasonable adjustments)',
      providerContact: cleanText(hs.telephone),
      website: cleanText(hs.website || hs.sourceUrl),
      evidenceSource: hs.sourceName,
      evidenceSourceUrl: hs.sourceUrl || hs.website || '',
      lastVerifiedDate: hs.dateChecked || '27 Nov 2026',
      verificationStatus: 'Confirmed – Public Source',
      identifiedGaps: 'Not yet confirmed: youth-specific social prescribing capacity and 18–25 SEND transition pathways',
      developmentOpportunities: 'Strengthen social prescribing and Young Futures Hub signposting for ages 10–25',
      stakeholderNotes: '',
      followUpActions: `Confirm Young Futures Hub referral links with ${hs.provider}`,
      actionOwner: 'Not yet assigned',
      actionStatus: 'Not Started',
      _sourceDataset: 'Verified Public Health Services',
      _originalRef: hs.serviceId,
    });
    healthIncluded++;
  }

  // -------------------------------------------------------------------------
  // C. Add Supplementary Family Hub Young-Parent / Parent-Wellbeing Sessions (6 records)
  // -------------------------------------------------------------------------
  const familyHubExtraIds = new Set([
    'pub-dad-matters-stanley-family',
    'pub-with-you-in-mind-oldham-library',
    'pub-with-you-in-mind-parent-support-group-spring-family',
    'pub-with-you-in-mind-parent-support-group-medlock-family',
    'pub-afghan-ladies-group-beever-family',
    'pub-pregnancy-circle-beever-family',
  ]);
  const earlyYearsFamilyHubIds = new Set([
    'pub-play-and-weigh-roman-road-methodist-church',
    'pub-stay-chat-and-play-alexandra-family',
    'pub-real-group-shaw-family',
    'pub-real-talking-tools-shaw-family',
    'pub-talking-tools-beever-family',
    'pub-speech-and-language-therapy-clinic-beever-family',
  ]);

  let activityIncludedNew = 0;
  let activityMergedIntoCore = 0;
  let activityOutOfScopeEarlyYears = 0;

  for (const act of ACTIVITY_RECORDS) {
    if (act.audienceType === 'babies_under_5' || earlyYearsFamilyHubIds.has(act.activityId)) {
      activityOutOfScopeEarlyYears++;
      continue;
    }
    if (!familyHubExtraIds.has(act.activityId)) {
      activityMergedIntoCore++;
      continue;
    }

    const av = ACTIVITY_VENUE_BY_ID.get(act.venueId);
    const geo = av ? resolveWardAndDistrict(av.lat, av.lng) : null;
    const district = geo?.district ?? normalizeDistrict(av?.district);
    const ward = geo?.ward ?? normalizeWard(av?.wardName);

    const primaryTheme: PrimaryTheme = act.activityId.includes('with-you-in-mind')
      ? 'Mental Health and Emotional Wellbeing'
      : act.activityId.includes('afghan-ladies')
      ? 'Targeted and Vulnerable Groups'
      : 'Family and Early Help Support';

    rows.push({
      referenceId: nextRefId(),
      commonServiceId: act.activityId.includes('with-you-in-mind')
        ? 'SVC-WITH-YOU-IN-MIND'
        : 'SVC-FAMILY-HUBS-YOUNG-PARENTS',
      provider: act.provider,
      providerSector: 'Local Authority (Oldham Council)',
      serviceName: act.activityName,
      primaryTheme,
      secondaryTheme: 'Family and Early Help Support',
      description: `${act.activityName} (${act.category}). ${cleanText(act.additionalEligibility, '')}`.trim(),
      district,
      ward,
      venue: av?.name ?? 'Not yet confirmed',
      address: cleanText(av?.address),
      postcode: cleanText(av?.postcode),
      minAge: 'Not yet confirmed',
      maxAge: 'Not yet confirmed',
      sendProvision: 'Universal (SEND Suitability Not Yet Confirmed)',
      targetAudience: 'Young parents, expectant parents and families (confirm under-25 eligibility)',
      eligibilityCriteria: cleanText(act.additionalEligibility, 'Open access — confirm registration'),
      deliveryDays: cleanText(act.dayOfWeek),
      deliveryTimes: act.startTime && act.endTime ? `${act.startTime}–${act.endTime}` : 'Not yet confirmed',
      frequency: cleanText(act.recurrence),
      costToYoungPerson: act.isFree === 'yes' ? 'Free' : 'Not yet confirmed',
      accessReferralRoute: cleanText(act.bookingOrReferralNotes, act.accessMode.replace(/_/g, ' ')),
      deliveryModel: 'Venue-based',
      capacity: 'Not yet confirmed',
      accessibility: cleanText(act.physicalAccessibility || av?.physicalAccessibility),
      providerContact: 'Not yet confirmed',
      website: cleanText(act.sourceUrl),
      evidenceSource: `${act.sourceName} (Weekly Activities Dataset)`,
      evidenceSourceUrl: act.sourceUrl || '',
      lastVerifiedDate: act.dateChecked || '28 Nov 2026',
      verificationStatus: 'Confirmed – Public Source',
      identifiedGaps: 'Not yet confirmed: exact young-parent age band (under 25) and capacity',
      developmentOpportunities: 'Link young parents and expectant under-25s into Young Futures Family Hub pathways',
      stakeholderNotes: '',
      followUpActions: `Confirm young-parent (under-25) eligibility for ${act.activityName}`,
      actionOwner: 'Not yet assigned',
      actionStatus: 'Not Started',
      _sourceDataset: 'Weekly Activities & Sessions',
      _originalRef: act.activityId,
    });
    activityIncludedNew++;
  }

  // -------------------------------------------------------------------------
  // D. Add Youth-Phase Education & Learning Sites (42 sites; 4 merged; 89 primary supplementary)
  // -------------------------------------------------------------------------
  const coreOverlapEducationIds = new Set([
    'get-oldham-working',
    'positive-steps',
    'coldhurst-lifelong-learning',
    'oldham-library-learning',
  ]);
  let educationIncluded = 0;
  let educationMergedIntoCore = 0;
  let educationPrimarySupplementary = 0;

  for (const ed of EDUCATION_PLACES) {
    if (coreOverlapEducationIds.has(ed.siteId)) {
      educationMergedIntoCore++;
      continue;
    }
    if (ed.category === 'Primary' || (ed.category === 'Independent' && ed.ageTo !== null && ed.ageTo <= 11)) {
      educationPrimarySupplementary++;
      continue;
    }

    const geo = resolveWardAndDistrict(ed.position.lat, ed.position.lng);
    const district = geo?.district ?? ed.district;
    const ward = geo?.ward ?? ed.ward;
    const isSend = ed.category === 'Special and SEND';
    const isAp = ed.category === 'Alternative provision';
    const isCollege = ed.category === 'College and university' || ed.category === 'Adult learning';

    const hcs = headcountsBySite.get(ed.siteId) ?? [];
    const roll = hcs.find((h) => h.metric === 'pupils_on_roll' || h.metric === 'students_on_roll');
    const cap = hcs.find((h) => h.metric === 'published_capacity');
    const capacityParts: string[] = [];
    if (roll) capacityParts.push(`${roll.value.toLocaleString('en-GB')} on roll (${roll.period})`);
    if (cap) capacityParts.push(`published capacity ${cap.value.toLocaleString('en-GB')}`);

    rows.push({
      referenceId: nextRefId(),
      commonServiceId:
        ed.category === 'Secondary'
          ? 'SVC-OLDHAM-SECONDARY-SCHOOLS'
          : isSend
          ? 'SVC-OLDHAM-SPECIAL-SEND-SCHOOLS'
          : isAp
          ? 'SVC-OLDHAM-ALT-PROVISION'
          : ed.category === 'Independent'
          ? 'SVC-OLDHAM-INDEPENDENT-SCHOOLS'
          : 'SVC-OLDHAM-POST16-LEARNING',
      provider: ed.name,
      providerSector: normalizeSector(ed.type, ed.name, ed.category),
      serviceName: `${ed.name} — ${ed.category} (${ed.type})`,
      primaryTheme: isSend ? 'SEND and Inclusive Provision' : 'Education and Learning',
      secondaryTheme: isSend
        ? 'Education and Learning'
        : isAp
        ? 'Targeted and Vulnerable Groups'
        : isCollege
        ? 'Employment, Skills and Careers'
        : 'None',
      description: `${ed.type} (${ed.category})${ed.sixthForm ? ' with Sixth Form provision' : ''}.${ed.urn ? ` DfE URN ${ed.urn}.` : ''} Statutory/institutional education site; community and out-of-hours youth access to be confirmed with setting.`,
      district,
      ward,
      venue: ed.name,
      address: ed.address,
      postcode: ed.postcode,
      minAge: ed.ageFrom ?? 'Not yet confirmed',
      maxAge: ed.ageTo ?? 'Not yet confirmed',
      sendProvision: isSend ? 'SEND-Specific' : 'Universal (SEND Suitability Not Yet Confirmed)',
      targetAudience:
        ed.ageFrom !== null && ed.ageTo !== null
          ? `Students / learners aged ${ed.ageFrom}–${ed.ageTo}${isSend ? ' with SEND / EHCP' : ''}`
          : `${ed.category} learners`,
      eligibilityCriteria: isSend
        ? 'EHCP / local authority SEND placement (confirm wider community or after-school access)'
        : isAp
        ? 'Local authority / school referral for alternative provision'
        : 'School / college enrolment (confirm open-access after-school or community youth lettings)',
      deliveryDays: 'Monday–Friday (term time)',
      deliveryTimes: 'School / college daytime hours (after-school & community lettings: Not yet confirmed)',
      frequency: 'Term time (daily)',
      costToYoungPerson: ed.category === 'Independent' ? 'Fee-paying (confirm bursaries)' : 'Free (state-funded education)',
      accessReferralRoute: isSend ? 'Oldham Council SEND / EHCP admissions' : 'School / college admissions',
      deliveryModel: 'School / College-based',
      capacity: capacityParts.length > 0 ? capacityParts.join('; ') : 'Not yet confirmed',
      accessibility: isSend
        ? 'Specialist SEND educational setting'
        : 'Educational setting (confirm community wheelchair/SEND facility hire)',
      providerContact: 'Not yet confirmed',
      website: ed.sourceUrl,
      evidenceSource: `DfE Get Information About Schools / Oldham Education Places (${ed.referenceDate})`,
      evidenceSourceUrl: ed.sourceUrl,
      lastVerifiedDate: ed.referenceDate || 'Jan 2026',
      verificationStatus: 'Confirmed – Public Source',
      identifiedGaps: 'Out-of-hours (4–6pm), weekend, and school-holiday community youth use not yet confirmed',
      developmentOpportunities: 'Potential school-based enrichment, extended-day youth clubs, and holiday venue',
      stakeholderNotes: 'Education institution record; confirms statutory education base rather than open-access youth hours.',
      followUpActions: `Confirm any after-school open-access youth clubs or HAF hosting at ${ed.name}`,
      actionOwner: 'Not yet assigned',
      actionStatus: 'Not Started',
      _sourceDataset: 'Education & Learning Places',
      _originalRef: ed.siteId,
    });
    educationIncluded++;
  }

  // -------------------------------------------------------------------------
  // E. Account for Parks & Open Spaces (add any youth-sport parks not already in the 150 core)
  // -------------------------------------------------------------------------
  let parksIncludedExtra = 0;
  let parksMergedIntoCore = 0;
  let parksSupplementary = 0;
  for (const park of OLDHAM_PARKS_OPEN_SPACE_DATA.sites) {
    const isCoveredInCore =
      coveredParkNames.has(park.id) ||
      coveredParkNames.has(park.name.toLowerCase()) ||
      /coalshaw green|royton park|uppermill park|shawside park|medlock vale skatepark|alexandra park|chadderton hall park|dunwood park|werneth park|stoneleigh park|foxdenton park|high crompton park|waterhead park|copster park|limeside recreation ground|bullcote recreation ground/i.test(
        park.name
      );
    if (isCoveredInCore) {
      parksMergedIntoCore++;
      continue;
    }
    const hasYouthSport =
      park.category === 'skate_youth' || park.hasSkatePark || park.hasMugaOrCourts || park.hasOutdoorGym;
    if (!hasYouthSport) {
      parksSupplementary++;
      continue;
    }

    const geo = resolveWardAndDistrict(park.lat, park.lng);
    const district = geo?.district ?? normalizeDistrict(park.district);
    const ward = geo?.ward ?? normalizeWard(park.wardName);
    const facilitySummary = park.facilities.length > 0 ? park.facilities.join(', ') : 'Youth outdoor recreation space';

    rows.push({
      referenceId: nextRefId(),
      commonServiceId: 'SVC-OLDHAM-PARKS-YOUTH-FACILITIES',
      provider: cleanText(park.ownership, 'Oldham Council Parks'),
      providerSector: 'Local Authority (Oldham Council)',
      serviceName: `${park.name} — Free Youth Outdoor Sport / Skate Facilities`,
      primaryTheme: 'Sports and Physical Activity',
      secondaryTheme: 'Physical Health and Healthy Lifestyles',
      description: `Free open-access public park / youth recreation site featuring: ${facilitySummary}.`,
      district,
      ward,
      venue: park.name,
      address: `${park.name}, ${ward}, Oldham`,
      postcode: 'Not yet confirmed',
      minAge: 0,
      maxAge: 99,
      sendProvision: 'Universal (SEND Suitability Not Yet Confirmed)',
      targetAudience: 'All ages (outdoor sport/recreation space popular with ages 10–25)',
      eligibilityCriteria: 'Universal free open-access outdoor space (unsupervised)',
      deliveryDays: 'Daily (Monday–Sunday)',
      deliveryTimes: 'Daylight hours',
      frequency: 'Daily (year-round)',
      costToYoungPerson: 'Free',
      accessReferralRoute: 'Open access — no booking required',
      deliveryModel: 'Outdoor Open-Access Space',
      capacity: 'Open outdoor public facility',
      accessibility: 'Outdoor park facility (confirm paths & lighting)',
      providerContact: 'Not yet confirmed',
      website: OLDHAM_PARKS_OPEN_SPACE_DATA.openSpaceStudyUrl,
      evidenceSource: `Oldham Open Space Study (2022) & Green Infrastructure Mapping`,
      evidenceSourceUrl: OLDHAM_PARKS_OPEN_SPACE_DATA.openSpaceStudyUrl,
      lastVerifiedDate: '2022 / 2026',
      verificationStatus: 'Confirmed – Public Source',
      identifiedGaps: 'Not yet confirmed: floodlighting and detached youth worker outreach schedule',
      developmentOpportunities: 'Potential location for summer detached youth work and StreetGames pop-ups',
      stakeholderNotes: '',
      followUpActions: `Confirm lighting and detached youth outreach suitability at ${park.name}`,
      actionOwner: 'Not yet assigned',
      actionStatus: 'Not Started',
      _sourceDataset: 'Parks & Open Spaces (Youth Facilities)',
      _originalRef: park.id,
    });
    parksIncludedExtra++;
  }

  // -------------------------------------------------------------------------
  // F. Build Provider Directory (Unique Organisations)
  // -------------------------------------------------------------------------
  const providerMap = new Map<string, MasterOfferRow[]>();
  for (const r of rows) {
    const key = r.provider.trim();
    const list = providerMap.get(key) ?? [];
    list.push(r);
    providerMap.set(key, list);
  }

  const providers: ProviderSummaryRow[] = Array.from(providerMap.entries())
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([name, list], idx) => {
      const themes = Array.from(new Set(list.map((r) => r.primaryTheme)));
      const districts = Array.from(new Set(list.map((r) => r.district)));
      const services = new Set(list.map((r) => r.commonServiceId));
      const confirmed = list.filter((r) => r.verificationStatus === 'Confirmed – Public Source').length;
      const sendSpecific = list.filter((r) => r.sendProvision === 'SEND-Specific').length;
      const sendInclusive = list.filter((r) => r.sendProvision === 'SEND-Inclusive').length;
      const contact = list.find((r) => r.providerContact !== 'Not yet confirmed')?.providerContact ?? 'Not yet confirmed';
      const website = list.find((r) => r.website !== 'Not yet confirmed')?.website ?? 'Not yet confirmed';

      return {
        providerId: `PRV-${String(idx + 1).padStart(3, '0')}`,
        provider: name,
        providerSector: list[0].providerSector,
        recordCount: list.length,
        distinctServices: services.size,
        primaryThemes: themes.join('; '),
        districtsCovered: districts.join(', '),
        sendOfferSummary:
          sendSpecific > 0
            ? `Includes SEND-Specific (${sendSpecific})`
            : sendInclusive > 0
            ? `Includes SEND-Inclusive (${sendInclusive})`
            : 'Universal / SEND TBC',
        contact,
        website,
        verificationSummary: `${confirmed} of ${list.length} confirmed from public source`,
        stakeholderNotes: '',
      };
    });

  // -------------------------------------------------------------------------
  // G. Build Data Sources Audit Log (Exact 100% Reconciliation)
  // -------------------------------------------------------------------------
  const sources: SourceAuditRow[] = [
    {
      sourceId: 'SRC-01',
      sourceName: 'Oldham Young Futures Existing Offers Directory (Updated 7 Dec 2026)',
      category: 'Authoritative Core Youth Provision',
      sourceOwner: 'Oldham Young Futures Programme',
      rawRecordCount: allCurated.length,
      includedRows: allCurated.length,
      mergedOrExpandedCount: 0,
      excludedOrSupplementaryCount: 0,
      lastReviewedDate: '7 Dec 2026',
      reliabilityNote: 'Curated, stakeholder-ready directory covering Youth Clubs, Sports, Arts, SEND, Gaming/Coding, Scouts/Guides/Voice, Holiday Activities, Mental Health, Jobs/Skills, Health, Family Hubs, Libraries, and Parks/Skateparks.',
      sourceUrl: 'https://www.oldham.gov.uk/homepage/1581/oldham_youth_services',
      reconciliationNotes: `All ${allCurated.length} curated rows retained in full (${MASTER_MATRIX_PINNED_RECORDS.length} pinned across ${MASTER_MATRIX_VENUES.length} verified venues + ${MASTER_MATRIX_OUTREACH_RECORDS.length} borough-wide/outreach/multi-venue/unconfirmed-venue services).`,
    },
    {
      sourceId: 'SRC-02',
      sourceName: 'Weekly Activities & Sessions Timetable',
      category: 'Scheduled Youth & Family Sessions',
      sourceOwner: 'Oldham Youth Service, Mahdlo, Libraries & Family Hubs',
      rawRecordCount: ACTIVITY_RECORDS.length,
      includedRows: activityIncludedNew,
      mergedOrExpandedCount: activityMergedIntoCore,
      excludedOrSupplementaryCount: activityOutOfScopeEarlyYears,
      lastReviewedDate: '28 Nov 2026',
      reliabilityNote: `${ACTIVITY_DISCREPANCIES.length} source schedule discrepancies logged for stakeholder resolution.`,
      sourceUrl: 'https://www.oldham.gov.uk/info/100003/about_oldham/3047/things_to_do',
      reconciliationNotes: `${activityMergedIntoCore} youth/library sessions already represented in SRC-01; ${activityIncludedNew} additional young-parent/parent-wellbeing Family Hub sessions added; ${activityOutOfScopeEarlyYears} early-years (0–4) sessions logged as out of 10–25 scope.`,
    },
    {
      sourceId: 'SRC-03',
      sourceName: 'Verified Public Health & NHS Services Register',
      category: 'Health, Mental Health & Wellbeing',
      sourceOwner: 'NHS ODS, Pennine Care NHS FT, Northern Care Alliance, HCRG & Oldham Council',
      rawRecordCount: HEALTH_SERVICES.length + HEALTH_UNRESOLVED_AUDIT.length,
      includedRows: healthIncluded,
      mergedOrExpandedCount: healthMergedIntoCore,
      excludedOrSupplementaryCount: HEALTH_UNRESOLVED_AUDIT.length,
      lastReviewedDate: '27 Nov 2026',
      reliabilityNote: 'Verified against official NHS ODS codes; GP surgeries included as universal primary care access points.',
      sourceUrl: 'https://www.penninecare.nhs.uk/services/oldham-camhs',
      reconciliationNotes: `${healthMergedIntoCore} specialist youth mental health, school nursing, sexual health & substance services consolidated in SRC-01; ${healthIncluded} additional NHS services (35 GP surgeries, 9 community health centres/CDC, PIMHS, Special Needs School Nursing) added; ${HEALTH_UNRESOLVED_AUDIT.length} closed/merged/private audit records excluded.`,
    },
    {
      sourceId: 'SRC-04',
      sourceName: 'Oldham Libraries Network Directory (12 Branches)',
      category: 'Community & Neighbourhood Assets',
      sourceOwner: 'Oldham Council Heritage, Libraries & Arts',
      rawRecordCount: OLDHAM_LIBRARIES_DATA.branches.length,
      includedRows: 0,
      mergedOrExpandedCount: OLDHAM_LIBRARIES_DATA.branches.length,
      excludedOrSupplementaryCount: 0,
      lastReviewedDate: 'Dec 2026',
      reliabilityNote: 'All 12 library branches verified and included directly in SRC-01.',
      sourceUrl: OLDHAM_LIBRARIES_DATA.sourceUrl,
      reconciliationNotes: 'All 12 Oldham library branches (Central + 11 district/community branches) are included in full within SRC-01.',
    },
    {
      sourceId: 'SRC-05',
      sourceName: 'Best Start Family Hubs & Early Help District Hubs (9 Sites)',
      category: 'Family & Early Help Support',
      sourceOwner: 'Oldham Council Children’s Services',
      rawRecordCount: OLDHAM_EARLY_HELP_CSC_DATA.earlyHelpHubs.length,
      includedRows: 0,
      mergedOrExpandedCount: OLDHAM_EARLY_HELP_CSC_DATA.earlyHelpHubs.length,
      excludedOrSupplementaryCount: 0,
      lastReviewedDate: 'Nov 2026',
      reliabilityNote: 'All 9 Early Help & Family Hub sites verified and included directly in SRC-01.',
      sourceUrl: OLDHAM_EARLY_HELP_CSC_DATA.sources.oldhamFamilyHubsUrl,
      reconciliationNotes: 'All 5 Family Hubs, 3 District Hubs, and MASH Front Door are included in full within SRC-01.',
    },
    {
      sourceId: 'SRC-06',
      sourceName: 'Asylum, Refugee & UASC Public Support Venues (3 Sites)',
      category: 'Targeted & Vulnerable Groups',
      sourceOwner: 'Action Together / Oldham Baptist Church / Oldham Council',
      rawRecordCount: ASYLUM_SUPPORT_VENUES.length,
      includedRows: 0,
      mergedOrExpandedCount: ASYLUM_SUPPORT_VENUES.length,
      excludedOrSupplementaryCount: 0,
      lastReviewedDate: 'Nov 2026',
      reliabilityNote: 'All 3 verified public support venues included directly in SRC-01.',
      sourceUrl: 'https://www.actiontogether.org.uk/',
      reconciliationNotes: 'The Welcome Project, Oldham Migrant Housing & Advice Project, and Oldham Library of Sanctuary are included within SRC-01.',
    },
    {
      sourceId: 'SRC-07',
      sourceName: 'Oldham Education & Learning Places (incl. Jan 2026 Headcounts)',
      category: 'Education, SEND & Post-16 Institutions',
      sourceOwner: 'DfE Get Information About Schools & Oldham Council',
      rawRecordCount: EDUCATION_PLACES.length,
      includedRows: educationIncluded,
      mergedOrExpandedCount: educationMergedIntoCore,
      excludedOrSupplementaryCount: educationPrimarySupplementary,
      lastReviewedDate: 'Jan 2026',
      reliabilityNote: 'Authoritative DfE URN and January 2026 roll/capacity data; out-of-hours youth access requires confirmation.',
      sourceUrl: 'https://get-information-schools.service.gov.uk/',
      reconciliationNotes: `${educationMergedIntoCore} overlapping public contact points consolidated in SRC-01; ${educationIncluded} youth-phase institutions (Secondary, Special/SEND, AP, Colleges/HE, Independent 11–19) added; ${educationPrimarySupplementary} Primary-only schools logged as supplementary assets.`,
    },
    {
      sourceId: 'SRC-08',
      sourceName: 'Oldham Parks, Open Spaces & Skateparks',
      category: 'Community & Neighbourhood Assets',
      sourceOwner: 'Oldham Council Open Space Study (2022) & Green Infrastructure Map',
      rawRecordCount: OLDHAM_PARKS_OPEN_SPACE_DATA.sites.length + OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length,
      includedRows: parksIncludedExtra,
      mergedOrExpandedCount: parksMergedIntoCore,
      excludedOrSupplementaryCount: parksSupplementary + OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length,
      lastReviewedDate: '2022 / 2026',
      reliabilityNote: '16 primary youth parks/skateparks consolidated in SRC-01; remaining general parks and playgrounds logged as supplementary.',
      sourceUrl: OLDHAM_PARKS_OPEN_SPACE_DATA.openSpaceStudyUrl,
      reconciliationNotes: `${parksMergedIntoCore} skatepark/park records matched into the 16 youth park offers in SRC-01; ${parksIncludedExtra} additional youth-facility parks added; ${parksSupplementary} general parks/nature reserves and ${OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length} playgrounds logged as supplementary.`,
    },
    {
      sourceId: 'SRC-09',
      sourceName: 'Oldham Infrastructure Study — Historical Faith Buildings (2010)',
      category: 'Historical Unverified Leads',
      sourceOwner: 'Oldham Council Infrastructure Study (September 2010)',
      rawRecordCount: FAITH_BUILDINGS_PACK_META.totalRecords,
      includedRows: 0,
      mergedOrExpandedCount: 0,
      excludedOrSupplementaryCount: FAITH_BUILDINGS_PACK_META.totalRecords,
      lastReviewedDate: 'Sep 2010 (extracted Dec 2026)',
      reliabilityNote: 'Historical leads only — current operational status, addresses, postcodes, and youth activity unverified.',
      sourceUrl: FAITH_BUILDINGS_PACK_META.sourceUrl,
      reconciliationNotes: '148 historical faith building names (112 Christian, 34 Muslim, 2 Hindu) excluded from active baseline counts; tracked in Gaps & Action Tracker.',
    },
    {
      sourceId: 'SRC-10',
      sourceName: 'Local Windows Workspace Path (D:\\YoungFutures)',
      category: 'External Local Archive Check',
      sourceOwner: 'Programme Team Local Drive',
      rawRecordCount: 0,
      includedRows: 0,
      mergedOrExpandedCount: 0,
      excludedOrSupplementaryCount: 0,
      lastReviewedDate: 'Not accessible from cloud workspace',
      reliabilityNote: 'Cross-check any offline local spreadsheets not uploaded into the app.',
      sourceUrl: 'https://oldhamfuturesmap.vercel.app/',
      reconciliationNotes: `Uploaded Young_Futures_Existing_Offers CSV (${allCurated.length} rows) fully integrated into SRC-01.`,
    },
  ];

  // -------------------------------------------------------------------------
  // H. Compute Reconciled Counts & Summary Metrics
  // -------------------------------------------------------------------------
  const byTheme = Object.fromEntries(PRIMARY_THEMES.map((t) => [t, 0])) as Record<PrimaryTheme, number>;
  const byDistrict: Record<string, number> = {};
  const byWard: Record<string, number> = {};
  for (const d of DISTRICT_ORDER) byDistrict[d] = 0;
  byDistrict['Borough-wide / Online'] = 0;
  byDistrict['District not yet confirmed'] = 0;
  for (const w of WARDS) byWard[w.wardName] = 0;
  byWard['Borough-wide / Online'] = 0;
  byWard['Ward not yet confirmed'] = 0;

  let pinnedCount = 0;
  let boroughWideCount = 0;
  let confirmedRows = 0;
  let sendSpecificRows = 0;
  let sendInclusiveRows = 0;

  const missingFieldCounts: Record<string, number> = {
    'Minimum / Maximum Age': 0,
    'Delivery Days': 0,
    'Delivery Times': 0,
    'Frequency': 0,
    'Cost to Young Person': 0,
    'Capacity': 0,
    'Accessibility': 0,
    'Provider Contact': 0,
    'Website': 0,
    'Postcode': 0,
  };

  for (const r of rows) {
    byTheme[r.primaryTheme] = (byTheme[r.primaryTheme] ?? 0) + 1;
    byDistrict[r.district] = (byDistrict[r.district] ?? 0) + 1;
    byWard[r.ward] = (byWard[r.ward] ?? 0) + 1;

    if (r.district === 'Borough-wide / Online') boroughWideCount++;
    else pinnedCount++;

    if (r.verificationStatus === 'Confirmed – Public Source') confirmedRows++;
    if (r.sendProvision === 'SEND-Specific') sendSpecificRows++;
    if (r.sendProvision === 'SEND-Inclusive') sendInclusiveRows++;

    if (r.minAge === 'Not yet confirmed' || r.maxAge === 'Not yet confirmed') missingFieldCounts['Minimum / Maximum Age']++;
    if (r.deliveryDays === 'Not yet confirmed') missingFieldCounts['Delivery Days']++;
    if (r.deliveryTimes === 'Not yet confirmed') missingFieldCounts['Delivery Times']++;
    if (r.frequency === 'Not yet confirmed') missingFieldCounts['Frequency']++;
    if (r.costToYoungPerson === 'Not yet confirmed') missingFieldCounts['Cost to Young Person']++;
    if (r.capacity === 'Not yet confirmed') missingFieldCounts['Capacity']++;
    if (r.accessibility === 'Not yet confirmed') missingFieldCounts['Accessibility']++;
    if (r.providerContact === 'Not yet confirmed') missingFieldCounts['Provider Contact']++;
    if (r.website === 'Not yet confirmed') missingFieldCounts['Website']++;
    if (r.postcode === 'Not yet confirmed') missingFieldCounts['Postcode']++;
  }

  const totalRawSourceRecords = sources.reduce((acc, s) => acc + s.rawRecordCount, 0);
  const duplicatesMergedOrExpanded = sources.reduce((acc, s) => acc + s.mergedOrExpandedCount, 0);

  const lowRecordedWards = WARDS.map((w) => ({
    ward: w.wardName,
    district: w.district,
    count: byWard[w.wardName] ?? 0,
  }))
    .sort((a, b) => a.count - b.count)
    .slice(0, 5);

  const gapsAndOpportunities: GapOpportunityRow[] = [
    {
      gapId: 'GAP-01',
      category: 'Geographic Coverage (Validation Needed)',
      geographicScope: lowRecordedWards.map((w) => `${w.ward} (${w.district}: ${w.count})`).join('; '),
      themeAffected: 'Youth Clubs and Youth Provision',
      potentialGapDescription: 'Lowest number of recorded venue-based offers in current datasets. Low recorded counts do not confirm absence of local community or informal provision.',
      evidenceBasis: 'Ward-level cross-tabulation of consolidated Existing Offer Matrix (see 05 - Ward Summary).',
      validationNeeded: 'Check with district teams, ward councillors, and local VCFSE networks whether unmapped clubs, faith youth groups, or sports clubs operate in these wards.',
      developmentOpportunity: 'Prioritise spoke outreach, mobile youth work, and partner mapping workshops in under-recorded wards.',
      priority: 'High',
      suggestedLead: 'District Teams & Action Together',
      stakeholderStatus: 'Awaiting workshop validation',
    },
    {
      gapId: 'GAP-02',
      category: 'Rural & Evening Transport Access',
      geographicScope: 'East District (Saddleworth North, Saddleworth South, Saddleworth West & Lees)',
      themeAffected: 'Youth Clubs and Youth Provision; Sports and Physical Activity',
      potentialGapDescription: 'Limited recorded open-access evening youth club sessions in rural Saddleworth wards; evening public transport connectivity to town-centre hubs may constrain access.',
      evidenceBasis: 'Updated Existing Offer Directory locality distribution and Saddleworth leisure/library hours.',
      validationNeeded: 'Confirm active parish, scout, sports club, and school-based evening/weekend provision in Saddleworth.',
      developmentOpportunity: 'Co-design satellite youth hub sessions or transport-linked access for East District young people.',
      priority: 'High',
      suggestedLead: 'Oldham Youth Service & East District Partnership',
      stakeholderStatus: 'Awaiting workshop validation',
    },
    {
      gapId: 'GAP-03',
      category: 'Age 18–25 SEND Transition & Suitability',
      geographicScope: 'Borough-wide',
      themeAffected: 'SEND and Inclusive Provision; Employment, Skills and Careers',
      potentialGapDescription: 'Many universal sports, arts, and youth clubs require advance enquiry regarding 1:1 staffing, personal care, and age 18–25 SEND eligibility.',
      evidenceBasis: `${sendSpecificRows} SEND-Specific and ${sendInclusiveRows} SEND-Inclusive rows recorded across the baseline.`,
      validationNeeded: 'Verify age-25 cut-offs, physical accessibility, personal care, and funding/referral routes with POINT, SENDIASS, and providers.',
      developmentOpportunity: 'Establish a clear Young Futures SEND Accessibility Standard and transition offer spanning ages 16–25.',
      priority: 'High',
      suggestedLead: 'SEND Commissioning, POINT & Oldham Council',
      stakeholderStatus: 'Awaiting workshop validation',
    },
    {
      gapId: 'GAP-04',
      category: 'Confirming Term-Time Rotas & Seasonal Blocks',
      geographicScope: 'All 5 Districts',
      themeAffected: 'Youth Clubs and Youth Provision',
      potentialGapDescription: 'Several neighbourhood youth clubs (Honeywell, Yew Tree, Coldhurst, Crossley) and Eequ community blocks require term-by-term date checks before travelling.',
      evidenceBasis: 'Updated Existing Offer Directory verification notes and Weekly Activities discrepancy log.',
      validationNeeded: 'Confirm live term-time and school-holiday schedules directly with Oldham Youth Service, Yuvanis, and Fullcircle NW.',
      developmentOpportunity: 'Maintain a single, regularly updated borough-wide Young Futures youth timetable.',
      priority: 'High',
      suggestedLead: 'Oldham Council Youth Service & VCFSE Partners',
      stakeholderStatus: 'Awaiting provider confirmation',
    },
    {
      gapId: 'GAP-05',
      category: 'Unverified Faith Sector & Grassroots Community Provision',
      geographicScope: 'Borough-wide',
      themeAffected: 'Community Engagement and Volunteering; Targeted and Vulnerable Groups',
      potentialGapDescription: '148 historical (2010) faith building leads remain unverified for current operational status, street addresses, and active youth provision.',
      evidenceBasis: 'Oldham Infrastructure Study (Sept 2010) faith building audit.',
      validationNeeded: 'Work with Action Together, Oldham Interfaith Forum, and local faith leaders to capture active faith-based youth offers.',
      developmentOpportunity: 'Unlock trusted neighbourhood faith and VCFSE venues as Young Futures delivery spokes.',
      priority: 'High',
      suggestedLead: 'Action Together & Oldham Interfaith Forum',
      stakeholderStatus: 'Awaiting partner engagement',
    },
    {
      gapId: 'GAP-06',
      category: 'Mental Health & CAMHS Waiting-List Visibility',
      geographicScope: 'Borough-wide',
      themeAffected: 'Mental Health and Emotional Wellbeing',
      potentialGapDescription: 'Published Oldham CAMHS figures show 744 on the waiting list (Q4 2025/26) and 12.2-week average wait (Sep 2025), but ward, age, ethnicity, and SEND breakdowns are not published.',
      evidenceBasis: 'Oldham SEND Reform Plan 2026 & Oldham ICP Mental Health Update.',
      validationNeeded: 'Request updated 2026/27 ward/demographic CAMHS and MHST data from Pennine Care NHS FT and confirm capacity of non-clinical early help (TOG Mind, Kooth).',
      developmentOpportunity: 'Co-locate early emotional wellbeing practitioners and peer support inside Young Futures Hubs.',
      priority: 'High',
      suggestedLead: 'Oldham ICP / Pennine Care NHS FT / TOG Mind',
      stakeholderStatus: 'Awaiting statutory data request',
    },
    {
      gapId: 'GAP-07',
      category: 'Thinly Recorded Specialist Themes (Youth Justice, Young Carers, Digital)',
      geographicScope: 'Borough-wide',
      themeAffected: 'Youth Justice and Prevention; Young Carers; Digital and Technology',
      potentialGapDescription: 'Relatively few distinct records appear under Youth Justice and Prevention, Young Carers, and Digital & Technology compared with universal sports and education.',
      evidenceBasis: 'Theme coverage counts in 03 - Theme Summary.',
      validationNeeded: 'Confirm service-level offers with Positive Steps, Youth Justice Service, Virtual School, and local digital/STEM partners.',
      developmentOpportunity: 'Embed warm, non-stigmatising referral pathways from specialist teams into universal Young Futures Hubs.',
      priority: 'Medium',
      suggestedLead: 'Positive Steps & Oldham Children’s Services',
      stakeholderStatus: 'Awaiting stakeholder validation',
    },
    {
      gapId: 'GAP-08',
      category: 'School Out-of-Hours & Year 6 Transition Potential (89 Primary & 42 Youth-Phase Sites)',
      geographicScope: 'All 20 Wards',
      themeAffected: 'Education and Learning; Youth Clubs and Youth Provision',
      potentialGapDescription: '42 secondary/SEND/college sites are included as institutional bases and 89 primary schools (serving Year 6 age 10–11) are tracked as supplementary assets, with out-of-hours youth lettings not yet confirmed.',
      evidenceBasis: 'DfE Education Places dataset (135 sites total).',
      validationNeeded: 'Survey schools and academies on existing open-access after-school clubs, HAF hosting, and community lettings.',
      developmentOpportunity: 'Partner with schools in under-served wards to host 4–6pm youth clubs and Year 6-to-7 transition sessions.',
      priority: 'Medium',
      suggestedLead: 'Oldham Education Partnership & Schools Forum',
      stakeholderStatus: 'Awaiting school engagement',
    },
  ];

  const actionTracker: ActionTrackerRow[] = [
    {
      actionId: 'ACT-01',
      priority: 'High',
      themeOrArea: 'Youth Clubs and Youth Provision',
      relatedRefIds: 'Honeywell, Yew Tree, Coldhurst, Crossley, Eequ blocks',
      actionDescription: 'Confirm live term-time and school-holiday schedules for Oldham Youth Service neighbourhood clubs and community Eequ youth blocks.',
      owner: 'Oldham Council Youth Service & VCFSE Lead',
      targetDate: 'TBC – Pre-Workshop 2',
      status: 'Not Started',
      notes: 'Includes confirming exact age bands and holiday dates.',
    },
    {
      actionId: 'ACT-02',
      priority: 'High',
      themeOrArea: 'Community Engagement and Volunteering',
      relatedRefIds: '148 Historical Faith Leads & Grassroots VCFSE',
      actionDescription: 'Run targeted VCFSE, grassroots sport, and faith-sector engagement with Action Together and Oldham Interfaith Forum to verify active youth provision.',
      owner: 'Action Together / VCFSE Engagement Lead',
      targetDate: 'TBC – Workshop 1',
      status: 'Not Started',
      notes: 'Verify which of the 148 historical (2010) faith venues actively deliver youth activities.',
    },
    {
      actionId: 'ACT-03',
      priority: 'High',
      themeOrArea: 'SEND and Inclusive Provision',
      relatedRefIds: 'All SEND-Specific & Universal Records',
      actionDescription: 'Validate age 18–25 SEND eligibility, wheelchair access, personal care, 1:1 staffing, and referral/funding criteria with POINT, SENDIASS, and providers.',
      owner: 'SEND Commissioning & POINT Representative',
      targetDate: 'TBC – Workshop 2',
      status: 'Not Started',
      notes: 'Confirm mainstream accessibility adjustments at Oldham Active and Youth Service venues.',
    },
    {
      actionId: 'ACT-04',
      priority: 'High',
      themeOrArea: 'Mental Health and Emotional Wellbeing',
      relatedRefIds: 'CAMHS, MHST, Crisis, TOG Mind, Kooth',
      actionDescription: 'Obtain updated 2026/27 CAMHS waiting times with ward, age, ethnicity, and SEND breakdowns, plus confirm non-clinical early help referral interfaces.',
      owner: 'Oldham ICP / Pennine Care NHS FT Lead',
      targetDate: 'TBC – Data Request',
      status: 'Not Started',
      notes: 'Clarify baseline 744 waiting list (Q4 2025/26) vs 618 awaiting initial assessment (Sep 2025).',
    },
    {
      actionId: 'ACT-05',
      priority: 'High',
      themeOrArea: 'Operational Data Completeness',
      relatedRefIds: 'Master Matrix (rows with "Not yet confirmed")',
      actionDescription: 'Collect missing capacity/vacancy figures, exact postcodes for unpinned venues, and direct contacts during district stakeholder workshops.',
      owner: 'Young Futures Programme Team',
      targetDate: 'TBC – Ongoing Workshops',
      status: 'Not Started',
      notes: 'Use editable columns (AF–AK) in 01 - Existing Offer and log updates in 09 - Stakeholder Feedback.',
    },
    {
      actionId: 'ACT-06',
      priority: 'Medium',
      themeOrArea: 'Education and Learning / Parks & Open Spaces',
      relatedRefIds: '42 Youth-Phase Schools & 16+ Youth Parks',
      actionDescription: 'Audit after-school open-access clubs and HAF hosting across schools, plus confirm lighting and detached youth outreach plans for skateparks and MUGAs.',
      owner: 'Education Partnership & Place / Parks Lead',
      targetDate: 'TBC – Phase 2 Mapping',
      status: 'Not Started',
      notes: 'Include Year 6 (age 10–11) transition opportunities across the 89 primary schools.',
    },
  ];

  const distinctCommonServices = new Set(rows.map((r) => r.commonServiceId)).size;

  const reconciliation: ReconciliationSummary = {
    totalRawSourceRecords,
    totalMasterMatrixRows: rows.length,
    uniqueProviders: providers.length,
    distinctCommonServices,
    pinnedDeliveryLocations: pinnedCount,
    boroughWideOrOnlineRows: boroughWideCount,
    duplicatesMergedOrExpanded,
    outOfScopeAgeRecords: activityOutOfScopeEarlyYears,
    supplementaryInventoryExcluded:
      educationPrimarySupplementary + parksSupplementary + OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length,
    historicalUnverifiedLeadsExcluded: FAITH_BUILDINGS_PACK_META.totalRecords,
    healthAuditExclusions: HEALTH_UNRESOLVED_AUDIT.length,
    confirmedRows,
    requiresValidationRows: rows.length - confirmedRows,
    sendSpecificRows,
    sendInclusiveRows,
    byTheme,
    byDistrict,
    byWard,
    missingFieldCounts,
  };

  return {
    records: rows,
    providers,
    sources,
    gapsAndOpportunities,
    actionTracker,
    reconciliation,
  };
}

const isDirectRun = process.argv[1]?.endsWith('extract_existing_offer.ts');
if (isDirectRun) {
  const res = extractExistingOfferDataset();
  console.log('=== UPDATED EXTRACTION & RECONCILIATION VERIFICATION ===');
  console.log(JSON.stringify(res.reconciliation, null, 2));
  const invalidThemes = res.records.filter((r) => !(PRIMARY_THEMES as readonly string[]).includes(r.primaryTheme));
  const blankRefs = res.records.filter((r) => !r.referenceId || !r.commonServiceId);
  const invalidDistricts = res.records.filter((r) => !(DISTRICT_VALUES as readonly string[]).includes(r.district));
  const invalidWards = res.records.filter((r) => !(WARD_VALUES as readonly string[]).includes(r.ward));
  console.log('Integrity checks:', {
    invalidThemes: invalidThemes.length,
    blankRefs: blankRefs.length,
    invalidDistricts: invalidDistricts.length,
    invalidWards: invalidWards.length,
  });
  for (const s of res.sources) {
    const diff = s.rawRecordCount - (s.includedRows + s.mergedOrExpandedCount + s.excludedOrSupplementaryCount);
    if (diff !== 0) console.error('Source balance error:', s.sourceId, diff);
  }
  if (invalidThemes.length || blankRefs.length || invalidDistricts.length || invalidWards.length) {
    process.exit(1);
  }
}

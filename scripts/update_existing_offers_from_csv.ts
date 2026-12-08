/**
 * Regenerates /src/data/existingOfferMatrixData.ts directly from the user's updated
 * Young_Futures_Existing_Offers_ea560ec8.csv (185 curated Oldham existing youth offers).
 *
 * Preserves canonical venueIds for cross-layer links (Education, Health, Activities),
 * resolves verified coordinates from bundled ONS/OSM/postcodes.io datasets (never invents pins),
 * and preserves clean UTF-8 typography (–, £, é, ½, ¾).
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  MASTER_MATRIX_OUTREACH_RECORDS,
  MASTER_MATRIX_PINNED_RECORDS,
  MASTER_MATRIX_VENUES,
} from '../src/data/existingOfferMatrixData.ts';
import type {
  ExistingOfferCategory,
  ExistingOfferRecord,
  ExistingOfferVenue,
  OfferGroupCode,
  OutreachReferralRecord,
  ScheduleType,
} from '../src/data/existingOfferData.ts';
import { OLDHAM_LIBRARIES_DATA } from '../src/data/oldhamLibrariesData.ts';
import { OLDHAM_EARLY_HELP_CSC_DATA } from '../src/data/oldhamEarlyHelpCscData.ts';
import { HEALTH_SERVICES, HEALTH_VENUES } from '../src/data/healthServicesData.ts';
import { ASYLUM_SUPPORT_VENUES } from '../src/data/asylumProvisionVenues.ts';
import { OLDHAM_PARKS_OPEN_SPACE_DATA } from '../src/data/oldhamParksOpenSpaceData.ts';
import { ACTIVITY_RECORDS, ACTIVITY_VENUES } from '../src/data/activitiesAccessData.ts';
import { EDUCATION_PLACES } from '../src/data/educationPlacesData.ts';

const CSV_PATH = path.resolve(
  process.cwd(),
  'public/assets/aistudio/Young_Futures_Existing_Offers_ea560ec8.csv'
);
const OUT_PATH = path.resolve(process.cwd(), 'src/data/existingOfferMatrixData.ts');

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQ = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function cleanText(raw: string): string {
  return raw
    .replace(/\b10\?(?=[–-])/g, '10½')
    .replace(/\b13\?(?=[–-])/g, '13½')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanDomain(raw: string): string {
  return raw.replace(/\s*[↗?]\s*$/, '').trim();
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 42);
}

interface CoordCandidate {
  venueId: string;
  name: string;
  postcode: string;
  lat: number;
  lng: number;
  priority: number;
}

function buildCoordPool(): CoordCandidate[] {
  const pool: CoordCandidate[] = [];

  // Priority 1: Existing MASTER_MATRIX_VENUES (preserves cross-layer venueIds!)
  for (const v of MASTER_MATRIX_VENUES) {
    pool.push({
      venueId: v.venueId,
      name: v.name,
      postcode: v.postcode.toUpperCase().replace(/\s+/, ' '),
      lat: v.position.lat,
      lng: v.position.lng,
      priority: 1,
    });
  }

  // Priority 2: Family Hubs with canonical IDs used by Health & Activities
  const hubCanonicalId: Record<string, string> = {
    'fh-beever': 'beever-family',
    'fh-stanley-road': 'stanley-family',
    'fh-medlock-vale': 'medlock-family',
    'fh-spring-meadows': 'spring-family',
    'fh-shaw-crompton': 'shaw-family',
    'eh-chadderton-wellbeing': 'chadderton-leisure',
    'eh-failsworth-town-hall': 'failsworth-town-hall',
    'eh-royton-town-hall': 'royton-town-hall-hub',
    'eh-mash-civic': 'oldham-mash-front-door',
  };
  for (const h of OLDHAM_EARLY_HELP_CSC_DATA.earlyHelpHubs) {
    pool.push({
      venueId: hubCanonicalId[h.id] ?? h.id,
      name: `${h.name}, ${h.address}`,
      postcode: h.postcode.toUpperCase().replace(/\s+/, ' '),
      lat: h.lat,
      lng: h.lng,
      priority: 2,
    });
  }

  // Priority 3: Oldham Libraries
  const libCanonicalId: Record<string, string> = {
    'lib-oldham-central': 'oldham-library',
    'lib-chadderton': 'chadderton-leisure',
    'lib-failsworth': 'failsworth-town-hall',
    'lib-fitton-hill': 'fitton-hill-library',
    'lib-lees': 'lees-library',
    'lib-limehurst': 'limehurst-library',
    'lib-northmoor': 'northmoor-library',
  };
  for (const b of OLDHAM_LIBRARIES_DATA.branches) {
    pool.push({
      venueId: libCanonicalId[b.id] ?? b.id,
      name: `${b.name}, ${b.address}`,
      postcode: b.postcode.toUpperCase().replace(/\s+/, ' '),
      lat: b.lat,
      lng: b.lng,
      priority: 3,
    });
  }

  // Priority 4: Health Venues
  for (const h of HEALTH_VENUES) {
    pool.push({
      venueId: h.venueId,
      name: `${h.venueName}, ${h.address}`,
      postcode: h.postcode.toUpperCase().replace(/\s+/, ' '),
      lat: h.lat,
      lng: h.lng,
      priority: 4,
    });
  }

  // Priority 5: Asylum Venues
  for (const a of ASYLUM_SUPPORT_VENUES) {
    pool.push({
      venueId: a.id === 'oldham-library' ? 'oldham-library' : a.id,
      name: a.publicAddress,
      postcode: a.postcode.toUpperCase().replace(/\s+/, ' '),
      lat: a.position.lat,
      lng: a.position.lng,
      priority: 5,
    });
  }

  // Priority 6: Activity Venues
  for (const a of ACTIVITY_VENUES) {
    pool.push({
      venueId: a.venueId,
      name: `${a.name}, ${a.address}`,
      postcode: a.postcode.toUpperCase().replace(/\s+/, ' '),
      lat: a.lat,
      lng: a.lng,
      priority: 6,
    });
  }

  // Priority 7: Parks & Skateparks
  for (const p of OLDHAM_PARKS_OPEN_SPACE_DATA.sites) {
    pool.push({
      venueId: p.id === 'park-1' ? 'alexandra-park' : p.id,
      name: p.name,
      postcode: p.id === 'park-1' ? 'OL8 2BN' : '',
      lat: p.lat,
      lng: p.lng,
      priority: 7,
    });
  }

  // Priority 8: Education Places (verified DfE GIAS coordinates, e.g. Oasis Academy Oldham)
  for (const ed of EDUCATION_PLACES) {
    pool.push({
      venueId: slugify(ed.name),
      name: `${ed.name}, ${ed.address}`,
      postcode: ed.postcode.toUpperCase().replace(/\s+/, ' '),
      lat: ed.position.lat,
      lng: ed.position.lng,
      priority: 8,
    });
  }

  // Priority 9: Verified Oldham Postcodes (ONS / postcodes.io checked inside Oldham borough)
  const verifiedNewVenues: Array<{
    venueId: string;
    name: string;
    postcode: string;
    lat: number;
    lng: number;
  }> = [
    { venueId: 'clydesdale-house', name: 'Clydesdale House (Coppice Community Hub)', postcode: 'OL8 1BT', lat: 53.529082, lng: -2.116465 },
    { venueId: 'primrose-centre', name: 'Primrose Centre (9 Magnolia Gardens)', postcode: 'OL8 1HX', lat: 53.534277, lng: -2.117248 },
    { venueId: 'european-islamic-centre', name: '79 Manchester Road (European Islamic Centre)', postcode: 'OL8 4LN', lat: 53.528704, lng: -2.134551 },
    { venueId: 'madina-institute', name: 'Madina Institute Masjid and Community Hub, Carlson House', postcode: 'OL4 1HU', lat: 53.542397, lng: -2.092085 },
    { venueId: 'impact-community-church', name: 'Impact Community Church St James', postcode: 'OL8 4QT', lat: 53.522667, lng: -2.139102 },
    { venueId: 'uppermill-civic-hall', name: 'Uppermill Civic Hall', postcode: 'OL3 6AE', lat: 53.54779, lng: -2.004246 },
    { venueId: 'oldham-community-box', name: '11 Primrose (Oldham Community Box CIC)', postcode: 'OL8 1HQ', lat: 53.535176, lng: -2.116617 },
    { venueId: 'xanadu-dance-troupe', name: '36 Ralstone Avenue', postcode: 'OL8 1LY', lat: 53.530275, lng: -2.109589 },
    { venueId: 'aim-high-enterprise', name: '426 Middleton Road, Chadderton', postcode: 'OL9 6PY', lat: 53.544636, lng: -2.137665 },
    { venueId: 'vision-oak-community', name: 'Vision (OAK Community Development)', postcode: 'OL9 6QB', lat: 53.544682, lng: -2.128761 },
    { venueId: 'autism-family-support', name: '167 Union Street (Autism Family Support)', postcode: 'OL1 1TD', lat: 53.541738, lng: -2.106087 },
    { venueId: 'marlborough-resource-centre', name: 'Marlborough Resource Centre', postcode: 'OL4 1EG', lat: 53.53862, lng: -2.105355 },
    { venueId: 'groundwork-environmental-centre', name: 'Environmental Centre (Groundwork Greater Manchester)', postcode: 'OL1 4AW', lat: 53.553273, lng: -2.103474 },
    { venueId: 'elevators-sholver', name: '22 Sholver Lane (Elevators)', postcode: 'OL1 4NY', lat: 53.565704, lng: -2.080359 },
  ];
  for (const nv of verifiedNewVenues) {
    pool.push({ ...nv, priority: 9 });
  }

  return pool;
}

// Build deep URL lookup from existing datasets so links go straight to exact pages
function buildUrlLookup(): Array<{ key: string; url: string }> {
  const entries: Array<{ key: string; url: string }> = [];
  for (const r of [...MASTER_MATRIX_PINNED_RECORDS, ...MASTER_MATRIX_OUTREACH_RECORDS]) {
    if (r.directSourceUrl) {
      entries.push({ key: `${r.provider} ${r.activity}`.toLowerCase(), url: r.directSourceUrl });
    }
  }
  for (const a of ACTIVITY_RECORDS) {
    if (a.sourceUrl) {
      entries.push({ key: `${a.provider} ${a.activityName}`.toLowerCase(), url: a.sourceUrl });
    }
  }
  for (const h of HEALTH_SERVICES) {
    const u = h.website || h.sourceUrl;
    if (u) entries.push({ key: `${h.provider} ${h.serviceName}`.toLowerCase(), url: u });
  }
  for (const b of OLDHAM_LIBRARIES_DATA.branches) {
    entries.push({ key: `${b.name} ${b.shortName}`.toLowerCase(), url: b.officialUrl });
  }
  for (const a of ASYLUM_SUPPORT_VENUES) {
    entries.push({ key: `${a.provider} ${a.name}`.toLowerCase(), url: a.sourceUrl });
  }
  return entries;
}

function resolveDeepUrl(
  activity: string,
  provider: string,
  domainRaw: string,
  urlLookup: Array<{ key: string; url: string }>
): { url: string; label: string } {
  const domain = cleanDomain(domainRaw);
  const low = `${provider} ${activity}`.toLowerCase();

  // Preserve full explicit deep URLs (e.g. Action Together directory listings) verbatim
  if (/^https?:\/\//i.test(domain)) {
    try {
      const host = new URL(domain).hostname.replace(/^www\./, '');
      return { url: domain, label: host };
    } catch {
      return { url: domain, label: domain };
    }
  }

  // Exact high-precision URL matches
  if (low.includes('mahdlo') && low.includes('otw') || low.includes('create as a company') || low.includes('performance lab') || low.includes('show makers')) {
    return { url: 'https://www.mahdloyz.org/oldham-theatre-workshop-at-mahdlo/', label: domain || 'mahdloyz.org' };
  }
  if (low.includes('mahdlo') && low.includes('ability')) {
    return { url: 'https://www.mahdloyz.org/ability/', label: domain || 'mahdloyz.org' };
  }
  if (low.includes('mahdlo')) {
    return { url: 'https://www.mahdloyz.org/whats-on/opening-times/', label: domain || 'mahdloyz.org' };
  }
  if (low.includes('oldham youth service') || low.includes('youth council') || low.includes('barrier breakers') || low.includes('children in care council')) {
    return { url: 'https://www.oldham.gov.uk/homepage/1581/oldham_youth_services', label: domain || 'oldham.gov.uk' };
  }
  if (low.includes('family hub') || domain === 'familyhubs.oldham.gov.uk') {
    return { url: 'https://www.oldham.gov.uk/familyhubs', label: domain || 'familyhubs.oldham.gov.uk' };
  }
  if (low.includes('haf') && provider.toLowerCase().includes('oldham council')) {
    return { url: 'https://www.oldham.gov.uk/a_to_z/service/541/holiday_activities_and_food_programme_haf', label: domain || 'oldham.gov.uk' };
  }
  if (low.includes('get oldham working')) {
    return { url: 'https://www.oldham.gov.uk/getoldhamworking', label: domain || 'oldham.gov.uk' };
  }
  if (low.includes('lifelong learning')) {
    return { url: 'https://www.oldham.gov.uk/lifelonglearning', label: domain || 'oldham.gov.uk' };
  }
  if (low.includes('kooth')) {
    return { url: 'https://www.kooth.com/', label: domain || 'kooth.com' };
  }
  if (low.includes('talking therapies')) {
    return { url: 'https://www.penninecare.nhs.uk/services/oldham-talking-therapies', label: domain || 'penninecare.nhs.uk' };
  }
  if (low.includes('camhs')) {
    return { url: 'https://www.penninecare.nhs.uk/services/oldham-camhs', label: domain || 'penninecare.nhs.uk' };
  }
  if (low.includes('urgent mental health helpline')) {
    return { url: 'https://www.penninecare.nhs.uk/services/mental-health-helpline', label: domain || 'penninecare.nhs.uk' };
  }
  if (low.includes('thrive in education') || low.includes('mhst')) {
    return { url: 'https://www.penninecare.nhs.uk/services/oldham-mental-health-support-team', label: domain || 'penninecare.nhs.uk' };
  }
  if (low.includes('positive steps')) {
    return { url: 'https://www.positive-steps.org.uk/', label: domain || 'positive-steps.org.uk' };
  }
  if (low.includes('chathealth') || low.includes('school nursing')) {
    return { url: 'https://www.northerncarealliance.nhs.uk/our-services/oldham-school-nursing-service', label: domain || 'northerncarealliance.nhs.uk' };
  }
  if (low.includes('sexual health') || low.includes('sti home test')) {
    return { url: 'https://www.thesexualhealthhub.co.uk/services-near-you/oldham/', label: domain || 'thesexualhealthhub.co.uk' };
  }
  if (low.includes('early break') || low.includes('myno')) {
    return { url: 'https://earlybreak.co.uk/', label: domain || 'earlybreak.co.uk' };
  }
  if (low.includes('turning point') || low.includes('roar')) {
    return { url: 'https://www.turning-point.co.uk/services/roar', label: domain || 'turning-point.co.uk' };
  }
  if (low.includes('oldham council parks') || low.includes('skatepark') || low.includes('recreation ground') || low.includes('park —')) {
    return { url: 'https://www.oldham.gov.uk/parks', label: domain || 'oldham.gov.uk' };
  }

  // Try matching existing URL with same domain
  const domainLow = domain.toLowerCase();
  if (domainLow) {
    const tokens = activity
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 3);
    let bestUrl = '';
    let bestScore = 0;
    for (const e of urlLookup) {
      if (!e.url.toLowerCase().includes(domainLow)) continue;
      let score = 0;
      for (const tok of tokens) {
        if (e.key.includes(tok)) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        bestUrl = e.url;
      }
    }
    if (bestUrl && bestScore >= 2) {
      return { url: bestUrl, label: domain };
    }
    return {
      url: domain.startsWith('http') ? domain : `https://${domain}`,
      label: domain,
    };
  }

  return { url: 'https://www.oldham.gov.uk/', label: 'oldham.gov.uk' };
}

function mapCategoryAndGroups(
  category: string,
  dtcMatch: string,
  activity: string,
  provider: string,
  where: string
): {
  category: ExistingOfferCategory;
  primaryGroup: OfferGroupCode;
  groups: OfferGroupCode[];
  supportTier: string;
  sector: string;
} {
  const catLow = category.toLowerCase();
  const actLow = `${activity} ${provider} ${where}`.toLowerCase();

  let sector = 'Voluntary & Community Sector (VCFSE)';
  if (/oldham council|oldham youth service|oldham libraries|gallery oldham|oldham music|best start family hub|lifelong learning|castleshaw|get oldham working|oldham theatre workshop|miocare/i.test(provider)) {
    sector = 'Local Authority (Oldham Council)';
  } else if (/nhs|pennine care|northern care alliance|hcrg|kooth/i.test(provider)) {
    sector = 'NHS / Commissioned Health';
  } else if (/oldham active/i.test(provider)) {
    sector = 'Leisure Trust / Social Enterprise';
  } else if (/college|school|academy/i.test(provider)) {
    sector = 'Education (School / College)';
  } else if (/cookery school|resilient minds wellbeing ltd|upturn enterprise limited/i.test(provider)) {
    sector = 'Private / Independent Provider';
  } else if (/baptist|islamic|madina|impact community church|church/i.test(`${provider} ${where}`) || dtcMatch.toLowerCase().includes('faith')) {
    sector = 'Faith & Community Partnership';
  }

  // Determine OfferCategory + OfferGroupCode (G01–G12)
  if (catLow === 'youth clubs') {
    const isSchool = /academy|primary school/i.test(where);
    const isTargeted = /lgbtqia|man project|care-experienced|girls/i.test(actLow);
    const isCouncil = provider.toLowerCase().includes('oldham youth service');
    const isFaith = sector === 'Faith & Community Partnership';
    return {
      category: isFaith ? 'Faith' : isSchool ? 'School-based' : isCouncil ? 'Council youth' : 'Voluntary and community',
      primaryGroup: isTargeted ? 'G10' : 'G01',
      groups: isFaith ? ['G01', 'G04'] : isTargeted ? ['G10', 'G01'] : ['G01'],
      supportTier: isTargeted ? '2. Targeted Support' : '1. Universal (Open Access)',
      sector,
    };
  }
  if (
    catLow === 'sports & fitness' ||
    catLow === 'sports & physical activity' ||
    catLow === 'park, courts & skatepark' ||
    catLow === 'park & sports facilities'
  ) {
    const isSend = /ability counts|pan-disability|disability/i.test(actLow);
    return {
      category: 'Leisure',
      primaryGroup: 'G02',
      groups: isSend ? ['G02', 'G08'] : ['G02'],
      supportTier: isSend ? '2. Targeted / SEND Inclusive' : '1. Universal (Open Access)',
      sector,
    };
  }
  if (catLow === 'arts, music & drama' || catLow === 'arts, music & creativity') {
    const isHealth = /tog mind|wellbeing/i.test(actLow);
    return {
      category: isHealth ? 'Health' : 'Arts and culture',
      primaryGroup: 'G03',
      groups: isHealth ? ['G03', 'G09'] : ['G03'],
      supportTier: '1. Universal (Open Access)',
      sector,
    };
  }
  if (catLow === 'send clubs & short breaks' || catLow === 'send advice & young adult support') {
    return {
      category: 'Family support',
      primaryGroup: 'G08',
      groups: /music|choir|performing arts|sensory/i.test(actLow)
        ? ['G08', 'G03']
        : /cycling|multisport|fitness|cricket/i.test(actLow)
        ? ['G08', 'G02']
        : ['G08'],
      supportTier: '2. Targeted / 3. Specialist SEND',
      sector,
    };
  }
  if (catLow === 'gaming, coding & hobbies') {
    return {
      category: /library/i.test(provider) ? 'Arts and culture' : 'Voluntary and community',
      primaryGroup: 'G03',
      groups: ['G03', 'G01'],
      supportTier: '1. Universal (Open Access)',
      sector,
    };
  }
  if (catLow === 'scouts, guides & youth voice') {
    const isVoice = /council|barrier breakers|cicc|leadership|voice/i.test(actLow);
    const isSend = /barrier breakers|send/i.test(actLow);
    const isCouncil = provider.toLowerCase().includes('oldham youth service');
    return {
      category: isCouncil ? 'Council youth' : 'Voluntary and community',
      primaryGroup: isVoice ? 'G12' : 'G04',
      groups: isSend ? ['G12', 'G08'] : isVoice ? ['G12', 'G01'] : ['G04', 'G01'],
      supportTier: isSend ? '2. Targeted / SEND Voice' : '1. Universal (Open Access)',
      sector,
    };
  }
  if (catLow === 'holiday activities') {
    return {
      category: /oldham active/i.test(provider) ? 'Leisure' : 'Voluntary and community',
      primaryGroup: 'G01',
      groups: ['G01', 'G02'],
      supportTier: /haf/i.test(actLow) ? '2. Targeted (HAF / FSM Eligible)' : '1. Universal (Open Access)',
      sector,
    };
  }
  if (catLow === 'mental health & wellbeing' || catLow === 'health & substance support') {
    if (/knife crime/i.test(actLow)) {
      return {
        category: 'Voluntary and community',
        primaryGroup: 'G11',
        groups: ['G11', 'G09'],
        supportTier: '2. Targeted / Violence Prevention',
        sector,
      };
    }
    return {
      category: 'Health',
      primaryGroup: 'G09',
      groups: /camhs|crisis|urgent|roar|myno/i.test(actLow) ? ['G09', 'G10'] : ['G09'],
      supportTier: /camhs|crisis|urgent/i.test(actLow) ? '3. Specialist Clinical' : '1. Universal / 2. Targeted Health',
      sector,
    };
  }
  if (catLow === 'jobs, skills & training') {
    if (/tuition|raising achievement/i.test(actLow)) {
      return {
        category: 'Voluntary and community',
        primaryGroup: 'G05',
        groups: ['G05', 'G07'],
        supportTier: '1. Universal / Academic Enrichment',
        sector,
      };
    }
    const isSend = /send|ehcp|internship/i.test(actLow);
    const isRefugee = /refugee|asylum/i.test(actLow);
    return {
      category: /college/i.test(provider) ? 'School and college' : 'Employment',
      primaryGroup: 'G07',
      groups: isSend ? ['G07', 'G08'] : isRefugee ? ['G07', 'G10'] : ['G07'],
      supportTier: isSend
        ? '2. Targeted SEND Transition'
        : isRefugee
        ? '2. Targeted (Refugees & Asylum Seekers)'
        : '1. Universal / 2. Targeted Employment',
      sector,
    };
  }
  if (catLow === 'young carers, care leavers & youth support') {
    if (/youth justice|turnaround/i.test(actLow)) {
      return {
        category: 'Voluntary and community',
        primaryGroup: 'G11',
        groups: ['G11', 'G10'],
        supportTier: '2. Targeted / 3. Youth Justice Prevention',
        sector,
      };
    }
    if (/migrant housing/i.test(actLow)) {
      return {
        category: 'Housing',
        primaryGroup: 'G10',
        groups: ['G10', 'G06'],
        supportTier: '2. Targeted Support',
        sector,
      };
    }
    if (/welcome project|baptist/i.test(actLow)) {
      return {
        category: 'Faith',
        primaryGroup: 'G10',
        groups: ['G10', 'G04'],
        supportTier: '2. Targeted Support',
        sector,
      };
    }
    return {
      category: 'Family support',
      primaryGroup: 'G10',
      groups: ['G10', 'G06'],
      supportTier: '2. Targeted Support',
      sector,
    };
  }
  if (catLow === 'family & community hubs') {
    return {
      category: 'Family support',
      primaryGroup: 'G06',
      groups: ['G06', 'G08'],
      supportTier: /mash|safeguarding/i.test(actLow) ? '3. Statutory / Early Help Front Door' : '1. Universal / 2. Early Help',
      sector,
    };
  }
  if (catLow === 'library & study space') {
    return {
      category: 'Arts and culture',
      primaryGroup: 'G03',
      groups: ['G03', 'G05'],
      supportTier: '1. Universal (Open Access)',
      sector,
    };
  }

  return {
    category: 'Voluntary and community',
    primaryGroup: 'G04',
    groups: ['G04'],
    supportTier: '1. Universal (Open Access)',
    sector,
  };
}

function inferScheduleType(whenText: string): ScheduleType {
  const low = whenText.toLowerCase();
  if (/appointment|referral|call|order online/i.test(low)) return 'appointments';
  if (/open daily|mon–thu|tue–thu|weekday.*hours|daylight hours|24 hours|bookable slots/i.test(low)) {
    return 'opening_hours';
  }
  return 'programme';
}

function inferTermHolidayPattern(whenText: string, category: string): string {
  const low = whenText.toLowerCase();
  const parts: string[] = [];
  if (/4:00pm|3:30pm|4:30pm|5:00pm|5:30pm|open daily|mon–thu.*7:00pm|mon–thu.*8:00pm|mon–thu.*9:30pm|after-school|4–6pm/i.test(low)) {
    parts.push('4–6pm weekday: Yes');
  }
  if (/sat|sun|weekend|open daily|24 hours|daylight/i.test(low)) {
    parts.push('Weekend: Yes');
  }
  if (/holiday|haf|year-round|open daily|24 hours|daylight/i.test(low)) {
    parts.push('School holidays: Yes');
  } else if (/term-time|termly|academic year/i.test(low)) {
    parts.push('Term-time schedule (check holiday dates)');
  }
  if (parts.length === 0) {
    return `${category} · Check provider for holiday dates`;
  }
  return parts.join(' · ');
}

function main() {
  const raw = fs.readFileSync(CSV_PATH, 'utf8').replace(/^\uFEFF/, '');
  const parsed = parseCsv(raw);
  const dataRows = parsed.slice(1);

  const coordPool = buildCoordPool();
  const urlLookup = buildUrlLookup();

  const venuesMap = new Map<string, ExistingOfferVenue>();
  const pinnedRecords: ExistingOfferRecord[] = [];
  const outreachRecords: OutreachReferralRecord[] = [];

  // Explicit park matcher so every park gets exact verified coordinates
  const parkMatchers: Array<{ test: RegExp; poolId: string }> = [
    { test: /coalshaw green/i, poolId: 'skate-1' },
    { test: /royton park/i, poolId: 'skate-4' },
    { test: /uppermill park|king george v/i, poolId: 'park-35' },
    { test: /shawside park/i, poolId: 'skate-3' },
    { test: /medlock vale skatepark/i, poolId: 'skate-5' },
    { test: /alexandra park/i, poolId: 'alexandra-park' },
    { test: /chadderton hall park/i, poolId: 'park-5' },
    { test: /dunwood park/i, poolId: 'park-39' },
    { test: /werneth park/i, poolId: 'park-54' },
    { test: /stoneleigh park/i, poolId: 'park-47' },
    { test: /foxdenton park/i, poolId: 'park-8' },
    { test: /high crompton park/i, poolId: 'park-14' },
    { test: /waterhead park/i, poolId: 'park-51' },
    { test: /copster park/i, poolId: 'park-19' },
    { test: /limeside recreation ground/i, poolId: 'park-23' },
    { test: /bullcote recreation ground/i, poolId: 'park-27' },
  ];

  // Explicit postcode-to-canonical-venueId map when multiple venues share a postcode
  const specialMatches = (activity: string, where: string, pc: string): CoordCandidate | undefined => {
    const wLow = `${activity} ${where}`.toLowerCase();
    if (/civic centre/i.test(wLow)) return coordPool.find((c) => c.venueId === 'civic-centre');
    if (/oldham integrated care centre|icc/i.test(wLow)) return coordPool.find((c) => c.venueId === 'health-oldham-icc');
    if (/spindles.*west street|mash/i.test(wLow)) return coordPool.find((c) => c.venueId === 'oldham-mash-front-door');
    if (/playhouse 2/i.test(wLow)) return coordPool.find((c) => c.venueId === 'playhouse-2');
    if (/shaw youth venue/i.test(wLow)) return coordPool.find((c) => c.venueId === 'shaw-youth');
    if (/oldham library|gallery oldham/i.test(wLow)) return coordPool.find((c) => c.venueId === 'oldham-library');
    if (/chadderton wellbeing/i.test(wLow)) return coordPool.find((c) => c.venueId === 'chadderton-leisure');
    if (/failsworth town hall|failsworth library/i.test(wLow)) return coordPool.find((c) => c.venueId === 'failsworth-town-hall');
    if (/failsworth sports centre/i.test(wLow)) return coordPool.find((c) => c.venueId === 'failsworth-campus');
    if (/royton town hall community hub/i.test(wLow)) return coordPool.find((c) => c.venueId === 'royton-town-hall-hub');
    if (/royton town hall/i.test(wLow)) return coordPool.find((c) => c.venueId === 'royton-town-hall');
    if (/medlock vale family hub/i.test(wLow)) return coordPool.find((c) => c.venueId === 'medlock-family');
    if (/beever family hub/i.test(wLow)) return coordPool.find((c) => c.venueId === 'beever-family');
    if (/stanley road family hub/i.test(wLow)) return coordPool.find((c) => c.venueId === 'stanley-family');
    if (/spring meadows family hub/i.test(wLow)) return coordPool.find((c) => c.venueId === 'spring-family');
    if (/shaw & crompton family hub/i.test(wLow)) return coordPool.find((c) => c.venueId === 'shaw-family');
    if (/royal oldham hospital|reflections building/i.test(wLow)) return coordPool.find((c) => c.venueId === 'camhs');
    if (/broadfield primary school/i.test(wLow)) return coordPool.find((c) => c.venueId === 'broadfield');
    if (/oasis academy oldham/i.test(wLow)) return coordPool.find((c) => c.venueId === 'oasis-academy-oldham');
    if (/oldham college/i.test(wLow)) return coordPool.find((c) => c.venueId === 'oldham-college');
    if (/mahdlo youth zone|egerton street, ol1 3se/i.test(wLow)) return coordPool.find((c) => c.venueId === 'mahdlo');
    if (/crossley community centre|323 denton lane, ol9 9ga/i.test(wLow)) return coordPool.find((c) => c.venueId === 'crossley-centre');

    for (const pm of parkMatchers) {
      if (pm.test.test(wLow)) {
        const hit = coordPool.find((c) => c.venueId === pm.poolId);
        if (hit) return hit;
      }
    }

    if (pc) {
      const hits = coordPool.filter((c) => c.postcode === pc).sort((a, b) => a.priority - b.priority);
      if (hits.length > 0) return hits[0];
    }
    return undefined;
  };

  dataRows.forEach((cols, idx) => {
    const offerNum = String(idx + 1).padStart(3, '0');
    const offerId = `OFR-${offerNum}`;
    const id = `ofr-${offerNum}`;

    const activity = cleanText(cols[0] ?? '');
    const csvCategory = cleanText(cols[1] ?? '');
    const dtcMatch = cleanText(cols[2] ?? '');
    const whatYouCanDo = cleanText(cols[3] ?? '');
    const provider = cleanText(cols[4] ?? '');
    const area = cleanText(cols[5] ?? '');
    const where = cleanText(cols[6] ?? '');
    const whoFor = cleanText(cols[7] ?? '');
    const sendAcc = cleanText(cols[8] ?? '');
    const whenRuns = cleanText(cols[9] ?? '');
    const cost = cleanText(cols[10] ?? '');
    const howToJoin = cleanText(cols[11] ?? '');
    const websiteRaw = cleanText(cols[12] ?? '');

    const pcMatch = where.match(/\b([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b/i);
    const postcode = pcMatch ? pcMatch[1].toUpperCase().replace(/\s+/, ' ') : '';

    const isOutreachOnly =
      /across oldham|online \/ phone|multiple oldham locations|oldham delivery to confirm|oldham \/ surrounding area/i.test(area) ||
      /confidential|confirmed when you get in touch|confirmed directly|confirmed on booking|confirmed by|contact fatima|local scout huts|local halls|local community pitches|schools, youth zones|participating oldham schools|participating schools|by sms|ordered online|flexible outreach|delivered in oldham schools|bank house, shaw|st anne's rugby club|royton scout hut|not published \/ confirm|venue to confirm|agreed venue|ol16 3ns|ol15|greenacres community centre|chadderton hall park ol9 0qb; foxdenton park/i.test(
        where
      );

    const mapped = mapCategoryAndGroups(csvCategory, dtcMatch, activity, provider, where);
    const { url: directSourceUrl, label: directSourceLabel } = resolveDeepUrl(
      activity,
      provider,
      websiteRaw,
      urlLookup
    );

    const scheduleType = inferScheduleType(whenRuns);
    const termHolidayPattern = inferTermHolidayPattern(whenRuns, csvCategory);
    const baNotes = `${whatYouCanDo} · Category: ${csvCategory} (${dtcMatch}) · Area: ${area}.`;

    const isConfirmNeeded = /confirm current|confirm exact|check live booking|check upcoming|check website|call ahead|confirm entrance/i.test(
      `${whenRuns} ${whoFor} ${where} ${cost}`
    );
    const verificationStatus = isConfirmNeeded
      ? 'Updated directory listing — check live dates/details with provider'
      : 'Verified — Updated Existing Offer Directory (Dec 2026)';

    const matchedCoord = isOutreachOnly ? undefined : specialMatches(activity, where, postcode);

    if (matchedCoord) {
      if (!venuesMap.has(matchedCoord.venueId)) {
        // Use clean venue display name without trailing postcode duplication
        const cleanVenueName = where
          .replace(new RegExp(`,?\\s*${postcode.replace(/\s+/, '\\s*')}.*$`, 'i'), '')
          .trim();
        venuesMap.set(matchedCoord.venueId, {
          venueId: matchedCoord.venueId,
          name: cleanVenueName || matchedCoord.name,
          postcode: postcode || matchedCoord.postcode || 'Oldham',
          position: { lat: matchedCoord.lat, lng: matchedCoord.lng },
        });
      }

      pinnedRecords.push({
        id,
        offerId,
        venueId: matchedCoord.venueId,
        provider,
        activity,
        category: mapped.category,
        primaryGroup: mapped.primaryGroup,
        groups: mapped.groups,
        supportTier: mapped.supportTier,
        sector: mapped.sector,
        ageAndEligibility: whoFor,
        scheduleType,
        sessionOrOpening: whenRuns,
        termHolidayPattern,
        price: cost,
        bookingOrReferral: howToJoin,
        accessibility: sendAcc,
        verificationStatus,
        baNotes,
        directSourceUrl,
        directSourceLabel,
        sourceKeys: [],
        checkedDate: '7 Dec 2026',
      });
    } else {
      outreachRecords.push({
        id,
        offerId,
        provider,
        activity,
        primaryGroup: mapped.primaryGroup,
        groups: mapped.groups,
        supportTier: mapped.supportTier,
        sector: mapped.sector,
        coverage: `${area} · ${where}`,
        ageAndEligibility: whoFor,
        scheduleType,
        sessionOrOpening: whenRuns,
        termHolidayPattern,
        price: cost,
        contactOrReferralRoute: howToJoin,
        accessibility: sendAcc,
        verificationStatus,
        baNotes,
        directSourceUrl,
        directSourceLabel,
        sourceKeys: [],
        checkedDate: '7 Dec 2026',
      });
    }
  });

  const venues = Array.from(venuesMap.values());

  const fileContent = `// Auto-generated directly from Young_Futures_Existing_Offers_ea560ec8.csv (7 Dec 2026: ${dataRows.length} curated offers)
// ${venues.length} verified venues (${pinnedRecords.length} pinned offers) + ${outreachRecords.length} borough-wide/outreach/confidential-venue offers.
import type {
  ExistingOfferRecord,
  ExistingOfferVenue,
  OutreachReferralRecord,
} from './existingOfferData';

export const MASTER_MATRIX_VENUES: readonly ExistingOfferVenue[] = ${JSON.stringify(venues, null, 2)} as const;

export const MASTER_MATRIX_PINNED_RECORDS: readonly ExistingOfferRecord[] = ${JSON.stringify(pinnedRecords, null, 2)} as const;

export const MASTER_MATRIX_OUTREACH_RECORDS: readonly OutreachReferralRecord[] = ${JSON.stringify(outreachRecords, null, 2)} as const;
`;

  fs.writeFileSync(OUT_PATH, fileContent, 'utf8');
  console.log('Regenerated src/data/existingOfferMatrixData.ts successfully:', {
    totalCsvRows: dataRows.length,
    venues: venues.length,
    pinnedRecords: pinnedRecords.length,
    outreachRecords: outreachRecords.length,
    totalWritten: pinnedRecords.length + outreachRecords.length,
  });

  // Verify all required cross-layer linked venueIds are present
  const requiredIds = [
    'oldham-library',
    'first-place',
    'medtia',
    'oldham-college',
    'broadfield',
    'failsworth-campus',
    'roc-academy',
    'camhs',
    'togs',
    'medlock-family',
    'beever-family',
    'spring-family',
  ];
  const missingIds = requiredIds.filter((rid) => !venuesMap.has(rid));
  console.log('Cross-layer venueId integrity check — missing:', missingIds);
}

main();

import { WARDS, type DistrictName } from './populationMetrics';
import type { LatLngPoint } from '../data/oldhamBoundary';

export type FaithCategoryId = 'all' | 'Christian' | 'Muslim' | 'Hindu';

export type FaithHistoricalDistrictId =
  | 'East Oldham'
  | 'West Oldham'
  | 'Chadderton'
  | 'Failsworth and Hollinwood'
  | 'Royton, Shaw and Crompton'
  | 'Saddleworth and Lees';

export interface FaithBuildingRecord {
  recordId: string;
  name: string;
  faithCategory: 'Christian' | 'Muslim' | 'Hindu';
  rawHistoricalDistrict: string;
  historicalDistrict: FaithHistoricalDistrictId;
  sourceDate: '2010-09';
  validationStatus: 'Historical lead - current use and address unverified';
  printedPage: 72 | 73 | 74 | 75;
  sourceUrl: string;
}

export interface FaithHistoricalDistrictSummary {
  historicalDistrict: FaithHistoricalDistrictId;
  shortLabel: string;
  approxCurrentGeographyNote: string;
  anchorPosition: LatLngPoint;
  totalCount: number;
  christianCount: number;
  muslimCount: number;
  hinduCount: number;
  printedPages: string;
}

export const FAITH_BUILDINGS_PACK_META = {
  requirement: 'Faith buildings',
  theme: 'Community and Neighbourhood Assets',
  statusLabel: 'Historical lead – current use and address unverified',
  shortBadge: 'Historical lead (2010)',
  sourceTitle: 'Oldham Infrastructure Study (September 2010)',
  sourceDate: '2010-09',
  printedPages: 'pp. 72–75 (PDF pp. 73–76)',
  sourceUrl: 'https://www.oldham.gov.uk/download/downloads/id/1028/the_infrastructure_study.pdf#page=73',
  totalRecords: 148,
  christianTotal: 112,
  muslimTotal: 34,
  hinduTotal: 2,
  evidenceSummary:
    '148 faith building leads extracted from the September 2010 Oldham Council Infrastructure Study (pp. 72–75): 112 Christian (FB-001 to FB-112), 2 Hindu (FB-113 to FB-114), and 34 Muslim (FB-115 to FB-148) grouped across 6 historical 2010 District Partnership areas.',
  validationCaveat:
    'Historical lead — current use and street address/postcode are not verified in the 2010 council table. Map badges show the 6 historical 2010 district totals rather than inventing unverified street-level building pins.',
  outstandingRequirement:
    'Verify current operational status, street addresses, postcodes, ward allocation, and youth/community provision with Oldham Interfaith Forum, Action Together, and local faith networks.',
} as const;

const BASE_PDF_URL =
  'https://www.oldham.gov.uk/download/downloads/id/1028/the_infrastructure_study.pdf';

type RawTuple = readonly [
  id: string,
  name: string,
  cat: 'Christian' | 'Muslim' | 'Hindu',
  rawDist: string,
  normDist: FaithHistoricalDistrictId,
  page: 72 | 73 | 74 | 75,
  pdfPage: 73 | 74 | 75 | 76,
];

const RAW_FAITH_RECORDS: readonly RawTuple[] = [
  ['FB-001', 'The Rectory', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-002', 'Holy Trinity Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-003', 'Salem Moravian Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-004', 'Sacred Heart RC Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-005', 'East Oldham Methodist Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-006', "St Mary's RC Church", 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-007', "Our Lady's RC Church", 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-008', 'Assembly of God Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-009', 'Bethel Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-010', 'Elim Foursquare Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-011', 'Church Lord Street. TA', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-012', 'Oldham Parish Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-013', "Moorside St Thomas'", 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-014', 'St Ambrose', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-015', 'St Annes RC Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-016', 'Church of St Stephen and All Martyrs', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-017', 'Greenacres Congregational Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-018', 'Glodwick Baptist Church, Medina Building', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-019', 'St Mark with Christ Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-020', 'St Barnabas C of E Church', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-021', "St James' Church", 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-022', 'St Matthews and St Aidans Church-Salvation Army', 'Christian', 'East Oldham', 'East Oldham', 72, 73],
  ['FB-023', 'All Saints Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-024', 'Christ Church C of E Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-025', 'Bardsley Methodist Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-026', 'Holy Trinity Church Bardsley', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-027', 'Ashton Road Congregational Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-028', 'Dovetales Christian Centre', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-029', 'Holy Rosary Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-030', 'Church of the Nazarene', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-031', 'Holy Trinity Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-032', 'Honeywell Lane Methodist Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-033', 'Northmoor Methodist Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-034', 'Oldham Baptist Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-035', "St Patrick's Presbytery", 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-036', "St Cuthbert's Church", 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-037', 'Werneth St Thomas', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-038', "St Michael's", 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-039', "St Paul's C of E Church", 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-040', 'Convent of Mercy', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-041', 'Unitarian Chapel', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-042', 'Hope Congregational Church', 'Christian', 'West Oldham', 'West Oldham', 72, 73],
  ['FB-043', "St Saviour's Church", 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-044', 'Hollinwood Bible Mission', 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-045', 'South Chadderton Methodist Church', 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-046', 'Chadderton Congregational Church', 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-047', 'Corpus Christi', 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-048', 'St George', 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-049', 'Emmanuel Church with St Georges', 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-050', "St Herbert's Presbytery", 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-051', "St Luke's", 'Christian', 'Chadderton', 'Chadderton', 72, 73],
  ['FB-052', "St Mark's", 'Christian', 'Chadderton', 'Chadderton', 73, 74],
  ['FB-053', "St Matthew's C of E Church", 'Christian', 'Chadderton', 'Chadderton', 73, 74],
  ['FB-054', 'Beulah Baptist and United Reformed Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-055', "St Margaret's", 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-056', 'Roman Road Independent Methodist Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-057', 'Woodhouses Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-058', 'Holy Family Parish RC Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-059', 'Gospel Mission', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-060', 'The Church of the Holy Family', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-061', "St James' Church", 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-062', 'Failsworth Salvation Army', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-063', 'Hollins Methodist Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-064', 'Holy Trinity Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-065', 'Hope Methodist Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-066', "St Mary's Presbytery", 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-067', 'Macedonia United Reform Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-068', 'Limeside Methodist Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-069', 'New Life Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-070', "St John's Church", 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-071', 'The Pais Mission centre Faithworks Christian Cultural Centre', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-072', 'Zion Baptist Church', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-073', 'PBF Oldham Parish', 'Christian', 'Failsworth and Hollinwood', 'Failsworth and Hollinwood', 73, 74],
  ['FB-074', "St Andrew's Methodist Church", 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-075', 'Westwood Moravian Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-076', "St Mary's High Crompton", 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-077', 'The Salvation Army Citadel', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-078', 'Bethesda Baptist Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-079', 'Gravel Hole Methodist Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-080', 'St Annes C of E Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-081', 'Heyside Congregational Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-082', 'Trinity Methodists Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-083', 'St James C of E Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-084', 'St Aiden and St Oswald Presbytery', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-085', "St Paul's Methodist Church", 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-086', "St Paul's Church", 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-087', 'Fir Lane Methodist Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-088', 'Holy Trinity Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-089', 'Shore Edge Methodist Church', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-090', "St. Joseph's RC Church", 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-091', "St. Mark's Church", 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-092', 'The Salvation Army', 'Christian', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 73, 74],
  ['FB-093', 'Springhead Congregational Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 73, 74],
  ['FB-094', 'Christ Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 73, 74],
  ['FB-095', 'Uppermill Methodist Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 73, 74],
  ['FB-096', 'Delph Methodist Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-097', 'St Thomas Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-098', 'Sacred Heart and St William', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-099', 'Holy Trinity C of E Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-100', 'St John The Baptist C of E Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-101', "St Thomas' Church", 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-102', 'Wrigley Mill Methodist Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-103', "St Anne's Church Lydgate", 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-104', "St Edward's Presbytery", 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-105', 'Greenfield Methodist Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-106', 'Christ Church Friezland', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-107', 'Delph Lane Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-108', "St Mary's", 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-109', 'Sandy Lane Community Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-110', "St. Chad's Church, Saddleworth Vicarage", 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-111', 'Zion Methodist Church', 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-112', "St Chad's Church", 'Christian', 'Saddleworth and Lees', 'Saddleworth and Lees', 74, 75],
  ['FB-113', 'Radha Krishna Temple', 'Hindu', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-114', 'Ram Swami Temple', 'Hindu', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-115', 'Madrassa Ishrad-Ul-Islam', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-116', 'Madrassa Daarul-Uloom Mohammadia', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-117', 'U.K.I.M Madrassa-Qurtaba Masjid', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-118', 'Jalalabad Mosque', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-119', 'Nusrat-ul-Islam Mosque', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-120', 'U.K.I.M Azamat-E-Islam Masjid', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-121', 'Hussaina Islamic Mission', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-122', 'Bilal Mosque', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-123', 'Khadija Education Centre', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-124', 'Dar-ul-uloom Mosque and Community Centre', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-125', 'AL-Madina Mosque', 'Muslim', 'East Oldham', 'East Oldham', 74, 75],
  ['FB-126', 'Jamia Shamsia Qamar-Ul-Uloom', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-127', 'Masjid-Al-Aqsaa', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-128', 'Madrassa Taleem-ul-Islam', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-129', 'Werneth Jamia Mosque', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-130', 'U.K.I.M Mosque', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-131', 'Coldhurst Islamic Centre', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-132', 'Shah Jalal Mosque', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-133', 'Chadderton Central Mosque and Islamic Centre', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-134', 'Oldham Muslim Centre', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-135', 'Masjid-E-Khizra', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-136', 'Madina Jamia Mosque and Islamic Centre', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-137', 'Latifiya Academy', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-138', 'Jalalia Jamiah Madrassa', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-139', 'Ghosia Academy', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-140', 'Jamia Ghousia', 'Muslim', 'West Oldham', 'West Oldham', 74, 75],
  ['FB-141', 'Nagina Mosque', 'Muslim', 'West Oldham (continuation)', 'West Oldham', 75, 76],
  ['FB-142', 'Minhaaj-ul-Quran Mosque', 'Muslim', 'West Oldham (continuation)', 'West Oldham', 75, 76],
  ['FB-143', 'Jamia Qazimia Zahidia Islamic Centre', 'Muslim', 'West Oldham (continuation)', 'West Oldham', 75, 76],
  ['FB-144', 'Jamia Masjid Ahl-e-Hadeeth', 'Muslim', 'West Oldham (continuation)', 'West Oldham', 75, 76],
  ['FB-145', 'Neville Street Madrassa', 'Muslim', 'West Oldham (continuation)', 'West Oldham', 75, 76],
  ['FB-146', 'Oldham Madani Academy', 'Muslim', 'West Oldham (continuation)', 'West Oldham', 75, 76],
  ['FB-147', 'Oldham Mosque and Islamic Centre', 'Muslim', 'West Oldham (continuation)', 'West Oldham', 75, 76],
  ['FB-148', 'Mohammadi Maktab', 'Muslim', 'Royton, Shaw and Crompton', 'Royton, Shaw and Crompton', 75, 76],
];

export const FAITH_BUILDINGS_RECORDS: readonly FaithBuildingRecord[] = RAW_FAITH_RECORDS.map(
  ([recordId, name, faithCategory, rawHistoricalDistrict, historicalDistrict, printedPage, pdfPage]) => ({
    recordId,
    name,
    faithCategory,
    rawHistoricalDistrict,
    historicalDistrict,
    sourceDate: '2010-09',
    validationStatus: 'Historical lead - current use and address unverified',
    printedPage,
    sourceUrl: `${BASE_PDF_URL}#page=${pdfPage}`,
  })
);

export const FAITH_HISTORICAL_DISTRICT_ORDER: readonly FaithHistoricalDistrictId[] = [
  'West Oldham',
  'East Oldham',
  'Failsworth and Hollinwood',
  'Royton, Shaw and Crompton',
  'Saddleworth and Lees',
  'Chadderton',
];

function getWardCenterOrFallback(wardCode: string, fallback: LatLngPoint): LatLngPoint {
  const ward = WARDS.find((w) => w.wardCode === wardCode);
  return ward ? ward.center : fallback;
}

const HISTORICAL_DISTRICT_META: Record<
  FaithHistoricalDistrictId,
  { shortLabel: string; approxNote: string; anchorWardCode: string; fallbackPos: LatLngPoint; pages: string }
> = {
  'West Oldham': {
    shortLabel: 'West Oldham (2010)',
    approxNote: '2010 District Partnership covering Coldhurst, Werneth, Alexandra & Medlock Vale',
    anchorWardCode: 'E05014665', // Werneth
    fallbackPos: { lat: 53.536, lng: -2.129 },
    pages: 'pp. 72, 74–75',
  },
  'East Oldham': {
    shortLabel: 'East Oldham (2010)',
    approxNote: "2010 District Partnership covering St Mary's, St James' & Waterhead",
    anchorWardCode: 'E05014663', // St Mary's
    fallbackPos: { lat: 53.545, lng: -2.092 },
    pages: 'pp. 72, 74',
  },
  'Failsworth and Hollinwood': {
    shortLabel: 'Failsworth & Hollinwood',
    approxNote: '2010 District Partnership covering Failsworth East, Failsworth West & Hollinwood',
    anchorWardCode: 'E05014652', // Failsworth East
    fallbackPos: { lat: 53.511, lng: -2.155 },
    pages: 'p. 73',
  },
  'Royton, Shaw and Crompton': {
    shortLabel: 'Royton, Shaw & Crompton',
    approxNote: '2010 District Partnership covering Royton North, Royton South, Shaw & Crompton',
    anchorWardCode: 'E05014656', // Royton North
    fallbackPos: { lat: 53.571, lng: -2.115 },
    pages: 'pp. 73, 75',
  },
  'Saddleworth and Lees': {
    shortLabel: 'Saddleworth & Lees',
    approxNote: '2010 District Partnership covering Saddleworth North, Saddleworth South & Saddleworth West and Lees',
    anchorWardCode: 'E05014659', // Saddleworth South
    fallbackPos: { lat: 53.548, lng: -2.015 },
    pages: 'pp. 73–74',
  },
  Chadderton: {
    shortLabel: 'Chadderton (2010)',
    approxNote: '2010 District Partnership covering Chadderton North, Chadderton Central & Chadderton South',
    anchorWardCode: 'E05014647', // Chadderton Central
    fallbackPos: { lat: 53.545, lng: -2.145 },
    pages: 'pp. 72–73',
  },
};

export const FAITH_HISTORICAL_DISTRICT_SUMMARIES: readonly FaithHistoricalDistrictSummary[] =
  FAITH_HISTORICAL_DISTRICT_ORDER.map((hd) => {
    const meta = HISTORICAL_DISTRICT_META[hd];
    const matching = FAITH_BUILDINGS_RECORDS.filter((r) => r.historicalDistrict === hd);
    return {
      historicalDistrict: hd,
      shortLabel: meta.shortLabel,
      approxCurrentGeographyNote: meta.approxNote,
      anchorPosition: getWardCenterOrFallback(meta.anchorWardCode, meta.fallbackPos),
      totalCount: matching.length,
      christianCount: matching.filter((r) => r.faithCategory === 'Christian').length,
      muslimCount: matching.filter((r) => r.faithCategory === 'Muslim').length,
      hinduCount: matching.filter((r) => r.faithCategory === 'Hindu').length,
      printedPages: meta.pages,
    };
  });

export function filterFaithBuildings(params: {
  category: FaithCategoryId;
  historicalDistrict: FaithHistoricalDistrictId | 'all';
  search?: string;
}): readonly FaithBuildingRecord[] {
  const q = (params.search ?? '').trim().toLowerCase();
  return FAITH_BUILDINGS_RECORDS.filter((r) => {
    if (params.category !== 'all' && r.faithCategory !== params.category) return false;
    if (
      params.historicalDistrict !== 'all' &&
      r.historicalDistrict !== params.historicalDistrict
    ) {
      return false;
    }
    if (
      q &&
      !r.name.toLowerCase().includes(q) &&
      !r.recordId.toLowerCase().includes(q) &&
      !r.historicalDistrict.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });
}

/**
 * Maps a current 5-district or ward context to the overlapping 2010 historical District Partnership(s)
 * for transparent hover/inspector context without inventing ward-level counts.
 */
export function getHistoricalFaithSummaryForCurrentDistrict(district: DistrictName): {
  label: string;
  totalLeads: number;
  detailText: string;
} {
  switch (district) {
    case 'North':
      return {
        label: 'Royton, Shaw and Crompton (2010)',
        totalLeads: 20,
        detailText: '19 Christian + 1 Muslim leads in 2010 study',
      };
    case 'South':
      return {
        label: 'Failsworth & Hollinwood (2010)',
        totalLeads: 20,
        detailText: '20 Christian leads (plus West Oldham overlap in Medlock Vale)',
      };
    case 'West':
      return {
        label: 'Chadderton & West Oldham (2010)',
        totalLeads: 55,
        detailText: 'Chadderton (11) & West Oldham (44: 20 Christian, 22 Muslim, 2 Hindu)',
      };
    case 'Central':
      return {
        label: 'West Oldham & East Oldham (2010)',
        totalLeads: 77,
        detailText: 'West Oldham (44) & East Oldham (33: 22 Christian, 11 Muslim) 2010 partnerships',
      };
    case 'East':
      return {
        label: 'Saddleworth & Lees / East Oldham (2010)',
        totalLeads: 53,
        detailText: 'Saddleworth & Lees (20 Christian) & East Oldham (33: 22 Christian, 11 Muslim)',
      };
  }
}

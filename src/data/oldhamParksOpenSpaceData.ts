/**
 * Official Oldham Council Parks, Open Spaces & Youth Facilities Dataset.
 *
 * Sources (100% real, verified):
 * - Oldham Council Open Space Study (2022):
 *   - Appendix F (Open Spaces by Ward): exact Area (Ha), Site Count, ha/1,000 (2021 & 2037),
 *     Proposed Standards & Surplus/Deficiency across all 20 wards & 9 typologies (1,159 sites, 1,578.09 Ha).
 *   - Appendix C (Site Audit Data): 387 audited sites with Quality (0–100) & Value (0–100) scores/bands.
 * - Oldham Council Green Infrastructure Web Map (map.oldham.gov.uk) & Parks directory.
 * - OpenStreetMap verified coordinates filtered strictly inside ONS May 2024 Oldham ward boundaries
 *   (parks, country parks, nature reserves, 5 skateparks, 116 public playgrounds & fitness stations).
 */

export type OpenSpaceTypologyId =
  | 'youthPlay'
  | 'parksGardens'
  | 'outdoorSports'
  | 'natural'
  | 'amenity'
  | 'total';

export type ParkSiteCategory = 'park' | 'country_park' | 'nature_reserve' | 'skate_youth';

export interface OpenSpaceTypologyRecord {
  areaHa: number;
  count: number;
  haPer1000_2021: number;
  haPer1000_2037: number;
  standardHaPer1000: number | null;
  surplus2021: number | null;
  surplus2037: number | null;
}

export interface AuditedOpenSpaceSite {
  siteName: string;
  typology: string;
  qualityScore: number;
  qualityBand: string;
  valueScore: number;
  valueBand: string;
}

export interface WardOpenSpaceProfile {
  wardCode: string;
  wardName: string;
  district: string;
  auditedSiteCount: number;
  avgQualityScore: number;
  avgValueScore: number;
  typologies: Record<string, OpenSpaceTypologyRecord>;
  keyAuditedSites: AuditedOpenSpaceSite[];
}

export interface OldhamParkSite {
  id: string;
  name: string;
  lat: number;
  lng: number;
  wardCode: string;
  wardName: string;
  district: string;
  category: ParkSiteCategory;
  ownership: string;
  access: string;
  facilities: string[];
  hasPlayArea: boolean;
  hasSkatePark: boolean;
  hasMugaOrCourts: boolean;
  hasOutdoorGym: boolean;
  qualityScore: number | null;
  qualityBand: string | null;
  valueScore: number | null;
  valueBand: string | null;
  source: string;
}

export interface OldhamPlaygroundPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  wardCode: string;
  wardName: string;
  district: string;
}

export interface OldhamParksOpenSpaceDataset {
  sourceTitle: string;
  greenInfrastructureMapUrl: string;
  openSpaceStudyUrl: string;
  totalAuditedSites: number;
  boroughOpenSpace: Record<string, OpenSpaceTypologyRecord>;
  byWard: Record<string, WardOpenSpaceProfile>;
  sites: OldhamParkSite[];
  playgrounds: OldhamPlaygroundPoint[];
}

export const OLDHAM_PARKS_OPEN_SPACE_DATA: OldhamParksOpenSpaceDataset = {
  "sourceTitle": "Oldham Council Open Space Study (2022) & Green Infrastructure Strategy + OpenStreetMap",
  "greenInfrastructureMapUrl": "https://map.oldham.gov.uk/map?name=Green%20Infrastructure",
  "openSpaceStudyUrl": "https://www.oldham.gov.uk/downloads/download/2184/open_space_study_documents_2022",
  "totalAuditedSites": 387,
  "boroughOpenSpace": {
    "total": {
      "areaHa": 1578.09,
      "count": 1159,
      "haPer1000_2021": 6.61,
      "haPer1000_2037": 6.2,
      "standardHaPer1000": null,
      "surplus2021": null,
      "surplus2037": null
    },
    "allotments": {
      "areaHa": 14.93,
      "count": 36,
      "haPer1000_2021": 0.06,
      "haPer1000_2037": 0.06,
      "standardHaPer1000": null,
      "surplus2021": null,
      "surplus2037": null
    },
    "amenity": {
      "areaHa": 90.14,
      "count": 383,
      "haPer1000_2021": 0.38,
      "haPer1000_2037": 0.35,
      "standardHaPer1000": 0.46,
      "surplus2021": -0.08,
      "surplus2037": -0.11
    },
    "cemeteries": {
      "areaHa": 83.94,
      "count": 78,
      "haPer1000_2021": 0.35,
      "haPer1000_2037": 0.33,
      "standardHaPer1000": null,
      "surplus2021": null,
      "surplus2037": null
    },
    "civic": {
      "areaHa": 2.18,
      "count": 22,
      "haPer1000_2021": 0.01,
      "haPer1000_2037": 0.01,
      "standardHaPer1000": null,
      "surplus2021": null,
      "surplus2037": null
    },
    "corridors": {
      "areaHa": 38.07,
      "count": 26,
      "haPer1000_2021": 0.16,
      "haPer1000_2037": 0.15,
      "standardHaPer1000": null,
      "surplus2021": null,
      "surplus2037": null
    },
    "natural": {
      "areaHa": 667.97,
      "count": 217,
      "haPer1000_2021": 2.8,
      "haPer1000_2037": 2.62,
      "standardHaPer1000": 1.95,
      "surplus2021": 0.85,
      "surplus2037": 0.67
    },
    "outdoorSports": {
      "areaHa": 478.81,
      "count": 253,
      "haPer1000_2021": 2.0,
      "haPer1000_2037": 1.88,
      "standardHaPer1000": 1.35,
      "surplus2021": 0.65,
      "surplus2037": 0.53
    },
    "parksGardens": {
      "areaHa": 192.52,
      "count": 49,
      "haPer1000_2021": 0.81,
      "haPer1000_2037": 0.76,
      "standardHaPer1000": 0.4,
      "surplus2021": 0.41,
      "surplus2037": 0.36
    },
    "youthPlay": {
      "areaHa": 9.54,
      "count": 95,
      "haPer1000_2021": 0.04,
      "haPer1000_2037": 0.04,
      "standardHaPer1000": 0.25,
      "surplus2021": -0.21,
      "surplus2037": -0.21
    }
  },
  "byWard": {
    "E05014646": {
      "wardCode": "E05014646",
      "wardName": "Alexandra",
      "district": "Central",
      "typologies": {
        "total": {
          "areaHa": 97.19,
          "count": 79,
          "haPer1000_2021": 6.59,
          "haPer1000_2037": 6.18,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.53,
          "count": 3,
          "haPer1000_2021": 0.04,
          "haPer1000_2037": 0.03,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 3.92,
          "count": 34,
          "haPer1000_2021": 0.27,
          "haPer1000_2037": 0.25,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.19,
          "surplus2037": -0.21
        },
        "cemeteries": {
          "areaHa": 0.94,
          "count": 4,
          "haPer1000_2021": 0.06,
          "haPer1000_2037": 0.06,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 1.34,
          "count": 2,
          "haPer1000_2021": 0.09,
          "haPer1000_2037": 0.09,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 55.96,
          "count": 13,
          "haPer1000_2021": 3.79,
          "haPer1000_2037": 3.56,
          "standardHaPer1000": 1.95,
          "surplus2021": 1.84,
          "surplus2037": 1.61
        },
        "outdoorSports": {
          "areaHa": 12.09,
          "count": 15,
          "haPer1000_2021": 0.82,
          "haPer1000_2037": 0.77,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.53,
          "surplus2037": -0.58
        },
        "parksGardens": {
          "areaHa": 21.4,
          "count": 2,
          "haPer1000_2021": 1.45,
          "haPer1000_2037": 1.36,
          "standardHaPer1000": 0.4,
          "surplus2021": 1.05,
          "surplus2037": 0.96
        },
        "youthPlay": {
          "areaHa": 1.01,
          "count": 6,
          "haPer1000_2021": 0.07,
          "haPer1000_2037": 0.06,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.18,
          "surplus2037": -0.19
        }
      },
      "auditedSiteCount": 20,
      "avgQualityScore": 66.3,
      "avgValueScore": 60.3,
      "keyAuditedSites": [
        {
          "siteName": "Alexandra Park Play Area",
          "typology": "Young People and Children",
          "qualityScore": 84,
          "qualityBand": "Very Good",
          "valueScore": 68,
          "valueBand": "High"
        },
        {
          "siteName": "Alexandra Park Tennis Courts",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 79,
          "qualityBand": "Good",
          "valueScore": 65,
          "valueBand": "High"
        },
        {
          "siteName": "Alexandra Park Bowling Greens",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 77,
          "qualityBand": "Good",
          "valueScore": 59,
          "valueBand": "Medium"
        },
        {
          "siteName": "Snipe Clough Playing Fields OSF A",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 64,
          "qualityBand": "Fair",
          "valueScore": 55,
          "valueBand": "Medium"
        },
        {
          "siteName": "Snipe Clough Playing Fields OSF B",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 61,
          "qualityBand": "Fair",
          "valueScore": 61,
          "valueBand": "High"
        },
        {
          "siteName": "Pearl Mill Close OSF 2",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 61,
          "qualityBand": "Fair",
          "valueScore": 55,
          "valueBand": "Medium"
        },
        {
          "siteName": "Pearl Mill Close OSF 1",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 35,
          "qualityBand": "Poor",
          "valueScore": 41,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014647": {
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West",
      "typologies": {
        "total": {
          "areaHa": 74.4,
          "count": 52,
          "haPer1000_2021": 6.43,
          "haPer1000_2037": 6.02,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.87,
          "count": 1,
          "haPer1000_2021": 0.08,
          "haPer1000_2037": 0.07,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 1.88,
          "count": 15,
          "haPer1000_2021": 0.16,
          "haPer1000_2037": 0.15,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.3,
          "surplus2037": -0.31
        },
        "cemeteries": {
          "areaHa": 0.15,
          "count": 1,
          "haPer1000_2021": 0.01,
          "haPer1000_2037": 0.01,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 15.19,
          "count": 7,
          "haPer1000_2021": 1.31,
          "haPer1000_2037": 1.23,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 11.1,
          "count": 7,
          "haPer1000_2021": 0.96,
          "haPer1000_2037": 0.9,
          "standardHaPer1000": 1.95,
          "surplus2021": -0.99,
          "surplus2037": -1.05
        },
        "outdoorSports": {
          "areaHa": 42.4,
          "count": 17,
          "haPer1000_2021": 3.66,
          "haPer1000_2037": 3.43,
          "standardHaPer1000": 1.35,
          "surplus2021": 2.31,
          "surplus2037": 2.08
        },
        "parksGardens": {
          "areaHa": 2.61,
          "count": 1,
          "haPer1000_2021": 0.23,
          "haPer1000_2037": 0.21,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.17,
          "surplus2037": -0.19
        },
        "youthPlay": {
          "areaHa": 0.2,
          "count": 3,
          "haPer1000_2021": 0.02,
          "haPer1000_2037": 0.02,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.23,
          "surplus2037": -0.23
        }
      },
      "auditedSiteCount": 14,
      "avgQualityScore": 73.3,
      "avgValueScore": 67.1,
      "keyAuditedSites": [
        {
          "siteName": "Foxdenton Park Bowling Greens",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 88,
          "qualityBand": "Very Good",
          "valueScore": 77,
          "valueBand": "High"
        },
        {
          "siteName": "Foxdenton Park",
          "typology": "Parks and Gardens",
          "qualityScore": 84,
          "qualityBand": "Very Good",
          "valueScore": 80,
          "valueBand": "High"
        },
        {
          "siteName": "Crossley Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 73,
          "qualityBand": "Good",
          "valueScore": 70,
          "valueBand": "High"
        },
        {
          "siteName": "Taylor Recreation Ground",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 68,
          "qualityBand": "Fair",
          "valueScore": 75,
          "valueBand": "High"
        }
      ]
    },
    "E05014648": {
      "wardCode": "E05014648",
      "wardName": "Chadderton North",
      "district": "West",
      "typologies": {
        "total": {
          "areaHa": 59.92,
          "count": 52,
          "haPer1000_2021": 5.31,
          "haPer1000_2037": 5.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 1.62,
          "count": 2,
          "haPer1000_2021": 0.14,
          "haPer1000_2037": 0.14,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 4.67,
          "count": 21,
          "haPer1000_2021": 0.41,
          "haPer1000_2037": 0.39,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.05,
          "surplus2037": -0.07
        },
        "cemeteries": {
          "areaHa": 18.47,
          "count": 3,
          "haPer1000_2021": 1.64,
          "haPer1000_2037": 1.54,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.06,
          "count": 1,
          "haPer1000_2021": 0.01,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 12.86,
          "count": 5,
          "haPer1000_2021": 1.14,
          "haPer1000_2037": 1.07,
          "standardHaPer1000": 1.95,
          "surplus2021": -0.81,
          "surplus2037": -0.88
        },
        "outdoorSports": {
          "areaHa": 13.55,
          "count": 14,
          "haPer1000_2021": 1.2,
          "haPer1000_2037": 1.13,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.15,
          "surplus2037": -0.22
        },
        "parksGardens": {
          "areaHa": 8.14,
          "count": 2,
          "haPer1000_2021": 0.72,
          "haPer1000_2037": 0.68,
          "standardHaPer1000": 0.4,
          "surplus2021": 0.32,
          "surplus2037": 0.28
        },
        "youthPlay": {
          "areaHa": 0.55,
          "count": 3,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.2,
          "surplus2037": -0.2
        }
      },
      "auditedSiteCount": 17,
      "avgQualityScore": 66.7,
      "avgValueScore": 43.9,
      "keyAuditedSites": [
        {
          "siteName": "Chadderton Football Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 86,
          "qualityBand": "Very Good",
          "valueScore": 29,
          "valueBand": "Low"
        },
        {
          "siteName": "Fitton Park",
          "typology": "Parks and Gardens",
          "qualityScore": 83,
          "qualityBand": "Very Good",
          "valueScore": 65,
          "valueBand": "High"
        },
        {
          "siteName": "Firwood Manor Preparatory School OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 80,
          "qualityBand": "Very Good",
          "valueScore": 31,
          "valueBand": "Low"
        },
        {
          "siteName": "Chadderton Hall Park",
          "typology": "Parks and Gardens",
          "qualityScore": 77,
          "qualityBand": "Good",
          "valueScore": 81,
          "valueBand": "High"
        },
        {
          "siteName": "Burnley Lane OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 74,
          "qualityBand": "Good",
          "valueScore": 60,
          "valueBand": "High"
        },
        {
          "siteName": "Cathedral Road Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 24,
          "qualityBand": "Poor",
          "valueScore": 42,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014649": {
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West",
      "typologies": {
        "total": {
          "areaHa": 30.1,
          "count": 50,
          "haPer1000_2021": 2.63,
          "haPer1000_2037": 2.46,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 1.21,
          "count": 2,
          "haPer1000_2021": 0.11,
          "haPer1000_2037": 0.1,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 4.65,
          "count": 18,
          "haPer1000_2021": 0.41,
          "haPer1000_2037": 0.38,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.05,
          "surplus2037": -0.08
        },
        "cemeteries": {
          "areaHa": 0.82,
          "count": 4,
          "haPer1000_2021": 0.07,
          "haPer1000_2037": 0.07,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 7.37,
          "count": 8,
          "haPer1000_2021": 0.64,
          "haPer1000_2037": 0.6,
          "standardHaPer1000": 1.95,
          "surplus2021": -1.31,
          "surplus2037": -1.35
        },
        "outdoorSports": {
          "areaHa": 12.64,
          "count": 13,
          "haPer1000_2021": 1.1,
          "haPer1000_2037": 1.03,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.25,
          "surplus2037": -0.32
        },
        "parksGardens": {
          "areaHa": 3.09,
          "count": 2,
          "haPer1000_2021": 0.27,
          "haPer1000_2037": 0.25,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.13,
          "surplus2037": -0.15
        },
        "youthPlay": {
          "areaHa": 0.31,
          "count": 3,
          "haPer1000_2021": 0.03,
          "haPer1000_2037": 0.03,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.22,
          "surplus2037": -0.22
        }
      },
      "auditedSiteCount": 17,
      "avgQualityScore": 72.8,
      "avgValueScore": 60.5,
      "keyAuditedSites": [
        {
          "siteName": "Coalshaw Green OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 84,
          "qualityBand": "Very Good",
          "valueScore": 62,
          "valueBand": "High"
        },
        {
          "siteName": "Coalshaw Green Park Play Area",
          "typology": "Young People and Children",
          "qualityScore": 83,
          "qualityBand": "Very Good",
          "valueScore": 65,
          "valueBand": "High"
        },
        {
          "siteName": "St George's Square Bowling Green",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 81,
          "qualityBand": "Very Good",
          "valueScore": 62,
          "valueBand": "High"
        },
        {
          "siteName": "Coalshaw Green Park",
          "typology": "Parks and Gardens",
          "qualityScore": 74,
          "qualityBand": "Good",
          "valueScore": 83,
          "valueBand": "High"
        },
        {
          "siteName": "Princess Park",
          "typology": "Parks and Gardens",
          "qualityScore": 74,
          "qualityBand": "Good",
          "valueScore": 70,
          "valueBand": "High"
        }
      ]
    },
    "E05014650": {
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central",
      "typologies": {
        "total": {
          "areaHa": 25.55,
          "count": 70,
          "haPer1000_2021": 1.94,
          "haPer1000_2037": 1.8,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.4,
          "count": 2,
          "haPer1000_2021": 0.03,
          "haPer1000_2037": 0.03,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 9.07,
          "count": 32,
          "haPer1000_2021": 0.69,
          "haPer1000_2037": 0.64,
          "standardHaPer1000": 0.46,
          "surplus2021": 0.23,
          "surplus2037": 0.18
        },
        "cemeteries": {
          "areaHa": 0.48,
          "count": 2,
          "haPer1000_2021": 0.04,
          "haPer1000_2037": 0.03,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 1.18,
          "count": 7,
          "haPer1000_2021": 0.09,
          "haPer1000_2037": 0.08,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 5.95,
          "count": 12,
          "haPer1000_2021": 0.45,
          "haPer1000_2037": 0.42,
          "standardHaPer1000": 1.95,
          "surplus2021": -1.5,
          "surplus2037": -1.53
        },
        "outdoorSports": {
          "areaHa": 8.15,
          "count": 8,
          "haPer1000_2021": 0.62,
          "haPer1000_2037": 0.58,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.73,
          "surplus2037": -0.77
        },
        "parksGardens": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.4,
          "surplus2037": -0.4
        },
        "youthPlay": {
          "areaHa": 0.32,
          "count": 7,
          "haPer1000_2021": 0.02,
          "haPer1000_2037": 0.02,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.23,
          "surplus2037": -0.23
        }
      },
      "auditedSiteCount": 24,
      "avgQualityScore": 69.1,
      "avgValueScore": 49.8,
      "keyAuditedSites": [
        {
          "siteName": "Richmond Primary School OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 64,
          "qualityBand": "Fair",
          "valueScore": 68,
          "valueBand": "High"
        },
        {
          "siteName": "Grange Synthetic Pitch",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 53,
          "qualityBand": "Fair",
          "valueScore": 56,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014651": {
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "district": "North",
      "typologies": {
        "total": {
          "areaHa": 44.66,
          "count": 46,
          "haPer1000_2021": 4.31,
          "haPer1000_2037": 4.05,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 1.99,
          "count": 6,
          "haPer1000_2021": 0.19,
          "haPer1000_2037": 0.18,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 1.09,
          "count": 8,
          "haPer1000_2021": 0.11,
          "haPer1000_2037": 0.1,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.35,
          "surplus2037": -0.36
        },
        "cemeteries": {
          "areaHa": 6.36,
          "count": 5,
          "haPer1000_2021": 0.62,
          "haPer1000_2037": 0.58,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 9.33,
          "count": 8,
          "haPer1000_2021": 0.89,
          "haPer1000_2037": 0.84,
          "standardHaPer1000": 1.95,
          "surplus2021": -1.06,
          "surplus2037": -1.11
        },
        "outdoorSports": {
          "areaHa": 18.1,
          "count": 11,
          "haPer1000_2021": 1.75,
          "haPer1000_2037": 1.64,
          "standardHaPer1000": 1.35,
          "surplus2021": 0.4,
          "surplus2037": 0.29
        },
        "parksGardens": {
          "areaHa": 7.29,
          "count": 4,
          "haPer1000_2021": 0.7,
          "haPer1000_2037": 0.66,
          "standardHaPer1000": 0.4,
          "surplus2021": 0.3,
          "surplus2037": 0.26
        },
        "youthPlay": {
          "areaHa": 0.5,
          "count": 4,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.2,
          "surplus2037": -0.2
        }
      },
      "auditedSiteCount": 13,
      "avgQualityScore": 72.3,
      "avgValueScore": 51.0,
      "keyAuditedSites": [
        {
          "siteName": "Crompton Cricket Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 95,
          "qualityBand": "Excellent",
          "valueScore": 61,
          "valueBand": "High"
        },
        {
          "siteName": "High Crompton Park",
          "typology": "Young People and Children",
          "qualityScore": 89,
          "qualityBand": "Very Good",
          "valueScore": 30,
          "valueBand": "Low"
        },
        {
          "siteName": "Wendlebury Green P&G",
          "typology": "Parks and Gardens",
          "qualityScore": 86,
          "qualityBand": "Very Good",
          "valueScore": 46,
          "valueBand": "Medium"
        },
        {
          "siteName": "High Crompton Park",
          "typology": "Parks and Gardens",
          "qualityScore": 75,
          "qualityBand": "Good",
          "valueScore": 86,
          "valueBand": "High"
        },
        {
          "siteName": "Shawside Park",
          "typology": "Parks and Gardens",
          "qualityScore": 71,
          "qualityBand": "Good",
          "valueScore": 70,
          "valueBand": "High"
        },
        {
          "siteName": "New Barn Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 69,
          "qualityBand": "Fair",
          "valueScore": 40,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014652": {
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "district": "South",
      "typologies": {
        "total": {
          "areaHa": 129.02,
          "count": 58,
          "haPer1000_2021": 12.6,
          "haPer1000_2037": 11.82,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.54,
          "count": 2,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 1.15,
          "count": 12,
          "haPer1000_2021": 0.11,
          "haPer1000_2037": 0.11,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.35,
          "surplus2037": -0.35
        },
        "cemeteries": {
          "areaHa": 6.66,
          "count": 8,
          "haPer1000_2021": 0.65,
          "haPer1000_2037": 0.61,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.08,
          "count": 1,
          "haPer1000_2021": 0.01,
          "haPer1000_2037": 0.01,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 51.59,
          "count": 16,
          "haPer1000_2021": 5.04,
          "haPer1000_2037": 4.72,
          "standardHaPer1000": 1.95,
          "surplus2021": 3.09,
          "surplus2037": 2.77
        },
        "outdoorSports": {
          "areaHa": 60.76,
          "count": 15,
          "haPer1000_2021": 5.93,
          "haPer1000_2037": 5.56,
          "standardHaPer1000": 1.35,
          "surplus2021": 4.58,
          "surplus2037": 4.21
        },
        "parksGardens": {
          "areaHa": 7.84,
          "count": 2,
          "haPer1000_2021": 0.77,
          "haPer1000_2037": 0.72,
          "standardHaPer1000": 0.4,
          "surplus2021": 0.37,
          "surplus2037": 0.32
        },
        "youthPlay": {
          "areaHa": 0.4,
          "count": 2,
          "haPer1000_2021": 0.04,
          "haPer1000_2037": 0.04,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.21,
          "surplus2037": -0.21
        }
      },
      "auditedSiteCount": 22,
      "avgQualityScore": 77.5,
      "avgValueScore": 35.7,
      "keyAuditedSites": [
        {
          "siteName": "Woodhouses Cricket Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 98,
          "qualityBand": "Excellent",
          "valueScore": 25,
          "valueBand": "Low"
        },
        {
          "siteName": "Failsworth School (Upper)",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 95,
          "qualityBand": "Excellent",
          "valueScore": 43,
          "valueBand": "Medium"
        },
        {
          "siteName": "High Memorial Park OSF 2",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 94,
          "qualityBand": "Excellent",
          "valueScore": 26,
          "valueBand": "Low"
        },
        {
          "siteName": "Stamford Drive Play Area",
          "typology": "Young People and Children",
          "qualityScore": 85,
          "qualityBand": "Very Good",
          "valueScore": 36,
          "valueBand": "Low"
        },
        {
          "siteName": "Higher Memorial Park",
          "typology": "Parks and Gardens",
          "qualityScore": 82,
          "qualityBand": "Very Good",
          "valueScore": 47,
          "valueBand": "Medium"
        },
        {
          "siteName": "Woodhouses Trotting Track",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 80,
          "qualityBand": "Very Good",
          "valueScore": 16,
          "valueBand": "Low"
        },
        {
          "siteName": "High Memorial Park OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 78,
          "qualityBand": "Good",
          "valueScore": 15,
          "valueBand": "Low"
        },
        {
          "siteName": "Kaskenmoor School and New Bridge School",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 64,
          "qualityBand": "Fair",
          "valueScore": 29,
          "valueBand": "Low"
        },
        {
          "siteName": "Daisy Nook Country Park",
          "typology": "Parks and Gardens",
          "qualityScore": 63,
          "qualityBand": "Fair",
          "valueScore": 84,
          "valueBand": "High"
        },
        {
          "siteName": "Mabel Road Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 56,
          "qualityBand": "Fair",
          "valueScore": 21,
          "valueBand": "Low"
        }
      ]
    },
    "E05014653": {
      "wardCode": "E05014653",
      "wardName": "Failsworth West",
      "district": "South",
      "typologies": {
        "total": {
          "areaHa": 51.34,
          "count": 53,
          "haPer1000_2021": 4.69,
          "haPer1000_2037": 4.39,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 1.77,
          "count": 3,
          "haPer1000_2021": 0.16,
          "haPer1000_2037": 0.15,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 5.29,
          "count": 22,
          "haPer1000_2021": 0.48,
          "haPer1000_2037": 0.45,
          "standardHaPer1000": 0.46,
          "surplus2021": 0.02,
          "surplus2037": -0.01
        },
        "cemeteries": {
          "areaHa": 1.49,
          "count": 6,
          "haPer1000_2021": 0.14,
          "haPer1000_2037": 0.13,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.06,
          "count": 1,
          "haPer1000_2021": 0.01,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 33.05,
          "count": 8,
          "haPer1000_2021": 3.02,
          "haPer1000_2037": 2.83,
          "standardHaPer1000": 1.95,
          "surplus2021": 1.07,
          "surplus2037": 0.88
        },
        "outdoorSports": {
          "areaHa": 7.83,
          "count": 10,
          "haPer1000_2021": 0.71,
          "haPer1000_2037": 0.67,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.64,
          "surplus2037": -0.68
        },
        "parksGardens": {
          "areaHa": 1.65,
          "count": 2,
          "haPer1000_2021": 0.15,
          "haPer1000_2037": 0.14,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.25,
          "surplus2037": -0.26
        },
        "youthPlay": {
          "areaHa": 0.2,
          "count": 1,
          "haPer1000_2021": 0.02,
          "haPer1000_2037": 0.02,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.23,
          "surplus2037": -0.23
        }
      },
      "auditedSiteCount": 18,
      "avgQualityScore": 71.1,
      "avgValueScore": 30.3,
      "keyAuditedSites": [
        {
          "siteName": "Lower Memorial Park Bowling Green",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 96,
          "qualityBand": "Excellent",
          "valueScore": 33,
          "valueBand": "Low"
        },
        {
          "siteName": "Failsworth Specialist Learning Centre",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 82,
          "qualityBand": "Very Good",
          "valueScore": 19,
          "valueBand": "Low"
        },
        {
          "siteName": "Lower Memorial Park",
          "typology": "Parks and Gardens",
          "qualityScore": 76,
          "qualityBand": "Good",
          "valueScore": 52,
          "valueBand": "Medium"
        },
        {
          "siteName": "Lord Lane Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 73,
          "qualityBand": "Good",
          "valueScore": 38,
          "valueBand": "Low"
        },
        {
          "siteName": "Mather Street Primary School",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 72,
          "qualityBand": "Good",
          "valueScore": 25,
          "valueBand": "Low"
        }
      ]
    },
    "E05014654": {
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South",
      "typologies": {
        "total": {
          "areaHa": 73.31,
          "count": 58,
          "haPer1000_2021": 5.8,
          "haPer1000_2037": 5.45,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 6.95,
          "count": 32,
          "haPer1000_2021": 0.55,
          "haPer1000_2037": 0.52,
          "standardHaPer1000": 0.46,
          "surplus2021": 0.09,
          "surplus2037": 0.06
        },
        "cemeteries": {
          "areaHa": 12.35,
          "count": 5,
          "haPer1000_2021": 0.98,
          "haPer1000_2037": 0.92,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 3.99,
          "count": 1,
          "haPer1000_2021": 0.32,
          "haPer1000_2037": 0.3,
          "standardHaPer1000": 1.95,
          "surplus2021": -1.63,
          "surplus2037": -1.65
        },
        "outdoorSports": {
          "areaHa": 43.48,
          "count": 15,
          "haPer1000_2021": 3.44,
          "haPer1000_2037": 3.23,
          "standardHaPer1000": 1.35,
          "surplus2021": 2.09,
          "surplus2037": 1.88
        },
        "parksGardens": {
          "areaHa": 6.36,
          "count": 2,
          "haPer1000_2021": 0.5,
          "haPer1000_2037": 0.47,
          "standardHaPer1000": 0.4,
          "surplus2021": 0.1,
          "surplus2037": 0.07
        },
        "youthPlay": {
          "areaHa": 0.18,
          "count": 3,
          "haPer1000_2021": 0.01,
          "haPer1000_2037": 0.01,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.24,
          "surplus2037": -0.24
        }
      },
      "auditedSiteCount": 18,
      "avgQualityScore": 74.4,
      "avgValueScore": 46.3,
      "keyAuditedSites": [
        {
          "siteName": "Holy Family R.C. Primary School",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 99,
          "qualityBand": "Excellent",
          "valueScore": 21,
          "valueBand": "Low"
        },
        {
          "siteName": "Hollinwood Cricket Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 93,
          "qualityBand": "Excellent",
          "valueScore": 35,
          "valueBand": "Low"
        },
        {
          "siteName": "Limeside Recreation Ground",
          "typology": "Parks and Gardens",
          "qualityScore": 80,
          "qualityBand": "Very Good",
          "valueScore": 80,
          "valueBand": "High"
        },
        {
          "siteName": "Limeside Recreation Osf",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 79,
          "qualityBand": "Good",
          "valueScore": 65,
          "valueBand": "High"
        },
        {
          "siteName": "Limeside Recreation Ground OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 75,
          "qualityBand": "Good",
          "valueScore": 69,
          "valueBand": "High"
        },
        {
          "siteName": "Merton Avenue Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 51,
          "qualityBand": "Fair",
          "valueScore": 62,
          "valueBand": "High"
        }
      ]
    },
    "E05014655": {
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South",
      "typologies": {
        "total": {
          "areaHa": 66.64,
          "count": 70,
          "haPer1000_2021": 5.26,
          "haPer1000_2037": 4.93,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 1.44,
          "count": 3,
          "haPer1000_2021": 0.1,
          "haPer1000_2037": 0.09,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 9.05,
          "count": 25,
          "haPer1000_2021": 0.63,
          "haPer1000_2037": 0.59,
          "standardHaPer1000": 0.46,
          "surplus2021": 0.17,
          "surplus2037": 0.13
        },
        "cemeteries": {
          "areaHa": 1.29,
          "count": 4,
          "haPer1000_2021": 0.09,
          "haPer1000_2037": 0.08,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.13,
          "count": 1,
          "haPer1000_2021": 0.01,
          "haPer1000_2037": 0.01,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 40.55,
          "count": 19,
          "haPer1000_2021": 2.81,
          "haPer1000_2037": 2.64,
          "standardHaPer1000": 1.95,
          "surplus2021": 0.86,
          "surplus2037": 0.69
        },
        "outdoorSports": {
          "areaHa": 20.54,
          "count": 11,
          "haPer1000_2021": 1.43,
          "haPer1000_2037": 1.34,
          "standardHaPer1000": 1.35,
          "surplus2021": 0.08,
          "surplus2037": -0.01
        },
        "parksGardens": {
          "areaHa": 1.95,
          "count": 2,
          "haPer1000_2021": 0.14,
          "haPer1000_2037": 0.13,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.26,
          "surplus2037": -0.27
        },
        "youthPlay": {
          "areaHa": 0.74,
          "count": 5,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.2,
          "surplus2037": -0.2
        }
      },
      "auditedSiteCount": 24,
      "avgQualityScore": 71.5,
      "avgValueScore": 63.8,
      "keyAuditedSites": [
        {
          "siteName": "Copster Park Osf",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 81,
          "qualityBand": "Very Good",
          "valueScore": 63,
          "valueBand": "High"
        },
        {
          "siteName": "Copster Hill Park",
          "typology": "Parks and Gardens",
          "qualityScore": 78,
          "qualityBand": "Good",
          "valueScore": 83,
          "valueBand": "High"
        },
        {
          "siteName": "Bardsley Play Area",
          "typology": "Young People and Children",
          "qualityScore": 70,
          "qualityBand": "Good",
          "valueScore": 62,
          "valueBand": "High"
        },
        {
          "siteName": "Holy Rosary OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 58,
          "qualityBand": "Fair",
          "valueScore": 71,
          "valueBand": "High"
        }
      ]
    },
    "E05014656": {
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North",
      "typologies": {
        "total": {
          "areaHa": 80.87,
          "count": 45,
          "haPer1000_2021": 8.07,
          "haPer1000_2037": 7.57,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 5.21,
          "count": 20,
          "haPer1000_2021": 0.52,
          "haPer1000_2037": 0.49,
          "standardHaPer1000": 0.46,
          "surplus2021": 0.06,
          "surplus2037": 0.03
        },
        "cemeteries": {
          "areaHa": 3.43,
          "count": 2,
          "haPer1000_2021": 0.34,
          "haPer1000_2037": 0.32,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.23,
          "count": 2,
          "haPer1000_2021": 0.02,
          "haPer1000_2037": 0.02,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 14.62,
          "count": 6,
          "haPer1000_2021": 1.46,
          "haPer1000_2037": 1.37,
          "standardHaPer1000": 1.95,
          "surplus2021": -0.49,
          "surplus2037": -0.58
        },
        "outdoorSports": {
          "areaHa": 6.93,
          "count": 7,
          "haPer1000_2021": 0.69,
          "haPer1000_2037": 0.65,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.66,
          "surplus2037": -0.7
        },
        "parksGardens": {
          "areaHa": 50.3,
          "count": 4,
          "haPer1000_2021": 5.02,
          "haPer1000_2037": 4.71,
          "standardHaPer1000": 0.4,
          "surplus2021": 4.62,
          "surplus2037": 4.31
        },
        "youthPlay": {
          "areaHa": 0.15,
          "count": 4,
          "haPer1000_2021": 0.02,
          "haPer1000_2037": 0.01,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.23,
          "surplus2037": -0.24
        }
      },
      "auditedSiteCount": 16,
      "avgQualityScore": 75.0,
      "avgValueScore": 43.0,
      "keyAuditedSites": [
        {
          "siteName": "Dogford Park",
          "typology": "Parks and Gardens",
          "qualityScore": 73,
          "qualityBand": "Good",
          "valueScore": 57,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014657": {
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "district": "North",
      "typologies": {
        "total": {
          "areaHa": 124.79,
          "count": 61,
          "haPer1000_2021": 11.55,
          "haPer1000_2037": 10.82,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 3.49,
          "count": 17,
          "haPer1000_2021": 0.32,
          "haPer1000_2037": 0.3,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.14,
          "surplus2037": -0.16
        },
        "cemeteries": {
          "areaHa": 0.49,
          "count": 3,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.04,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.06,
          "count": 2,
          "haPer1000_2021": 0.01,
          "haPer1000_2037": 0.01,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 2.23,
          "count": 1,
          "haPer1000_2021": 0.21,
          "haPer1000_2037": 0.19,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 51.83,
          "count": 11,
          "haPer1000_2021": 4.79,
          "haPer1000_2037": 4.49,
          "standardHaPer1000": 1.95,
          "surplus2021": 2.84,
          "surplus2037": 2.54
        },
        "outdoorSports": {
          "areaHa": 61.52,
          "count": 19,
          "haPer1000_2021": 5.69,
          "haPer1000_2037": 5.34,
          "standardHaPer1000": 1.35,
          "surplus2021": 4.34,
          "surplus2037": 3.99
        },
        "parksGardens": {
          "areaHa": 4.82,
          "count": 3,
          "haPer1000_2021": 0.45,
          "haPer1000_2037": 0.42,
          "standardHaPer1000": 0.4,
          "surplus2021": 0.05,
          "surplus2037": 0.02
        },
        "youthPlay": {
          "areaHa": 0.35,
          "count": 5,
          "haPer1000_2021": 0.03,
          "haPer1000_2037": 0.03,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.22,
          "surplus2037": -0.22
        }
      },
      "auditedSiteCount": 16,
      "avgQualityScore": 63.2,
      "avgValueScore": 43.4,
      "keyAuditedSites": [
        {
          "siteName": "Royton Park",
          "typology": "Parks and Gardens",
          "qualityScore": 87,
          "qualityBand": "Very Good",
          "valueScore": 63,
          "valueBand": "High"
        },
        {
          "siteName": "Bullcote Recreation Ground",
          "typology": "Parks and Gardens",
          "qualityScore": 82,
          "qualityBand": "Very Good",
          "valueScore": 68,
          "valueBand": "High"
        },
        {
          "siteName": "Clayton Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 80,
          "qualityBand": "Very Good",
          "valueScore": 49,
          "valueBand": "Medium"
        },
        {
          "siteName": "Broadway Park",
          "typology": "Parks and Gardens",
          "qualityScore": 64,
          "qualityBand": "Fair",
          "valueScore": 44,
          "valueBand": "Medium"
        },
        {
          "siteName": "Higginshaw Rugby Pitc",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 58,
          "qualityBand": "Fair",
          "valueScore": 44,
          "valueBand": "Medium"
        },
        {
          "siteName": "Heyside Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 54,
          "qualityBand": "Fair",
          "valueScore": 52,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014658": {
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East",
      "typologies": {
        "total": {
          "areaHa": 119.26,
          "count": 60,
          "haPer1000_2021": 12.0,
          "haPer1000_2037": 11.25,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 1.01,
          "count": 2,
          "haPer1000_2021": 0.1,
          "haPer1000_2037": 0.1,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 2.84,
          "count": 13,
          "haPer1000_2021": 0.29,
          "haPer1000_2037": 0.27,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.17,
          "surplus2037": -0.19
        },
        "cemeteries": {
          "areaHa": 1.91,
          "count": 5,
          "haPer1000_2021": 0.19,
          "haPer1000_2037": 0.18,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 2.91,
          "count": 1,
          "haPer1000_2021": 0.29,
          "haPer1000_2037": 0.27,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 29.1,
          "count": 14,
          "haPer1000_2021": 2.93,
          "haPer1000_2037": 2.74,
          "standardHaPer1000": 1.95,
          "surplus2021": 0.98,
          "surplus2037": 0.79
        },
        "outdoorSports": {
          "areaHa": 52.02,
          "count": 12,
          "haPer1000_2021": 5.23,
          "haPer1000_2037": 4.91,
          "standardHaPer1000": 1.35,
          "surplus2021": 3.88,
          "surplus2037": 3.56
        },
        "parksGardens": {
          "areaHa": 29.2,
          "count": 5,
          "haPer1000_2021": 2.94,
          "haPer1000_2037": 2.75,
          "standardHaPer1000": 0.4,
          "surplus2021": 2.54,
          "surplus2037": 2.35
        },
        "youthPlay": {
          "areaHa": 0.27,
          "count": 8,
          "haPer1000_2021": 0.03,
          "haPer1000_2037": 0.03,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.22,
          "surplus2037": -0.22
        }
      },
      "auditedSiteCount": 21,
      "avgQualityScore": 79.7,
      "avgValueScore": 53.0,
      "keyAuditedSites": [
        {
          "siteName": "Delph And Dobcross Cricket And Bowling Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 95,
          "qualityBand": "Excellent",
          "valueScore": 36,
          "valueBand": "Low"
        },
        {
          "siteName": "Friarmere Cricket Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 82,
          "qualityBand": "Very Good",
          "valueScore": 44,
          "valueBand": "Medium"
        },
        {
          "siteName": "Woolpack Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 79,
          "qualityBand": "Good",
          "valueScore": 56,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014659": {
      "wardCode": "E05014659",
      "wardName": "Saddleworth South",
      "district": "East",
      "typologies": {
        "total": {
          "areaHa": 122.66,
          "count": 78,
          "haPer1000_2021": 11.85,
          "haPer1000_2037": 11.12,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.43,
          "count": 1,
          "haPer1000_2021": 0.04,
          "haPer1000_2037": 0.04,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 2.24,
          "count": 9,
          "haPer1000_2021": 0.22,
          "haPer1000_2037": 0.2,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.24,
          "surplus2037": -0.26
        },
        "cemeteries": {
          "areaHa": 4.48,
          "count": 6,
          "haPer1000_2021": 0.43,
          "haPer1000_2037": 0.41,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.02,
          "count": 2,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 10.37,
          "count": 6,
          "haPer1000_2021": 1.0,
          "haPer1000_2037": 0.94,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 85.04,
          "count": 29,
          "haPer1000_2021": 8.22,
          "haPer1000_2037": 7.71,
          "standardHaPer1000": 1.95,
          "surplus2021": 6.27,
          "surplus2037": 5.76
        },
        "outdoorSports": {
          "areaHa": 18.44,
          "count": 17,
          "haPer1000_2021": 1.78,
          "haPer1000_2037": 1.67,
          "standardHaPer1000": 1.35,
          "surplus2021": 0.43,
          "surplus2037": 0.32
        },
        "parksGardens": {
          "areaHa": 1.3,
          "count": 4,
          "haPer1000_2021": 0.13,
          "haPer1000_2037": 0.12,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.27,
          "surplus2037": -0.28
        },
        "youthPlay": {
          "areaHa": 0.34,
          "count": 4,
          "haPer1000_2021": 0.03,
          "haPer1000_2037": 0.03,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.22,
          "surplus2037": -0.22
        }
      },
      "auditedSiteCount": 37,
      "avgQualityScore": 66.7,
      "avgValueScore": 62.8,
      "keyAuditedSites": [
        {
          "siteName": "Saddleworth Pool Osf",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 79,
          "qualityBand": "Good",
          "valueScore": 67,
          "valueBand": "High"
        },
        {
          "siteName": "Tame Valley Tennis And Squash Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 77,
          "qualityBand": "Good",
          "valueScore": 57,
          "valueBand": "Medium"
        },
        {
          "siteName": "Uppermill Park",
          "typology": "Parks and Gardens",
          "qualityScore": 75,
          "qualityBand": "Good",
          "valueScore": 72,
          "valueBand": "High"
        },
        {
          "siteName": "Greenfield Cricket Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 75,
          "qualityBand": "Good",
          "valueScore": 66,
          "valueBand": "High"
        },
        {
          "siteName": "Uppermill Sports Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 73,
          "qualityBand": "Good",
          "valueScore": 65,
          "valueBand": "High"
        },
        {
          "siteName": "Ladhill Road Park",
          "typology": "Parks and Gardens",
          "qualityScore": 72,
          "qualityBand": "Good",
          "valueScore": 55,
          "valueBand": "Medium"
        },
        {
          "siteName": "Saddleworth Rangers A.R.L.F.C",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 69,
          "qualityBand": "Fair",
          "valueScore": 64,
          "valueBand": "High"
        },
        {
          "siteName": "Ladhill Road Park YPC",
          "typology": "Young People and Children",
          "qualityScore": 69,
          "qualityBand": "Fair",
          "valueScore": 63,
          "valueBand": "High"
        },
        {
          "siteName": "Churchill Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 66,
          "qualityBand": "Fair",
          "valueScore": 64,
          "valueBand": "High"
        },
        {
          "siteName": "Saddleworth Cricket, Tennis And Bowling Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 65,
          "qualityBand": "Fair",
          "valueScore": 63,
          "valueBand": "High"
        },
        {
          "siteName": "Friezland Bowling Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 65,
          "qualityBand": "Fair",
          "valueScore": 61,
          "valueBand": "High"
        },
        {
          "siteName": "Greenfield Mill Football Ground",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 42,
          "qualityBand": "Poor",
          "valueScore": 48,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014660": {
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East",
      "typologies": {
        "total": {
          "areaHa": 115.85,
          "count": 57,
          "haPer1000_2021": 10.57,
          "haPer1000_2037": 9.91,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.84,
          "count": 2,
          "haPer1000_2021": 0.08,
          "haPer1000_2037": 0.07,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 3.35,
          "count": 12,
          "haPer1000_2021": 0.31,
          "haPer1000_2037": 0.29,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.15,
          "surplus2037": -0.17
        },
        "cemeteries": {
          "areaHa": 3.75,
          "count": 4,
          "haPer1000_2021": 0.34,
          "haPer1000_2037": 0.32,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.04,
          "count": 2,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 60.34,
          "count": 18,
          "haPer1000_2021": 5.51,
          "haPer1000_2037": 5.16,
          "standardHaPer1000": 1.95,
          "surplus2021": 3.56,
          "surplus2037": 3.21
        },
        "outdoorSports": {
          "areaHa": 46.82,
          "count": 15,
          "haPer1000_2021": 4.27,
          "haPer1000_2037": 4.01,
          "standardHaPer1000": 1.35,
          "surplus2021": 2.92,
          "surplus2037": 2.66
        },
        "parksGardens": {
          "areaHa": 0.6,
          "count": 1,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.35,
          "surplus2037": -0.35
        },
        "youthPlay": {
          "areaHa": 0.11,
          "count": 3,
          "haPer1000_2021": 0.01,
          "haPer1000_2037": 0.01,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.24,
          "surplus2037": -0.24
        }
      },
      "auditedSiteCount": 15,
      "avgQualityScore": 67.3,
      "avgValueScore": 65.9,
      "keyAuditedSites": [
        {
          "siteName": "The Mills Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 75,
          "qualityBand": "Good",
          "valueScore": 68,
          "valueBand": "High"
        },
        {
          "siteName": "Lees Park",
          "typology": "Parks and Gardens",
          "qualityScore": 74,
          "qualityBand": "Good",
          "valueScore": 63,
          "valueBand": "High"
        },
        {
          "siteName": "Ashfield Crescent Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 72,
          "qualityBand": "Good",
          "valueScore": 68,
          "valueBand": "High"
        },
        {
          "siteName": "Springhead Cricket Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 62,
          "qualityBand": "Fair",
          "valueScore": 61,
          "valueBand": "High"
        }
      ]
    },
    "E05014661": {
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North",
      "typologies": {
        "total": {
          "areaHa": 130.74,
          "count": 42,
          "haPer1000_2021": 13.02,
          "haPer1000_2037": 12.24,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.59,
          "count": 2,
          "haPer1000_2021": 0.06,
          "haPer1000_2037": 0.06,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 1.84,
          "count": 5,
          "haPer1000_2021": 0.18,
          "haPer1000_2037": 0.17,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.28,
          "surplus2037": -0.29
        },
        "cemeteries": {
          "areaHa": 0.6,
          "count": 3,
          "haPer1000_2021": 0.06,
          "haPer1000_2037": 0.06,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 3.81,
          "count": 5,
          "haPer1000_2021": 0.38,
          "haPer1000_2037": 0.36,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 102.25,
          "count": 11,
          "haPer1000_2021": 10.19,
          "haPer1000_2037": 9.56,
          "standardHaPer1000": 1.95,
          "surplus2021": 8.24,
          "surplus2037": 7.61
        },
        "outdoorSports": {
          "areaHa": 7.66,
          "count": 8,
          "haPer1000_2021": 0.76,
          "haPer1000_2037": 0.72,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.59,
          "surplus2037": -0.63
        },
        "parksGardens": {
          "areaHa": 13.29,
          "count": 3,
          "haPer1000_2021": 1.32,
          "haPer1000_2037": 1.24,
          "standardHaPer1000": 0.4,
          "surplus2021": 0.92,
          "surplus2037": 0.84
        },
        "youthPlay": {
          "areaHa": 0.7,
          "count": 5,
          "haPer1000_2021": 0.07,
          "haPer1000_2037": 0.07,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.18,
          "surplus2037": -0.18
        }
      },
      "auditedSiteCount": 19,
      "avgQualityScore": 68.6,
      "avgValueScore": 51.2,
      "keyAuditedSites": [
        {
          "siteName": "Shaw Cricket Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 99,
          "qualityBand": "Excellent",
          "valueScore": 42,
          "valueBand": "Medium"
        },
        {
          "siteName": "Westway",
          "typology": "Parks and Gardens",
          "qualityScore": 92,
          "qualityBand": "Excellent",
          "valueScore": 63,
          "valueBand": "High"
        },
        {
          "siteName": "Dunwood Park",
          "typology": "Young People and Children",
          "qualityScore": 90,
          "qualityBand": "Excellent",
          "valueScore": 46,
          "valueBand": "Medium"
        },
        {
          "siteName": "Dunwood Park OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 90,
          "qualityBand": "Excellent",
          "valueScore": 45,
          "valueBand": "Medium"
        },
        {
          "siteName": "George Street Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 82,
          "qualityBand": "Very Good",
          "valueScore": 55,
          "valueBand": "Medium"
        },
        {
          "siteName": "George Street Playing Fields Play Area",
          "typology": "Young People and Children",
          "qualityScore": 77,
          "qualityBand": "Good",
          "valueScore": 41,
          "valueBand": "Medium"
        },
        {
          "siteName": "George Street/ Milnrow Road Park",
          "typology": "Parks and Gardens",
          "qualityScore": 76,
          "qualityBand": "Good",
          "valueScore": 56,
          "valueBand": "Medium"
        },
        {
          "siteName": "Dunwood Park",
          "typology": "Parks and Gardens",
          "qualityScore": 73,
          "qualityBand": "Good",
          "valueScore": 81,
          "valueBand": "High"
        }
      ]
    },
    "E05014662": {
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East",
      "typologies": {
        "total": {
          "areaHa": 90.31,
          "count": 68,
          "haPer1000_2021": 6.98,
          "haPer1000_2037": 6.53,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.02,
          "count": 1,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 9.12,
          "count": 25,
          "haPer1000_2021": 0.71,
          "haPer1000_2037": 0.66,
          "standardHaPer1000": 0.46,
          "surplus2021": 0.25,
          "surplus2037": 0.2
        },
        "cemeteries": {
          "areaHa": 1.17,
          "count": 3,
          "haPer1000_2021": 0.09,
          "haPer1000_2037": 0.08,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 35.23,
          "count": 11,
          "haPer1000_2021": 2.72,
          "haPer1000_2037": 2.55,
          "standardHaPer1000": 1.95,
          "surplus2021": 0.77,
          "surplus2037": 0.6
        },
        "outdoorSports": {
          "areaHa": 21.08,
          "count": 15,
          "haPer1000_2021": 1.63,
          "haPer1000_2037": 1.53,
          "standardHaPer1000": 1.35,
          "surplus2021": 0.28,
          "surplus2037": 0.18
        },
        "parksGardens": {
          "areaHa": 22.67,
          "count": 6,
          "haPer1000_2021": 1.75,
          "haPer1000_2037": 1.64,
          "standardHaPer1000": 0.4,
          "surplus2021": 1.35,
          "surplus2037": 1.24
        },
        "youthPlay": {
          "areaHa": 1.02,
          "count": 7,
          "haPer1000_2021": 0.08,
          "haPer1000_2037": 0.07,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.17,
          "surplus2037": -0.18
        }
      },
      "auditedSiteCount": 30,
      "avgQualityScore": 67.7,
      "avgValueScore": 45.2,
      "keyAuditedSites": [
        {
          "siteName": "Stoneleigh Park OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 96,
          "qualityBand": "Excellent",
          "valueScore": 37,
          "valueBand": "Low"
        },
        {
          "siteName": "Moorside Cricket and Bowling Club",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 93,
          "qualityBand": "Excellent",
          "valueScore": 38,
          "valueBand": "Low"
        },
        {
          "siteName": "Stoneleigh Park OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 91,
          "qualityBand": "Excellent",
          "valueScore": 52,
          "valueBand": "Medium"
        },
        {
          "siteName": "Whitehall Lane Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 82,
          "qualityBand": "Very Good",
          "valueScore": 67,
          "valueBand": "High"
        },
        {
          "siteName": "Bishops Park Golf Course",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 82,
          "qualityBand": "Very Good",
          "valueScore": 45,
          "valueBand": "Medium"
        },
        {
          "siteName": "Stoneleigh Park",
          "typology": "Parks and Gardens",
          "qualityScore": 80,
          "qualityBand": "Very Good",
          "valueScore": 86,
          "valueBand": "High"
        },
        {
          "siteName": "Afghan Street Park",
          "typology": "Parks and Gardens",
          "qualityScore": 74,
          "qualityBand": "Good",
          "valueScore": 38,
          "valueBand": "Low"
        },
        {
          "siteName": "Pearly Bank Multiplay Area",
          "typology": "Young People and Children",
          "qualityScore": 71,
          "qualityBand": "Good",
          "valueScore": 56,
          "valueBand": "Medium"
        },
        {
          "siteName": "Bishops Park Football Pitches",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 70,
          "qualityBand": "Good",
          "valueScore": 35,
          "valueBand": "Low"
        },
        {
          "siteName": "Sholver Millennium Green",
          "typology": "Parks and Gardens",
          "qualityScore": 38,
          "qualityBand": "Poor",
          "valueScore": 44,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014663": {
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central",
      "typologies": {
        "total": {
          "areaHa": 49.45,
          "count": 62,
          "haPer1000_2021": 3.17,
          "haPer1000_2037": 2.98,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 10.65,
          "count": 32,
          "haPer1000_2021": 0.68,
          "haPer1000_2037": 0.64,
          "standardHaPer1000": 0.46,
          "surplus2021": 0.22,
          "surplus2037": 0.18
        },
        "cemeteries": {
          "areaHa": 0.95,
          "count": 2,
          "haPer1000_2021": 0.06,
          "haPer1000_2037": 0.06,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.03,
          "count": 1,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 2.21,
          "count": 4,
          "haPer1000_2021": 0.14,
          "haPer1000_2037": 0.13,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 24.56,
          "count": 6,
          "haPer1000_2021": 1.58,
          "haPer1000_2037": 1.48,
          "standardHaPer1000": 1.95,
          "surplus2021": -0.37,
          "surplus2037": -0.47
        },
        "outdoorSports": {
          "areaHa": 10.28,
          "count": 9,
          "haPer1000_2021": 0.66,
          "haPer1000_2037": 0.62,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.69,
          "surplus2037": -0.73
        },
        "parksGardens": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.4,
          "surplus2037": -0.4
        },
        "youthPlay": {
          "areaHa": 0.77,
          "count": 8,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.2,
          "surplus2037": -0.2
        }
      },
      "auditedSiteCount": 25,
      "avgQualityScore": 69.2,
      "avgValueScore": 40.0,
      "keyAuditedSites": [
        {
          "siteName": "Risley Street",
          "typology": "Young People and Children",
          "qualityScore": 83,
          "qualityBand": "Very Good",
          "valueScore": 45,
          "valueBand": "Medium"
        },
        {
          "siteName": "Henshaw Street Playing Fields",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 75,
          "qualityBand": "Good",
          "valueScore": 57,
          "valueBand": "Medium"
        }
      ]
    },
    "E05014664": {
      "wardCode": "E05014664",
      "wardName": "Waterhead",
      "district": "East",
      "typologies": {
        "total": {
          "areaHa": 69.22,
          "count": 59,
          "haPer1000_2021": 5.16,
          "haPer1000_2037": 4.84,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.95,
          "count": 3,
          "haPer1000_2021": 0.07,
          "haPer1000_2037": 0.07,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 2.09,
          "count": 17,
          "haPer1000_2021": 0.16,
          "haPer1000_2037": 0.15,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.3,
          "surplus2037": -0.31
        },
        "cemeteries": {
          "areaHa": 17.6,
          "count": 5,
          "haPer1000_2021": 1.31,
          "haPer1000_2037": 1.23,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.04,
          "count": 1,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 33.37,
          "count": 14,
          "haPer1000_2021": 2.49,
          "haPer1000_2037": 2.33,
          "standardHaPer1000": 1.95,
          "surplus2021": 0.54,
          "surplus2037": 0.38
        },
        "outdoorSports": {
          "areaHa": 10.16,
          "count": 11,
          "haPer1000_2021": 0.76,
          "haPer1000_2037": 0.71,
          "standardHaPer1000": 1.35,
          "surplus2021": -0.59,
          "surplus2037": -0.64
        },
        "parksGardens": {
          "areaHa": 4.32,
          "count": 1,
          "haPer1000_2021": 0.32,
          "haPer1000_2037": 0.3,
          "standardHaPer1000": 0.4,
          "surplus2021": -0.08,
          "surplus2037": -0.1
        },
        "youthPlay": {
          "areaHa": 0.69,
          "count": 7,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.2,
          "surplus2037": -0.2
        }
      },
      "auditedSiteCount": 14,
      "avgQualityScore": 75.9,
      "avgValueScore": 53.1,
      "keyAuditedSites": [
        {
          "siteName": "Waterhead Park",
          "typology": "Parks and Gardens",
          "qualityScore": 81,
          "qualityBand": "Very Good",
          "valueScore": 85,
          "valueBand": "High"
        },
        {
          "siteName": "Arundel Street",
          "typology": "Young People and Children",
          "qualityScore": 80,
          "qualityBand": "Very Good",
          "valueScore": 49,
          "valueBand": "Medium"
        },
        {
          "siteName": "Waterhead Park OSF",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 79,
          "qualityBand": "Good",
          "valueScore": 39,
          "valueBand": "Low"
        },
        {
          "siteName": "Greenacres",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 73,
          "qualityBand": "Good",
          "valueScore": 74,
          "valueBand": "High"
        },
        {
          "siteName": "Counthill School",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 44,
          "qualityBand": "Poor",
          "valueScore": 22,
          "valueBand": "Low"
        }
      ]
    },
    "E05014665": {
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West",
      "typologies": {
        "total": {
          "areaHa": 13.92,
          "count": 40,
          "haPer1000_2021": 0.99,
          "haPer1000_2037": 0.94,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "allotments": {
          "areaHa": 0.72,
          "count": 1,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "amenity": {
          "areaHa": 1.59,
          "count": 14,
          "haPer1000_2021": 0.11,
          "haPer1000_2037": 0.11,
          "standardHaPer1000": 0.46,
          "surplus2021": -0.35,
          "surplus2037": -0.35
        },
        "cemeteries": {
          "areaHa": 0.55,
          "count": 3,
          "haPer1000_2021": 0.04,
          "haPer1000_2037": 0.04,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "civic": {
          "areaHa": 0.26,
          "count": 1,
          "haPer1000_2021": 0.02,
          "haPer1000_2037": 0.02,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "corridors": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": null,
          "surplus2021": null,
          "surplus2037": null
        },
        "natural": {
          "areaHa": 0.0,
          "count": 0,
          "haPer1000_2021": 0.0,
          "haPer1000_2037": 0.0,
          "standardHaPer1000": 1.95,
          "surplus2021": -1.95,
          "surplus2037": -1.95
        },
        "outdoorSports": {
          "areaHa": 4.37,
          "count": 11,
          "haPer1000_2021": 0.31,
          "haPer1000_2037": 0.29,
          "standardHaPer1000": 1.35,
          "surplus2021": -1.04,
          "surplus2037": -1.06
        },
        "parksGardens": {
          "areaHa": 5.7,
          "count": 3,
          "haPer1000_2021": 0.41,
          "haPer1000_2037": 0.38,
          "standardHaPer1000": 0.4,
          "surplus2021": 0.01,
          "surplus2037": -0.02
        },
        "youthPlay": {
          "areaHa": 0.73,
          "count": 7,
          "haPer1000_2021": 0.05,
          "haPer1000_2037": 0.05,
          "standardHaPer1000": 0.25,
          "surplus2021": -0.2,
          "surplus2037": -0.2
        }
      },
      "auditedSiteCount": 7,
      "avgQualityScore": 78.1,
      "avgValueScore": 70.3,
      "keyAuditedSites": [
        {
          "siteName": "Werneth Park Playground",
          "typology": "Young People and Children",
          "qualityScore": 87,
          "qualityBand": "Very Good",
          "valueScore": 66,
          "valueBand": "High"
        },
        {
          "siteName": "Werneth Park",
          "typology": "Parks and Gardens",
          "qualityScore": 79,
          "qualityBand": "Good",
          "valueScore": 85,
          "valueBand": "High"
        },
        {
          "siteName": "Werneth Park Tennis Courts",
          "typology": "Outdoor Sports Facilities",
          "qualityScore": 78,
          "qualityBand": "Good",
          "valueScore": 63,
          "valueBand": "High"
        }
      ]
    }
  },
  "sites": [
    {
      "id": "park-1",
      "name": "Alexandra Park",
      "lat": 53.53367,
      "lng": -2.10413,
      "wardCode": "E05014646",
      "wardName": "Alexandra",
      "district": "Central",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Free tennis courts",
        "Boating lake & caf\u00e9",
        "Weekly parkrun",
        "Mini-golf & sports pitches"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 84,
      "qualityBand": "Very Good",
      "valueScore": 68,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-2",
      "name": "Snipe Clough & Northern Roots",
      "lat": 53.52888,
      "lng": -2.09777,
      "wardCode": "E05014646",
      "wardName": "Alexandra",
      "district": "Central",
      "category": "country_park",
      "ownership": "Oldham Council / Northern Roots Charity",
      "access": "Free public access (160-acre urban farm & eco-park)",
      "facilities": [
        "Children\u2019s play area",
        "Woodland trails",
        "Urban farm & youth skills",
        "Nature habitats"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "Oldham Council / Northern Roots"
    },
    {
      "id": "park-3",
      "name": "Agnes-Robinson Pocket Park",
      "lat": 53.53772,
      "lng": -2.13899,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-4",
      "name": "Fitton Park",
      "lat": 53.55386,
      "lng": -2.13903,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Playing fields"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 83,
      "qualityBand": "Very Good",
      "valueScore": 65,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-5",
      "name": "Chadderton Hall Park",
      "lat": 53.55456,
      "lng": -2.15882,
      "wardCode": "E05014648",
      "wardName": "Chadderton North",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "MUGA (multi-games area)",
        "Free tennis courts",
        "Caf\u00e9 & woodland walks"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 77,
      "qualityBand": "Good",
      "valueScore": 81,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-6",
      "name": "Noddy's Playing Fields",
      "lat": 53.55318,
      "lng": -2.14839,
      "wardCode": "E05014648",
      "wardName": "Chadderton North",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-7",
      "name": "Coalshaw Green Park",
      "lat": 53.52842,
      "lng": -2.14551,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Skate park (Coalshaw Green)",
        "Playing fields"
      ],
      "hasPlayArea": true,
      "hasSkatePark": true,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 74,
      "qualityBand": "Good",
      "valueScore": 83,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-8",
      "name": "Foxdenton Park",
      "lat": 53.53826,
      "lng": -2.16174,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Free tennis courts",
        "Pavilion & gardens"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 84,
      "qualityBand": "Very Good",
      "valueScore": 80,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-9",
      "name": "Princess Park",
      "lat": 53.52688,
      "lng": -2.16394,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 74,
      "qualityBand": "Good",
      "valueScore": 70,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-10",
      "name": "Berrisfield Park",
      "lat": 53.5477,
      "lng": -2.13299,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-11",
      "name": "Coldhurst Community Park",
      "lat": 53.55079,
      "lng": -2.11963,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-12",
      "name": "Yasmin Gardens Park",
      "lat": 53.55034,
      "lng": -2.12752,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-13",
      "name": "Crompton Moor",
      "lat": 53.56967,
      "lng": -2.09864,
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "district": "North",
      "category": "country_park",
      "ownership": "Oldham Council / Countryside",
      "access": "Free public access (24/7 open moorland)",
      "facilities": [
        "Children\u2019s play area",
        "Moorland & woodland trails",
        "Pingot Quarry viewpoints",
        "Nature reserve"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "Oldham Council Open Space Study 2022 (ONS postcode centroid)"
    },
    {
      "id": "park-14",
      "name": "High Crompton Park",
      "lat": 53.58551,
      "lng": -2.11226,
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "district": "North",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Free tennis courts",
        "Bowling green & open space"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 75,
      "qualityBand": "Good",
      "valueScore": 86,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-15",
      "name": "Daisy Nook Country Park",
      "lat": 53.50137,
      "lng": -2.1228,
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "district": "South",
      "category": "country_park",
      "ownership": "Oldham Council",
      "access": "Free public access (car park & trails)",
      "facilities": [
        "Play area",
        "Visitor centre & caf\u00e9",
        "Woodland & canal trails",
        "Picnic area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 63,
      "qualityBand": "Fair",
      "valueScore": 84,
      "valueBand": "High",
      "source": "Oldham Council Open Space Study 2022 (ONS postcode centroid)"
    },
    {
      "id": "park-16",
      "name": "Higher Memorial Park",
      "lat": 53.51231,
      "lng": -2.15092,
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Memorial gardens & open space"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 82,
      "qualityBand": "Very Good",
      "valueScore": 47,
      "valueBand": "Medium",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-17",
      "name": "Westminster Road Park",
      "lat": 53.51123,
      "lng": -2.14145,
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-18",
      "name": "Lower Memorial Park",
      "lat": 53.51142,
      "lng": -2.17126,
      "wardCode": "E05014653",
      "wardName": "Failsworth West",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Open parkland"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 76,
      "qualityBand": "Good",
      "valueScore": 52,
      "valueBand": "Medium",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-19",
      "name": "Copster Park",
      "lat": 53.52356,
      "lng": -2.11865,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Open green space & football pitch"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 78,
      "qualityBand": "Good",
      "valueScore": 83,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-20",
      "name": "Incline Park",
      "lat": 53.52177,
      "lng": -2.13736,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-21",
      "name": "Limehurst Millenium Green",
      "lat": 53.51255,
      "lng": -2.13007,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-22",
      "name": "Limehurst Playground",
      "lat": 53.51366,
      "lng": -2.12467,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-23",
      "name": "Limeside Recreation Ground",
      "lat": 53.5195,
      "lng": -2.12689,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Sports pitches"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 80,
      "qualityBand": "Very Good",
      "valueScore": 80,
      "valueBand": "High",
      "source": "Oldham Council Open Space Study 2022 & OSM"
    },
    {
      "id": "park-24",
      "name": "Neild Street Park",
      "lat": 53.52949,
      "lng": -2.11386,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-25",
      "name": "Dogford Park",
      "lat": 53.57226,
      "lng": -2.12645,
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Woodland trails"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 73,
      "qualityBand": "Good",
      "valueScore": 57,
      "valueBand": "Medium",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-26",
      "name": "Tandle Hill Country Park",
      "lat": 53.57376,
      "lng": -2.14638,
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North",
      "category": "country_park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "110-acre woodland trails",
        "Caf\u00e9 & monument viewpoint",
        "Picnic site"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-27",
      "name": "Bullcote Recreation Ground",
      "lat": 53.56445,
      "lng": -2.1187,
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "district": "North",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Sports pitches",
        "Recreation ground"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 82,
      "qualityBand": "Very Good",
      "valueScore": 68,
      "valueBand": "High",
      "source": "Oldham Council Open Space Study 2022 (ONS postcode centroid)"
    },
    {
      "id": "park-28",
      "name": "Oldham Edge",
      "lat": 53.55107,
      "lng": -2.11035,
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "district": "North",
      "category": "country_park",
      "ownership": "Oldham Council",
      "access": "Free public access (24/7 open)",
      "facilities": [
        "Playing fields",
        "Hillside trails",
        "Viewpoint"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "Oldham Council Open Space Study 2022 & OSM"
    },
    {
      "id": "park-29",
      "name": "Royton Park",
      "lat": 53.56866,
      "lng": -2.12241,
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "district": "North",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Skate park",
        "Free tennis courts",
        "Bowling green"
      ],
      "hasPlayArea": true,
      "hasSkatePark": true,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 87,
      "qualityBand": "Very Good",
      "valueScore": 63,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-30",
      "name": "Brownhill Nature Garden",
      "lat": 53.55342,
      "lng": -2.00952,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East",
      "category": "nature_reserve",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-31",
      "name": "Dawsons Field",
      "lat": 53.5484,
      "lng": -2.05351,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-32",
      "name": "Diggle Park",
      "lat": 53.56592,
      "lng": -1.99753,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-33",
      "name": "Strinesdale",
      "lat": 53.55583,
      "lng": -2.06711,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East",
      "category": "country_park",
      "ownership": "United Utilities",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-34",
      "name": "Swan Meadow Play Area",
      "lat": 53.56797,
      "lng": -2.02829,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-35",
      "name": "Uppermill Park (King George V Playing Fields)",
      "lat": 53.5483,
      "lng": -2.00674,
      "wardCode": "E05014659",
      "wardName": "Saddleworth South",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area (Uppermill Park)",
        "Skate park",
        "Playing fields & river walk"
      ],
      "hasPlayArea": true,
      "hasSkatePark": true,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 75,
      "qualityBand": "Good",
      "valueScore": 72,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-36",
      "name": "Ladhill Road Park",
      "lat": 53.53499,
      "lng": -2.00657,
      "wardCode": "E05014659",
      "wardName": "Saddleworth South",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Open green space"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 72,
      "qualityBand": "Good",
      "valueScore": 55,
      "valueBand": "Medium",
      "source": "Oldham Council Open Space Study 2022 & OSM"
    },
    {
      "id": "park-37",
      "name": "Moorgate Quarry Nature Reserve",
      "lat": 53.54453,
      "lng": -2.01345,
      "wardCode": "E05014659",
      "wardName": "Saddleworth South",
      "district": "East",
      "category": "nature_reserve",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-38",
      "name": "Lees Park",
      "lat": 53.5448,
      "lng": -2.0691,
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Open parkland"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 74,
      "qualityBand": "Good",
      "valueScore": 63,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-39",
      "name": "Dunwood Park",
      "lat": 53.58975,
      "lng": -2.09004,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Free tennis courts",
        "MUGA",
        "Lodge lake & trails"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 73,
      "qualityBand": "Good",
      "valueScore": 81,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-40",
      "name": "Jubilee Colliery Nature Reserve",
      "lat": 53.59481,
      "lng": -2.0873,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North",
      "category": "nature_reserve",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-41",
      "name": "Memorial Gardens",
      "lat": 53.57564,
      "lng": -2.09606,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-42",
      "name": "Shawside Park",
      "lat": 53.58302,
      "lng": -2.08572,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Open green space",
        "Skate park"
      ],
      "hasPlayArea": true,
      "hasSkatePark": true,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 71,
      "qualityBand": "Good",
      "valueScore": 70,
      "valueBand": "High",
      "source": "Oldham Council Open Space Study 2022 (ONS postcode centroid)"
    },
    {
      "id": "park-43",
      "name": "Afghan Street Park",
      "lat": 53.54924,
      "lng": -2.09408,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Neighbourhood park"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 74,
      "qualityBand": "Good",
      "valueScore": 38,
      "valueBand": "Low",
      "source": "Oldham Council Open Space Study 2022 & OSM"
    },
    {
      "id": "park-44",
      "name": "Besom Hill Country Park",
      "lat": 53.56998,
      "lng": -2.0645,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East",
      "category": "country_park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-45",
      "name": "Bishops Park",
      "lat": 53.56993,
      "lng": -2.05436,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-46",
      "name": "Sholver Millennium Green",
      "lat": 53.56812,
      "lng": -2.07769,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East",
      "category": "park",
      "ownership": "The Sholver Millennium Green Trust",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": 38,
      "qualityBand": "Poor",
      "valueScore": 44,
      "valueBand": "Medium",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-47",
      "name": "Stoneleigh Park",
      "lat": 53.55468,
      "lng": -2.09657,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Sports area & bowling green",
        "Outdoor fitness / gym"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": true,
      "qualityScore": 80,
      "qualityBand": "Very Good",
      "valueScore": 86,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-48",
      "name": "Becket Meadows",
      "lat": 53.54017,
      "lng": -2.09208,
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-49",
      "name": "Glodwick Lows",
      "lat": 53.53278,
      "lng": -2.08996,
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central",
      "category": "nature_reserve",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Open green space & walking paths"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-50",
      "name": "Leesbrook Nature Park",
      "lat": 53.54045,
      "lng": -2.07868,
      "wardCode": "E05014664",
      "wardName": "Waterhead",
      "district": "East",
      "category": "nature_reserve",
      "ownership": "Oldham Council / Countryside",
      "access": "Free public access (24/7 open)",
      "facilities": [
        "Nature trails",
        "River Medlock wildlife corridor"
      ],
      "hasPlayArea": false,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "Oldham Council Open Space Study 2022 & OSM"
    },
    {
      "id": "park-51",
      "name": "Waterhead Park",
      "lat": 53.55066,
      "lng": -2.07997,
      "wardCode": "E05014664",
      "wardName": "Waterhead",
      "district": "East",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "Free tennis courts",
        "Sports pitches & gardens"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 81,
      "qualityBand": "Very Good",
      "valueScore": 85,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-52",
      "name": "Coppice Park",
      "lat": 53.53535,
      "lng": -2.12045,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-53",
      "name": "Tamworth Street Park",
      "lat": 53.5361,
      "lng": -2.13276,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Children\u2019s play area"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "park-54",
      "name": "Werneth Park",
      "lat": 53.53295,
      "lng": -2.13028,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West",
      "category": "park",
      "ownership": "Oldham Council",
      "access": "Free public access",
      "facilities": [
        "Play area",
        "MUGA & sports area",
        "Ornamental gardens"
      ],
      "hasPlayArea": true,
      "hasSkatePark": false,
      "hasMugaOrCourts": true,
      "hasOutdoorGym": false,
      "qualityScore": 79,
      "qualityBand": "Good",
      "valueScore": 85,
      "valueBand": "High",
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "skate-1",
      "name": "Coalshaw Green Park Skatepark",
      "lat": 53.52903,
      "lng": -2.14446,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West",
      "category": "skate_youth",
      "ownership": "Oldham Council",
      "access": "Free public access (outdoor wheeled sports)",
      "facilities": [
        "Skate park / wheeled sports",
        "Youth hang-out space"
      ],
      "hasPlayArea": true,
      "hasSkatePark": true,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "skate-2",
      "name": "Saddleworth South Skatepark",
      "lat": 53.54347,
      "lng": -2.00655,
      "wardCode": "E05014659",
      "wardName": "Saddleworth South",
      "district": "East",
      "category": "skate_youth",
      "ownership": "Oldham Council",
      "access": "Free public access (outdoor wheeled sports)",
      "facilities": [
        "Skate park / wheeled sports",
        "Youth hang-out space"
      ],
      "hasPlayArea": false,
      "hasSkatePark": true,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "skate-3",
      "name": "Shawside Park Skatepark",
      "lat": 53.58428,
      "lng": -2.08894,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North",
      "category": "skate_youth",
      "ownership": "Oldham Council",
      "access": "Free public access (outdoor wheeled sports)",
      "facilities": [
        "Skate park / wheeled sports",
        "Youth hang-out space"
      ],
      "hasPlayArea": true,
      "hasSkatePark": true,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "skate-4",
      "name": "Royton Park Skatepark",
      "lat": 53.56888,
      "lng": -2.12337,
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "district": "North",
      "category": "skate_youth",
      "ownership": "Oldham Council",
      "access": "Free public access (outdoor wheeled sports)",
      "facilities": [
        "Skate park / wheeled sports",
        "Youth hang-out space"
      ],
      "hasPlayArea": true,
      "hasSkatePark": true,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    },
    {
      "id": "skate-5",
      "name": "Medlock Vale Skatepark",
      "lat": 53.51916,
      "lng": -2.0979,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South",
      "category": "skate_youth",
      "ownership": "Oldham Council",
      "access": "Free public access (outdoor wheeled sports)",
      "facilities": [
        "Skate park / wheeled sports",
        "Youth hang-out space"
      ],
      "hasPlayArea": true,
      "hasSkatePark": true,
      "hasMugaOrCourts": false,
      "hasOutdoorGym": false,
      "qualityScore": null,
      "qualityBand": null,
      "valueScore": null,
      "valueBand": null,
      "source": "OpenStreetMap & Oldham Council Open Space Study 2022"
    }
  ],
  "playgrounds": [
    {
      "id": "pg-27121147",
      "name": "Saddleworth South Public Play Area",
      "lat": 53.54828,
      "lng": -2.00679,
      "wardCode": "E05014659",
      "wardName": "Saddleworth South",
      "district": "East"
    },
    {
      "id": "pg-150301527",
      "name": "Saddleworth North Public Play Area",
      "lat": 53.59224,
      "lng": -2.03914,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East"
    },
    {
      "id": "pg-246642761",
      "name": "Coldhurst Public Play Area",
      "lat": 53.54789,
      "lng": -2.13285,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    },
    {
      "id": "pg-254848339",
      "name": "Hollinwood Public Play Area",
      "lat": 53.51936,
      "lng": -2.12637,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South"
    },
    {
      "id": "pg-338282503",
      "name": "Saddleworth West & Lees Public Play Area",
      "lat": 53.53552,
      "lng": -2.05642,
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East"
    },
    {
      "id": "pg-357558533",
      "name": "Failsworth East Public Play Area",
      "lat": 53.50189,
      "lng": -2.12093,
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "district": "South"
    },
    {
      "id": "pg-454755829",
      "name": "Chadderton South Public Play Area",
      "lat": 53.52809,
      "lng": -2.14534,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-469235713",
      "name": "Chadderton North Public Play Area",
      "lat": 53.55409,
      "lng": -2.15758,
      "wardCode": "E05014648",
      "wardName": "Chadderton North",
      "district": "West"
    },
    {
      "id": "pg-522868178",
      "name": "Saddleworth South Public Play Area",
      "lat": 53.53489,
      "lng": -2.00549,
      "wardCode": "E05014659",
      "wardName": "Saddleworth South",
      "district": "East"
    },
    {
      "id": "pg-523000664",
      "name": "Shaw Public Play Area",
      "lat": 53.58578,
      "lng": -2.09088,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North"
    },
    {
      "id": "pg-531531589",
      "name": "Saddleworth North Public Play Area",
      "lat": 53.56908,
      "lng": -1.99464,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East"
    },
    {
      "id": "pg-532783292",
      "name": "St James' Public Play Area",
      "lat": 53.56714,
      "lng": -2.07521,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East"
    },
    {
      "id": "pg-533622173",
      "name": "Saddleworth North Public Play Area",
      "lat": 53.56735,
      "lng": -1.99825,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East"
    },
    {
      "id": "pg-544882674",
      "name": "Saddleworth West & Lees Public Play Area",
      "lat": 53.54365,
      "lng": -2.06879,
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East"
    },
    {
      "id": "pg-552215731",
      "name": "St James' Public Play Area",
      "lat": 53.5674,
      "lng": -2.08075,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East"
    },
    {
      "id": "pg-552651818",
      "name": "St James' Public Play Area",
      "lat": 53.56729,
      "lng": -2.08064,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East"
    },
    {
      "id": "pg-584024209",
      "name": "Saddleworth West & Lees Public Play Area",
      "lat": 53.54484,
      "lng": -2.06889,
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East"
    },
    {
      "id": "pg-689156611",
      "name": "St James' Public Play Area",
      "lat": 53.56207,
      "lng": -2.07685,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East"
    },
    {
      "id": "pg-810410699",
      "name": "Medlock Vale Public Play Area",
      "lat": 53.52743,
      "lng": -2.10038,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South"
    },
    {
      "id": "pg-895741484",
      "name": "Crompton Public Play Area",
      "lat": 53.58585,
      "lng": -2.11368,
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "district": "North"
    },
    {
      "id": "pg-895743777",
      "name": "Royton North Public Play Area",
      "lat": 53.56094,
      "lng": -2.12205,
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North"
    },
    {
      "id": "pg-895745712",
      "name": "Failsworth East Public Play Area",
      "lat": 53.50156,
      "lng": -2.13891,
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "district": "South"
    },
    {
      "id": "pg-902009732",
      "name": "Alexandra Public Play Area",
      "lat": 53.53624,
      "lng": -2.11327,
      "wardCode": "E05014646",
      "wardName": "Alexandra",
      "district": "Central"
    },
    {
      "id": "pg-906807594",
      "name": "Hollinwood Public Play Area",
      "lat": 53.52431,
      "lng": -2.11894,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South"
    },
    {
      "id": "pg-909126876",
      "name": "St James' Public Play Area",
      "lat": 53.55411,
      "lng": -2.09541,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East"
    },
    {
      "id": "pg-909126957",
      "name": "Waterhead Public Play Area",
      "lat": 53.55075,
      "lng": -2.082,
      "wardCode": "E05014664",
      "wardName": "Waterhead",
      "district": "East"
    },
    {
      "id": "pg-915625220",
      "name": "Failsworth East Public Play Area",
      "lat": 53.50475,
      "lng": -2.1208,
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "district": "South"
    },
    {
      "id": "pg-927185598",
      "name": "Coldhurst Public Play Area",
      "lat": 53.55087,
      "lng": -2.11975,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    },
    {
      "id": "pg-932605735",
      "name": "Coldhurst Public Play Area",
      "lat": 53.55184,
      "lng": -2.11647,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    },
    {
      "id": "pg-936293025",
      "name": "Saddleworth North Public Play Area",
      "lat": 53.56454,
      "lng": -1.99857,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East"
    },
    {
      "id": "pg-940778328",
      "name": "Saddleworth North Public Play Area",
      "lat": 53.55377,
      "lng": -2.01636,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East"
    },
    {
      "id": "pg-941149528",
      "name": "Royton North Public Play Area",
      "lat": 53.57512,
      "lng": -2.14344,
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North"
    },
    {
      "id": "pg-943384041",
      "name": "St James' Public Play Area",
      "lat": 53.5656,
      "lng": -2.0655,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East"
    },
    {
      "id": "pg-944026663",
      "name": "Waterhead Public Play Area",
      "lat": 53.54461,
      "lng": -2.08686,
      "wardCode": "E05014664",
      "wardName": "Waterhead",
      "district": "East"
    },
    {
      "id": "pg-953991813",
      "name": "Chadderton South Public Play Area",
      "lat": 53.52714,
      "lng": -2.16387,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-953991814",
      "name": "Chadderton South Public Play Area",
      "lat": 53.52722,
      "lng": -2.16417,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-954877340",
      "name": "St James' Public Play Area",
      "lat": 53.56815,
      "lng": -2.07527,
      "wardCode": "E05014662",
      "wardName": "St James'",
      "district": "East"
    },
    {
      "id": "pg-962381025",
      "name": "Royton South Public Play Area",
      "lat": 53.56412,
      "lng": -2.10058,
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "district": "North"
    },
    {
      "id": "pg-966217042",
      "name": "Saddleworth West & Lees Public Play Area",
      "lat": 53.53616,
      "lng": -2.07158,
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East"
    },
    {
      "id": "pg-966265269",
      "name": "Crompton Public Play Area",
      "lat": 53.57521,
      "lng": -2.10401,
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "district": "North"
    },
    {
      "id": "pg-985909527",
      "name": "Royton North Public Play Area",
      "lat": 53.57422,
      "lng": -2.12586,
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North"
    },
    {
      "id": "pg-990049492",
      "name": "Royton North Public Play Area",
      "lat": 53.56148,
      "lng": -2.12134,
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North"
    },
    {
      "id": "pg-1012517469",
      "name": "Shaw Public Play Area",
      "lat": 53.57303,
      "lng": -2.0953,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North"
    },
    {
      "id": "pg-1018497984",
      "name": "Royton North Public Play Area",
      "lat": 53.55706,
      "lng": -2.13647,
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North"
    },
    {
      "id": "pg-1024651930",
      "name": "Chadderton North Public Play Area",
      "lat": 53.55446,
      "lng": -2.16554,
      "wardCode": "E05014648",
      "wardName": "Chadderton North",
      "district": "West"
    },
    {
      "id": "pg-1041445227",
      "name": "Coldhurst Public Play Area",
      "lat": 53.54195,
      "lng": -2.11462,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    },
    {
      "id": "pg-1059632746",
      "name": "Werneth Public Play Area",
      "lat": 53.53035,
      "lng": -2.13636,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1073616870",
      "name": "Hollinwood Public Play Area",
      "lat": 53.52181,
      "lng": -2.13746,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South"
    },
    {
      "id": "pg-1107149476",
      "name": "Chadderton Central Public Play Area",
      "lat": 53.53873,
      "lng": -2.1448,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West"
    },
    {
      "id": "pg-1108394262",
      "name": "Crompton Public Play Area",
      "lat": 53.56887,
      "lng": -2.10188,
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "district": "North"
    },
    {
      "id": "pg-1112137889",
      "name": "Werneth Public Play Area",
      "lat": 53.53627,
      "lng": -2.13392,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1119277832",
      "name": "Coldhurst Public Play Area",
      "lat": 53.54139,
      "lng": -2.12426,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    },
    {
      "id": "pg-1123750524",
      "name": "St Mary's Public Play Area",
      "lat": 53.54352,
      "lng": -2.10982,
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central"
    },
    {
      "id": "pg-1126066515",
      "name": "Werneth Public Play Area",
      "lat": 53.53472,
      "lng": -2.13532,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1126066517",
      "name": "Werneth Public Play Area",
      "lat": 53.53466,
      "lng": -2.13555,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1131049911",
      "name": "Saddleworth West & Lees Public Play Area",
      "lat": 53.53857,
      "lng": -2.07284,
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East"
    },
    {
      "id": "pg-1148600130",
      "name": "Medlock Vale Public Play Area",
      "lat": 53.51475,
      "lng": -2.10832,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South"
    },
    {
      "id": "pg-1148600132",
      "name": "Medlock Vale Public Play Area",
      "lat": 53.51468,
      "lng": -2.1086,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South"
    },
    {
      "id": "pg-1156457913",
      "name": "Waterhead Public Play Area",
      "lat": 53.54296,
      "lng": -2.08833,
      "wardCode": "E05014664",
      "wardName": "Waterhead",
      "district": "East"
    },
    {
      "id": "pg-1157656592",
      "name": "Chadderton Central Public Play Area",
      "lat": 53.53576,
      "lng": -2.1425,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West"
    },
    {
      "id": "pg-1160145207",
      "name": "Saddleworth West & Lees Public Play Area",
      "lat": 53.5372,
      "lng": -2.07126,
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East"
    },
    {
      "id": "pg-1160145208",
      "name": "Saddleworth West & Lees Public Play Area",
      "lat": 53.53729,
      "lng": -2.07103,
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "district": "East"
    },
    {
      "id": "pg-1180671591",
      "name": "Waterhead Public Play Area",
      "lat": 53.54333,
      "lng": -2.07557,
      "wardCode": "E05014664",
      "wardName": "Waterhead",
      "district": "East"
    },
    {
      "id": "pg-1183626988",
      "name": "Chadderton South Public Play Area",
      "lat": 53.53254,
      "lng": -2.14717,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-1195551288",
      "name": "Saddleworth North Public Play Area",
      "lat": 53.56965,
      "lng": -2.02775,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East"
    },
    {
      "id": "pg-1195567469",
      "name": "Crompton Public Play Area",
      "lat": 53.58613,
      "lng": -2.11299,
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "district": "North"
    },
    {
      "id": "pg-1216734832",
      "name": "Chadderton South Public Play Area",
      "lat": 53.53142,
      "lng": -2.15492,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-1222486051",
      "name": "Werneth Public Play Area",
      "lat": 53.53109,
      "lng": -2.13538,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1225883071",
      "name": "Saddleworth North Public Play Area",
      "lat": 53.54912,
      "lng": -2.0447,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East"
    },
    {
      "id": "pg-1234677212",
      "name": "Chadderton Central Public Play Area",
      "lat": 53.5441,
      "lng": -2.13447,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West"
    },
    {
      "id": "pg-1237638181",
      "name": "Chadderton South Public Play Area",
      "lat": 53.53825,
      "lng": -2.16002,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-1282909007",
      "name": "St Mary's Public Play Area",
      "lat": 53.53729,
      "lng": -2.1039,
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central"
    },
    {
      "id": "pg-1302336337",
      "name": "Werneth Public Play Area",
      "lat": 53.53475,
      "lng": -2.11743,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1307081247",
      "name": "Chadderton Central Public Play Area",
      "lat": 53.5426,
      "lng": -2.1469,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West"
    },
    {
      "id": "pg-1307530037",
      "name": "Werneth Public Play Area",
      "lat": 53.53401,
      "lng": -2.13047,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1313197429",
      "name": "Chadderton South Public Play Area",
      "lat": 53.52944,
      "lng": -2.14134,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-1324055554",
      "name": "Coldhurst Public Play Area",
      "lat": 53.54442,
      "lng": -2.1307,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    },
    {
      "id": "pg-1335921789",
      "name": "Chadderton Central Public Play Area",
      "lat": 53.54734,
      "lng": -2.13705,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West"
    },
    {
      "id": "pg-1335921790",
      "name": "Chadderton Central Public Play Area",
      "lat": 53.54747,
      "lng": -2.13718,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West"
    },
    {
      "id": "pg-1336594650",
      "name": "Werneth Public Play Area",
      "lat": 53.53407,
      "lng": -2.12652,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1340867580",
      "name": "Chadderton South Public Play Area",
      "lat": 53.52878,
      "lng": -2.13862,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-1340867583",
      "name": "Chadderton South Public Play Area",
      "lat": 53.52861,
      "lng": -2.13972,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-1340867587",
      "name": "Chadderton South Public Play Area",
      "lat": 53.5289,
      "lng": -2.13988,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-1340867588",
      "name": "Chadderton South Public Play Area",
      "lat": 53.52901,
      "lng": -2.13973,
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "district": "West"
    },
    {
      "id": "pg-1347588499",
      "name": "Alexandra Public Play Area",
      "lat": 53.53212,
      "lng": -2.07001,
      "wardCode": "E05014646",
      "wardName": "Alexandra",
      "district": "Central"
    },
    {
      "id": "pg-1377814472",
      "name": "Medlock Vale Public Play Area",
      "lat": 53.53086,
      "lng": -2.11355,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South"
    },
    {
      "id": "pg-1388040954",
      "name": "Medlock Vale Public Play Area",
      "lat": 53.52964,
      "lng": -2.11377,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South"
    },
    {
      "id": "pg-1390451631",
      "name": "Chadderton Central Public Play Area",
      "lat": 53.55049,
      "lng": -2.14076,
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "district": "West"
    },
    {
      "id": "pg-1414716467",
      "name": "Medlock Vale Public Play Area",
      "lat": 53.52742,
      "lng": -2.11258,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South"
    },
    {
      "id": "pg-1430044291",
      "name": "Shaw Public Play Area",
      "lat": 53.58511,
      "lng": -2.08898,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North"
    },
    {
      "id": "pg-1443010612",
      "name": "Royton South Public Play Area",
      "lat": 53.55506,
      "lng": -2.12091,
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "district": "North"
    },
    {
      "id": "pg-1443011073",
      "name": "Royton South Public Play Area",
      "lat": 53.56833,
      "lng": -2.12336,
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "district": "North"
    },
    {
      "id": "pg-1443011847",
      "name": "Royton North Public Play Area",
      "lat": 53.57277,
      "lng": -2.12613,
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "district": "North"
    },
    {
      "id": "pg-1443665994",
      "name": "Hollinwood Public Play Area",
      "lat": 53.52222,
      "lng": -2.1285,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South"
    },
    {
      "id": "pg-1446543179",
      "name": "Saddleworth North Public Play Area",
      "lat": 53.56622,
      "lng": -1.99686,
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "district": "East"
    },
    {
      "id": "pg-1446545347",
      "name": "Crompton Public Play Area",
      "lat": 53.58251,
      "lng": -2.09867,
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "district": "North"
    },
    {
      "id": "pg-1450694849",
      "name": "Shaw Public Play Area",
      "lat": 53.58392,
      "lng": -2.08212,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North"
    },
    {
      "id": "pg-1450694850",
      "name": "Shaw Public Play Area",
      "lat": 53.58367,
      "lng": -2.08269,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North"
    },
    {
      "id": "pg-1451167422",
      "name": "Failsworth West Public Play Area",
      "lat": 53.51188,
      "lng": -2.17137,
      "wardCode": "E05014653",
      "wardName": "Failsworth West",
      "district": "South"
    },
    {
      "id": "pg-1451169019",
      "name": "Failsworth East Public Play Area",
      "lat": 53.5127,
      "lng": -2.15153,
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "district": "South"
    },
    {
      "id": "pg-1451409031",
      "name": "Werneth Public Play Area",
      "lat": 53.53735,
      "lng": -2.13384,
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "district": "West"
    },
    {
      "id": "pg-1451411279",
      "name": "Coldhurst Public Play Area",
      "lat": 53.54937,
      "lng": -2.1158,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    },
    {
      "id": "pg-1451411822",
      "name": "Coldhurst Public Play Area",
      "lat": 53.54821,
      "lng": -2.11199,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    },
    {
      "id": "pg-1451413457",
      "name": "Shaw Public Play Area",
      "lat": 53.58278,
      "lng": -2.09555,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North"
    },
    {
      "id": "pg-1451413960",
      "name": "Shaw Public Play Area",
      "lat": 53.57954,
      "lng": -2.09093,
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "district": "North"
    },
    {
      "id": "pg-1451415742",
      "name": "Alexandra Public Play Area",
      "lat": 53.53282,
      "lng": -2.10439,
      "wardCode": "E05014646",
      "wardName": "Alexandra",
      "district": "Central"
    },
    {
      "id": "pg-1451432964",
      "name": "Medlock Vale Public Play Area",
      "lat": 53.5212,
      "lng": -2.09906,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South"
    },
    {
      "id": "pg-1451433375",
      "name": "Medlock Vale Public Play Area",
      "lat": 53.51282,
      "lng": -2.10292,
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "district": "South"
    },
    {
      "id": "pg-1451758687",
      "name": "Hollinwood Public Play Area",
      "lat": 53.52084,
      "lng": -2.14206,
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "district": "South"
    },
    {
      "id": "pg-1453644811",
      "name": "Failsworth West Public Play Area",
      "lat": 53.51018,
      "lng": -2.16767,
      "wardCode": "E05014653",
      "wardName": "Failsworth West",
      "district": "South"
    },
    {
      "id": "pg-1454920545",
      "name": "St Mary's Public Play Area",
      "lat": 53.54012,
      "lng": -2.09223,
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central"
    },
    {
      "id": "pg-1454920546",
      "name": "St Mary's Public Play Area",
      "lat": 53.54006,
      "lng": -2.09204,
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central"
    },
    {
      "id": "pg-1455115996",
      "name": "St Mary's Public Play Area",
      "lat": 53.537,
      "lng": -2.09517,
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central"
    },
    {
      "id": "pg-1490977098",
      "name": "Chadderton North Public Play Area",
      "lat": 53.55516,
      "lng": -2.1508,
      "wardCode": "E05014648",
      "wardName": "Chadderton North",
      "district": "West"
    },
    {
      "id": "pg-1493464662",
      "name": "St Mary's Public Play Area",
      "lat": 53.5384,
      "lng": -2.08614,
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "district": "Central"
    },
    {
      "id": "pg-17579781",
      "name": "Coldhurst Public Play Area",
      "lat": 53.54691,
      "lng": -2.11097,
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "district": "Central"
    }
  ]
};

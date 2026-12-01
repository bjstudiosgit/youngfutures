// Verified dataset from official UK government statistics:
// 1. ONS Census 2021 RM113 (Nomis NM_2213_1) — Provision of unpaid care by age across all 142 Oldham LSOAs
//    aggregated onto all 20 May 2024 wards via official ONS LSOA21_WD24_LAD24_EW_LU.
// 2. DfE Schools, pupils and their characteristics (2025/26, Jan 2026 school census) — Known young carers.
// 3. DfE Characteristics of children in need (2024/25) — Young carer identified as CSC assessment factor.

export interface UnpaidCareAgeBucket {
  total: number;
  anyCare: number;
  h19OrLess: number;
  h20to49: number;
  h50Plus: number;
  h20Plus: number;
}

export interface UnpaidCareGeoBreakdown {
  all5Plus: UnpaidCareAgeBucket;
  age5to15: UnpaidCareAgeBucket;
  age16to24: UnpaidCareAgeBucket;
  age5to24: UnpaidCareAgeBucket;
}

export interface WardYoungCarersRecord extends UnpaidCareGeoBreakdown {
  wardName: string;
  lsoaCount: number;
}

export interface DfeSchoolCensusYcTrendRow {
  academicYear: string;
  oldhamCount: number;
  oldhamPupils: number;
  oldhamPct: number;
  northWestPct: number;
  englandPct: number;
}

export interface DfeSchoolCensusYcPhaseRow {
  phase: string;
  oldhamCount: number;
  oldhamPupils: number;
  oldhamPct: number;
  englandPct: number;
}

export interface OldhamYoungCarersDataset {
  sources: {
    onsRm113Url: string;
    dfeSpcUrl: string;
    dfeCinUrl: string;
  };
  lsoaCountTotal: number;
  rm113: {
    oldhamLtla: UnpaidCareGeoBreakdown;
    northWest: UnpaidCareGeoBreakdown;
    england: UnpaidCareGeoBreakdown;
    byWard: Record<string, WardYoungCarersRecord>;
  };
  dfeSchoolCensus: {
    latestYear: string;
    trend: DfeSchoolCensusYcTrendRow[];
    byPhaseLatest: DfeSchoolCensusYcPhaseRow[];
  };
  dfeCinYoungCarerFactor2025: {
    count: number;
    pctOfAssessed: number;
    reportingYear: string;
  };
}

export const OLDHAM_YOUNG_CARERS_DATA: OldhamYoungCarersDataset = {
  "sources": {
    "onsRm113Url": "https://www.nomisweb.co.uk/datasets/c2021rm113",
    "dfeSpcUrl": "https://explore-education-statistics.service.gov.uk/find-statistics/school-pupils-and-their-characteristics/2025-26",
    "dfeCinUrl": "https://explore-education-statistics.service.gov.uk/find-statistics/characteristics-of-children-in-need/2025"
  },
  "lsoaCountTotal": 142,
  "rm113": {
    "oldhamLtla": {
      "all5Plus": {
        "total": 226084,
        "anyCare": 20687,
        "h19OrLess": 8737,
        "h20to49": 5078,
        "h50Plus": 6872,
        "h20Plus": 11950
      },
      "age5to15": {
        "total": 39049,
        "anyCare": 328,
        "h19OrLess": 239,
        "h20to49": 45,
        "h50Plus": 44,
        "h20Plus": 89
      },
      "age16to24": {
        "total": 26852,
        "anyCare": 1372,
        "h19OrLess": 643,
        "h20to49": 501,
        "h50Plus": 228,
        "h20Plus": 729
      },
      "age5to24": {
        "total": 65901,
        "anyCare": 1700,
        "h19OrLess": 882,
        "h20to49": 546,
        "h50Plus": 272,
        "h20Plus": 818
      }
    },
    "northWest": {
      "all5Plus": {
        "total": 7009745,
        "anyCare": 668281,
        "h19OrLess": 309032,
        "h20to49": 147840,
        "h50Plus": 211409,
        "h20Plus": 359249
      },
      "age5to15": {
        "total": 984109,
        "anyCare": 10626,
        "h19OrLess": 7712,
        "h20to49": 1540,
        "h50Plus": 1374,
        "h20Plus": 2914
      },
      "age16to24": {
        "total": 798023,
        "anyCare": 38269,
        "h19OrLess": 20794,
        "h20to49": 12268,
        "h50Plus": 5207,
        "h20Plus": 17475
      },
      "age5to24": {
        "total": 1782132,
        "anyCare": 48895,
        "h19OrLess": 28506,
        "h20to49": 13808,
        "h50Plus": 6581,
        "h20Plus": 20389
      }
    },
    "england": {
      "all5Plus": {
        "total": 53413100,
        "anyCare": 4678265,
        "h19OrLess": 2303725,
        "h20to49": 969769,
        "h50Plus": 1404771,
        "h20Plus": 2374540
      },
      "age5to15": {
        "total": 7406141,
        "anyCare": 78810,
        "h19OrLess": 57949,
        "h20to49": 11137,
        "h50Plus": 9724,
        "h20Plus": 20861
      },
      "age16to24": {
        "total": 5989233,
        "anyCare": 255497,
        "h19OrLess": 146572,
        "h20to49": 74789,
        "h50Plus": 34136,
        "h20Plus": 108925
      },
      "age5to24": {
        "total": 13395374,
        "anyCare": 334307,
        "h19OrLess": 204521,
        "h20to49": 85926,
        "h50Plus": 43860,
        "h20Plus": 129786
      }
    },
    "byWard": {
      "E05014646": {
        "wardName": "Alexandra",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 12923,
          "anyCare": 1076,
          "h19OrLess": 325,
          "h20to49": 312,
          "h50Plus": 439,
          "h20Plus": 751
        },
        "age5to15": {
          "total": 2918,
          "anyCare": 40,
          "h19OrLess": 32,
          "h20to49": 3,
          "h50Plus": 5,
          "h20Plus": 8
        },
        "age16to24": {
          "total": 1914,
          "anyCare": 105,
          "h19OrLess": 33,
          "h20to49": 59,
          "h50Plus": 13,
          "h20Plus": 72
        },
        "age5to24": {
          "total": 4832,
          "anyCare": 145,
          "h19OrLess": 65,
          "h20to49": 62,
          "h50Plus": 18,
          "h20Plus": 80
        }
      },
      "E05014647": {
        "wardName": "Chadderton Central",
        "lsoaCount": 6,
        "all5Plus": {
          "total": 11435,
          "anyCare": 979,
          "h19OrLess": 342,
          "h20to49": 276,
          "h50Plus": 361,
          "h20Plus": 637
        },
        "age5to15": {
          "total": 2181,
          "anyCare": 15,
          "h19OrLess": 12,
          "h20to49": 3,
          "h50Plus": 0,
          "h20Plus": 3
        },
        "age16to24": {
          "total": 1497,
          "anyCare": 69,
          "h19OrLess": 29,
          "h20to49": 31,
          "h50Plus": 9,
          "h20Plus": 40
        },
        "age5to24": {
          "total": 3678,
          "anyCare": 84,
          "h19OrLess": 41,
          "h20to49": 34,
          "h50Plus": 9,
          "h20Plus": 43
        }
      },
      "E05014648": {
        "wardName": "Chadderton North",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 9590,
          "anyCare": 881,
          "h19OrLess": 463,
          "h20to49": 157,
          "h50Plus": 261,
          "h20Plus": 418
        },
        "age5to15": {
          "total": 1340,
          "anyCare": 6,
          "h19OrLess": 6,
          "h20to49": 0,
          "h50Plus": 0,
          "h20Plus": 0
        },
        "age16to24": {
          "total": 947,
          "anyCare": 30,
          "h19OrLess": 21,
          "h20to49": 9,
          "h50Plus": 0,
          "h20Plus": 9
        },
        "age5to24": {
          "total": 2287,
          "anyCare": 36,
          "h19OrLess": 27,
          "h20to49": 9,
          "h50Plus": 0,
          "h20Plus": 9
        }
      },
      "E05014649": {
        "wardName": "Chadderton South",
        "lsoaCount": 8,
        "all5Plus": {
          "total": 11507,
          "anyCare": 1045,
          "h19OrLess": 412,
          "h20to49": 276,
          "h50Plus": 357,
          "h20Plus": 633
        },
        "age5to15": {
          "total": 1704,
          "anyCare": 13,
          "h19OrLess": 8,
          "h20to49": 3,
          "h50Plus": 2,
          "h20Plus": 5
        },
        "age16to24": {
          "total": 1267,
          "anyCare": 57,
          "h19OrLess": 35,
          "h20to49": 14,
          "h50Plus": 8,
          "h20Plus": 22
        },
        "age5to24": {
          "total": 2971,
          "anyCare": 70,
          "h19OrLess": 43,
          "h20to49": 17,
          "h50Plus": 10,
          "h20Plus": 27
        }
      },
      "E05014650": {
        "wardName": "Coldhurst",
        "lsoaCount": 8,
        "all5Plus": {
          "total": 15424,
          "anyCare": 1147,
          "h19OrLess": 335,
          "h20to49": 350,
          "h50Plus": 462,
          "h20Plus": 812
        },
        "age5to15": {
          "total": 3655,
          "anyCare": 24,
          "h19OrLess": 11,
          "h20to49": 8,
          "h50Plus": 5,
          "h20Plus": 13
        },
        "age16to24": {
          "total": 2568,
          "anyCare": 107,
          "h19OrLess": 47,
          "h20to49": 38,
          "h50Plus": 22,
          "h20Plus": 60
        },
        "age5to24": {
          "total": 6223,
          "anyCare": 131,
          "h19OrLess": 58,
          "h20to49": 46,
          "h50Plus": 27,
          "h20Plus": 73
        }
      },
      "E05014651": {
        "wardName": "Crompton",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 9866,
          "anyCare": 1128,
          "h19OrLess": 495,
          "h20to49": 224,
          "h50Plus": 409,
          "h20Plus": 633
        },
        "age5to15": {
          "total": 1268,
          "anyCare": 16,
          "h19OrLess": 11,
          "h20to49": 2,
          "h50Plus": 3,
          "h20Plus": 5
        },
        "age16to24": {
          "total": 858,
          "anyCare": 43,
          "h19OrLess": 23,
          "h20to49": 17,
          "h50Plus": 3,
          "h20Plus": 20
        },
        "age5to24": {
          "total": 2126,
          "anyCare": 59,
          "h19OrLess": 34,
          "h20to49": 19,
          "h50Plus": 6,
          "h20Plus": 25
        }
      },
      "E05014652": {
        "wardName": "Failsworth East",
        "lsoaCount": 6,
        "all5Plus": {
          "total": 8724,
          "anyCare": 897,
          "h19OrLess": 425,
          "h20to49": 204,
          "h50Plus": 268,
          "h20Plus": 472
        },
        "age5to15": {
          "total": 1049,
          "anyCare": 6,
          "h19OrLess": 3,
          "h20to49": 2,
          "h50Plus": 1,
          "h20Plus": 3
        },
        "age16to24": {
          "total": 866,
          "anyCare": 42,
          "h19OrLess": 22,
          "h20to49": 12,
          "h50Plus": 8,
          "h20Plus": 20
        },
        "age5to24": {
          "total": 1915,
          "anyCare": 48,
          "h19OrLess": 25,
          "h20to49": 14,
          "h50Plus": 9,
          "h20Plus": 23
        }
      },
      "E05014653": {
        "wardName": "Failsworth West",
        "lsoaCount": 8,
        "all5Plus": {
          "total": 11205,
          "anyCare": 1015,
          "h19OrLess": 436,
          "h20to49": 243,
          "h50Plus": 336,
          "h20Plus": 579
        },
        "age5to15": {
          "total": 1616,
          "anyCare": 10,
          "h19OrLess": 4,
          "h20to49": 1,
          "h50Plus": 5,
          "h20Plus": 6
        },
        "age16to24": {
          "total": 1188,
          "anyCare": 57,
          "h19OrLess": 23,
          "h20to49": 21,
          "h50Plus": 13,
          "h20Plus": 34
        },
        "age5to24": {
          "total": 2804,
          "anyCare": 67,
          "h19OrLess": 27,
          "h20to49": 22,
          "h50Plus": 18,
          "h20Plus": 40
        }
      },
      "E05014654": {
        "wardName": "Hollinwood",
        "lsoaCount": 8,
        "all5Plus": {
          "total": 11811,
          "anyCare": 1190,
          "h19OrLess": 426,
          "h20to49": 328,
          "h50Plus": 436,
          "h20Plus": 764
        },
        "age5to15": {
          "total": 2323,
          "anyCare": 23,
          "h19OrLess": 20,
          "h20to49": 3,
          "h50Plus": 0,
          "h20Plus": 3
        },
        "age16to24": {
          "total": 1513,
          "anyCare": 119,
          "h19OrLess": 48,
          "h20to49": 46,
          "h50Plus": 25,
          "h20Plus": 71
        },
        "age5to24": {
          "total": 3836,
          "anyCare": 142,
          "h19OrLess": 68,
          "h20to49": 49,
          "h50Plus": 25,
          "h20Plus": 74
        }
      },
      "E05014655": {
        "wardName": "Medlock Vale",
        "lsoaCount": 8,
        "all5Plus": {
          "total": 13797,
          "anyCare": 1185,
          "h19OrLess": 432,
          "h20to49": 338,
          "h50Plus": 415,
          "h20Plus": 753
        },
        "age5to15": {
          "total": 2829,
          "anyCare": 24,
          "h19OrLess": 18,
          "h20to49": 2,
          "h50Plus": 4,
          "h20Plus": 6
        },
        "age16to24": {
          "total": 1859,
          "anyCare": 95,
          "h19OrLess": 51,
          "h20to49": 28,
          "h50Plus": 16,
          "h20Plus": 44
        },
        "age5to24": {
          "total": 4688,
          "anyCare": 119,
          "h19OrLess": 69,
          "h20to49": 30,
          "h50Plus": 20,
          "h20Plus": 50
        }
      },
      "E05014656": {
        "wardName": "Royton North",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 9585,
          "anyCare": 916,
          "h19OrLess": 470,
          "h20to49": 168,
          "h50Plus": 278,
          "h20Plus": 446
        },
        "age5to15": {
          "total": 1272,
          "anyCare": 14,
          "h19OrLess": 11,
          "h20to49": 3,
          "h50Plus": 0,
          "h20Plus": 3
        },
        "age16to24": {
          "total": 837,
          "anyCare": 35,
          "h19OrLess": 15,
          "h20to49": 14,
          "h50Plus": 6,
          "h20Plus": 20
        },
        "age5to24": {
          "total": 2109,
          "anyCare": 49,
          "h19OrLess": 26,
          "h20to49": 17,
          "h50Plus": 6,
          "h20Plus": 23
        }
      },
      "E05014657": {
        "wardName": "Royton South",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 10375,
          "anyCare": 1058,
          "h19OrLess": 497,
          "h20to49": 208,
          "h50Plus": 353,
          "h20Plus": 561
        },
        "age5to15": {
          "total": 1380,
          "anyCare": 10,
          "h19OrLess": 9,
          "h20to49": 1,
          "h50Plus": 0,
          "h20Plus": 1
        },
        "age16to24": {
          "total": 1004,
          "anyCare": 58,
          "h19OrLess": 35,
          "h20to49": 11,
          "h50Plus": 12,
          "h20Plus": 23
        },
        "age5to24": {
          "total": 2384,
          "anyCare": 68,
          "h19OrLess": 44,
          "h20to49": 12,
          "h50Plus": 12,
          "h20Plus": 24
        }
      },
      "E05014658": {
        "wardName": "Saddleworth North",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 9819,
          "anyCare": 914,
          "h19OrLess": 529,
          "h20to49": 152,
          "h50Plus": 233,
          "h20Plus": 385
        },
        "age5to15": {
          "total": 1198,
          "anyCare": 15,
          "h19OrLess": 13,
          "h20to49": 2,
          "h50Plus": 0,
          "h20Plus": 2
        },
        "age16to24": {
          "total": 813,
          "anyCare": 32,
          "h19OrLess": 17,
          "h20to49": 9,
          "h50Plus": 6,
          "h20Plus": 15
        },
        "age5to24": {
          "total": 2011,
          "anyCare": 47,
          "h19OrLess": 30,
          "h20to49": 11,
          "h50Plus": 6,
          "h20Plus": 17
        }
      },
      "E05014659": {
        "wardName": "Saddleworth South",
        "lsoaCount": 5,
        "all5Plus": {
          "total": 8776,
          "anyCare": 860,
          "h19OrLess": 504,
          "h20to49": 121,
          "h50Plus": 235,
          "h20Plus": 356
        },
        "age5to15": {
          "total": 1115,
          "anyCare": 7,
          "h19OrLess": 7,
          "h20to49": 0,
          "h50Plus": 0,
          "h20Plus": 0
        },
        "age16to24": {
          "total": 746,
          "anyCare": 31,
          "h19OrLess": 20,
          "h20to49": 9,
          "h50Plus": 2,
          "h20Plus": 11
        },
        "age5to24": {
          "total": 1861,
          "anyCare": 38,
          "h19OrLess": 27,
          "h20to49": 9,
          "h50Plus": 2,
          "h20Plus": 11
        }
      },
      "E05014660": {
        "wardName": "Saddleworth West & Lees",
        "lsoaCount": 8,
        "all5Plus": {
          "total": 11473,
          "anyCare": 1166,
          "h19OrLess": 604,
          "h20to49": 221,
          "h50Plus": 341,
          "h20Plus": 562
        },
        "age5to15": {
          "total": 1531,
          "anyCare": 12,
          "h19OrLess": 6,
          "h20to49": 2,
          "h50Plus": 4,
          "h20Plus": 6
        },
        "age16to24": {
          "total": 1092,
          "anyCare": 53,
          "h19OrLess": 29,
          "h20to49": 12,
          "h50Plus": 12,
          "h20Plus": 24
        },
        "age5to24": {
          "total": 2623,
          "anyCare": 65,
          "h19OrLess": 35,
          "h20to49": 14,
          "h50Plus": 16,
          "h20Plus": 30
        }
      },
      "E05014661": {
        "wardName": "Shaw",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 9525,
          "anyCare": 936,
          "h19OrLess": 417,
          "h20to49": 204,
          "h50Plus": 315,
          "h20Plus": 519
        },
        "age5to15": {
          "total": 1272,
          "anyCare": 17,
          "h19OrLess": 17,
          "h20to49": 0,
          "h50Plus": 0,
          "h20Plus": 0
        },
        "age16to24": {
          "total": 912,
          "anyCare": 47,
          "h19OrLess": 26,
          "h20to49": 15,
          "h50Plus": 6,
          "h20Plus": 21
        },
        "age5to24": {
          "total": 2184,
          "anyCare": 64,
          "h19OrLess": 43,
          "h20to49": 15,
          "h50Plus": 6,
          "h20Plus": 21
        }
      },
      "E05014662": {
        "wardName": "St James'",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 12274,
          "anyCare": 1153,
          "h19OrLess": 505,
          "h20to49": 298,
          "h50Plus": 350,
          "h20Plus": 648
        },
        "age5to15": {
          "total": 2255,
          "anyCare": 18,
          "h19OrLess": 13,
          "h20to49": 3,
          "h50Plus": 2,
          "h20Plus": 5
        },
        "age16to24": {
          "total": 1350,
          "anyCare": 87,
          "h19OrLess": 43,
          "h20to49": 32,
          "h50Plus": 12,
          "h20Plus": 44
        },
        "age5to24": {
          "total": 3605,
          "anyCare": 105,
          "h19OrLess": 56,
          "h20to49": 35,
          "h50Plus": 14,
          "h20Plus": 49
        }
      },
      "E05014663": {
        "wardName": "St Mary's",
        "lsoaCount": 6,
        "all5Plus": {
          "total": 12512,
          "anyCare": 1047,
          "h19OrLess": 351,
          "h20to49": 365,
          "h50Plus": 331,
          "h20Plus": 696
        },
        "age5to15": {
          "total": 2777,
          "anyCare": 20,
          "h19OrLess": 13,
          "h20to49": 6,
          "h50Plus": 1,
          "h20Plus": 7
        },
        "age16to24": {
          "total": 1987,
          "anyCare": 116,
          "h19OrLess": 49,
          "h20to49": 50,
          "h50Plus": 17,
          "h20Plus": 67
        },
        "age5to24": {
          "total": 4764,
          "anyCare": 136,
          "h19OrLess": 62,
          "h20to49": 56,
          "h50Plus": 18,
          "h20Plus": 74
        }
      },
      "E05014664": {
        "wardName": "Waterhead",
        "lsoaCount": 8,
        "all5Plus": {
          "total": 12626,
          "anyCare": 1092,
          "h19OrLess": 419,
          "h20to49": 341,
          "h50Plus": 332,
          "h20Plus": 673
        },
        "age5to15": {
          "total": 2430,
          "anyCare": 22,
          "h19OrLess": 19,
          "h20to49": 1,
          "h50Plus": 2,
          "h20Plus": 3
        },
        "age16to24": {
          "total": 1535,
          "anyCare": 85,
          "h19OrLess": 36,
          "h20to49": 36,
          "h50Plus": 13,
          "h20Plus": 49
        },
        "age5to24": {
          "total": 3965,
          "anyCare": 107,
          "h19OrLess": 55,
          "h20to49": 37,
          "h50Plus": 15,
          "h20Plus": 52
        }
      },
      "E05014665": {
        "wardName": "Werneth",
        "lsoaCount": 7,
        "all5Plus": {
          "total": 12838,
          "anyCare": 1021,
          "h19OrLess": 353,
          "h20to49": 316,
          "h50Plus": 352,
          "h20Plus": 668
        },
        "age5to15": {
          "total": 2934,
          "anyCare": 15,
          "h19OrLess": 8,
          "h20to49": 0,
          "h50Plus": 7,
          "h20Plus": 7
        },
        "age16to24": {
          "total": 2104,
          "anyCare": 107,
          "h19OrLess": 42,
          "h20to49": 45,
          "h50Plus": 20,
          "h20Plus": 65
        },
        "age5to24": {
          "total": 5038,
          "anyCare": 122,
          "h19OrLess": 50,
          "h20to49": 45,
          "h50Plus": 27,
          "h20Plus": 72
        }
      }
    }
  },
  "dfeSchoolCensus": {
    "latestYear": "2025/26",
    "trend": [
      {
        "academicYear": "2022/23",
        "oldhamCount": 78,
        "oldhamPupils": 45986,
        "oldhamPct": 0.17,
        "northWestPct": 0.35,
        "englandPct": 0.46
      },
      {
        "academicYear": "2023/24",
        "oldhamCount": 79,
        "oldhamPupils": 46123,
        "oldhamPct": 0.17,
        "northWestPct": 0.5,
        "englandPct": 0.64
      },
      {
        "academicYear": "2024/25",
        "oldhamCount": 91,
        "oldhamPupils": 46177,
        "oldhamPct": 0.2,
        "northWestPct": 0.59,
        "englandPct": 0.77
      },
      {
        "academicYear": "2025/26",
        "oldhamCount": 173,
        "oldhamPupils": 45794,
        "oldhamPct": 0.38,
        "northWestPct": 0.83,
        "englandPct": 1.08
      }
    ],
    "byPhaseLatest": [
      {
        "phase": "Primary",
        "oldhamCount": 24,
        "oldhamPupils": 25478,
        "oldhamPct": 0.09,
        "englandPct": 0.78
      },
      {
        "phase": "Secondary",
        "oldhamCount": 148,
        "oldhamPupils": 18610,
        "oldhamPct": 0.8,
        "englandPct": 1.47
      },
      {
        "phase": "Special school",
        "oldhamCount": 1,
        "oldhamPupils": 1638,
        "oldhamPct": 0.06,
        "englandPct": 0.42
      }
    ]
  },
  "dfeCinYoungCarerFactor2025": {
    "count": 113,
    "pctOfAssessed": 2.6,
    "reportingYear": "2024/25"
  }
};

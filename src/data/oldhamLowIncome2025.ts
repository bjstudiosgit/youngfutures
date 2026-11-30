/**
 * Verified DWP / HMRC Children in Low-Income Families: local area statistics, FYE 2025 (provisional).
 * Extracted directly from GOV.UK official ODS release:
 * - Table 7 & Table 11: Relative low income, Before Housing Costs (BHC), Ages 0–15 (default)
 * - Table 2 & Table 4: Relative low income, After Housing Costs (AHC), Ages 0–15
 *
 * All 20 Oldham electoral wards (May 2024 codes E05014646–E05014665) match the existing map boundaries 1:1.
 * No missing or suppressed ward cells exist for Oldham. Ward denominators are the exact ONS mid-2024
 * ages 0–15 figures underlying the published DWP FYE 2025 rates (sum across 20 wards = 56,659 = LA total).
 */

export interface LowIncomeBhcSeries {
  readonly fye2022Count: number;
  readonly fye2023Count: number;
  readonly fye2024Count: number;
  readonly fye2025Count: number;
  readonly fye2025RatePct: number;
  readonly fye2024RatePct: number;
}

export interface LowIncomeAhcSeries {
  readonly fye2024Count: number;
  readonly fye2025Count: number;
  readonly fye2025RatePct: number;
  readonly fye2024RatePct: number;
}

export interface LowIncomeWardRecord {
  readonly wardCode: string;
  readonly wardName: string;
  readonly denominatorAges0to15: number;
  readonly bhcRelative: LowIncomeBhcSeries;
  readonly ahcRelative: LowIncomeAhcSeries;
}

export interface OldhamLowIncome2025Dataset {
  readonly source: string;
  readonly sourceUrl: string;
  readonly downloadUrl: string;
  readonly financialYear: string;
  readonly ageRange: string;
  readonly boundaryNote: string;
  readonly denominatorNote: string;
  readonly borough: {
    readonly code: string;
    readonly name: string;
    readonly denominatorAges0to15: number;
    readonly bhcRelative: LowIncomeBhcSeries;
    readonly ahcRelative: LowIncomeAhcSeries;
  };
  readonly wards: Readonly<Record<string, LowIncomeWardRecord>>;
}

export const OLDHAM_LOW_INCOME_2025: OldhamLowIncome2025Dataset = {
  "source": "DWP / HMRC Children in low-income families: local area statistics, FYE 2022 to 2025 (provisional)",
  "sourceUrl": "https://www.gov.uk/government/statistics/children-in-low-income-families-local-area-statistics-2022-to-2025/children-in-low-income-families-local-area-statistics-financial-year-ending-2025",
  "downloadUrl": "https://assets.publishing.service.gov.uk/media/69b809619d8b52961a62b49a/children-in-low-income-families-local-area-statistics-2022-2025.ods",
  "financialYear": "FYE 2025",
  "ageRange": "Ages 0–15",
  "boundaryNote": "Electoral wards as at May 2024 (E05014646–E05014665, matching existing map boundaries); allocated via 2021 Census Output Areas matched to Feb 2025 NSPL.",
  "denominatorNote": "Published FYE 2025 rates divide low-income child counts (ages 0–15) by ONS mid-2024 ward and local authority population estimates aged 0–15.",
  "borough": {
    "code": "E08000004",
    "name": "Oldham",
    "denominatorAges0to15": 56659,
    "bhcRelative": {
      "fye2022Count": 21294,
      "fye2023Count": 22506,
      "fye2024Count": 21960,
      "fye2025Count": 21649,
      "fye2025RatePct": 38.209287,
      "fye2024RatePct": 39.240913
    },
    "ahcRelative": {
      "fye2024Count": 24406,
      "fye2025Count": 23669,
      "fye2025RatePct": 41.774475,
      "fye2024RatePct": 43.611737
    }
  },
  "wards": {
    "E05014646": {
      "wardCode": "E05014646",
      "wardName": "Alexandra",
      "denominatorAges0to15": 4606,
      "bhcRelative": {
        "fye2022Count": 2276,
        "fye2023Count": 2309,
        "fye2024Count": 2322,
        "fye2025Count": 2356,
        "fye2025RatePct": 51.150673,
        "fye2024RatePct": 52.41535
      },
      "ahcRelative": {
        "fye2024Count": 2510,
        "fye2025Count": 2481,
        "fye2025RatePct": 53.864525,
        "fye2024RatePct": 56.659142
      }
    },
    "E05014647": {
      "wardCode": "E05014647",
      "wardName": "Chadderton Central",
      "denominatorAges0to15": 3141,
      "bhcRelative": {
        "fye2022Count": 1595,
        "fye2023Count": 1737,
        "fye2024Count": 1731,
        "fye2025Count": 1636,
        "fye2025RatePct": 52.085323,
        "fye2024RatePct": 56.69833
      },
      "ahcRelative": {
        "fye2024Count": 1879,
        "fye2025Count": 1731,
        "fye2025RatePct": 55.109838,
        "fye2024RatePct": 61.54602
      }
    },
    "E05014648": {
      "wardCode": "E05014648",
      "wardName": "Chadderton North",
      "denominatorAges0to15": 1909,
      "bhcRelative": {
        "fye2022Count": 388,
        "fye2023Count": 416,
        "fye2024Count": 422,
        "fye2025Count": 449,
        "fye2025RatePct": 23.520168,
        "fye2024RatePct": 21.808786
      },
      "ahcRelative": {
        "fye2024Count": 491,
        "fye2025Count": 510,
        "fye2025RatePct": 26.715558,
        "fye2024RatePct": 25.374677
      }
    },
    "E05014649": {
      "wardCode": "E05014649",
      "wardName": "Chadderton South",
      "denominatorAges0to15": 2813,
      "bhcRelative": {
        "fye2022Count": 730,
        "fye2023Count": 844,
        "fye2024Count": 883,
        "fye2025Count": 881,
        "fye2025RatePct": 31.318877,
        "fye2024RatePct": 31.934901
      },
      "ahcRelative": {
        "fye2024Count": 1021,
        "fye2025Count": 1039,
        "fye2025RatePct": 36.935656,
        "fye2024RatePct": 36.925859
      }
    },
    "E05014650": {
      "wardCode": "E05014650",
      "wardName": "Coldhurst",
      "denominatorAges0to15": 4485,
      "bhcRelative": {
        "fye2022Count": 2740,
        "fye2023Count": 2876,
        "fye2024Count": 2638,
        "fye2025Count": 2550,
        "fye2025RatePct": 56.856187,
        "fye2024RatePct": 58.844524
      },
      "ahcRelative": {
        "fye2024Count": 2754,
        "fye2025Count": 2613,
        "fye2025RatePct": 58.26087,
        "fye2024RatePct": 61.432077
      }
    },
    "E05014651": {
      "wardCode": "E05014651",
      "wardName": "Crompton",
      "denominatorAges0to15": 1689,
      "bhcRelative": {
        "fye2022Count": 319,
        "fye2023Count": 357,
        "fye2024Count": 351,
        "fye2025Count": 371,
        "fye2025RatePct": 21.96566,
        "fye2024RatePct": 20.830861
      },
      "ahcRelative": {
        "fye2024Count": 458,
        "fye2025Count": 473,
        "fye2025RatePct": 28.004737,
        "fye2024RatePct": 27.181009
      }
    },
    "E05014652": {
      "wardCode": "E05014652",
      "wardName": "Failsworth East",
      "denominatorAges0to15": 1728,
      "bhcRelative": {
        "fye2022Count": 295,
        "fye2023Count": 385,
        "fye2024Count": 433,
        "fye2025Count": 392,
        "fye2025RatePct": 22.685185,
        "fye2024RatePct": 25.666864
      },
      "ahcRelative": {
        "fye2024Count": 567,
        "fye2025Count": 542,
        "fye2025RatePct": 31.365741,
        "fye2024RatePct": 33.609959
      }
    },
    "E05014653": {
      "wardCode": "E05014653",
      "wardName": "Failsworth West",
      "denominatorAges0to15": 2335,
      "bhcRelative": {
        "fye2022Count": 440,
        "fye2023Count": 482,
        "fye2024Count": 471,
        "fye2025Count": 512,
        "fye2025RatePct": 21.927195,
        "fye2024RatePct": 20.398441
      },
      "ahcRelative": {
        "fye2024Count": 706,
        "fye2025Count": 704,
        "fye2025RatePct": 30.149893,
        "fye2024RatePct": 30.576007
      }
    },
    "E05014654": {
      "wardCode": "E05014654",
      "wardName": "Hollinwood",
      "denominatorAges0to15": 3406,
      "bhcRelative": {
        "fye2022Count": 1312,
        "fye2023Count": 1369,
        "fye2024Count": 1359,
        "fye2025Count": 1318,
        "fye2025RatePct": 38.696418,
        "fye2024RatePct": 40.005888
      },
      "ahcRelative": {
        "fye2024Count": 1585,
        "fye2025Count": 1548,
        "fye2025RatePct": 45.449207,
        "fye2024RatePct": 46.658817
      }
    },
    "E05014655": {
      "wardCode": "E05014655",
      "wardName": "Medlock Vale",
      "denominatorAges0to15": 3920,
      "bhcRelative": {
        "fye2022Count": 1971,
        "fye2023Count": 2015,
        "fye2024Count": 1912,
        "fye2025Count": 1850,
        "fye2025RatePct": 47.193878,
        "fye2024RatePct": 50.0
      },
      "ahcRelative": {
        "fye2024Count": 2109,
        "fye2025Count": 1957,
        "fye2025RatePct": 49.923469,
        "fye2024RatePct": 55.151674
      }
    },
    "E05014656": {
      "wardCode": "E05014656",
      "wardName": "Royton North",
      "denominatorAges0to15": 1921,
      "bhcRelative": {
        "fye2022Count": 290,
        "fye2023Count": 319,
        "fye2024Count": 337,
        "fye2025Count": 388,
        "fye2025RatePct": 20.197814,
        "fye2024RatePct": 17.662474
      },
      "ahcRelative": {
        "fye2024Count": 431,
        "fye2025Count": 466,
        "fye2025RatePct": 24.258199,
        "fye2024RatePct": 22.589099
      }
    },
    "E05014657": {
      "wardCode": "E05014657",
      "wardName": "Royton South",
      "denominatorAges0to15": 2094,
      "bhcRelative": {
        "fye2022Count": 388,
        "fye2023Count": 446,
        "fye2024Count": 479,
        "fye2025Count": 522,
        "fye2025RatePct": 24.928367,
        "fye2024RatePct": 23.914129
      },
      "ahcRelative": {
        "fye2024Count": 550,
        "fye2025Count": 590,
        "fye2025RatePct": 28.17574,
        "fye2024RatePct": 27.458812
      }
    },
    "E05014658": {
      "wardCode": "E05014658",
      "wardName": "Saddleworth North",
      "denominatorAges0to15": 1569,
      "bhcRelative": {
        "fye2022Count": 127,
        "fye2023Count": 141,
        "fye2024Count": 147,
        "fye2025Count": 145,
        "fye2025RatePct": 9.241555,
        "fye2024RatePct": 9.193246
      },
      "ahcRelative": {
        "fye2024Count": 169,
        "fye2025Count": 162,
        "fye2025RatePct": 10.325048,
        "fye2024RatePct": 10.569106
      }
    },
    "E05014659": {
      "wardCode": "E05014659",
      "wardName": "Saddleworth South",
      "denominatorAges0to15": 1534,
      "bhcRelative": {
        "fye2022Count": 158,
        "fye2023Count": 149,
        "fye2024Count": 139,
        "fye2025Count": 172,
        "fye2025RatePct": 11.212516,
        "fye2024RatePct": 8.842239
      },
      "ahcRelative": {
        "fye2024Count": 171,
        "fye2025Count": 209,
        "fye2025RatePct": 13.624511,
        "fye2024RatePct": 10.877863
      }
    },
    "E05014660": {
      "wardCode": "E05014660",
      "wardName": "Saddleworth West & Lees",
      "denominatorAges0to15": 1981,
      "bhcRelative": {
        "fye2022Count": 255,
        "fye2023Count": 297,
        "fye2024Count": 281,
        "fye2025Count": 274,
        "fye2025RatePct": 13.831398,
        "fye2024RatePct": 14.336735
      },
      "ahcRelative": {
        "fye2024Count": 368,
        "fye2025Count": 338,
        "fye2025RatePct": 17.06209,
        "fye2024RatePct": 18.77551
      }
    },
    "E05014661": {
      "wardCode": "E05014661",
      "wardName": "Shaw",
      "denominatorAges0to15": 1899,
      "bhcRelative": {
        "fye2022Count": 421,
        "fye2023Count": 444,
        "fye2024Count": 446,
        "fye2025Count": 415,
        "fye2025RatePct": 21.853607,
        "fye2024RatePct": 24.160347
      },
      "ahcRelative": {
        "fye2024Count": 536,
        "fye2025Count": 496,
        "fye2025RatePct": 26.11901,
        "fye2024RatePct": 29.035753
      }
    },
    "E05014662": {
      "wardCode": "E05014662",
      "wardName": "St James'",
      "denominatorAges0to15": 3104,
      "bhcRelative": {
        "fye2022Count": 968,
        "fye2023Count": 1035,
        "fye2024Count": 1021,
        "fye2025Count": 1015,
        "fye2025RatePct": 32.699742,
        "fye2024RatePct": 33.0849
      },
      "ahcRelative": {
        "fye2024Count": 1238,
        "fye2025Count": 1236,
        "fye2025RatePct": 39.819588,
        "fye2024RatePct": 40.116656
      }
    },
    "E05014663": {
      "wardCode": "E05014663",
      "wardName": "St Mary's",
      "denominatorAges0to15": 4310,
      "bhcRelative": {
        "fye2022Count": 2509,
        "fye2023Count": 2562,
        "fye2024Count": 2439,
        "fye2025Count": 2300,
        "fye2025RatePct": 53.364269,
        "fye2024RatePct": 56.813417
      },
      "ahcRelative": {
        "fye2024Count": 2469,
        "fye2025Count": 2358,
        "fye2025RatePct": 54.709977,
        "fye2024RatePct": 57.512229
      }
    },
    "E05014664": {
      "wardCode": "E05014664",
      "wardName": "Waterhead",
      "denominatorAges0to15": 3853,
      "bhcRelative": {
        "fye2022Count": 1631,
        "fye2023Count": 1744,
        "fye2024Count": 1767,
        "fye2025Count": 1756,
        "fye2025RatePct": 45.574877,
        "fye2024RatePct": 47.398069
      },
      "ahcRelative": {
        "fye2024Count": 1920,
        "fye2025Count": 1848,
        "fye2025RatePct": 47.962627,
        "fye2024RatePct": 51.502146
      }
    },
    "E05014665": {
      "wardCode": "E05014665",
      "wardName": "Werneth",
      "denominatorAges0to15": 4362,
      "bhcRelative": {
        "fye2022Count": 2474,
        "fye2023Count": 2570,
        "fye2024Count": 2387,
        "fye2025Count": 2346,
        "fye2025RatePct": 53.782669,
        "fye2024RatePct": 54.262332
      },
      "ahcRelative": {
        "fye2024Count": 2486,
        "fye2025Count": 2381,
        "fye2025RatePct": 54.585053,
        "fye2024RatePct": 56.512844
      }
    }
  }
} as const;

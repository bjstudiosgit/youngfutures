/**
 * Verified Disability & SEND Prevalence dataset for Oldham (E08000004) — tracked source module.
 *
 * Strictly compiled from official UK government statistical releases (zero synthetic figures):
 * 1. ONS Census 2021 Table TS038 (NM_2056_1) — Resident Disability under the Equality Act,
 *    all 142 Oldham LSOAs aggregated to the 20 May 2024 electoral wards (E05014646–E05014665)
 *    via official ONS LSOA21_WD24_LAD24_EW_LU best-fit lookup, plus Oldham LTLA & England benchmarks.
 * 2. ONS Census 2021 Table RM073 (NM_2173_1) — Resident Disability by Sex by Age (household
 *    population) for Oldham LTLA & England across youth & adult age bands (0–9, 10–14, 15–24, 10–24, 0–24, 25–64, 65+).
 * 3. DfE Special Educational Needs in England (Academic year 2025/26, January 2026 School Census) —
 *    School-level underlying data for all 124 Oldham LA schools (123 located inside Oldham's 20 May 2024 wards
 *    + 1 cross-border independent special school at OL16 3NP included in the Oldham borough total),
 *    containing exact EHC Plans, SEN Support, total pupils on roll, SEN Units/Resourced Provision, and all 14 Primary Needs.
 * 4. DfE Education, Health and Care Plans (Reporting year 2026, January 2026 SEN2 return) —
 *    Official Oldham LA 0–25 EHC Plan caseload by age band, sex, placement type, 2025 new plans & 20-week timeliness.
 *
 * Methodological distinction:
 * - Resident Disability (Census 2021) measures usual residents living in each ward.
 * - School SEND & EHCP (DfE 2025/26) aggregates pupils attending schools physically located in each ward
 *   (not pupil home ward; home-ward × age SEND extracts remain an Oldham Council BI dataset).
 */

export type SendPrimaryNeedId =
  | 'asd'
  | 'slcn'
  | 'semh'
  | 'mld'
  | 'spld'
  | 'sld'
  | 'pd'
  | 'pmld'
  | 'hi'
  | 'vi'
  | 'msi'
  | 'ds'
  | 'oth'
  | 'nsa';

export interface DisabilityCounts {
  readonly total: number;
  readonly disabled: number;
  readonly limitedALot: number;
  readonly limitedALittle: number;
  readonly notDisabled?: number;
  readonly ltcNotLimited: number;
  readonly noCondition: number;
}

export interface WardDisabilityTs038Record extends DisabilityCounts {
  readonly wardCode: string;
  readonly wardName: string;
  readonly lsoaCount: number;
  readonly notDisabled: number;
}

export interface Rm073AgeBandRecord {
  readonly id: '0-9' | '10-14' | '15-24' | '10-24' | '0-24' | '25-64' | '65+' | 'all';
  readonly label: string;
  readonly all: DisabilityCounts;
  readonly female: DisabilityCounts;
  readonly male: DisabilityCounts;
}

export interface PrimaryNeedPair {
  readonly ehcp: number;
  readonly senSupport: number;
}

export type PrimaryNeedsRecord = Readonly<Record<SendPrimaryNeedId, PrimaryNeedPair>>;

export interface SchoolSendRow {
  readonly urn: string;
  readonly schoolName: string;
  readonly phase: string;
  readonly totalPupils: number;
  readonly ehcp: number;
  readonly senSupport: number;
  readonly isSpecial: boolean;
  readonly hasSenUnit: boolean;
  readonly hasRpUnit: boolean;
}

export interface CrossBorderSchoolSendRow {
  readonly urn: string;
  readonly schoolName: string;
  readonly phase: string;
  readonly postcode: string;
  readonly wardName: string;
  readonly totalPupils: number;
  readonly ehcp: number;
  readonly senSupport: number;
}

export interface WardSchoolSendRecord {
  readonly wardCode: string;
  readonly wardName: string;
  readonly schoolCount: number;
  readonly specialSchoolCount: number;
  readonly senUnitSchools: number;
  readonly rpUnitSchools: number;
  readonly totalPupils: number;
  readonly ehcp: number;
  readonly senSupport: number;
  readonly needs: PrimaryNeedsRecord;
  readonly schools: readonly SchoolSendRow[];
}

export interface EhcPlansSummary {
  readonly totalPlans: number;
  readonly placements: {
    readonly mainstream: number;
    readonly mainstreamPct: number | null;
    readonly special: number;
    readonly specialPct: number | null;
    readonly fe: number;
    readonly fePct: number | null;
    readonly apPru: number;
    readonly apPruPct: number | null;
    readonly edElsewhere: number;
    readonly neet: number;
  };
  readonly byAgeBands: readonly {
    readonly id: string;
    readonly label: string;
    readonly count: number;
  }[];
  readonly youngFuturesAgeTotals: {
    readonly ages10to15: number;
    readonly ages16to18: number;
    readonly ages19to25: number;
    readonly ages10to25: number;
  };
  readonly bySex: Readonly<Record<string, number>>;
  readonly newPlans2025?: number;
  readonly timeliness2025?: {
    readonly issuedDenominator?: number;
    readonly within20Weeks?: number;
    readonly within20WeeksPct: number | null;
    readonly within20WeeksExclExceptionsPct: number | null;
    readonly avgWeeks: number | null;
  };
}

export interface OldhamDisabilitySendDataset {
  readonly sources: {
    readonly onsTs038Url: string;
    readonly onsRm073Url: string;
    readonly onsLookupUrl: string;
    readonly dfeSenUrl: string;
    readonly dfeEhcpUrl: string;
  };
  readonly ts038: {
    readonly oldhamLtla: DisabilityCounts & { readonly notDisabled: number };
    readonly england: DisabilityCounts & { readonly notDisabled: number };
    readonly byWard: Readonly<Record<string, WardDisabilityTs038Record>>;
  };
  readonly rm073: {
    readonly oldhamLtla: readonly Rm073AgeBandRecord[];
    readonly england: readonly Rm073AgeBandRecord[];
  };
  readonly schoolSend2026: {
    readonly oldhamBorough: {
      readonly schoolCount: number;
      readonly inBoroughWardSchools: number;
      readonly crossBorderSchools: readonly CrossBorderSchoolSendRow[];
      readonly specialSchoolCount: number;
      readonly senUnitSchools: number;
      readonly rpUnitSchools: number;
      readonly totalPupils: number;
      readonly ehcp: number;
      readonly senSupport: number;
      readonly needs: PrimaryNeedsRecord;
    };
    readonly england: {
      readonly schoolCount: number;
      readonly totalPupils: number;
      readonly ehcp: number;
      readonly senSupport: number;
    };
    readonly byWard: Readonly<Record<string, WardSchoolSendRecord>>;
  };
  readonly ehcPlans2026: {
    readonly oldham: EhcPlansSummary;
    readonly england: EhcPlansSummary;
  };
}

export const OLDHAM_DISABILITY_SEND_DATA: OldhamDisabilitySendDataset = {
  "sources": {
    "onsTs038Url": "https://www.nomisweb.co.uk/datasets/c2021ts038",
    "onsRm073Url": "https://www.nomisweb.co.uk/datasets/c2021rm073",
    "onsLookupUrl": "https://geoportal.statistics.gov.uk/datasets/ons::lsoa-2021-to-ward-to-lower-tier-local-authority-may-2024-best-fit-lookup-in-ew",
    "dfeSenUrl": "https://explore-education-statistics.service.gov.uk/find-statistics/special-educational-needs-in-england/2025-26",
    "dfeEhcpUrl": "https://explore-education-statistics.service.gov.uk/find-statistics/education-health-and-care-plans/2026"
  },
  "ts038": {
    "oldhamLtla": {
      "total": 242087,
      "disabled": 44249,
      "limitedALot": 20804,
      "limitedALittle": 23445,
      "notDisabled": 197838,
      "ltcNotLimited": 13607,
      "noCondition": 184231
    },
    "england": {
      "total": 56490048,
      "disabled": 9774510,
      "limitedALot": 4140357,
      "limitedALittle": 5634153,
      "notDisabled": 46715538,
      "ltcNotLimited": 3856029,
      "noCondition": 42859509
    },
    "byWard": {
      "E05014646": {
        "wardCode": "E05014646",
        "wardName": "Alexandra",
        "lsoaCount": 7,
        "total": 14259,
        "disabled": 2640,
        "limitedALot": 1360,
        "limitedALittle": 1280,
        "notDisabled": 11619,
        "ltcNotLimited": 527,
        "noCondition": 11092
      },
      "E05014647": {
        "wardCode": "E05014647",
        "wardName": "Chadderton Central",
        "lsoaCount": 6,
        "total": 12271,
        "disabled": 2401,
        "limitedALot": 1217,
        "limitedALittle": 1184,
        "notDisabled": 9870,
        "ltcNotLimited": 568,
        "noCondition": 9302
      },
      "E05014648": {
        "wardCode": "E05014648",
        "wardName": "Chadderton North",
        "lsoaCount": 7,
        "total": 10058,
        "disabled": 1582,
        "limitedALot": 631,
        "limitedALittle": 951,
        "notDisabled": 8476,
        "ltcNotLimited": 721,
        "noCondition": 7755
      },
      "E05014649": {
        "wardCode": "E05014649",
        "wardName": "Chadderton South",
        "lsoaCount": 8,
        "total": 12275,
        "disabled": 2342,
        "limitedALot": 1095,
        "limitedALittle": 1247,
        "notDisabled": 9933,
        "ltcNotLimited": 743,
        "noCondition": 9190
      },
      "E05014650": {
        "wardCode": "E05014650",
        "wardName": "Coldhurst",
        "lsoaCount": 8,
        "total": 16739,
        "disabled": 2778,
        "limitedALot": 1454,
        "limitedALittle": 1324,
        "notDisabled": 13961,
        "ltcNotLimited": 602,
        "noCondition": 13359
      },
      "E05014651": {
        "wardCode": "E05014651",
        "wardName": "Crompton",
        "lsoaCount": 7,
        "total": 10320,
        "disabled": 2060,
        "limitedALot": 901,
        "limitedALittle": 1159,
        "notDisabled": 8260,
        "ltcNotLimited": 787,
        "noCondition": 7473
      },
      "E05014652": {
        "wardCode": "E05014652",
        "wardName": "Failsworth East",
        "lsoaCount": 6,
        "total": 9162,
        "disabled": 1902,
        "limitedALot": 898,
        "limitedALittle": 1004,
        "notDisabled": 7260,
        "ltcNotLimited": 579,
        "noCondition": 6681
      },
      "E05014653": {
        "wardCode": "E05014653",
        "wardName": "Failsworth West",
        "lsoaCount": 8,
        "total": 11891,
        "disabled": 2265,
        "limitedALot": 1090,
        "limitedALittle": 1175,
        "notDisabled": 9626,
        "ltcNotLimited": 751,
        "noCondition": 8875
      },
      "E05014654": {
        "wardCode": "E05014654",
        "wardName": "Hollinwood",
        "lsoaCount": 8,
        "total": 12714,
        "disabled": 2746,
        "limitedALot": 1342,
        "limitedALittle": 1404,
        "notDisabled": 9968,
        "ltcNotLimited": 677,
        "noCondition": 9291
      },
      "E05014655": {
        "wardCode": "E05014655",
        "wardName": "Medlock Vale",
        "lsoaCount": 8,
        "total": 15014,
        "disabled": 2651,
        "limitedALot": 1274,
        "limitedALittle": 1377,
        "notDisabled": 12363,
        "ltcNotLimited": 639,
        "noCondition": 11724
      },
      "E05014656": {
        "wardCode": "E05014656",
        "wardName": "Royton North",
        "lsoaCount": 7,
        "total": 10040,
        "disabled": 1916,
        "limitedALot": 811,
        "limitedALittle": 1105,
        "notDisabled": 8124,
        "ltcNotLimited": 709,
        "noCondition": 7415
      },
      "E05014657": {
        "wardCode": "E05014657",
        "wardName": "Royton South",
        "lsoaCount": 7,
        "total": 10929,
        "disabled": 2091,
        "limitedALot": 938,
        "limitedALittle": 1153,
        "notDisabled": 8838,
        "ltcNotLimited": 761,
        "noCondition": 8077
      },
      "E05014658": {
        "wardCode": "E05014658",
        "wardName": "Saddleworth North",
        "lsoaCount": 7,
        "total": 10258,
        "disabled": 1690,
        "limitedALot": 673,
        "limitedALittle": 1017,
        "notDisabled": 8568,
        "ltcNotLimited": 850,
        "noCondition": 7718
      },
      "E05014659": {
        "wardCode": "E05014659",
        "wardName": "Saddleworth South",
        "lsoaCount": 5,
        "total": 9127,
        "disabled": 1389,
        "limitedALot": 518,
        "limitedALittle": 871,
        "notDisabled": 7738,
        "ltcNotLimited": 811,
        "noCondition": 6927
      },
      "E05014660": {
        "wardCode": "E05014660",
        "wardName": "Saddleworth West & Lees",
        "lsoaCount": 8,
        "total": 12151,
        "disabled": 2288,
        "limitedALot": 948,
        "limitedALittle": 1340,
        "notDisabled": 9863,
        "ltcNotLimited": 919,
        "noCondition": 8944
      },
      "E05014661": {
        "wardCode": "E05014661",
        "wardName": "Shaw",
        "lsoaCount": 7,
        "total": 10046,
        "disabled": 2213,
        "limitedALot": 1011,
        "limitedALittle": 1202,
        "notDisabled": 7833,
        "ltcNotLimited": 681,
        "noCondition": 7152
      },
      "E05014662": {
        "wardCode": "E05014662",
        "wardName": "St James'",
        "lsoaCount": 7,
        "total": 13263,
        "disabled": 2455,
        "limitedALot": 1155,
        "limitedALittle": 1300,
        "notDisabled": 10808,
        "ltcNotLimited": 821,
        "noCondition": 9987
      },
      "E05014663": {
        "wardCode": "E05014663",
        "wardName": "St Mary's",
        "lsoaCount": 6,
        "total": 13672,
        "disabled": 2272,
        "limitedALot": 1203,
        "limitedALittle": 1069,
        "notDisabled": 11400,
        "ltcNotLimited": 427,
        "noCondition": 10973
      },
      "E05014664": {
        "wardCode": "E05014664",
        "wardName": "Waterhead",
        "lsoaCount": 8,
        "total": 13802,
        "disabled": 2458,
        "limitedALot": 1208,
        "limitedALittle": 1250,
        "notDisabled": 11344,
        "ltcNotLimited": 655,
        "noCondition": 10689
      },
      "E05014665": {
        "wardCode": "E05014665",
        "wardName": "Werneth",
        "lsoaCount": 7,
        "total": 14084,
        "disabled": 2095,
        "limitedALot": 1070,
        "limitedALittle": 1025,
        "notDisabled": 11989,
        "ltcNotLimited": 379,
        "noCondition": 11610
      }
    }
  },
  "rm073": {
    "oldhamLtla": [
      {
        "id": "0-9",
        "label": "Ages 0\u20139",
        "all": {
          "total": 33431,
          "disabled": 1748,
          "limitedALot": 765,
          "limitedALittle": 983,
          "ltcNotLimited": 611,
          "noCondition": 31072
        },
        "female": {
          "total": 16456,
          "disabled": 664,
          "limitedALot": 277,
          "limitedALittle": 387,
          "ltcNotLimited": 274,
          "noCondition": 15518
        },
        "male": {
          "total": 16975,
          "disabled": 1084,
          "limitedALot": 488,
          "limitedALittle": 596,
          "ltcNotLimited": 337,
          "noCondition": 15554
        }
      },
      {
        "id": "10-14",
        "label": "Ages 10\u201314",
        "all": {
          "total": 18065,
          "disabled": 1524,
          "limitedALot": 635,
          "limitedALittle": 889,
          "ltcNotLimited": 523,
          "noCondition": 16018
        },
        "female": {
          "total": 8948,
          "disabled": 558,
          "limitedALot": 221,
          "limitedALittle": 337,
          "ltcNotLimited": 241,
          "noCondition": 8149
        },
        "male": {
          "total": 9117,
          "disabled": 966,
          "limitedALot": 414,
          "limitedALittle": 552,
          "ltcNotLimited": 282,
          "noCondition": 7869
        }
      },
      {
        "id": "15-24",
        "label": "Ages 15\u201324",
        "all": {
          "total": 30355,
          "disabled": 3385,
          "limitedALot": 1350,
          "limitedALittle": 2035,
          "ltcNotLimited": 1106,
          "noCondition": 25864
        },
        "female": {
          "total": 14901,
          "disabled": 1726,
          "limitedALot": 613,
          "limitedALittle": 1113,
          "ltcNotLimited": 624,
          "noCondition": 12551
        },
        "male": {
          "total": 15454,
          "disabled": 1659,
          "limitedALot": 737,
          "limitedALittle": 922,
          "ltcNotLimited": 482,
          "noCondition": 13313
        }
      },
      {
        "id": "10-24",
        "label": "Youth 10\u201324",
        "all": {
          "total": 48420,
          "disabled": 4909,
          "limitedALot": 1985,
          "limitedALittle": 2924,
          "ltcNotLimited": 1629,
          "noCondition": 41882
        },
        "female": {
          "total": 23849,
          "disabled": 2284,
          "limitedALot": 834,
          "limitedALittle": 1450,
          "ltcNotLimited": 865,
          "noCondition": 20700
        },
        "male": {
          "total": 24571,
          "disabled": 2625,
          "limitedALot": 1151,
          "limitedALittle": 1474,
          "ltcNotLimited": 764,
          "noCondition": 21182
        }
      },
      {
        "id": "0-24",
        "label": "Children & youth 0\u201324",
        "all": {
          "total": 81851,
          "disabled": 6657,
          "limitedALot": 2750,
          "limitedALittle": 3907,
          "ltcNotLimited": 2240,
          "noCondition": 72954
        },
        "female": {
          "total": 40305,
          "disabled": 2948,
          "limitedALot": 1111,
          "limitedALittle": 1837,
          "ltcNotLimited": 1139,
          "noCondition": 36218
        },
        "male": {
          "total": 41546,
          "disabled": 3709,
          "limitedALot": 1639,
          "limitedALittle": 2070,
          "ltcNotLimited": 1101,
          "noCondition": 36736
        }
      },
      {
        "id": "25-64",
        "label": "Working age 25\u201364",
        "all": {
          "total": 121256,
          "disabled": 22222,
          "limitedALot": 10191,
          "limitedALittle": 12031,
          "ltcNotLimited": 8197,
          "noCondition": 90837
        },
        "female": {
          "total": 62354,
          "disabled": 12344,
          "limitedALot": 5646,
          "limitedALittle": 6698,
          "ltcNotLimited": 4322,
          "noCondition": 45688
        },
        "male": {
          "total": 58902,
          "disabled": 9878,
          "limitedALot": 4545,
          "limitedALittle": 5333,
          "ltcNotLimited": 3875,
          "noCondition": 45149
        }
      },
      {
        "id": "65+",
        "label": "Ages 65+",
        "all": {
          "total": 37542,
          "disabled": 14169,
          "limitedALot": 7009,
          "limitedALittle": 7160,
          "ltcNotLimited": 3141,
          "noCondition": 20232
        },
        "female": {
          "total": 20242,
          "disabled": 8045,
          "limitedALot": 4115,
          "limitedALittle": 3930,
          "ltcNotLimited": 1486,
          "noCondition": 10711
        },
        "male": {
          "total": 17300,
          "disabled": 6124,
          "limitedALot": 2894,
          "limitedALittle": 3230,
          "ltcNotLimited": 1655,
          "noCondition": 9521
        }
      },
      {
        "id": "all",
        "label": "All ages (household)",
        "all": {
          "total": 240649,
          "disabled": 43048,
          "limitedALot": 19950,
          "limitedALittle": 23098,
          "ltcNotLimited": 13578,
          "noCondition": 184023
        },
        "female": {
          "total": 122901,
          "disabled": 23337,
          "limitedALot": 10872,
          "limitedALittle": 12465,
          "ltcNotLimited": 6947,
          "noCondition": 92617
        },
        "male": {
          "total": 117748,
          "disabled": 19711,
          "limitedALot": 9078,
          "limitedALittle": 10633,
          "ltcNotLimited": 6631,
          "noCondition": 91406
        }
      }
    ],
    "england": [
      {
        "id": "0-9",
        "label": "Ages 0\u20139",
        "all": {
          "total": 6420951,
          "disabled": 297586,
          "limitedALot": 129378,
          "limitedALittle": 168208,
          "ltcNotLimited": 124794,
          "noCondition": 5998571
        },
        "female": {
          "total": 3133952,
          "disabled": 102649,
          "limitedALot": 40818,
          "limitedALittle": 61831,
          "ltcNotLimited": 54194,
          "noCondition": 2977109
        },
        "male": {
          "total": 3286999,
          "disabled": 194937,
          "limitedALot": 88560,
          "limitedALittle": 106377,
          "ltcNotLimited": 70600,
          "noCondition": 3021462
        }
      },
      {
        "id": "10-14",
        "label": "Ages 10\u201314",
        "all": {
          "total": 3392242,
          "disabled": 293318,
          "limitedALot": 112050,
          "limitedALittle": 181268,
          "ltcNotLimited": 98587,
          "noCondition": 3000337
        },
        "female": {
          "total": 1654850,
          "disabled": 112860,
          "limitedALot": 38532,
          "limitedALittle": 74328,
          "ltcNotLimited": 43832,
          "noCondition": 1498158
        },
        "male": {
          "total": 1737392,
          "disabled": 180458,
          "limitedALot": 73518,
          "limitedALittle": 106940,
          "ltcNotLimited": 54755,
          "noCondition": 1502179
        }
      },
      {
        "id": "15-24",
        "label": "Ages 15\u201324",
        "all": {
          "total": 6177059,
          "disabled": 747331,
          "limitedALot": 245776,
          "limitedALittle": 501555,
          "ltcNotLimited": 307765,
          "noCondition": 5121963
        },
        "female": {
          "total": 3041018,
          "disabled": 409691,
          "limitedALot": 115458,
          "limitedALittle": 294233,
          "ltcNotLimited": 177395,
          "noCondition": 2453932
        },
        "male": {
          "total": 3136041,
          "disabled": 337640,
          "limitedALot": 130318,
          "limitedALittle": 207322,
          "ltcNotLimited": 130370,
          "noCondition": 2668031
        }
      },
      {
        "id": "10-24",
        "label": "Youth 10\u201324",
        "all": {
          "total": 9569301,
          "disabled": 1040649,
          "limitedALot": 357826,
          "limitedALittle": 682823,
          "ltcNotLimited": 406352,
          "noCondition": 8122300
        },
        "female": {
          "total": 4695868,
          "disabled": 522551,
          "limitedALot": 153990,
          "limitedALittle": 368561,
          "ltcNotLimited": 221227,
          "noCondition": 3952090
        },
        "male": {
          "total": 4873433,
          "disabled": 518098,
          "limitedALot": 203836,
          "limitedALittle": 314262,
          "ltcNotLimited": 185125,
          "noCondition": 4170210
        }
      },
      {
        "id": "0-24",
        "label": "Children & youth 0\u201324",
        "all": {
          "total": 15990252,
          "disabled": 1338235,
          "limitedALot": 487204,
          "limitedALittle": 851031,
          "ltcNotLimited": 531146,
          "noCondition": 14120871
        },
        "female": {
          "total": 7829820,
          "disabled": 625200,
          "limitedALot": 194808,
          "limitedALittle": 430392,
          "ltcNotLimited": 275421,
          "noCondition": 6929199
        },
        "male": {
          "total": 8160432,
          "disabled": 713035,
          "limitedALot": 292396,
          "limitedALittle": 420639,
          "ltcNotLimited": 255725,
          "noCondition": 7191672
        }
      },
      {
        "id": "25-64",
        "label": "Working age 25\u201364",
        "all": {
          "total": 29397900,
          "disabled": 4606339,
          "limitedALot": 1810857,
          "limitedALittle": 2795482,
          "ltcNotLimited": 2362052,
          "noCondition": 22429509
        },
        "female": {
          "total": 15057348,
          "disabled": 2623372,
          "limitedALot": 1019000,
          "limitedALittle": 1604372,
          "ltcNotLimited": 1247261,
          "noCondition": 11186715
        },
        "male": {
          "total": 14340552,
          "disabled": 1982967,
          "limitedALot": 791857,
          "limitedALittle": 1191110,
          "ltcNotLimited": 1114791,
          "noCondition": 11242794
        }
      },
      {
        "id": "65+",
        "label": "Ages 65+",
        "all": {
          "total": 10116148,
          "disabled": 3414833,
          "limitedALot": 1572334,
          "limitedALittle": 1842499,
          "ltcNotLimited": 914056,
          "noCondition": 5787259
        },
        "female": {
          "total": 5446301,
          "disabled": 1914967,
          "limitedALot": 908931,
          "limitedALittle": 1006036,
          "ltcNotLimited": 428510,
          "noCondition": 3102824
        },
        "male": {
          "total": 4669847,
          "disabled": 1499866,
          "limitedALot": 663403,
          "limitedALittle": 836463,
          "ltcNotLimited": 485546,
          "noCondition": 2684435
        }
      },
      {
        "id": "all",
        "label": "All ages (household)",
        "all": {
          "total": 55504300,
          "disabled": 9359407,
          "limitedALot": 3870395,
          "limitedALittle": 5489012,
          "ltcNotLimited": 3807254,
          "noCondition": 42337639
        },
        "female": {
          "total": 28333469,
          "disabled": 5163539,
          "limitedALot": 2122739,
          "limitedALittle": 3040800,
          "ltcNotLimited": 1951192,
          "noCondition": 21218738
        },
        "male": {
          "total": 27170831,
          "disabled": 4195868,
          "limitedALot": 1747656,
          "limitedALittle": 2448212,
          "ltcNotLimited": 1856062,
          "noCondition": 21118901
        }
      }
    ]
  },
  "schoolSend2026": {
    "oldhamBorough": {
      "schoolCount": 124,
      "inBoroughWardSchools": 123,
      "crossBorderSchools": [
        {
          "urn": "131751",
          "schoolName": "Brookland School",
          "phase": "Independent school",
          "postcode": "OL16 3NP",
          "wardName": "Milnrow & Newhey",
          "totalPupils": 29,
          "ehcp": 29,
          "senSupport": 0
        }
      ],
      "specialSchoolCount": 6,
      "senUnitSchools": 3,
      "rpUnitSchools": 3,
      "totalPupils": 47369,
      "ehcp": 3575,
      "senSupport": 5900,
      "needs": {
        "asd": {
          "ehcp": 1255,
          "senSupport": 306
        },
        "slcn": {
          "ehcp": 789,
          "senSupport": 2342
        },
        "semh": {
          "ehcp": 511,
          "senSupport": 1333
        },
        "mld": {
          "ehcp": 187,
          "senSupport": 710
        },
        "spld": {
          "ehcp": 162,
          "senSupport": 364
        },
        "sld": {
          "ehcp": 73,
          "senSupport": 2
        },
        "pd": {
          "ehcp": 137,
          "senSupport": 90
        },
        "pmld": {
          "ehcp": 65,
          "senSupport": 0
        },
        "hi": {
          "ehcp": 47,
          "senSupport": 117
        },
        "vi": {
          "ehcp": 33,
          "senSupport": 65
        },
        "msi": {
          "ehcp": 6,
          "senSupport": 16
        },
        "ds": {
          "ehcp": 14,
          "senSupport": 2
        },
        "oth": {
          "ehcp": 26,
          "senSupport": 147
        },
        "nsa": {
          "ehcp": 0,
          "senSupport": 254
        }
      }
    },
    "england": {
      "schoolCount": 24428,
      "totalPupils": 8920227,
      "ehcp": 538545,
      "senSupport": 1319778
    },
    "byWard": {
      "E05014646": {
        "wardCode": "E05014646",
        "wardName": "Alexandra",
        "schoolCount": 6,
        "specialSchoolCount": 1,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 1800,
        "ehcp": 224,
        "senSupport": 286,
        "needs": {
          "asd": {
            "ehcp": 18,
            "senSupport": 3
          },
          "slcn": {
            "ehcp": 45,
            "senSupport": 167
          },
          "semh": {
            "ehcp": 152,
            "senSupport": 43
          },
          "mld": {
            "ehcp": 1,
            "senSupport": 22
          },
          "spld": {
            "ehcp": 5,
            "senSupport": 1
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 1,
            "senSupport": 1
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 0,
            "senSupport": 5
          },
          "vi": {
            "ehcp": 1,
            "senSupport": 5
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 1,
            "senSupport": 0
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 39
          }
        },
        "schools": [
          {
            "urn": "145922",
            "schoolName": "The Springboard Project",
            "phase": "State-funded special school",
            "totalPupils": 155,
            "ehcp": 155,
            "senSupport": 0,
            "isSpecial": true,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105645",
            "schoolName": "Glodwick Infant and Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 365,
            "ehcp": 14,
            "senSupport": 68,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "141333",
            "schoolName": "Alt Academy",
            "phase": "State-funded primary",
            "totalPupils": 343,
            "ehcp": 19,
            "senSupport": 60,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "149609",
            "schoolName": "Broadfield Primary School",
            "phase": "State-funded primary",
            "totalPupils": 384,
            "ehcp": 12,
            "senSupport": 58,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "150694",
            "schoolName": "Alexandra Park Junior School",
            "phase": "State-funded primary",
            "totalPupils": 342,
            "ehcp": 10,
            "senSupport": 57,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "150039",
            "schoolName": "St Hugh's CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 211,
            "ehcp": 14,
            "senSupport": 43,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014647": {
        "wardCode": "E05014647",
        "wardName": "Chadderton Central",
        "schoolCount": 5,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 3042,
        "ehcp": 125,
        "senSupport": 380,
        "needs": {
          "asd": {
            "ehcp": 46,
            "senSupport": 31
          },
          "slcn": {
            "ehcp": 45,
            "senSupport": 152
          },
          "semh": {
            "ehcp": 19,
            "senSupport": 75
          },
          "mld": {
            "ehcp": 6,
            "senSupport": 64
          },
          "spld": {
            "ehcp": 5,
            "senSupport": 19
          },
          "sld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 1,
            "senSupport": 8
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 0,
            "senSupport": 3
          },
          "vi": {
            "ehcp": 1,
            "senSupport": 7
          },
          "msi": {
            "ehcp": 1,
            "senSupport": 1
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 1
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 2
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 17
          }
        },
        "schools": [
          {
            "urn": "149461",
            "schoolName": "Saint John Henry Newman Roman Catholic College, A Voluntary Academy",
            "phase": "State-funded secondary",
            "totalPupils": 1469,
            "ehcp": 51,
            "senSupport": 190,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "135258",
            "schoolName": "Bare Trees Primary School",
            "phase": "State-funded primary",
            "totalPupils": 636,
            "ehcp": 23,
            "senSupport": 85,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105680",
            "schoolName": "Burnley Brow Community School",
            "phase": "State-funded primary",
            "totalPupils": 473,
            "ehcp": 23,
            "senSupport": 45,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105707",
            "schoolName": "Christ Church CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 273,
            "ehcp": 11,
            "senSupport": 36,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105708",
            "schoolName": "St Luke's CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 191,
            "ehcp": 17,
            "senSupport": 24,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014648": {
        "wardCode": "E05014648",
        "wardName": "Chadderton North",
        "schoolCount": 5,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 1,
        "totalPupils": 2971,
        "ehcp": 96,
        "senSupport": 321,
        "needs": {
          "asd": {
            "ehcp": 19,
            "senSupport": 18
          },
          "slcn": {
            "ehcp": 26,
            "senSupport": 64
          },
          "semh": {
            "ehcp": 19,
            "senSupport": 92
          },
          "mld": {
            "ehcp": 12,
            "senSupport": 36
          },
          "spld": {
            "ehcp": 13,
            "senSupport": 50
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 1,
            "senSupport": 1
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 1,
            "senSupport": 14
          },
          "vi": {
            "ehcp": 2,
            "senSupport": 7
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 1
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 12
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 7
          }
        },
        "schools": [
          {
            "urn": "141248",
            "schoolName": "North Chadderton School",
            "phase": "State-funded secondary",
            "totalPupils": 1524,
            "ehcp": 53,
            "senSupport": 140,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": true
          },
          {
            "urn": "105648",
            "schoolName": "Mills Hill Primary School",
            "phase": "State-funded primary",
            "totalPupils": 604,
            "ehcp": 21,
            "senSupport": 66,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151460",
            "schoolName": "St Matthew's CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 400,
            "ehcp": 13,
            "senSupport": 60,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151822",
            "schoolName": "St Herbert's RC Primary School, a Voluntary Academy",
            "phase": "State-funded primary",
            "totalPupils": 322,
            "ehcp": 6,
            "senSupport": 36,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105587",
            "schoolName": "The Chadderton Preparatory School",
            "phase": "Independent school",
            "totalPupils": 121,
            "ehcp": 3,
            "senSupport": 19,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014649": {
        "wardCode": "E05014649",
        "wardName": "Chadderton South",
        "schoolCount": 9,
        "specialSchoolCount": 2,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 3444,
        "ehcp": 493,
        "senSupport": 393,
        "needs": {
          "asd": {
            "ehcp": 191,
            "senSupport": 24
          },
          "slcn": {
            "ehcp": 106,
            "senSupport": 134
          },
          "semh": {
            "ehcp": 17,
            "senSupport": 78
          },
          "mld": {
            "ehcp": 17,
            "senSupport": 58
          },
          "spld": {
            "ehcp": 22,
            "senSupport": 24
          },
          "sld": {
            "ehcp": 9,
            "senSupport": 1
          },
          "pd": {
            "ehcp": 17,
            "senSupport": 15
          },
          "pmld": {
            "ehcp": 41,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 6,
            "senSupport": 10
          },
          "vi": {
            "ehcp": 6,
            "senSupport": 1
          },
          "msi": {
            "ehcp": 1,
            "senSupport": 2
          },
          "ds": {
            "ehcp": 2,
            "senSupport": 1
          },
          "oth": {
            "ehcp": 6,
            "senSupport": 18
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 27
          }
        },
        "schools": [
          {
            "urn": "143304",
            "schoolName": "Kingfisher Special School",
            "phase": "State-funded special school",
            "totalPupils": 218,
            "ehcp": 217,
            "senSupport": 1,
            "isSpecial": true,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151610",
            "schoolName": "The Radclyffe School",
            "phase": "State-funded secondary",
            "totalPupils": 1430,
            "ehcp": 29,
            "senSupport": 173,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "143762",
            "schoolName": "Halcyon Way School",
            "phase": "State-funded special school",
            "totalPupils": 130,
            "ehcp": 130,
            "senSupport": 0,
            "isSpecial": true,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105686",
            "schoolName": "Stanley Road Primary School",
            "phase": "State-funded primary",
            "totalPupils": 443,
            "ehcp": 19,
            "senSupport": 92,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "133712",
            "schoolName": "Yew Tree Community School",
            "phase": "State-funded primary",
            "totalPupils": 619,
            "ehcp": 25,
            "senSupport": 79,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105658",
            "schoolName": "Whitegate End Primary and Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 208,
            "ehcp": 8,
            "senSupport": 29,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "146646",
            "schoolName": "SMS Changing Lives School",
            "phase": "Independent school",
            "totalPupils": 35,
            "ehcp": 35,
            "senSupport": 0,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105718",
            "schoolName": "Corpus Christi RC Primary School",
            "phase": "State-funded primary",
            "totalPupils": 344,
            "ehcp": 13,
            "senSupport": 19,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151219",
            "schoolName": "Chances Mentoring",
            "phase": "Independent school",
            "totalPupils": 17,
            "ehcp": 17,
            "senSupport": 0,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014650": {
        "wardCode": "E05014650",
        "wardName": "Coldhurst",
        "schoolCount": 11,
        "specialSchoolCount": 0,
        "senUnitSchools": 2,
        "rpUnitSchools": 0,
        "totalPupils": 4850,
        "ehcp": 225,
        "senSupport": 539,
        "needs": {
          "asd": {
            "ehcp": 80,
            "senSupport": 47
          },
          "slcn": {
            "ehcp": 81,
            "senSupport": 237
          },
          "semh": {
            "ehcp": 24,
            "senSupport": 96
          },
          "mld": {
            "ehcp": 11,
            "senSupport": 23
          },
          "spld": {
            "ehcp": 3,
            "senSupport": 29
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 4,
            "senSupport": 3
          },
          "pmld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 2,
            "senSupport": 7
          },
          "vi": {
            "ehcp": 4,
            "senSupport": 6
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 2,
            "senSupport": 8
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 61
          }
        },
        "schools": [
          {
            "urn": "137133",
            "schoolName": "The Blue Coat CofE School",
            "phase": "State-funded secondary",
            "totalPupils": 1702,
            "ehcp": 63,
            "senSupport": 106,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "149137",
            "schoolName": "The Brian Clarke Church of England Academy",
            "phase": "State-funded secondary",
            "totalPupils": 950,
            "ehcp": 39,
            "senSupport": 111,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "135720",
            "schoolName": "Holy Cross Ceva Primary School",
            "phase": "State-funded primary",
            "totalPupils": 412,
            "ehcp": 28,
            "senSupport": 74,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "139651",
            "schoolName": "Richmond Academy",
            "phase": "State-funded primary",
            "totalPupils": 389,
            "ehcp": 37,
            "senSupport": 64,
            "isSpecial": false,
            "hasSenUnit": true,
            "hasRpUnit": false
          },
          {
            "urn": "142412",
            "schoolName": "Northmoor Academy",
            "phase": "State-funded primary",
            "totalPupils": 346,
            "ehcp": 15,
            "senSupport": 73,
            "isSpecial": false,
            "hasSenUnit": true,
            "hasRpUnit": false
          },
          {
            "urn": "105702",
            "schoolName": "St Hilda's CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 377,
            "ehcp": 21,
            "senSupport": 47,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "141401",
            "schoolName": "Westwood Academy",
            "phase": "State-funded primary",
            "totalPupils": 242,
            "ehcp": 9,
            "senSupport": 42,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151393",
            "schoolName": "EdStart Schools Oldham and Rochdale",
            "phase": "Independent school",
            "totalPupils": 16,
            "ehcp": 4,
            "senSupport": 12,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151426",
            "schoolName": "Path 4",
            "phase": "Independent school",
            "totalPupils": 13,
            "ehcp": 8,
            "senSupport": 5,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "137822",
            "schoolName": "Westwood High",
            "phase": "Independent school",
            "totalPupils": 349,
            "ehcp": 1,
            "senSupport": 3,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "150669",
            "schoolName": "Ellen House Secondary",
            "phase": "Independent school",
            "totalPupils": 54,
            "ehcp": 0,
            "senSupport": 2,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014651": {
        "wardCode": "E05014651",
        "wardName": "Crompton",
        "schoolCount": 7,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 3853,
        "ehcp": 120,
        "senSupport": 379,
        "needs": {
          "asd": {
            "ehcp": 34,
            "senSupport": 20
          },
          "slcn": {
            "ehcp": 34,
            "senSupport": 141
          },
          "semh": {
            "ehcp": 21,
            "senSupport": 81
          },
          "mld": {
            "ehcp": 7,
            "senSupport": 26
          },
          "spld": {
            "ehcp": 8,
            "senSupport": 22
          },
          "sld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 8,
            "senSupport": 7
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 1,
            "senSupport": 6
          },
          "vi": {
            "ehcp": 1,
            "senSupport": 5
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 2
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 5,
            "senSupport": 41
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 28
          }
        },
        "schools": [
          {
            "urn": "146316",
            "schoolName": "E-ACT Royton and Crompton Academy",
            "phase": "State-funded secondary",
            "totalPupils": 975,
            "ehcp": 24,
            "senSupport": 158,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "137294",
            "schoolName": "The Crompton House Church of England Academy",
            "phase": "State-funded secondary",
            "totalPupils": 1865,
            "ehcp": 66,
            "senSupport": 64,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105659",
            "schoolName": "Rushcroft Primary School",
            "phase": "State-funded primary",
            "totalPupils": 164,
            "ehcp": 7,
            "senSupport": 41,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "133286",
            "schoolName": "Crompton Primary School",
            "phase": "State-funded primary",
            "totalPupils": 235,
            "ehcp": 8,
            "senSupport": 29,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105711",
            "schoolName": "St Mary's CofE Primary School High Crompton",
            "phase": "State-funded primary",
            "totalPupils": 212,
            "ehcp": 7,
            "senSupport": 29,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105719",
            "schoolName": "St Joseph's RC Junior Infant and Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 226,
            "ehcp": 4,
            "senSupport": 29,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "150121",
            "schoolName": "Blackshaw Lane Primary & Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 176,
            "ehcp": 4,
            "senSupport": 29,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014652": {
        "wardCode": "E05014652",
        "wardName": "Failsworth East",
        "schoolCount": 5,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 2282,
        "ehcp": 116,
        "senSupport": 342,
        "needs": {
          "asd": {
            "ehcp": 11,
            "senSupport": 20
          },
          "slcn": {
            "ehcp": 12,
            "senSupport": 88
          },
          "semh": {
            "ehcp": 16,
            "senSupport": 124
          },
          "mld": {
            "ehcp": 5,
            "senSupport": 25
          },
          "spld": {
            "ehcp": 8,
            "senSupport": 55
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 0,
            "senSupport": 7
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 3,
            "senSupport": 4
          },
          "vi": {
            "ehcp": 0,
            "senSupport": 5
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 1
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 9
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 1
          }
        },
        "schools": [
          {
            "urn": "144627",
            "schoolName": "Co-op Academy Failsworth",
            "phase": "State-funded secondary",
            "totalPupils": 1434,
            "ehcp": 30,
            "senSupport": 223,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "149857",
            "schoolName": "Teenage Kicks",
            "phase": "Independent school",
            "totalPupils": 64,
            "ehcp": 61,
            "senSupport": 3,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "134784",
            "schoolName": "Higher Failsworth Primary School",
            "phase": "State-funded primary",
            "totalPupils": 396,
            "ehcp": 13,
            "senSupport": 51,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "146670",
            "schoolName": "St John's Church of England Primary School",
            "phase": "State-funded primary",
            "totalPupils": 255,
            "ehcp": 9,
            "senSupport": 54,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105688",
            "schoolName": "Woodhouses Voluntary Primary School",
            "phase": "State-funded primary",
            "totalPupils": 133,
            "ehcp": 3,
            "senSupport": 11,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014653": {
        "wardCode": "E05014653",
        "wardName": "Failsworth West",
        "schoolCount": 6,
        "specialSchoolCount": 1,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 1507,
        "ehcp": 221,
        "senSupport": 186,
        "needs": {
          "asd": {
            "ehcp": 23,
            "senSupport": 9
          },
          "slcn": {
            "ehcp": 22,
            "senSupport": 94
          },
          "semh": {
            "ehcp": 98,
            "senSupport": 34
          },
          "mld": {
            "ehcp": 10,
            "senSupport": 22
          },
          "spld": {
            "ehcp": 1,
            "senSupport": 12
          },
          "sld": {
            "ehcp": 2,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 1,
            "senSupport": 4
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 0,
            "senSupport": 4
          },
          "vi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 2,
            "senSupport": 4
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 3
          }
        },
        "schools": [
          {
            "urn": "143472",
            "schoolName": "Spring Brook Academy",
            "phase": "State-funded special school",
            "totalPupils": 113,
            "ehcp": 113,
            "senSupport": 0,
            "isSpecial": true,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105656",
            "schoolName": "South Failsworth Community Primary School",
            "phase": "State-funded primary",
            "totalPupils": 441,
            "ehcp": 19,
            "senSupport": 62,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "146773",
            "schoolName": "Greater Manchester Independent School",
            "phase": "Independent school",
            "totalPupils": 62,
            "ehcp": 62,
            "senSupport": 0,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105649",
            "schoolName": "Mather Street Primary School",
            "phase": "State-funded primary",
            "totalPupils": 204,
            "ehcp": 8,
            "senSupport": 47,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151360",
            "schoolName": "St Mary's RC Primary School, a Voluntary Academy",
            "phase": "State-funded primary",
            "totalPupils": 450,
            "ehcp": 13,
            "senSupport": 41,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105663",
            "schoolName": "Propps Hall Junior Infant and Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 237,
            "ehcp": 6,
            "senSupport": 36,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014654": {
        "wardCode": "E05014654",
        "wardName": "Hollinwood",
        "schoolCount": 8,
        "specialSchoolCount": 2,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 4211,
        "ehcp": 1134,
        "senSupport": 411,
        "needs": {
          "asd": {
            "ehcp": 610,
            "senSupport": 29
          },
          "slcn": {
            "ehcp": 157,
            "senSupport": 177
          },
          "semh": {
            "ehcp": 44,
            "senSupport": 78
          },
          "mld": {
            "ehcp": 62,
            "senSupport": 63
          },
          "spld": {
            "ehcp": 84,
            "senSupport": 14
          },
          "sld": {
            "ehcp": 45,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 89,
            "senSupport": 13
          },
          "pmld": {
            "ehcp": 18,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 9,
            "senSupport": 18
          },
          "vi": {
            "ehcp": 5,
            "senSupport": 4
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 1
          },
          "ds": {
            "ehcp": 7,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 4,
            "senSupport": 10
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 4
          }
        },
        "schools": [
          {
            "urn": "138697",
            "schoolName": "New Bridge School",
            "phase": "State-funded special school",
            "totalPupils": 728,
            "ehcp": 728,
            "senSupport": 0,
            "isSpecial": true,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "140388",
            "schoolName": "Hollinwood Academy",
            "phase": "State-funded special school",
            "totalPupils": 294,
            "ehcp": 291,
            "senSupport": 3,
            "isSpecial": true,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "136027",
            "schoolName": "Oasis Academy Oldham",
            "phase": "State-funded secondary",
            "totalPupils": 1415,
            "ehcp": 49,
            "senSupport": 172,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "137479",
            "schoolName": "Oasis Academy Limeside",
            "phase": "State-funded primary",
            "totalPupils": 452,
            "ehcp": 26,
            "senSupport": 75,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105705",
            "schoolName": "St Margaret's CofE Junior Infant and Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 333,
            "ehcp": 13,
            "senSupport": 56,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "149454",
            "schoolName": "Holy Family RC Primary School",
            "phase": "State-funded primary",
            "totalPupils": 206,
            "ehcp": 5,
            "senSupport": 52,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105638",
            "schoolName": "Limehurst Community Primary School",
            "phase": "State-funded primary",
            "totalPupils": 323,
            "ehcp": 5,
            "senSupport": 42,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "142471",
            "schoolName": "Lyndhurst Primary and Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 460,
            "ehcp": 17,
            "senSupport": 11,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014655": {
        "wardCode": "E05014655",
        "wardName": "Medlock Vale",
        "schoolCount": 6,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 1,
        "totalPupils": 2926,
        "ehcp": 136,
        "senSupport": 422,
        "needs": {
          "asd": {
            "ehcp": 26,
            "senSupport": 10
          },
          "slcn": {
            "ehcp": 56,
            "senSupport": 165
          },
          "semh": {
            "ehcp": 5,
            "senSupport": 78
          },
          "mld": {
            "ehcp": 9,
            "senSupport": 65
          },
          "spld": {
            "ehcp": 1,
            "senSupport": 9
          },
          "sld": {
            "ehcp": 2,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 2,
            "senSupport": 4
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 18,
            "senSupport": 3
          },
          "vi": {
            "ehcp": 5,
            "senSupport": 0
          },
          "msi": {
            "ehcp": 1,
            "senSupport": 1
          },
          "ds": {
            "ehcp": 1,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 1
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 2
          }
        },
        "schools": [
          {
            "urn": "137039",
            "schoolName": "The Hathershaw College",
            "phase": "State-funded secondary",
            "totalPupils": 1034,
            "ehcp": 56,
            "senSupport": 156,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105745",
            "schoolName": "Hulme Grammar School",
            "phase": "Independent school",
            "totalPupils": 579,
            "ehcp": 10,
            "senSupport": 84,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "147453",
            "schoolName": "Medlock Valley Primary School",
            "phase": "State-funded primary",
            "totalPupils": 337,
            "ehcp": 19,
            "senSupport": 65,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": true
          },
          {
            "urn": "139704",
            "schoolName": "Coppice Primary Academy",
            "phase": "State-funded primary",
            "totalPupils": 525,
            "ehcp": 29,
            "senSupport": 46,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105703",
            "schoolName": "St Martin's CofE Junior Infant and Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 225,
            "ehcp": 9,
            "senSupport": 42,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151821",
            "schoolName": "Holy Rosary RC Primary School, a Voluntary Academy",
            "phase": "State-funded primary",
            "totalPupils": 226,
            "ehcp": 13,
            "senSupport": 29,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014656": {
        "wardCode": "E05014656",
        "wardName": "Royton North",
        "schoolCount": 5,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 1,
        "totalPupils": 1286,
        "ehcp": 47,
        "senSupport": 178,
        "needs": {
          "asd": {
            "ehcp": 13,
            "senSupport": 9
          },
          "slcn": {
            "ehcp": 17,
            "senSupport": 66
          },
          "semh": {
            "ehcp": 14,
            "senSupport": 57
          },
          "mld": {
            "ehcp": 2,
            "senSupport": 30
          },
          "spld": {
            "ehcp": 0,
            "senSupport": 4
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 0,
            "senSupport": 7
          },
          "vi": {
            "ehcp": 0,
            "senSupport": 2
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 1,
            "senSupport": 2
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 1
          }
        },
        "schools": [
          {
            "urn": "151472",
            "schoolName": "St. Paul's CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 231,
            "ehcp": 21,
            "senSupport": 54,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": true
          },
          {
            "urn": "105721",
            "schoolName": "Ss Aidan and Oswald's Roman Catholic Primary School",
            "phase": "State-funded primary",
            "totalPupils": 403,
            "ehcp": 10,
            "senSupport": 46,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151315",
            "schoolName": "Thornham St. James CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 197,
            "ehcp": 6,
            "senSupport": 30,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "146813",
            "schoolName": "Fir Bank Primary School",
            "phase": "State-funded primary",
            "totalPupils": 238,
            "ehcp": 6,
            "senSupport": 28,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "146811",
            "schoolName": "Thorp Primary School",
            "phase": "State-funded primary",
            "totalPupils": 217,
            "ehcp": 4,
            "senSupport": 20,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014657": {
        "wardCode": "E05014657",
        "wardName": "Royton South",
        "schoolCount": 3,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 1872,
        "ehcp": 38,
        "senSupport": 198,
        "needs": {
          "asd": {
            "ehcp": 17,
            "senSupport": 7
          },
          "slcn": {
            "ehcp": 8,
            "senSupport": 94
          },
          "semh": {
            "ehcp": 2,
            "senSupport": 36
          },
          "mld": {
            "ehcp": 4,
            "senSupport": 34
          },
          "spld": {
            "ehcp": 1,
            "senSupport": 15
          },
          "sld": {
            "ehcp": 2,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 3,
            "senSupport": 2
          },
          "pmld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 0,
            "senSupport": 6
          },
          "vi": {
            "ehcp": 0,
            "senSupport": 3
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 1
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 0
          }
        },
        "schools": [
          {
            "urn": "136115",
            "schoolName": "E-ACT the Oldham Academy North",
            "phase": "State-funded secondary",
            "totalPupils": 1258,
            "ehcp": 21,
            "senSupport": 116,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105715",
            "schoolName": "St Anne's CofE (Aided) Primary School",
            "phase": "State-funded primary",
            "totalPupils": 290,
            "ehcp": 12,
            "senSupport": 48,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "135341",
            "schoolName": "Royton Hall Primary School",
            "phase": "State-funded primary",
            "totalPupils": 324,
            "ehcp": 5,
            "senSupport": 34,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014658": {
        "wardCode": "E05014658",
        "wardName": "Saddleworth North",
        "schoolCount": 6,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 2858,
        "ehcp": 79,
        "senSupport": 409,
        "needs": {
          "asd": {
            "ehcp": 12,
            "senSupport": 27
          },
          "slcn": {
            "ehcp": 20,
            "senSupport": 95
          },
          "semh": {
            "ehcp": 29,
            "senSupport": 121
          },
          "mld": {
            "ehcp": 9,
            "senSupport": 57
          },
          "spld": {
            "ehcp": 2,
            "senSupport": 53
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 2,
            "senSupport": 7
          },
          "pmld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 1,
            "senSupport": 9
          },
          "vi": {
            "ehcp": 1,
            "senSupport": 3
          },
          "msi": {
            "ehcp": 2,
            "senSupport": 3
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 11
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 23
          }
        },
        "schools": [
          {
            "urn": "151361",
            "schoolName": "Saddleworth School",
            "phase": "State-funded secondary",
            "totalPupils": 1444,
            "ehcp": 39,
            "senSupport": 182,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "144508",
            "schoolName": "Waterhead Academy",
            "phase": "State-funded secondary",
            "totalPupils": 761,
            "ehcp": 20,
            "senSupport": 162,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105669",
            "schoolName": "Delph Primary School",
            "phase": "State-funded primary",
            "totalPupils": 205,
            "ehcp": 9,
            "senSupport": 22,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105665",
            "schoolName": "Diggle School",
            "phase": "State-funded primary",
            "totalPupils": 169,
            "ehcp": 1,
            "senSupport": 23,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "152193",
            "schoolName": "Holy Trinity CofE Dobcross Primary School",
            "phase": "State-funded primary",
            "totalPupils": 232,
            "ehcp": 7,
            "senSupport": 13,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105693",
            "schoolName": "Christ Church CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 47,
            "ehcp": 3,
            "senSupport": 7,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014659": {
        "wardCode": "E05014659",
        "wardName": "Saddleworth South",
        "schoolCount": 6,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 1095,
        "ehcp": 47,
        "senSupport": 94,
        "needs": {
          "asd": {
            "ehcp": 7,
            "senSupport": 9
          },
          "slcn": {
            "ehcp": 7,
            "senSupport": 25
          },
          "semh": {
            "ehcp": 9,
            "senSupport": 14
          },
          "mld": {
            "ehcp": 1,
            "senSupport": 15
          },
          "spld": {
            "ehcp": 3,
            "senSupport": 16
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 0,
            "senSupport": 1
          },
          "vi": {
            "ehcp": 2,
            "senSupport": 3
          },
          "msi": {
            "ehcp": 1,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 1,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 1,
            "senSupport": 3
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 8
          }
        },
        "schools": [
          {
            "urn": "105667",
            "schoolName": "Greenfield Primary School",
            "phase": "State-funded primary",
            "totalPupils": 347,
            "ehcp": 9,
            "senSupport": 26,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "144000",
            "schoolName": "St Anne's CofE Lydgate Primary School",
            "phase": "State-funded primary",
            "totalPupils": 209,
            "ehcp": 5,
            "senSupport": 24,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105723",
            "schoolName": "Greenfield St Mary's CofE School",
            "phase": "State-funded primary",
            "totalPupils": 158,
            "ehcp": 6,
            "senSupport": 18,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "140589",
            "schoolName": "St Chad's Church of England Primary School",
            "phase": "State-funded primary",
            "totalPupils": 269,
            "ehcp": 9,
            "senSupport": 11,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105666",
            "schoolName": "Friezland Primary School",
            "phase": "State-funded primary",
            "totalPupils": 97,
            "ehcp": 3,
            "senSupport": 15,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105748",
            "schoolName": "Bright Futures School",
            "phase": "Independent school",
            "totalPupils": 15,
            "ehcp": 15,
            "senSupport": 0,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014660": {
        "wardCode": "E05014660",
        "wardName": "Saddleworth West & Lees",
        "schoolCount": 6,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 1198,
        "ehcp": 42,
        "senSupport": 151,
        "needs": {
          "asd": {
            "ehcp": 12,
            "senSupport": 6
          },
          "slcn": {
            "ehcp": 22,
            "senSupport": 74
          },
          "semh": {
            "ehcp": 4,
            "senSupport": 40
          },
          "mld": {
            "ehcp": 0,
            "senSupport": 19
          },
          "spld": {
            "ehcp": 0,
            "senSupport": 10
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 2,
            "senSupport": 1
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 1,
            "senSupport": 1
          },
          "vi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 1,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 0
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 0
          }
        },
        "schools": [
          {
            "urn": "149868",
            "schoolName": "St Edwards Roman Catholic Primary, a Voluntary Academy",
            "phase": "State-funded primary",
            "totalPupils": 244,
            "ehcp": 8,
            "senSupport": 58,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105714",
            "schoolName": "St Thomas' Leesfield CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 200,
            "ehcp": 9,
            "senSupport": 23,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105700",
            "schoolName": "St Agnes CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 107,
            "ehcp": 8,
            "senSupport": 17,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105668",
            "schoolName": "Springhead Infant and Nursery School",
            "phase": "State-funded primary",
            "totalPupils": 150,
            "ehcp": 2,
            "senSupport": 23,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "150562",
            "schoolName": "Hey-with-Zion Primary School",
            "phase": "State-funded primary",
            "totalPupils": 281,
            "ehcp": 8,
            "senSupport": 15,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105670",
            "schoolName": "Knowsley Junior School",
            "phase": "State-funded primary",
            "totalPupils": 216,
            "ehcp": 7,
            "senSupport": 15,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014661": {
        "wardCode": "E05014661",
        "wardName": "Shaw",
        "schoolCount": 5,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 753,
        "ehcp": 30,
        "senSupport": 100,
        "needs": {
          "asd": {
            "ehcp": 8,
            "senSupport": 4
          },
          "slcn": {
            "ehcp": 8,
            "senSupport": 41
          },
          "semh": {
            "ehcp": 4,
            "senSupport": 21
          },
          "mld": {
            "ehcp": 6,
            "senSupport": 7
          },
          "spld": {
            "ehcp": 0,
            "senSupport": 4
          },
          "sld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 0,
            "senSupport": 4
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "vi": {
            "ehcp": 0,
            "senSupport": 1
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 1
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 1,
            "senSupport": 4
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 1
          }
        },
        "schools": [
          {
            "urn": "105671",
            "schoolName": "Buckstones Primary School",
            "phase": "State-funded primary",
            "totalPupils": 207,
            "ehcp": 3,
            "senSupport": 31,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "142271",
            "schoolName": "East Crompton St George's CofE School",
            "phase": "State-funded primary",
            "totalPupils": 122,
            "ehcp": 11,
            "senSupport": 19,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "147368",
            "schoolName": "Beal Vale Primary School",
            "phase": "State-funded primary",
            "totalPupils": 202,
            "ehcp": 4,
            "senSupport": 24,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105710",
            "schoolName": "East Crompton St James CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 185,
            "ehcp": 9,
            "senSupport": 14,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105747",
            "schoolName": "Farrowdale House School",
            "phase": "Independent school",
            "totalPupils": 37,
            "ehcp": 3,
            "senSupport": 12,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014662": {
        "wardCode": "E05014662",
        "wardName": "St James'",
        "schoolCount": 7,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 1851,
        "ehcp": 70,
        "senSupport": 342,
        "needs": {
          "asd": {
            "ehcp": 21,
            "senSupport": 14
          },
          "slcn": {
            "ehcp": 30,
            "senSupport": 142
          },
          "semh": {
            "ehcp": 12,
            "senSupport": 135
          },
          "mld": {
            "ehcp": 2,
            "senSupport": 27
          },
          "spld": {
            "ehcp": 0,
            "senSupport": 6
          },
          "sld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 2,
            "senSupport": 6
          },
          "pmld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 0,
            "senSupport": 2
          },
          "vi": {
            "ehcp": 0,
            "senSupport": 2
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 2
          },
          "ds": {
            "ehcp": 1,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 3
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 3
          }
        },
        "schools": [
          {
            "urn": "142550",
            "schoolName": "Mayfield Primary School",
            "phase": "State-funded primary",
            "totalPupils": 413,
            "ehcp": 11,
            "senSupport": 86,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "134759",
            "schoolName": "Kingsland School",
            "phase": "Pupil referral unit",
            "totalPupils": 68,
            "ehcp": 5,
            "senSupport": 63,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "144025",
            "schoolName": "Woodlands Primary Academy",
            "phase": "State-funded primary",
            "totalPupils": 292,
            "ehcp": 11,
            "senSupport": 56,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "136223",
            "schoolName": "Hodge Clough Primary School",
            "phase": "State-funded primary",
            "totalPupils": 443,
            "ehcp": 15,
            "senSupport": 45,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "144507",
            "schoolName": "Willowpark Primary Academy",
            "phase": "State-funded primary",
            "totalPupils": 226,
            "ehcp": 7,
            "senSupport": 49,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105695",
            "schoolName": "St Thomas Moorside CofE (VA) Primary School",
            "phase": "State-funded primary",
            "totalPupils": 223,
            "ehcp": 17,
            "senSupport": 16,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "136825",
            "schoolName": "St. Theresa's RC Primary School",
            "phase": "State-funded primary",
            "totalPupils": 186,
            "ehcp": 4,
            "senSupport": 27,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014663": {
        "wardCode": "E05014663",
        "wardName": "St Mary's",
        "schoolCount": 8,
        "specialSchoolCount": 0,
        "senUnitSchools": 1,
        "rpUnitSchools": 0,
        "totalPupils": 2694,
        "ehcp": 146,
        "senSupport": 329,
        "needs": {
          "asd": {
            "ehcp": 44,
            "senSupport": 8
          },
          "slcn": {
            "ehcp": 39,
            "senSupport": 152
          },
          "semh": {
            "ehcp": 11,
            "senSupport": 53
          },
          "mld": {
            "ehcp": 13,
            "senSupport": 54
          },
          "spld": {
            "ehcp": 4,
            "senSupport": 8
          },
          "sld": {
            "ehcp": 4,
            "senSupport": 1
          },
          "pd": {
            "ehcp": 3,
            "senSupport": 3
          },
          "pmld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 1,
            "senSupport": 6
          },
          "vi": {
            "ehcp": 2,
            "senSupport": 7
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 1
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 2,
            "senSupport": 5
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 19
          }
        },
        "schools": [
          {
            "urn": "145723",
            "schoolName": "Oasis Academy Leesbrook",
            "phase": "State-funded secondary",
            "totalPupils": 1349,
            "ehcp": 43,
            "senSupport": 159,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "140579",
            "schoolName": "Greenhill Academy",
            "phase": "State-funded primary",
            "totalPupils": 524,
            "ehcp": 49,
            "senSupport": 58,
            "isSpecial": false,
            "hasSenUnit": true,
            "hasRpUnit": false
          },
          {
            "urn": "105679",
            "schoolName": "Horton Mill Community Primary School",
            "phase": "State-funded primary",
            "totalPupils": 238,
            "ehcp": 10,
            "senSupport": 40,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105627",
            "schoolName": "Beever Primary School",
            "phase": "State-funded primary",
            "totalPupils": 221,
            "ehcp": 9,
            "senSupport": 39,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "140100",
            "schoolName": "Roundthorn Primary Academy",
            "phase": "State-funded primary",
            "totalPupils": 245,
            "ehcp": 13,
            "senSupport": 21,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "149808",
            "schoolName": "SEE (Oldham)",
            "phase": "Independent school",
            "totalPupils": 22,
            "ehcp": 22,
            "senSupport": 0,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "149339",
            "schoolName": "Sapience Girls Academy",
            "phase": "Independent school",
            "totalPupils": 51,
            "ehcp": 0,
            "senSupport": 12,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "147912",
            "schoolName": "Westwood Boys School",
            "phase": "Independent school",
            "totalPupils": 44,
            "ehcp": 0,
            "senSupport": 0,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014664": {
        "wardCode": "E05014664",
        "wardName": "Waterhead",
        "schoolCount": 4,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 1247,
        "ehcp": 58,
        "senSupport": 250,
        "needs": {
          "asd": {
            "ehcp": 20,
            "senSupport": 5
          },
          "slcn": {
            "ehcp": 19,
            "senSupport": 116
          },
          "semh": {
            "ehcp": 7,
            "senSupport": 57
          },
          "mld": {
            "ehcp": 5,
            "senSupport": 56
          },
          "spld": {
            "ehcp": 0,
            "senSupport": 2
          },
          "sld": {
            "ehcp": 2,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 1,
            "senSupport": 2
          },
          "pmld": {
            "ehcp": 0,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 1,
            "senSupport": 6
          },
          "vi": {
            "ehcp": 2,
            "senSupport": 1
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 1,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 0,
            "senSupport": 3
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 2
          }
        },
        "schools": [
          {
            "urn": "146767",
            "schoolName": "Oasis Academy Clarksfield",
            "phase": "State-funded primary",
            "totalPupils": 461,
            "ehcp": 26,
            "senSupport": 80,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "148848",
            "schoolName": "Littlemoor Primary School",
            "phase": "State-funded primary",
            "totalPupils": 313,
            "ehcp": 16,
            "senSupport": 79,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "145537",
            "schoolName": "Greenacres Primary Academy",
            "phase": "State-funded primary",
            "totalPupils": 254,
            "ehcp": 11,
            "senSupport": 46,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "105725",
            "schoolName": "St Anne's RC Primary School",
            "phase": "State-funded primary",
            "totalPupils": 219,
            "ehcp": 5,
            "senSupport": 45,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      },
      "E05014665": {
        "wardCode": "E05014665",
        "wardName": "Werneth",
        "schoolCount": 5,
        "specialSchoolCount": 0,
        "senUnitSchools": 0,
        "rpUnitSchools": 0,
        "totalPupils": 1600,
        "ehcp": 99,
        "senSupport": 190,
        "needs": {
          "asd": {
            "ehcp": 43,
            "senSupport": 6
          },
          "slcn": {
            "ehcp": 35,
            "senSupport": 118
          },
          "semh": {
            "ehcp": 4,
            "senSupport": 20
          },
          "mld": {
            "ehcp": 5,
            "senSupport": 7
          },
          "spld": {
            "ehcp": 2,
            "senSupport": 11
          },
          "sld": {
            "ehcp": 4,
            "senSupport": 0
          },
          "pd": {
            "ehcp": 0,
            "senSupport": 2
          },
          "pmld": {
            "ehcp": 1,
            "senSupport": 0
          },
          "hi": {
            "ehcp": 3,
            "senSupport": 5
          },
          "vi": {
            "ehcp": 1,
            "senSupport": 3
          },
          "msi": {
            "ehcp": 0,
            "senSupport": 0
          },
          "ds": {
            "ehcp": 0,
            "senSupport": 0
          },
          "oth": {
            "ehcp": 1,
            "senSupport": 10
          },
          "nsa": {
            "ehcp": 0,
            "senSupport": 8
          }
        },
        "schools": [
          {
            "urn": "150014",
            "schoolName": "St Thomas CofE Primary School",
            "phase": "State-funded primary",
            "totalPupils": 491,
            "ehcp": 29,
            "senSupport": 69,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "140597",
            "schoolName": "Werneth Primary School",
            "phase": "State-funded primary",
            "totalPupils": 429,
            "ehcp": 40,
            "senSupport": 46,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "142425",
            "schoolName": "Freehold Community Academy",
            "phase": "State-funded primary",
            "totalPupils": 447,
            "ehcp": 21,
            "senSupport": 52,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "151455",
            "schoolName": "St Patrick's RC Primary School, a Voluntary Academy",
            "phase": "State-funded primary",
            "totalPupils": 166,
            "ehcp": 9,
            "senSupport": 23,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          },
          {
            "urn": "138568",
            "schoolName": "Darul Hadis Latifiah Northwest",
            "phase": "Independent school",
            "totalPupils": 67,
            "ehcp": 0,
            "senSupport": 0,
            "isSpecial": false,
            "hasSenUnit": false,
            "hasRpUnit": false
          }
        ]
      }
    }
  },
  "ehcPlans2026": {
    "oldham": {
      "totalPlans": 3959,
      "placements": {
        "mainstream": 1693,
        "mainstreamPct": 42.8,
        "special": 1358,
        "specialPct": 34.3,
        "fe": 553,
        "fePct": 14.0,
        "apPru": 18,
        "apPruPct": 0.5,
        "edElsewhere": 277,
        "neet": 152
      },
      "byAgeBands": [
        {
          "id": "under-5",
          "label": "Under 5",
          "count": 248
        },
        {
          "id": "5-10",
          "label": "Ages 5\u201310",
          "count": 1385
        },
        {
          "id": "11-15",
          "label": "Ages 11\u201315",
          "count": 1267
        },
        {
          "id": "16-19",
          "label": "Ages 16\u201319",
          "count": 811
        },
        {
          "id": "20-25",
          "label": "Ages 20\u201325",
          "count": 248
        }
      ],
      "youngFuturesAgeTotals": {
        "ages10to15": 1501,
        "ages16to18": 693,
        "ages19to25": 366,
        "ages10to25": 2560
      },
      "bySex": {
        "Female": 1220,
        "Male": 2739
      },
      "newPlans2025": 308,
      "timeliness2025": {
        "issuedDenominator": 347,
        "within20Weeks": 311,
        "within20WeeksPct": 89.6,
        "within20WeeksExclExceptionsPct": 76.9,
        "avgWeeks": 16.3
      }
    },
    "england": {
      "totalPlans": 718838,
      "placements": {
        "mainstream": 326804,
        "mainstreamPct": 45.5,
        "special": 211442,
        "specialPct": 29.4,
        "fe": 100815,
        "fePct": 14.0,
        "apPru": 5530,
        "apPruPct": 0.8,
        "edElsewhere": 62386,
        "neet": 22025
      },
      "byAgeBands": [
        {
          "id": "under-5",
          "label": "Under 5",
          "count": 27850
        },
        {
          "id": "5-10",
          "label": "Ages 5\u201310",
          "count": 246505
        },
        {
          "id": "11-15",
          "label": "Ages 11\u201315",
          "count": 261425
        },
        {
          "id": "16-19",
          "label": "Ages 16\u201319",
          "count": 143707
        },
        {
          "id": "20-25",
          "label": "Ages 20\u201325",
          "count": 39351
        }
      ],
      "youngFuturesAgeTotals": {
        "ages10to15": 309399,
        "ages16to18": 121956,
        "ages19to25": 61102,
        "ages10to25": 492457
      },
      "bySex": {
        "Female": 216873,
        "Male": 501965
      },
      "newPlans2025": 110708,
      "timeliness2025": {
        "within20WeeksPct": 45.5,
        "within20WeeksExclExceptionsPct": 46.1,
        "avgWeeks": 25.6
      }
    }
  }
};

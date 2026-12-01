// Verified dataset from official ONS Subnational Population Projections (2022-based, principal)
// Source: Nomis API dataset NM_2006_1 for Oldham (E08000004), North West (E12000002) & England (E92000001).
// Single-year-of-age ratios (index 0 = all ages, indices 1..18 = ages 8..25) mirror WardRecord.male/female
// so each May 2024 ward's official ONS Mid-2024 age profile scales transparently by Oldham's ONS age-cohort trajectory.

export interface PopProjectionYearPoint {
  year: number;
  allAges: number;
  age0to15: number;
  age8to25: number;
  age10to18: number;
  age10to25: number;
  age16to17: number;
  age16to24: number;
  age18to25: number;
}

export interface OldhamPopProjections2022Dataset {
  edition: string;
  publishedBy: string;
  sourceUrl: string;
  nomisDatasetId: string;
  baseYear: number;
  years: number[];
  oldham: PopProjectionYearPoint[];
  northWest: PopProjectionYearPoint[];
  england: PopProjectionYearPoint[];
  /** Index 0 = All ages ratio (year / 2024); indices 1..18 = single-year ages 8..25 ratio (year / 2024). */
  oldhamAgeRatiosVs2024: Record<string, number[]>;
}

export const OLDHAM_POP_PROJECTIONS_2022_DATA: OldhamPopProjections2022Dataset = {
  "edition": "2022-based (principal projection)",
  "publishedBy": "Office for National Statistics (ONS via Nomis NM_2006_1)",
  "sourceUrl": "https://www.ons.gov.uk/peoplepopulationandcommunity/populationandmigration/populationprojections/bulletins/subnationalpopulationprojectionsforengland/2022based",
  "nomisDatasetId": "NM_2006_1",
  "baseYear": 2024,
  "years": [
    2022,
    2024,
    2025,
    2026,
    2028,
    2030,
    2032,
    2035,
    2040
  ],
  "oldham": [
    {
      "year": 2022,
      "allAges": 243993,
      "age0to15": 55241,
      "age8to25": 59224,
      "age10to18": 32113,
      "age10to25": 52073,
      "age16to17": 7160,
      "age16to24": 27419,
      "age18to25": 23329
    },
    {
      "year": 2024,
      "allAges": 247341,
      "age0to15": 54326,
      "age8to25": 60683,
      "age10to18": 32443,
      "age10to25": 53631,
      "age16to17": 7258,
      "age16to24": 28676,
      "age18to25": 24678
    },
    {
      "year": 2025,
      "allAges": 247992,
      "age0to15": 53725,
      "age8to25": 60771,
      "age10to18": 32491,
      "age10to25": 53865,
      "age16to17": 7276,
      "age16to24": 29004,
      "age18to25": 24876
    },
    {
      "year": 2026,
      "allAges": 248459,
      "age0to15": 52967,
      "age8to25": 60755,
      "age10to18": 32374,
      "age10to25": 54007,
      "age16to17": 7361,
      "age16to24": 29344,
      "age18to25": 25203
    },
    {
      "year": 2028,
      "allAges": 249405,
      "age0to15": 51725,
      "age8to25": 60486,
      "age10to18": 31890,
      "age10to25": 53921,
      "age16to17": 7212,
      "age16to24": 29629,
      "age18to25": 25680
    },
    {
      "year": 2030,
      "allAges": 250611,
      "age0to15": 50500,
      "age8to25": 60074,
      "age10to18": 31127,
      "age10to25": 53613,
      "age16to17": 7234,
      "age16to24": 29731,
      "age18to25": 25958
    },
    {
      "year": 2032,
      "allAges": 251928,
      "age0to15": 49461,
      "age8to25": 59044,
      "age10to18": 30389,
      "age10to25": 53074,
      "age16to17": 7102,
      "age16to24": 29765,
      "age18to25": 26126
    },
    {
      "year": 2035,
      "allAges": 254023,
      "age0to15": 48518,
      "age8to25": 57482,
      "age10to18": 28865,
      "age10to25": 51473,
      "age16to17": 6667,
      "age16to24": 29053,
      "age18to25": 25999
    },
    {
      "year": 2040,
      "allAges": 257883,
      "age0to15": 48214,
      "age8to25": 54876,
      "age10to18": 27424,
      "age10to25": 48871,
      "age16to17": 6082,
      "age16to24": 27246,
      "age18to25": 24670
    }
  ],
  "northWest": [
    {
      "year": 2022,
      "allAges": 7515718,
      "age0to15": 1405777,
      "age8to25": 1648849,
      "age10to18": 817789,
      "age10to25": 1467799,
      "age16to17": 176632,
      "age16to24": 818894,
      "age18to25": 738210
    },
    {
      "year": 2024,
      "allAges": 7684296,
      "age0to15": 1402781,
      "age8to25": 1702934,
      "age10to18": 837503,
      "age10to25": 1521241,
      "age16to17": 184544,
      "age16to24": 859029,
      "age18to25": 774721
    },
    {
      "year": 2025,
      "allAges": 7727995,
      "age0to15": 1393284,
      "age8to25": 1709446,
      "age10to18": 841827,
      "age10to25": 1528363,
      "age16to17": 188547,
      "age16to24": 868961,
      "age18to25": 778184
    },
    {
      "year": 2026,
      "allAges": 7763986,
      "age0to15": 1381712,
      "age8to25": 1713494,
      "age10to18": 846128,
      "age10to25": 1536684,
      "age16to17": 189216,
      "age16to24": 878431,
      "age18to25": 786230
    },
    {
      "year": 2028,
      "allAges": 7836472,
      "age0to15": 1354878,
      "age8to25": 1721588,
      "age10to18": 840704,
      "age10to25": 1548232,
      "age16to17": 193579,
      "age16to24": 897178,
      "age18to25": 803871
    },
    {
      "year": 2030,
      "allAges": 7915790,
      "age0to15": 1333740,
      "age8to25": 1721140,
      "age10to18": 828969,
      "age10to25": 1552935,
      "age16to17": 189193,
      "age16to24": 908638,
      "age18to25": 822154
    },
    {
      "year": 2032,
      "allAges": 7992959,
      "age0to15": 1314161,
      "age8to25": 1710316,
      "age10to18": 811498,
      "age10to25": 1549585,
      "age16to17": 188236,
      "age16to24": 917583,
      "age18to25": 833162
    },
    {
      "year": 2035,
      "allAges": 8102794,
      "age0to15": 1294865,
      "age8to25": 1682086,
      "age10to18": 780704,
      "age10to25": 1520768,
      "age16to17": 181160,
      "age16to24": 906600,
      "age18to25": 834160
    },
    {
      "year": 2040,
      "allAges": 8275518,
      "age0to15": 1295367,
      "age8to25": 1621352,
      "age10to18": 749940,
      "age10to25": 1459412,
      "age16to17": 167235,
      "age16to24": 859262,
      "age18to25": 798551
    }
  ],
  "england": [
    {
      "year": 2022,
      "allAges": 57112542,
      "age0to15": 10567635,
      "age8to25": 12328529,
      "age10to18": 6145947,
      "age10to25": 10975057,
      "age16to17": 1318154,
      "age16to24": 6075668,
      "age18to25": 5491632
    },
    {
      "year": 2024,
      "allAges": 58568221,
      "age0to15": 10530900,
      "age8to25": 12768396,
      "age10to18": 6299042,
      "age10to25": 11411759,
      "age16to17": 1399253,
      "age16to24": 6429272,
      "age18to25": 5797192
    },
    {
      "year": 2025,
      "allAges": 58893276,
      "age0to15": 10445956,
      "age8to25": 12799483,
      "age10to18": 6324173,
      "age10to25": 11450230,
      "age16to17": 1424242,
      "age16to24": 6494742,
      "age18to25": 5823471
    },
    {
      "year": 2026,
      "allAges": 59137055,
      "age0to15": 10342469,
      "age8to25": 12803007,
      "age10to18": 6339029,
      "age10to25": 11483632,
      "age16to17": 1426323,
      "age16to24": 6554210,
      "age18to25": 5869810
    },
    {
      "year": 2028,
      "allAges": 59630433,
      "age0to15": 10111397,
      "age8to25": 12816991,
      "age10to18": 6272833,
      "age10to25": 11532856,
      "age16to17": 1454995,
      "age16to24": 6688342,
      "age18to25": 5987442
    },
    {
      "year": 2030,
      "allAges": 60202253,
      "age0to15": 9939171,
      "age8to25": 12783950,
      "age10to18": 6157262,
      "age10to25": 11535667,
      "age16to17": 1408491,
      "age16to24": 6750119,
      "age18to25": 6117861
    },
    {
      "year": 2032,
      "allAges": 60759847,
      "age0to15": 9781029,
      "age8to25": 12679812,
      "age10to18": 6009591,
      "age10to25": 11485759,
      "age16to17": 1397975,
      "age16to24": 6794652,
      "age18to25": 6184167
    },
    {
      "year": 2035,
      "allAges": 61552250,
      "age0to15": 9621550,
      "age8to25": 12439347,
      "age10to18": 5775121,
      "age10to25": 11241911,
      "age16to17": 1342300,
      "age16to24": 6687418,
      "age18to25": 6165368
    },
    {
      "year": 2040,
      "allAges": 62787650,
      "age0to15": 9600957,
      "age8to25": 11959918,
      "age10to18": 5542374,
      "age10to25": 10763963,
      "age16to17": 1238496,
      "age16to24": 6321569,
      "age18to25": 5882460
    }
  ],
  "oldhamAgeRatiosVs2024": {
    "2022": [
      0.986464,
      1.006375,
      1.021383,
      0.99544,
      0.976757,
      1.055982,
      0.982374,
      0.971077,
      0.990561,
      0.971927,
      1.001393,
      0.96533,
      0.889939,
      0.975348,
      0.991354,
      0.901476,
      0.969439,
      0.930668,
      0.941718
    ],
    "2024": [
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0,
      1.0
    ],
    "2025": [
      1.002632,
      0.998841,
      0.960567,
      1.027358,
      0.948378,
      1.050298,
      0.969981,
      0.97429,
      1.039145,
      0.985827,
      1.019504,
      1.003438,
      0.98582,
      1.02751,
      1.056196,
      0.971759,
      1.031191,
      1.030958,
      0.965644
    ],
    "2026": [
      1.00452,
      0.955375,
      0.958345,
      0.988031,
      0.972973,
      0.996306,
      1.0168,
      0.945367,
      1.012771,
      1.02344,
      1.004737,
      1.022923,
      0.987508,
      1.012147,
      1.079611,
      1.018935,
      1.007876,
      1.059013,
      0.98773
    ],
    "2028": [
      1.008345,
      0.94987,
      0.912802,
      0.943004,
      0.933514,
      0.984655,
      0.988984,
      0.939743,
      1.027485,
      0.970292,
      1.017554,
      1.045559,
      0.993585,
      1.03537,
      1.068444,
      1.026316,
      1.071204,
      1.084489,
      1.00092
    ],
    "2030": [
      1.013221,
      0.94958,
      0.884199,
      0.937874,
      0.890811,
      0.94004,
      0.950427,
      0.930102,
      1.0,
      0.963205,
      1.030928,
      0.994842,
      1.00709,
      1.057163,
      1.081412,
      1.058087,
      1.068053,
      1.094486,
      1.061656
    ],
    "2032": [
      1.018545,
      0.864097,
      0.82977,
      0.936734,
      0.862162,
      0.934925,
      0.908014,
      0.887788,
      0.962521,
      0.953938,
      1.003622,
      0.98596,
      1.019244,
      1.013219,
      1.097622,
      1.07638,
      1.087902,
      1.13286,
      1.06227
    ],
    "2035": [
      1.027015,
      0.869313,
      0.835601,
      0.858934,
      0.811892,
      0.853083,
      0.904159,
      0.855919,
      0.918379,
      0.908149,
      0.929228,
      0.971633,
      0.965901,
      1.01965,
      1.059078,
      1.069961,
      1.090107,
      1.143502,
      1.108282
    ],
    "2040": [
      1.042621,
      0.869603,
      0.834213,
      0.857224,
      0.812162,
      0.853083,
      0.833379,
      0.812801,
      0.844808,
      0.830199,
      0.845918,
      0.923496,
      0.889939,
      0.946409,
      1.007205,
      0.985558,
      1.056711,
      1.107707,
      1.07546
    ]
  }
};

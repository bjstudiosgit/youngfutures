// AUTO-GENERATED from official ONS Census 2021 Nomis API tables TS077 (NM_2060_1),
// TS078 (NM_2061_1), RM177 (NM_2277_1), and RM035 (NM_2135_1). Ward figures are
// population-weighted apportionments of Oldham's MSOAs onto the 20 May 2024 wards.
// Note: ONS Census 2021 gender identity estimates are classified as Official Statistics in Development.

export interface SexualOrientationCounts {
  total: number;
  straight: number;
  gayLesbian: number;
  bisexual: number;
  other: number;
  notAnswered: number;
  lgbPlus: number;
}

export interface WardSexualOrientationRecord extends SexualOrientationCounts {
  wardName: string;
  msoaCount: number;
}

export interface GenderIdentityCounts {
  total: number;
  sameAsBirth: number;
  differentTotal: number;
  differentNoSpecific: number;
  transWoman: number;
  transMan: number;
  other: number;
  notAnswered: number;
}

export interface WardGenderIdentityRecord extends GenderIdentityCounts {
  wardName: string;
  msoaCount: number;
}

export interface SexualOrientationAgeRow extends SexualOrientationCounts {
  id: string;
  label: string;
}

export interface GenderIdentityAgeRow {
  id: string;
  label: string;
  total: number;
  sameAsBirth: number;
  differentTotal: number;
  notAnswered: number;
}

export interface OldhamLgbtq2021Dataset {
  sources: {
    onsTs077Url: string;
    onsTs078Url: string;
    onsRm177Url: string;
    onsRm035Url: string;
    onsQualityNoteUrl: string;
  };
  msoaCountTotal: number;
  ts077: {
    oldhamLtla: SexualOrientationCounts;
    england: SexualOrientationCounts;
    byWard: Record<string, WardSexualOrientationRecord>;
  };
  ts078: {
    oldhamLtla: GenderIdentityCounts;
    england: GenderIdentityCounts;
    byWard: Record<string, WardGenderIdentityRecord>;
  };
  rm177: {
    oldhamLtla: SexualOrientationAgeRow[];
    england: SexualOrientationAgeRow[];
  };
  rm035: {
    oldhamLtla: GenderIdentityAgeRow[];
    england: GenderIdentityAgeRow[];
  };
}

export const OLDHAM_LGBTQ_2021_DATA: OldhamLgbtq2021Dataset = {
  "sources": {
    "onsTs077Url": "https://www.nomisweb.co.uk/datasets/c2021ts077",
    "onsTs078Url": "https://www.nomisweb.co.uk/datasets/c2021ts078",
    "onsRm177Url": "https://www.nomisweb.co.uk/datasets/c2021rm177",
    "onsRm035Url": "https://www.nomisweb.co.uk/datasets/c2021rm035",
    "onsQualityNoteUrl": "https://www.ons.gov.uk/peoplepopulationandcommunity/culturalidentity/genderidentity/articles/qualityofcensus2021genderidentitydata/2023-11-13"
  },
  "msoaCountTotal": 34,
  "ts077": {
    "oldhamLtla": {
      "total": 187035,
      "straight": 169261,
      "gayLesbian": 2152,
      "bisexual": 1541,
      "other": 487,
      "notAnswered": 13594,
      "lgbPlus": 4180
    },
    "england": {
      "total": 46006957,
      "straight": 41114478,
      "gayLesbian": 709704,
      "bisexual": 591690,
      "other": 158357,
      "notAnswered": 3432728,
      "lgbPlus": 1459751
    },
    "byWard": {
      "E05014646": {
        "wardName": "Alexandra",
        "msoaCount": 4,
        "total": 10202,
        "straight": 8986,
        "gayLesbian": 106,
        "bisexual": 104,
        "other": 27,
        "notAnswered": 979,
        "lgbPlus": 237
      },
      "E05014647": {
        "wardName": "Chadderton Central",
        "msoaCount": 3,
        "total": 9557,
        "straight": 8735,
        "gayLesbian": 93,
        "bisexual": 60,
        "other": 25,
        "notAnswered": 644,
        "lgbPlus": 178
      },
      "E05014648": {
        "wardName": "Chadderton North",
        "msoaCount": 3,
        "total": 7969,
        "straight": 7326,
        "gayLesbian": 80,
        "bisexual": 49,
        "other": 18,
        "notAnswered": 496,
        "lgbPlus": 147
      },
      "E05014649": {
        "wardName": "Chadderton South",
        "msoaCount": 3,
        "total": 9735,
        "straight": 8864,
        "gayLesbian": 127,
        "bisexual": 70,
        "other": 21,
        "notAnswered": 653,
        "lgbPlus": 218
      },
      "E05014650": {
        "wardName": "Coldhurst",
        "msoaCount": 2,
        "total": 11807,
        "straight": 10531,
        "gayLesbian": 84,
        "bisexual": 122,
        "other": 60,
        "notAnswered": 1010,
        "lgbPlus": 266
      },
      "E05014651": {
        "wardName": "Crompton",
        "msoaCount": 3,
        "total": 8544,
        "straight": 7886,
        "gayLesbian": 109,
        "bisexual": 67,
        "other": 20,
        "notAnswered": 462,
        "lgbPlus": 196
      },
      "E05014652": {
        "wardName": "Failsworth East",
        "msoaCount": 3,
        "total": 7479,
        "straight": 6816,
        "gayLesbian": 128,
        "bisexual": 70,
        "other": 18,
        "notAnswered": 447,
        "lgbPlus": 216
      },
      "E05014653": {
        "wardName": "Failsworth West",
        "msoaCount": 3,
        "total": 9638,
        "straight": 8743,
        "gayLesbian": 175,
        "bisexual": 103,
        "other": 20,
        "notAnswered": 597,
        "lgbPlus": 298
      },
      "E05014654": {
        "wardName": "Hollinwood",
        "msoaCount": 3,
        "total": 9663,
        "straight": 8802,
        "gayLesbian": 146,
        "bisexual": 106,
        "other": 18,
        "notAnswered": 591,
        "lgbPlus": 270
      },
      "E05014655": {
        "wardName": "Medlock Vale",
        "msoaCount": 4,
        "total": 10996,
        "straight": 9758,
        "gayLesbian": 106,
        "bisexual": 108,
        "other": 35,
        "notAnswered": 989,
        "lgbPlus": 249
      },
      "E05014656": {
        "wardName": "Royton North",
        "msoaCount": 2,
        "total": 8333,
        "straight": 7781,
        "gayLesbian": 71,
        "bisexual": 46,
        "other": 19,
        "notAnswered": 416,
        "lgbPlus": 136
      },
      "E05014657": {
        "wardName": "Royton South",
        "msoaCount": 3,
        "total": 8988,
        "straight": 8335,
        "gayLesbian": 114,
        "bisexual": 56,
        "other": 13,
        "notAnswered": 470,
        "lgbPlus": 183
      },
      "E05014658": {
        "wardName": "Saddleworth North",
        "msoaCount": 2,
        "total": 8642,
        "straight": 7974,
        "gayLesbian": 117,
        "bisexual": 46,
        "other": 6,
        "notAnswered": 499,
        "lgbPlus": 169
      },
      "E05014659": {
        "wardName": "Saddleworth South",
        "msoaCount": 3,
        "total": 7631,
        "straight": 7095,
        "gayLesbian": 88,
        "bisexual": 49,
        "other": 11,
        "notAnswered": 388,
        "lgbPlus": 148
      },
      "E05014660": {
        "wardName": "Saddleworth West & Lees",
        "msoaCount": 3,
        "total": 9844,
        "straight": 9099,
        "gayLesbian": 124,
        "bisexual": 78,
        "other": 17,
        "notAnswered": 526,
        "lgbPlus": 219
      },
      "E05014661": {
        "wardName": "Shaw",
        "msoaCount": 2,
        "total": 8278,
        "straight": 7576,
        "gayLesbian": 144,
        "bisexual": 82,
        "other": 15,
        "notAnswered": 461,
        "lgbPlus": 241
      },
      "E05014662": {
        "wardName": "St James'",
        "msoaCount": 2,
        "total": 10018,
        "straight": 9179,
        "gayLesbian": 147,
        "bisexual": 120,
        "other": 23,
        "notAnswered": 549,
        "lgbPlus": 290
      },
      "E05014663": {
        "wardName": "St Mary's",
        "msoaCount": 3,
        "total": 9574,
        "straight": 8200,
        "gayLesbian": 42,
        "bisexual": 60,
        "other": 35,
        "notAnswered": 1237,
        "lgbPlus": 137
      },
      "E05014664": {
        "wardName": "Waterhead",
        "msoaCount": 2,
        "total": 10244,
        "straight": 9032,
        "gayLesbian": 113,
        "bisexual": 72,
        "other": 47,
        "notAnswered": 980,
        "lgbPlus": 232
      },
      "E05014665": {
        "wardName": "Werneth",
        "msoaCount": 3,
        "total": 9894,
        "straight": 8540,
        "gayLesbian": 45,
        "bisexual": 70,
        "other": 37,
        "notAnswered": 1202,
        "lgbPlus": 152
      }
    }
  },
  "ts078": {
    "oldhamLtla": {
      "total": 187036,
      "sameAsBirth": 174222,
      "differentTotal": 1302,
      "differentNoSpecific": 736,
      "transWoman": 233,
      "transMan": 249,
      "other": 84,
      "notAnswered": 11512
    },
    "england": {
      "total": 46006957,
      "sameAsBirth": 43002331,
      "differentTotal": 251843,
      "differentNoSpecific": 113760,
      "transWoman": 45684,
      "transMan": 46513,
      "other": 45886,
      "notAnswered": 2752783
    },
    "byWard": {
      "E05014646": {
        "wardName": "Alexandra",
        "msoaCount": 4,
        "total": 10204,
        "sameAsBirth": 9179,
        "differentTotal": 124,
        "differentNoSpecific": 84,
        "transWoman": 15,
        "transMan": 21,
        "other": 4,
        "notAnswered": 901
      },
      "E05014647": {
        "wardName": "Chadderton Central",
        "msoaCount": 3,
        "total": 9557,
        "sameAsBirth": 8962,
        "differentTotal": 59,
        "differentNoSpecific": 35,
        "transWoman": 10,
        "transMan": 11,
        "other": 3,
        "notAnswered": 536
      },
      "E05014648": {
        "wardName": "Chadderton North",
        "msoaCount": 3,
        "total": 7967,
        "sameAsBirth": 7534,
        "differentTotal": 37,
        "differentNoSpecific": 19,
        "transWoman": 8,
        "transMan": 7,
        "other": 3,
        "notAnswered": 396
      },
      "E05014649": {
        "wardName": "Chadderton South",
        "msoaCount": 3,
        "total": 9734,
        "sameAsBirth": 9142,
        "differentTotal": 50,
        "differentNoSpecific": 32,
        "transWoman": 9,
        "transMan": 5,
        "other": 4,
        "notAnswered": 542
      },
      "E05014650": {
        "wardName": "Coldhurst",
        "msoaCount": 2,
        "total": 11810,
        "sameAsBirth": 10682,
        "differentTotal": 176,
        "differentNoSpecific": 119,
        "transWoman": 20,
        "transMan": 34,
        "other": 3,
        "notAnswered": 952
      },
      "E05014651": {
        "wardName": "Crompton",
        "msoaCount": 3,
        "total": 8548,
        "sameAsBirth": 8206,
        "differentTotal": 25,
        "differentNoSpecific": 12,
        "transWoman": 5,
        "transMan": 4,
        "other": 4,
        "notAnswered": 317
      },
      "E05014652": {
        "wardName": "Failsworth East",
        "msoaCount": 3,
        "total": 7478,
        "sameAsBirth": 7093,
        "differentTotal": 36,
        "differentNoSpecific": 15,
        "transWoman": 8,
        "transMan": 10,
        "other": 3,
        "notAnswered": 349
      },
      "E05014653": {
        "wardName": "Failsworth West",
        "msoaCount": 3,
        "total": 9640,
        "sameAsBirth": 9125,
        "differentTotal": 39,
        "differentNoSpecific": 17,
        "transWoman": 6,
        "transMan": 7,
        "other": 9,
        "notAnswered": 476
      },
      "E05014654": {
        "wardName": "Hollinwood",
        "msoaCount": 3,
        "total": 9664,
        "sameAsBirth": 9078,
        "differentTotal": 65,
        "differentNoSpecific": 37,
        "transWoman": 12,
        "transMan": 11,
        "other": 5,
        "notAnswered": 521
      },
      "E05014655": {
        "wardName": "Medlock Vale",
        "msoaCount": 4,
        "total": 11002,
        "sameAsBirth": 9977,
        "differentTotal": 129,
        "differentNoSpecific": 73,
        "transWoman": 21,
        "transMan": 30,
        "other": 5,
        "notAnswered": 896
      },
      "E05014656": {
        "wardName": "Royton North",
        "msoaCount": 2,
        "total": 8332,
        "sameAsBirth": 7962,
        "differentTotal": 24,
        "differentNoSpecific": 9,
        "transWoman": 4,
        "transMan": 6,
        "other": 5,
        "notAnswered": 346
      },
      "E05014657": {
        "wardName": "Royton South",
        "msoaCount": 3,
        "total": 8985,
        "sameAsBirth": 8582,
        "differentTotal": 23,
        "differentNoSpecific": 12,
        "transWoman": 4,
        "transMan": 3,
        "other": 4,
        "notAnswered": 380
      },
      "E05014658": {
        "wardName": "Saddleworth North",
        "msoaCount": 2,
        "total": 8642,
        "sameAsBirth": 8263,
        "differentTotal": 13,
        "differentNoSpecific": 9,
        "transWoman": 1,
        "transMan": 2,
        "other": 1,
        "notAnswered": 366
      },
      "E05014659": {
        "wardName": "Saddleworth South",
        "msoaCount": 3,
        "total": 7628,
        "sameAsBirth": 7317,
        "differentTotal": 8,
        "differentNoSpecific": 3,
        "transWoman": 1,
        "transMan": 0,
        "other": 4,
        "notAnswered": 303
      },
      "E05014660": {
        "wardName": "Saddleworth West & Lees",
        "msoaCount": 3,
        "total": 9841,
        "sameAsBirth": 9404,
        "differentTotal": 30,
        "differentNoSpecific": 13,
        "transWoman": 4,
        "transMan": 6,
        "other": 7,
        "notAnswered": 407
      },
      "E05014661": {
        "wardName": "Shaw",
        "msoaCount": 2,
        "total": 8275,
        "sameAsBirth": 7880,
        "differentTotal": 30,
        "differentNoSpecific": 16,
        "transWoman": 8,
        "transMan": 2,
        "other": 4,
        "notAnswered": 365
      },
      "E05014662": {
        "wardName": "St James'",
        "msoaCount": 2,
        "total": 10016,
        "sameAsBirth": 9523,
        "differentTotal": 42,
        "differentNoSpecific": 21,
        "transWoman": 7,
        "transMan": 10,
        "other": 4,
        "notAnswered": 451
      },
      "E05014663": {
        "wardName": "St Mary's",
        "msoaCount": 3,
        "total": 9573,
        "sameAsBirth": 8313,
        "differentTotal": 109,
        "differentNoSpecific": 70,
        "transWoman": 17,
        "transMan": 19,
        "other": 3,
        "notAnswered": 1151
      },
      "E05014664": {
        "wardName": "Waterhead",
        "msoaCount": 2,
        "total": 10245,
        "sameAsBirth": 9357,
        "differentTotal": 162,
        "differentNoSpecific": 61,
        "transWoman": 57,
        "transMan": 38,
        "other": 6,
        "notAnswered": 726
      },
      "E05014665": {
        "wardName": "Werneth",
        "msoaCount": 3,
        "total": 9900,
        "sameAsBirth": 8647,
        "differentTotal": 126,
        "differentNoSpecific": 77,
        "transWoman": 18,
        "transMan": 28,
        "other": 3,
        "notAnswered": 1127
      }
    }
  },
  "rm177": {
    "oldhamLtla": [
      {
        "id": "16-24",
        "label": "16\u201324",
        "total": 26852,
        "straight": 23547,
        "gayLesbian": 407,
        "bisexual": 531,
        "other": 109,
        "notAnswered": 2258,
        "lgbPlus": 1047
      },
      {
        "id": "25-34",
        "label": "25\u201334",
        "total": 31695,
        "straight": 28090,
        "gayLesbian": 690,
        "bisexual": 472,
        "other": 166,
        "notAnswered": 2277,
        "lgbPlus": 1328
      },
      {
        "id": "35-44",
        "label": "35\u201344",
        "total": 31287,
        "straight": 28033,
        "gayLesbian": 454,
        "bisexual": 285,
        "other": 117,
        "notAnswered": 2398,
        "lgbPlus": 856
      },
      {
        "id": "45-54",
        "label": "45\u201354",
        "total": 30886,
        "straight": 28436,
        "gayLesbian": 275,
        "bisexual": 130,
        "other": 54,
        "notAnswered": 1991,
        "lgbPlus": 459
      },
      {
        "id": "55-64",
        "label": "55\u201364",
        "total": 27705,
        "straight": 25722,
        "gayLesbian": 211,
        "bisexual": 80,
        "other": 25,
        "notAnswered": 1667,
        "lgbPlus": 316
      },
      {
        "id": "65-74",
        "label": "65\u201374",
        "total": 21459,
        "straight": 19810,
        "gayLesbian": 85,
        "bisexual": 34,
        "other": 11,
        "notAnswered": 1519,
        "lgbPlus": 130
      },
      {
        "id": "75+",
        "label": "75+",
        "total": 17154,
        "straight": 15622,
        "gayLesbian": 31,
        "bisexual": 12,
        "other": 5,
        "notAnswered": 1484,
        "lgbPlus": 48
      }
    ],
    "england": [
      {
        "id": "16-24",
        "label": "16\u201324",
        "total": 5989233,
        "straight": 4998244,
        "gayLesbian": 125599,
        "bisexual": 238340,
        "other": 48411,
        "notAnswered": 578639,
        "lgbPlus": 412350
      },
      {
        "id": "25-34",
        "label": "25\u201334",
        "total": 7667862,
        "straight": 6696247,
        "gayLesbian": 197892,
        "bisexual": 181227,
        "other": 51728,
        "notAnswered": 540768,
        "lgbPlus": 430847
      },
      {
        "id": "35-44",
        "label": "35\u201344",
        "total": 7375794,
        "straight": 6633221,
        "gayLesbian": 144824,
        "bisexual": 84554,
        "other": 28540,
        "notAnswered": 484655,
        "lgbPlus": 257918
      },
      {
        "id": "45-54",
        "label": "45\u201354",
        "total": 7510397,
        "straight": 6861833,
        "gayLesbian": 118306,
        "bisexual": 46357,
        "other": 16160,
        "notAnswered": 467741,
        "lgbPlus": 180823
      },
      {
        "id": "55-64",
        "label": "55\u201364",
        "total": 7062367,
        "straight": 6488329,
        "gayLesbian": 79006,
        "bisexual": 25401,
        "other": 8408,
        "notAnswered": 461223,
        "lgbPlus": 112815
      },
      {
        "id": "65-74",
        "label": "65\u201374",
        "total": 5564143,
        "straight": 5109204,
        "gayLesbian": 32254,
        "bisexual": 11318,
        "other": 3338,
        "notAnswered": 408029,
        "lgbPlus": 46910
      },
      {
        "id": "75+",
        "label": "75+",
        "total": 4837158,
        "straight": 4327400,
        "gayLesbian": 11823,
        "bisexual": 4490,
        "other": 1772,
        "notAnswered": 491673,
        "lgbPlus": 18085
      }
    ]
  },
  "rm035": {
    "oldhamLtla": [
      {
        "id": "16-24",
        "label": "16\u201324",
        "total": 26854,
        "sameAsBirth": 24774,
        "differentTotal": 240,
        "notAnswered": 1840
      },
      {
        "id": "25-34",
        "label": "25\u201334",
        "total": 31697,
        "sameAsBirth": 29292,
        "differentTotal": 312,
        "notAnswered": 2093
      },
      {
        "id": "35-49",
        "label": "35\u201349",
        "total": 46130,
        "sameAsBirth": 42869,
        "differentTotal": 452,
        "notAnswered": 2809
      },
      {
        "id": "50-64",
        "label": "50\u201364",
        "total": 43740,
        "sameAsBirth": 41325,
        "differentTotal": 189,
        "notAnswered": 2226
      },
      {
        "id": "65+",
        "label": "65+",
        "total": 38614,
        "sameAsBirth": 35961,
        "differentTotal": 107,
        "notAnswered": 2546
      }
    ],
    "england": [
      {
        "id": "16-24",
        "label": "16\u201324",
        "total": 5989233,
        "sameAsBirth": 5505800,
        "differentTotal": 60068,
        "notAnswered": 423365
      },
      {
        "id": "25-34",
        "label": "25\u201334",
        "total": 7667863,
        "sameAsBirth": 7156542,
        "differentTotal": 59292,
        "notAnswered": 452029
      },
      {
        "id": "35-49",
        "label": "35\u201349",
        "total": 10978438,
        "sameAsBirth": 10309517,
        "differentTotal": 67282,
        "notAnswered": 601639
      },
      {
        "id": "50-64",
        "label": "50\u201364",
        "total": 10970120,
        "sameAsBirth": 10364786,
        "differentTotal": 40713,
        "notAnswered": 564621
      },
      {
        "id": "65+",
        "label": "65+",
        "total": 10401299,
        "sameAsBirth": 9665684,
        "differentTotal": 24488,
        "notAnswered": 711127
      }
    ]
  }
};

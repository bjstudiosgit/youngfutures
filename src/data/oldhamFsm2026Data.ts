// AUTO-GENERATED from official DfE Schools, pupils and their characteristics 2025/26
// (January 2026 school census underlying data, LA E08000004) mapped to all 20 May 2024 wards.

export type FsmPhaseKey = 'primary' | 'secondary' | 'special_ap' | 'other';

export interface FsmPhaseTotals {
  schools?: number;
  pupils: number;
  fsm: number;
}

export interface SchoolFsmRow {
  urn: string;
  schoolName: string;
  phase: FsmPhaseKey;
  phaseLabel: string;
  pupils: number;
  fsm: number;
  fsmPct: number;
  fsmTaking: number | null;
}

export interface WardFsmRecord {
  wardName: string;
  schools: number;
  fsmReportedSchools: number;
  pupils: number;
  fsm: number;
  fsmTaking: number;
  primary: FsmPhaseTotals;
  secondary: FsmPhaseTotals;
  special_ap: FsmPhaseTotals;
  schoolList: SchoolFsmRow[];
}

export interface OldhamFsm2026Dataset {
  censusDate: string;
  academicYear: string;
  sourceName: string;
  sourceUrl: string;
  oldhamBorough: {
    schools: number;
    fsmReportedSchools: number;
    pupils: number;
    fsm: number;
    fsmTaking: number;
    primary: FsmPhaseTotals;
    secondary: FsmPhaseTotals;
    special_ap: FsmPhaseTotals;
  };
  england: {
    schools: number;
    pupils: number;
    fsm: number;
    fsmTaking: number;
    primary: FsmPhaseTotals;
    secondary: FsmPhaseTotals;
    special_ap: FsmPhaseTotals;
  };
  byWard: Record<string, WardFsmRecord>;
}

export const OLDHAM_FSM_2026_DATA: OldhamFsm2026Dataset = {
  "censusDate": "2026-01-15",
  "academicYear": "2025/26",
  "sourceName": "DfE Schools, pupils and their characteristics (2025/26, Jan 2026 school census)",
  "sourceUrl": "https://explore-education-statistics.service.gov.uk/find-statistics/school-pupils-and-their-characteristics/2025-26",
  "oldhamBorough": {
    "schools": 124,
    "fsmReportedSchools": 107,
    "pupils": 45794,
    "fsm": 16283,
    "fsmTaking": 0,
    "primary": {
      "schools": 86,
      "pupils": 25478,
      "fsm": 8315
    },
    "secondary": {
      "schools": 14,
      "pupils": 18610,
      "fsm": 7039
    },
    "special_ap": {
      "schools": 6,
      "pupils": 1638,
      "fsm": 880
    }
  },
  "england": {
    "schools": 22002,
    "pupils": 8359972,
    "fsm": 2214994,
    "fsmTaking": 0,
    "primary": {
      "pupils": 4506071,
      "fsm": 1115763
    },
    "secondary": {
      "pupils": 3659508,
      "fsm": 998801
    },
    "special_ap": {
      "pupils": 177838,
      "fsm": 89611
    }
  },
  "byWard": {
    "E05014646": {
      "wardName": "Alexandra",
      "schools": 6,
      "fsmReportedSchools": 6,
      "pupils": 1800,
      "fsm": 782,
      "fsmTaking": 0,
      "primary": {
        "schools": 5,
        "pupils": 1645,
        "fsm": 670
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 1,
        "pupils": 155,
        "fsm": 112
      },
      "schoolList": [
        {
          "urn": "145922",
          "schoolName": "The Springboard Project",
          "phase": "special_ap",
          "phaseLabel": "State-funded special school",
          "pupils": 155,
          "fsm": 112,
          "fsmPct": 72.3,
          "fsmTaking": null
        },
        {
          "urn": "150039",
          "schoolName": "St Hugh's CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 211,
          "fsm": 123,
          "fsmPct": 58.3,
          "fsmTaking": null
        },
        {
          "urn": "141333",
          "schoolName": "Alt Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 343,
          "fsm": 178,
          "fsmPct": 51.9,
          "fsmTaking": null
        },
        {
          "urn": "150694",
          "schoolName": "Alexandra Park Junior School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 342,
          "fsm": 144,
          "fsmPct": 42.1,
          "fsmTaking": null
        },
        {
          "urn": "149609",
          "schoolName": "Broadfield Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 384,
          "fsm": 151,
          "fsmPct": 39.3,
          "fsmTaking": null
        },
        {
          "urn": "105645",
          "schoolName": "Glodwick Infant and Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 365,
          "fsm": 74,
          "fsmPct": 20.3,
          "fsmTaking": null
        }
      ]
    },
    "E05014647": {
      "wardName": "Chadderton Central",
      "schools": 5,
      "fsmReportedSchools": 5,
      "pupils": 3042,
      "fsm": 1040,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 1573,
        "fsm": 491
      },
      "secondary": {
        "schools": 1,
        "pupils": 1469,
        "fsm": 549
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "149461",
          "schoolName": "Saint John Henry Newman Roman Catholic College, A Voluntary Academy",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1469,
          "fsm": 549,
          "fsmPct": 37.4,
          "fsmTaking": null
        },
        {
          "urn": "105708",
          "schoolName": "St Luke's CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 191,
          "fsm": 66,
          "fsmPct": 34.6,
          "fsmTaking": null
        },
        {
          "urn": "135258",
          "schoolName": "Bare Trees Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 636,
          "fsm": 203,
          "fsmPct": 31.9,
          "fsmTaking": null
        },
        {
          "urn": "105680",
          "schoolName": "Burnley Brow Community School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 473,
          "fsm": 149,
          "fsmPct": 31.5,
          "fsmTaking": null
        },
        {
          "urn": "105707",
          "schoolName": "Christ Church CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 273,
          "fsm": 73,
          "fsmPct": 26.7,
          "fsmTaking": null
        }
      ]
    },
    "E05014648": {
      "wardName": "Chadderton North",
      "schools": 5,
      "fsmReportedSchools": 4,
      "pupils": 2850,
      "fsm": 641,
      "fsmTaking": 0,
      "primary": {
        "schools": 3,
        "pupils": 1326,
        "fsm": 255
      },
      "secondary": {
        "schools": 1,
        "pupils": 1524,
        "fsm": 386
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "151822",
          "schoolName": "St Herbert's RC Primary School, a Voluntary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 322,
          "fsm": 82,
          "fsmPct": 25.5,
          "fsmTaking": null
        },
        {
          "urn": "141248",
          "schoolName": "North Chadderton School",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1524,
          "fsm": 386,
          "fsmPct": 25.3,
          "fsmTaking": null
        },
        {
          "urn": "105648",
          "schoolName": "Mills Hill Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 604,
          "fsm": 108,
          "fsmPct": 17.9,
          "fsmTaking": null
        },
        {
          "urn": "151460",
          "schoolName": "St Matthew's CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 400,
          "fsm": 65,
          "fsmPct": 16.2,
          "fsmTaking": null
        }
      ]
    },
    "E05014649": {
      "wardName": "Chadderton South",
      "schools": 9,
      "fsmReportedSchools": 7,
      "pupils": 3392,
      "fsm": 1312,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 1614,
        "fsm": 524
      },
      "secondary": {
        "schools": 1,
        "pupils": 1430,
        "fsm": 602
      },
      "special_ap": {
        "schools": 2,
        "pupils": 348,
        "fsm": 186
      },
      "schoolList": [
        {
          "urn": "143304",
          "schoolName": "Kingfisher Special School",
          "phase": "special_ap",
          "phaseLabel": "State-funded special school",
          "pupils": 218,
          "fsm": 119,
          "fsmPct": 54.6,
          "fsmTaking": null
        },
        {
          "urn": "143762",
          "schoolName": "Halcyon Way School",
          "phase": "special_ap",
          "phaseLabel": "State-funded special school",
          "pupils": 130,
          "fsm": 67,
          "fsmPct": 51.5,
          "fsmTaking": null
        },
        {
          "urn": "151610",
          "schoolName": "The Radclyffe School",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1430,
          "fsm": 602,
          "fsmPct": 42.1,
          "fsmTaking": null
        },
        {
          "urn": "133712",
          "schoolName": "Yew Tree Community School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 619,
          "fsm": 238,
          "fsmPct": 38.4,
          "fsmTaking": null
        },
        {
          "urn": "105686",
          "schoolName": "Stanley Road Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 443,
          "fsm": 148,
          "fsmPct": 33.4,
          "fsmTaking": null
        },
        {
          "urn": "105658",
          "schoolName": "Whitegate End Primary and Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 208,
          "fsm": 58,
          "fsmPct": 27.9,
          "fsmTaking": null
        },
        {
          "urn": "105718",
          "schoolName": "Corpus Christi RC Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 344,
          "fsm": 80,
          "fsmPct": 23.3,
          "fsmTaking": null
        }
      ]
    },
    "E05014650": {
      "wardName": "Coldhurst",
      "schools": 11,
      "fsmReportedSchools": 7,
      "pupils": 4418,
      "fsm": 1422,
      "fsmTaking": 0,
      "primary": {
        "schools": 5,
        "pupils": 1766,
        "fsm": 767
      },
      "secondary": {
        "schools": 2,
        "pupils": 2652,
        "fsm": 655
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "135720",
          "schoolName": "Holy Cross Ceva Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 412,
          "fsm": 215,
          "fsmPct": 52.2,
          "fsmTaking": null
        },
        {
          "urn": "142412",
          "schoolName": "Northmoor Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 346,
          "fsm": 149,
          "fsmPct": 43.1,
          "fsmTaking": null
        },
        {
          "urn": "105702",
          "schoolName": "St Hilda's CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 377,
          "fsm": 162,
          "fsmPct": 43.0,
          "fsmTaking": null
        },
        {
          "urn": "149137",
          "schoolName": "The Brian Clarke Church of England Academy",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 950,
          "fsm": 396,
          "fsmPct": 41.7,
          "fsmTaking": null
        },
        {
          "urn": "141401",
          "schoolName": "Westwood Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 242,
          "fsm": 97,
          "fsmPct": 40.1,
          "fsmTaking": null
        },
        {
          "urn": "139651",
          "schoolName": "Richmond Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 389,
          "fsm": 144,
          "fsmPct": 37.0,
          "fsmTaking": null
        },
        {
          "urn": "137133",
          "schoolName": "The Blue Coat CofE School",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1702,
          "fsm": 259,
          "fsmPct": 15.2,
          "fsmTaking": null
        }
      ]
    },
    "E05014651": {
      "wardName": "Crompton",
      "schools": 7,
      "fsmReportedSchools": 7,
      "pupils": 3853,
      "fsm": 964,
      "fsmTaking": 0,
      "primary": {
        "schools": 5,
        "pupils": 1013,
        "fsm": 195
      },
      "secondary": {
        "schools": 2,
        "pupils": 2840,
        "fsm": 769
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "146316",
          "schoolName": "E-ACT Royton and Crompton Academy",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 975,
          "fsm": 460,
          "fsmPct": 47.2,
          "fsmTaking": null
        },
        {
          "urn": "105659",
          "schoolName": "Rushcroft Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 164,
          "fsm": 57,
          "fsmPct": 34.8,
          "fsmTaking": null
        },
        {
          "urn": "150121",
          "schoolName": "Blackshaw Lane Primary & Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 176,
          "fsm": 50,
          "fsmPct": 28.4,
          "fsmTaking": null
        },
        {
          "urn": "133286",
          "schoolName": "Crompton Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 235,
          "fsm": 51,
          "fsmPct": 21.7,
          "fsmTaking": null
        },
        {
          "urn": "137294",
          "schoolName": "The Crompton House Church of England Academy",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1865,
          "fsm": 309,
          "fsmPct": 16.6,
          "fsmTaking": null
        },
        {
          "urn": "105719",
          "schoolName": "St Joseph's RC Junior Infant and Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 226,
          "fsm": 24,
          "fsmPct": 10.6,
          "fsmTaking": null
        },
        {
          "urn": "105711",
          "schoolName": "St Mary's CofE Primary School High Crompton",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 212,
          "fsm": 13,
          "fsmPct": 6.1,
          "fsmTaking": null
        }
      ]
    },
    "E05014652": {
      "wardName": "Failsworth East",
      "schools": 5,
      "fsmReportedSchools": 4,
      "pupils": 2218,
      "fsm": 880,
      "fsmTaking": 0,
      "primary": {
        "schools": 3,
        "pupils": 784,
        "fsm": 243
      },
      "secondary": {
        "schools": 1,
        "pupils": 1434,
        "fsm": 637
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "144627",
          "schoolName": "Co-op Academy Failsworth",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1434,
          "fsm": 637,
          "fsmPct": 44.4,
          "fsmTaking": null
        },
        {
          "urn": "146670",
          "schoolName": "St John's Church of England Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 255,
          "fsm": 93,
          "fsmPct": 36.5,
          "fsmTaking": null
        },
        {
          "urn": "134784",
          "schoolName": "Higher Failsworth Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 396,
          "fsm": 122,
          "fsmPct": 30.8,
          "fsmTaking": null
        },
        {
          "urn": "105688",
          "schoolName": "Woodhouses Voluntary Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 133,
          "fsm": 28,
          "fsmPct": 21.1,
          "fsmTaking": null
        }
      ]
    },
    "E05014653": {
      "wardName": "Failsworth West",
      "schools": 6,
      "fsmReportedSchools": 5,
      "pupils": 1445,
      "fsm": 422,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 1332,
        "fsm": 344
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 1,
        "pupils": 113,
        "fsm": 78
      },
      "schoolList": [
        {
          "urn": "143472",
          "schoolName": "Spring Brook Academy",
          "phase": "special_ap",
          "phaseLabel": "State-funded special school",
          "pupils": 113,
          "fsm": 78,
          "fsmPct": 69.0,
          "fsmTaking": null
        },
        {
          "urn": "105649",
          "schoolName": "Mather Street Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 204,
          "fsm": 108,
          "fsmPct": 52.9,
          "fsmTaking": null
        },
        {
          "urn": "105663",
          "schoolName": "Propps Hall Junior Infant and Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 237,
          "fsm": 78,
          "fsmPct": 32.9,
          "fsmTaking": null
        },
        {
          "urn": "105656",
          "schoolName": "South Failsworth Community Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 441,
          "fsm": 83,
          "fsmPct": 18.8,
          "fsmTaking": null
        },
        {
          "urn": "151360",
          "schoolName": "St Mary's RC Primary School, a Voluntary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 450,
          "fsm": 75,
          "fsmPct": 16.7,
          "fsmTaking": null
        }
      ]
    },
    "E05014654": {
      "wardName": "Hollinwood",
      "schools": 8,
      "fsmReportedSchools": 8,
      "pupils": 4211,
      "fsm": 2158,
      "fsmTaking": 0,
      "primary": {
        "schools": 5,
        "pupils": 1774,
        "fsm": 860
      },
      "secondary": {
        "schools": 1,
        "pupils": 1415,
        "fsm": 794
      },
      "special_ap": {
        "schools": 2,
        "pupils": 1022,
        "fsm": 504
      },
      "schoolList": [
        {
          "urn": "137479",
          "schoolName": "Oasis Academy Limeside",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 452,
          "fsm": 323,
          "fsmPct": 71.5,
          "fsmTaking": null
        },
        {
          "urn": "136027",
          "schoolName": "Oasis Academy Oldham",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1415,
          "fsm": 794,
          "fsmPct": 56.1,
          "fsmTaking": null
        },
        {
          "urn": "105638",
          "schoolName": "Limehurst Community Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 323,
          "fsm": 169,
          "fsmPct": 52.3,
          "fsmTaking": null
        },
        {
          "urn": "138697",
          "schoolName": "New Bridge School",
          "phase": "special_ap",
          "phaseLabel": "State-funded special school",
          "pupils": 728,
          "fsm": 366,
          "fsmPct": 50.3,
          "fsmTaking": null
        },
        {
          "urn": "149454",
          "schoolName": "Holy Family RC Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 206,
          "fsm": 102,
          "fsmPct": 49.5,
          "fsmTaking": null
        },
        {
          "urn": "140388",
          "schoolName": "Hollinwood Academy",
          "phase": "special_ap",
          "phaseLabel": "State-funded special school",
          "pupils": 294,
          "fsm": 138,
          "fsmPct": 46.9,
          "fsmTaking": null
        },
        {
          "urn": "105705",
          "schoolName": "St Margaret's CofE Junior Infant and Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 333,
          "fsm": 148,
          "fsmPct": 44.4,
          "fsmTaking": null
        },
        {
          "urn": "142471",
          "schoolName": "Lyndhurst Primary and Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 460,
          "fsm": 118,
          "fsmPct": 25.7,
          "fsmTaking": null
        }
      ]
    },
    "E05014655": {
      "wardName": "Medlock Vale",
      "schools": 6,
      "fsmReportedSchools": 5,
      "pupils": 2347,
      "fsm": 1116,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 1313,
        "fsm": 555
      },
      "secondary": {
        "schools": 1,
        "pupils": 1034,
        "fsm": 561
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "147453",
          "schoolName": "Medlock Valley Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 337,
          "fsm": 196,
          "fsmPct": 58.2,
          "fsmTaking": null
        },
        {
          "urn": "137039",
          "schoolName": "The Hathershaw College",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1034,
          "fsm": 561,
          "fsmPct": 54.3,
          "fsmTaking": null
        },
        {
          "urn": "105703",
          "schoolName": "St Martin's CofE Junior Infant and Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 225,
          "fsm": 115,
          "fsmPct": 51.1,
          "fsmTaking": null
        },
        {
          "urn": "151821",
          "schoolName": "Holy Rosary RC Primary School, a Voluntary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 226,
          "fsm": 105,
          "fsmPct": 46.5,
          "fsmTaking": null
        },
        {
          "urn": "139704",
          "schoolName": "Coppice Primary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 525,
          "fsm": 139,
          "fsmPct": 26.5,
          "fsmTaking": null
        }
      ]
    },
    "E05014656": {
      "wardName": "Royton North",
      "schools": 5,
      "fsmReportedSchools": 5,
      "pupils": 1286,
      "fsm": 286,
      "fsmTaking": 0,
      "primary": {
        "schools": 5,
        "pupils": 1286,
        "fsm": 286
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "151472",
          "schoolName": "St. Paul's CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 231,
          "fsm": 67,
          "fsmPct": 29.0,
          "fsmTaking": null
        },
        {
          "urn": "105721",
          "schoolName": "Ss Aidan and Oswald's Roman Catholic Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 403,
          "fsm": 102,
          "fsmPct": 25.3,
          "fsmTaking": null
        },
        {
          "urn": "146811",
          "schoolName": "Thorp Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 217,
          "fsm": 52,
          "fsmPct": 24.0,
          "fsmTaking": null
        },
        {
          "urn": "151315",
          "schoolName": "Thornham St. James CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 197,
          "fsm": 33,
          "fsmPct": 16.8,
          "fsmTaking": null
        },
        {
          "urn": "146813",
          "schoolName": "Fir Bank Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 238,
          "fsm": 32,
          "fsmPct": 13.4,
          "fsmTaking": null
        }
      ]
    },
    "E05014657": {
      "wardName": "Royton South",
      "schools": 3,
      "fsmReportedSchools": 3,
      "pupils": 1872,
      "fsm": 787,
      "fsmTaking": 0,
      "primary": {
        "schools": 2,
        "pupils": 614,
        "fsm": 162
      },
      "secondary": {
        "schools": 1,
        "pupils": 1258,
        "fsm": 625
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "136115",
          "schoolName": "E-ACT the Oldham Academy North",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1258,
          "fsm": 625,
          "fsmPct": 49.7,
          "fsmTaking": null
        },
        {
          "urn": "135341",
          "schoolName": "Royton Hall Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 324,
          "fsm": 86,
          "fsmPct": 26.5,
          "fsmTaking": null
        },
        {
          "urn": "105715",
          "schoolName": "St Anne's CofE (Aided) Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 290,
          "fsm": 76,
          "fsmPct": 26.2,
          "fsmTaking": null
        }
      ]
    },
    "E05014658": {
      "wardName": "Saddleworth North",
      "schools": 6,
      "fsmReportedSchools": 6,
      "pupils": 2858,
      "fsm": 809,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 653,
        "fsm": 54
      },
      "secondary": {
        "schools": 2,
        "pupils": 2205,
        "fsm": 755
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "144508",
          "schoolName": "Waterhead Academy",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 761,
          "fsm": 413,
          "fsmPct": 54.3,
          "fsmTaking": null
        },
        {
          "urn": "151361",
          "schoolName": "Saddleworth School",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1444,
          "fsm": 342,
          "fsmPct": 23.7,
          "fsmTaking": null
        },
        {
          "urn": "105693",
          "schoolName": "Christ Church CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 47,
          "fsm": 8,
          "fsmPct": 17.0,
          "fsmTaking": null
        },
        {
          "urn": "105669",
          "schoolName": "Delph Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 205,
          "fsm": 25,
          "fsmPct": 12.2,
          "fsmTaking": null
        },
        {
          "urn": "105665",
          "schoolName": "Diggle School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 169,
          "fsm": 12,
          "fsmPct": 7.1,
          "fsmTaking": null
        },
        {
          "urn": "152193",
          "schoolName": "Holy Trinity CofE Dobcross Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 232,
          "fsm": 9,
          "fsmPct": 3.9,
          "fsmTaking": null
        }
      ]
    },
    "E05014659": {
      "wardName": "Saddleworth South",
      "schools": 6,
      "fsmReportedSchools": 5,
      "pupils": 1080,
      "fsm": 79,
      "fsmTaking": 0,
      "primary": {
        "schools": 5,
        "pupils": 1080,
        "fsm": 79
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "105667",
          "schoolName": "Greenfield Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 347,
          "fsm": 39,
          "fsmPct": 11.2,
          "fsmTaking": null
        },
        {
          "urn": "105666",
          "schoolName": "Friezland Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 97,
          "fsm": 8,
          "fsmPct": 8.2,
          "fsmTaking": null
        },
        {
          "urn": "140589",
          "schoolName": "St Chad's Church of England Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 269,
          "fsm": 16,
          "fsmPct": 5.9,
          "fsmTaking": null
        },
        {
          "urn": "105723",
          "schoolName": "Greenfield St Mary's CofE School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 158,
          "fsm": 7,
          "fsmPct": 4.4,
          "fsmTaking": null
        },
        {
          "urn": "144000",
          "schoolName": "St Anne's CofE Lydgate Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 209,
          "fsm": 9,
          "fsmPct": 4.3,
          "fsmTaking": null
        }
      ]
    },
    "E05014660": {
      "wardName": "Saddleworth West & Lees",
      "schools": 6,
      "fsmReportedSchools": 6,
      "pupils": 1198,
      "fsm": 331,
      "fsmTaking": 0,
      "primary": {
        "schools": 6,
        "pupils": 1198,
        "fsm": 331
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "105700",
          "schoolName": "St Agnes CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 107,
          "fsm": 56,
          "fsmPct": 52.3,
          "fsmTaking": null
        },
        {
          "urn": "105714",
          "schoolName": "St Thomas' Leesfield CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 200,
          "fsm": 65,
          "fsmPct": 32.5,
          "fsmTaking": null
        },
        {
          "urn": "105670",
          "schoolName": "Knowsley Junior School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 216,
          "fsm": 70,
          "fsmPct": 32.4,
          "fsmTaking": null
        },
        {
          "urn": "150562",
          "schoolName": "Hey-with-Zion Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 281,
          "fsm": 62,
          "fsmPct": 22.1,
          "fsmTaking": null
        },
        {
          "urn": "149868",
          "schoolName": "St Edwards Roman Catholic Primary, a Voluntary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 244,
          "fsm": 52,
          "fsmPct": 21.3,
          "fsmTaking": null
        },
        {
          "urn": "105668",
          "schoolName": "Springhead Infant and Nursery School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 150,
          "fsm": 26,
          "fsmPct": 17.3,
          "fsmTaking": null
        }
      ]
    },
    "E05014661": {
      "wardName": "Shaw",
      "schools": 5,
      "fsmReportedSchools": 4,
      "pupils": 716,
      "fsm": 201,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 716,
        "fsm": 201
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "105710",
          "schoolName": "East Crompton St James CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 185,
          "fsm": 74,
          "fsmPct": 40.0,
          "fsmTaking": null
        },
        {
          "urn": "147368",
          "schoolName": "Beal Vale Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 202,
          "fsm": 69,
          "fsmPct": 34.2,
          "fsmTaking": null
        },
        {
          "urn": "142271",
          "schoolName": "East Crompton St George's CofE School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 122,
          "fsm": 37,
          "fsmPct": 30.3,
          "fsmTaking": null
        },
        {
          "urn": "105671",
          "schoolName": "Buckstones Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 207,
          "fsm": 21,
          "fsmPct": 10.1,
          "fsmTaking": null
        }
      ]
    },
    "E05014662": {
      "wardName": "St James'",
      "schools": 7,
      "fsmReportedSchools": 7,
      "pupils": 1851,
      "fsm": 805,
      "fsmTaking": 0,
      "primary": {
        "schools": 6,
        "pupils": 1783,
        "fsm": 756
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "134759",
          "schoolName": "Kingsland School",
          "phase": "other",
          "phaseLabel": "State-funded AP school",
          "pupils": 68,
          "fsm": 49,
          "fsmPct": 72.1,
          "fsmTaking": null
        },
        {
          "urn": "144507",
          "schoolName": "Willowpark Primary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 226,
          "fsm": 111,
          "fsmPct": 49.1,
          "fsmTaking": null
        },
        {
          "urn": "144025",
          "schoolName": "Woodlands Primary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 292,
          "fsm": 141,
          "fsmPct": 48.3,
          "fsmTaking": null
        },
        {
          "urn": "105695",
          "schoolName": "St Thomas Moorside CofE (VA) Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 223,
          "fsm": 107,
          "fsmPct": 48.0,
          "fsmTaking": null
        },
        {
          "urn": "142550",
          "schoolName": "Mayfield Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 413,
          "fsm": 194,
          "fsmPct": 47.0,
          "fsmTaking": null
        },
        {
          "urn": "136825",
          "schoolName": "St. Theresa's RC Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 186,
          "fsm": 83,
          "fsmPct": 44.6,
          "fsmTaking": null
        },
        {
          "urn": "136223",
          "schoolName": "Hodge Clough Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 443,
          "fsm": 120,
          "fsmPct": 27.1,
          "fsmTaking": null
        }
      ]
    },
    "E05014663": {
      "wardName": "St Mary's",
      "schools": 8,
      "fsmReportedSchools": 5,
      "pupils": 2577,
      "fsm": 1129,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 1228,
        "fsm": 423
      },
      "secondary": {
        "schools": 1,
        "pupils": 1349,
        "fsm": 706
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "105627",
          "schoolName": "Beever Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 221,
          "fsm": 138,
          "fsmPct": 62.4,
          "fsmTaking": null
        },
        {
          "urn": "145723",
          "schoolName": "Oasis Academy Leesbrook",
          "phase": "secondary",
          "phaseLabel": "State-funded secondary",
          "pupils": 1349,
          "fsm": 706,
          "fsmPct": 52.3,
          "fsmTaking": null
        },
        {
          "urn": "140100",
          "schoolName": "Roundthorn Primary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 245,
          "fsm": 72,
          "fsmPct": 29.4,
          "fsmTaking": null
        },
        {
          "urn": "140579",
          "schoolName": "Greenhill Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 524,
          "fsm": 148,
          "fsmPct": 28.2,
          "fsmTaking": null
        },
        {
          "urn": "105679",
          "schoolName": "Horton Mill Community Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 238,
          "fsm": 65,
          "fsmPct": 27.3,
          "fsmTaking": null
        }
      ]
    },
    "E05014664": {
      "wardName": "Waterhead",
      "schools": 4,
      "fsmReportedSchools": 4,
      "pupils": 1247,
      "fsm": 550,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 1247,
        "fsm": 550
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "146767",
          "schoolName": "Oasis Academy Clarksfield",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 461,
          "fsm": 238,
          "fsmPct": 51.6,
          "fsmTaking": null
        },
        {
          "urn": "148848",
          "schoolName": "Littlemoor Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 313,
          "fsm": 160,
          "fsmPct": 51.1,
          "fsmTaking": null
        },
        {
          "urn": "105725",
          "schoolName": "St Anne's RC Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 219,
          "fsm": 89,
          "fsmPct": 40.6,
          "fsmTaking": null
        },
        {
          "urn": "145537",
          "schoolName": "Greenacres Primary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 254,
          "fsm": 63,
          "fsmPct": 24.8,
          "fsmTaking": null
        }
      ]
    },
    "E05014665": {
      "wardName": "Werneth",
      "schools": 5,
      "fsmReportedSchools": 4,
      "pupils": 1533,
      "fsm": 569,
      "fsmTaking": 0,
      "primary": {
        "schools": 4,
        "pupils": 1533,
        "fsm": 569
      },
      "secondary": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "special_ap": {
        "schools": 0,
        "pupils": 0,
        "fsm": 0
      },
      "schoolList": [
        {
          "urn": "151455",
          "schoolName": "St Patrick's RC Primary School, a Voluntary Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 166,
          "fsm": 77,
          "fsmPct": 46.4,
          "fsmTaking": null
        },
        {
          "urn": "150014",
          "schoolName": "St Thomas CofE Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 491,
          "fsm": 190,
          "fsmPct": 38.7,
          "fsmTaking": null
        },
        {
          "urn": "140597",
          "schoolName": "Werneth Primary School",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 429,
          "fsm": 158,
          "fsmPct": 36.8,
          "fsmTaking": null
        },
        {
          "urn": "142425",
          "schoolName": "Freehold Community Academy",
          "phase": "primary",
          "phaseLabel": "State-funded primary",
          "pupils": 447,
          "fsm": 144,
          "fsmPct": 32.2,
          "fsmTaking": null
        }
      ]
    }
  }
};

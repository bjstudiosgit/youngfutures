/**
 * Static 2025 Oldham Population dataset reconciled from Demographics.xlsx.
 *
 * Schema:
 * - `wards`: keyed by official ONS 2023 ward_code; each 4-tuple holds
 *   [ages 10–15, ages 16–17, ages 18–21, ages 22–25] for all sexes (2025 modelled estimate,
 *   allocated from 2025 borough age-band totals using 2024 ward age profiles).
 * - `borough`: official 30 June 2025 ONS via Nomis mid-year population estimates for Oldham;
 *   each 19-element array holds [all ages, age 8, age 9, ..., age 25].
 *
 * No runtime API calls; all totals, combined bands, and district sums are derived in code.
 */

export const ONS_MID_2025_SOURCE_URL =
  'https://www.ons.gov.uk/releases/populationestimatesforenglandandwalesmid2025';

export type Model2025WardTuple = readonly [
  ages10to15: number,
  ages16to17: number,
  ages18to21: number,
  ages22to25: number,
];

export interface OldhamPopulation2025Data {
  readonly wards: Readonly<Record<string, Model2025WardTuple>>;
  readonly borough: {
    readonly All: readonly number[];
    readonly Female: readonly number[];
    readonly Male: readonly number[];
  };
}

export const OLDHAM_POPULATION_2025: OldhamPopulation2025Data = {
  wards: {
    E05014646: [1559, 517, 868, 838],
    E05014647: [1243, 412, 695, 703],
    E05014648: [846, 280, 436, 387],
    E05014649: [1000, 331, 661, 767],
    E05014650: [1844, 611, 1123, 1087],
    E05014651: [730, 242, 377, 349],
    E05014652: [698, 232, 454, 489],
    E05014653: [875, 290, 502, 532],
    E05014654: [1362, 451, 721, 654],
    E05014655: [1559, 517, 835, 795],
    E05014656: [792, 262, 432, 391],
    E05014657: [803, 266, 424, 419],
    E05014658: [709, 235, 351, 296],
    E05014659: [682, 226, 327, 286],
    E05014660: [724, 240, 429, 426],
    E05014661: [724, 240, 379, 397],
    E05014662: [1163, 386, 576, 556],
    E05014663: [1679, 556, 999, 986],
    E05014664: [1329, 441, 759, 735],
    E05014665: [1785, 591, 1012, 967],
  },
  borough: {
    All: [
      251915, 3534, 3578, 3714, 3571, 3730, 3561, 3694, 3836, 3643, 3683, 3526,
      3010, 3054, 2770, 2833, 3077, 3105, 3045,
    ],
    Female: [
      127889, 1700, 1689, 1862, 1814, 1819, 1803, 1851, 1917, 1786, 1832, 1710,
      1365, 1371, 1290, 1328, 1455, 1513, 1479,
    ],
    Male: [
      124026, 1834, 1889, 1852, 1757, 1911, 1758, 1843, 1919, 1857, 1851, 1816,
      1645, 1683, 1480, 1505, 1622, 1592, 1566,
    ],
  },
};

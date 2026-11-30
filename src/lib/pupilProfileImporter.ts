import { EDUCATION_PLACES } from '../data/educationPlacesData.ts';
import { getHeadcountsForSite } from '../data/educationHeadcountsData.ts';
import {
  DFE_SPC_CENSUS_DATE_ISO,
  DFE_SPC_CSV_URL,
  DFE_SPC_RELEASE_URL,
  OLDHAM_LA_CODE,
  type BroadEthnicityGroupId,
  type CensusBreakdownItem,
  type CensusCategoryRow,
  type CensusCell,
  type CensusCountAndPct,
  type OldhamPupilProfileDataset,
  type SchoolPupilProfile,
} from './pupilProfileTypes.ts';

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

/**
 * Parses a published DfE Explore Education Statistics cell while keeping
 * numeric, suppressed ('c'/'low'), unknown ('u'), and unavailable ('z'/'x'/':'/empty)
 * as distinct states.
 */
export function parseDfeCell(rawInput: string | undefined, isIndependentSchool = false): CensusCell {
  const raw = (rawInput ?? '').trim();
  if (raw === '') {
    return { status: 'unavailable', raw: '', reason: 'not published' };
  }
  const lower = raw.toLowerCase();
  if (lower === 'c' || lower === 'low' || lower === 'suppressed') {
    return { status: 'suppressed', raw };
  }
  if (lower === 'u' || lower === 'unknown') {
    return { status: 'unknown', raw };
  }
  if (lower === 'z') {
    return {
      status: 'unavailable',
      raw,
      reason: isIndependentSchool ? 'not collected for independent schools' : 'not applicable',
    };
  }
  if (lower === 'x' || lower === ':' || lower === 'n/a' || lower === 'na' || lower === '..') {
    return { status: 'unavailable', raw, reason: 'not available' };
  }
  const num = Number(raw);
  if (Number.isFinite(num)) {
    return { status: 'value', value: num };
  }
  return { status: 'unavailable', raw };
}

function sumCells(cells: CensusCell[], isIndependentSchool: boolean): CensusCell {
  let sum = 0;
  let hasValue = false;
  let hasSuppressed = false;
  let hasUnknown = false;
  let firstUnavailable: CensusCell | null = null;

  for (const c of cells) {
    if (c.status === 'value') {
      sum += c.value;
      hasValue = true;
    } else if (c.status === 'suppressed') {
      hasSuppressed = true;
    } else if (c.status === 'unknown') {
      hasUnknown = true;
    } else if (!firstUnavailable) {
      firstUnavailable = c;
    }
  }

  if (hasSuppressed) return { status: 'suppressed', raw: 'c' };
  if (hasValue && !firstUnavailable && !hasUnknown) return { status: 'value', value: sum };
  if (hasUnknown) return { status: 'unknown', raw: 'u' };
  if (firstUnavailable) return firstUnavailable;
  return {
    status: 'unavailable',
    raw: 'z',
    reason: isIndependentSchool ? 'not collected for independent schools' : 'not applicable',
  };
}

const YEAR_GROUP_SPECS: ReadonlyArray<{ code: string; label: string; suffix: string }> = [
  { code: 'E1', label: 'Early 1', suffix: 'Early 1' },
  { code: 'E2', label: 'Early 2', suffix: 'Early 2' },
  { code: 'N1', label: 'Nursery 1', suffix: 'Nursery 1' },
  { code: 'N2', label: 'Nursery 2', suffix: 'Nursery 2' },
  { code: 'R', label: 'Reception', suffix: 'Reception' },
  { code: 'Y1', label: 'Year 1', suffix: 'Year group 1' },
  { code: 'Y2', label: 'Year 2', suffix: 'Year group 2' },
  { code: 'Y3', label: 'Year 3', suffix: 'Year group 3' },
  { code: 'Y4', label: 'Year 4', suffix: 'Year group 4' },
  { code: 'Y5', label: 'Year 5', suffix: 'Year group 5' },
  { code: 'Y6', label: 'Year 6', suffix: 'Year group 6' },
  { code: 'Y7', label: 'Year 7', suffix: 'Year group 7' },
  { code: 'Y8', label: 'Year 8', suffix: 'Year group 8' },
  { code: 'Y9', label: 'Year 9', suffix: 'Year group 9' },
  { code: 'Y10', label: 'Year 10', suffix: 'Year group 10' },
  { code: 'Y11', label: 'Year 11', suffix: 'Year group 11' },
  { code: 'Y12', label: 'Year 12', suffix: 'Year group 12' },
  { code: 'Y13', label: 'Year 13', suffix: 'Year group 13' },
  { code: 'Y14', label: 'Year 14', suffix: 'Year group 14' },
  { code: 'NF', label: 'Not followed', suffix: 'Year group Not followed' },
];

const ETHNICITY_SPECS: ReadonlyArray<{
  code: string;
  label: string;
  broadGroup: BroadEthnicityGroupId;
  countCol: string;
  pctCol: string;
}> = [
  {
    code: 'WBRI',
    label: 'White British',
    broadGroup: 'white',
    countCol: 'number of pupils classified as white British ethnic origin',
    pctCol: '% of pupils classified as white British ethnic origin',
  },
  {
    code: 'WIRI',
    label: 'Irish',
    broadGroup: 'white',
    countCol: 'number of pupils classified as Irish ethnic origin',
    pctCol: '% of pupils classified as Irish ethnic origin',
  },
  {
    code: 'WIRT',
    label: 'Traveller of Irish heritage',
    broadGroup: 'white',
    countCol: 'number of pupils classified as traveller of Irish heritage ethnic origin',
    pctCol: '% of pupils classified as traveller of Irish heritage ethnic origin',
  },
  {
    code: 'WROM',
    label: 'Gypsy / Roma',
    broadGroup: 'white',
    countCol: 'number of pupils classified as Gypsy/Roma ethnic origin',
    pctCol: '% of pupils classified as Gypsy/Roma ethnic origin',
  },
  {
    code: 'WOTH',
    label: 'Any other white background',
    broadGroup: 'white',
    countCol: 'number of pupils classified as any other white background ethnic origin',
    pctCol: '% of pupils classified as any other white background ethnic origin',
  },
  {
    code: 'MWBC',
    label: 'White and Black Caribbean',
    broadGroup: 'mixed',
    countCol: 'number of pupils classified as white and black Caribbean ethnic origin',
    pctCol: '% of pupils classified as white and black Caribbean ethnic origin',
  },
  {
    code: 'MWBA',
    label: 'White and Black African',
    broadGroup: 'mixed',
    countCol: 'number of pupils classified as white and black African ethnic origin',
    pctCol: '% of pupils classified as white and black African ethnic origin',
  },
  {
    code: 'MWAS',
    label: 'White and Asian',
    broadGroup: 'mixed',
    countCol: 'number of pupils classified as white and Asian ethnic origin',
    pctCol: '% of pupils classified as white and Asian ethnic origin',
  },
  {
    code: 'MOTH',
    label: 'Any other mixed background',
    broadGroup: 'mixed',
    countCol: 'number of pupils classified as any other mixed background ethnic origin',
    pctCol: '% of pupils classified as any other mixed background ethnic origin',
  },
  {
    code: 'AIND',
    label: 'Indian',
    broadGroup: 'asian',
    countCol: 'number of pupils classified as Indian ethnic origin',
    pctCol: '% of pupils classified as Indian ethnic origin',
  },
  {
    code: 'APKN',
    label: 'Pakistani',
    broadGroup: 'asian',
    countCol: 'number of pupils classified as Pakistani ethnic origin',
    pctCol: '% of pupils classified as Pakistani ethnic origin',
  },
  {
    code: 'ABAN',
    label: 'Bangladeshi',
    broadGroup: 'asian',
    countCol: 'number of pupils classified as Bangladeshi ethnic origin',
    pctCol: '% of pupils classified as Bangladeshi ethnic origin',
  },
  {
    code: 'CHNE',
    label: 'Chinese',
    broadGroup: 'asian',
    countCol: 'number of pupils classified as Chinese ethnic origin',
    pctCol: '% of pupils classified as Chinese ethnic origin',
  },
  {
    code: 'AOTH',
    label: 'Any other Asian background',
    broadGroup: 'asian',
    countCol: 'number of pupils classified as any other Asian background ethnic origin',
    pctCol: '% of pupils classified as any other Asian background ethnic origin',
  },
  {
    code: 'BCRB',
    label: 'Caribbean',
    broadGroup: 'black',
    countCol: 'number of pupils classified as Caribbean ethnic origin',
    pctCol: '% of pupils classified as Caribbean ethnic origin',
  },
  {
    code: 'BAFR',
    label: 'African',
    broadGroup: 'black',
    countCol: 'number of pupils classified as African ethnic origin',
    pctCol: '% of pupils classified as African ethnic origin',
  },
  {
    code: 'BOTH',
    label: 'Any other Black background',
    broadGroup: 'black',
    countCol: 'number of pupils classified as any other black background ethnic origin',
    pctCol: '% of pupils classified as any other black background ethnic origin',
  },
  {
    code: 'OOTH',
    label: 'Any other ethnic group',
    broadGroup: 'other',
    countCol: 'number of pupils classified as any other ethnic group ethnic origin',
    pctCol: '% of pupils classified as any other ethnic group ethnic origin',
  },
  {
    code: 'UNCL',
    label: 'Unclassified (unknown)',
    broadGroup: 'unclassified',
    countCol: 'number of pupils unclassified',
    pctCol: '% of pupils unclassified',
  },
];

/**
 * Reusable parser for DfE "School level underlying data 2026" CSV.
 * Filters strictly to Oldham (new_la_code === E08000004), preserves DfE symbols,
 * joins by exact URN to existing Oldham education records, and reconciles pupils on roll.
 */
export function buildOldhamPupilProfileDataset(
  csvText: string,
  options?: { sourceName?: string }
): OldhamPupilProfileDataset {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/);
  if (lines.length < 2) {
    throw new Error('CSV file is empty or missing data rows.');
  }

  const headerLine = lines[0];
  const headers = parseCsvLine(headerLine);
  const colIdx = new Map<string, number>();
  headers.forEach((h, i) => colIdx.set(h.trim(), i));

  const laCodeCol = colIdx.get('new_la_code') ?? colIdx.get('la_code');
  const urnCol = colIdx.get('urn');
  if (laCodeCol === undefined || urnCol === undefined) {
    throw new Error(
      'CSV does not appear to be DfE School level underlying data (missing new_la_code or urn column).'
    );
  }

  const getCol = (cols: string[], name: string): string => {
    const idx = colIdx.get(name);
    return idx !== undefined ? (cols[idx] ?? '') : '';
  };

  const getCountAndPct = (
    cols: string[],
    countCol: string,
    pctCol: string,
    isInd: boolean
  ): CensusCountAndPct => ({
    count: parseDfeCell(getCol(cols, countCol), isInd),
    pct: parseDfeCell(getCol(cols, pctCol), isInd),
  });

  const placeByUrn = new Map<string, (typeof EDUCATION_PLACES)[number]>();
  for (const place of EDUCATION_PLACES) {
    if (place.urn) {
      placeByUrn.set(place.urn.trim(), place);
    }
  }

  const profilesByUrn: Record<string, SchoolPupilProfile> = {};
  const unmatchedSourceUrns: OldhamPupilProfileDataset['meta']['unmatchedSourceUrns'] = [];
  const partialDataMatchedUrns: string[] = [];
  const reconciledRollMismatches: OldhamPupilProfileDataset['meta']['reconciledRollMismatches'] = [];
  let totalOldhamSourceRows = 0;
  let matchedEducationSites = 0;
  let fsmNumericMatchedCount = 0;
  let reconciledRollExactMatches = 0;
  let detectedTimePeriod = '202526';
  let detectedLaName = 'Oldham';

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || !line.includes(OLDHAM_LA_CODE)) continue;
    const cols = parseCsvLine(line);
    if ((cols[laCodeCol] ?? '').trim() !== OLDHAM_LA_CODE) continue;

    totalOldhamSourceRows++;
    const urn = (cols[urnCol] ?? '').trim();
    if (!urn) continue;

    const timePeriod = getCol(cols, 'time_period').trim() || '202526';
    const laName = getCol(cols, 'la_name').trim() || 'Oldham';
    detectedTimePeriod = timePeriod;
    detectedLaName = laName;

    const phaseTypeGrouping = getCol(cols, 'phase_type_grouping').trim();
    const isIndependentSchool = phaseTypeGrouping.toLowerCase().includes('independent');
    const schoolName = getCol(cols, 'school_name').trim();

    const headcount = parseDfeCell(getCol(cols, 'headcount of pupils'), isIndependentSchool);
    const fullTimePupils = parseDfeCell(getCol(cols, 'full-time pupils'), isIndependentSchool);
    const partTimePupils = parseDfeCell(getCol(cols, 'part-time pupils'), isIndependentSchool);
    const ftePupils = parseDfeCell(getCol(cols, 'fte pupils'), isIndependentSchool);

    const female = parseDfeCell(getCol(cols, 'headcount total female'), isIndependentSchool);
    const male = parseDfeCell(getCol(cols, 'headcount total male'), isIndependentSchool);

    // Year groups (sum PT/FT female/male for each NC year group)
    const ygItems: CensusBreakdownItem[] = [];
    let ygHasNumeric = false;
    let ygReason: string | undefined;
    for (const spec of YEAR_GROUP_SPECS) {
      const cells = [
        parseDfeCell(getCol(cols, `part-time female ${spec.suffix}`), isIndependentSchool),
        parseDfeCell(getCol(cols, `full-time female ${spec.suffix}`), isIndependentSchool),
        parseDfeCell(getCol(cols, `part-time male ${spec.suffix}`), isIndependentSchool),
        parseDfeCell(getCol(cols, `full-time male ${spec.suffix}`), isIndependentSchool),
      ];
      const total = sumCells(cells, isIndependentSchool);
      if (total.status === 'value') {
        ygHasNumeric = true;
        if (total.value > 0) {
          ygItems.push({ code: spec.code, label: spec.label, count: total });
        }
      } else if (total.status === 'unavailable' && !ygReason) {
        ygReason = total.reason;
      }
    }

    // Single-year age breakdown (ages 0 to 19+)
    const ageItems: CensusBreakdownItem[] = [];
    let ageHasNumeric = false;
    let ageReason: string | undefined;
    for (let age = 0; age <= 19; age++) {
      const cells = [
        parseDfeCell(getCol(cols, `part-time female aged ${age}`), isIndependentSchool),
        parseDfeCell(getCol(cols, `full-time female aged ${age}`), isIndependentSchool),
        parseDfeCell(getCol(cols, `part-time male aged ${age}`), isIndependentSchool),
        parseDfeCell(getCol(cols, `full-time male aged ${age}`), isIndependentSchool),
      ];
      const total = sumCells(cells, isIndependentSchool);
      if (total.status === 'value') {
        ageHasNumeric = true;
        if (total.value > 0) {
          ageItems.push({
            code: `A${age}`,
            label: age === 19 ? 'Age 19+' : `Age ${age}`,
            count: total,
          });
        }
      } else if (total.status === 'unavailable' && !ageReason) {
        ageReason = total.reason;
      }
    }

    const fsm = {
      eligible: getCountAndPct(
        cols,
        'number of pupils known to be eligible for free school meals',
        '% of pupils known to be eligible for free school meals',
        isIndependentSchool
      ),
      takingOnCensusDay: getCountAndPct(
        cols,
        'number of FSM eligible pupils taking a free school meal on census day',
        '% of FSM eligible pupils taking free school meals',
        isIndependentSchool
      ),
      performanceTablesDenominator: parseDfeCell(
        getCol(cols, 'Number of pupils (used for FSM calculation in Performance Tables)'),
        isIndependentSchool
      ),
      performanceTablesEligible: getCountAndPct(
        cols,
        'number of pupils known to be eligible for free school meals (Performance Tables)',
        '% of pupils known to be eligible for free school meals (Performance Tables)',
        isIndependentSchool
      ),
    };

    const firstLanguage = {
      english: getCountAndPct(
        cols,
        'number of pupils whose first language is known or believed to be English',
        '% of pupils whose first language is known or believed to be English',
        isIndependentSchool
      ),
      otherThanEnglish: getCountAndPct(
        cols,
        'number of pupils whose first language is known or believed to be other than English',
        '% of pupils whose first language is known or believed to be other than English',
        isIndependentSchool
      ),
      unclassified: getCountAndPct(
        cols,
        'number of pupils whose first language is unclassified',
        '% of pupils whose first language is unclassified',
        isIndependentSchool
      ),
    };

    const ethnicityCategories: CensusCategoryRow[] = ETHNICITY_SPECS.map((spec) => ({
      code: spec.code,
      label: spec.label,
      broadGroup: spec.broadGroup,
      count: parseDfeCell(getCol(cols, spec.countCol), isIndependentSchool),
      pct: parseDfeCell(getCol(cols, spec.pctCol), isIndependentSchool),
    }));

    const youngCarers = getCountAndPct(
      cols,
      'number of pupils who are a young carer',
      '% of pupils who are a young carer',
      isIndependentSchool
    );

    const compulsorySchoolAgeRounded = parseDfeCell(
      getCol(cols, 'number of pupils of compulsory school age and above (rounded)'),
      isIndependentSchool
    );

    const partialDomains: string[] = [];
    if (!ygHasNumeric) partialDomains.push('Year groups');
    if (!ageHasNumeric) partialDomains.push('Ages');
    if (female.status !== 'value' || male.status !== 'value') partialDomains.push('Sex');
    if (fsm.eligible.count.status !== 'value' || fsm.eligible.pct.status !== 'value') {
      partialDomains.push('Free school meals');
    }
    if (firstLanguage.english.count.status !== 'value') {
      partialDomains.push('First language');
    }
    if (ethnicityCategories.every((c) => c.count.status !== 'value')) {
      partialDomains.push('Ethnicity');
    }
    if (youngCarers.count.status !== 'value' || youngCarers.pct.status !== 'value') {
      partialDomains.push('Young carers');
    }

    const profile: SchoolPupilProfile = {
      urn,
      laestab: getCol(cols, 'laestab').trim(),
      schoolName,
      phaseTypeGrouping,
      typeOfEstablishment: getCol(cols, 'typeofestablishment_name').trim(),
      sexOfSchool: getCol(cols, 'sex_of_school_description').trim(),
      timePeriod,
      censusDate: DFE_SPC_CENSUS_DATE_ISO,
      headcount,
      fullTimePupils,
      partTimePupils,
      ftePupils,
      sex: { female, male },
      yearGroups: {
        available: ygHasNumeric,
        unavailableReason: ygHasNumeric ? undefined : ygReason,
        items: ygItems,
      },
      ages: {
        available: ageHasNumeric,
        unavailableReason: ageHasNumeric ? undefined : ageReason,
        items: ageItems,
      },
      fsm,
      firstLanguage,
      ethnicity: { categories: ethnicityCategories },
      youngCarers,
      compulsorySchoolAgeRounded,
      hasPartialData: partialDomains.length > 0,
      partialDomains,
    };

    profilesByUrn[urn] = profile;

    const matchedPlace = placeByUrn.get(urn);
    if (matchedPlace) {
      matchedEducationSites++;
      if (fsm.eligible.pct.status === 'value') {
        fsmNumericMatchedCount++;
      }
      if (profile.hasPartialData) {
        partialDataMatchedUrns.push(urn);
      }

      // Reconcile against existing pupils_on_roll figure in educationHeadcountsData
      if (headcount.status === 'value') {
        const existingRoll = getHeadcountsForSite(matchedPlace.siteId).find(
          (row) => row.metric === 'pupils_on_roll'
        );
        if (existingRoll) {
          if (existingRoll.value === headcount.value) {
            reconciledRollExactMatches++;
          } else {
            reconciledRollMismatches.push({
              urn,
              schoolName: matchedPlace.name,
              existingRoll: existingRoll.value,
              censusRoll: headcount.value,
            });
          }
        }
      }
    } else {
      unmatchedSourceUrns.push({
        urn,
        schoolName,
        phaseTypeGrouping,
        headcount: headcount.status === 'value' ? headcount.value : null,
      });
    }
  }

  if (totalOldhamSourceRows === 0) {
    throw new Error(
      `No rows found for Oldham (${OLDHAM_LA_CODE}) in the supplied school census CSV.`
    );
  }

  return {
    meta: {
      importedAt: new Date().toISOString(),
      sourceName: options?.sourceName ?? 'DfE School level underlying data 2026 (SPC 2025–26)',
      sourceReleaseUrl: DFE_SPC_RELEASE_URL,
      sourceCsvUrl: DFE_SPC_CSV_URL,
      laCode: OLDHAM_LA_CODE,
      laName: detectedLaName,
      timePeriod: detectedTimePeriod,
      censusDate: DFE_SPC_CENSUS_DATE_ISO,
      totalOldhamSourceRows,
      matchedEducationSites,
      unmatchedSourceUrns,
      partialDataMatchedUrns,
      fsmNumericMatchedCount,
      reconciledRollExactMatches,
      reconciledRollMismatches,
    },
    profilesByUrn,
  };
}

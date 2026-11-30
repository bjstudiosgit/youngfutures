import {
  AGE_BAND_MAP,
  type AgeBandId,
  type GeographyMode,
  type MetricMode,
  type SexFilter,
} from './populationMetrics';
import {
  MODEL_2025_AGE_BAND_MAP,
  type Model2025AgeBandId,
} from './population2025Metrics';
import type { DeprivationMeasureId } from './deprivationMetrics';
import type { DeprivationThresholdId } from './populationDeprivation';
import {
  ETHNICITY_AGE_BAND_MAP,
  ETHNICITY_OPTION_MAP,
  type EthnicityAgeBandId,
  type EthnicityGroupId,
  type EthnicityMapView,
} from './ethnicity2021Metrics';
import type { LowIncomeMeasureId } from './lowIncome2025Metrics';
import type {
  EducationCoverageColorMode,
  EducationCoverageRadius,
} from '../components/EducationCoverageOverlay';
import type {
  PupilsHeatmapMetric,
  PupilsHeatmapRadius,
} from '../components/PupilsHeatmapOverlay';
import type { EducationPinColorMode } from './pupilProfileTypes';
import type { ExclusionsPeriodId, NeetPeriodId } from './educationPackTypes';
import type {
  ExclusionsHeatmapMetric,
  ExclusionsHeatmapRadius,
} from '../components/ExclusionsOverlay';

export const LAYER_PREFS_STORAGE_KEY = 'oldham_young_futures_layers_v1';

export type BasemapMode = 'map' | 'satellite' | 'clean';

export interface LayerPreferences {
  wardsVisible: boolean;
  /** 5 Oldham districts (North, East, South, West, Central) shaded in distinct colours */
  districtsVisible: boolean;
  /** Only one population vintage can be active at a time */
  population2025Visible: boolean;
  population2024Visible: boolean;
  deprivationVisible: boolean;
  ethnicityVisible: boolean;
  lowIncomeVisible: boolean;
  /** Ward-level 16–17 NEET layer (June 2026 / June 2024; overlayable on travel-time heat map) */
  neetVisible: boolean;
  neetPeriod: NeetPeriodId;
  /** Adjustable ward fill opacity (0 to 0.8) for NEET overlay alongside transport access heat map */
  neetFillOpacity: number;
  /** Independent Suspensions and exclusions heat map layer */
  exclusionsVisible: boolean;
  /** School & borough exclusions reporting period (defaults to full 2024/25 academic year) */
  exclusionsPeriod: ExclusionsPeriodId;
  /** Heat map weighting measure (suspension events, suspension rate %, 1+ susp pupils, or perm exclusions) */
  exclusionsHeatmapMetric: ExclusionsHeatmapMetric;
  /** Heat map Gaussian spread radius (500 m, 800 m, or 1.2 km) */
  exclusionsHeatmapRadius: ExclusionsHeatmapRadius;
  /** Optional compact clickable school anchor dots over the heat map */
  exclusionsShowSchoolDots: boolean;
  asylumVisible: boolean;
  existingOfferVisible: boolean;
  /** Weekly activities & sessions timetable and per-session round-trip check */
  activitiesAccessVisible: boolean;
  /** Independent 4-state 250 m Activity Access Gap Map overlay */
  activityGapMapVisible: boolean;
  /** Verified public health services layer (GP surgeries, health centres, CAMHS, sexual health & recovery) */
  healthServicesVisible: boolean;
  educationPlacesVisible: boolean;
  /** Education places map pin colouring ('category' = by phase/type, 'fsm' = Free school meal eligibility %) */
  educationPinColorMode: EducationPinColorMode;
  /** Education places coverage colour zones (proximity guide around matching sites) */
  educationCoverageVisible: boolean;
  educationCoverageRadius: EducationCoverageRadius;
  educationCoverageColorMode: EducationCoverageColorMode;
  /** Pupils heat map overlay weighted by published institutional headcounts / capacity */
  pupilsHeatmapVisible: boolean;
  pupilsHeatmapMetric: PupilsHeatmapMetric;
  pupilsHeatmapRadius: PupilsHeatmapRadius;
  /** Public transport layers (4 independent switches) */
  busStopsVisible: boolean;
  busRoutesVisible: boolean;
  tramStopsVisible: boolean;
  tramRoutesVisible: boolean;
  /** Public transport access travel-time heat map */
  publicTransportAccessVisible: boolean;
  /** Timetable simulation playback (estimated vehicle positions from scheduled GTFS feed) */
  timetableSimVisible: boolean;
  /** Google Maps basemap display mode ('clean' strips all Google POIs, transit & map labels) */
  basemapMode: BasemapMode;
  /** Independent saved filters for Population (2024 ONS) */
  geography: GeographyMode;
  ageBand: AgeBandId;
  sex: SexFilter;
  metric: MetricMode;
  /** Independent saved filters for Population (2025 model) */
  geography2025: GeographyMode;
  ageBand2025: Model2025AgeBandId;
  metric2025: MetricMode;
  /** Deprivation filters */
  deprivationMeasure: DeprivationMeasureId;
  deprivationThreshold: DeprivationThresholdId;
  /** Ethnicity (Census 2021 RM032) filters */
  ethnicityView: EthnicityMapView;
  ethnicityGroup: EthnicityGroupId;
  ethnicityAgeBand: EthnicityAgeBandId;
  ethnicitySex: SexFilter;
  ethnicityGeography: GeographyMode;
  ethnicityMetric: MetricMode;
  /** Children in low-income families (DWP FYE 2025) filters */
  lowIncomeMeasure: LowIncomeMeasureId;
  lowIncomeGeography: GeographyMode;
  lowIncomeMetric: MetricMode;
}

export const DEFAULT_LAYER_PREFERENCES: LayerPreferences = {
  wardsVisible: true,
  districtsVisible: false,
  population2025Visible: true,
  population2024Visible: false,
  deprivationVisible: true,
  ethnicityVisible: false,
  lowIncomeVisible: false,
  neetVisible: false,
  neetPeriod: 'june_2026',
  neetFillOpacity: 0.35,
  exclusionsVisible: false,
  exclusionsPeriod: 'full_2024_25',
  exclusionsHeatmapMetric: 'suspensions',
  exclusionsHeatmapRadius: 800,
  exclusionsShowSchoolDots: true,
  asylumVisible: true,
  existingOfferVisible: false,
  activitiesAccessVisible: false,
  activityGapMapVisible: false,
  healthServicesVisible: false,
  educationPlacesVisible: false,
  educationPinColorMode: 'category',
  educationCoverageVisible: false,
  educationCoverageRadius: 800,
  educationCoverageColorMode: 'category',
  pupilsHeatmapVisible: false,
  pupilsHeatmapMetric: 'pupils_on_roll',
  pupilsHeatmapRadius: 800,
  busStopsVisible: false,
  busRoutesVisible: false,
  tramStopsVisible: false,
  tramRoutesVisible: false,
  publicTransportAccessVisible: false,
  timetableSimVisible: false,
  basemapMode: 'map',
  geography: 'wards',
  ageBand: '8-25',
  sex: 'all',
  metric: 'share',
  geography2025: 'wards',
  ageBand2025: '10-25',
  metric2025: 'count',
  deprivationMeasure: 'idaci',
  deprivationThreshold: 'decile1',
  ethnicityView: 'composition',
  ethnicityGroup: 'asian',
  ethnicityAgeBand: 'age-1',
  ethnicitySex: 'all',
  ethnicityGeography: 'wards',
  ethnicityMetric: 'share',
  lowIncomeMeasure: 'bhc_relative',
  lowIncomeGeography: 'wards',
  lowIncomeMetric: 'count',
};

function isGeographyMode(v: unknown): v is GeographyMode {
  return v === 'wards' || v === 'districts';
}

function isSexFilter(v: unknown): v is SexFilter {
  return v === 'all' || v === 'female' || v === 'male';
}

function isMetricMode(v: unknown): v is MetricMode {
  return v === 'share' || v === 'count';
}

function isAgeBandId(v: unknown): v is AgeBandId {
  return typeof v === 'string' && v in AGE_BAND_MAP;
}

function isModel2025AgeBandId(v: unknown): v is Model2025AgeBandId {
  return typeof v === 'string' && v in MODEL_2025_AGE_BAND_MAP;
}

function isDeprivationMeasureId(v: unknown): v is DeprivationMeasureId {
  return v === 'imd' || v === 'idaci';
}

function isDeprivationThresholdId(v: unknown): v is DeprivationThresholdId {
  return v === 'decile1' || v === 'decile1_2';
}

function isEthnicityMapView(v: unknown): v is EthnicityMapView {
  return v === 'composition' || v === 'group' || v === 'diversity';
}

function isEthnicityGroupId(v: unknown): v is EthnicityGroupId {
  return typeof v === 'string' && v in ETHNICITY_OPTION_MAP;
}

function isEthnicityAgeBandId(v: unknown): v is EthnicityAgeBandId {
  return typeof v === 'string' && v in ETHNICITY_AGE_BAND_MAP;
}

function isLowIncomeMeasureId(v: unknown): v is LowIncomeMeasureId {
  return v === 'bhc_relative' || v === 'ahc_relative';
}

function isEducationCoverageRadius(v: unknown): v is EducationCoverageRadius {
  return v === 400 || v === 800 || v === 1200 || v === 2000;
}

function isEducationCoverageColorMode(v: unknown): v is EducationCoverageColorMode {
  return v === 'uniform' || v === 'category';
}

function isPupilsHeatmapMetric(v: unknown): v is PupilsHeatmapMetric {
  return v === 'pupils_on_roll' || v === 'published_capacity' || v === 'rolls_and_colleges';
}

function isPupilsHeatmapRadius(v: unknown): v is PupilsHeatmapRadius {
  return v === 500 || v === 800 || v === 1200;
}

function isBasemapMode(v: unknown): v is BasemapMode {
  return v === 'map' || v === 'satellite' || v === 'clean';
}

function isEducationPinColorMode(v: unknown): v is EducationPinColorMode {
  return v === 'category' || v === 'fsm';
}

function isNeetPeriodId(v: unknown): v is NeetPeriodId {
  return v === 'june_2026' || v === 'june_2024';
}

function isExclusionsPeriodId(v: unknown): v is ExclusionsPeriodId {
  return v === 'full_2024_25' || v === 'autumn_2024_25' || v === 'autumn_2025_26';
}

function isExclusionsHeatmapMetric(v: unknown): v is ExclusionsHeatmapMetric {
  return (
    v === 'suspensions' ||
    v === 'suspensions_rate' ||
    v === 'pupils_one_plus_susp' ||
    v === 'perm_exclusions'
  );
}

function isExclusionsHeatmapRadius(v: unknown): v is ExclusionsHeatmapRadius {
  return v === 500 || v === 800 || v === 1200;
}

function clampNeetFillOpacity(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    return DEFAULT_LAYER_PREFERENCES.neetFillOpacity;
  }
  return Math.max(0, Math.min(0.8, Math.round(v * 100) / 100));
}

export function loadLayerPreferences(): LayerPreferences {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_LAYER_PREFERENCES };
  }
  try {
    const raw = window.localStorage.getItem(LAYER_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_LAYER_PREFERENCES };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_LAYER_PREFERENCES };
    }
    const obj = parsed as Record<string, unknown>;

    // Resolve mutually exclusive population vintage visibility (supporting legacy `populationVisible`)
    const hasNewPopKeys =
      typeof obj.population2025Visible === 'boolean' ||
      typeof obj.population2024Visible === 'boolean';

    let population2025Visible = DEFAULT_LAYER_PREFERENCES.population2025Visible;
    let population2024Visible = DEFAULT_LAYER_PREFERENCES.population2024Visible;

    if (hasNewPopKeys) {
      population2025Visible =
        typeof obj.population2025Visible === 'boolean'
          ? obj.population2025Visible
          : false;
      population2024Visible =
        typeof obj.population2024Visible === 'boolean'
          ? obj.population2024Visible
          : false;
      if (population2025Visible && population2024Visible) {
        population2024Visible = false;
      }
    } else if (typeof obj.populationVisible === 'boolean') {
      // Preserve legacy user preference cleanly
      population2025Visible = obj.populationVisible;
      population2024Visible = false;
    }

    return {
      wardsVisible:
        typeof obj.wardsVisible === 'boolean'
          ? obj.wardsVisible
          : DEFAULT_LAYER_PREFERENCES.wardsVisible,
      districtsVisible:
        typeof obj.districtsVisible === 'boolean'
          ? obj.districtsVisible
          : DEFAULT_LAYER_PREFERENCES.districtsVisible,
      population2025Visible,
      population2024Visible,
      deprivationVisible:
        typeof obj.deprivationVisible === 'boolean'
          ? obj.deprivationVisible
          : DEFAULT_LAYER_PREFERENCES.deprivationVisible,
      ethnicityVisible:
        typeof obj.ethnicityVisible === 'boolean' ? obj.ethnicityVisible : false,
      lowIncomeVisible:
        typeof obj.lowIncomeVisible === 'boolean' ? obj.lowIncomeVisible : false,
      neetVisible:
        typeof obj.neetVisible === 'boolean' ? obj.neetVisible : false,
      neetPeriod: isNeetPeriodId(obj.neetPeriod)
        ? obj.neetPeriod
        : DEFAULT_LAYER_PREFERENCES.neetPeriod,
      neetFillOpacity: clampNeetFillOpacity(obj.neetFillOpacity),
      exclusionsVisible:
        typeof obj.exclusionsVisible === 'boolean' ? obj.exclusionsVisible : false,
      exclusionsPeriod: isExclusionsPeriodId(obj.exclusionsPeriod)
        ? obj.exclusionsPeriod
        : DEFAULT_LAYER_PREFERENCES.exclusionsPeriod,
      exclusionsHeatmapMetric: isExclusionsHeatmapMetric(obj.exclusionsHeatmapMetric)
        ? obj.exclusionsHeatmapMetric
        : DEFAULT_LAYER_PREFERENCES.exclusionsHeatmapMetric,
      exclusionsHeatmapRadius: isExclusionsHeatmapRadius(obj.exclusionsHeatmapRadius)
        ? obj.exclusionsHeatmapRadius
        : DEFAULT_LAYER_PREFERENCES.exclusionsHeatmapRadius,
      exclusionsShowSchoolDots:
        typeof obj.exclusionsShowSchoolDots === 'boolean'
          ? obj.exclusionsShowSchoolDots
          : DEFAULT_LAYER_PREFERENCES.exclusionsShowSchoolDots,
      asylumVisible:
        typeof obj.asylumVisible === 'boolean'
          ? obj.asylumVisible
          : DEFAULT_LAYER_PREFERENCES.asylumVisible,
      existingOfferVisible:
        typeof obj.existingOfferVisible === 'boolean'
          ? obj.existingOfferVisible
          : false,
      activitiesAccessVisible:
        typeof obj.activitiesAccessVisible === 'boolean'
          ? obj.activitiesAccessVisible
          : false,
      activityGapMapVisible:
        typeof obj.activityGapMapVisible === 'boolean'
          ? obj.activityGapMapVisible
          : false,
      healthServicesVisible:
        typeof obj.healthServicesVisible === 'boolean'
          ? obj.healthServicesVisible
          : false,
      educationPlacesVisible:
        typeof obj.educationPlacesVisible === 'boolean'
          ? obj.educationPlacesVisible
          : false,
      educationPinColorMode: isEducationPinColorMode(obj.educationPinColorMode)
        ? obj.educationPinColorMode
        : DEFAULT_LAYER_PREFERENCES.educationPinColorMode,
      educationCoverageVisible:
        obj.educationCoverageIndependent === true
          ? typeof obj.educationCoverageVisible === 'boolean'
            ? obj.educationCoverageVisible
            : false
          : typeof obj.educationPlacesVisible === 'boolean' &&
              obj.educationPlacesVisible &&
              obj.educationCoverageVisible !== false
            ? true
            : false,
      educationCoverageRadius: isEducationCoverageRadius(obj.educationCoverageRadius)
        ? obj.educationCoverageRadius
        : DEFAULT_LAYER_PREFERENCES.educationCoverageRadius,
      educationCoverageColorMode:
        obj.educationCoverageCategoryDefault === true &&
        isEducationCoverageColorMode(obj.educationCoverageColorMode)
          ? obj.educationCoverageColorMode
          : DEFAULT_LAYER_PREFERENCES.educationCoverageColorMode,
      pupilsHeatmapVisible:
        typeof obj.pupilsHeatmapVisible === 'boolean' ? obj.pupilsHeatmapVisible : false,
      pupilsHeatmapMetric: isPupilsHeatmapMetric(obj.pupilsHeatmapMetric)
        ? obj.pupilsHeatmapMetric
        : DEFAULT_LAYER_PREFERENCES.pupilsHeatmapMetric,
      pupilsHeatmapRadius: isPupilsHeatmapRadius(obj.pupilsHeatmapRadius)
        ? obj.pupilsHeatmapRadius
        : DEFAULT_LAYER_PREFERENCES.pupilsHeatmapRadius,
      busStopsVisible:
        typeof obj.busStopsVisible === 'boolean' ? obj.busStopsVisible : false,
      busRoutesVisible:
        typeof obj.busRoutesVisible === 'boolean' ? obj.busRoutesVisible : false,
      tramStopsVisible:
        typeof obj.tramStopsVisible === 'boolean' ? obj.tramStopsVisible : false,
      tramRoutesVisible:
        typeof obj.tramRoutesVisible === 'boolean' ? obj.tramRoutesVisible : false,
      publicTransportAccessVisible:
        typeof obj.publicTransportAccessVisible === 'boolean'
          ? obj.publicTransportAccessVisible
          : false,
      timetableSimVisible:
        typeof obj.timetableSimVisible === 'boolean' ? obj.timetableSimVisible : false,
      basemapMode: isBasemapMode(obj.basemapMode)
        ? obj.basemapMode
        : DEFAULT_LAYER_PREFERENCES.basemapMode,
      geography: isGeographyMode(obj.geography)
        ? obj.geography
        : DEFAULT_LAYER_PREFERENCES.geography,
      ageBand: isAgeBandId(obj.ageBand)
        ? obj.ageBand
        : DEFAULT_LAYER_PREFERENCES.ageBand,
      sex: isSexFilter(obj.sex) ? obj.sex : DEFAULT_LAYER_PREFERENCES.sex,
      metric: isMetricMode(obj.metric)
        ? obj.metric
        : DEFAULT_LAYER_PREFERENCES.metric,
      geography2025: isGeographyMode(obj.geography2025)
        ? obj.geography2025
        : DEFAULT_LAYER_PREFERENCES.geography2025,
      ageBand2025: isModel2025AgeBandId(obj.ageBand2025)
        ? obj.ageBand2025
        : DEFAULT_LAYER_PREFERENCES.ageBand2025,
      metric2025: isMetricMode(obj.metric2025)
        ? obj.metric2025
        : DEFAULT_LAYER_PREFERENCES.metric2025,
      deprivationMeasure: isDeprivationMeasureId(obj.deprivationMeasure)
        ? obj.deprivationMeasure
        : DEFAULT_LAYER_PREFERENCES.deprivationMeasure,
      deprivationThreshold: isDeprivationThresholdId(obj.deprivationThreshold)
        ? obj.deprivationThreshold
        : DEFAULT_LAYER_PREFERENCES.deprivationThreshold,
      ethnicityView: isEthnicityMapView(obj.ethnicityView)
        ? obj.ethnicityView
        : DEFAULT_LAYER_PREFERENCES.ethnicityView,
      ethnicityGroup: isEthnicityGroupId(obj.ethnicityGroup)
        ? obj.ethnicityGroup
        : DEFAULT_LAYER_PREFERENCES.ethnicityGroup,
      ethnicityAgeBand: isEthnicityAgeBandId(obj.ethnicityAgeBand)
        ? obj.ethnicityAgeBand
        : DEFAULT_LAYER_PREFERENCES.ethnicityAgeBand,
      ethnicitySex: isSexFilter(obj.ethnicitySex)
        ? obj.ethnicitySex
        : DEFAULT_LAYER_PREFERENCES.ethnicitySex,
      ethnicityGeography: isGeographyMode(obj.ethnicityGeography)
        ? obj.ethnicityGeography
        : DEFAULT_LAYER_PREFERENCES.ethnicityGeography,
      ethnicityMetric: isMetricMode(obj.ethnicityMetric)
        ? obj.ethnicityMetric
        : DEFAULT_LAYER_PREFERENCES.ethnicityMetric,
      lowIncomeMeasure: isLowIncomeMeasureId(obj.lowIncomeMeasure)
        ? obj.lowIncomeMeasure
        : DEFAULT_LAYER_PREFERENCES.lowIncomeMeasure,
      lowIncomeGeography: isGeographyMode(obj.lowIncomeGeography)
        ? obj.lowIncomeGeography
        : DEFAULT_LAYER_PREFERENCES.lowIncomeGeography,
      lowIncomeMetric: isMetricMode(obj.lowIncomeMetric)
        ? obj.lowIncomeMetric
        : DEFAULT_LAYER_PREFERENCES.lowIncomeMetric,
    };
  } catch {
    return { ...DEFAULT_LAYER_PREFERENCES };
  }
}

export function saveLayerPreferences(prefs: LayerPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LAYER_PREFS_STORAGE_KEY,
      JSON.stringify({
        ...prefs,
        educationCoverageIndependent: true,
        educationCoverageCategoryDefault: true,
      })
    );
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

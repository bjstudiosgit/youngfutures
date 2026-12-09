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
  DisabilityMeasureId,
  DisabilitySendDomain,
  SendMeasureId,
} from './disabilitySendMetrics';
import type {
  FsmPhaseFilter,
  GenderAgeBandId,
  GenderMeasureId,
  LgbtqDomain,
} from './additionalDemographicMetrics';
import type {
  PopProjAgeBandId,
  PopProjTargetYear,
  PopProjViewMode,
  YoungCarersAgeGroup,
  YoungCarersIntensity,
} from './projectionsAndCarersMetrics';
import type { OpenSpaceTypologyId } from '../data/oldhamParksOpenSpaceData';
import type { OpenSpaceMetricMode, ParkPinFilter } from './parksOpenSpaceMetrics';
import type { LibraryFilterMode } from '../data/oldhamLibrariesData';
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
import type {
  AttendancePeriodId,
  AttendancePhaseFilter,
} from '../data/oldhamSchoolAttendanceData';
import type {
  PersistentAbsenceHeatmapMetric,
  PersistentAbsenceHeatmapRadius,
} from './schoolAttendanceMetrics';
import type { WardAttainmentMeasureId } from './wardAttainmentMetrics';
import type { ParticipationScopeFilter } from './participationMetrics';
import type { ObesityStageId } from './obesityMetrics';
import type { CamhsViewTab } from './camhsMetrics';
import type {
  FaithCategoryId,
  FaithHistoricalDistrictId,
} from './faithBuildingsMetrics';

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
  disabilitySendVisible: boolean;
  genderProfileVisible: boolean;
  lgbtqVisible: boolean;
  fsmVisible: boolean;
  earlyHelpCscVisible: boolean;
  popProjectionsVisible: boolean;
  youngCarersVisible: boolean;
  parksOpenSpaceVisible: boolean;
  librariesVisible: boolean;
  /** Faith buildings (148 historical leads from 2010 Oldham Infrastructure Study; current use & address unverified) */
  faithBuildingsVisible: boolean;
  faithBuildingsCategory: FaithCategoryId;
  faithBuildingsHistoricalDistrict: FaithHistoricalDistrictId | 'all';
  faithBuildingsShowBadges: boolean;
  lowIncomeVisible: boolean;
  /** Ward-level 16–17 NEET layer (June 2026 / June 2024; overlayable on travel-time heat map) */
  neetVisible: boolean;
  neetPeriod: NeetPeriodId;
  /** Adjustable ward fill opacity (0 to 0.8) for NEET overlay alongside transport access heat map */
  neetFillOpacity: number;
  /** Participation in education and training (Partial evidence: college learners, post-16 & school rolls) */
  participationVisible: boolean;
  participationScope: ParticipationScopeFilter;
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
  /** School attendance ward/district layer (106 state-funded schools, 2025/26 & 2024/25 Aut–Spr) */
  schoolAttendanceVisible: boolean;
  schoolAttendancePeriod: AttendancePeriodId;
  schoolAttendancePhase: AttendancePhaseFilter;
  schoolAttendanceGeography: GeographyMode;
  schoolAttendanceShowPins: boolean;
  /** Persistent absence (≥10%) & severe absence (≥50%) thermal heat map layer */
  persistentAbsenceVisible: boolean;
  persistentAbsencePeriod: AttendancePeriodId;
  persistentAbsencePhase: AttendancePhaseFilter;
  persistentAbsenceMetric: PersistentAbsenceHeatmapMetric;
  persistentAbsenceRadius: PersistentAbsenceHeatmapRadius;
  persistentAbsenceShowDots: boolean;
  /** Ward attainment (Oldham JSNA pp. 6–7, 20 wards) */
  wardAttainmentVisible: boolean;
  wardAttainmentMeasure: WardAttainmentMeasureId;
  wardAttainmentGeography: GeographyMode;
  /** Apprenticeship take-up (DfE ILR & ONS Explore Local Statistics, Oldham E08000004) */
  apprenticeshipVisible: boolean;
  apprenticeshipShowPins: boolean;
  /** Youth unemployment age 18–24 (Nomis May 2026 via Oldham JSNA) */
  youthUnemploymentVisible: boolean;
  youthUnemploymentGeography: GeographyMode;
  /** Destination measures (Partial evidence: FFP p.55/57 Positive Steps NEET service destinations & cohort share) */
  destinationMeasuresVisible: boolean;
  destinationMeasuresShowBadges: boolean;
  /** CAMHS waiting times under Health and Wellbeing (Partial evidence – substantial data obtained) */
  camhsVisible: boolean;
  camhsTab: CamhsViewTab;
  camhsShowPins: boolean;
  /** Obesity (Reception & Year 6) under Health and Wellbeing (Partial evidence: R031, FFP pp.50–54) */
  obesityVisible: boolean;
  obesityStage: ObesityStageId;
  obesityShowPins: boolean;
  asylumVisible: boolean;
  existingOfferVisible: boolean;
  /** Oldham HAF (Holiday Activities & Food) 2026 venue register */
  hafProvisionVisible: boolean;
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
  /** Disability & SEND Prevalence (ONS Census 2021 TS038/RM073 + DfE Jan 2026 SEND/EHCP) filters */
  disabilitySendDomain: DisabilitySendDomain;
  disabilitySendDisabilityMeasure: DisabilityMeasureId;
  disabilitySendSendMeasure: SendMeasureId;
  disabilitySendGeography: GeographyMode;
  disabilitySendMetric: MetricMode;
  /** Gender Profile (ONS Mid-2024 MYE) filters */
  genderProfileMeasure: GenderMeasureId;
  genderProfileAgeBand: GenderAgeBandId;
  genderProfileGeography: GeographyMode;
  /** LGBTQ+ Estimates (ONS Census 2021 TS077/TS078) filters */
  lgbtqDomain: LgbtqDomain;
  lgbtqGeography: GeographyMode;
  lgbtqMetric: MetricMode;
  /** Free School Meals (DfE Jan 2026 SPC) filters */
  fsmPhase: FsmPhaseFilter;
  fsmGeography: GeographyMode;
  fsmMetric: MetricMode;
  /** Population Projections (ONS 2022-based SNPP) filters */
  popProjTargetYear: PopProjTargetYear;
  popProjAgeBand: PopProjAgeBandId;
  popProjView: PopProjViewMode;
  popProjGeography: GeographyMode;
  /** Young Carers (ONS Census 2021 RM113 + DfE Jan 2026 SPC) filters */
  youngCarersAgeGroup: YoungCarersAgeGroup;
  youngCarersIntensity: YoungCarersIntensity;
  youngCarersGeography: GeographyMode;
  youngCarersMetric: MetricMode;
  /** Parks & Open Spaces (Oldham Open Space Study 2022 + Green Infrastructure) filters */
  parksTypology: OpenSpaceTypologyId;
  parksMetric: OpenSpaceMetricMode;
  parksGeography: GeographyMode;
  parksPinFilter: ParkPinFilter;
  parksShowPins: boolean;
  parksShowPlaygrounds: boolean;
  /** Oldham Libraries (Central Library + 11 district branches) filters */
  librariesFilter: LibraryFilterMode;
  librariesShowCatchment: boolean;
}

export const DEFAULT_LAYER_PREFERENCES: LayerPreferences = {
  wardsVisible: true,
  districtsVisible: false,
  population2025Visible: true,
  population2024Visible: false,
  deprivationVisible: true,
  ethnicityVisible: false,
  disabilitySendVisible: false,
  genderProfileVisible: false,
  lgbtqVisible: false,
  fsmVisible: false,
  earlyHelpCscVisible: false,
  popProjectionsVisible: false,
  youngCarersVisible: false,
  parksOpenSpaceVisible: false,
  librariesVisible: false,
  faithBuildingsVisible: false,
  faithBuildingsCategory: 'all',
  faithBuildingsHistoricalDistrict: 'all',
  faithBuildingsShowBadges: true,
  lowIncomeVisible: false,
  neetVisible: false,
  neetPeriod: 'june_2026',
  neetFillOpacity: 0.35,
  participationVisible: false,
  participationScope: 'post_16',
  exclusionsVisible: false,
  exclusionsPeriod: 'full_2024_25',
  exclusionsHeatmapMetric: 'suspensions',
  exclusionsHeatmapRadius: 800,
  exclusionsShowSchoolDots: true,
  schoolAttendanceVisible: false,
  schoolAttendancePeriod: '202526',
  schoolAttendancePhase: 'all',
  schoolAttendanceGeography: 'wards',
  schoolAttendanceShowPins: true,
  persistentAbsenceVisible: false,
  persistentAbsencePeriod: '202526',
  persistentAbsencePhase: 'all',
  persistentAbsenceMetric: 'persistent_rate',
  persistentAbsenceRadius: 800,
  persistentAbsenceShowDots: true,
  wardAttainmentVisible: false,
  wardAttainmentMeasure: 'ks4_eng_maths_9_5',
  wardAttainmentGeography: 'wards',
  apprenticeshipVisible: false,
  apprenticeshipShowPins: true,
  youthUnemploymentVisible: false,
  youthUnemploymentGeography: 'wards',
  destinationMeasuresVisible: false,
  destinationMeasuresShowBadges: true,
  camhsVisible: false,
  camhsTab: 'waits',
  camhsShowPins: true,
  obesityVisible: false,
  obesityStage: 'year_6',
  obesityShowPins: true,
  asylumVisible: true,
  existingOfferVisible: false,
  hafProvisionVisible: false,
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
  disabilitySendDomain: 'disability',
  disabilitySendDisabilityMeasure: 'disabled_all',
  disabilitySendSendMeasure: 'total_send',
  disabilitySendGeography: 'wards',
  disabilitySendMetric: 'share',
  genderProfileMeasure: 'female_share',
  genderProfileAgeBand: '10-25',
  genderProfileGeography: 'wards',
  lgbtqDomain: 'sexual_orientation',
  lgbtqGeography: 'wards',
  lgbtqMetric: 'share',
  fsmPhase: 'all',
  fsmGeography: 'wards',
  fsmMetric: 'share',
  popProjTargetYear: 2030,
  popProjAgeBand: '10-18',
  popProjView: 'change_pct',
  popProjGeography: 'wards',
  youngCarersAgeGroup: '5-24',
  youngCarersIntensity: 'any',
  youngCarersGeography: 'wards',
  youngCarersMetric: 'share',
  parksTypology: 'youthPlay',
  parksMetric: 'surplus',
  parksGeography: 'wards',
  parksPinFilter: 'all',
  parksShowPins: true,
  parksShowPlaygrounds: false,
  librariesFilter: 'all',
  librariesShowCatchment: false,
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

function isDisabilitySendDomain(v: unknown): v is DisabilitySendDomain {
  return v === 'disability' || v === 'send';
}

function isDisabilityMeasureId(v: unknown): v is DisabilityMeasureId {
  return (
    v === 'disabled_all' ||
    v === 'limited_a_lot' ||
    v === 'limited_a_little' ||
    v === 'ltc_not_limited'
  );
}

function isSendMeasureId(v: unknown): v is SendMeasureId {
  return v === 'total_send' || v === 'ehcp' || v === 'sen_support';
}

function isGenderMeasureId(v: unknown): v is GenderMeasureId {
  return v === 'female_share' || v === 'male_share' || v === 'sex_ratio';
}

function isGenderAgeBandId(v: unknown): v is GenderAgeBandId {
  return v === 'all' || v === '10-18' || v === '10-25' || v === '16-24' || v === '8-25';
}

function isLgbtqDomain(v: unknown): v is LgbtqDomain {
  return v === 'sexual_orientation' || v === 'gender_identity';
}

function isFsmPhaseFilter(v: unknown): v is FsmPhaseFilter {
  return v === 'all' || v === 'primary' || v === 'secondary' || v === 'special_ap';
}

function isPopProjTargetYear(v: unknown): v is PopProjTargetYear {
  return v === 2026 || v === 2030 || v === 2035 || v === 2040;
}

function isPopProjAgeBandId(v: unknown): v is PopProjAgeBandId {
  return (
    v === '10-18' ||
    v === '10-25' ||
    v === '8-25' ||
    v === '16-24' ||
    v === '18-25' ||
    v === 'all'
  );
}

function isPopProjViewMode(v: unknown): v is PopProjViewMode {
  return v === 'change_pct' || v === 'projected_count';
}

function isYoungCarersAgeGroup(v: unknown): v is YoungCarersAgeGroup {
  return v === '5-24' || v === '5-15' || v === '16-24' || v === 'all_5_plus';
}

function isYoungCarersIntensity(v: unknown): v is YoungCarersIntensity {
  return v === 'any' || v === '20_plus' || v === '50_plus';
}

function isOpenSpaceTypologyId(v: unknown): v is OpenSpaceTypologyId {
  return (
    v === 'youthPlay' ||
    v === 'parksGardens' ||
    v === 'outdoorSports' ||
    v === 'natural' ||
    v === 'amenity' ||
    v === 'total'
  );
}

function isOpenSpaceMetricMode(v: unknown): v is OpenSpaceMetricMode {
  return v === 'surplus' || v === 'ha_per_1000' || v === 'count';
}

function isParkPinFilter(v: unknown): v is ParkPinFilter {
  return (
    v === 'all' ||
    v === 'youth_only' ||
    v === 'parks' ||
    v === 'country_nature' ||
    v === 'skate_youth'
  );
}

function isLibraryFilterMode(v: unknown): v is LibraryFilterMode {
  return (
    v === 'all' ||
    v === 'youth_activities' ||
    v === 'evening_open' ||
    v === 'step_free' ||
    v === 'central_hubs'
  );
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

function isParticipationScopeFilter(v: unknown): v is ParticipationScopeFilter {
  return v === 'post_16' || v === 'all_headcounts';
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

function isAttendancePeriodId(v: unknown): v is AttendancePeriodId {
  return v === '202526' || v === '202425';
}

function isAttendancePhaseFilter(v: unknown): v is AttendancePhaseFilter {
  return v === 'all' || v === 'primary' || v === 'secondary' || v === 'special';
}

function isPersistentAbsenceHeatmapMetric(v: unknown): v is PersistentAbsenceHeatmapMetric {
  return (
    v === 'persistent_rate' ||
    v === 'persistent_count' ||
    v === 'severe_rate' ||
    v === 'severe_count'
  );
}

function isPersistentAbsenceHeatmapRadius(v: unknown): v is PersistentAbsenceHeatmapRadius {
  return v === 500 || v === 800 || v === 1200;
}

function isWardAttainmentMeasureId(v: unknown): v is WardAttainmentMeasureId {
  return (
    v === 'ks4_eng_maths_9_5' ||
    v === 'attainment_8' ||
    v === 'gld_2025' ||
    v === 'no_quals_16_plus'
  );
}

function isObesityStageId(v: unknown): v is ObesityStageId {
  return v === 'year_6' || v === 'reception';
}

function isCamhsViewTab(v: unknown): v is CamhsViewTab {
  return v === 'waits' || v === 'referrals' || v === 'targets';
}

function isFaithCategoryId(v: unknown): v is FaithCategoryId {
  return v === 'all' || v === 'Christian' || v === 'Muslim' || v === 'Hindu';
}

function isFaithHistoricalDistrictFilter(
  v: unknown
): v is FaithHistoricalDistrictId | 'all' {
  return (
    v === 'all' ||
    v === 'Chadderton' ||
    v === 'East Oldham' ||
    v === 'Failsworth and Hollinwood' ||
    v === 'Royton, Shaw and Crompton' ||
    v === 'Saddleworth and Lees' ||
    v === 'West Oldham'
  );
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
      disabilitySendVisible:
        typeof obj.disabilitySendVisible === 'boolean' ? obj.disabilitySendVisible : false,
      genderProfileVisible:
        typeof obj.genderProfileVisible === 'boolean' ? obj.genderProfileVisible : false,
      lgbtqVisible:
        typeof obj.lgbtqVisible === 'boolean' ? obj.lgbtqVisible : false,
      fsmVisible:
        typeof obj.fsmVisible === 'boolean' ? obj.fsmVisible : false,
      earlyHelpCscVisible:
        typeof obj.earlyHelpCscVisible === 'boolean' ? obj.earlyHelpCscVisible : false,
      popProjectionsVisible:
        typeof obj.popProjectionsVisible === 'boolean' ? obj.popProjectionsVisible : false,
      youngCarersVisible:
        typeof obj.youngCarersVisible === 'boolean' ? obj.youngCarersVisible : false,
      parksOpenSpaceVisible:
        typeof obj.parksOpenSpaceVisible === 'boolean' ? obj.parksOpenSpaceVisible : false,
      librariesVisible:
        typeof obj.librariesVisible === 'boolean' ? obj.librariesVisible : false,
      faithBuildingsVisible:
        typeof obj.faithBuildingsVisible === 'boolean' ? obj.faithBuildingsVisible : false,
      faithBuildingsCategory: isFaithCategoryId(obj.faithBuildingsCategory)
        ? obj.faithBuildingsCategory
        : DEFAULT_LAYER_PREFERENCES.faithBuildingsCategory,
      faithBuildingsHistoricalDistrict: isFaithHistoricalDistrictFilter(
        obj.faithBuildingsHistoricalDistrict
      )
        ? obj.faithBuildingsHistoricalDistrict
        : DEFAULT_LAYER_PREFERENCES.faithBuildingsHistoricalDistrict,
      faithBuildingsShowBadges:
        typeof obj.faithBuildingsShowBadges === 'boolean'
          ? obj.faithBuildingsShowBadges
          : DEFAULT_LAYER_PREFERENCES.faithBuildingsShowBadges,
      lowIncomeVisible:
        typeof obj.lowIncomeVisible === 'boolean' ? obj.lowIncomeVisible : false,
      neetVisible:
        typeof obj.neetVisible === 'boolean' ? obj.neetVisible : false,
      neetPeriod: isNeetPeriodId(obj.neetPeriod)
        ? obj.neetPeriod
        : DEFAULT_LAYER_PREFERENCES.neetPeriod,
      neetFillOpacity: clampNeetFillOpacity(obj.neetFillOpacity),
      participationVisible:
        typeof obj.participationVisible === 'boolean' ? obj.participationVisible : false,
      participationScope: isParticipationScopeFilter(obj.participationScope)
        ? obj.participationScope
        : DEFAULT_LAYER_PREFERENCES.participationScope,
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
      schoolAttendanceVisible:
        typeof obj.schoolAttendanceVisible === 'boolean' ? obj.schoolAttendanceVisible : false,
      schoolAttendancePeriod: isAttendancePeriodId(obj.schoolAttendancePeriod)
        ? obj.schoolAttendancePeriod
        : DEFAULT_LAYER_PREFERENCES.schoolAttendancePeriod,
      schoolAttendancePhase: isAttendancePhaseFilter(obj.schoolAttendancePhase)
        ? obj.schoolAttendancePhase
        : DEFAULT_LAYER_PREFERENCES.schoolAttendancePhase,
      schoolAttendanceGeography: isGeographyMode(obj.schoolAttendanceGeography)
        ? obj.schoolAttendanceGeography
        : DEFAULT_LAYER_PREFERENCES.schoolAttendanceGeography,
      schoolAttendanceShowPins:
        typeof obj.schoolAttendanceShowPins === 'boolean'
          ? obj.schoolAttendanceShowPins
          : DEFAULT_LAYER_PREFERENCES.schoolAttendanceShowPins,
      persistentAbsenceVisible:
        typeof obj.persistentAbsenceVisible === 'boolean' ? obj.persistentAbsenceVisible : false,
      persistentAbsencePeriod: isAttendancePeriodId(obj.persistentAbsencePeriod)
        ? obj.persistentAbsencePeriod
        : DEFAULT_LAYER_PREFERENCES.persistentAbsencePeriod,
      persistentAbsencePhase: isAttendancePhaseFilter(obj.persistentAbsencePhase)
        ? obj.persistentAbsencePhase
        : DEFAULT_LAYER_PREFERENCES.persistentAbsencePhase,
      persistentAbsenceMetric: isPersistentAbsenceHeatmapMetric(obj.persistentAbsenceMetric)
        ? obj.persistentAbsenceMetric
        : DEFAULT_LAYER_PREFERENCES.persistentAbsenceMetric,
      persistentAbsenceRadius: isPersistentAbsenceHeatmapRadius(obj.persistentAbsenceRadius)
        ? obj.persistentAbsenceRadius
        : DEFAULT_LAYER_PREFERENCES.persistentAbsenceRadius,
      persistentAbsenceShowDots:
        typeof obj.persistentAbsenceShowDots === 'boolean'
          ? obj.persistentAbsenceShowDots
          : DEFAULT_LAYER_PREFERENCES.persistentAbsenceShowDots,
      wardAttainmentVisible:
        typeof obj.wardAttainmentVisible === 'boolean' ? obj.wardAttainmentVisible : false,
      wardAttainmentMeasure: isWardAttainmentMeasureId(obj.wardAttainmentMeasure)
        ? obj.wardAttainmentMeasure
        : DEFAULT_LAYER_PREFERENCES.wardAttainmentMeasure,
      wardAttainmentGeography: isGeographyMode(obj.wardAttainmentGeography)
        ? obj.wardAttainmentGeography
        : DEFAULT_LAYER_PREFERENCES.wardAttainmentGeography,
      apprenticeshipVisible:
        typeof obj.apprenticeshipVisible === 'boolean' ? obj.apprenticeshipVisible : false,
      apprenticeshipShowPins:
        typeof obj.apprenticeshipShowPins === 'boolean'
          ? obj.apprenticeshipShowPins
          : DEFAULT_LAYER_PREFERENCES.apprenticeshipShowPins,
      youthUnemploymentVisible:
        typeof obj.youthUnemploymentVisible === 'boolean'
          ? obj.youthUnemploymentVisible
          : false,
      youthUnemploymentGeography: isGeographyMode(obj.youthUnemploymentGeography)
        ? obj.youthUnemploymentGeography
        : DEFAULT_LAYER_PREFERENCES.youthUnemploymentGeography,
      destinationMeasuresVisible:
        typeof obj.destinationMeasuresVisible === 'boolean'
          ? obj.destinationMeasuresVisible
          : false,
      destinationMeasuresShowBadges:
        typeof obj.destinationMeasuresShowBadges === 'boolean'
          ? obj.destinationMeasuresShowBadges
          : DEFAULT_LAYER_PREFERENCES.destinationMeasuresShowBadges,
      camhsVisible:
        typeof obj.camhsVisible === 'boolean' ? obj.camhsVisible : false,
      camhsTab: isCamhsViewTab(obj.camhsTab)
        ? obj.camhsTab
        : DEFAULT_LAYER_PREFERENCES.camhsTab,
      camhsShowPins:
        typeof obj.camhsShowPins === 'boolean'
          ? obj.camhsShowPins
          : DEFAULT_LAYER_PREFERENCES.camhsShowPins,
      obesityVisible:
        typeof obj.obesityVisible === 'boolean' ? obj.obesityVisible : false,
      obesityStage: isObesityStageId(obj.obesityStage)
        ? obj.obesityStage
        : DEFAULT_LAYER_PREFERENCES.obesityStage,
      obesityShowPins:
        typeof obj.obesityShowPins === 'boolean'
          ? obj.obesityShowPins
          : DEFAULT_LAYER_PREFERENCES.obesityShowPins,
      asylumVisible:
        typeof obj.asylumVisible === 'boolean'
          ? obj.asylumVisible
          : DEFAULT_LAYER_PREFERENCES.asylumVisible,
      existingOfferVisible:
        typeof obj.existingOfferVisible === 'boolean'
          ? obj.existingOfferVisible
          : false,
      hafProvisionVisible:
        typeof obj.hafProvisionVisible === 'boolean'
          ? obj.hafProvisionVisible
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
      disabilitySendDomain: isDisabilitySendDomain(obj.disabilitySendDomain)
        ? obj.disabilitySendDomain
        : DEFAULT_LAYER_PREFERENCES.disabilitySendDomain,
      disabilitySendDisabilityMeasure: isDisabilityMeasureId(obj.disabilitySendDisabilityMeasure)
        ? obj.disabilitySendDisabilityMeasure
        : DEFAULT_LAYER_PREFERENCES.disabilitySendDisabilityMeasure,
      disabilitySendSendMeasure: isSendMeasureId(obj.disabilitySendSendMeasure)
        ? obj.disabilitySendSendMeasure
        : DEFAULT_LAYER_PREFERENCES.disabilitySendSendMeasure,
      disabilitySendGeography: isGeographyMode(obj.disabilitySendGeography)
        ? obj.disabilitySendGeography
        : DEFAULT_LAYER_PREFERENCES.disabilitySendGeography,
      disabilitySendMetric: isMetricMode(obj.disabilitySendMetric)
        ? obj.disabilitySendMetric
        : DEFAULT_LAYER_PREFERENCES.disabilitySendMetric,
      genderProfileMeasure: isGenderMeasureId(obj.genderProfileMeasure)
        ? obj.genderProfileMeasure
        : DEFAULT_LAYER_PREFERENCES.genderProfileMeasure,
      genderProfileAgeBand: isGenderAgeBandId(obj.genderProfileAgeBand)
        ? obj.genderProfileAgeBand
        : DEFAULT_LAYER_PREFERENCES.genderProfileAgeBand,
      genderProfileGeography: isGeographyMode(obj.genderProfileGeography)
        ? obj.genderProfileGeography
        : DEFAULT_LAYER_PREFERENCES.genderProfileGeography,
      lgbtqDomain: isLgbtqDomain(obj.lgbtqDomain)
        ? obj.lgbtqDomain
        : DEFAULT_LAYER_PREFERENCES.lgbtqDomain,
      lgbtqGeography: isGeographyMode(obj.lgbtqGeography)
        ? obj.lgbtqGeography
        : DEFAULT_LAYER_PREFERENCES.lgbtqGeography,
      lgbtqMetric: isMetricMode(obj.lgbtqMetric)
        ? obj.lgbtqMetric
        : DEFAULT_LAYER_PREFERENCES.lgbtqMetric,
      fsmPhase: isFsmPhaseFilter(obj.fsmPhase)
        ? obj.fsmPhase
        : DEFAULT_LAYER_PREFERENCES.fsmPhase,
      fsmGeography: isGeographyMode(obj.fsmGeography)
        ? obj.fsmGeography
        : DEFAULT_LAYER_PREFERENCES.fsmGeography,
      fsmMetric: isMetricMode(obj.fsmMetric)
        ? obj.fsmMetric
        : DEFAULT_LAYER_PREFERENCES.fsmMetric,
      popProjTargetYear: isPopProjTargetYear(obj.popProjTargetYear)
        ? obj.popProjTargetYear
        : DEFAULT_LAYER_PREFERENCES.popProjTargetYear,
      popProjAgeBand: isPopProjAgeBandId(obj.popProjAgeBand)
        ? obj.popProjAgeBand
        : DEFAULT_LAYER_PREFERENCES.popProjAgeBand,
      popProjView: isPopProjViewMode(obj.popProjView)
        ? obj.popProjView
        : DEFAULT_LAYER_PREFERENCES.popProjView,
      popProjGeography: isGeographyMode(obj.popProjGeography)
        ? obj.popProjGeography
        : DEFAULT_LAYER_PREFERENCES.popProjGeography,
      youngCarersAgeGroup: isYoungCarersAgeGroup(obj.youngCarersAgeGroup)
        ? obj.youngCarersAgeGroup
        : DEFAULT_LAYER_PREFERENCES.youngCarersAgeGroup,
      youngCarersIntensity: isYoungCarersIntensity(obj.youngCarersIntensity)
        ? obj.youngCarersIntensity
        : DEFAULT_LAYER_PREFERENCES.youngCarersIntensity,
      youngCarersGeography: isGeographyMode(obj.youngCarersGeography)
        ? obj.youngCarersGeography
        : DEFAULT_LAYER_PREFERENCES.youngCarersGeography,
      youngCarersMetric: isMetricMode(obj.youngCarersMetric)
        ? obj.youngCarersMetric
        : DEFAULT_LAYER_PREFERENCES.youngCarersMetric,
      parksTypology: isOpenSpaceTypologyId(obj.parksTypology)
        ? obj.parksTypology
        : DEFAULT_LAYER_PREFERENCES.parksTypology,
      parksMetric: isOpenSpaceMetricMode(obj.parksMetric)
        ? obj.parksMetric
        : DEFAULT_LAYER_PREFERENCES.parksMetric,
      parksGeography: isGeographyMode(obj.parksGeography)
        ? obj.parksGeography
        : DEFAULT_LAYER_PREFERENCES.parksGeography,
      parksPinFilter: isParkPinFilter(obj.parksPinFilter)
        ? obj.parksPinFilter
        : DEFAULT_LAYER_PREFERENCES.parksPinFilter,
      parksShowPins:
        typeof obj.parksShowPins === 'boolean'
          ? obj.parksShowPins
          : DEFAULT_LAYER_PREFERENCES.parksShowPins,
      parksShowPlaygrounds:
        typeof obj.parksShowPlaygrounds === 'boolean'
          ? obj.parksShowPlaygrounds
          : DEFAULT_LAYER_PREFERENCES.parksShowPlaygrounds,
      librariesFilter: isLibraryFilterMode(obj.librariesFilter)
        ? obj.librariesFilter
        : DEFAULT_LAYER_PREFERENCES.librariesFilter,
      librariesShowCatchment:
        typeof obj.librariesShowCatchment === 'boolean'
          ? obj.librariesShowCatchment
          : DEFAULT_LAYER_PREFERENCES.librariesShowCatchment,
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

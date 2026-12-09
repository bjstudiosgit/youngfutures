import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Landmark,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Trees,
  X,
} from 'lucide-react';
import {
  AGE_BANDS,
  AGE_BAND_MAP,
  DISTRICTS,
  DISTRICT_ORDER,
  DISTRICT_SHADE_COLORS,
  WARDS,
  computeCircleDiameterPx,
  formatCount,
  formatMetricValue,
  getSexLabel,
  getSexTitle,
  type AgeBandId,
  type AreaMetricSummary,
  type ChoroplethScale,
  type DistrictName,
  type GeographyMode,
  type MetricMode,
  type SexFilter,
} from '../lib/populationMetrics';
import {
  MODEL_2025_AGE_BANDS,
  MODEL_2025_AGE_BAND_MAP,
  type Model2025AgeBandId,
  type Model2025AreaSummary,
  type Official2025BoroughSummary,
} from '../lib/population2025Metrics';
import { ONS_MID_2025_SOURCE_URL } from '../data/oldhamPopulation2025';
import {
  DEPRIVATION_BY_CODE,
  DEPRIVATION_DECILE_COLORS,
  DEPRIVATION_MEASURES,
  DEPRIVATION_MEASURE_MAP,
  ENGLAND_WARD_TOTAL,
  OLDHAM_WARD_TOTAL,
  formatRank,
  getDeprivationDecileColor,
  getDeprivationDecileLabel,
  type DeprivationBoroughOverview,
  type DeprivationMeasureId,
  type WardDeprivationView,
} from '../lib/deprivationMetrics';
import type {
  DeprivationThresholdId,
  PopulationByDeprivationResult,
} from '../lib/populationDeprivation';
import {
  ASYLUM_BOROUGH_FIGURES,
  ASYLUM_SUPPORT_VENUES,
  OLDHAM_ASYLUM_SUPPORT_BREAKDOWN,
  OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL,
  OLDHAM_UASC_BENCHMARKS_2026,
  OLDHAM_UASC_TREND,
  type PublicSupportVenue,
} from '../data/asylumProvisionVenues';
import { formatConfirmedCount } from '../data/dataCoverage';
import { PopulationByDeprivationCard } from './PopulationByDeprivationCard';
import { VenuePinIcon, VenueServiceRecordCard } from './VenueServiceRecordCard';
import {
  type ExistingOfferCategory,
  type ExistingOfferVenueWithOffers,
  type OfferDcmsPillarId,
  type OfferGroupCode,
  type OutreachReferralRecord,
} from '../data/existingOfferData';
import { ExistingOfferPinIcon, ExistingOfferSection } from './ExistingOfferSection';
import {
  type HafActivityThemeId,
  type HafAgeBandId,
  type HafEvidenceStatusId,
  type HafOfferRecord,
} from '../data/oldhamHafData';
import {
  HafPinIcon,
  HafProvisionLegend,
  HafProvisionSection,
} from './HafProvisionSection';
import {
  EDUCATION_CATEGORIES,
  EDUCATION_WARDS,
  getEducationCategoryCounts,
  type EducationCategory,
  type EducationPlacePositionGroup,
  type EducationPlaceRecord,
} from '../data/educationPlacesData';
import {
  EDUCATION_CATEGORY_STYLES,
  EducationPinIcon,
  EducationPlacesSection,
} from './EducationPlacesSection';
import {
  EDUCATION_COVERAGE_RADIUS_OPTIONS,
  formatEducationRadius,
  type EducationCoverageColorMode,
  type EducationCoverageRadius,
} from './EducationCoverageOverlay';
import {
  PUPILS_HEATMAP_METRIC_OPTIONS,
  PUPILS_HEATMAP_RADIUS_OPTIONS,
  type PupilsHeatmapMetric,
  type PupilsHeatmapPoint,
  type PupilsHeatmapRadius,
} from './PupilsHeatmapOverlay';
import {
  BusPinIcon,
  PublicTransportSection,
  TramPinIcon,
} from './PublicTransportSection';
import type {
  NearbyStopDeparturesGroup,
  SimulationShortcutId,
  TransitDatasetMeta,
  TransitRouteVariant,
  TransitServiceRecord,
  TransitStopRecord,
} from '../lib/transitTypes';
import {
  FSM_COLOR_BANDS,
  FSM_UNAVAILABLE_COLOR,
  type EducationPinColorMode,
  type OldhamPupilProfileDataset,
} from '../lib/pupilProfileTypes';
import {
  ACCESS_TRAVEL_BANDS,
  formatClockHHMM,
  type AccessDirection,
  type AccessHeatmapResponse,
  type AccessJourneyBreakdownResponse,
  type AccessPlaceOption,
} from '../lib/transitAccessTypes';
import { formatUkDateShort, getUkTimezoneAbbr } from '../lib/timetableSimulation';
import { PublicTransportAccessControls } from './PublicTransportAccessControls';
import {
  ETHNICITY_AGE_BAND_MAP,
  ETHNICITY_OPTION_MAP,
  type BroadEthnicityId,
  type EthnicityAgeBandId,
  type EthnicityAreaSummary,
  type EthnicityGroupId,
  type EthnicityMapView,
} from '../lib/ethnicity2021Metrics';
import {
  LOW_INCOME_MEASURE_MAP,
  type LowIncomeAreaSummary,
  type LowIncomeMeasureId,
} from '../lib/lowIncome2025Metrics';
import {
  DISABILITY_MEASURE_MAP,
  SEND_MEASURE_MAP,
  type DisabilityAreaSummary,
  type DisabilityMeasureId,
  type DisabilitySendDomain,
  type SchoolSendAreaSummary,
  type SendMeasureId,
} from '../lib/disabilitySendMetrics';
import {
  DisabilitySendDetailCard,
  DisabilitySendFilterControls,
  DisabilitySendLegend,
} from './DisabilitySendComponents';
import {
  FSM_PHASE_OPTIONS,
  GENDER_AGE_BAND_MAP,
  GENDER_MEASURE_MAP,
  type FsmAreaSummary,
  type FsmPhaseFilter,
  type GenderAgeBandId,
  type GenderAreaSummary,
  type GenderMeasureId,
  type LgbtqAreaSummary,
  type LgbtqDomain,
} from '../lib/additionalDemographicMetrics';
import {
  EarlyHelpCscDetailCard,
  EarlyHelpCscLegend,
  FsmDetailCard,
  FsmFilterControls,
  FsmLegend,
  GenderDetailCard,
  GenderFilterControls,
  GenderLegend,
  LgbtqDetailCard,
  LgbtqFilterControls,
  LgbtqLegend,
} from './AdditionalLayersComponents';
import {
  OLDHAM_EARLY_HELP_CSC_DATA,
  type EarlyHelpHubSite,
} from '../data/oldhamEarlyHelpCscData';
import {
  POP_PROJ_AGE_BAND_MAP,
  YOUNG_CARERS_AGE_MAP,
  type PopProjAgeBandId,
  type PopProjAreaSummary,
  type PopProjTargetYear,
  type PopProjViewMode,
  type YoungCarersAgeGroup,
  type YoungCarersAreaSummary,
  type YoungCarersIntensity,
} from '../lib/projectionsAndCarersMetrics';
import {
  PopProjectionsDetailCard,
  PopProjectionsFilterControls,
  PopProjectionsLegend,
  YoungCarersDetailCard,
  YoungCarersFilterControls,
  YoungCarersLegend,
} from './ProjectionsCarersComponents';
import {
  OLDHAM_PARKS_OPEN_SPACE_DATA,
  type OldhamParkSite,
  type OpenSpaceTypologyId,
} from '../data/oldhamParksOpenSpaceData';
import {
  OPEN_SPACE_TYPOLOGY_MAP,
  getParksMetricNumeric,
  type OpenSpaceMetricMode,
  type ParkPinFilter,
  type ParksOpenSpaceAreaSummary,
} from '../lib/parksOpenSpaceMetrics';
import {
  ParksOpenSpaceDetailCard,
  ParksOpenSpaceFilterControls,
  ParksOpenSpaceLegend,
} from './ParksOpenSpaceComponents';
import {
  OLDHAM_LIBRARIES_DATA,
  type LibraryFilterMode,
  type OldhamLibraryBranch,
} from '../data/oldhamLibrariesData';
import {
  LibrariesDetailCard,
  LibrariesFilterControls,
  LibrariesLegend,
} from './LibrariesComponents';
import {
  type FaithCategoryId,
  type FaithHistoricalDistrictId,
  type FaithHistoricalDistrictSummary,
} from '../lib/faithBuildingsMetrics';
import {
  MAPPED_FAITH_BUILDINGS_SUMMARY,
  type MappedFaithBuilding,
} from '../data/oldhamFaithBuildingsData';
import {
  FaithBuildingsDetailCard,
  FaithBuildingsFilterControls,
  FaithBuildingsLegend,
  filterMappedFaithBuildings,
} from './FaithBuildingsComponents';
import {
  EthnicityDetailCard,
  EthnicityFilterControls,
  EthnicityLegend,
  EthnicityMiniDonut,
  LowIncomeDetailCard,
  LowIncomeFilterControls,
  LowIncomeLegend,
} from './DemographicDetailCards';
import {
  NeetAndEducationPackSection,
  SuspensionsAndExclusionsTab,
} from './EducationPackCards';
import {
  EXCLUSIONS_PERIOD_OPTIONS,
  formatDfeCell,
  type EducationPackBundle,
  type ExclusionsPeriodId,
  type NeetPeriodId,
} from '../lib/educationPackTypes';
import type {
  ExclusionsHeatmapMetric,
  ExclusionsHeatmapRadius,
} from './ExclusionsOverlay';
import type {
  AttendancePeriodId,
  AttendancePhaseFilter,
} from '../data/oldhamSchoolAttendanceData';
import {
  formatAttendanceSubtitle,
  formatPersistentAbsenceSubtitle,
  type AttendanceAreaSummary,
  type PersistentAbsenceHeatmapMetric,
  type PersistentAbsenceHeatmapRadius,
} from '../lib/schoolAttendanceMetrics';
import {
  PersistentAbsenceDetailCard,
  PersistentAbsenceFilterControls,
  PersistentAbsenceLegend,
  SchoolAttendanceDetailCard,
  SchoolAttendanceFilterControls,
  SchoolAttendanceLegend,
} from './SchoolAttendanceComponents';
import {
  WARD_ATTAINMENT_MEASURE_MAP,
  formatWardAttainmentValue,
  formatYouthUnemploymentPct,
  type WardAttainmentAreaSummary,
  type WardAttainmentMeasureId,
} from '../lib/wardAttainmentMetrics';
import {
  WardAttainmentDetailCard,
  WardAttainmentFilterControls,
  WardAttainmentLegend,
  YouthUnemploymentDetailCard,
  YouthUnemploymentFilterControls,
  YouthUnemploymentLegend,
} from './WardAttainmentComponents';
import {
  PARTICIPATION_BOROUGH_SUMMARY,
  type ParticipationScopeFilter,
  type ParticipationSiteEntry,
} from '../lib/participationMetrics';
import {
  ParticipationDetailCard,
  ParticipationFilterControls,
  ParticipationLegend,
} from './ParticipationComponents';
import {
  DestinationMeasuresDetailCard,
  DestinationMeasuresFilterControls,
  DestinationMeasuresLegend,
} from './DestinationMeasuresComponents';
import {
  APPRENTICESHIP_PACK_META,
  type ApprenticeshipAnchorSite,
} from '../lib/apprenticeshipMetrics';
import {
  ApprenticeshipDetailCard,
  ApprenticeshipFilterControls,
  ApprenticeshipLegend,
} from './ApprenticeshipComponents';
import {
  OBESITY_BENCHMARKS,
  type ObesityStageId,
  type ObesityWardOutlier,
} from '../lib/obesityMetrics';
import {
  ObesityDetailCard,
  ObesityFilterControls,
  ObesityLegend,
} from './ObesityComponents';
import type { CamhsServiceSite, CamhsViewTab } from '../lib/camhsMetrics';
import {
  CamhsDetailCard,
  CamhsFilterControls,
  CamhsLegend,
} from './CamhsComponents';
import {
  HEALTH_CATEGORY_META,
  HEALTH_CATEGORY_ORDER,
  HEALTH_SERVICES_CHECKED_DATE,
  HEALTH_SUMMARY,
  type HealthAgeBandFilter,
  type HealthServiceCategory,
  type HealthServiceRecord,
  type HealthVenueWithServices,
} from '../data/healthServicesData';
import { HealthCategoryGlyph, HealthServicesSection } from './HealthServicesSection';
import { ACTIVITIES_SUMMARY } from '../data/activitiesAccessData';
import {
  ActivitiesAccessSection,
  type ActivitiesAccessSectionProps,
} from './ActivitiesAccessSection';

export interface LayersPanelProps {
  wardsVisible: boolean;
  onToggleWardsVisible: (next: boolean) => void;
  districtsVisible: boolean;
  onToggleDistrictsVisible: (next: boolean) => void;
  population2025Visible: boolean;
  onTogglePopulation2025Visible: (next: boolean) => void;
  population2024Visible: boolean;
  onTogglePopulation2024Visible: (next: boolean) => void;
  deprivationVisible: boolean;
  onToggleDeprivationVisible: (next: boolean) => void;
  ethnicityVisible: boolean;
  onToggleEthnicityVisible: (next: boolean) => void;
  ethnicityView: EthnicityMapView;
  onChangeEthnicityView: (next: EthnicityMapView) => void;
  ethnicityGroup: EthnicityGroupId;
  onChangeEthnicityGroup: (next: EthnicityGroupId) => void;
  ethnicityAgeBand: EthnicityAgeBandId;
  onChangeEthnicityAgeBand: (next: EthnicityAgeBandId) => void;
  ethnicitySex: SexFilter;
  onChangeEthnicitySex: (next: SexFilter) => void;
  ethnicityGeography: GeographyMode;
  onChangeEthnicityGeography: (next: GeographyMode) => void;
  ethnicityMetric: MetricMode;
  onChangeEthnicityMetric: (next: MetricMode) => void;
  ethnicityBoroughSummary: EthnicityAreaSummary;
  selectedWardEthnicitySummary: EthnicityAreaSummary | null;
  selectedDistrictEthnicitySummary: EthnicityAreaSummary | null;
  ethnicityScale: ChoroplethScale;
  /** Disability & SEND Prevalence (ONS Census 2021 TS038/RM073 + DfE Jan 2026 SEND/EHCP) */
  disabilitySendVisible: boolean;
  onToggleDisabilitySendVisible: (next: boolean) => void;
  disabilitySendDomain: DisabilitySendDomain;
  onChangeDisabilitySendDomain: (next: DisabilitySendDomain) => void;
  disabilitySendDisabilityMeasure: DisabilityMeasureId;
  onChangeDisabilitySendDisabilityMeasure: (next: DisabilityMeasureId) => void;
  disabilitySendSendMeasure: SendMeasureId;
  onChangeDisabilitySendSendMeasure: (next: SendMeasureId) => void;
  disabilitySendGeography: GeographyMode;
  onChangeDisabilitySendGeography: (next: GeographyMode) => void;
  disabilitySendMetric: MetricMode;
  onChangeDisabilitySendMetric: (next: MetricMode) => void;
  disabilityBoroughSummary: DisabilityAreaSummary;
  selectedWardDisabilitySummary: DisabilityAreaSummary | null;
  selectedDistrictDisabilitySummary: DisabilityAreaSummary | null;
  sendBoroughSummary: SchoolSendAreaSummary;
  selectedWardSendSummary: SchoolSendAreaSummary | null;
  selectedDistrictSendSummary: SchoolSendAreaSummary | null;
  disabilitySendScale: ChoroplethScale;
  /** Gender Profile (ONS Mid-2024 MYE) */
  genderProfileVisible: boolean;
  onToggleGenderProfileVisible: (next: boolean) => void;
  genderProfileMeasure: GenderMeasureId;
  onChangeGenderProfileMeasure: (next: GenderMeasureId) => void;
  genderProfileAgeBand: GenderAgeBandId;
  onChangeGenderProfileAgeBand: (next: GenderAgeBandId) => void;
  genderProfileGeography: GeographyMode;
  onChangeGenderProfileGeography: (next: GeographyMode) => void;
  genderBoroughSummary: GenderAreaSummary;
  selectedWardGenderSummary: GenderAreaSummary | null;
  selectedDistrictGenderSummary: GenderAreaSummary | null;
  genderScale: ChoroplethScale;
  /** LGBTQ+ Estimates (ONS Census 2021 TS077/TS078) */
  lgbtqVisible: boolean;
  onToggleLgbtqVisible: (next: boolean) => void;
  lgbtqDomain: LgbtqDomain;
  onChangeLgbtqDomain: (next: LgbtqDomain) => void;
  lgbtqGeography: GeographyMode;
  onChangeLgbtqGeography: (next: GeographyMode) => void;
  lgbtqMetric: MetricMode;
  onChangeLgbtqMetric: (next: MetricMode) => void;
  lgbtqBoroughSummary: LgbtqAreaSummary;
  selectedWardLgbtqSummary: LgbtqAreaSummary | null;
  selectedDistrictLgbtqSummary: LgbtqAreaSummary | null;
  lgbtqScale: ChoroplethScale;
  /** Free School Meals (DfE Jan 2026 SPC) */
  fsmVisible: boolean;
  onToggleFsmVisible: (next: boolean) => void;
  fsmPhase: FsmPhaseFilter;
  onChangeFsmPhase: (next: FsmPhaseFilter) => void;
  fsmGeography: GeographyMode;
  onChangeFsmGeography: (next: GeographyMode) => void;
  fsmMetric: MetricMode;
  onChangeFsmMetric: (next: MetricMode) => void;
  fsmBoroughSummary: FsmAreaSummary;
  selectedWardFsmSummary: FsmAreaSummary | null;
  selectedDistrictFsmSummary: FsmAreaSummary | null;
  fsmScale: ChoroplethScale;
  /** Early Help & CSC (DfE CIN 2024/25, CLA 2025/26 + Family Hubs) */
  earlyHelpCscVisible: boolean;
  onToggleEarlyHelpCscVisible: (next: boolean) => void;
  onFocusEarlyHelpHub?: (hub: EarlyHelpHubSite) => void;
  /** Population Projections (ONS 2022-based SNPP · 2024–2040) */
  popProjectionsVisible: boolean;
  onTogglePopProjectionsVisible: (next: boolean) => void;
  popProjTargetYear: PopProjTargetYear;
  onChangePopProjTargetYear: (next: PopProjTargetYear) => void;
  popProjAgeBand: PopProjAgeBandId;
  onChangePopProjAgeBand: (next: PopProjAgeBandId) => void;
  popProjView: PopProjViewMode;
  onChangePopProjView: (next: PopProjViewMode) => void;
  popProjGeography: GeographyMode;
  onChangePopProjGeography: (next: GeographyMode) => void;
  popProjBoroughSummary: PopProjAreaSummary;
  selectedWardPopProjSummary: PopProjAreaSummary | null;
  selectedDistrictPopProjSummary: PopProjAreaSummary | null;
  popProjScale: ChoroplethScale;
  /** Young Carers (ONS Census 2021 RM113 · 142 LSOAs + DfE Jan 2026 SPC) */
  youngCarersVisible: boolean;
  onToggleYoungCarersVisible: (next: boolean) => void;
  youngCarersAgeGroup: YoungCarersAgeGroup;
  onChangeYoungCarersAgeGroup: (next: YoungCarersAgeGroup) => void;
  youngCarersIntensity: YoungCarersIntensity;
  onChangeYoungCarersIntensity: (next: YoungCarersIntensity) => void;
  youngCarersGeography: GeographyMode;
  onChangeYoungCarersGeography: (next: GeographyMode) => void;
  youngCarersMetric: MetricMode;
  onChangeYoungCarersMetric: (next: MetricMode) => void;
  youngCarersBoroughSummary: YoungCarersAreaSummary;
  selectedWardYoungCarersSummary: YoungCarersAreaSummary | null;
  selectedDistrictYoungCarersSummary: YoungCarersAreaSummary | null;
  youngCarersScale: ChoroplethScale;
  /** Parks & Open Spaces (Oldham Open Space Study 2022 + Green Infrastructure) */
  parksOpenSpaceVisible: boolean;
  onToggleParksOpenSpaceVisible: (next: boolean) => void;
  parksTypology: OpenSpaceTypologyId;
  onChangeParksTypology: (next: OpenSpaceTypologyId) => void;
  parksMetric: OpenSpaceMetricMode;
  onChangeParksMetric: (next: OpenSpaceMetricMode) => void;
  parksGeography: GeographyMode;
  onChangeParksGeography: (next: GeographyMode) => void;
  parksPinFilter: ParkPinFilter;
  onChangeParksPinFilter: (next: ParkPinFilter) => void;
  parksShowPins: boolean;
  onToggleParksShowPins: (next: boolean) => void;
  parksShowPlaygrounds: boolean;
  onToggleParksShowPlaygrounds: (next: boolean) => void;
  parksFilteredSiteCount: number;
  parksBoroughSummary: ParksOpenSpaceAreaSummary;
  selectedWardParksSummary: ParksOpenSpaceAreaSummary | null;
  selectedDistrictParksSummary: ParksOpenSpaceAreaSummary | null;
  parksScale: ChoroplethScale;
  onFocusParkSite?: (site: OldhamParkSite) => void;
  /** Oldham Libraries (Central Library + 11 district branches) */
  librariesVisible: boolean;
  onToggleLibrariesVisible: (next: boolean) => void;
  librariesFilter: LibraryFilterMode;
  onChangeLibrariesFilter: (next: LibraryFilterMode) => void;
  librariesShowCatchment: boolean;
  onToggleLibrariesShowCatchment: (next: boolean) => void;
  filteredLibraries: OldhamLibraryBranch[];
  selectedLibraryId: string;
  onFocusLibrary: (branch: OldhamLibraryBranch) => void;
  /** Faith buildings (mapped places of worship across Oldham) */
  faithBuildingsVisible: boolean;
  onToggleFaithBuildingsVisible: (next: boolean) => void;
  faithBuildingsCategory: FaithCategoryId;
  onChangeFaithBuildingsCategory: (next: FaithCategoryId) => void;
  faithBuildingsHistoricalDistrict: FaithHistoricalDistrictId | 'all';
  onChangeFaithBuildingsHistoricalDistrict: (next: FaithHistoricalDistrictId | 'all') => void;
  faithBuildingsShowBadges: boolean;
  onToggleFaithBuildingsShowBadges: (next: boolean) => void;
  selectedFaithBuildingId?: string;
  onFocusFaithBuilding?: (site: MappedFaithBuilding) => void;
  onHoverFaithBuilding?: (site: MappedFaithBuilding | null) => void;
  onFocusFaithHistoricalDistrict: (summary: FaithHistoricalDistrictSummary) => void;
  onHoverFaithHistoricalDistrict?: (summary: FaithHistoricalDistrictSummary | null) => void;
  lowIncomeVisible: boolean;
  onToggleLowIncomeVisible: (next: boolean) => void;
  lowIncomeMeasure: LowIncomeMeasureId;
  onChangeLowIncomeMeasure: (next: LowIncomeMeasureId) => void;
  lowIncomeGeography: GeographyMode;
  onChangeLowIncomeGeography: (next: GeographyMode) => void;
  lowIncomeMetric: MetricMode;
  onChangeLowIncomeMetric: (next: MetricMode) => void;
  lowIncomeBoroughSummary: LowIncomeAreaSummary;
  selectedWardLowIncomeSummary: LowIncomeAreaSummary | null;
  selectedDistrictLowIncomeSummary: LowIncomeAreaSummary | null;
  lowIncomeScale: ChoroplethScale;
  /** Ward-level NEET ages 16–17 & Suspensions and exclusions (independent layers) */
  neetVisible: boolean;
  onToggleNeetVisible: (next: boolean) => void;
  neetPeriod: NeetPeriodId;
  onChangeNeetPeriod: (next: NeetPeriodId) => void;
  neetFillOpacity: number;
  onChangeNeetFillOpacity: (next: number) => void;
  /** Participation in education and training (Partial evidence · college learner & school roll figures) */
  participationVisible: boolean;
  onToggleParticipationVisible: (next: boolean) => void;
  participationScope: ParticipationScopeFilter;
  onChangeParticipationScope: (next: ParticipationScopeFilter) => void;
  selectedParticipationSiteId: string;
  onSelectParticipationSiteId: (siteId: string) => void;
  onFocusParticipationSite: (entry: ParticipationSiteEntry) => void;
  onHoverParticipationSite: (entry: ParticipationSiteEntry | null) => void;
  exclusionsVisible: boolean;
  onToggleExclusionsVisible: (next: boolean) => void;
  exclusionsPeriod: ExclusionsPeriodId;
  onChangeExclusionsPeriod: (next: ExclusionsPeriodId) => void;
  exclusionsHeatmapMetric: ExclusionsHeatmapMetric;
  onChangeExclusionsHeatmapMetric: (next: ExclusionsHeatmapMetric) => void;
  exclusionsHeatmapRadius: ExclusionsHeatmapRadius;
  onChangeExclusionsHeatmapRadius: (next: ExclusionsHeatmapRadius) => void;
  exclusionsShowSchoolDots: boolean;
  onToggleExclusionsShowSchoolDots: (next: boolean) => void;
  selectedExclusionUrn: string;
  onSelectExclusionUrn: (urn: string) => void;
  /** School attendance & Persistent absence (DfE 106 schools, 2025/26 & 2024/25 Aut–Spr) */
  schoolAttendanceVisible: boolean;
  onToggleSchoolAttendanceVisible: (next: boolean) => void;
  schoolAttendancePeriod: AttendancePeriodId;
  onChangeSchoolAttendancePeriod: (next: AttendancePeriodId) => void;
  schoolAttendancePhase: AttendancePhaseFilter;
  onChangeSchoolAttendancePhase: (next: AttendancePhaseFilter) => void;
  schoolAttendanceGeography: GeographyMode;
  onChangeSchoolAttendanceGeography: (next: GeographyMode) => void;
  schoolAttendanceShowPins: boolean;
  onToggleSchoolAttendanceShowPins: (next: boolean) => void;
  schoolAttendanceBoroughSummary: AttendanceAreaSummary;
  selectedWardSchoolAttendanceSummary: AttendanceAreaSummary | null;
  selectedDistrictSchoolAttendanceSummary: AttendanceAreaSummary | null;
  selectedAttendanceUrn: string;
  onSelectAttendanceUrn: (urn: string) => void;
  persistentAbsenceVisible: boolean;
  onTogglePersistentAbsenceVisible: (next: boolean) => void;
  persistentAbsencePeriod: AttendancePeriodId;
  onChangePersistentAbsencePeriod: (next: AttendancePeriodId) => void;
  persistentAbsencePhase: AttendancePhaseFilter;
  onChangePersistentAbsencePhase: (next: AttendancePhaseFilter) => void;
  persistentAbsenceMetric: PersistentAbsenceHeatmapMetric;
  onChangePersistentAbsenceMetric: (next: PersistentAbsenceHeatmapMetric) => void;
  persistentAbsenceRadius: PersistentAbsenceHeatmapRadius;
  onChangePersistentAbsenceRadius: (next: PersistentAbsenceHeatmapRadius) => void;
  persistentAbsenceShowDots: boolean;
  onTogglePersistentAbsenceShowDots: (next: boolean) => void;
  persistentAbsenceBoroughSummary: AttendanceAreaSummary;
  selectedWardPersistentAbsenceSummary: AttendanceAreaSummary | null;
  selectedDistrictPersistentAbsenceSummary: AttendanceAreaSummary | null;
  selectedPersistentAbsenceUrn: string;
  onSelectPersistentAbsenceUrn: (urn: string) => void;
  /** Ward attainment (Oldham JSNA pp. 6–7, 20 wards) */
  wardAttainmentVisible: boolean;
  onToggleWardAttainmentVisible: (next: boolean) => void;
  wardAttainmentMeasure: WardAttainmentMeasureId;
  onChangeWardAttainmentMeasure: (next: WardAttainmentMeasureId) => void;
  wardAttainmentGeography: GeographyMode;
  onChangeWardAttainmentGeography: (next: GeographyMode) => void;
  wardAttainmentBoroughSummary: WardAttainmentAreaSummary;
  selectedWardAttainmentSummary: WardAttainmentAreaSummary | null;
  selectedDistrictAttainmentSummary: WardAttainmentAreaSummary | null;
  wardAttainmentScale: ChoroplethScale;
  /** Apprenticeship take-up (DfE ILR & ONS Explore Local Statistics, E08000004) */
  apprenticeshipVisible: boolean;
  onToggleApprenticeshipVisible: (next: boolean) => void;
  apprenticeshipShowPins: boolean;
  onToggleApprenticeshipShowPins: (next: boolean) => void;
  selectedApprenticeshipSiteId: string;
  onFocusApprenticeshipSite: (site: ApprenticeshipAnchorSite) => void;
  onHoverApprenticeshipSite?: (site: ApprenticeshipAnchorSite | null) => void;
  /** Youth unemployment aged 18–24 (Nomis May 2026 via Oldham JSNA) */
  youthUnemploymentVisible: boolean;
  onToggleYouthUnemploymentVisible: (next: boolean) => void;
  youthUnemploymentGeography: GeographyMode;
  onChangeYouthUnemploymentGeography: (next: GeographyMode) => void;
  youthUnemploymentBoroughSummary: WardAttainmentAreaSummary;
  selectedWardYouthUnemploymentSummary: WardAttainmentAreaSummary | null;
  selectedDistrictYouthUnemploymentSummary: WardAttainmentAreaSummary | null;
  youthUnemploymentScale: ChoroplethScale;
  /** Destination measures (Partial evidence · FFP p.55 & p.57) */
  destinationMeasuresVisible: boolean;
  onToggleDestinationMeasuresVisible: (next: boolean) => void;
  destinationMeasuresShowBadges: boolean;
  onToggleDestinationMeasuresShowBadges: (next: boolean) => void;
  onFocusDestinationHub: () => void;
  /** CAMHS waiting times under Health and Wellbeing (Partial evidence – substantial data obtained) */
  camhsVisible: boolean;
  onToggleCamhsVisible: (next: boolean) => void;
  camhsTab: CamhsViewTab;
  onChangeCamhsTab: (next: CamhsViewTab) => void;
  camhsShowPins: boolean;
  onToggleCamhsShowPins: (next: boolean) => void;
  selectedCamhsSiteId: string;
  onFocusCamhsSite: (site: CamhsServiceSite) => void;
  onHoverCamhsSite?: (site: CamhsServiceSite | null) => void;
  /** Obesity (Reception & Year 6) under Health and Wellbeing (Partial evidence: R031) */
  obesityVisible: boolean;
  onToggleObesityVisible: (next: boolean) => void;
  obesityStage: ObesityStageId;
  onChangeObesityStage: (next: ObesityStageId) => void;
  obesityShowPins: boolean;
  onToggleObesityShowPins: (next: boolean) => void;
  onFocusObesityOutlier: (outlier: ObesityWardOutlier) => void;
  educationPack: EducationPackBundle | null;
  educationPackLoading: boolean;
  educationPackError: string | null;
  activePolygonShadingMode:
    | 'none'
    | 'districts'
    | 'population'
    | 'deprivation'
    | 'ethnicity'
    | 'disabilitySend'
    | 'genderProfile'
    | 'lgbtq'
    | 'fsm'
    | 'popProjections'
    | 'youngCarers'
    | 'parksOpenSpace'
    | 'lowIncome'
    | 'neet'
    | 'schoolAttendance'
    | 'wardAttainment'
    | 'youthUnemployment'
    | 'destinationMeasures';
  onFocusPolygonLayer?: (
    layer:
      | 'districts'
      | 'deprivation'
      | 'ethnicity'
      | 'disabilitySend'
      | 'genderProfile'
      | 'lgbtq'
      | 'fsm'
      | 'popProjections'
      | 'youngCarers'
      | 'parksOpenSpace'
      | 'lowIncome'
      | 'neet'
      | 'schoolAttendance'
      | 'wardAttainment'
      | 'youthUnemployment'
      | 'destinationMeasures'
  ) => void;
  asylumVisible: boolean;
  onToggleAsylumVisible: (next: boolean) => void;
  existingOfferVisible: boolean;
  onToggleExistingOfferVisible: (next: boolean) => void;
  existingOfferSelectedGroups: readonly OfferGroupCode[];
  onChangeExistingOfferSelectedGroups: (next: OfferGroupCode[]) => void;
  existingOfferPillar: OfferDcmsPillarId | 'all';
  onChangeExistingOfferPillar: (next: OfferDcmsPillarId | 'all') => void;
  existingOfferPrimaryGroupOnly: boolean;
  onChangeExistingOfferPrimaryGroupOnly: (next: boolean) => void;
  existingOfferCategory: ExistingOfferCategory | 'all';
  onChangeExistingOfferCategory: (next: ExistingOfferCategory | 'all') => void;
  existingOfferSearch: string;
  onChangeExistingOfferSearch: (next: string) => void;
  filteredExistingOfferVenues: ExistingOfferVenueWithOffers[];
  totalFilteredOffers: number;
  filteredExistingOfferOutreach: OutreachReferralRecord[];
  selectedOfferVenueWithOffers: ExistingOfferVenueWithOffers | null;
  onSelectOfferVenueId: (venueId: string) => void;
  onHoverOfferVenueId?: (venueId: string | null) => void;
  /** Oldham HAF (Holiday Activities & Food) 2026 venue register */
  hafProvisionVisible: boolean;
  onToggleHafProvisionVisible: (next: boolean) => void;
  hafSelectedStatuses: readonly HafEvidenceStatusId[];
  onChangeHafSelectedStatuses: (next: HafEvidenceStatusId[]) => void;
  hafSelectedActivities: readonly HafActivityThemeId[];
  onChangeHafSelectedActivities: (next: HafActivityThemeId[]) => void;
  hafAgeBand: HafAgeBandId;
  onChangeHafAgeBand: (next: HafAgeBandId) => void;
  hafSendOnly: boolean;
  onChangeHafSendOnly: (next: boolean) => void;
  filteredHafOffers: readonly HafOfferRecord[];
  selectedHafOffer: HafOfferRecord | null;
  onSelectHafOfferId: (offerId: string) => void;
  /** Weekly activities & sessions (weekly timetable & individual session return travel check) */
  activitiesAccessVisible: boolean;
  onToggleActivitiesAccessVisible: (next: boolean) => void;
  /** Independent 4-state 250 m Activity Access Gap Map overlay */
  activityGapMapVisible: boolean;
  onToggleActivityGapMapVisible: (next: boolean) => void;
  activitiesAccessProps: ActivitiesAccessSectionProps;
  /** Public Health services (verified GP surgeries, health centres, CAMHS, sexual health & recovery) */
  healthServicesVisible: boolean;
  onToggleHealthServicesVisible: (next: boolean) => void;
  healthSearch: string;
  onChangeHealthSearch: (next: string) => void;
  healthCategoryFilter: HealthServiceCategory | 'all';
  onChangeHealthCategoryFilter: (next: HealthServiceCategory | 'all') => void;
  healthWardFilter: string | 'all';
  onChangeHealthWardFilter: (next: string | 'all') => void;
  healthAgeFilter: HealthAgeBandFilter | 'all';
  onChangeHealthAgeFilter: (next: HealthAgeBandFilter | 'all') => void;
  filteredHealthVenues: readonly HealthVenueWithServices[];
  filteredNonMappedHealthServices: readonly HealthServiceRecord[];
  totalFilteredHealthServices: number;
  selectedHealthVenue: HealthVenueWithServices | null;
  onSelectHealthVenueId: (venueId: string, focusOnMap?: boolean) => void;
  onHoverHealthVenueId?: (venueId: string | null) => void;
  onAnalyseHealthVenueTransport: (
    venue: HealthVenueWithServices,
    direction: AccessDirection,
    optionalTimeSec?: number
  ) => void;
  /** Education places (independent locations layer) */
  educationPlacesVisible: boolean;
  onToggleEducationPlacesVisible: (next: boolean) => void;
  educationCategory: EducationCategory | 'all';
  onChangeEducationCategory: (next: EducationCategory | 'all') => void;
  educationWardFilter: string | 'all';
  onChangeEducationWardFilter: (next: string | 'all') => void;
  educationSearch: string;
  onChangeEducationSearch: (next: string) => void;
  educationPinColorMode: EducationPinColorMode;
  onChangeEducationPinColorMode: (next: EducationPinColorMode) => void;
  pupilProfileDataset: OldhamPupilProfileDataset | null;
  pupilProfileLoading: boolean;
  pupilProfileError: string | null;
  onRefreshPupilProfiles: () => Promise<{ ok: boolean; message: string }>;
  onUploadPupilProfileCsv: (file: File) => Promise<{ ok: boolean; message: string }>;
  filteredEducationRecords: EducationPlaceRecord[];
  filteredEducationPositions: EducationPlacePositionGroup[];
  educationDistinctWardCount: number;
  selectedEducationPositionGroup: EducationPlacePositionGroup | null;
  onSelectEducationPositionKey: (positionKey: string, focusOnMap?: boolean) => void;
  onFocusSchoolByUrn: (urn: string) => void;
  onHoverEducationPositionKey?: (positionKey: string | null) => void;
  linkedOfferVenuesForEducationSelection: ExistingOfferVenueWithOffers[];
  educationCoverageVisible: boolean;
  onToggleEducationCoverageVisible: (next: boolean) => void;
  educationCoverageRadius: EducationCoverageRadius;
  onChangeEducationCoverageRadius: (next: EducationCoverageRadius) => void;
  educationCoverageColorMode: EducationCoverageColorMode;
  onChangeEducationCoverageColorMode: (next: EducationCoverageColorMode) => void;
  /** Pupils heat map layer (weighted by published institutional headcounts / capacity) */
  pupilsHeatmapVisible: boolean;
  onTogglePupilsHeatmapVisible: (next: boolean) => void;
  pupilsHeatmapMetric: PupilsHeatmapMetric;
  onChangePupilsHeatmapMetric: (next: PupilsHeatmapMetric) => void;
  pupilsHeatmapRadius: PupilsHeatmapRadius;
  onChangePupilsHeatmapRadius: (next: PupilsHeatmapRadius) => void;
  pupilsHeatmapPoints: readonly PupilsHeatmapPoint[];
  /** Public transport (4 independent layers) */
  busStopsVisible: boolean;
  onToggleBusStopsVisible: (next: boolean) => void;
  busRoutesVisible: boolean;
  onToggleBusRoutesVisible: (next: boolean) => void;
  tramStopsVisible: boolean;
  onToggleTramStopsVisible: (next: boolean) => void;
  tramRoutesVisible: boolean;
  onToggleTramRoutesVisible: (next: boolean) => void;
  /** Public transport access travel-time heat map (directly beneath Metrolink routes) */
  publicTransportAccessVisible: boolean;
  onTogglePublicTransportAccessVisible: (next: boolean) => void;
  accessPlace: AccessPlaceOption;
  accessPlaceOptions: readonly AccessPlaceOption[];
  onChangeAccessPlace: (next: AccessPlaceOption) => void;
  accessPickPointMode: boolean;
  onToggleAccessPickPointMode: (next: boolean) => void;
  accessDirection: AccessDirection;
  onChangeAccessDirection: (next: AccessDirection) => void;
  accessDate: string;
  onChangeAccessDate: (next: string) => void;
  accessDepartureTimeSec: number;
  onChangeAccessDepartureTimeSec: (nextSec: number) => void;
  accessActiveShortcut: SimulationShortcutId | null;
  onSelectAccessShortcut: (shortcut: SimulationShortcutId) => void;
  accessHeatmap: AccessHeatmapResponse | null;
  accessLoading: boolean;
  accessError: string | null;
  selectedAccessJourney: AccessJourneyBreakdownResponse | null;
  accessJourneyLoading: boolean;
  onClearSelectedAccessJourney: () => void;
  transitLoading: boolean;
  transitError: string | null;
  transitMeta: TransitDatasetMeta | null;
  transitSearch: string;
  onChangeTransitSearch: (next: string) => void;
  transitWardFilter: string | 'all';
  onChangeTransitWardFilter: (next: string | 'all') => void;
  filteredTransitStops: readonly TransitStopRecord[];
  filteredTransitServices: readonly TransitServiceRecord[];
  selectedTransitStop: TransitStopRecord | null;
  onSelectTransitStopId: (stopId: string, focusOnMap?: boolean) => void;
  selectedTransitService: TransitServiceRecord | null;
  selectedTransitVariant: TransitRouteVariant | null;
  onSelectTransitRouteVariant: (serviceId: string, variantId: string, focusOnMap?: boolean) => void;
  onClearTransitRouteSelection: () => void;
  showFullRouteBeyondOldham: boolean;
  onToggleShowFullRouteBeyondOldham: (next: boolean) => void;
  onFitSelectedTransitRoute: (fullExtent: boolean) => void;
  onFocusTownCentre: () => void;
  onRefreshOfficialTransitFeeds: () => Promise<{ ok: boolean; message: string }>;
  onUploadLocalTransitFeeds: (files: {
    gtfs?: File | null;
    txc?: File | null;
    naptan?: File | null;
  }) => Promise<{ ok: boolean; message: string }>;
  /** Timetable simulation playback & youth-venue nearby departures */
  timetableSimVisible: boolean;
  onToggleTimetableSimVisible: (next: boolean) => void;
  simActiveVehicleCount: number;
  nearbyStopDepartures: readonly NearbyStopDeparturesGroup[];
  nearbyDeparturesLoading: boolean;
  departuresTimeLabel: string;
  onFilterSimulationToService: (serviceId: string) => void;
  /** 2024 ONS filters */
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
  ageBand: AgeBandId;
  onChangeAgeBand: (next: AgeBandId) => void;
  sex: SexFilter;
  onChangeSex: (next: SexFilter) => void;
  metric: MetricMode;
  onChangeMetric: (next: MetricMode) => void;
  /** 2025 model filters */
  geography2025: GeographyMode;
  onChangeGeography2025: (next: GeographyMode) => void;
  ageBand2025: Model2025AgeBandId;
  onChangeAgeBand2025: (next: Model2025AgeBandId) => void;
  metric2025: MetricMode;
  onChangeMetric2025: (next: MetricMode) => void;
  /** Deprivation measure */
  deprivationMeasure: DeprivationMeasureId;
  onChangeDeprivationMeasure: (next: DeprivationMeasureId) => void;
  /** Shared area selection */
  selectedWardCode: string;
  onSelectWardCode: (wardCode: string) => void;
  selectedDistrict: DistrictName | '';
  onSelectDistrict: (district: DistrictName | '') => void;
  /** Official 30 June 2025 ONS Borough Headline */
  official2025BoroughSummary: Official2025BoroughSummary;
  /** 2024 ONS summaries */
  boroughSummary2024: AreaMetricSummary;
  selectedWardPop2024Summary: AreaMetricSummary | null;
  selectedDistrictPop2024Summary: AreaMetricSummary | null;
  selectedWardParentDistrict2024Summary: AreaMetricSummary | null;
  /** 2025 model summaries */
  boroughSummary2025: Model2025AreaSummary;
  selectedWardPop2025Summary: Model2025AreaSummary | null;
  selectedDistrictPop2025Summary: Model2025AreaSummary | null;
  selectedWardParentDistrict2025Summary: Model2025AreaSummary | null;
  /** Active map scale for whichever population vintage is active */
  populationScale: ChoroplethScale;
  deprivationOverview: DeprivationBoroughOverview;
  selectedWardDeprivation: WardDeprivationView | null;
  deprivationThreshold: DeprivationThresholdId;
  onChangeDeprivationThreshold: (next: DeprivationThresholdId) => void;
  populationByDeprivation: PopulationByDeprivationResult;
  onHoverWardCode?: (wardCode: string | null) => void;
  selectedVenue: PublicSupportVenue | null;
  onSelectVenueId: (venueId: string) => void;
  onHoverVenueId?: (venueId: string | null) => void;
  onClearAllLayers: () => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  mobileTab?: 'layers' | 'data';
  onChangeMobileTab?: (tab: 'layers' | 'data') => void;
}

export const LayersPanel: React.FC<LayersPanelProps> = ({
  wardsVisible,
  onToggleWardsVisible,
  districtsVisible,
  onToggleDistrictsVisible,
  population2025Visible,
  onTogglePopulation2025Visible,
  population2024Visible,
  onTogglePopulation2024Visible,
  deprivationVisible,
  onToggleDeprivationVisible,
  ethnicityVisible,
  onToggleEthnicityVisible,
  ethnicityView,
  onChangeEthnicityView,
  ethnicityGroup,
  onChangeEthnicityGroup,
  ethnicityAgeBand,
  onChangeEthnicityAgeBand,
  ethnicitySex,
  onChangeEthnicitySex,
  ethnicityGeography,
  onChangeEthnicityGeography,
  ethnicityMetric,
  onChangeEthnicityMetric,
  ethnicityBoroughSummary,
  selectedWardEthnicitySummary,
  selectedDistrictEthnicitySummary,
  ethnicityScale,
  disabilitySendVisible,
  onToggleDisabilitySendVisible,
  disabilitySendDomain,
  onChangeDisabilitySendDomain,
  disabilitySendDisabilityMeasure,
  onChangeDisabilitySendDisabilityMeasure,
  disabilitySendSendMeasure,
  onChangeDisabilitySendSendMeasure,
  disabilitySendGeography,
  onChangeDisabilitySendGeography,
  disabilitySendMetric,
  onChangeDisabilitySendMetric,
  disabilityBoroughSummary,
  selectedWardDisabilitySummary,
  selectedDistrictDisabilitySummary,
  sendBoroughSummary,
  selectedWardSendSummary,
  selectedDistrictSendSummary,
  disabilitySendScale,
  genderProfileVisible,
  onToggleGenderProfileVisible,
  genderProfileMeasure,
  onChangeGenderProfileMeasure,
  genderProfileAgeBand,
  onChangeGenderProfileAgeBand,
  genderProfileGeography,
  onChangeGenderProfileGeography,
  genderBoroughSummary,
  selectedWardGenderSummary,
  selectedDistrictGenderSummary,
  genderScale,
  lgbtqVisible,
  onToggleLgbtqVisible,
  lgbtqDomain,
  onChangeLgbtqDomain,
  lgbtqGeography,
  onChangeLgbtqGeography,
  lgbtqMetric,
  onChangeLgbtqMetric,
  lgbtqBoroughSummary,
  selectedWardLgbtqSummary,
  selectedDistrictLgbtqSummary,
  lgbtqScale,
  fsmVisible,
  onToggleFsmVisible,
  fsmPhase,
  onChangeFsmPhase,
  fsmGeography,
  onChangeFsmGeography,
  fsmMetric,
  onChangeFsmMetric,
  fsmBoroughSummary,
  selectedWardFsmSummary,
  selectedDistrictFsmSummary,
  fsmScale,
  earlyHelpCscVisible,
  onToggleEarlyHelpCscVisible,
  onFocusEarlyHelpHub,
  popProjectionsVisible,
  onTogglePopProjectionsVisible,
  popProjTargetYear,
  onChangePopProjTargetYear,
  popProjAgeBand,
  onChangePopProjAgeBand,
  popProjView,
  onChangePopProjView,
  popProjGeography,
  onChangePopProjGeography,
  popProjBoroughSummary,
  selectedWardPopProjSummary,
  selectedDistrictPopProjSummary,
  popProjScale,
  youngCarersVisible,
  onToggleYoungCarersVisible,
  youngCarersAgeGroup,
  onChangeYoungCarersAgeGroup,
  youngCarersIntensity,
  onChangeYoungCarersIntensity,
  youngCarersGeography,
  onChangeYoungCarersGeography,
  youngCarersMetric,
  onChangeYoungCarersMetric,
  youngCarersBoroughSummary,
  selectedWardYoungCarersSummary,
  selectedDistrictYoungCarersSummary,
  youngCarersScale,
  parksOpenSpaceVisible,
  onToggleParksOpenSpaceVisible,
  parksTypology,
  onChangeParksTypology,
  parksMetric,
  onChangeParksMetric,
  parksGeography,
  onChangeParksGeography,
  parksPinFilter,
  onChangeParksPinFilter,
  parksShowPins,
  onToggleParksShowPins,
  parksShowPlaygrounds,
  onToggleParksShowPlaygrounds,
  parksFilteredSiteCount,
  parksBoroughSummary,
  selectedWardParksSummary,
  selectedDistrictParksSummary,
  parksScale,
  onFocusParkSite,
  librariesVisible,
  onToggleLibrariesVisible,
  librariesFilter,
  onChangeLibrariesFilter,
  librariesShowCatchment,
  onToggleLibrariesShowCatchment,
  filteredLibraries,
  selectedLibraryId,
  onFocusLibrary,
  faithBuildingsVisible,
  onToggleFaithBuildingsVisible,
  faithBuildingsCategory,
  onChangeFaithBuildingsCategory,
  faithBuildingsHistoricalDistrict,
  onChangeFaithBuildingsHistoricalDistrict,
  faithBuildingsShowBadges,
  onToggleFaithBuildingsShowBadges,
  selectedFaithBuildingId,
  onFocusFaithBuilding,
  onHoverFaithBuilding,
  onFocusFaithHistoricalDistrict,
  onHoverFaithHistoricalDistrict,
  lowIncomeVisible,
  onToggleLowIncomeVisible,
  lowIncomeMeasure,
  onChangeLowIncomeMeasure,
  lowIncomeGeography,
  onChangeLowIncomeGeography,
  lowIncomeMetric,
  onChangeLowIncomeMetric,
  lowIncomeBoroughSummary,
  selectedWardLowIncomeSummary,
  selectedDistrictLowIncomeSummary,
  lowIncomeScale,
  neetVisible,
  onToggleNeetVisible,
  neetPeriod,
  onChangeNeetPeriod,
  neetFillOpacity,
  onChangeNeetFillOpacity,
  participationVisible,
  onToggleParticipationVisible,
  participationScope,
  onChangeParticipationScope,
  selectedParticipationSiteId,
  onSelectParticipationSiteId,
  onFocusParticipationSite,
  onHoverParticipationSite,
  exclusionsVisible,
  onToggleExclusionsVisible,
  exclusionsPeriod,
  onChangeExclusionsPeriod,
  exclusionsHeatmapMetric,
  onChangeExclusionsHeatmapMetric,
  exclusionsHeatmapRadius,
  onChangeExclusionsHeatmapRadius,
  exclusionsShowSchoolDots,
  onToggleExclusionsShowSchoolDots,
  selectedExclusionUrn,
  onSelectExclusionUrn,
  schoolAttendanceVisible,
  onToggleSchoolAttendanceVisible,
  schoolAttendancePeriod,
  onChangeSchoolAttendancePeriod,
  schoolAttendancePhase,
  onChangeSchoolAttendancePhase,
  schoolAttendanceGeography,
  onChangeSchoolAttendanceGeography,
  schoolAttendanceShowPins,
  onToggleSchoolAttendanceShowPins,
  schoolAttendanceBoroughSummary,
  selectedWardSchoolAttendanceSummary,
  selectedDistrictSchoolAttendanceSummary,
  selectedAttendanceUrn,
  onSelectAttendanceUrn,
  persistentAbsenceVisible,
  onTogglePersistentAbsenceVisible,
  persistentAbsencePeriod,
  onChangePersistentAbsencePeriod,
  persistentAbsencePhase,
  onChangePersistentAbsencePhase,
  persistentAbsenceMetric,
  onChangePersistentAbsenceMetric,
  persistentAbsenceRadius,
  onChangePersistentAbsenceRadius,
  persistentAbsenceShowDots,
  onTogglePersistentAbsenceShowDots,
  persistentAbsenceBoroughSummary,
  selectedWardPersistentAbsenceSummary,
  selectedDistrictPersistentAbsenceSummary,
  selectedPersistentAbsenceUrn,
  onSelectPersistentAbsenceUrn,
  wardAttainmentVisible,
  onToggleWardAttainmentVisible,
  wardAttainmentMeasure,
  onChangeWardAttainmentMeasure,
  wardAttainmentGeography,
  onChangeWardAttainmentGeography,
  wardAttainmentBoroughSummary,
  selectedWardAttainmentSummary,
  selectedDistrictAttainmentSummary,
  wardAttainmentScale,
  apprenticeshipVisible,
  onToggleApprenticeshipVisible,
  apprenticeshipShowPins,
  onToggleApprenticeshipShowPins,
  selectedApprenticeshipSiteId,
  onFocusApprenticeshipSite,
  onHoverApprenticeshipSite,
  youthUnemploymentVisible,
  onToggleYouthUnemploymentVisible,
  youthUnemploymentGeography,
  onChangeYouthUnemploymentGeography,
  youthUnemploymentBoroughSummary,
  selectedWardYouthUnemploymentSummary,
  selectedDistrictYouthUnemploymentSummary,
  youthUnemploymentScale,
  destinationMeasuresVisible,
  onToggleDestinationMeasuresVisible,
  destinationMeasuresShowBadges,
  onToggleDestinationMeasuresShowBadges,
  onFocusDestinationHub,
  camhsVisible,
  onToggleCamhsVisible,
  camhsTab,
  onChangeCamhsTab,
  camhsShowPins,
  onToggleCamhsShowPins,
  selectedCamhsSiteId,
  onFocusCamhsSite,
  onHoverCamhsSite,
  obesityVisible,
  onToggleObesityVisible,
  obesityStage,
  onChangeObesityStage,
  obesityShowPins,
  onToggleObesityShowPins,
  onFocusObesityOutlier,
  educationPack,
  educationPackLoading,
  educationPackError,
  activePolygonShadingMode,
  onFocusPolygonLayer,
  asylumVisible,
  onToggleAsylumVisible,
  existingOfferVisible,
  onToggleExistingOfferVisible,
  existingOfferSelectedGroups,
  onChangeExistingOfferSelectedGroups,
  existingOfferPillar,
  onChangeExistingOfferPillar,
  existingOfferPrimaryGroupOnly,
  onChangeExistingOfferPrimaryGroupOnly,
  existingOfferCategory,
  onChangeExistingOfferCategory,
  existingOfferSearch,
  onChangeExistingOfferSearch,
  filteredExistingOfferVenues,
  totalFilteredOffers,
  filteredExistingOfferOutreach,
  selectedOfferVenueWithOffers,
  onSelectOfferVenueId,
  onHoverOfferVenueId,
  hafProvisionVisible,
  onToggleHafProvisionVisible,
  hafSelectedStatuses,
  onChangeHafSelectedStatuses,
  hafSelectedActivities,
  onChangeHafSelectedActivities,
  hafAgeBand,
  onChangeHafAgeBand,
  hafSendOnly,
  onChangeHafSendOnly,
  filteredHafOffers,
  selectedHafOffer,
  onSelectHafOfferId,
  activitiesAccessVisible,
  onToggleActivitiesAccessVisible,
  activityGapMapVisible,
  onToggleActivityGapMapVisible,
  activitiesAccessProps,
  healthServicesVisible,
  onToggleHealthServicesVisible,
  healthSearch,
  onChangeHealthSearch,
  healthCategoryFilter,
  onChangeHealthCategoryFilter,
  healthWardFilter,
  onChangeHealthWardFilter,
  healthAgeFilter,
  onChangeHealthAgeFilter,
  filteredHealthVenues,
  filteredNonMappedHealthServices,
  totalFilteredHealthServices,
  selectedHealthVenue,
  onSelectHealthVenueId,
  onHoverHealthVenueId,
  onAnalyseHealthVenueTransport,
  educationPlacesVisible,
  onToggleEducationPlacesVisible,
  educationCategory,
  onChangeEducationCategory,
  educationWardFilter,
  onChangeEducationWardFilter,
  educationSearch,
  onChangeEducationSearch,
  educationPinColorMode,
  onChangeEducationPinColorMode,
  pupilProfileDataset,
  pupilProfileLoading,
  pupilProfileError,
  onRefreshPupilProfiles,
  onUploadPupilProfileCsv,
  filteredEducationRecords,
  filteredEducationPositions,
  educationDistinctWardCount,
  selectedEducationPositionGroup,
  onSelectEducationPositionKey,
  onFocusSchoolByUrn,
  onHoverEducationPositionKey,
  linkedOfferVenuesForEducationSelection,
  educationCoverageVisible,
  onToggleEducationCoverageVisible,
  educationCoverageRadius,
  onChangeEducationCoverageRadius,
  educationCoverageColorMode,
  onChangeEducationCoverageColorMode,
  pupilsHeatmapVisible,
  onTogglePupilsHeatmapVisible,
  pupilsHeatmapMetric,
  onChangePupilsHeatmapMetric,
  pupilsHeatmapRadius,
  onChangePupilsHeatmapRadius,
  pupilsHeatmapPoints,
  busStopsVisible,
  onToggleBusStopsVisible,
  busRoutesVisible,
  onToggleBusRoutesVisible,
  tramStopsVisible,
  onToggleTramStopsVisible,
  tramRoutesVisible,
  onToggleTramRoutesVisible,
  publicTransportAccessVisible,
  onTogglePublicTransportAccessVisible,
  accessPlace,
  accessPlaceOptions,
  onChangeAccessPlace,
  accessPickPointMode,
  onToggleAccessPickPointMode,
  accessDirection,
  onChangeAccessDirection,
  accessDate,
  onChangeAccessDate,
  accessDepartureTimeSec,
  onChangeAccessDepartureTimeSec,
  accessActiveShortcut,
  onSelectAccessShortcut,
  accessHeatmap,
  accessLoading,
  accessError,
  selectedAccessJourney,
  accessJourneyLoading,
  onClearSelectedAccessJourney,
  transitLoading,
  transitError,
  transitMeta,
  transitSearch,
  onChangeTransitSearch,
  transitWardFilter,
  onChangeTransitWardFilter,
  filteredTransitStops,
  filteredTransitServices,
  selectedTransitStop,
  onSelectTransitStopId,
  selectedTransitService,
  selectedTransitVariant,
  onSelectTransitRouteVariant,
  onClearTransitRouteSelection,
  showFullRouteBeyondOldham,
  onToggleShowFullRouteBeyondOldham,
  onFitSelectedTransitRoute,
  onFocusTownCentre,
  onRefreshOfficialTransitFeeds,
  onUploadLocalTransitFeeds,
  timetableSimVisible,
  onToggleTimetableSimVisible,
  simActiveVehicleCount,
  nearbyStopDepartures,
  nearbyDeparturesLoading,
  departuresTimeLabel,
  onFilterSimulationToService,
  geography,
  onChangeGeography,
  ageBand,
  onChangeAgeBand,
  sex,
  onChangeSex,
  metric,
  onChangeMetric,
  geography2025,
  onChangeGeography2025,
  ageBand2025,
  onChangeAgeBand2025,
  metric2025,
  onChangeMetric2025,
  deprivationMeasure,
  onChangeDeprivationMeasure,
  selectedWardCode,
  onSelectWardCode,
  selectedDistrict,
  onSelectDistrict,
  official2025BoroughSummary,
  boroughSummary2024,
  selectedWardPop2024Summary,
  selectedDistrictPop2024Summary,
  selectedWardParentDistrict2024Summary,
  boroughSummary2025,
  selectedWardPop2025Summary,
  selectedDistrictPop2025Summary,
  selectedWardParentDistrict2025Summary,
  populationScale,
  deprivationOverview,
  selectedWardDeprivation,
  deprivationThreshold,
  onChangeDeprivationThreshold,
  populationByDeprivation,
  onHoverWardCode,
  selectedVenue,
  onSelectVenueId,
  onHoverVenueId,
  onClearAllLayers,
  isOpen,
  onToggleOpen,
  mobileTab = 'layers',
  onChangeMobileTab,
}) => {
  const [togglesCollapsed, setTogglesCollapsed] = useState(false);
  const [dataCollapsed, setDataCollapsed] = useState(false);
  const [popFiltersOpen, setPopFiltersOpen] = useState(true);
  const [depSettingsOpen, setDepSettingsOpen] = useState(true);
  const [ethnicitySettingsOpen, setEthnicitySettingsOpen] = useState(true);
  const [disabilitySendSettingsOpen, setDisabilitySendSettingsOpen] = useState(true);
  const [genderSettingsOpen, setGenderSettingsOpen] = useState(true);
  const [lgbtqSettingsOpen, setLgbtqSettingsOpen] = useState(true);
  const [fsmSettingsOpen, setFsmSettingsOpen] = useState(true);
  const [popProjSettingsOpen, setPopProjSettingsOpen] = useState(true);
  const [youngCarersSettingsOpen, setYoungCarersSettingsOpen] = useState(true);
  const [parksSettingsOpen, setParksSettingsOpen] = useState(true);
  const [librariesSettingsOpen, setLibrariesSettingsOpen] = useState(true);
  const [faithBuildingsSettingsOpen, setFaithBuildingsSettingsOpen] = useState(true);
  const [lowIncomeSettingsOpen, setLowIncomeSettingsOpen] = useState(true);
  const [neetSettingsOpen, setNeetSettingsOpen] = useState(true);
  const [participationSettingsOpen, setParticipationSettingsOpen] = useState(true);
  const [exclusionsSettingsOpen, setExclusionsSettingsOpen] = useState(true);
  const [schoolAttendanceSettingsOpen, setSchoolAttendanceSettingsOpen] = useState(true);
  const [persistentAbsenceSettingsOpen, setPersistentAbsenceSettingsOpen] = useState(true);
  const [wardAttainmentSettingsOpen, setWardAttainmentSettingsOpen] = useState(true);
  const [apprenticeshipSettingsOpen, setApprenticeshipSettingsOpen] = useState(true);
  const [youthUnemploymentSettingsOpen, setYouthUnemploymentSettingsOpen] = useState(true);
  const [destinationMeasuresSettingsOpen, setDestinationMeasuresSettingsOpen] = useState(true);
  const [camhsSettingsOpen, setCamhsSettingsOpen] = useState(true);
  const [obesitySettingsOpen, setObesitySettingsOpen] = useState(true);
  const [asylumSettingsOpen, setAsylumSettingsOpen] = useState(true);
  const [existingOfferOpen, setExistingOfferOpen] = useState(true);
  const [hafProvisionOpen, setHafProvisionOpen] = useState(true);
  const [activitiesAccessOpen, setActivitiesAccessOpen] = useState(true);
  const [activityGapMapOpen, setActivityGapMapOpen] = useState(true);
  const [healthServicesOpen, setHealthServicesOpen] = useState(true);
  const [educationPlacesOpen, setEducationPlacesOpen] = useState(true);
  const [educationCoverageSettingsOpen, setEducationCoverageSettingsOpen] = useState(true);
  const [pupilsSettingsOpen, setPupilsSettingsOpen] = useState(true);
  const [publicTransportOpen, setPublicTransportOpen] = useState(true);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [depBreakdownOpen, setDepBreakdownOpen] = useState(false);

  const detailsHeadingRef = useRef<HTMLDivElement | null>(null);
  const participationSectionRef = useRef<HTMLElement | null>(null);
  const exclusionsSectionRef = useRef<HTMLElement | null>(null);
  const schoolAttendanceSectionRef = useRef<HTMLElement | null>(null);
  const persistentAbsenceSectionRef = useRef<HTMLElement | null>(null);
  const serviceRecordRef = useRef<HTMLDivElement | null>(null);
  const offerVenueRecordRef = useRef<HTMLDivElement | null>(null);
  const hafDetailRef = useRef<HTMLDivElement | null>(null);
  const healthDetailRef = useRef<HTMLDivElement | null>(null);
  const educationDetailRef = useRef<HTMLDivElement | null>(null);
  const transitDetailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedParticipationSiteId && isOpen) {
      setDataCollapsed(false);
      setParticipationSettingsOpen(true);
      window.setTimeout(() => {
        participationSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedParticipationSiteId, isOpen]);

  useEffect(() => {
    if (selectedExclusionUrn && isOpen) {
      setDataCollapsed(false);
      setExclusionsSettingsOpen(true);
      window.setTimeout(() => {
        exclusionsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  }, [selectedExclusionUrn, isOpen]);

  useEffect(() => {
    if (selectedAttendanceUrn && isOpen) {
      setDataCollapsed(false);
      setSchoolAttendanceSettingsOpen(true);
      window.setTimeout(() => {
        schoolAttendanceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedAttendanceUrn, isOpen]);

  useEffect(() => {
    if (selectedPersistentAbsenceUrn && isOpen) {
      setDataCollapsed(false);
      setPersistentAbsenceSettingsOpen(true);
      window.setTimeout(() => {
        persistentAbsenceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedPersistentAbsenceUrn, isOpen]);

  useEffect(() => {
    if (selectedVenue && isOpen) {
      setDataCollapsed(false);
      setAsylumSettingsOpen(true);
      window.setTimeout(() => {
        serviceRecordRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedVenue, isOpen]);

  useEffect(() => {
    if (selectedOfferVenueWithOffers && isOpen) {
      setDataCollapsed(false);
      setExistingOfferOpen(true);
      window.setTimeout(() => {
        offerVenueRecordRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedOfferVenueWithOffers, isOpen]);

  useEffect(() => {
    if (selectedHafOffer && isOpen) {
      setDataCollapsed(false);
      setHafProvisionOpen(true);
      window.setTimeout(() => {
        hafDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedHafOffer, isOpen]);

  useEffect(() => {
    if (selectedHealthVenue && isOpen) {
      setDataCollapsed(false);
      setHealthServicesOpen(true);
      window.setTimeout(() => {
        healthDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedHealthVenue, isOpen]);

  useEffect(() => {
    if (selectedEducationPositionGroup && isOpen) {
      setDataCollapsed(false);
      setEducationPlacesOpen(true);
      window.setTimeout(() => {
        educationDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedEducationPositionGroup, isOpen]);

  useEffect(() => {
    if ((selectedTransitStop || selectedTransitVariant) && isOpen) {
      setDataCollapsed(false);
      setPublicTransportOpen(true);
      window.setTimeout(() => {
        transitDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }, [selectedTransitStop, selectedTransitVariant, isOpen]);

  const activePopVintage: '2025' | '2024' | null = population2025Visible
    ? '2025'
    : population2024Visible
      ? '2024'
      : null;
  const anyPopulationVisible = activePopVintage !== null;
  const is2025ModelActive = activePopVintage === '2025';
  const is2024OnsActive = activePopVintage === '2024';

  const activeGeography: GeographyMode = is2025ModelActive ? geography2025 : geography;
  const activeMetric: MetricMode = is2025ModelActive ? metric2025 : metric;

  const bothVisible = anyPopulationVisible && deprivationVisible;
  const showPopulationCircles =
    anyPopulationVisible &&
    !(ethnicityVisible && ethnicityView === 'composition') &&
    (deprivationVisible ||
      ethnicityVisible ||
      disabilitySendVisible ||
      genderProfileVisible ||
      lgbtqVisible ||
      fsmVisible ||
      popProjectionsVisible ||
      youngCarersVisible ||
      parksOpenSpaceVisible ||
      lowIncomeVisible ||
      schoolAttendanceVisible ||
      wardAttainmentVisible ||
      youthUnemploymentVisible ||
      destinationMeasuresVisible);
  const anyTransitVisible =
    busStopsVisible || busRoutesVisible || tramStopsVisible || tramRoutesVisible;

  const visibleCount =
    (wardsVisible ? 1 : 0) +
    (districtsVisible ? 1 : 0) +
    (population2025Visible ? 1 : 0) +
    (population2024Visible ? 1 : 0) +
    (deprivationVisible ? 1 : 0) +
    (ethnicityVisible ? 1 : 0) +
    (disabilitySendVisible ? 1 : 0) +
    (genderProfileVisible ? 1 : 0) +
    (lgbtqVisible ? 1 : 0) +
    (fsmVisible ? 1 : 0) +
    (earlyHelpCscVisible ? 1 : 0) +
    (popProjectionsVisible ? 1 : 0) +
    (youngCarersVisible ? 1 : 0) +
    (parksOpenSpaceVisible ? 1 : 0) +
    (librariesVisible ? 1 : 0) +
    (faithBuildingsVisible ? 1 : 0) +
    (lowIncomeVisible ? 1 : 0) +
    (neetVisible ? 1 : 0) +
    (participationVisible ? 1 : 0) +
    (exclusionsVisible ? 1 : 0) +
    (schoolAttendanceVisible ? 1 : 0) +
    (persistentAbsenceVisible ? 1 : 0) +
    (wardAttainmentVisible ? 1 : 0) +
    (apprenticeshipVisible ? 1 : 0) +
    (youthUnemploymentVisible ? 1 : 0) +
    (destinationMeasuresVisible ? 1 : 0) +
    (camhsVisible ? 1 : 0) +
    (obesityVisible ? 1 : 0) +
    (asylumVisible ? 1 : 0) +
    (existingOfferVisible ? 1 : 0) +
    (hafProvisionVisible ? 1 : 0) +
    (activitiesAccessVisible ? 1 : 0) +
    (activityGapMapVisible ? 1 : 0) +
    (healthServicesVisible ? 1 : 0) +
    (educationPlacesVisible ? 1 : 0) +
    (educationCoverageVisible ? 1 : 0) +
    (pupilsHeatmapVisible ? 1 : 0) +
    (busStopsVisible ? 1 : 0) +
    (busRoutesVisible ? 1 : 0) +
    (tramStopsVisible ? 1 : 0) +
    (tramRoutesVisible ? 1 : 0) +
    (publicTransportAccessVisible ? 1 : 0) +
    (timetableSimVisible ? 1 : 0);

  const educationCategoryCounts = useMemo(() => getEducationCategoryCounts(), []);
  const filteredFaithBuildingsCount = useMemo(
    () =>
      filterMappedFaithBuildings({
        category: faithBuildingsCategory,
        historicalDistrict: faithBuildingsHistoricalDistrict,
      }).length,
    [faithBuildingsCategory, faithBuildingsHistoricalDistrict]
  );
  const activeCoverageRadiusOption =
    EDUCATION_COVERAGE_RADIUS_OPTIONS.find((opt) => opt.meters === educationCoverageRadius) ??
    EDUCATION_COVERAGE_RADIUS_OPTIONS[1];
  const activePupilsMetricOption =
    PUPILS_HEATMAP_METRIC_OPTIONS.find((opt) => opt.id === pupilsHeatmapMetric) ??
    PUPILS_HEATMAP_METRIC_OPTIONS[0];
  const activePupilsRadiusOption =
    PUPILS_HEATMAP_RADIUS_OPTIONS.find((opt) => opt.meters === pupilsHeatmapRadius) ??
    PUPILS_HEATMAP_RADIUS_OPTIONS[1];

  const pupilsSummaryStats = useMemo(() => {
    let schoolRollTotal = 0;
    let schoolRollSites = 0;
    let totalSingleMetric = 0;
    for (const pt of pupilsHeatmapPoints) {
      totalSingleMetric += pt.value;
      if (pt.metric === 'pupils_on_roll') {
        schoolRollTotal += pt.value;
        schoolRollSites += 1;
      }
    }
    return {
      siteCount: pupilsHeatmapPoints.length,
      totalSingleMetric,
      schoolRollTotal,
      schoolRollSites,
      topSite: pupilsHeatmapPoints[0] ?? null,
    };
  }, [pupilsHeatmapPoints]);

  const isDistrictMode =
    (anyPopulationVisible && activeGeography === 'districts') ||
    (activePolygonShadingMode === 'ethnicity' && ethnicityGeography === 'districts') ||
    (activePolygonShadingMode === 'disabilitySend' && disabilitySendGeography === 'districts') ||
    (activePolygonShadingMode === 'genderProfile' && genderProfileGeography === 'districts') ||
    (activePolygonShadingMode === 'lgbtq' && lgbtqGeography === 'districts') ||
    (activePolygonShadingMode === 'fsm' && fsmGeography === 'districts') ||
    (activePolygonShadingMode === 'popProjections' && popProjGeography === 'districts') ||
    (activePolygonShadingMode === 'youngCarers' && youngCarersGeography === 'districts') ||
    (activePolygonShadingMode === 'parksOpenSpace' && parksGeography === 'districts') ||
    (activePolygonShadingMode === 'lowIncome' && lowIncomeGeography === 'districts') ||
    (activePolygonShadingMode === 'schoolAttendance' && schoolAttendanceGeography === 'districts') ||
    (activePolygonShadingMode === 'wardAttainment' && wardAttainmentGeography === 'districts') ||
    (activePolygonShadingMode === 'youthUnemployment' &&
      youthUnemploymentGeography === 'districts') ||
    activePolygonShadingMode === 'destinationMeasures';
  const activeBand2024Config = AGE_BAND_MAP[ageBand];
  const activeBand2025Config = MODEL_2025_AGE_BAND_MAP[ageBand2025];
  const activeMeasureCfg = DEPRIVATION_MEASURE_MAP[deprivationMeasure];
  const activeEthnicityGroupCfg = ETHNICITY_OPTION_MAP[ethnicityGroup];
  const activeEthnicityAgeCfg = ETHNICITY_AGE_BAND_MAP[ethnicityAgeBand];
  const activeLowIncomeMeasureCfg = LOW_INCOME_MEASURE_MAP[lowIncomeMeasure];
  const otherMeasureCfg = selectedWardDeprivation
    ? DEPRIVATION_MEASURE_MAP[selectedWardDeprivation.otherMeasure]
    : null;

  const wardsByDistrict = useMemo(() => {
    return DISTRICT_ORDER.map((dist) => ({
      district: dist as DistrictName,
      wards: WARDS.filter((w) => w.district === dist).sort((a, b) =>
        a.wardName.localeCompare(b.wardName)
      ),
    }));
  }, []);

  const selectedDistrictWards = useMemo(() => {
    if (!selectedDistrict) return [];
    return WARDS.filter((w) => w.district === selectedDistrict).sort((a, b) =>
      a.wardName.localeCompare(b.wardName)
    );
  }, [selectedDistrict]);

  const maxDecileCount = useMemo(
    () => Math.max(1, ...deprivationOverview.decileCounts.map((d) => d.count)),
    [deprivationOverview.decileCounts]
  );

  const hasSelection = selectedWardCode !== '' || selectedDistrict !== '';

  const pop2025SummaryMeta = `${geography2025 === 'wards' ? 'Wards' : 'Districts'} · ${activeBand2025Config.shortLabel} · All sexes · ${metric2025 === 'share' ? 'Cohort %' : 'Count'}`;
  const pop2024SummaryMeta = `${geography === 'wards' ? 'Wards' : 'Districts'} · ${activeBand2024Config.shortLabel} · ${sex === 'all' ? 'All' : sex === 'female' ? 'Female' : 'Male'} · ${metric === 'share' ? 'Share %' : 'Count'}`;
  const depSummaryMeta = `${activeMeasureCfg.shortLabel} · Wards`;
  const ethnicitySexShort =
    ethnicitySex === 'all' ? 'All' : ethnicitySex === 'female' ? 'Female' : 'Male';
  const ethnicitySummaryMeta =
    ethnicityView === 'composition'
      ? `All groups · ${activeEthnicityAgeCfg.shortLabel} · ${ethnicitySexShort}`
      : ethnicityView === 'diversity'
        ? `Diversity index · ${activeEthnicityAgeCfg.shortLabel} · ${ethnicitySexShort}`
        : `${activeEthnicityGroupCfg.shortLabel} · ${activeEthnicityAgeCfg.shortLabel} · ${ethnicitySexShort}`;
  const lowIncomeSummaryMeta = `FYE 2025 · Ages 0–15 · ${activeLowIncomeMeasureCfg.shortLabel} · ${lowIncomeMetric === 'share' ? 'Rate %' : 'Count'}`;
  const disabilitySendSummaryMeta =
    disabilitySendDomain === 'disability'
      ? `Census 2021 · ${DISABILITY_MEASURE_MAP[disabilitySendDisabilityMeasure].shortLabel} · ${disabilityBoroughSummary.ratePct.toFixed(1)}%`
      : `DfE Jan 2026 · ${SEND_MEASURE_MAP[disabilitySendSendMeasure].shortLabel} · ${sendBoroughSummary.ratePct.toFixed(1)}%`;
  const genderSummaryMeta = `ONS Mid-2024 · ${GENDER_AGE_BAND_MAP[genderProfileAgeBand].shortLabel} · ${GENDER_MEASURE_MAP[genderProfileMeasure].shortLabel}`;
  const lgbtqSummaryMeta =
    lgbtqDomain === 'sexual_orientation'
      ? `Census 2021 TS077 · LGB+ ${lgbtqBoroughSummary.ratePct.toFixed(2)}% (16+)`
      : `Census 2021 TS078 · Diff. ${lgbtqBoroughSummary.ratePct.toFixed(2)}% (16+)`;
  const fsmSummaryMeta = `DfE Jan 2026 · ${FSM_PHASE_OPTIONS.find((p) => p.id === fsmPhase)?.shortLabel ?? 'All'} · ${fsmBoroughSummary.fsmRatePct.toFixed(1)}%`;
  const earlyHelpCscSummaryMeta = `DfE CIN ${formatCount(OLDHAM_EARLY_HELP_CSC_DATA.cin.oldham.cinAt31March ?? 0)} · CLA ${formatCount(OLDHAM_EARLY_HELP_CSC_DATA.cla.oldham.claAt31 ?? 0)} · ${OLDHAM_EARLY_HELP_CSC_DATA.earlyHelpHubs.length} hubs`;
  const popProjSign = popProjBoroughSummary.changePct > 0 ? '+' : '';
  const popProjSummaryMeta = `ONS 2022 SNPP · ${POP_PROJ_AGE_BAND_MAP[popProjAgeBand].shortLabel} · ${popProjSign}${popProjBoroughSummary.changePct.toFixed(1)}% by ${popProjTargetYear}`;
  const youngCarersSummaryMeta = `Census RM113 · ${YOUNG_CARERS_AGE_MAP[youngCarersAgeGroup].shortLabel} · ${formatCount(youngCarersBoroughSummary.count)} (${youngCarersBoroughSummary.ratePct.toFixed(2)}%)`;
  const parksSummaryMeta = `OSS 2022 · ${OPEN_SPACE_TYPOLOGY_MAP[parksTypology].shortLabel} · ${OLDHAM_PARKS_OPEN_SPACE_DATA.sites.length} parks & ${OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length} play areas`;

  const activeEthnicityDetailSummary =
    selectedWardEthnicitySummary ?? selectedDistrictEthnicitySummary ?? ethnicityBoroughSummary;
  const activeDisabilityDetailSummary =
    selectedWardDisabilitySummary ?? selectedDistrictDisabilitySummary ?? disabilityBoroughSummary;
  const activeSendDetailSummary =
    selectedWardSendSummary ?? selectedDistrictSendSummary ?? sendBoroughSummary;
  const activeGenderDetailSummary =
    selectedWardGenderSummary ?? selectedDistrictGenderSummary ?? genderBoroughSummary;
  const activeLgbtqDetailSummary =
    selectedWardLgbtqSummary ?? selectedDistrictLgbtqSummary ?? lgbtqBoroughSummary;
  const activeFsmDetailSummary =
    selectedWardFsmSummary ?? selectedDistrictFsmSummary ?? fsmBoroughSummary;
  const activePopProjDetailSummary =
    selectedWardPopProjSummary ?? selectedDistrictPopProjSummary ?? popProjBoroughSummary;
  const activeYoungCarersDetailSummary =
    selectedWardYoungCarersSummary ?? selectedDistrictYoungCarersSummary ?? youngCarersBoroughSummary;
  const activeParksDetailSummary =
    selectedWardParksSummary ?? selectedDistrictParksSummary ?? parksBoroughSummary;
  const activeLowIncomeDetailSummary =
    selectedWardLowIncomeSummary ?? selectedDistrictLowIncomeSummary ?? lowIncomeBoroughSummary;
  const activeSchoolAttendanceDetailSummary =
    selectedWardSchoolAttendanceSummary ??
    selectedDistrictSchoolAttendanceSummary ??
    schoolAttendanceBoroughSummary;
  const activePersistentAbsenceDetailSummary =
    selectedWardPersistentAbsenceSummary ??
    selectedDistrictPersistentAbsenceSummary ??
    persistentAbsenceBoroughSummary;
  const activeWardAttainmentDetailSummary =
    selectedWardAttainmentSummary ??
    selectedDistrictAttainmentSummary ??
    wardAttainmentBoroughSummary;
  const activeYouthUnemploymentDetailSummary =
    selectedWardYouthUnemploymentSummary ??
    selectedDistrictYouthUnemploymentSummary ??
    youthUnemploymentBoroughSummary;

  const schoolAttendanceSummaryMeta = formatAttendanceSubtitle(
    schoolAttendancePeriod,
    schoolAttendancePhase,
    schoolAttendanceBoroughSummary
  );
  const persistentAbsenceSummaryMeta = formatPersistentAbsenceSubtitle(
    persistentAbsencePeriod,
    persistentAbsencePhase,
    persistentAbsenceBoroughSummary
  );
  const activeWardAttainmentCfg = WARD_ATTAINMENT_MEASURE_MAP[wardAttainmentMeasure];
  const wardAttainmentSummaryMeta = `Oldham JSNA · ${activeWardAttainmentCfg.shortLabel} · ${formatWardAttainmentValue(wardAttainmentBoroughSummary.activeValue, wardAttainmentMeasure, 1)} ward mean`;
  const youthUnemploymentSummaryMeta = `Nomis May 2026 · Ages 18–24 · ${formatYouthUnemploymentPct(youthUnemploymentBoroughSummary.activeValue, 1)} ward mean`;

  const activeEthnicityLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardEthnicitySummary ?? selectedDistrictEthnicitySummary;
    if (!s) return null;
    if (ethnicityView === 'diversity') return s.diversityIndexPct;
    return ethnicityMetric === 'share' ? s.sharePct : s.count;
  }, [
    hasSelection,
    selectedWardEthnicitySummary,
    selectedDistrictEthnicitySummary,
    ethnicityView,
    ethnicityMetric,
  ]);

  const activeDisabilitySendLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    if (disabilitySendDomain === 'disability') {
      const s = selectedWardDisabilitySummary ?? selectedDistrictDisabilitySummary;
      if (!s) return null;
      return disabilitySendMetric === 'share' ? s.ratePct : s.count;
    }
    const s = selectedWardSendSummary ?? selectedDistrictSendSummary;
    if (!s) return null;
    return disabilitySendMetric === 'share' ? s.ratePct : s.count;
  }, [
    hasSelection,
    disabilitySendDomain,
    selectedWardDisabilitySummary,
    selectedDistrictDisabilitySummary,
    selectedWardSendSummary,
    selectedDistrictSendSummary,
    disabilitySendMetric,
  ]);

  const activeGenderLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardGenderSummary ?? selectedDistrictGenderSummary;
    return s ? s.value : null;
  }, [hasSelection, selectedWardGenderSummary, selectedDistrictGenderSummary]);

  const activeLgbtqLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardLgbtqSummary ?? selectedDistrictLgbtqSummary;
    if (!s) return null;
    return lgbtqMetric === 'share' ? s.ratePct : s.count;
  }, [hasSelection, selectedWardLgbtqSummary, selectedDistrictLgbtqSummary, lgbtqMetric]);

  const activeFsmLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardFsmSummary ?? selectedDistrictFsmSummary;
    if (!s || s.pupils <= 0) return null;
    return fsmMetric === 'share' ? s.fsmRatePct : s.fsmCount;
  }, [hasSelection, selectedWardFsmSummary, selectedDistrictFsmSummary, fsmMetric]);

  const activePopProjLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardPopProjSummary ?? selectedDistrictPopProjSummary;
    if (!s) return null;
    return popProjView === 'change_pct' ? s.changePct : s.projectedCount;
  }, [hasSelection, selectedWardPopProjSummary, selectedDistrictPopProjSummary, popProjView]);

  const activeYoungCarersLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardYoungCarersSummary ?? selectedDistrictYoungCarersSummary;
    if (!s) return null;
    return youngCarersMetric === 'share' ? s.ratePct : s.count;
  }, [hasSelection, selectedWardYoungCarersSummary, selectedDistrictYoungCarersSummary, youngCarersMetric]);

  const activeParksLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardParksSummary ?? selectedDistrictParksSummary;
    if (!s) return null;
    return getParksMetricNumeric(s.activeRecord, parksMetric);
  }, [hasSelection, selectedWardParksSummary, selectedDistrictParksSummary, parksMetric]);

  const activeLowIncomeLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardLowIncomeSummary ?? selectedDistrictLowIncomeSummary;
    if (!s) return null;
    return lowIncomeMetric === 'share' ? s.ratePct : s.count;
  }, [hasSelection, selectedWardLowIncomeSummary, selectedDistrictLowIncomeSummary, lowIncomeMetric]);

  const activeWardAttainmentLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardAttainmentSummary ?? selectedDistrictAttainmentSummary;
    return s ? s.activeValue : null;
  }, [hasSelection, selectedWardAttainmentSummary, selectedDistrictAttainmentSummary]);

  const activeYouthUnemploymentLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    const s = selectedWardYouthUnemploymentSummary ?? selectedDistrictYouthUnemploymentSummary;
    return s ? s.activeValue : null;
  }, [hasSelection, selectedWardYouthUnemploymentSummary, selectedDistrictYouthUnemploymentSummary]);

  const selectedWardDisplayName =
    selectedWardPop2025Summary?.name ?? selectedWardPop2024Summary?.name ?? null;
  const selectedDistrictDisplayName =
    selectedDistrictPop2025Summary?.name ?? selectedDistrictPop2024Summary?.name ?? null;

  const collapsedSummaryText = selectedHealthVenue
    ? selectedHealthVenue.venue.venueName
    : selectedEducationPositionGroup
      ? selectedEducationPositionGroup.records.length > 1
        ? `${selectedEducationPositionGroup.records.length} education places · ${selectedEducationPositionGroup.ward}`
        : selectedEducationPositionGroup.records[0].name
      : selectedOfferVenueWithOffers
        ? selectedOfferVenueWithOffers.venue.name
        : selectedVenue
          ? selectedVenue.shortName
          : selectedWardDisplayName
            ? `${selectedWardDisplayName}${selectedWardDeprivation ? ` · D${selectedWardDeprivation.englandDecile}` : ''}`
            : selectedDistrictDisplayName
              ? selectedDistrictDisplayName
              : 'Map layers';

  // Circle legend reference stops (min, mid, max)
  const circleLegendStops = useMemo(() => {
    const min = populationScale.min;
    const max = populationScale.max;
    const mid = (min + max) / 2;
    return [
      { value: min, diameter: computeCircleDiameterPx(min, min, max, activeGeography) },
      { value: mid, diameter: computeCircleDiameterPx(mid, min, max, activeGeography) },
      { value: max, diameter: computeCircleDiameterPx(max, min, max, activeGeography) },
    ];
  }, [populationScale, activeGeography]);

  const popLegendTitle = is2025ModelActive
    ? metric2025 === 'share'
      ? `${activeBand2025Config.label} share of 2025 Oldham cohort (all sexes)`
      : `Modelled residents ${activeBand2025Config.label.toLowerCase()} (all sexes)`
    : metric === 'share'
      ? `${activeBand2024Config.label} share of 2024 all-age ${getSexLabel(sex)}`
      : `Residents ${activeBand2024Config.label.toLowerCase()} (${getSexLabel(sex)})`;

  const handleResetSelection = () => {
    onSelectWardCode('');
    onSelectDistrict('');
  };

  const handleGoToBoroughSummary = () => {
    onSelectWardCode('');
    onSelectDistrict('');
    detailsHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectedAreaType: 'borough' | 'district' | 'ward' = selectedWardDisplayName
    ? 'ward'
    : selectedDistrictDisplayName
      ? 'district'
      : 'borough';

  const selectedAreaName: string | null =
    selectedWardDisplayName ?? selectedDistrictDisplayName ?? null;

  const sex2024DenominatorText =
    sex === 'all'
      ? '2024 all-age residents in this area'
      : `2024 all-age ${getSexLabel(sex)} residents in this area`;

  /**
   * Accessible interactive 2024 ONS age-band breakdown rows.
   */
  const renderInteractive2024AgeBreakdown = (summary: AreaMetricSummary) => (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between gap-2 text-[10.5px]">
        <span className="font-semibold text-slate-700">
          2024 ONS age-band breakdown (click band)
        </span>
        <div className="flex items-center gap-1">
          {(['8-25', '10-18'] as const).map((preset) => {
            const active = ageBand === preset;
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeAgeBand(preset)}
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1" role="group" aria-label="Select 2024 ONS age band from breakdown">
        {summary.subBands.map((sub) => {
          const isExactBand = ageBand === sub.id;
          const isIncludedInRange =
            isExactBand ||
            ageBand === '8-25' ||
            (ageBand === '10-18' &&
              (sub.id === '10-12' || sub.id === '13-15' || sub.id === '16-18'));
          const barWidthPct =
            summary.ages8to25Count > 0
              ? Math.max(2, (sub.count / summary.ages8to25Count) * 100)
              : 0;

          return (
            <button
              key={sub.id}
              type="button"
              aria-pressed={isExactBand}
              aria-label={`Select 2024 ONS ages ${sub.shortLabel}: ${formatCount(sub.count)} residents, ${sub.sharePct.toFixed(1)}% of ${sex2024DenominatorText}`}
              onClick={() => onChangeAgeBand(sub.id)}
              className={`grid w-full grid-cols-[44px_1fr_auto] items-center gap-2 rounded-md px-1.5 py-1 text-left text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                isExactBand
                  ? 'bg-teal-50/90 font-semibold text-teal-950 ring-1 ring-teal-700/30'
                  : isIncludedInRange
                    ? 'text-slate-900 font-medium hover:bg-slate-100/80'
                    : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-800'
              }`}
            >
              <span className="font-mono tabular-nums">{sub.shortLabel}</span>
              <div className="h-2 overflow-hidden rounded-sm bg-slate-100">
                <div
                  className={`h-full rounded-sm transition-all ${
                    isExactBand
                      ? 'bg-teal-700'
                      : isIncludedInRange
                        ? 'bg-teal-600/80'
                        : 'bg-slate-300'
                  }`}
                  style={{ width: `${barWidthPct}%` }}
                />
              </div>
              <span className="font-mono tabular-nums text-right whitespace-nowrap">
                {formatCount(sub.count)}{' '}
                <span className="text-slate-500">({sub.sharePct.toFixed(1)}%)</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  /**
   * Accessible interactive 2025 Modelled age-band breakdown rows (10-15, 16-17, 18-21, 22-25).
   */
  const renderInteractive2025AgeBreakdown = (summary: Model2025AreaSummary) => (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between gap-2 text-[10.5px]">
        <span className="font-semibold text-slate-700">
          2025 modelled bands (click band)
        </span>
        <div className="flex items-center gap-1">
          {(['10-25', '10-17'] as const).map((preset) => {
            const active = ageBand2025 === preset;
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeAgeBand2025(preset)}
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1" role="group" aria-label="Select 2025 modelled age band from breakdown">
        {summary.subBands.map((sub) => {
          const isExactBand = ageBand2025 === sub.id;
          const isIncludedInRange =
            isExactBand ||
            ageBand2025 === '10-25' ||
            (ageBand2025 === '10-17' && (sub.id === '10-15' || sub.id === '16-17'));
          const barWidthPct =
            summary.ages10to25Count > 0
              ? Math.max(2, (sub.count / summary.ages10to25Count) * 100)
              : 0;

          return (
            <button
              key={sub.id}
              type="button"
              aria-pressed={isExactBand}
              aria-label={`Select 2025 modelled ages ${sub.shortLabel}: ${formatCount(sub.count)} modelled residents, ${sub.cohortSharePct.toFixed(1)}% of 2025 Oldham cohort`}
              onClick={() => onChangeAgeBand2025(sub.id)}
              className={`grid w-full grid-cols-[44px_1fr_auto] items-center gap-2 rounded-md px-1.5 py-1 text-left text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                isExactBand
                  ? 'bg-teal-50/90 font-semibold text-teal-950 ring-1 ring-teal-700/30'
                  : isIncludedInRange
                    ? 'text-slate-900 font-medium hover:bg-slate-100/80'
                    : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-800'
              }`}
            >
              <span className="font-mono tabular-nums">{sub.shortLabel}</span>
              <div className="h-2 overflow-hidden rounded-sm bg-slate-100">
                <div
                  className={`h-full rounded-sm transition-all ${
                    isExactBand
                      ? 'bg-teal-700'
                      : isIncludedInRange
                        ? 'bg-teal-600/80'
                        : 'bg-slate-300'
                  }`}
                  style={{ width: `${barWidthPct}%` }}
                />
              </div>
              <span className="font-mono tabular-nums text-right whitespace-nowrap">
                {formatCount(sub.count)}{' '}
                {summary.geography !== 'borough' && (
                  <span className="text-slate-500">({sub.cohortSharePct.toFixed(1)}%)</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Active selection value for solo ramp bin highlight
  const activeSoloLegendVal = useMemo(() => {
    if (!hasSelection) return null;
    if (is2025ModelActive) {
      const s = selectedWardPop2025Summary ?? selectedDistrictPop2025Summary;
      if (!s) return null;
      return metric2025 === 'share' ? s.cohortSharePct : s.count;
    }
    const s = selectedWardPop2024Summary ?? selectedDistrictPop2024Summary;
    if (!s) return null;
    return metric === 'share' ? s.sharePct : s.count;
  }, [
    hasSelection,
    is2025ModelActive,
    selectedWardPop2025Summary,
    selectedDistrictPop2025Summary,
    metric2025,
    selectedWardPop2024Summary,
    selectedDistrictPop2024Summary,
    metric,
  ]);

  const hasDataPanelContent =
    visibleCount > 0 ||
    hasSelection ||
    Boolean(selectedParticipationSiteId) ||
    Boolean(selectedExclusionUrn) ||
    Boolean(selectedAttendanceUrn) ||
    Boolean(selectedPersistentAbsenceUrn) ||
    Boolean(selectedVenue) ||
    Boolean(selectedOfferVenueWithOffers) ||
    Boolean(selectedHealthVenue) ||
    Boolean(selectedEducationPositionGroup) ||
    Boolean(selectedTransitStop) ||
    Boolean(selectedTransitVariant);

  const dataCardAreaSubtitle = selectedAreaName ?? 'Oldham Borough';

  const activeExclusionsPeriodMeta =
    EXCLUSIONS_PERIOD_OPTIONS.find((opt) => opt.id === exclusionsPeriod) ??
    EXCLUSIONS_PERIOD_OPTIONS[0];
  const activeBoroughExclusionsTotal =
    educationPack?.borough.exclusionsByPeriod?.[exclusionsPeriod]?.total ?? null;
  const exclusionsSummaryMeta = activeBoroughExclusionsTotal
    ? `Heat map · ${activeExclusionsPeriodMeta.shortLabel} · ${formatDfeCell(activeBoroughExclusionsTotal.suspensions)} susp · ${formatDfeCell(activeBoroughExclusionsTotal.permExclusions)} perm`
    : `Heat map · ${activeExclusionsPeriodMeta.shortLabel} · By school attended`;

  const handleSetMobileTab = (next: 'layers' | 'data') => {
    onChangeMobileTab?.(next);
    if (next === 'layers' && togglesCollapsed) setTogglesCollapsed(false);
    if (next === 'data' && dataCollapsed) setDataCollapsed(false);
  };

  return (
    <>
      {/* Mobile-only tap-to-dismiss backdrop when bottom sheet is open */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onToggleOpen}
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-[1px] md:hidden"
        />
      )}

      <aside
        aria-label="Oldham map layers, filters, legends, and area details"
        className={
          isOpen
            ? 'fixed inset-x-0 bottom-0 z-40 flex max-h-[78dvh] flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white text-slate-900 shadow-2xl md:pointer-events-none md:absolute md:inset-x-auto md:bottom-[70px] md:left-3 md:top-14 md:z-20 md:max-h-none md:w-[356px] md:justify-start md:gap-2.5 md:overflow-visible md:rounded-none md:border-t-0 md:bg-transparent md:shadow-none'
            : 'pointer-events-none hidden md:absolute md:bottom-[70px] md:left-3 md:top-14 md:z-20 md:flex md:w-[356px] md:flex-col md:justify-start md:gap-2.5'
        }
      >
        {/* Collapsed desktop bar (mobile uses the bottom dock) */}
        {!isOpen && (
          <div className="pointer-events-auto flex items-center justify-between gap-2.5 self-start rounded-xl border border-slate-200/90 bg-white/95 px-3 py-2 text-slate-900 shadow-md backdrop-blur-sm">
            <button
              type="button"
              onClick={onToggleOpen}
              aria-expanded={false}
              className="flex min-h-[36px] items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
              <div className="leading-tight">
                <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  Layers
                </div>
                <div className="text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                  {collapsedSummaryText}
                </div>
              </div>
              <ChevronDown className="ml-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Expanded layout: unified tabbed bottom sheet on mobile (< md); two-card sidebar on desktop (md:) */}
        {isOpen && (
          <>
            {/* Mobile-only sheet drag handle + segmented Layers | Data & filters switcher + Close button */}
            <div className="shrink-0 border-b border-slate-200 bg-white px-3 pb-2.5 pt-2 md:hidden">
              <div
                aria-hidden="true"
                className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-300"
              />
              <div className="flex items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="Mobile map controls view"
                  className="grid flex-1 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === 'layers'}
                    onClick={() => handleSetMobileTab('layers')}
                    className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      mobileTab === 'layers'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Layers</span>
                    <span className="font-mono text-[10.5px] font-medium text-slate-500 tabular-nums">
                      ({visibleCount})
                    </span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === 'data'}
                    onClick={() => handleSetMobileTab('data')}
                    className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      mobileTab === 'data'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                    <span className="truncate">Data &amp; filters</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleOpen}
                  aria-label="Close panel"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* CARD 1 (TOP): Clean on/off layer toggles */}
            <section
              aria-label="Map layer switches"
              className={`${
                mobileTab === 'layers' ? 'flex min-h-0 flex-1' : 'hidden'
              } pointer-events-auto flex-col overflow-hidden bg-white text-slate-900 md:flex md:flex-none md:shrink-0 md:rounded-xl md:border md:border-slate-200/90 md:bg-white/95 md:shadow-lg md:backdrop-blur-sm`}
            >
              <div className="hidden items-center justify-between gap-2 border-b border-slate-200 px-3 py-2 md:flex">
                <button
                  type="button"
                  onClick={() => setTogglesCollapsed((prev) => !prev)}
                  aria-expanded={!togglesCollapsed}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer"
                >
                  <Layers className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  <h2 className="truncate text-sm font-bold tracking-tight text-slate-900">
                    Layers
                  </h2>
                  {togglesCollapsed ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  ) : (
                    <ChevronUp className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  )}
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  {visibleCount > 0 && (
                    <button
                      type="button"
                      onClick={onClearAllLayers}
                      aria-label={`Clear all ${visibleCount} active layers`}
                      title="Turn off all active map layers"
                      className="rounded-md px-2 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Clear layers
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onToggleOpen}
                    aria-expanded={true}
                    aria-label="Minimise layers sidebar"
                    title="Minimise panel"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {mobileTab === 'layers' && visibleCount > 0 && (
                <div className="flex items-center justify-between border-b border-slate-100 px-3 py-1.5 md:hidden">
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {visibleCount} active {visibleCount === 1 ? 'layer' : 'layers'}
                  </span>
                  <button
                    type="button"
                    onClick={onClearAllLayers}
                    aria-label={`Clear all ${visibleCount} active layers`}
                    className="min-h-[36px] rounded-md px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear layers
                  </button>
                </div>
              )}

              {(!togglesCollapsed || mobileTab === 'layers') && (
                <div
                  className={`flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-slate-100 pb-4 md:flex-none md:pb-0 ${
                    publicTransportAccessVisible ? 'md:max-h-[58vh]' : 'md:max-h-[42vh]'
                  }`}
                >
                {/* 1. Oldham Districts */}
                <div className="flex items-center gap-2.5 px-3 py-2 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Oldham Districts on map"
                  >
                    <svg viewBox="0 0 20 16" className="h-4 w-4" fill="none">
                      <rect x="1.5" y="1.5" width="7.5" height="6" rx="1" fill={DISTRICT_SHADE_COLORS.North.fill} stroke="#1e293b" strokeWidth="0.7" />
                      <rect x="11" y="1.5" width="7.5" height="6" rx="1" fill={DISTRICT_SHADE_COLORS.East.fill} stroke="#1e293b" strokeWidth="0.7" />
                      <rect x="1.5" y="8.8" width="5" height="5.7" rx="1" fill={DISTRICT_SHADE_COLORS.West.fill} stroke="#1e293b" strokeWidth="0.7" />
                      <rect x="7.5" y="8.8" width="5" height="5.7" rx="1" fill={DISTRICT_SHADE_COLORS.Central.fill} stroke="#1e293b" strokeWidth="0.7" />
                      <rect x="13.5" y="8.8" width="5" height="5.7" rx="1" fill={DISTRICT_SHADE_COLORS.South.fill} stroke="#1e293b" strokeWidth="0.7" />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-districts"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">Oldham Districts</div>
                  </label>
                  <button
                    id="layer-toggle-districts"
                    type="button"
                    role="switch"
                    aria-checked={districtsVisible}
                    aria-label="Toggle Oldham Districts 5-shade layer visibility"
                    onClick={() => onToggleDistrictsVisible(!districtsVisible)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      districtsVisible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        districtsVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 1b. Oldham Wards */}
                <div className="flex items-center gap-2.5 px-3 py-2 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Oldham Wards on map"
                  >
                    <svg
                      viewBox="0 0 20 16"
                      className="h-4 w-4 text-teal-900"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <path d="M2 4.5 8.5 2l9 2.5-1.5 8.5-7 1.5L2.5 11Z" fill="rgba(15,118,110,0.08)" />
                      <path d="M8.5 2 9 14.5M2.3 8.2l14.2-.8" strokeWidth="1.1" />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-wards"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">Oldham Wards</div>
                  </label>
                  <button
                    id="layer-toggle-wards"
                    type="button"
                    role="switch"
                    aria-checked={wardsVisible}
                    aria-label="Toggle Oldham Wards boundary layer visibility"
                    onClick={() => onToggleWardsVisible(!wardsVisible)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      wardsVisible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        wardsVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Existing Youth Offer
                </div>

                {/* 1c. Existing Youth Offer */}
                <div className={`flex items-center gap-2.5 px-3 transition-colors hover:bg-slate-50/80 ${existingOfferVisible ? 'py-1.5' : 'py-2'}`}>
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Existing Youth Offer public venue pins on map"
                  >
                    <ExistingOfferPinIcon size="sm" />
                  </span>
                  <label
                    htmlFor="layer-toggle-existing-offer"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Existing Youth Offer
                    </div>
                    {existingOfferVisible && (
                      <div className="text-[10px] text-slate-500 truncate">
                        {existingOfferSelectedGroups.length > 0
                          ? `${existingOfferSelectedGroups.join(', ')} · ${filteredExistingOfferVenues.length} venues · ${totalFilteredOffers} offers`
                          : `${filteredExistingOfferVenues.length} venues · ${totalFilteredOffers} offers`}
                      </div>
                    )}
                  </label>
                  <button
                    id="layer-toggle-existing-offer"
                    type="button"
                    role="switch"
                    aria-checked={existingOfferVisible}
                    aria-label="Toggle Existing Youth Offer layer visibility"
                    onClick={() => {
                      const next = !existingOfferVisible;
                      onToggleExistingOfferVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer ${
                      existingOfferVisible ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        existingOfferVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 1c-haf. HAF (Holiday Activities & Food) */}
                <div className={`flex items-center gap-2.5 px-3 transition-colors hover:bg-slate-50/80 ${hafProvisionVisible ? 'py-1.5' : 'py-2'}`}>
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Oldham HAF (Holiday Activities & Food) venue pins on map"
                  >
                    <HafPinIcon size="sm" status="winter_2026_confirmed" />
                  </span>
                  <label
                    htmlFor="layer-toggle-haf-provision"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      HAF (Holiday Activities &amp; Food)
                    </div>
                    {hafProvisionVisible && (
                      <div className="text-[10px] text-slate-500 truncate tabular-nums">
                        {filteredHafOffers.length} venues ·{' '}
                        {
                          filteredHafOffers.filter(
                            (o) => o.evidenceStatusId === 'winter_2026_confirmed'
                          ).length
                        }{' '}
                        Winter 2026
                      </div>
                    )}
                  </label>
                  <button
                    id="layer-toggle-haf-provision"
                    type="button"
                    role="switch"
                    aria-checked={hafProvisionVisible}
                    aria-label="Toggle HAF Holiday Activities and Food layer visibility"
                    onClick={() => {
                      const next = !hafProvisionVisible;
                      onToggleHafProvisionVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setHafProvisionOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 cursor-pointer ${
                      hafProvisionVisible ? 'bg-orange-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        hafProvisionVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 1c-ii. Activity access gap map (independent 4-state 250 m map overlay) */}
                <div className="flex items-center gap-2.5 px-3 py-2 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="grid h-5 w-5 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded-xs border border-slate-400/50"
                    title="Activity access gap map: 4-state outward & return public transport coverage across Oldham"
                  >
                    <span className="bg-emerald-600" />
                    <span className="bg-amber-500" />
                    <span className="bg-rose-600" />
                    <span className="bg-slate-400" />
                  </span>
                  <label
                    htmlFor="layer-toggle-activity-gap-map"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Activity access gap map
                    </div>
                  </label>
                  <button
                    id="layer-toggle-activity-gap-map"
                    type="button"
                    role="switch"
                    aria-checked={activityGapMapVisible}
                    aria-label="Toggle Activity access gap map overlay visibility"
                    onClick={() => {
                      const next = !activityGapMapVisible;
                      onToggleActivityGapMapVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setActivityGapMapOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                      activityGapMapVisible ? 'bg-emerald-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        activityGapMapVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Community Assets
                </div>

                {/* 1d. Oldham Libraries */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-700 text-white"
                    title="Oldham Libraries"
                  >
                    <BookOpen className="h-3 w-3" />
                  </span>
                  <label
                    htmlFor="layer-toggle-oldham-libraries"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Libraries
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {filteredLibraries.length} {filteredLibraries.length === 1 ? 'library' : 'libraries'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-oldham-libraries"
                    type="button"
                    role="switch"
                    aria-checked={librariesVisible}
                    aria-label="Toggle Oldham Libraries layer visibility"
                    onClick={() => {
                      const next = !librariesVisible;
                      onToggleLibrariesVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 cursor-pointer ${
                      librariesVisible ? 'bg-indigo-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        librariesVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 1e. Faith buildings */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-700 text-white"
                    title="Faith buildings plotted across Oldham"
                  >
                    <Landmark className="h-3 w-3" />
                  </span>
                  <label
                    htmlFor="layer-toggle-faith-buildings"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Faith buildings
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {MAPPED_FAITH_BUILDINGS_SUMMARY.christian} Christian · {MAPPED_FAITH_BUILDINGS_SUMMARY.muslim} Muslim · {MAPPED_FAITH_BUILDINGS_SUMMARY.hindu} Hindu
                    </div>
                  </label>
                  <button
                    id="layer-toggle-faith-buildings"
                    type="button"
                    role="switch"
                    aria-checked={faithBuildingsVisible}
                    aria-label="Toggle Faith buildings layer visibility"
                    onClick={() => {
                      const next = !faithBuildingsVisible;
                      onToggleFaithBuildingsVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 cursor-pointer ${
                      faithBuildingsVisible ? 'bg-amber-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        faithBuildingsVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 1f. Parks & Open Spaces (Oldham Open Space Study 2022 + Green Infrastructure) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
                    title="Oldham Open Space Study 2022 ward shading + 59 mapped parks & 116 public playgrounds"
                  >
                    <Trees className="h-3 w-3" />
                  </span>
                  <label
                    htmlFor="layer-toggle-parks-open-space"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Parks &amp; Open Spaces
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {parksSummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-parks-open-space"
                    type="button"
                    role="switch"
                    aria-checked={parksOpenSpaceVisible}
                    aria-label="Toggle Parks and Open Spaces layer visibility"
                    onClick={() => {
                      const next = !parksOpenSpaceVisible;
                      onToggleParksOpenSpaceVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                      parksOpenSpaceVisible ? 'bg-emerald-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        parksOpenSpaceVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 1g. Health services (verified public NHS & commissioned services) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-700 text-white"
                    title="Verified public health services (GP surgeries, health centres, CAMHS, sexual health & recovery)"
                  >
                    <HealthCategoryGlyph category="gp_surgery" className="h-3 w-3" />
                  </span>
                  <label
                    htmlFor="layer-toggle-health-services"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Health services
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {healthServicesVisible
                        ? `${filteredHealthVenues.length} venues · ${totalFilteredHealthServices} clinics · ${filteredNonMappedHealthServices.length} outreach/digital`
                        : `${HEALTH_SUMMARY.verifiedMappedVenues} verified venues · ${HEALTH_SUMMARY.verifiedPatientFacingServices} clinics · ${HEALTH_SERVICES_CHECKED_DATE}`}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-health-services"
                    type="button"
                    role="switch"
                    aria-checked={healthServicesVisible}
                    aria-label="Toggle Health services layer visibility"
                    onClick={() => {
                      const next = !healthServicesVisible;
                      onToggleHealthServicesVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setHealthServicesOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 cursor-pointer ${
                      healthServicesVisible ? 'bg-sky-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        healthServicesVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Demographic Profile
                </div>

                {/* 2. Population (2025 model) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title={
                      population2025Visible && showPopulationCircles
                        ? 'Teal proportional circles on map'
                        : 'Sequential shading on map'
                    }
                  >
                    {population2025Visible && showPopulationCircles ? (
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-teal-600 shadow-xs ring-1 ring-slate-300" />
                    ) : (
                      <span
                        className="h-3 w-4 rounded-xs border border-black/15"
                        style={{
                          background: 'linear-gradient(90deg, #fef0d9 0%, #fc8d59 50%, #b30000 100%)',
                        }}
                      />
                    )}
                  </span>
                  <label
                    htmlFor="layer-toggle-population-2025"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Population (2025 model)
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {pop2025SummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-population-2025"
                    type="button"
                    role="switch"
                    aria-checked={population2025Visible}
                    aria-label="Toggle Population (2025 model) layer visibility"
                    onClick={() => {
                      const next = !population2025Visible;
                      onTogglePopulation2025Visible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      population2025Visible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        population2025Visible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 3. Population (2024 ONS) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title={
                      population2024Visible && showPopulationCircles
                        ? 'Teal proportional circles on map'
                        : 'Sequential shading on map'
                    }
                  >
                    {population2024Visible && showPopulationCircles ? (
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-teal-600 shadow-xs ring-1 ring-slate-300" />
                    ) : (
                      <span
                        className="h-3 w-4 rounded-xs border border-black/15"
                        style={{
                          background: 'linear-gradient(90deg, #fef0d9 0%, #fc8d59 50%, #b30000 100%)',
                        }}
                      />
                    )}
                  </span>
                  <label
                    htmlFor="layer-toggle-population-2024"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Population (2024 ONS)
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {pop2024SummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-population-2024"
                    type="button"
                    role="switch"
                    aria-checked={population2024Visible}
                    aria-label="Toggle Population (2024 ONS) layer visibility"
                    onClick={() => {
                      const next = !population2024Visible;
                      onTogglePopulation2024Visible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      population2024Visible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        population2024Visible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 3b. Population projections (ONS 2022-based SNPP) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <span
                      className="h-3 w-4 rounded-xs border border-black/15"
                      style={{
                        background: 'linear-gradient(90deg, #be123c 0%, #e2e8f0 50%, #0f766e 100%)',
                      }}
                    />
                  </span>
                  <label htmlFor="layer-toggle-pop-projections" className="min-w-0 flex-1 cursor-pointer leading-tight">
                    <div className="text-xs font-semibold text-slate-900 truncate">Population projections</div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">{popProjSummaryMeta}</div>
                  </label>
                  <button
                    id="layer-toggle-pop-projections"
                    type="button"
                    role="switch"
                    aria-checked={popProjectionsVisible}
                    aria-label="Toggle Population projections layer visibility"
                    onClick={() => {
                      const next = !popProjectionsVisible;
                      onTogglePopProjectionsVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 cursor-pointer ${
                      popProjectionsVisible ? 'bg-indigo-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        popProjectionsVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 5. Ethnicity (Census 2021) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Census 2021 multi-group ethnicity breakdown on map"
                  >
                    <EthnicityMiniDonut
                      breakdown={ethnicityBoroughSummary.broadBreakdown}
                      size={18}
                    />
                  </span>
                  <label
                    htmlFor="layer-toggle-ethnicity"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Ethnicity Profile
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {ethnicitySummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-ethnicity"
                    type="button"
                    role="switch"
                    aria-checked={ethnicityVisible}
                    aria-label="Toggle Ethnicity Profile layer visibility"
                    onClick={() => {
                      const next = !ethnicityVisible;
                      onToggleEthnicityVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer ${
                      ethnicityVisible ? 'bg-blue-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        ethnicityVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 5b. Disability & SEND Prevalence */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Purple sequential Disability and SEND prevalence shading on map"
                  >
                    <span
                      className="h-3 w-4 rounded-xs border border-black/15"
                      style={{
                        background: 'linear-gradient(90deg, #f3e8ff 0%, #a855f7 50%, #581c87 100%)',
                      }}
                    />
                  </span>
                  <label
                    htmlFor="layer-toggle-disability-send"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Disability &amp; SEND prevalence
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {disabilitySendSummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-disability-send"
                    type="button"
                    role="switch"
                    aria-checked={disabilitySendVisible}
                    aria-label="Toggle Disability and SEND prevalence layer visibility"
                    onClick={() => {
                      const next = !disabilitySendVisible;
                      onToggleDisabilitySendVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 cursor-pointer ${
                      disabilitySendVisible ? 'bg-purple-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        disabilitySendVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 5f. Care experienced children & Early Help / CSC */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <span className="h-3 w-3 rounded-full bg-emerald-600 ring-2 ring-emerald-200" />
                  </span>
                  <label htmlFor="layer-toggle-early-help-csc" className="min-w-0 flex-1 cursor-pointer leading-tight">
                    <div className="text-xs font-semibold text-slate-900 truncate">Early Help &amp; CSC</div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">{earlyHelpCscSummaryMeta}</div>
                  </label>
                  <button
                    id="layer-toggle-early-help-csc"
                    type="button"
                    role="switch"
                    aria-checked={earlyHelpCscVisible}
                    aria-label="Toggle Early Help and CSC layer visibility"
                    onClick={() => {
                      const next = !earlyHelpCscVisible;
                      onToggleEarlyHelpCscVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                      earlyHelpCscVisible ? 'bg-emerald-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        earlyHelpCscVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 5h. Young carers (ONS Census 2021 RM113 + DfE Jan 2026 SPC) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <span
                      className="h-3 w-4 rounded-xs border border-black/15"
                      style={{
                        background: 'linear-gradient(90deg, #fef3c7 0%, #f59e0b 55%, #78350f 100%)',
                      }}
                    />
                  </span>
                  <label htmlFor="layer-toggle-young-carers" className="min-w-0 flex-1 cursor-pointer leading-tight">
                    <div className="text-xs font-semibold text-slate-900 truncate">Young carers</div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">{youngCarersSummaryMeta}</div>
                  </label>
                  <button
                    id="layer-toggle-young-carers"
                    type="button"
                    role="switch"
                    aria-checked={youngCarersVisible}
                    aria-label="Toggle Young carers layer visibility"
                    onClick={() => {
                      const next = !youngCarersVisible;
                      onToggleYoungCarersVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 cursor-pointer ${
                      youngCarersVisible ? 'bg-amber-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        youngCarersVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 7. Asylum and Refugee Provision (Young refugees) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Public service venue pins on map"
                  >
                    <VenuePinIcon size="sm" />
                  </span>
                  <label
                    htmlFor="layer-toggle-asylum"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Asylum and Refugee Provision
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {ASYLUM_SUPPORT_VENUES.length} public venues · {OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL} support · 25 UASC
                    </div>
                  </label>
                  <button
                    id="layer-toggle-asylum"
                    type="button"
                    role="switch"
                    aria-checked={asylumVisible}
                    aria-label="Toggle Asylum and Refugee Provision venues and borough support card"
                    onClick={() => {
                      const next = !asylumVisible;
                      onToggleAsylumVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      asylumVisible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        asylumVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 5c. Gender Profile */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <span
                      className="h-3 w-4 rounded-xs border border-black/15"
                      style={{
                        background: 'linear-gradient(90deg, #ec4899 0%, #e2e8f0 50%, #0ea5e9 100%)',
                      }}
                    />
                  </span>
                  <label htmlFor="layer-toggle-gender-profile" className="min-w-0 flex-1 cursor-pointer leading-tight">
                    <div className="text-xs font-semibold text-slate-900 truncate">Gender profile</div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">{genderSummaryMeta}</div>
                  </label>
                  <button
                    id="layer-toggle-gender-profile"
                    type="button"
                    role="switch"
                    aria-checked={genderProfileVisible}
                    aria-label="Toggle Gender profile layer visibility"
                    onClick={() => {
                      const next = !genderProfileVisible;
                      onToggleGenderProfileVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 cursor-pointer ${
                      genderProfileVisible ? 'bg-pink-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        genderProfileVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 5d. LGBTQ+ Estimates */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <span
                      className="h-3 w-4 rounded-xs border border-black/15"
                      style={{
                        background: 'linear-gradient(90deg, #fae8ff 0%, #d946ef 50%, #701a75 100%)',
                      }}
                    />
                  </span>
                  <label htmlFor="layer-toggle-lgbtq" className="min-w-0 flex-1 cursor-pointer leading-tight">
                    <div className="text-xs font-semibold text-slate-900 truncate">LGBTQ+ estimates</div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">{lgbtqSummaryMeta}</div>
                  </label>
                  <button
                    id="layer-toggle-lgbtq"
                    type="button"
                    role="switch"
                    aria-checked={lgbtqVisible}
                    aria-label="Toggle LGBTQ+ estimates layer visibility"
                    onClick={() => {
                      const next = !lgbtqVisible;
                      onToggleLgbtqVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 cursor-pointer ${
                      lgbtqVisible ? 'bg-fuchsia-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        lgbtqVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 4. Deprivation (2025) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Purple ward decile shading on map"
                  >
                    <span
                      className="h-3 w-4 rounded-xs border border-black/15"
                      style={{
                        background: 'linear-gradient(90deg, #49006a 0%, #ae017e 50%, #fff7f3 100%)',
                      }}
                    />
                  </span>
                  <label
                    htmlFor="layer-toggle-deprivation"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Deprivation (2025)
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">{depSummaryMeta}</div>
                  </label>
                  <button
                    id="layer-toggle-deprivation"
                    type="button"
                    role="switch"
                    aria-checked={deprivationVisible}
                    aria-label="Toggle Deprivation (2025) layer visibility"
                    onClick={() => {
                      const next = !deprivationVisible;
                      onToggleDeprivationVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      deprivationVisible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        deprivationVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6. Children in low-income families */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Amber-copper sequential children in low-income families shading on map"
                  >
                    <span
                      className="h-3 w-4 rounded-xs border border-black/15"
                      style={{
                        background: 'linear-gradient(90deg, #fef3c7 0%, #f59e0b 50%, #92400e 100%)',
                      }}
                    />
                  </span>
                  <label
                    htmlFor="layer-toggle-low-income"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Children in low-income families
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {lowIncomeSummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-low-income"
                    type="button"
                    role="switch"
                    aria-checked={lowIncomeVisible}
                    aria-label="Toggle Children in low-income families layer visibility"
                    onClick={() => {
                      const next = !lowIncomeVisible;
                      onToggleLowIncomeVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 cursor-pointer ${
                      lowIncomeVisible ? 'bg-amber-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        lowIncomeVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 5e. Free School Meals */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <span
                      className="h-3 w-4 rounded-xs border border-black/15"
                      style={{
                        background: 'linear-gradient(90deg, #ffedd5 0%, #f97316 50%, #7c2d12 100%)',
                      }}
                    />
                  </span>
                  <label htmlFor="layer-toggle-fsm" className="min-w-0 flex-1 cursor-pointer leading-tight">
                    <div className="text-xs font-semibold text-slate-900 truncate">Free school meals</div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">{fsmSummaryMeta}</div>
                  </label>
                  <button
                    id="layer-toggle-fsm"
                    type="button"
                    role="switch"
                    aria-checked={fsmVisible}
                    aria-label="Toggle Free school meals layer visibility"
                    onClick={() => {
                      const next = !fsmVisible;
                      onToggleFsmVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 cursor-pointer ${
                      fsmVisible ? 'bg-orange-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        fsmVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Education, Employment and Skills
                </div>

                {/* 6b. Ward NEET (16–17) & Public Education Pack */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-4 shrink-0 rounded-xs border border-indigo-900/30"
                    style={{
                      background:
                        'linear-gradient(90deg, #e0e7ff 0%, #818cf8 45%, #4f46e5 75%, #1e1b4b 100%)',
                    }}
                    title="Ward-level NEET 16–17 overlay (compatible with Public transport access heat map)"
                  />
                  <label
                    htmlFor="layer-toggle-neet"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      NEET ages 16–17
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {neetPeriod === 'june_2026'
                        ? `June 2026 · 20 wards · Borough ${educationPack?.neet.boroughBenchmark.june_2026 ?? 3.7}%`
                        : `June 2024 · 20 wards · Borough ${educationPack?.neet.boroughBenchmark.june_2024 ?? 4.7}%`}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-neet"
                    type="button"
                    role="switch"
                    aria-checked={neetVisible}
                    aria-label="Toggle NEET ages 16–17 layer visibility"
                    onClick={() => {
                      const next = !neetVisible;
                      onToggleNeetVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 cursor-pointer ${
                      neetVisible ? 'bg-indigo-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        neetVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6c. Participation in education and training (Partial evidence · college learner & school roll headcounts) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-3.5 w-4 shrink-0 items-center justify-center rounded-xs border border-violet-900/25 bg-violet-100"
                    title="Participation in education and training — college learner figures & Jan 2026 school rolls (Partial evidence)"
                  >
                    <span className="h-2 w-2 rounded-full bg-violet-700" />
                  </span>
                  <label
                    htmlFor="layer-toggle-participation"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        Participation in education and training
                      </span>
                    </div>
                    <div className="text-[10px] text-amber-800 truncate tabular-nums">
                      Partial evidence ·{' '}
                      {PARTICIPATION_BOROUGH_SUMMARY.fe16to18Combined.toLocaleString('en-GB')} FE
                      16–18 +{' '}
                      {PARTICIPATION_BOROUGH_SUMMARY.oldhamCollegeApprentices.toLocaleString(
                        'en-GB'
                      )}{' '}
                      appr. · {PARTICIPATION_BOROUGH_SUMMARY.schoolRollSites} school rolls
                    </div>
                  </label>
                  <button
                    id="layer-toggle-participation"
                    type="button"
                    role="switch"
                    aria-checked={participationVisible}
                    aria-label="Toggle Participation in education and training layer visibility"
                    onClick={() => {
                      const next = !participationVisible;
                      onToggleParticipationVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setParticipationSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 cursor-pointer ${
                      participationVisible ? 'bg-violet-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        participationVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6d. School attendance (106 schools across 20 wards & 5 districts) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-4 shrink-0 rounded-xs border border-emerald-950/30"
                    style={{
                      background:
                        'linear-gradient(90deg, #be123c 0%, #ea580c 30%, #d97706 58%, #0d9488 80%, #047857 100%)',
                    }}
                    title="School attendance ward & district choropleth + 106 school dots"
                  />
                  <label
                    htmlFor="layer-toggle-school-attendance"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      School attendance
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {schoolAttendanceSummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-school-attendance"
                    type="button"
                    role="switch"
                    aria-checked={schoolAttendanceVisible}
                    aria-label="Toggle School attendance layer visibility"
                    onClick={() => {
                      const next = !schoolAttendanceVisible;
                      onToggleSchoolAttendanceVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setSchoolAttendanceSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                      schoolAttendanceVisible ? 'bg-emerald-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        schoolAttendanceVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6e. Persistent absence (≥10% & severe ≥50% hotspot heat map) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="relative flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Thermal heat map of school-level persistent & severe absence"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-4.5 w-4.5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <radialGradient id="pa-heat-swatch" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#450a0a" />
                          <stop offset="40%" stopColor="#dc2626" />
                          <stop offset="72%" stopColor="#f97316" />
                          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.32" />
                        </radialGradient>
                      </defs>
                      <circle cx="10" cy="10" r="8.5" fill="url(#pa-heat-swatch)" />
                      <circle cx="10" cy="10" r="2.2" fill="#ffffff" stroke="#7f1d1d" strokeWidth="1" />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-persistent-absence"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Persistent absence
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {persistentAbsenceSummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-persistent-absence"
                    type="button"
                    role="switch"
                    aria-checked={persistentAbsenceVisible}
                    aria-label="Toggle Persistent absence layer visibility"
                    onClick={() => {
                      const next = !persistentAbsenceVisible;
                      onTogglePersistentAbsenceVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setPersistentAbsenceSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 cursor-pointer ${
                      persistentAbsenceVisible ? 'bg-rose-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        persistentAbsenceVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6c. Suspensions and exclusions (independent school-level DfE heat map layer) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="relative flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Heat map of school-level DfE suspensions and permanent exclusions"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-4.5 w-4.5"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <radialGradient id="exclusions-heat-swatch" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#4c0519" />
                          <stop offset="38%" stopColor="#e11d48" />
                          <stop offset="72%" stopColor="#f97316" />
                          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.32" />
                        </radialGradient>
                      </defs>
                      <circle cx="10" cy="10" r="8.5" fill="url(#exclusions-heat-swatch)" />
                      <circle cx="10" cy="10" r="2.2" fill="#0f172a" stroke="#ffffff" strokeWidth="1" />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-exclusions"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Suspensions and exclusions
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {exclusionsSummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-exclusions"
                    type="button"
                    role="switch"
                    aria-checked={exclusionsVisible}
                    aria-label="Toggle Suspensions and exclusions layer visibility"
                    onClick={() => {
                      const next = !exclusionsVisible;
                      onToggleExclusionsVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setExclusionsSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 cursor-pointer ${
                      exclusionsVisible ? 'bg-rose-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        exclusionsVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6f. Ward attainment (Oldham JSNA pp. 6–7) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-4 shrink-0 rounded-xs border border-teal-950/25"
                    style={{
                      background: activeWardAttainmentCfg.higherIsNeed
                        ? 'linear-gradient(90deg, #fef3c7 0%, #fbbf24 30%, #f97316 58%, #dc2626 82%, #881337 100%)'
                        : 'linear-gradient(90deg, #be123c 0%, #f97316 30%, #f59e0b 58%, #0d9488 80%, #047857 100%)',
                    }}
                    title="Ward attainment choropleth (20 wards & 5 districts)"
                  />
                  <label
                    htmlFor="layer-toggle-ward-attainment"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Ward attainment
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {wardAttainmentSummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-ward-attainment"
                    type="button"
                    role="switch"
                    aria-checked={wardAttainmentVisible}
                    aria-label="Toggle Ward attainment layer visibility"
                    onClick={() => {
                      const next = !wardAttainmentVisible;
                      onToggleWardAttainmentVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setWardAttainmentSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      wardAttainmentVisible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        wardAttainmentVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6f-b. Apprenticeship take-up (DfE ILR & ONS Explore Local Statistics · E08000004) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-3.5 w-4 shrink-0 items-center justify-center rounded-xs border border-sky-900/25 bg-sky-100"
                    title="Apprenticeship take-up — Oldham borough (E08000004) DfE ILR & ONS rates (Partial extraction)"
                  >
                    <span className="h-2 w-2 rounded-full bg-sky-700" />
                  </span>
                  <label
                    htmlFor="layer-toggle-apprenticeship"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Apprenticeship take-up
                    </div>
                    <div className="text-[10px] text-sky-800 truncate tabular-nums">
                      Borough (E08000004) · 3.3% (16–17) · 1,042/100k (16+) · 16–25+
                    </div>
                  </label>
                  <button
                    id="layer-toggle-apprenticeship"
                    type="button"
                    role="switch"
                    aria-checked={apprenticeshipVisible}
                    aria-label="Toggle Apprenticeship take-up layer visibility"
                    onClick={() => {
                      const next = !apprenticeshipVisible;
                      onToggleApprenticeshipVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setApprenticeshipSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 cursor-pointer ${
                      apprenticeshipVisible ? 'bg-sky-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        apprenticeshipVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6g. Youth unemployment aged 18–24 (Nomis May 2026 via Oldham JSNA) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-4 shrink-0 rounded-xs border border-amber-950/25"
                    style={{
                      background:
                        'linear-gradient(90deg, #fef3c7 0%, #fbbf24 30%, #f97316 58%, #dc2626 82%, #881337 100%)',
                    }}
                    title="Youth unemployment aged 18–24 choropleth (20 wards & 5 districts)"
                  />
                  <label
                    htmlFor="layer-toggle-youth-unemployment"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Youth unemployment
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {youthUnemploymentSummaryMeta}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-youth-unemployment"
                    type="button"
                    role="switch"
                    aria-checked={youthUnemploymentVisible}
                    aria-label="Toggle Youth unemployment layer visibility"
                    onClick={() => {
                      const next = !youthUnemploymentVisible;
                      onToggleYouthUnemploymentVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setYouthUnemploymentSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 cursor-pointer ${
                      youthUnemploymentVisible ? 'bg-amber-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        youthUnemploymentVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 6h. Destination measures (Partial evidence · FFP p.55 & p.57 Positive Steps NEET service) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-4 shrink-0 rounded-xs border border-cyan-950/25"
                    style={{
                      background:
                        'linear-gradient(90deg, #e2e8f0 0%, #22d3ee 40%, #0891b2 72%, #0e7490 100%)',
                    }}
                    title="Destination measures — Positive Steps NEET service destinations & cohort distribution (Partial evidence, FFP p.55/57)"
                  />
                  <label
                    htmlFor="layer-toggle-destination-measures"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Destination measures
                    </div>
                    <div className="text-[10px] text-amber-800 truncate tabular-nums">
                      Partial evidence · 42.09% seeking EET · 36.99% not yet ready (FFP p.57)
                    </div>
                  </label>
                  <button
                    id="layer-toggle-destination-measures"
                    type="button"
                    role="switch"
                    aria-checked={destinationMeasuresVisible}
                    aria-label="Toggle Destination measures layer visibility"
                    onClick={() => {
                      const next = !destinationMeasuresVisible;
                      onToggleDestinationMeasuresVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setDestinationMeasuresSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 cursor-pointer ${
                      destinationMeasuresVisible ? 'bg-cyan-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        destinationMeasuresVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Health and Wellbeing
                </div>

                {/* Health & Wellbeing: CAMHS waiting times (Partial evidence – substantial data obtained) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-4 shrink-0 rounded-xs border border-violet-950/25"
                    style={{
                      background:
                        'linear-gradient(90deg, #5b21b6 0%, #7c3aed 60%, #a78bfa 100%)',
                    }}
                    title="CAMHS waiting times (Pennine Care NHS FT / Oldham ICP · Partial evidence – substantial data obtained)"
                  />
                  <label
                    htmlFor="layer-toggle-camhs"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      CAMHS waiting times
                    </div>
                    <div className="text-[10px] text-amber-800 truncate tabular-nums">
                      {camhsVisible
                        ? 'Partial · 12.2w avg wait (Sep 25) · 744 list (Q4 25/26)'
                        : 'Partial · 12.2w avg · 744 list · Autism 17m · +200% refs'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-camhs"
                    type="button"
                    role="switch"
                    aria-checked={camhsVisible}
                    aria-label="Toggle CAMHS waiting times layer visibility"
                    onClick={() => {
                      const next = !camhsVisible;
                      onToggleCamhsVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setCamhsSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 cursor-pointer ${
                      camhsVisible ? 'bg-violet-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        camhsVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* Health & Wellbeing: Obesity Reception and Year 6 (Partial evidence · R031 FFP pp.50–54) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-4 shrink-0 rounded-xs border border-rose-950/25"
                    style={{
                      background:
                        'linear-gradient(90deg, #0f766e 0%, #f59e0b 52%, #be123c 100%)',
                    }}
                    title="Obesity Reception and Year 6 (NCMP child weight · Partial evidence, FFP pp.50–54)"
                  />
                  <label
                    htmlFor="layer-toggle-obesity"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Obesity (Reception &amp; Year 6)
                    </div>
                    <div className="text-[10px] text-amber-800 truncate tabular-nums">
                      {obesityVisible
                        ? `Partial · ${OBESITY_BENCHMARKS[obesityStage].stageLabel}: ${OBESITY_BENCHMARKS[obesityStage].oldhamObesity2024_25Pct.toFixed(1)}% obese`
                        : 'Partial evidence · R: 10.2% obese · Y6: 26.1% obese (24/25)'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-obesity"
                    type="button"
                    role="switch"
                    aria-checked={obesityVisible}
                    aria-label="Toggle Obesity Reception and Year 6 layer visibility"
                    onClick={() => {
                      const next = !obesityVisible;
                      onToggleObesityVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setObesitySettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 cursor-pointer ${
                      obesityVisible ? 'bg-rose-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        obesityVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Education &amp; Schools
                </div>

                {/* 9. Education places */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Education places pins on map"
                  >
                    <EducationPinIcon category="College and university" size="sm" />
                  </span>
                  <label
                    htmlFor="layer-toggle-education-places"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Education places
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {educationPlacesVisible
                        ? `${filteredEducationRecords.length} records · ${filteredEducationPositions.length} positions · ${educationDistinctWardCount} wards`
                        : '135 places · 129 with headcounts · 20 wards'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-education-places"
                    type="button"
                    role="switch"
                    aria-checked={educationPlacesVisible}
                    aria-label="Toggle Education places layer visibility"
                    onClick={() => {
                      const next = !educationPlacesVisible;
                      onToggleEducationPlacesVisible(next);
                      if (next) setDataCollapsed(false);
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      educationPlacesVisible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        educationPlacesVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 10. Pupils (standalone heat map of published headcount & capacity figures over sites) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Heat map of published pupil rolls and capacity figures over education places"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-4 w-4"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <radialGradient id="pupils-heat-swatch" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#881337" />
                          <stop offset="42%" stopColor="#ef4444" />
                          <stop offset="74%" stopColor="#fb923c" />
                          <stop offset="100%" stopColor="#fde047" stopOpacity="0.35" />
                        </radialGradient>
                      </defs>
                      <circle cx="10" cy="10" r="8.5" fill="url(#pupils-heat-swatch)" />
                      <circle cx="10" cy="10" r="2.2" fill="#7f1d1d" stroke="#ffffff" strokeWidth="1" />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-pupils"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Pupils
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {pupilsHeatmapVisible
                        ? pupilsHeatmapMetric === 'rolls_and_colleges'
                          ? `Heat map · ${pupilsSummaryStats.siteCount} sites · rolls & colleges`
                          : `Heat map · ${pupilsSummaryStats.siteCount} sites · ${pupilsSummaryStats.totalSingleMetric.toLocaleString('en-GB')}`
                        : 'Heat map of numbers over places'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-pupils"
                    type="button"
                    role="switch"
                    aria-checked={pupilsHeatmapVisible}
                    aria-label="Toggle Pupils heat map layer"
                    onClick={() => {
                      const next = !pupilsHeatmapVisible;
                      onTogglePupilsHeatmapVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setPupilsSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 cursor-pointer ${
                      pupilsHeatmapVisible ? 'bg-rose-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        pupilsHeatmapVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 11. Education coverage (standalone proximity guide overlay using education category colours) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Visual proximity guide around filtered education places using category colours"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-4 w-4"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="10"
                        cy="10"
                        r="8"
                        fill={
                          educationCategory !== 'all'
                            ? `${EDUCATION_CATEGORY_STYLES[educationCategory].color}33`
                            : 'rgba(13, 148, 136, 0.24)'
                        }
                        stroke={
                          educationCategory !== 'all'
                            ? EDUCATION_CATEGORY_STYLES[educationCategory].selectedColor
                            : '#115e59'
                        }
                        strokeWidth="1.5"
                      />
                      <circle
                        cx="10"
                        cy="10"
                        r="2.6"
                        fill={
                          educationCategory !== 'all'
                            ? EDUCATION_CATEGORY_STYLES[educationCategory].color
                            : '#0d9488'
                        }
                      />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-education-coverage"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Education coverage
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {educationCoverageVisible
                        ? `${activeCoverageRadiusOption.shortLabel} proximity guide · ${
                            educationCategory !== 'all'
                              ? educationCategory
                              : educationCoverageColorMode === 'category'
                                ? 'Category colours'
                                : 'Single colour'
                          }`
                        : 'Proximity guide · category colours'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-education-coverage"
                    type="button"
                    role="switch"
                    aria-checked={educationCoverageVisible}
                    aria-label="Toggle Education coverage colour zones"
                    onClick={() => {
                      const next = !educationCoverageVisible;
                      onToggleEducationCoverageVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setEducationCoverageSettingsOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 cursor-pointer ${
                      educationCoverageVisible ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        educationCoverageVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-50/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Public Transport
                </div>

                {/* 12. Bus stops (independent switch) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <BusPinIcon size="sm" className="shrink-0" />
                  <label
                    htmlFor="layer-toggle-bus-stops"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Bus stops
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {transitMeta
                        ? `${transitMeta.counts.busStopsTotal.toLocaleString('en-GB')} stops · clustered at borough zoom`
                        : transitLoading
                          ? 'Loading TfGM & NaPTAN stops…'
                          : 'TfGM scheduled + DfT NaPTAN'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-bus-stops"
                    type="button"
                    role="switch"
                    aria-checked={busStopsVisible}
                    aria-label="Toggle Bus stops layer"
                    onClick={() => {
                      const next = !busStopsVisible;
                      onToggleBusStopsVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setPublicTransportOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 cursor-pointer ${
                      busStopsVisible ? 'bg-sky-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        busStopsVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 13. Bus routes (independent switch) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Scheduled bus route lines inside Oldham (expandable to full route on selection)"
                  >
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                      <path
                        d="M2.5 14.5C5.5 14.5 6.5 5.5 10 5.5C13.5 5.5 14.5 14.5 17.5 14.5"
                        stroke="#0284c7"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <circle cx="3.5" cy="14.5" r="2" fill="#0284c7" stroke="#ffffff" strokeWidth="1" />
                      <circle cx="16.5" cy="14.5" r="2" fill="#0284c7" stroke="#ffffff" strokeWidth="1" />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-bus-routes"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Bus routes
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {transitMeta
                        ? `${transitMeta.counts.busServices} scheduled services · local sections`
                        : 'Scheduled bus routes in Oldham'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-bus-routes"
                    type="button"
                    role="switch"
                    aria-checked={busRoutesVisible}
                    aria-label="Toggle Bus routes layer"
                    onClick={() => {
                      const next = !busRoutesVisible;
                      onToggleBusRoutesVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setPublicTransportOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 cursor-pointer ${
                      busRoutesVisible ? 'bg-sky-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        busRoutesVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 14. Metrolink stops (independent switch) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <TramPinIcon size="sm" className="shrink-0" />
                  <label
                    htmlFor="layer-toggle-tram-stops"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Metrolink stops
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {transitMeta
                        ? `${transitMeta.counts.tramStopsTotal} platform stops · Oldham–Rochdale line`
                        : 'Metrolink tram platforms'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-tram-stops"
                    type="button"
                    role="switch"
                    aria-checked={tramStopsVisible}
                    aria-label="Toggle Metrolink stops layer"
                    onClick={() => {
                      const next = !tramStopsVisible;
                      onToggleTramStopsVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setPublicTransportOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 cursor-pointer ${
                      tramStopsVisible ? 'bg-pink-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        tramStopsVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 15. Metrolink routes (independent switch) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Scheduled Metrolink tram route lines"
                  >
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                      <path
                        d="M2.5 14L7.5 6.5L13 12.5L17.5 5.5"
                        stroke="#db2777"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <polygon points="17.5,3.5 19.3,6 15.7,6" fill="#db2777" />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-tram-routes"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Metrolink routes
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {transitMeta
                        ? `${transitMeta.counts.tramServices} line (${transitMeta.counts.tramVariants} variants) · scheduled`
                        : 'Metrolink Pink Line'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-tram-routes"
                    type="button"
                    role="switch"
                    aria-checked={tramRoutesVisible}
                    aria-label="Toggle Metrolink routes layer"
                    onClick={() => {
                      const next = !tramRoutesVisible;
                      onToggleTramRoutesVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setPublicTransportOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 cursor-pointer ${
                      tramRoutesVisible ? 'bg-pink-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        tramRoutesVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 15b. Public transport access (directly beneath Metrolink routes; inline controls immediately below when ON) */}
                <div>
                  <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 shrink-0 items-center justify-center"
                      title="Scheduled public transport travel-time heat map across Oldham"
                    >
                      <span
                        className="h-3.5 w-4 rounded-xs border border-black/15"
                        style={{
                          background:
                            'linear-gradient(90deg, #16a34a 0%, #eab308 35%, #f97316 65%, #dc2626 100%)',
                        }}
                      />
                    </span>
                    <label
                      htmlFor="layer-toggle-public-transport-access"
                      className="min-w-0 flex-1 cursor-pointer leading-tight"
                    >
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        Public transport access
                      </div>
                      <div className="text-[10px] text-slate-500 truncate tabular-nums">
                        {publicTransportAccessVisible
                          ? `${accessDirection === 'getting_home' ? 'Getting home' : 'Getting there'} · ${accessPlace.label}`
                          : 'Travel-time heat map · TfGM timetable'}
                      </div>
                    </label>
                    <button
                      id="layer-toggle-public-transport-access"
                      type="button"
                      role="switch"
                      aria-checked={publicTransportAccessVisible}
                      aria-label="Toggle Public transport access travel-time heat map"
                      onClick={() =>
                        onTogglePublicTransportAccessVisible(!publicTransportAccessVisible)
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                        publicTransportAccessVisible ? 'bg-teal-700' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                          publicTransportAccessVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {publicTransportAccessVisible && (
                    <PublicTransportAccessControls
                      place={accessPlace}
                      placeOptions={accessPlaceOptions}
                      onChangePlace={onChangeAccessPlace}
                      pickPointMode={accessPickPointMode}
                      onTogglePickPointMode={onToggleAccessPickPointMode}
                      direction={accessDirection}
                      onChangeDirection={onChangeAccessDirection}
                      date={accessDate}
                      onChangeDate={onChangeAccessDate}
                      departureTimeSec={accessDepartureTimeSec}
                      onChangeDepartureTimeSec={onChangeAccessDepartureTimeSec}
                      activeShortcut={accessActiveShortcut}
                      onSelectShortcut={onSelectAccessShortcut}
                      heatmap={accessHeatmap}
                      loading={accessLoading}
                      error={accessError}
                      selectedJourney={selectedAccessJourney}
                      journeyLoading={accessJourneyLoading}
                      onClearSelectedJourney={onClearSelectedAccessJourney}
                      neetVisible={neetVisible}
                      neetPeriod={neetPeriod}
                      neetFillOpacity={neetFillOpacity}
                      onToggleNeetVisible={(next) => {
                        onToggleNeetVisible(next);
                        if (next) setDataCollapsed(false);
                      }}
                      onChangeNeetPeriod={onChangeNeetPeriod}
                      onChangeNeetFillOpacity={onChangeNeetFillOpacity}
                    />
                  )}
                </div>

                {/* 16. Timetable simulation (estimated moving vehicle positions from scheduled GTFS timetable) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center"
                    title="Animated bus and Metrolink positions estimated from published TfGM timetables"
                  >
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                      <circle
                        cx="10"
                        cy="10"
                        r="8"
                        fill={timetableSimVisible ? '#0f766e' : '#f1f5f9'}
                        stroke={timetableSimVisible ? '#0f766e' : '#64748b'}
                        strokeWidth="1.5"
                      />
                      <polygon
                        points="8,6.3 14.2,10 8,13.7"
                        fill={timetableSimVisible ? '#ffffff' : '#0f766e'}
                      />
                    </svg>
                  </span>
                  <label
                    htmlFor="layer-toggle-timetable-sim"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Timetable simulation
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {timetableSimVisible
                        ? `${simActiveVehicleCount} active vehicles · estimated positions`
                        : 'Estimated positions · UK timetable'}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-timetable-sim"
                    type="button"
                    role="switch"
                    aria-checked={timetableSimVisible}
                    aria-label="Toggle Timetable simulation playback"
                    onClick={() => onToggleTimetableSimVisible(!timetableSimVisible)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                      timetableSimVisible ? 'bg-teal-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        timetableSimVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* 17. Weekly activities & sessions (timetable, filters & single-session return travel) */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 transition-colors hover:bg-slate-50/80">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"
                    title="Weekly activities & sessions: verified timetables, filters and per-session return travel check"
                  >
                    <Calendar className="h-3 w-3" />
                  </span>
                  <label
                    htmlFor="layer-toggle-activities-weekly"
                    className="min-w-0 flex-1 cursor-pointer leading-tight"
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      Weekly activities &amp; sessions
                    </div>
                    <div className="text-[10px] text-slate-500 truncate tabular-nums">
                      {`${ACTIVITIES_SUMMARY.distinctVenues} venues · ${ACTIVITIES_SUMMARY.confirmedTimedActivities} timed + ${ACTIVITIES_SUMMARY.unconfirmedOrWithheldActivities} unconf. · return check`}
                    </div>
                  </label>
                  <button
                    id="layer-toggle-activities-weekly"
                    type="button"
                    role="switch"
                    aria-checked={activitiesAccessVisible}
                    aria-label="Toggle Weekly activities and sessions visibility"
                    onClick={() => {
                      const next = !activitiesAccessVisible;
                      onToggleActivitiesAccessVisible(next);
                      if (next) {
                        setDataCollapsed(false);
                        setActivitiesAccessOpen(true);
                      }
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                      activitiesAccessVisible ? 'bg-emerald-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        activitiesAccessVisible ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* CARD 2 (BELOW): Dedicated scrollable Data, Filters, Legends & Details card */}
          {hasDataPanelContent ? (
            <section
              aria-label="Active layer filters, legends, and area details"
              className={`${
                mobileTab === 'data' ? 'flex min-h-0 flex-1' : 'hidden'
              } pointer-events-auto flex-col overflow-hidden bg-white text-slate-900 md:flex md:rounded-xl md:border md:border-slate-200/90 md:bg-white/95 md:shadow-lg md:backdrop-blur-sm ${
                dataCollapsed ? 'md:flex-none md:shrink-0' : 'md:min-h-0 md:flex-1'
              }`}
            >
              <button
                type="button"
                onClick={() => setDataCollapsed((prev) => !prev)}
                aria-expanded={!dataCollapsed}
                className="hidden w-full shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-3.5 py-2 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer md:flex"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <SlidersHorizontal
                    className="h-3.5 w-3.5 shrink-0 text-slate-600"
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-bold tracking-tight text-slate-900">
                    Data &amp; filters
                  </span>
                  <span className="truncate text-[10.5px] font-medium text-slate-500">
                    · {dataCardAreaSubtitle}
                  </span>
                </div>
                {dataCollapsed ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                ) : (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                )}
              </button>

              {(!dataCollapsed || mobileTab === 'data') && (
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-2.5 pb-6 space-y-3 md:pb-2.5">
                  {/* Dedicated Pupils Heat Map control & ranked places card (prominent at top whenever Pupils is ON) */}
                  {pupilsHeatmapVisible && (
                    <section
                      aria-label="Pupils heat map controls and ranked places"
                      className="rounded-lg border border-rose-200/90 bg-rose-50/35 px-2.5 py-2 space-y-2.5"
                    >
                      <button
                        type="button"
                        aria-expanded={pupilsSettingsOpen}
                        onClick={() => setPupilsSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-rose-700 cursor-pointer"
                      >
                        <div className="min-w-0 leading-tight">
                          <div className="text-[11px] font-bold tracking-tight text-slate-900">
                            Pupils heat map
                          </div>
                          <div className="text-[10px] text-slate-600 tabular-nums truncate">
                            {activePupilsMetricOption.title} · {pupilsSummaryStats.siteCount}{' '}
                            {pupilsSummaryStats.siteCount === 1 ? 'site' : 'sites'} ·{' '}
                            {activePupilsRadiusOption.shortLabel} spread
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-rose-800">
                          <span>{pupilsSettingsOpen ? 'Hide' : 'Show'}</span>
                          {pupilsSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {pupilsSettingsOpen && (
                        <div className="space-y-2 pt-0.5">
                          {/* Measure switcher */}
                          <div>
                            <div className="mb-1 text-[10px] font-semibold text-slate-600">
                              Published measure
                            </div>
                            <div
                              role="group"
                              aria-label="Pupils heat map measure"
                              className="grid grid-cols-3 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
                            >
                              {PUPILS_HEATMAP_METRIC_OPTIONS.map((opt) => {
                                const isActive = pupilsHeatmapMetric === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => onChangePupilsHeatmapMetric(opt.id)}
                                    className={`min-h-[28px] rounded px-1.5 py-1 text-[10px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-rose-700 cursor-pointer ${
                                      isActive
                                        ? 'bg-white text-rose-950 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                  >
                                    {opt.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Heat spread + Type & Ward filters */}
                          <div>
                            <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-600">
                              <span>Heat spread</span>
                              <span className="font-normal text-slate-500 tabular-nums">
                                {activePupilsRadiusOption.shortLabel}
                              </span>
                            </div>
                            <div
                              role="group"
                              aria-label="Pupils heat map spread radius"
                              className="grid grid-cols-3 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
                            >
                              {PUPILS_HEATMAP_RADIUS_OPTIONS.map((opt) => {
                                const isActive = pupilsHeatmapRadius === opt.meters;
                                return (
                                  <button
                                    key={opt.meters}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => onChangePupilsHeatmapRadius(opt.meters)}
                                    className={`min-h-[26px] rounded px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-rose-700 cursor-pointer ${
                                      isActive
                                        ? 'bg-white text-rose-950 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                  >
                                    {opt.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            <div>
                              <label
                                htmlFor="pupils-type-filter"
                                className="mb-0.5 block text-[10px] font-semibold text-slate-600"
                              >
                                Type
                              </label>
                              <select
                                id="pupils-type-filter"
                                value={educationCategory}
                                onChange={(e) =>
                                  onChangeEducationCategory(
                                    e.target.value as EducationCategory | 'all'
                                  )
                                }
                                className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-900 focus:border-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-700/20"
                              >
                                <option value="all">All types (135)</option>
                                {EDUCATION_CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat} ({educationCategoryCounts[cat]})
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label
                                htmlFor="pupils-ward-filter"
                                className="mb-0.5 block text-[10px] font-semibold text-slate-600"
                              >
                                Ward
                              </label>
                              <select
                                id="pupils-ward-filter"
                                value={educationWardFilter}
                                onChange={(e) => onChangeEducationWardFilter(e.target.value)}
                                className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-900 focus:border-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-700/20"
                              >
                                <option value="all">All 20 wards</option>
                                {EDUCATION_WARDS.map((w) => (
                                  <option key={w.wardCode} value={w.wardCode}>
                                    {w.ward} ({w.count})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Clean hairline KPI summary */}
                          <div className="rounded-md border border-rose-200/70 bg-white px-2.5 py-2 space-y-1">
                            {pupilsHeatmapMetric === 'rolls_and_colleges' ? (
                              <div className="space-y-1 text-[10.5px] leading-snug text-slate-700 tabular-nums">
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="font-semibold text-slate-800">
                                    School rolls ({pupilsSummaryStats.schoolRollSites} schools)
                                  </span>
                                  <span className="font-mono font-bold text-slate-950">
                                    {pupilsSummaryStats.schoolRollTotal.toLocaleString('en-GB')}
                                  </span>
                                </div>
                                <p className="text-[9.5px] text-slate-500">
                                  Plus matching college figures shown individually below (Oldham
                                  Sixth Form: 2,376 census students on roll; The Oldham College:
                                  Approx. 6,685 provider-wide annual enrolments — kept separate from
                                  school census totals).
                                </p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 divide-x divide-slate-100">
                                <div className="pr-2">
                                  <div className="text-[9.5px] font-medium text-slate-500">
                                    {activePupilsMetricOption.title}
                                  </div>
                                  <div className="font-mono text-sm font-bold text-slate-950 tabular-nums">
                                    {pupilsSummaryStats.totalSingleMetric.toLocaleString('en-GB')}
                                  </div>
                                </div>
                                <div className="pl-2.5">
                                  <div className="text-[9.5px] font-medium text-slate-500">
                                    Plotted places
                                  </div>
                                  <div className="font-mono text-sm font-bold text-slate-950 tabular-nums">
                                    {pupilsSummaryStats.siteCount}
                                  </div>
                                </div>
                              </div>
                            )}
                            <div className="text-[9.5px] text-slate-500">
                              {activePupilsMetricOption.periodNote}
                            </div>
                          </div>

                          {/* Ranked list of places by active measure */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-700">
                              <span>Highest figures (click to locate &amp; inspect)</span>
                              <span className="font-mono font-normal text-slate-500 tabular-nums">
                                {pupilsHeatmapPoints.length}
                              </span>
                            </div>
                            {pupilsHeatmapPoints.length === 0 ? (
                              <p className="rounded-md border border-slate-200 bg-white px-2.5 py-2 text-[10.5px] text-slate-500">
                                No published figures for this measure under the current filters.
                              </p>
                            ) : (
                              <ul className="max-h-44 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200 bg-white">
                                {pupilsHeatmapPoints.map((pt) => {
                                  const isSelected =
                                    selectedEducationPositionGroup?.positionKey === pt.positionKey;
                                  return (
                                    <li key={`${pt.siteId}-${pt.metric}`}>
                                      <button
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() =>
                                          onSelectEducationPositionKey(pt.positionKey, true)
                                        }
                                        onMouseEnter={() =>
                                          onHoverEducationPositionKey?.(pt.positionKey)
                                        }
                                        onMouseLeave={() => onHoverEducationPositionKey?.(null)}
                                        className={`flex w-full items-start justify-between gap-2 px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-rose-700 cursor-pointer ${
                                          isSelected
                                            ? 'bg-rose-50/90 text-slate-950'
                                            : 'text-slate-800 hover:bg-slate-50'
                                        }`}
                                      >
                                        <div className="min-w-0 flex-1 leading-tight">
                                          <div className="truncate text-[10.5px] font-semibold">
                                            {pt.name}
                                          </div>
                                          <div className="mt-0.5 truncate text-[9.5px] text-slate-500">
                                            {pt.ward} · {pt.category}
                                            {pt.isProviderWide ? ' · Provider-wide' : ''}
                                          </div>
                                        </div>
                                        <span className="shrink-0 font-mono text-[10.5px] font-semibold text-rose-950 tabular-nums">
                                          {pt.isApproximate
                                            ? `Approx. ${pt.value.toLocaleString('en-GB')}`
                                            : pt.value.toLocaleString('en-GB')}
                                        </span>
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>

                          <p className="text-[9.5px] leading-snug text-slate-500">
                            Heat intensity weights published institutional figures at site
                            locations inside Oldham (separate from resident population layers).
                          </p>
                        </div>
                      )}
                    </section>
                  )}

                  {/* Dedicated Education Coverage control card (prominent at top whenever Education coverage is ON) */}
                  {educationCoverageVisible && (
                    <section
                      aria-label="Education coverage filters"
                      className="rounded-lg border border-indigo-200/90 bg-indigo-50/45 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={educationCoverageSettingsOpen}
                        onClick={() => setEducationCoverageSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-indigo-700 cursor-pointer"
                      >
                        <div className="min-w-0 leading-tight">
                          <div className="text-[11px] font-bold tracking-tight text-slate-900">
                            Education coverage
                          </div>
                          <div className="text-[10px] text-slate-600 tabular-nums truncate">
                            {activeCoverageRadiusOption.shortLabel} proximity guide (
                            {activeCoverageRadiusOption.walkLabel}) ·{' '}
                            {filteredEducationPositions.length}{' '}
                            {filteredEducationPositions.length === 1 ? 'site' : 'sites'}
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-indigo-800">
                          <span>{educationCoverageSettingsOpen ? 'Hide' : 'Show'}</span>
                          {educationCoverageSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {educationCoverageSettingsOpen && (
                        <div className="space-y-2 pt-0.5">
                          <div>
                            <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-600">
                              <span>Distance band (proximity guide)</span>
                              <span className="font-normal text-slate-500 tabular-nums">
                                {activeCoverageRadiusOption.shortLabel} ·{' '}
                                {activeCoverageRadiusOption.walkLabel}
                              </span>
                            </div>
                            <div
                              role="group"
                              aria-label="Education coverage proximity distance band"
                              className="grid grid-cols-4 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
                            >
                              {EDUCATION_COVERAGE_RADIUS_OPTIONS.map((opt) => {
                                const isActive = educationCoverageRadius === opt.meters;
                                return (
                                  <button
                                    key={opt.meters}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => onChangeEducationCoverageRadius(opt.meters)}
                                    className={`min-h-[28px] rounded px-1.5 py-1 text-[10.5px] font-semibold tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-700 cursor-pointer ${
                                      isActive
                                        ? 'bg-white text-indigo-950 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                  >
                                    {opt.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="education-coverage-type-filter"
                              className="mb-1 block text-[10px] font-semibold text-slate-600"
                            >
                              Education type
                            </label>
                            <select
                              id="education-coverage-type-filter"
                              value={educationCategory}
                              onChange={(e) =>
                                onChangeEducationCategory(
                                  e.target.value as EducationCategory | 'all'
                                )
                              }
                              className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11.5px] font-medium text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-700/20"
                            >
                              <option value="all">All types (135)</option>
                              {EDUCATION_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat} ({educationCategoryCounts[cat]})
                                </option>
                              ))}
                            </select>
                          </div>

                          {educationCategory === 'all' && (
                            <div className="space-y-1.5">
                              <div className="text-[10px] font-semibold text-slate-600">
                                Colour overlay
                              </div>
                              <div
                                role="group"
                                aria-label="Education coverage colour style"
                                className="grid grid-cols-2 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
                              >
                                <button
                                  type="button"
                                  aria-pressed={educationCoverageColorMode === 'category'}
                                  onClick={() => onChangeEducationCoverageColorMode('category')}
                                  className={`min-h-[28px] rounded px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-700 cursor-pointer ${
                                    educationCoverageColorMode === 'category'
                                      ? 'bg-white text-indigo-950 shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Category colours
                                </button>
                                <button
                                  type="button"
                                  aria-pressed={educationCoverageColorMode === 'uniform'}
                                  onClick={() => onChangeEducationCoverageColorMode('uniform')}
                                  className={`min-h-[28px] rounded px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-700 cursor-pointer ${
                                    educationCoverageColorMode === 'uniform'
                                      ? 'bg-white text-indigo-950 shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Single colour
                                </button>
                              </div>

                              {educationCoverageColorMode === 'category' && (
                                <div className="grid grid-cols-2 gap-x-2 gap-y-1 rounded-md border border-slate-200/80 bg-white/90 px-2 py-1.5">
                                  {EDUCATION_CATEGORIES.map((cat) => {
                                    const st = EDUCATION_CATEGORY_STYLES[cat];
                                    return (
                                      <button
                                        key={cat}
                                        type="button"
                                        onClick={() => onChangeEducationCategory(cat)}
                                        className="flex items-center gap-1.5 text-left text-[9.5px] text-slate-700 hover:text-slate-950 cursor-pointer"
                                      >
                                        <span
                                          aria-hidden="true"
                                          className="h-2.5 w-2.5 shrink-0 rounded-full border"
                                          style={{
                                            backgroundColor: `${st.color}55`,
                                            borderColor: st.selectedColor,
                                          }}
                                        />
                                        <span className="truncate">{st.shortLabel}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}

                          <p className="text-[10px] leading-snug text-slate-600">
                            Visual proximity guide around filtered education sites (straight-line{' '}
                            {activeCoverageRadiusOption.shortLabel} distance band; not catchments).
                            Uncoloured areas inside Oldham highlight gaps.
                          </p>
                        </div>
                      )}
                    </section>
                  )}

                  {/* Active Layer Filter Controls (Deprivation, Ethnicity, Low-income — Population follows right below) */}
                  {deprivationVisible && (
                    <section
                      aria-label="Deprivation (2025) filters"
                      className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={depSettingsOpen}
                        onClick={() => setDepSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Deprivation filters · 2025
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-teal-800">
                          <span>{depSettingsOpen ? 'Hide' : 'Show'}</span>
                          {depSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {depSettingsOpen && (
                        <div className="space-y-1.5">
                          <div
                            role="group"
                            aria-label="Deprivation measure"
                            className="grid grid-cols-1 gap-1 rounded-lg bg-slate-200/70 p-0.5"
                          >
                            {DEPRIVATION_MEASURES.map((opt) => {
                              const isSelected = deprivationMeasure === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  aria-pressed={isSelected}
                                  onClick={() => onChangeDeprivationMeasure(opt.id)}
                                  className={`min-h-[30px] rounded-md px-2 py-1 text-left text-[11.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                                    isSelected
                                      ? 'bg-white text-slate-900 shadow-xs'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[10px] leading-snug text-slate-500">
                            Ward-level display only. Ranks are not averaged or filtered by age/sex.
                          </p>
                        </div>
                      )}
                    </section>
                  )}

                  {ethnicityVisible && (
                    <section
                      aria-label="Ethnicity Profile filters"
                      className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={ethnicitySettingsOpen}
                        onClick={() => setEthnicitySettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-blue-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Ethnicity Profile filters
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-blue-800">
                          <span>{ethnicitySettingsOpen ? 'Hide' : 'Show'}</span>
                          {ethnicitySettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {ethnicitySettingsOpen && (
                        <EthnicityFilterControls
                          ethnicityView={ethnicityView}
                          onChangeEthnicityView={onChangeEthnicityView}
                          ethnicityGroup={ethnicityGroup}
                          onChangeEthnicityGroup={onChangeEthnicityGroup}
                          ethnicityAgeBand={ethnicityAgeBand}
                          onChangeEthnicityAgeBand={onChangeEthnicityAgeBand}
                          ethnicitySex={ethnicitySex}
                          onChangeEthnicitySex={onChangeEthnicitySex}
                          ethnicityGeography={ethnicityGeography}
                          onChangeEthnicityGeography={onChangeEthnicityGeography}
                          ethnicityMetric={ethnicityMetric}
                          onChangeEthnicityMetric={onChangeEthnicityMetric}
                        />
                      )}
                    </section>
                  )}

                  {disabilitySendVisible && (
                    <section
                      aria-label="Disability and SEND prevalence filters"
                      className="rounded-lg border border-purple-200/90 bg-purple-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={disabilitySendSettingsOpen}
                        onClick={() => setDisabilitySendSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-purple-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Disability &amp; SEND filters
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-purple-800">
                          <span>{disabilitySendSettingsOpen ? 'Hide' : 'Show'}</span>
                          {disabilitySendSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {disabilitySendSettingsOpen && (
                        <DisabilitySendFilterControls
                          domain={disabilitySendDomain}
                          onChangeDomain={onChangeDisabilitySendDomain}
                          disabilityMeasure={disabilitySendDisabilityMeasure}
                          onChangeDisabilityMeasure={onChangeDisabilitySendDisabilityMeasure}
                          sendMeasure={disabilitySendSendMeasure}
                          onChangeSendMeasure={onChangeDisabilitySendSendMeasure}
                          geography={disabilitySendGeography}
                          onChangeGeography={onChangeDisabilitySendGeography}
                          metric={disabilitySendMetric}
                          onChangeMetric={onChangeDisabilitySendMetric}
                        />
                      )}
                    </section>
                  )}

                  {genderProfileVisible && (
                    <section
                      aria-label="Gender profile filters"
                      className="rounded-lg border border-pink-200/90 bg-pink-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={genderSettingsOpen}
                        onClick={() => setGenderSettingsOpen((p) => !p)}
                        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Gender profile filters
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-pink-800">
                          <span>{genderSettingsOpen ? 'Hide' : 'Show'}</span>
                          {genderSettingsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                      {genderSettingsOpen && (
                        <GenderFilterControls
                          measure={genderProfileMeasure}
                          onChangeMeasure={onChangeGenderProfileMeasure}
                          ageBand={genderProfileAgeBand}
                          onChangeAgeBand={onChangeGenderProfileAgeBand}
                          geography={genderProfileGeography}
                          onChangeGeography={onChangeGenderProfileGeography}
                        />
                      )}
                    </section>
                  )}

                  {lgbtqVisible && (
                    <section
                      aria-label="LGBTQ+ estimates filters"
                      className="rounded-lg border border-fuchsia-200/90 bg-fuchsia-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={lgbtqSettingsOpen}
                        onClick={() => setLgbtqSettingsOpen((p) => !p)}
                        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          LGBTQ+ estimates filters
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-fuchsia-800">
                          <span>{lgbtqSettingsOpen ? 'Hide' : 'Show'}</span>
                          {lgbtqSettingsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                      {lgbtqSettingsOpen && (
                        <LgbtqFilterControls
                          domain={lgbtqDomain}
                          onChangeDomain={onChangeLgbtqDomain}
                          geography={lgbtqGeography}
                          onChangeGeography={onChangeLgbtqGeography}
                          metric={lgbtqMetric}
                          onChangeMetric={onChangeLgbtqMetric}
                        />
                      )}
                    </section>
                  )}

                  {fsmVisible && (
                    <section
                      aria-label="Free school meals filters"
                      className="rounded-lg border border-orange-200/90 bg-orange-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={fsmSettingsOpen}
                        onClick={() => setFsmSettingsOpen((p) => !p)}
                        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Free school meals filters
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-orange-800">
                          <span>{fsmSettingsOpen ? 'Hide' : 'Show'}</span>
                          {fsmSettingsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                      {fsmSettingsOpen && (
                        <FsmFilterControls
                          phase={fsmPhase}
                          onChangePhase={onChangeFsmPhase}
                          geography={fsmGeography}
                          onChangeGeography={onChangeFsmGeography}
                          metric={fsmMetric}
                          onChangeMetric={onChangeFsmMetric}
                        />
                      )}
                    </section>
                  )}

                  {popProjectionsVisible && (
                    <section
                      aria-label="Population projections filters"
                      className="rounded-lg border border-indigo-200/90 bg-indigo-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={popProjSettingsOpen}
                        onClick={() => setPopProjSettingsOpen((p) => !p)}
                        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Population projections filters
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-indigo-800">
                          <span>{popProjSettingsOpen ? 'Hide' : 'Show'}</span>
                          {popProjSettingsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                      {popProjSettingsOpen && (
                        <PopProjectionsFilterControls
                          targetYear={popProjTargetYear}
                          onChangeTargetYear={onChangePopProjTargetYear}
                          ageBand={popProjAgeBand}
                          onChangeAgeBand={onChangePopProjAgeBand}
                          view={popProjView}
                          onChangeView={onChangePopProjView}
                          geography={popProjGeography}
                          onChangeGeography={onChangePopProjGeography}
                        />
                      )}
                    </section>
                  )}

                  {youngCarersVisible && (
                    <section
                      aria-label="Young carers filters"
                      className="rounded-lg border border-amber-200/90 bg-amber-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={youngCarersSettingsOpen}
                        onClick={() => setYoungCarersSettingsOpen((p) => !p)}
                        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Young carers filters
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-amber-800">
                          <span>{youngCarersSettingsOpen ? 'Hide' : 'Show'}</span>
                          {youngCarersSettingsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                      {youngCarersSettingsOpen && (
                        <YoungCarersFilterControls
                          ageGroup={youngCarersAgeGroup}
                          onChangeAgeGroup={onChangeYoungCarersAgeGroup}
                          intensity={youngCarersIntensity}
                          onChangeIntensity={onChangeYoungCarersIntensity}
                          geography={youngCarersGeography}
                          onChangeGeography={onChangeYoungCarersGeography}
                          metric={youngCarersMetric}
                          onChangeMetric={onChangeYoungCarersMetric}
                        />
                      )}
                    </section>
                  )}

                  {parksOpenSpaceVisible && (
                    <section
                      aria-label="Parks and open spaces filters"
                      className="rounded-lg border border-emerald-200/90 bg-emerald-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={parksSettingsOpen}
                        onClick={() => setParksSettingsOpen((p) => !p)}
                        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Parks &amp; Open Spaces filters
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-800">
                          <span>{parksSettingsOpen ? 'Hide' : 'Show'}</span>
                          {parksSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>
                      {parksSettingsOpen && (
                        <ParksOpenSpaceFilterControls
                          typology={parksTypology}
                          onChangeTypology={onChangeParksTypology}
                          metric={parksMetric}
                          onChangeMetric={onChangeParksMetric}
                          geography={parksGeography}
                          onChangeGeography={onChangeParksGeography}
                          pinFilter={parksPinFilter}
                          onChangePinFilter={onChangeParksPinFilter}
                          showPins={parksShowPins}
                          onToggleShowPins={onToggleParksShowPins}
                          showPlaygrounds={parksShowPlaygrounds}
                          onToggleShowPlaygrounds={onToggleParksShowPlaygrounds}
                          filteredSiteCount={parksFilteredSiteCount}
                        />
                      )}
                    </section>
                  )}

                  {librariesVisible && (
                    <section
                      aria-label="Oldham Libraries filters"
                      className="rounded-lg border border-indigo-200/90 bg-indigo-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={librariesSettingsOpen}
                        onClick={() => setLibrariesSettingsOpen((p) => !p)}
                        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Libraries filters · 12 branches
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-indigo-800">
                          <span>{librariesSettingsOpen ? 'Hide' : 'Show'}</span>
                          {librariesSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>
                      {librariesSettingsOpen && (
                        <LibrariesFilterControls
                          filterMode={librariesFilter}
                          onChangeFilterMode={onChangeLibrariesFilter}
                          showCatchment={librariesShowCatchment}
                          onToggleShowCatchment={onToggleLibrariesShowCatchment}
                          filteredCount={filteredLibraries.length}
                        />
                      )}
                    </section>
                  )}

                  {faithBuildingsVisible && (
                    <section
                      aria-label="Faith buildings filters"
                      className="rounded-lg border border-amber-200/90 bg-amber-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={faithBuildingsSettingsOpen}
                        onClick={() => setFaithBuildingsSettingsOpen((p) => !p)}
                        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Faith buildings · {MAPPED_FAITH_BUILDINGS_SUMMARY.total} mapped venues
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-amber-800">
                          <span>{faithBuildingsSettingsOpen ? 'Hide' : 'Show'}</span>
                          {faithBuildingsSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>
                      {faithBuildingsSettingsOpen && (
                        <FaithBuildingsFilterControls
                          category={faithBuildingsCategory}
                          onChangeCategory={onChangeFaithBuildingsCategory}
                          historicalDistrict={faithBuildingsHistoricalDistrict}
                          onChangeHistoricalDistrict={onChangeFaithBuildingsHistoricalDistrict}
                          showBadges={faithBuildingsShowBadges}
                          onToggleShowBadges={onToggleFaithBuildingsShowBadges}
                        />
                      )}
                    </section>
                  )}

                  {lowIncomeVisible && (
                    <section
                      aria-label="Children in low-income families filters"
                      className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={lowIncomeSettingsOpen}
                        onClick={() => setLowIncomeSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-amber-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Low-income filters · FYE 2025
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-amber-800">
                          <span>{lowIncomeSettingsOpen ? 'Hide' : 'Show'}</span>
                          {lowIncomeSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {lowIncomeSettingsOpen && (
                        <LowIncomeFilterControls
                          measure={lowIncomeMeasure}
                          onChangeMeasure={onChangeLowIncomeMeasure}
                          geography={lowIncomeGeography}
                          onChangeGeography={onChangeLowIncomeGeography}
                          metric={lowIncomeMetric}
                          onChangeMetric={onChangeLowIncomeMetric}
                        />
                      )}
                    </section>
                  )}

                  {/* 1d. Ward NEET ages 16–17 */}
                  {neetVisible && (
                    <section
                      aria-label="NEET ages 16–17"
                      className="rounded-lg border border-indigo-200/90 bg-indigo-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={neetSettingsOpen}
                        onClick={() => setNeetSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-indigo-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          NEET ages 16–17
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-indigo-800">
                          <span>{neetSettingsOpen ? 'Hide' : 'Show'}</span>
                          {neetSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {neetSettingsOpen && (
                        <NeetAndEducationPackSection
                          pack={educationPack}
                          packLoading={educationPackLoading}
                          packError={educationPackError}
                          neetPeriod={neetPeriod}
                          onChangeNeetPeriod={onChangeNeetPeriod}
                          neetFillOpacity={neetFillOpacity}
                          onChangeNeetFillOpacity={onChangeNeetFillOpacity}
                          selectedWardCode={selectedWardCode}
                          onSelectWardCode={onSelectWardCode}
                          onHoverWardCode={onHoverWardCode}
                          overlayOnHeatmap={publicTransportAccessVisible}
                          publicTransportAccessVisible={publicTransportAccessVisible}
                          onTogglePublicTransportAccessVisible={
                            onTogglePublicTransportAccessVisible
                          }
                        />
                      )}
                    </section>
                  )}

                  {/* 1d-b. Participation in education and training */}
                  {participationVisible && (
                    <section
                      ref={participationSectionRef}
                      aria-label="Participation in education and training"
                      className="rounded-lg border border-violet-200/90 bg-violet-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={participationSettingsOpen}
                        onClick={() => setParticipationSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-violet-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Participation in education &amp; training
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-violet-800">
                          <span>{participationSettingsOpen ? 'Hide' : 'Show'}</span>
                          {participationSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {participationSettingsOpen && (
                        <ParticipationFilterControls
                          scope={participationScope}
                          onChangeScope={onChangeParticipationScope}
                        />
                      )}
                    </section>
                  )}

                  {/* 1e. School attendance filters */}
                  {schoolAttendanceVisible && (
                    <section
                      ref={schoolAttendanceSectionRef}
                      aria-label="School attendance filters"
                      className="rounded-lg border border-emerald-200/90 bg-emerald-50/25 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={schoolAttendanceSettingsOpen}
                        onClick={() => setSchoolAttendanceSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-emerald-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          School attendance · {schoolAttendancePeriod === '202526' ? '2025/26' : '2024/25'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-800">
                          <span>{schoolAttendanceSettingsOpen ? 'Hide' : 'Show'}</span>
                          {schoolAttendanceSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {schoolAttendanceSettingsOpen && (
                        <SchoolAttendanceFilterControls
                          period={schoolAttendancePeriod}
                          onChangePeriod={onChangeSchoolAttendancePeriod}
                          phase={schoolAttendancePhase}
                          onChangePhase={onChangeSchoolAttendancePhase}
                          geography={schoolAttendanceGeography}
                          onChangeGeography={onChangeSchoolAttendanceGeography}
                          showPins={schoolAttendanceShowPins}
                          onToggleShowPins={onToggleSchoolAttendanceShowPins}
                        />
                      )}
                    </section>
                  )}

                  {/* 1f. Persistent absence filters */}
                  {persistentAbsenceVisible && (
                    <section
                      ref={persistentAbsenceSectionRef}
                      aria-label="Persistent absence filters"
                      className="rounded-lg border border-rose-200/90 bg-rose-50/25 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={persistentAbsenceSettingsOpen}
                        onClick={() => setPersistentAbsenceSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-rose-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Persistent absence · {persistentAbsencePeriod === '202526' ? '2025/26' : '2024/25'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-rose-800">
                          <span>{persistentAbsenceSettingsOpen ? 'Hide' : 'Show'}</span>
                          {persistentAbsenceSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {persistentAbsenceSettingsOpen && (
                        <PersistentAbsenceFilterControls
                          metric={persistentAbsenceMetric}
                          onChangeMetric={onChangePersistentAbsenceMetric}
                          period={persistentAbsencePeriod}
                          onChangePeriod={onChangePersistentAbsencePeriod}
                          phase={persistentAbsencePhase}
                          onChangePhase={onChangePersistentAbsencePhase}
                          radiusMeters={persistentAbsenceRadius}
                          onChangeRadiusMeters={onChangePersistentAbsenceRadius}
                          showDots={persistentAbsenceShowDots}
                          onToggleShowDots={onTogglePersistentAbsenceShowDots}
                        />
                      )}
                    </section>
                  )}

                  {/* 1g. Suspensions and exclusions (independent layer section) */}
                  {exclusionsVisible && (
                    <section
                      ref={exclusionsSectionRef}
                      aria-label="Suspensions and exclusions"
                      className="rounded-lg border border-rose-200/90 bg-rose-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={exclusionsSettingsOpen}
                        onClick={() => setExclusionsSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-rose-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Suspensions and exclusions
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-rose-800">
                          <span>{exclusionsSettingsOpen ? 'Hide' : 'Show'}</span>
                          {exclusionsSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {exclusionsSettingsOpen && (
                        <SuspensionsAndExclusionsTab
                          pack={educationPack}
                          packLoading={educationPackLoading}
                          packError={educationPackError}
                          exclusionsPeriod={exclusionsPeriod}
                          onChangeExclusionsPeriod={onChangeExclusionsPeriod}
                          heatmapMetric={exclusionsHeatmapMetric}
                          onChangeHeatmapMetric={onChangeExclusionsHeatmapMetric}
                          heatmapRadius={exclusionsHeatmapRadius}
                          onChangeHeatmapRadius={onChangeExclusionsHeatmapRadius}
                          showSchoolDots={exclusionsShowSchoolDots}
                          onToggleShowSchoolDots={onToggleExclusionsShowSchoolDots}
                          selectedUrn={selectedExclusionUrn}
                          onSelectUrn={onSelectExclusionUrn}
                          onFocusSchoolByUrn={onFocusSchoolByUrn}
                        />
                      )}
                    </section>
                  )}

                  {/* 1h. Ward attainment filters */}
                  {wardAttainmentVisible && (
                    <section
                      aria-label="Ward attainment filters"
                      className="rounded-lg border border-teal-200/90 bg-teal-50/25 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={wardAttainmentSettingsOpen}
                        onClick={() => setWardAttainmentSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Ward attainment · {activeWardAttainmentCfg.shortLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-teal-800">
                          <span>{wardAttainmentSettingsOpen ? 'Hide' : 'Show'}</span>
                          {wardAttainmentSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {wardAttainmentSettingsOpen && (
                        <WardAttainmentFilterControls
                          measure={wardAttainmentMeasure}
                          onChangeMeasure={onChangeWardAttainmentMeasure}
                          geography={wardAttainmentGeography}
                          onChangeGeography={onChangeWardAttainmentGeography}
                        />
                      )}
                    </section>
                  )}

                  {/* 1h-b. Apprenticeship take-up (DfE ILR & ONS Explore Local Statistics) */}
                  {apprenticeshipVisible && (
                    <section
                      aria-label="Apprenticeship take-up filters"
                      className="rounded-lg border border-sky-200/90 bg-sky-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={apprenticeshipSettingsOpen}
                        onClick={() => setApprenticeshipSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-sky-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Apprenticeship take-up · {APPRENTICESHIP_PACK_META.laCode}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-sky-800">
                          <span>{apprenticeshipSettingsOpen ? 'Hide' : 'Show'}</span>
                          {apprenticeshipSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {apprenticeshipSettingsOpen && (
                        <ApprenticeshipFilterControls
                          showPins={apprenticeshipShowPins}
                          onToggleShowPins={onToggleApprenticeshipShowPins}
                          onFocusProviderSite={onFocusApprenticeshipSite}
                        />
                      )}
                    </section>
                  )}

                  {/* 1i. Youth unemployment (18–24) filters */}
                  {youthUnemploymentVisible && (
                    <section
                      aria-label="Youth unemployment filters"
                      className="rounded-lg border border-amber-200/90 bg-amber-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={youthUnemploymentSettingsOpen}
                        onClick={() => setYouthUnemploymentSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-amber-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Youth unemployment · 18–24 (May 2026)
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-amber-800">
                          <span>{youthUnemploymentSettingsOpen ? 'Hide' : 'Show'}</span>
                          {youthUnemploymentSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {youthUnemploymentSettingsOpen && (
                        <YouthUnemploymentFilterControls
                          geography={youthUnemploymentGeography}
                          onChangeGeography={onChangeYouthUnemploymentGeography}
                        />
                      )}
                    </section>
                  )}

                  {/* 1j. Destination measures (Partial evidence · FFP p.55 & p.57) */}
                  {destinationMeasuresVisible && (
                    <section
                      aria-label="Destination measures filters"
                      className="rounded-lg border border-cyan-200/90 bg-cyan-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={destinationMeasuresSettingsOpen}
                        onClick={() => setDestinationMeasuresSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-cyan-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Destination measures · FFP p.55/57
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-cyan-800">
                          <span>{destinationMeasuresSettingsOpen ? 'Hide' : 'Show'}</span>
                          {destinationMeasuresSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {destinationMeasuresSettingsOpen && (
                        <DestinationMeasuresFilterControls
                          showBadges={destinationMeasuresShowBadges}
                          onToggleShowBadges={onToggleDestinationMeasuresShowBadges}
                          onFocusHub={onFocusDestinationHub}
                        />
                      )}
                    </section>
                  )}

                  {/* 1k-0. Health and Wellbeing: CAMHS waiting times */}
                  {camhsVisible && (
                    <section
                      aria-label="CAMHS waiting times filters"
                      className="rounded-lg border border-violet-200/90 bg-violet-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={camhsSettingsOpen}
                        onClick={() => setCamhsSettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-violet-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          CAMHS waiting times · Up to age 18
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-violet-800">
                          <span>{camhsSettingsOpen ? 'Hide' : 'Show'}</span>
                          {camhsSettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {camhsSettingsOpen && (
                        <CamhsFilterControls
                          activeTab={camhsTab}
                          onChangeTab={onChangeCamhsTab}
                          showPins={camhsShowPins}
                          onToggleShowPins={onToggleCamhsShowPins}
                          onFocusPrimaryHub={onFocusCamhsSite}
                        />
                      )}
                    </section>
                  )}

                  {/* 1k. Health and Wellbeing: Obesity (Reception & Year 6) */}
                  {obesityVisible && (
                    <section
                      aria-label="Obesity Reception and Year 6 filters"
                      className="rounded-lg border border-rose-200/90 bg-rose-50/30 px-2.5 py-2 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={obesitySettingsOpen}
                        onClick={() => setObesitySettingsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-rose-700 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold tracking-tight text-slate-900">
                          Obesity · {OBESITY_BENCHMARKS[obesityStage].stageLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-rose-800">
                          <span>{obesitySettingsOpen ? 'Hide' : 'Show'}</span>
                          {obesitySettingsOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {obesitySettingsOpen && (
                        <ObesityFilterControls
                          stage={obesityStage}
                          onChangeStage={onChangeObesityStage}
                          showPins={obesityShowPins}
                          onToggleShowPins={onToggleObesityShowPins}
                          onFocusOutlier={onFocusObesityOutlier}
                        />
                      )}
                    </section>
                  )}

            {/* 2. First-class Population Filters Block (OPEN by default whenever either Population vintage is ON) */}
            {anyPopulationVisible && (
              <section
                aria-label={
                  is2025ModelActive
                    ? 'Population (2025 model) filters'
                    : 'Population (2024 ONS) filters'
                }
                className="rounded-lg border border-teal-700/20 bg-teal-50/35 px-2.5 py-2 space-y-2"
              >
                <button
                  type="button"
                  aria-expanded={popFiltersOpen}
                  onClick={() => setPopFiltersOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                >
                  <span className="text-[11px] font-bold tracking-tight text-slate-900">
                    {is2025ModelActive
                      ? 'Population filters · 2025 model'
                      : 'Population filters · 2024 ONS'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-teal-800">
                    <span>{popFiltersOpen ? 'Hide' : 'Show'}</span>
                    {popFiltersOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {popFiltersOpen && is2025ModelActive && (
                  <div className="space-y-2">
                    {/* 2025 Model Row 1: Age band + Geography */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor="pop-2025-filter-age-band"
                          className="mb-1 block text-[10.5px] font-semibold text-slate-700"
                        >
                          Age band
                        </label>
                        <select
                          id="pop-2025-filter-age-band"
                          value={ageBand2025}
                          onChange={(e) =>
                            onChangeAgeBand2025(e.target.value as Model2025AgeBandId)
                          }
                          className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                        >
                          {MODEL_2025_AGE_BANDS.map((band) => (
                            <option key={band.id} value={band.id}>
                              {band.shortLabel}
                              {band.id === '10-25' ? ' (all)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
                          Geography
                        </span>
                        <div
                          role="group"
                          aria-label="2025 model population geography"
                          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
                        >
                          {(
                            [
                              { id: 'wards', label: 'Wards' },
                              { id: 'districts', label: 'Districts' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={geography2025 === opt.id}
                              onClick={() => onChangeGeography2025(opt.id)}
                              className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                                geography2025 === opt.id
                                  ? 'bg-white text-slate-900 shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* 2025 Model Row 2: Display (Count vs Share of Oldham cohort) */}
                    <div>
                      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
                        Display
                      </span>
                      <div
                        role="group"
                        aria-label="2025 model display measure"
                        className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
                      >
                        {(
                          [
                            { id: 'count', label: 'Count' },
                            { id: 'share', label: 'Share of Oldham cohort' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={metric2025 === opt.id}
                            onClick={() => onChangeMetric2025(opt.id)}
                            className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                              metric2025 === opt.id
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="text-[10px] leading-snug text-slate-600">
                      <strong className="text-slate-800">2025 modelled estimate</strong> · All sexes only (no all-age ward denominator, sex split, 8–9, or exact 10–18 ward breakdown).
                    </p>

                    {activeBand2025Config.includes18to25 && (
                      <p className="rounded border border-amber-200/80 bg-amber-50/90 px-2 py-1 text-[10px] leading-snug text-amber-950">
                        Ages 18–25 describe residents by age; SEND eligibility requires separate data.
                      </p>
                    )}
                  </div>
                )}

                {popFiltersOpen && is2024OnsActive && (
                  <div className="space-y-2">
                    {/* 2024 ONS Row 1: Age band + Sex */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor="pop-filter-age-band"
                          className="mb-1 block text-[10.5px] font-semibold text-slate-700"
                        >
                          Age band
                        </label>
                        <select
                          id="pop-filter-age-band"
                          value={ageBand}
                          onChange={(e) => onChangeAgeBand(e.target.value as AgeBandId)}
                          className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                        >
                          {AGE_BANDS.map((band) => (
                            <option key={band.id} value={band.id}>
                              {band.shortLabel}
                              {band.id === '8-25' ? ' (all)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="pop-filter-sex"
                          className="mb-1 block text-[10.5px] font-semibold text-slate-700"
                        >
                          Sex
                        </label>
                        <select
                          id="pop-filter-sex"
                          value={sex}
                          onChange={(e) => onChangeSex(e.target.value as SexFilter)}
                          className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                        >
                          <option value="all">All</option>
                          <option value="female">Female</option>
                          <option value="male">Male</option>
                        </select>
                      </div>
                    </div>

                    {/* 2024 ONS Row 2: Geography + Display */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
                          Geography
                        </span>
                        <div
                          role="group"
                          aria-label="2024 ONS population geography"
                          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
                        >
                          {(
                            [
                              { id: 'wards', label: 'Wards' },
                              { id: 'districts', label: 'Districts' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={geography === opt.id}
                              onClick={() => onChangeGeography(opt.id)}
                              className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                                geography === opt.id
                                  ? 'bg-white text-slate-900 shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
                          Display
                        </span>
                        <div
                          role="group"
                          aria-label="2024 ONS population display measure"
                          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
                        >
                          {(
                            [
                              { id: 'count', label: 'Count' },
                              { id: 'share', label: 'Share %' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={metric === opt.id}
                              onClick={() => onChangeMetric(opt.id)}
                              className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                                metric === opt.id
                                  ? 'bg-white text-slate-900 shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {activeBand2024Config.includes19to25 && (
                      <p className="rounded border border-amber-200/80 bg-amber-50/90 px-2 py-1 text-[10px] leading-snug text-amber-950">
                        Ages 19–25 describe residents by age; separate SEND data is needed for SEND eligibility.
                      </p>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* 3. Area Selector Directly Below Filters (only when an area/ward layer or selection is active) */}
            {(wardsVisible ||
              anyPopulationVisible ||
              deprivationVisible ||
              ethnicityVisible ||
              disabilitySendVisible ||
              genderProfileVisible ||
              lgbtqVisible ||
              fsmVisible ||
              earlyHelpCscVisible ||
              popProjectionsVisible ||
              youngCarersVisible ||
              parksOpenSpaceVisible ||
              librariesVisible ||
              lowIncomeVisible ||
              schoolAttendanceVisible ||
              wardAttainmentVisible ||
              youthUnemploymentVisible ||
              destinationMeasuresVisible ||
              hasSelection) && (
            <div className="space-y-2">
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label
                    htmlFor="oldham-shared-ward-select"
                    className="text-[11px] font-semibold text-slate-700"
                  >
                    {isDistrictMode ? 'District selection' : 'Ward selection'}
                  </label>
                  {hasSelection && (
                    <button
                      type="button"
                      onClick={handleResetSelection}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Oldham overview</span>
                    </button>
                  )}
                </div>

                {isDistrictMode ? (
                  <select
                    id="oldham-shared-ward-select"
                    value={selectedDistrict}
                    onChange={(e) => {
                      onSelectWardCode('');
                      onSelectDistrict(e.target.value as DistrictName | '');
                    }}
                    className="min-h-[36px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  >
                    <option value="">Oldham — Borough overview (5 districts)</option>
                    {DISTRICTS.map((dist) => (
                      <option key={dist.district} value={dist.district}>
                        {dist.district} District ({dist.wardNames.length} wards)
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    id="oldham-shared-ward-select"
                    value={selectedWardCode}
                    onChange={(e) => {
                      onSelectDistrict('');
                      onSelectWardCode(e.target.value);
                    }}
                    className="min-h-[36px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  >
                    <option value="">Oldham — Borough overview (all 20 wards)</option>
                    {wardsByDistrict.map((group) => (
                      <optgroup key={group.district} label={`${group.district} District`}>
                        {group.wards.map((ward) => {
                          const depRec = DEPRIVATION_BY_CODE[ward.wardCode];
                          const decile =
                            deprivationMeasure === 'imd'
                              ? depRec?.imd_england_ward_decile
                              : depRec?.idaci_england_ward_decile;
                          return (
                            <option key={ward.wardCode} value={ward.wardCode}>
                              {ward.wardName} ({ward.wardCode} · D{decile})
                            </option>
                          );
                        })}
                      </optgroup>
                    ))}
                  </select>
                )}
              </div>

              {/* Keep ward deprivation inspection directly accessible when Population is in Districts mode */}
              {isDistrictMode && deprivationVisible && (
                <div>
                  <label
                    htmlFor="oldham-deprivation-ward-select"
                    className="mb-1 block text-[10.5px] font-semibold text-slate-600"
                  >
                    Inspect ward (Deprivation 2025 is ward-level)
                  </label>
                  <select
                    id="oldham-deprivation-ward-select"
                    value={selectedWardCode}
                    onChange={(e) => {
                      onSelectDistrict('');
                      onSelectWardCode(e.target.value);
                    }}
                    className="min-h-[34px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  >
                    <option value="">Select a ward to inspect deprivation…</option>
                    {wardsByDistrict.map((group) => (
                      <optgroup key={group.district} label={`${group.district} District`}>
                        {group.wards.map((ward) => {
                          const depRec = DEPRIVATION_BY_CODE[ward.wardCode];
                          const decile =
                            deprivationMeasure === 'imd'
                              ? depRec?.imd_england_ward_decile
                              : depRec?.idaci_england_ward_decile;
                          return (
                            <option key={ward.wardCode} value={ward.wardCode}>
                              {ward.wardName} (D{decile})
                            </option>
                          );
                        })}
                      </optgroup>
                    ))}
                  </select>
                </div>
              )}
            </div>
            )}

            {/* Active Venue Service Record */}
            {selectedVenue && (
              <div ref={serviceRecordRef}>
                <VenueServiceRecordCard
                  venue={selectedVenue}
                  onClose={() => onSelectVenueId('')}
                />
              </div>
            )}

            {/* 4. Compact Current Summary Values (Selected Ward / District, or Borough Overview only when Population or Deprivation is ON) */}
            {(hasSelection || anyPopulationVisible || deprivationVisible) && (
            <div
              ref={detailsHeadingRef}
              className="border-t border-slate-200 pt-2.5 space-y-2.5"
              aria-live="polite"
            >
              {selectedWardCode && selectedWardDeprivation && (selectedWardPop2025Summary || selectedWardPop2024Summary) ? (
                /* Selected Ward: Unified Active Population Vintage + Deprivation (2025) */
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-900 leading-snug">
                        {selectedWardDisplayName}
                      </h2>
                      <p className="text-[10.5px] text-slate-500">
                        {selectedWardPop2024Summary?.subtitle ?? selectedWardPop2025Summary?.subtitle}
                      </p>
                    </div>
                    {anyPopulationVisible && (
                      <span className="text-[10.5px] font-medium text-slate-500 whitespace-nowrap">
                        {is2025ModelActive ? 'All sexes · 2025 model' : getSexTitle(sex)}
                      </span>
                    )}
                  </div>

                  {/* Population Ward KPIs (strictly when Population layer is ON) */}
                  {anyPopulationVisible && is2025ModelActive && selectedWardPop2025Summary ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="font-semibold text-slate-700">
                          2025 modelled estimate · {activeBand2025Config.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
                        <div>
                          <div className="text-[10px] text-slate-500">
                            Modelled count ({activeBand2025Config.shortLabel})
                          </div>
                          <div className="text-lg font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                            {formatCount(selectedWardPop2025Summary.count)}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            All sexes (no all-age ward base)
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500">
                            Share of Oldham cohort
                          </div>
                          <div className="text-lg font-bold tracking-tight text-teal-800 font-mono tabular-nums">
                            {selectedWardPop2025Summary.cohortSharePct.toFixed(1)}%
                          </div>
                          <div className="text-[10px] leading-tight text-slate-500 tabular-nums">
                            of {formatCount(selectedWardPop2025Summary.oldhamCohortTotal)} (2025 model)
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : anyPopulationVisible && selectedWardPop2024Summary ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="font-semibold text-slate-700">
                          Population (2024 ONS) · {activeBand2024Config.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
                        <div>
                          <div className="text-[10px] text-slate-500">
                            Count ({activeBand2024Config.shortLabel})
                          </div>
                          <div className="text-lg font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                            {formatCount(selectedWardPop2024Summary.count)}
                          </div>
                          <div className="text-[10px] text-slate-500 tabular-nums">
                            of {formatCount(selectedWardPop2024Summary.denominator)} all-age (2024)
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500">Share %</div>
                          <div className="text-lg font-bold tracking-tight text-teal-800 font-mono tabular-nums">
                            {selectedWardPop2024Summary.sharePct.toFixed(1)}%
                          </div>
                          <div className="text-[10px] leading-tight text-slate-500">
                            of {sex2024DenominatorText}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Deprivation (2025) Ward KPIs (strictly when Deprivation layer is ON) */}
                  {deprivationVisible && (
                  <div className="space-y-1.5 pt-0.5">
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold text-slate-700">
                        Deprivation (2025) · {activeMeasureCfg.shortLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg border border-slate-200/90 bg-slate-50/80 px-2.5 py-1.5">
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 rounded border border-black/20"
                        style={{
                          backgroundColor: getDeprivationDecileColor(
                            selectedWardDeprivation.englandDecile
                          ),
                        }}
                      />
                      <div className="min-w-0 leading-tight">
                        <div className="text-xs font-semibold text-slate-900">
                          National ward decile {selectedWardDeprivation.englandDecile} of 10
                        </div>
                        <div className="text-[10.5px] text-slate-600 truncate">
                          {getDeprivationDecileLabel(selectedWardDeprivation.englandDecile)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
                      <div>
                        <div className="text-[10px] text-slate-500">England rank</div>
                        <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                          {formatRank(selectedWardDeprivation.englandRank)}
                          <span className="text-[11px] font-normal text-slate-500">
                            {' '}
                            / {formatRank(ENGLAND_WARD_TOTAL)}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">Oldham rank</div>
                        <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                          {selectedWardDeprivation.oldhamRank}
                          <span className="text-[11px] font-normal text-slate-500">
                            {' '}
                            / {OLDHAM_WARD_TOTAL}
                          </span>
                        </div>
                      </div>
                    </div>

                    {otherMeasureCfg && (
                      <div className="text-[10.5px] text-slate-600 tabular-nums">
                        <span className="font-semibold text-slate-700">
                          {otherMeasureCfg.shortLabel}:
                        </span>{' '}
                        Decile {selectedWardDeprivation.otherEnglandDecile}/10 · England #
                        {formatRank(selectedWardDeprivation.otherEnglandRank)}/
                        {formatRank(ENGLAND_WARD_TOTAL)} · Oldham #
                        {selectedWardDeprivation.otherOldhamRank}/{OLDHAM_WARD_TOTAL}
                      </div>
                    )}

                    <a
                      href={selectedWardDeprivation.reportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-between gap-2 rounded-lg border border-teal-700/25 bg-teal-50/70 px-2.5 py-1.5 text-[11.5px] font-semibold text-teal-900 transition-colors hover:bg-teal-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                    >
                      <span className="truncate">
                        {selectedWardDeprivation.wardName} IMD 2025 ward report (PDF)
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-teal-800"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                  )}

                  {/* Expandable Age-band breakdown & detailed ward statistics (Population only) */}
                  {anyPopulationVisible && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60">
                    <button
                      type="button"
                      aria-expanded={breakdownOpen}
                      onClick={() => setBreakdownOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                    >
                      <span>Age-band breakdown &amp; details</span>
                      {breakdownOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      )}
                    </button>

                    {breakdownOpen && (
                      <div className="border-t border-slate-200 bg-white px-2.5 py-2 space-y-2 rounded-b-lg">
                        {is2025ModelActive && selectedWardPop2025Summary ? (
                          <>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-slate-600 tabular-nums">
                              <span>
                                10–25 total: {formatCount(selectedWardPop2025Summary.ages10to25Count)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                10–17: {formatCount(selectedWardPop2025Summary.ages10to17Count)}
                              </span>
                            </div>

                            {selectedWardParentDistrict2025Summary && (
                              <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-600 tabular-nums">
                                <span>
                                  {selectedWardParentDistrict2025Summary.name} ({activeBand2025Config.shortLabel}):{' '}
                                  <strong className="font-mono text-slate-900">
                                    {formatCount(selectedWardParentDistrict2025Summary.count)}
                                  </strong>{' '}
                                  ({selectedWardParentDistrict2025Summary.cohortSharePct.toFixed(1)}%)
                                </span>
                                {isDistrictMode && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const dist = selectedWardParentDistrict2025Summary.name.replace(
                                        / District$/,
                                        ''
                                      ) as DistrictName;
                                      onSelectWardCode('');
                                      onSelectDistrict(dist);
                                    }}
                                    className="font-semibold text-teal-800 hover:underline shrink-0 cursor-pointer"
                                  >
                                    View district
                                  </button>
                                )}
                              </div>
                            )}

                            {renderInteractive2025AgeBreakdown(selectedWardPop2025Summary)}
                          </>
                        ) : selectedWardPop2024Summary ? (
                          <>
                            {(() => {
                              const shareDeltaPp =
                                selectedWardPop2024Summary.sharePct - boroughSummary2024.sharePct;
                              const pctOfBoroughCohort =
                                boroughSummary2024.count > 0
                                  ? (selectedWardPop2024Summary.count / boroughSummary2024.count) *
                                    100
                                  : 0;
                              return (
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-slate-600 tabular-nums">
                                  <span>
                                    Female {activeBand2024Config.shortLabel}:{' '}
                                    {formatCount(selectedWardPop2024Summary.femaleCount)}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    Male {activeBand2024Config.shortLabel}:{' '}
                                    {formatCount(selectedWardPop2024Summary.maleCount)}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    {shareDeltaPp >= 0 ? '+' : ''}
                                    {shareDeltaPp.toFixed(1)} pp vs 2024 Oldham
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{pctOfBoroughCohort.toFixed(1)}% of 2024 cohort</span>
                                </div>
                              );
                            })()}

                            {selectedWardParentDistrict2024Summary && (
                              <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-600 tabular-nums">
                                <span>
                                  {selectedWardParentDistrict2024Summary.name} ({activeBand2024Config.shortLabel}):{' '}
                                  <strong className="font-mono text-slate-900">
                                    {formatCount(selectedWardParentDistrict2024Summary.count)}
                                  </strong>{' '}
                                  ({selectedWardParentDistrict2024Summary.sharePct.toFixed(1)}%)
                                </span>
                                {isDistrictMode && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const dist = selectedWardParentDistrict2024Summary.name.replace(
                                        / District$/,
                                        ''
                                      ) as DistrictName;
                                      onSelectWardCode('');
                                      onSelectDistrict(dist);
                                    }}
                                    className="font-semibold text-teal-800 hover:underline shrink-0 cursor-pointer"
                                  >
                                    View district
                                  </button>
                                )}
                              </div>
                            )}

                            {renderInteractive2024AgeBreakdown(selectedWardPop2024Summary)}
                          </>
                        ) : null}
                      </div>
                    )}
                  </div>
                  )}
                </>
              ) : selectedDistrict && (selectedDistrictPop2025Summary || selectedDistrictPop2024Summary) ? (
                /* Selected District: Active Population Vintage Aggregated Summary + Member Wards */
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-900 leading-snug">
                        {selectedDistrictDisplayName}
                      </h2>
                      <p className="text-[10.5px] text-slate-500">
                        {is2025ModelActive
                          ? selectedDistrictPop2025Summary?.subtitle
                          : selectedDistrictPop2024Summary?.subtitle}
                      </p>
                    </div>
                    {anyPopulationVisible && (
                      <span className="text-[10.5px] font-medium text-slate-500 whitespace-nowrap">
                        {is2025ModelActive ? 'All sexes · 2025 model' : getSexTitle(sex)}
                      </span>
                    )}
                  </div>

                  {anyPopulationVisible && is2025ModelActive && selectedDistrictPop2025Summary ? (
                    <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
                      <div>
                        <div className="text-[10px] text-slate-500">
                          Modelled count ({activeBand2025Config.shortLabel})
                        </div>
                        <div className="text-lg font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                          {formatCount(selectedDistrictPop2025Summary.count)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          2025 modelled estimate
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">
                          Share of Oldham cohort
                        </div>
                        <div className="text-lg font-bold tracking-tight text-teal-800 font-mono tabular-nums">
                          {selectedDistrictPop2025Summary.cohortSharePct.toFixed(1)}%
                        </div>
                        <div className="text-[10px] leading-tight text-slate-500 tabular-nums">
                          of {formatCount(selectedDistrictPop2025Summary.oldhamCohortTotal)} (2025 model)
                        </div>
                      </div>
                    </div>
                  ) : anyPopulationVisible && selectedDistrictPop2024Summary ? (
                    <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
                      <div>
                        <div className="text-[10px] text-slate-500">
                          Count ({activeBand2024Config.shortLabel})
                        </div>
                        <div className="text-lg font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                          {formatCount(selectedDistrictPop2024Summary.count)}
                        </div>
                        <div className="text-[10px] text-slate-500 tabular-nums">
                          of {formatCount(selectedDistrictPop2024Summary.denominator)} all-age (2024)
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">Share %</div>
                        <div className="text-lg font-bold tracking-tight text-teal-800 font-mono tabular-nums">
                          {selectedDistrictPop2024Summary.sharePct.toFixed(1)}%
                        </div>
                        <div className="text-[10px] leading-tight text-slate-500">
                          of {sex2024DenominatorText}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Clickable member wards so staff can inspect ward-level details directly */}
                  {selectedDistrictWards.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10.5px] font-semibold text-slate-600">
                        Member wards (click to inspect ward)
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {selectedDistrictWards.map((w) => (
                          <button
                            key={w.wardCode}
                            type="button"
                            onClick={() => {
                              onSelectDistrict('');
                              onSelectWardCode(w.wardCode);
                            }}
                            onMouseEnter={() => onHoverWardCode?.(w.wardCode)}
                            onMouseLeave={() => onHoverWardCode?.(null)}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-medium text-teal-900 hover:border-teal-700/40 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                          >
                            {w.wardName}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Expandable Age-band breakdown & detailed district statistics (Population only) */}
                  {anyPopulationVisible && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60">
                    <button
                      type="button"
                      aria-expanded={breakdownOpen}
                      onClick={() => setBreakdownOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                    >
                      <span>Age-band breakdown &amp; details</span>
                      {breakdownOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      )}
                    </button>

                    {breakdownOpen && (
                      <div className="border-t border-slate-200 bg-white px-2.5 py-2 space-y-2 rounded-b-lg">
                        {is2025ModelActive && selectedDistrictPop2025Summary ? (
                          <>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-slate-600 tabular-nums">
                              <span>
                                10–25 total:{' '}
                                {formatCount(selectedDistrictPop2025Summary.ages10to25Count)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                10–17: {formatCount(selectedDistrictPop2025Summary.ages10to17Count)}
                              </span>
                            </div>
                            {renderInteractive2025AgeBreakdown(selectedDistrictPop2025Summary)}
                          </>
                        ) : selectedDistrictPop2024Summary ? (
                          <>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-slate-600 tabular-nums">
                              <span>
                                Female {activeBand2024Config.shortLabel}:{' '}
                                {formatCount(selectedDistrictPop2024Summary.femaleCount)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                Male {activeBand2024Config.shortLabel}:{' '}
                                {formatCount(selectedDistrictPop2024Summary.maleCount)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {selectedDistrictPop2024Summary.sharePct -
                                  boroughSummary2024.sharePct >=
                                0
                                  ? '+'
                                  : ''}
                                {(
                                  selectedDistrictPop2024Summary.sharePct -
                                  boroughSummary2024.sharePct
                                ).toFixed(1)}{' '}
                                pp vs 2024 Oldham
                              </span>
                            </div>
                            {renderInteractive2024AgeBreakdown(selectedDistrictPop2024Summary)}
                          </>
                        ) : null}
                      </div>
                    )}
                  </div>
                  )}
                </>
              ) : (
                /* Oldham Borough Overview (Population figures strictly under Population; Deprivation figures strictly under Deprivation) */
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-900 leading-snug">
                        Oldham Borough
                      </h2>
                    </div>
                    {anyPopulationVisible && (
                      <a
                        href={ONS_MID_2025_SOURCE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-teal-800 hover:underline whitespace-nowrap"
                      >
                        <span>ONS 2025</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {/* Official 30 June 2025 ONS Borough Headline (Population layers only) */}
                  {anyPopulationVisible && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold text-slate-800">
                        Official 2025 ONS borough ·{' '}
                        {official2025BoroughSummary.selectedBandLabel}
                        {is2024OnsActive ? ` (${getSexLabel(sex)})` : ' (all)'}
                      </span>
                      <span className="text-[10px] text-slate-500 whitespace-nowrap">
                        30 June 2025
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-y border-slate-200/70 py-1.5">
                      <div>
                        <div className="text-[10px] text-slate-500">
                          {official2025BoroughSummary.selectedBandLabel}
                        </div>
                        <div className="text-lg font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                          {formatCount(official2025BoroughSummary.selectedBandCount)}
                        </div>
                        <div className="text-[10px] text-slate-500 tabular-nums">
                          of {formatCount(official2025BoroughSummary.allAgeSelectedSex)} all-age
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">Share of all-age</div>
                        <div className="text-lg font-bold tracking-tight text-teal-800 font-mono tabular-nums">
                          {official2025BoroughSummary.selectedBandSharePct.toFixed(1)}%
                        </div>
                        <div className="text-[10px] leading-tight text-slate-500 tabular-nums">
                          Borough 2025 ONS
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-600 tabular-nums">
                      <span>
                        All-age: <strong className="font-mono text-slate-800">{formatCount(official2025BoroughSummary.allAgeAll)}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        8–25: <strong className="font-mono text-slate-800">{formatCount(official2025BoroughSummary.ages8to25All)}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        10–18: <strong className="font-mono text-slate-800">{formatCount(official2025BoroughSummary.ages10to18All)}</strong>
                      </span>
                    </div>
                  </div>
                  )}

                  {/* Separate Map-Linked Population Series Summary (strictly matched to active map vintage) */}
                  {is2025ModelActive && (
                    <div className="space-y-1">
                      <div className="text-[10.5px] font-semibold text-slate-700">
                        2025 modelled estimate (map sum) · {activeBand2025Config.label}
                      </div>
                      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
                        <div>
                          <div className="text-[10px] text-slate-500">
                            Modelled sum ({activeBand2025Config.shortLabel})
                          </div>
                          <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                            {formatCount(boroughSummary2025.count)}
                          </div>
                          <div className="text-[10px] text-slate-500 tabular-nums">
                            10–17 sum: {formatCount(boroughSummary2025.ages10to17Count)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500">Ward model scope</div>
                          <div className="text-base font-bold tracking-tight text-teal-800 font-mono tabular-nums">
                            {formatCount(boroughSummary2025.ages10to25Count)}
                          </div>
                          <div className="text-[10px] leading-tight text-slate-500">
                            10–25 all sexes (20 wards)
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {is2024OnsActive && (
                    <div className="space-y-1">
                      <div className="text-[10.5px] font-semibold text-slate-700">
                        2024 ONS map series (map-linked) · {activeBand2024Config.label} ({getSexLabel(sex)})
                      </div>
                      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
                        <div>
                          <div className="text-[10px] text-slate-500">
                            Count ({activeBand2024Config.shortLabel})
                          </div>
                          <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                            {formatCount(boroughSummary2024.count)}
                          </div>
                          <div className="text-[10px] text-slate-500 tabular-nums">
                            of {formatCount(boroughSummary2024.denominator)} all-age (2024)
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500">2024 Share %</div>
                          <div className="text-base font-bold tracking-tight text-teal-800 font-mono tabular-nums">
                            {boroughSummary2024.sharePct.toFixed(1)}%
                          </div>
                          <div className="text-[10px] leading-tight text-slate-500 tabular-nums">
                            10–18: {formatCount(boroughSummary2024.ages10to18Count)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Expandable Population Age-band breakdown (Population layers only) */}
                  {anyPopulationVisible && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60">
                    <button
                      type="button"
                      aria-expanded={breakdownOpen}
                      onClick={() => setBreakdownOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                    >
                      <span>Age-band breakdown &amp; detailed statistics</span>
                      {breakdownOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      )}
                    </button>

                    {breakdownOpen && (
                      <div className="border-t border-slate-200 bg-white px-2.5 py-2 space-y-2.5 rounded-b-lg">
                        <div className="text-[10.5px] text-slate-600 tabular-nums space-y-0.5">
                          <div className="font-semibold text-slate-700">
                            Official 2025 ONS borough by sex (ages 8–25)
                          </div>
                          <div>
                            Female: {formatCount(official2025BoroughSummary.ages8to25Female)} of{' '}
                            {formatCount(official2025BoroughSummary.allAgeFemale)} · Male:{' '}
                            {formatCount(official2025BoroughSummary.ages8to25Male)} of{' '}
                            {formatCount(official2025BoroughSummary.allAgeMale)}
                          </div>
                        </div>

                        {is2025ModelActive ? (
                          renderInteractive2025AgeBreakdown(boroughSummary2025)
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-slate-600 tabular-nums">
                              <span>
                                2024 Female {activeBand2024Config.shortLabel}:{' '}
                                {formatCount(boroughSummary2024.femaleCount)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                2024 Male {activeBand2024Config.shortLabel}:{' '}
                                {formatCount(boroughSummary2024.maleCount)}
                              </span>
                            </div>
                            {renderInteractive2024AgeBreakdown(boroughSummary2024)}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  )}

                  {/* Borough Deprivation Headline KPIs & Decile Breakdown (Deprivation layer only) */}
                  {deprivationVisible && (
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <div className="text-[10.5px] font-semibold text-slate-700">
                          Deprivation (2025) · {activeMeasureCfg.shortLabel}
                        </div>
                        <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
                          <div>
                            <div className="text-[10px] text-slate-500">Decile 1 (top 10%)</div>
                            <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                              {deprivationOverview.wardsInMostDeprivedDecile}
                              <span className="text-[11px] font-normal text-slate-500">
                                {' '}
                                / {OLDHAM_WARD_TOTAL} wards
                              </span>
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-500">Deciles 1–2 (top 20%)</div>
                            <div className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                              {deprivationOverview.wardsInMostDeprived20Pct}
                              <span className="text-[11px] font-normal text-slate-500">
                                {' '}
                                / {OLDHAM_WARD_TOTAL} wards
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-lg border border-slate-200 bg-slate-50/60">
                        <button
                          type="button"
                          aria-expanded={depBreakdownOpen}
                          onClick={() => setDepBreakdownOpen((prev) => !prev)}
                          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                        >
                          <span>Wards by England decile</span>
                          {depBreakdownOpen ? (
                            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                          )}
                        </button>

                        {depBreakdownOpen && (
                          <div className="border-t border-slate-200 bg-white px-2.5 py-2 space-y-2 rounded-b-lg">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-600">
                                <span>Wards by England decile</span>
                                <span className="font-normal text-slate-500 tabular-nums">
                                  20 wards
                                </span>
                              </div>
                              <div className="grid grid-cols-10 items-end gap-1 pt-0.5">
                                {deprivationOverview.decileCounts.map((item) => {
                                  const heightPx =
                                    item.count > 0
                                      ? Math.max(6, Math.round((item.count / maxDecileCount) * 26))
                                      : 2;
                                  return (
                                    <div
                                      key={item.decile}
                                      className="flex flex-col items-center gap-0.5"
                                      title={`Decile ${item.decile}: ${item.count} ${item.count === 1 ? 'ward' : 'wards'}`}
                                    >
                                      <span className="text-[9.5px] font-mono tabular-nums text-slate-600">
                                        {item.count > 0 ? item.count : '–'}
                                      </span>
                                      <div
                                        className="w-full rounded-t-xs border border-black/10"
                                        style={{
                                          height: `${heightPx}px`,
                                          backgroundColor: item.count > 0 ? item.color : '#e2e8f0',
                                        }}
                                      />
                                      <span className="text-[9.5px] font-mono tabular-nums text-slate-500">
                                        {item.decile}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="space-y-1 text-[10.5px] text-slate-600">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-500">Most deprived (#1):</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectDistrict('');
                                    onSelectWardCode(deprivationOverview.mostDeprivedWard.wardCode);
                                  }}
                                  className="font-medium text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer tabular-nums"
                                >
                                  {deprivationOverview.mostDeprivedWard.wardName} (#
                                  {formatRank(deprivationOverview.mostDeprivedWard.englandRank)})
                                </button>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-500">Least deprived (#20):</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectDistrict('');
                                    onSelectWardCode(deprivationOverview.leastDeprivedWard.wardCode);
                                  }}
                                  className="font-medium text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer tabular-nums"
                                >
                                  {deprivationOverview.leastDeprivedWard.wardName} (#
                                  {formatRank(deprivationOverview.leastDeprivedWard.englandRank)})
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
            )}

            {/* 4b. Ethnicity (Census 2021) Area Summary Card (synced with selected ward, district, or borough) */}
            {ethnicityVisible && (
              <EthnicityDetailCard
                summary={activeEthnicityDetailSummary}
                ethnicityView={ethnicityView}
                onChangeEthnicityView={onChangeEthnicityView}
                ethnicityGroup={ethnicityGroup}
                onChangeEthnicityGroup={onChangeEthnicityGroup}
                ethnicityAgeBand={ethnicityAgeBand}
                ethnicitySex={ethnicitySex}
              />
            )}

            {/* 4b-ii. Disability & SEND Prevalence Area Summary Card */}
            {disabilitySendVisible && (
              <DisabilitySendDetailCard
                domain={disabilitySendDomain}
                disabilitySummary={activeDisabilityDetailSummary}
                sendSummary={activeSendDetailSummary}
                onFocusSchoolByUrn={onFocusSchoolByUrn}
              />
            )}

            {/* 4b-iii. Gender Profile Area Summary Card */}
            {genderProfileVisible && <GenderDetailCard summary={activeGenderDetailSummary} />}

            {/* 4b-iv. LGBTQ+ Estimates Area Summary Card */}
            {lgbtqVisible && <LgbtqDetailCard summary={activeLgbtqDetailSummary} />}

            {/* 4b-v. Free School Meals Area Summary Card */}
            {fsmVisible && (
              <FsmDetailCard
                summary={activeFsmDetailSummary}
                onFocusSchoolByUrn={onFocusSchoolByUrn}
              />
            )}

            {/* 4b-vi. Early Help & CSC Borough Scorecard + Family Hubs */}
            {earlyHelpCscVisible && (
              <EarlyHelpCscDetailCard onFocusHub={onFocusEarlyHelpHub} />
            )}

            {/* 4b-vii. Population Projections Area Summary Card */}
            {popProjectionsVisible && (
              <PopProjectionsDetailCard summary={activePopProjDetailSummary} />
            )}

            {/* 4b-viii. Young Carers Area Summary Card */}
            {youngCarersVisible && (
              <YoungCarersDetailCard summary={activeYoungCarersDetailSummary} />
            )}

            {/* 4b-ix. Parks & Open Spaces Area Summary Card */}
            {parksOpenSpaceVisible && (
              <ParksOpenSpaceDetailCard
                summary={activeParksDetailSummary}
                onFocusParkSite={onFocusParkSite}
              />
            )}

            {/* 4b-x. Oldham Libraries Directory & Youth Offer Card */}
            {librariesVisible && (
              <LibrariesDetailCard
                branches={filteredLibraries}
                selectedWardCode={selectedWardCode}
                selectedWardName={
                  selectedWardCode
                    ? WARDS.find((w) => w.wardCode === selectedWardCode)?.wardName
                    : undefined
                }
                selectedDistrict={selectedDistrict}
                selectedLibraryId={selectedLibraryId}
                onFocusLibrary={onFocusLibrary}
              />
            )}

            {/* 4b-xi. Faith Buildings directory */}
            {faithBuildingsVisible && (
              <FaithBuildingsDetailCard
                category={faithBuildingsCategory}
                onChangeCategory={onChangeFaithBuildingsCategory}
                historicalDistrict={faithBuildingsHistoricalDistrict}
                onChangeHistoricalDistrict={onChangeFaithBuildingsHistoricalDistrict}
                selectedSiteId={selectedFaithBuildingId}
                onFocusSite={onFocusFaithBuilding}
                onHoverSite={onHoverFaithBuilding}
                onFocusHistoricalDistrict={onFocusFaithHistoricalDistrict}
                onHoverHistoricalDistrict={onHoverFaithHistoricalDistrict}
              />
            )}

            {/* 4c. Children in Low-Income Families (DWP FYE 2025) Area Summary Card (distinct from Deprivation) */}
            {lowIncomeVisible && (
              <LowIncomeDetailCard summary={activeLowIncomeDetailSummary} />
            )}

            {/* 4c-b. Participation in education and training (Partial evidence · college & school rolls) */}
            {participationVisible && (
              <ParticipationDetailCard
                scope={participationScope}
                selectedSiteId={selectedParticipationSiteId}
                onSelectSiteId={onSelectParticipationSiteId}
                onFocusSite={onFocusParticipationSite}
                onHoverSite={onHoverParticipationSite}
                educationPack={educationPack}
                neetPeriod={neetPeriod}
              />
            )}

            {/* 4d. School Attendance & Persistent Absence Detail Cards */}
            {schoolAttendanceVisible && (
              <SchoolAttendanceDetailCard
                summary={activeSchoolAttendanceDetailSummary}
                period={schoolAttendancePeriod}
                phase={schoolAttendancePhase}
                selectedUrn={selectedAttendanceUrn}
                onSelectUrn={onSelectAttendanceUrn}
              />
            )}
            {persistentAbsenceVisible && (
              <PersistentAbsenceDetailCard
                summary={activePersistentAbsenceDetailSummary}
                period={persistentAbsencePeriod}
                selectedUrn={selectedPersistentAbsenceUrn}
                onSelectUrn={onSelectPersistentAbsenceUrn}
              />
            )}
            {wardAttainmentVisible && (
              <WardAttainmentDetailCard
                summary={activeWardAttainmentDetailSummary}
                measure={wardAttainmentMeasure}
                onChangeMeasure={onChangeWardAttainmentMeasure}
                scale={wardAttainmentScale}
                selectedWardCode={selectedWardCode}
                onSelectWardCode={(code) => {
                  onSelectDistrict('');
                  onSelectWardCode(code);
                }}
                onHoverWardCode={onHoverWardCode}
              />
            )}
            {apprenticeshipVisible && (
              <ApprenticeshipDetailCard
                selectedSiteId={selectedApprenticeshipSiteId}
                onFocusSite={onFocusApprenticeshipSite}
                onHoverSite={onHoverApprenticeshipSite}
              />
            )}
            {youthUnemploymentVisible && (
              <YouthUnemploymentDetailCard
                summary={activeYouthUnemploymentDetailSummary}
                scale={youthUnemploymentScale}
                selectedWardCode={selectedWardCode}
                onSelectWardCode={(code) => {
                  onSelectDistrict('');
                  onSelectWardCode(code);
                }}
                onHoverWardCode={onHoverWardCode}
              />
            )}
            {destinationMeasuresVisible && (
              <DestinationMeasuresDetailCard
                selectedDistrict={selectedDistrict}
                onSelectDistrict={(dist) => {
                  onSelectWardCode('');
                  onSelectDistrict(dist);
                }}
                onFocusHub={onFocusDestinationHub}
              />
            )}
            {camhsVisible && (
              <CamhsDetailCard
                activeTab={camhsTab}
                onChangeTab={onChangeCamhsTab}
                selectedSiteId={selectedCamhsSiteId}
                selectedWardName={
                  selectedWardCode
                    ? WARDS.find((w) => w.wardCode === selectedWardCode)?.wardName
                    : undefined
                }
                onFocusSite={onFocusCamhsSite}
                onHoverSite={onHoverCamhsSite}
              />
            )}
            {obesityVisible && (
              <ObesityDetailCard
                stage={obesityStage}
                onChangeStage={onChangeObesityStage}
                selectedWardCode={selectedWardCode}
                selectedWardName={
                  selectedWardCode
                    ? WARDS.find((w) => w.wardCode === selectedWardCode)?.wardName
                    : undefined
                }
                onFocusOutlier={onFocusObesityOutlier}
              />
            )}

            {/* 5. Population by Deprivation (ward-matched cross-tabulation matching selected population vintage) */}
            {bothVisible && (
              <PopulationByDeprivationCard
                result={populationByDeprivation}
                threshold={deprivationThreshold}
                onChangeThreshold={onChangeDeprivationThreshold}
                selectedWardCode={selectedWardCode}
                onSelectWardCode={(code) => {
                  onSelectDistrict('');
                  onSelectWardCode(code);
                }}
                onHoverWardCode={onHoverWardCode}
              />
            )}

            {/* 5b. Asylum and Refugee Provision venues & borough context (shown in Data card when ON) */}
            {(asylumVisible || Boolean(selectedVenue)) && (
              <section
                aria-label="Asylum and Refugee Provision data"
                className="rounded-lg border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={asylumSettingsOpen}
                  onClick={() => setAsylumSettingsOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 bg-slate-50/80 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-tight text-slate-900">
                    <VenuePinIcon size="sm" className="shrink-0" />
                    <span className="truncate">Asylum and Refugee Provision</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-teal-800">
                    <span>{asylumSettingsOpen ? 'Hide' : 'Show'}</span>
                    {asylumSettingsOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {asylumSettingsOpen && (
                  <div className="border-t border-slate-200 px-2.5 py-2.5 space-y-2.5">
                    <p className="text-[10px] leading-snug text-slate-500">
                      Verified public service venues, Home Office Sep 2026 support ({OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL}) &amp; DfE 2025/26 UASC youth trend (25 in care).
                    </p>

                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-slate-700">
                        Verified public venues (click for service record)
                      </div>
                      <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
                        {ASYLUM_SUPPORT_VENUES.map((venue) => {
                          const isSelected = selectedVenue?.id === venue.id;
                          return (
                            <li key={venue.id}>
                              <button
                                type="button"
                                onClick={() => onSelectVenueId(venue.id)}
                                onMouseEnter={() => onHoverVenueId?.(venue.id)}
                                onMouseLeave={() => onHoverVenueId?.(null)}
                                aria-pressed={isSelected}
                                className={`flex w-full items-start gap-2 px-2.5 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                                  isSelected
                                    ? 'bg-amber-50/90 text-slate-950'
                                    : 'text-slate-800 hover:bg-slate-50'
                                }`}
                              >
                                <VenuePinIcon
                                  size="sm"
                                  selected={isSelected}
                                  className="mt-0.5 shrink-0"
                                />
                                <div className="min-w-0 leading-tight">
                                  <div className="text-[11px] font-semibold truncate">
                                    {venue.name}
                                  </div>
                                  <div className="text-[10px] text-slate-500 truncate">
                                    {venue.publicAddress}
                                  </div>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="border-t border-slate-200 pt-2 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-700">
                          Borough-wide planning context
                        </span>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">
                          Borough only
                        </span>
                      </div>

                      {selectedAreaType !== 'borough' && (
                        <div className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[10.5px] leading-snug text-slate-700 space-y-1">
                          <p>
                            {selectedAreaType === 'ward' ? 'Ward' : 'District'} breakdown unavailable
                            {selectedAreaName ? ` for ${selectedAreaName}` : ''}. Figures below are Oldham borough totals only.
                          </p>
                          <button
                            type="button"
                            onClick={handleGoToBoroughSummary}
                            className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>View Oldham borough summary</span>
                          </button>
                        </div>
                      )}

                      <div className="divide-y divide-slate-100">
                        {ASYLUM_BOROUGH_FIGURES.map((item) => {
                          const formattedVal = formatConfirmedCount(item.value);
                          const isAvailable = item.status === 'available' && formattedVal !== '';
                          return (
                            <div key={item.id} className="py-1.5 first:pt-0 last:pb-0 space-y-0.5">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="text-[11px] font-semibold text-slate-900 leading-snug">
                                  {item.label}
                                </span>
                                <span
                                  className={`text-[10px] font-medium whitespace-nowrap shrink-0 ${
                                    isAvailable ? 'text-teal-800' : 'text-amber-800'
                                  }`}
                                >
                                  {item.availabilityLabel}
                                </span>
                              </div>

                              {isAvailable ? (
                                <div className="flex items-baseline gap-2">
                                  <span className="text-base font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                                    {formattedVal}
                                  </span>
                                  {item.date && (
                                    <span className="text-[10.5px] text-slate-500 tabular-nums">
                                      as at {item.date}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div
                                  className="text-[11px] text-slate-500"
                                  aria-label={`${item.label}: Data needed, no figure available`}
                                >
                                  Data needed
                                </div>
                              )}

                              <p className="text-[10.5px] leading-snug text-slate-600">
                                {item.definition}
                              </p>
                              {item.source && (
                                <p className="text-[10px] leading-snug text-slate-500">
                                  Source: {item.source}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Young refugees / UASC 5-year DfE trend & Home Office Sep 2026 accommodation split */}
                      <div className="border-t border-slate-200 pt-2 space-y-2">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-slate-800">
                            <span>Young refugees · UASC in Oldham care (DfE CLA)</span>
                            <a
                              href={OLDHAM_UASC_BENCHMARKS_2026.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[9.5px] font-semibold text-teal-800 hover:underline"
                            >
                              DfE CLA 2026
                            </a>
                          </div>
                          <div className="mt-1 grid grid-cols-5 gap-1 text-center font-mono tabular-nums">
                            {OLDHAM_UASC_TREND.map((pt) => (
                              <div
                                key={pt.yearEnding31Mar}
                                className={`rounded border px-1 py-1 ${
                                  pt.yearEnding31Mar === 2026
                                    ? 'border-amber-300 bg-amber-50/90'
                                    : 'border-slate-200 bg-slate-50/70'
                                }`}
                              >
                                <div className="text-[9px] text-slate-500">{pt.yearEnding31Mar}</div>
                                <div className="text-[11px] font-bold text-slate-900">{pt.oldhamUasc}</div>
                                <div className="text-[8.5px] text-slate-500">{pt.oldhamUascPct}% CLA</div>
                              </div>
                            ))}
                          </div>
                          <p className="mt-1 text-[9.5px] text-slate-500">
                            2026 UASC share of looked-after children: Oldham <strong>{OLDHAM_UASC_BENCHMARKS_2026.oldhamPct}%</strong> vs North West {OLDHAM_UASC_BENCHMARKS_2026.northWestPct}% ({formatCount(OLDHAM_UASC_BENCHMARKS_2026.northWestCount)}) &amp; England {OLDHAM_UASC_BENCHMARKS_2026.englandPct}% ({formatCount(OLDHAM_UASC_BENCHMARKS_2026.englandCount)}).
                          </p>
                        </div>

                        <div className="rounded-md border border-slate-200 bg-slate-50/60 px-2 py-1.5 space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-800">
                            <span>Home Office support breakdown (30 Sep 2026)</span>
                            <span className="font-mono text-slate-900">{OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL}</span>
                          </div>
                          <div className="space-y-0.5 text-[9.5px]">
                            {OLDHAM_ASYLUM_SUPPORT_BREAKDOWN.map((row) => (
                              <div key={`${row.supportType}-${row.accommodationType}`} className="flex items-center justify-between gap-2 text-slate-600">
                                <span className="truncate">{row.supportType} · {row.accommodationType}</span>
                                <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">{row.people}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <p className="border-t border-slate-100 pt-1.5 text-[10px] leading-snug text-slate-500">
                        Missing values are left blank; 0 is reserved strictly for confirmed zero counts.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 5c. Existing offer (shown in Data card when ON or a venue is selected) */}
            {(existingOfferVisible || Boolean(selectedOfferVenueWithOffers)) && (
              <section
                aria-label="Existing offer venues and filters"
                className="rounded-lg border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={existingOfferOpen}
                  onClick={() => setExistingOfferOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 bg-slate-50/80 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-blue-700 cursor-pointer"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-tight text-slate-900">
                    <ExistingOfferPinIcon size="sm" className="shrink-0" />
                    <span className="truncate">Existing Youth Offer</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-blue-800">
                    <span>{existingOfferOpen ? 'Hide' : 'Show'}</span>
                    {existingOfferOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {(existingOfferOpen || Boolean(selectedOfferVenueWithOffers)) && (
                  <div className="border-t border-slate-200 px-2.5 pb-2.5">
                    <ExistingOfferSection
                      selectedGroups={existingOfferSelectedGroups}
                      onChangeSelectedGroups={onChangeExistingOfferSelectedGroups}
                      pillarFilter={existingOfferPillar}
                      onChangePillarFilter={onChangeExistingOfferPillar}
                      primaryGroupOnly={existingOfferPrimaryGroupOnly}
                      onChangePrimaryGroupOnly={onChangeExistingOfferPrimaryGroupOnly}
                      categoryFilter={existingOfferCategory}
                      onChangeCategoryFilter={onChangeExistingOfferCategory}
                      searchQuery={existingOfferSearch}
                      onChangeSearchQuery={onChangeExistingOfferSearch}
                      filteredVenues={filteredExistingOfferVenues}
                      totalFilteredOffers={totalFilteredOffers}
                      filteredOutreachRecords={filteredExistingOfferOutreach}
                      selectedVenueWithOffers={selectedOfferVenueWithOffers}
                      onSelectVenueId={onSelectOfferVenueId}
                      onHoverVenueId={onHoverOfferVenueId}
                      venueRecordRef={offerVenueRecordRef}
                      nearbyStopDepartures={nearbyStopDepartures}
                      nearbyDeparturesLoading={nearbyDeparturesLoading}
                      departuresTimeLabel={departuresTimeLabel}
                      onSelectTransitStopId={onSelectTransitStopId}
                      onFilterSimulationToService={onFilterSimulationToService}
                    />
                  </div>
                )}
              </section>
            )}

            {/* 5c-haf. HAF (Holiday Activities & Food) */}
            {(hafProvisionVisible || Boolean(selectedHafOffer)) && (
              <section
                aria-label="HAF Holiday Activities and Food venues and filters"
                className="rounded-lg border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={hafProvisionOpen}
                  onClick={() => setHafProvisionOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 bg-slate-50/80 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-orange-600 cursor-pointer"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-tight text-slate-900">
                    <HafPinIcon size="sm" status="winter_2026_confirmed" className="shrink-0" />
                    <span className="truncate">HAF (Holiday Activities &amp; Food)</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-orange-800">
                    <span>{hafProvisionOpen ? 'Hide' : 'Show'}</span>
                    {hafProvisionOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {(hafProvisionOpen || Boolean(selectedHafOffer)) && (
                  <div className="border-t border-slate-200 px-2.5 pb-2.5">
                    <HafProvisionSection
                      selectedStatuses={hafSelectedStatuses}
                      onChangeSelectedStatuses={onChangeHafSelectedStatuses}
                      selectedActivities={hafSelectedActivities}
                      onChangeSelectedActivities={onChangeHafSelectedActivities}
                      ageBand={hafAgeBand}
                      onChangeAgeBand={onChangeHafAgeBand}
                      sendOnly={hafSendOnly}
                      onChangeSendOnly={onChangeHafSendOnly}
                      filteredOffers={filteredHafOffers}
                      selectedOffer={selectedHafOffer}
                      onSelectOfferId={onSelectHafOfferId}
                      detailCardRef={hafDetailRef}
                    />
                  </div>
                )}
              </section>
            )}

            {/* 5c-ia. Weekly activities & sessions (independent function card) */}
            {activitiesAccessVisible && (
              <section
                aria-label="Weekly activities and sessions"
                className="rounded-lg border border-emerald-200/90 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={activitiesAccessOpen}
                  onClick={() => setActivitiesAccessOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 bg-emerald-50/75 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-emerald-700 cursor-pointer"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-tight text-slate-900">
                    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white">
                      <Calendar className="h-2.5 w-2.5" />
                    </span>
                    <span className="truncate">Weekly activities &amp; sessions</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-emerald-900">
                    <span>{activitiesAccessOpen ? 'Hide' : 'Show'}</span>
                    {activitiesAccessOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {activitiesAccessOpen && (
                  <div className="border-t border-emerald-100 px-2.5 py-2.5">
                    <ActivitiesAccessSection {...activitiesAccessProps} mode="weekly" />
                  </div>
                )}
              </section>
            )}

            {/* 5c-ib. Activity access gap map (independent function card) */}
            {activityGapMapVisible && (
              <section
                aria-label="Activity access gap map"
                className="rounded-lg border border-emerald-300/90 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={activityGapMapOpen}
                  onClick={() => setActivityGapMapOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 bg-emerald-50/90 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-emerald-700 cursor-pointer"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-tight text-slate-900">
                    <span
                      aria-hidden="true"
                      className="grid h-4 w-4 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded-xs border border-slate-400/50"
                    >
                      <span className="bg-emerald-600" />
                      <span className="bg-amber-500" />
                      <span className="bg-rose-600" />
                      <span className="bg-slate-400" />
                    </span>
                    <span className="truncate">Activity access gap map</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-emerald-900">
                    <span>{activityGapMapOpen ? 'Hide' : 'Show'}</span>
                    {activityGapMapOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {activityGapMapOpen && (
                  <div className="border-t border-emerald-100 px-2.5 py-2.5">
                    <ActivitiesAccessSection {...activitiesAccessProps} mode="gap_map" />
                  </div>
                )}
              </section>
            )}

            {/* 5c-ii. Health services (shown in Data card when ON or a health venue is selected) */}
            {(healthServicesVisible || Boolean(selectedHealthVenue)) && (
              <section
                aria-label="Public health services and filters"
                className="rounded-lg border border-sky-200/90 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={healthServicesOpen}
                  onClick={() => setHealthServicesOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 bg-sky-50/75 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-sky-700 cursor-pointer"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-tight text-slate-900">
                    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-700 text-white">
                      <HealthCategoryGlyph category="gp_surgery" className="h-2.5 w-2.5" />
                    </span>
                    <span className="truncate">Health services</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-sky-900">
                    <span>{healthServicesOpen ? 'Hide' : 'Show'}</span>
                    {healthServicesOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {(healthServicesOpen || Boolean(selectedHealthVenue)) && (
                  <div className="border-t border-sky-100 px-2.5 py-2.5">
                    <HealthServicesSection
                      search={healthSearch}
                      onChangeSearch={onChangeHealthSearch}
                      categoryFilter={healthCategoryFilter}
                      onChangeCategoryFilter={onChangeHealthCategoryFilter}
                      wardFilter={healthWardFilter}
                      onChangeWardFilter={onChangeHealthWardFilter}
                      ageFilter={healthAgeFilter}
                      onChangeAgeFilter={onChangeHealthAgeFilter}
                      filteredVenues={filteredHealthVenues}
                      filteredNonMappedServices={filteredNonMappedHealthServices}
                      totalFilteredMappedServices={totalFilteredHealthServices}
                      selectedVenueWithServices={selectedHealthVenue}
                      onSelectVenueId={onSelectHealthVenueId}
                      onHoverVenueId={onHoverHealthVenueId}
                      onAnalyseVenueTransport={onAnalyseHealthVenueTransport}
                      detailRef={healthDetailRef}
                    />
                  </div>
                )}
              </section>
            )}

            {/* 5d. Education places (shown in Data card when ON or a place is selected) */}
            {(educationPlacesVisible || Boolean(selectedEducationPositionGroup)) && (
              <section
                aria-label="Education places and filters"
                className="rounded-lg border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={educationPlacesOpen}
                  onClick={() => setEducationPlacesOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 bg-slate-50/80 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-tight text-slate-900">
                    <EducationPinIcon category="College and university" size="sm" className="shrink-0" />
                    <span className="truncate">Education places</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-teal-800">
                    <span>{educationPlacesOpen ? 'Hide' : 'Show'}</span>
                    {educationPlacesOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {(educationPlacesOpen || Boolean(selectedEducationPositionGroup)) && (
                  <div className="border-t border-slate-200 px-2.5 pb-2.5">
                    <EducationPlacesSection
                      categoryFilter={educationCategory}
                      onChangeCategoryFilter={onChangeEducationCategory}
                      wardFilter={educationWardFilter}
                      onChangeWardFilter={onChangeEducationWardFilter}
                      searchQuery={educationSearch}
                      onChangeSearchQuery={onChangeEducationSearch}
                      pinColorMode={educationPinColorMode}
                      onChangePinColorMode={onChangeEducationPinColorMode}
                      pupilProfileDataset={pupilProfileDataset}
                      pupilProfileLoading={pupilProfileLoading}
                      pupilProfileError={pupilProfileError}
                      onRefreshPupilProfiles={onRefreshPupilProfiles}
                      onUploadPupilProfileCsv={onUploadPupilProfileCsv}
                      educationPack={educationPack}
                      exclusionsPeriod={exclusionsPeriod}
                      onChangeExclusionsPeriod={onChangeExclusionsPeriod}
                      filteredRecords={filteredEducationRecords}
                      filteredPositions={filteredEducationPositions}
                      distinctWardCount={educationDistinctWardCount}
                      selectedPositionGroup={selectedEducationPositionGroup}
                      onSelectPositionKey={onSelectEducationPositionKey}
                      onHoverPositionKey={onHoverEducationPositionKey}
                      existingOfferVisible={existingOfferVisible}
                      onEnableExistingOffer={() => onToggleExistingOfferVisible(true)}
                      linkedOfferVenuesForSelection={linkedOfferVenuesForEducationSelection}
                      detailCardRef={educationDetailRef}
                    />
                  </div>
                )}
              </section>
            )}

            {/* 5e. Public transport (shown in Data card when any transit switch is ON or stop/route selected) */}
            {(anyTransitVisible || Boolean(selectedTransitStop) || Boolean(selectedTransitVariant)) && (
              <section
                aria-label="Public transport search, filters, stops and routes"
                className="rounded-lg border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={publicTransportOpen}
                  onClick={() => setPublicTransportOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 bg-slate-50/80 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-tight text-slate-900">
                    <BusPinIcon size="xs" className="shrink-0" />
                    <TramPinIcon size="xs" className="shrink-0 -ml-1" />
                    <span className="truncate">Public transport (scheduled)</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-sky-800">
                    <span>{publicTransportOpen ? 'Hide' : 'Show'}</span>
                    {publicTransportOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {(publicTransportOpen ||
                  Boolean(selectedTransitStop) ||
                  Boolean(selectedTransitVariant)) && (
                  <div className="border-t border-slate-200 px-2.5 pb-2.5">
                    <PublicTransportSection
                      loading={transitLoading}
                      error={transitError}
                      meta={transitMeta}
                      busStopsVisible={busStopsVisible}
                      busRoutesVisible={busRoutesVisible}
                      tramStopsVisible={tramStopsVisible}
                      tramRoutesVisible={tramRoutesVisible}
                      searchQuery={transitSearch}
                      onChangeSearchQuery={onChangeTransitSearch}
                      wardFilter={transitWardFilter}
                      onChangeWardFilter={onChangeTransitWardFilter}
                      filteredStops={filteredTransitStops}
                      filteredServices={filteredTransitServices}
                      selectedStop={selectedTransitStop}
                      onSelectStopId={onSelectTransitStopId}
                      selectedService={selectedTransitService}
                      selectedVariant={selectedTransitVariant}
                      onSelectRouteVariant={onSelectTransitRouteVariant}
                      onClearRouteSelection={onClearTransitRouteSelection}
                      showFullRouteBeyondOldham={showFullRouteBeyondOldham}
                      onToggleShowFullRouteBeyondOldham={onToggleShowFullRouteBeyondOldham}
                      onFitSelectedRoute={onFitSelectedTransitRoute}
                      onFocusTownCentre={onFocusTownCentre}
                      onRefreshOfficialFeeds={onRefreshOfficialTransitFeeds}
                      onUploadLocalFeeds={onUploadLocalTransitFeeds}
                      detailCardRef={transitDetailRef}
                    />
                  </div>
                )}
              </section>
            )}

            {/* 6. Compact Visible Layer Legends */}
            {(wardsVisible ||
              districtsVisible ||
              anyPopulationVisible ||
              deprivationVisible ||
              ethnicityVisible ||
              disabilitySendVisible ||
              genderProfileVisible ||
              lgbtqVisible ||
              fsmVisible ||
              earlyHelpCscVisible ||
              popProjectionsVisible ||
              youngCarersVisible ||
              lowIncomeVisible ||
              participationVisible ||
              apprenticeshipVisible ||
              destinationMeasuresVisible ||
              camhsVisible ||
              obesityVisible ||
              asylumVisible ||
              healthServicesVisible ||
              educationPlacesVisible ||
              parksOpenSpaceVisible ||
              librariesVisible ||
              faithBuildingsVisible ||
              hafProvisionVisible ||
              pupilsHeatmapVisible ||
              educationCoverageVisible ||
              anyTransitVisible ||
              publicTransportAccessVisible ||
              timetableSimVisible) && (
            <div className="border-t border-slate-200 pt-2.5 space-y-2.5" aria-label="Visible layer legends">

              {/* Wards Boundary Legend (shown when Wards is on without choropleth shading) */}
              {wardsVisible &&
                !districtsVisible &&
                !anyPopulationVisible &&
                !deprivationVisible &&
                !ethnicityVisible &&
                !disabilitySendVisible &&
                !genderProfileVisible &&
                !lgbtqVisible &&
                !fsmVisible &&
                !popProjectionsVisible &&
                !youngCarersVisible &&
                !parksOpenSpaceVisible &&
                !lowIncomeVisible && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <span
                      aria-hidden="true"
                      className="h-3 w-4 shrink-0 rounded-xs border-[1.5px] border-teal-900 bg-teal-700/10"
                    />
                    <div className="leading-tight">
                      <div className="font-semibold text-slate-700">Wards</div>
                      <div className="text-[10px] text-slate-500">
                        20 official ONS December 2024 ward boundaries
                      </div>
                    </div>
                  </div>
                )}

              {/* Districts 5-Shade Legend */}
              {districtsVisible && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-semibold text-slate-700">
                      Districts (5 shades)
                    </div>
                    {activePolygonShadingMode !== 'districts' && onFocusPolygonLayer && (
                      <button
                        type="button"
                        onClick={() => onFocusPolygonLayer('districts')}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-900 hover:bg-teal-100 cursor-pointer"
                      >
                        <Layers className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>Show fill</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DISTRICT_ORDER.map((dist) => {
                      const shade = DISTRICT_SHADE_COLORS[dist];
                      const isSel = selectedDistrict === dist;
                      return (
                        <button
                          key={dist}
                          type="button"
                          onClick={() => {
                            onSelectWardCode('');
                            onSelectDistrict(isSel ? '' : dist);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                            isSel
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-xs border border-black/20"
                            style={{ backgroundColor: shade.fill }}
                          />
                          <span>{dist}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Public transport access travel-time heat map legend (with chosen place, direction, day & time beside it) */}
              {publicTransportAccessVisible && (
                <div className="rounded-lg border border-slate-200 bg-slate-50/75 p-2 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 leading-tight">
                      <div className="text-[11px] font-bold text-slate-900">
                        Public transport access
                      </div>
                      <div className="text-[10px] font-semibold text-teal-900 truncate">
                        {accessDirection === 'getting_home' ? 'Getting home from ' : 'Getting there to '}
                        {accessPlace.label}
                      </div>
                      <div className="text-[9.5px] font-mono text-slate-600 tabular-nums">
                        {formatUkDateShort(accessDate)} · {formatClockHHMM(accessDepartureTimeSec)}{' '}
                        {getUkTimezoneAbbr(accessDate)}
                      </div>
                    </div>
                    <span className="shrink-0 text-[9.5px] font-semibold text-slate-600">
                      {accessHeatmap?.walkingLabel ?? 'Approximate walking times'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9.5px] text-slate-700">
                    {ACCESS_TRAVEL_BANDS.filter(
                      (b) =>
                        b.id !== 'missing_data' ||
                        (accessHeatmap && accessHeatmap.dataStatus !== 'ok')
                    ).map((band) => (
                      <span key={band.id} className="inline-flex items-center gap-1.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-3 w-3.5 shrink-0 rounded-xs border border-black/20"
                          style={
                            band.id === 'walkable'
                              ? {
                                  backgroundColor: 'rgba(13, 148, 136, 0.35)',
                                  backgroundImage:
                                    'repeating-linear-gradient(135deg, rgba(15,118,110,0.6) 0, rgba(15,118,110,0.6) 1.5px, transparent 1.5px, transparent 5px)',
                                }
                              : band.id === 'missing_data'
                                ? {
                                    backgroundColor: 'rgba(148, 163, 184, 0.35)',
                                    backgroundImage:
                                      'repeating-linear-gradient(45deg, rgba(100,116,139,0.5) 0, rgba(100,116,139,0.5) 1.5px, transparent 1.5px, transparent 5px)',
                                  }
                                : { backgroundColor: band.fillHex, opacity: 0.78 }
                          }
                        />
                        <span className="truncate">{band.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Asylum and Refugee Provision Venue Pins & Borough Card Legend */}
              {asylumVisible && (
                <div className="flex items-center gap-2 text-[11px]">
                  <VenuePinIcon size="sm" className="shrink-0" />
                  <div className="leading-tight">
                    <div className="font-semibold text-slate-700">
                      Asylum and Refugee Provision
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {ASYLUM_SUPPORT_VENUES.length} public venue pins · {OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL} support · 25 UASC
                    </div>
                  </div>
                </div>
              )}

              {/* Health services Legend */}
              {healthServicesVisible && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-700 text-white">
                      <HealthCategoryGlyph category="gp_surgery" className="h-2.5 w-2.5" />
                    </span>
                    <div className="leading-tight">
                      <div className="font-semibold text-slate-700">Health services</div>
                      <div className="text-[10px] text-slate-500 tabular-nums">
                        {filteredHealthVenues.length} patient-facing venues ({totalFilteredHealthServices}{' '}
                        clinics) · clusters expand on zoom · badge = shared site count
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 pl-6 text-[9.5px] text-slate-700">
                    {HEALTH_CATEGORY_ORDER.filter((c) => c !== 'school_nursing').map((cat) => {
                      const meta = HEALTH_CATEGORY_META[cat];
                      return (
                        <span key={cat} className="inline-flex items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-white"
                            style={{ backgroundColor: meta.color }}
                          >
                            <HealthCategoryGlyph category={cat} className="h-2 w-2" />
                          </span>
                          <span className="truncate">{meta.shortLabel}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Education places Legend (By type or Free school meal eligibility %) */}
              {educationPlacesVisible && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[11px]">
                    <EducationPinIcon category="College and university" size="sm" className="shrink-0" />
                    <div className="leading-tight">
                      <div className="font-semibold text-slate-700">
                        Education places
                        {educationPinColorMode === 'fsm' ? ' · Free school meal eligibility (%)' : ''}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {filteredEducationRecords.length} records at {filteredEducationPositions.length} positions · clusters expand on zoom{existingOfferVisible ? ' · + marks shared Existing offer venues' : ''}
                      </div>
                    </div>
                  </div>
                  {educationPinColorMode === 'fsm' && (
                    <div className="grid grid-cols-3 gap-x-2 gap-y-1 pl-7 text-[9.5px] text-slate-700 tabular-nums">
                      {FSM_COLOR_BANDS.map((band) => (
                        <span key={band.id} className="inline-flex items-center gap-1">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                            style={{ backgroundColor: band.color }}
                          />
                          <span className="truncate">{band.shortLabel}</span>
                        </span>
                      ))}
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-dashed border-slate-400"
                          style={{ backgroundColor: FSM_UNAVAILABLE_COLOR }}
                        />
                        <span className="truncate">Unavailable</span>
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Pupils Heat Map Legend */}
              {pupilsHeatmapVisible && (
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-700 tabular-nums">
                    Pupils heat map · {activePupilsMetricOption.title} ({activePupilsRadiusOption.shortLabel})
                  </div>
                  <div
                    className="h-2.5 w-full rounded-sm border border-black/10"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(253,224,71,0.45) 0%, #fb923c 35%, #ef4444 65%, #b91c1c 85%, #6b0f1a 100%)',
                    }}
                    aria-hidden="true"
                  />
                  <div className="flex items-center justify-between text-[9.5px] text-slate-500">
                    <span>Lower concentration</span>
                    <span>Higher concentration</span>
                  </div>
                </div>
              )}

              {/* Public Transport Legends */}
              {busStopsVisible && (
                <div className="flex items-center gap-2 text-[11px]">
                  <BusPinIcon size="sm" className="shrink-0" />
                  <div className="leading-tight">
                    <div className="font-semibold text-slate-700">Bus stops</div>
                    <div className="text-[10px] text-slate-500">
                      Sky-blue = scheduled TfGM · slate = active NaPTAN (no scheduled service in this feed)
                    </div>
                  </div>
                </div>
              )}

              {busRoutesVisible && (
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    aria-hidden="true"
                    className="h-1 w-4 shrink-0 rounded-full bg-sky-600"
                  />
                  <div className="leading-tight">
                    <div className="font-semibold text-slate-700">Bus routes (scheduled)</div>
                    <div className="text-[10px] text-slate-500">
                      Local Oldham sections by default · select a route to view full route beyond Oldham
                    </div>
                  </div>
                </div>
              )}

              {tramStopsVisible && (
                <div className="flex items-center gap-2 text-[11px]">
                  <TramPinIcon size="sm" className="shrink-0" />
                  <div className="leading-tight">
                    <div className="font-semibold text-slate-700">Metrolink stops</div>
                    <div className="text-[10px] text-slate-500">
                      Distinct platform pins per direction (To Rochdale / To Manchester)
                    </div>
                  </div>
                </div>
              )}

              {tramRoutesVisible && (
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    aria-hidden="true"
                    className="h-1 w-4 shrink-0 rounded-full bg-pink-600"
                  />
                  <div className="leading-tight">
                    <div className="font-semibold text-slate-700">Metrolink routes (scheduled)</div>
                    <div className="text-[10px] text-slate-500">
                      Pink Line published geometry · select to inspect direction &amp; ordered stops
                    </div>
                  </div>
                </div>
              )}

              {timetableSimVisible && (
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-sky-600 font-mono text-[8.5px] font-bold text-white"
                  >
                    81
                  </span>
                  <div className="leading-tight">
                    <div className="font-semibold text-slate-700">
                      Timetable simulation · estimated positions
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Numbered blue badges = buses · pink hexagons = trams · amber ring = scheduled stop dwell
                    </div>
                  </div>
                </div>
              )}

              {/* Standalone Education coverage Legend */}
              {educationCoverageVisible && (
                <div className="flex items-center gap-2 text-[11px]">
                  {educationCoverageColorMode === 'category' && educationCategory === 'all' ? (
                    <span
                      aria-hidden="true"
                      className="h-3 w-4 shrink-0 rounded-full border border-slate-700/50"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(13,148,136,0.55) 0%, rgba(37,99,235,0.55) 50%, rgba(124,58,237,0.55) 100%)',
                      }}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="h-3 w-4 shrink-0 rounded-full border-[1.5px]"
                      style={{
                        backgroundColor:
                          educationCategory !== 'all'
                            ? `${EDUCATION_CATEGORY_STYLES[educationCategory].color}55`
                            : '#4f46e555',
                        borderColor:
                          educationCategory !== 'all'
                            ? EDUCATION_CATEGORY_STYLES[educationCategory].selectedColor
                            : '#312e81',
                      }}
                    />
                  )}
                  <div className="leading-tight">
                    <div className="font-semibold text-slate-700 tabular-nums">
                      Education coverage · {formatEducationRadius(educationCoverageRadius)} proximity guide
                      {educationCategory !== 'all' ? ` (${educationCategory})` : ''}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Visual guide around filtered sites · uncoloured areas inside Oldham highlight gaps
                    </div>
                  </div>
                </div>
              )}

              {/* Deprivation (2025) Legend */}
              {deprivationVisible && (
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[11px] font-semibold text-slate-700">
                      Deprivation (2025) · England ward decile ({activeMeasureCfg.shortLabel})
                    </div>
                    {activePolygonShadingMode !== 'deprivation' && onFocusPolygonLayer && (
                      <button
                        type="button"
                        onClick={() => onFocusPolygonLayer('deprivation')}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-purple-200 bg-purple-50 px-1.5 py-0.5 text-[10px] font-semibold text-purple-900 hover:bg-purple-100 cursor-pointer"
                      >
                        <Layers className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>Show fill</span>
                      </button>
                    )}
                  </div>
                  <div
                    className="space-y-1"
                    aria-label="Fixed 10-step England ward decile legend from decile 1 darkest to decile 10 lightest"
                  >
                    <div className="grid grid-cols-10 gap-0.5 rounded-md bg-slate-200/80 p-0.5">
                      {DEPRIVATION_DECILE_COLORS.map((color, idx) => {
                        const decile = idx + 1;
                        const isSelectedDecile = selectedWardDeprivation?.englandDecile === decile;
                        return (
                          <div
                            key={decile}
                            title={`Decile ${decile} of 10${decile === 1 ? ' (most deprived tenth)' : decile === 10 ? ' (least deprived tenth)' : ''}`}
                            className={`h-3 first:rounded-l-[4px] last:rounded-r-[4px] border border-black/10 ${
                              isSelectedDecile ? 'ring-2 ring-slate-900 ring-offset-1 z-10' : ''
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-10 gap-0.5 text-center text-[9.5px] font-mono tabular-nums text-slate-600">
                      {DEPRIVATION_DECILE_COLORS.map((_, idx) => {
                        const decile = idx + 1;
                        const isSelectedDecile = selectedWardDeprivation?.englandDecile === decile;
                        return (
                          <span
                            key={decile}
                            className={isSelectedDecile ? 'font-bold text-slate-950' : ''}
                          >
                            {decile}
                          </span>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>1 = most deprived tenth</span>
                      <span>10 = least deprived</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Ethnicity (Census 2021) Legend */}
              {ethnicityVisible && (
                <EthnicityLegend
                  ethnicityView={ethnicityView}
                  ethnicityGroup={ethnicityGroup}
                  ethnicityAgeBand={ethnicityAgeBand}
                  ethnicitySex={ethnicitySex}
                  ethnicityGeography={ethnicityGeography}
                  ethnicityMetric={ethnicityMetric}
                  scale={ethnicityScale}
                  activeValue={activeEthnicityLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'ethnicity'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('ethnicity') : undefined
                  }
                  onSelectBroadGroup={(grpId: BroadEthnicityId) => {
                    onChangeEthnicityGroup(grpId);
                    onChangeEthnicityView('group');
                  }}
                />
              )}

              {/* Disability & SEND Prevalence Legend */}
              {disabilitySendVisible && (
                <DisabilitySendLegend
                  domain={disabilitySendDomain}
                  disabilityMeasure={disabilitySendDisabilityMeasure}
                  sendMeasure={disabilitySendSendMeasure}
                  geography={disabilitySendGeography}
                  metric={disabilitySendMetric}
                  scale={disabilitySendScale}
                  activeValue={activeDisabilitySendLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'disabilitySend'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('disabilitySend') : undefined
                  }
                />
              )}

              {/* Gender Profile Legend */}
              {genderProfileVisible && (
                <GenderLegend
                  measure={genderProfileMeasure}
                  ageBand={genderProfileAgeBand}
                  geography={genderProfileGeography}
                  scale={genderScale}
                  activeValue={activeGenderLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'genderProfile'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('genderProfile') : undefined
                  }
                />
              )}

              {/* LGBTQ+ Estimates Legend */}
              {lgbtqVisible && (
                <LgbtqLegend
                  domain={lgbtqDomain}
                  geography={lgbtqGeography}
                  metric={lgbtqMetric}
                  scale={lgbtqScale}
                  activeValue={activeLgbtqLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'lgbtq'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('lgbtq') : undefined
                  }
                />
              )}

              {/* Free School Meals Legend */}
              {fsmVisible && (
                <FsmLegend
                  phase={fsmPhase}
                  geography={fsmGeography}
                  metric={fsmMetric}
                  scale={fsmScale}
                  activeValue={activeFsmLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'fsm'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('fsm') : undefined
                  }
                />
              )}

              {/* Early Help & CSC Legend */}
              {earlyHelpCscVisible && <EarlyHelpCscLegend />}

              {/* Population Projections Legend */}
              {popProjectionsVisible && (
                <PopProjectionsLegend
                  targetYear={popProjTargetYear}
                  ageBand={popProjAgeBand}
                  view={popProjView}
                  geography={popProjGeography}
                  scale={popProjScale}
                  activeValue={activePopProjLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'popProjections'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('popProjections') : undefined
                  }
                />
              )}

              {/* Young Carers Legend */}
              {youngCarersVisible && (
                <YoungCarersLegend
                  ageGroup={youngCarersAgeGroup}
                  intensity={youngCarersIntensity}
                  geography={youngCarersGeography}
                  metric={youngCarersMetric}
                  scale={youngCarersScale}
                  activeValue={activeYoungCarersLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'youngCarers'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('youngCarers') : undefined
                  }
                />
              )}

              {/* Parks & Open Spaces Legend */}
              {parksOpenSpaceVisible && (
                <ParksOpenSpaceLegend
                  typology={parksTypology}
                  metric={parksMetric}
                  geography={parksGeography}
                  scale={parksScale}
                  activeValue={activeParksLegendVal}
                  showPins={parksShowPins}
                  showPlaygrounds={parksShowPlaygrounds}
                  isActiveFillLayer={activePolygonShadingMode === 'parksOpenSpace'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('parksOpenSpace') : undefined
                  }
                />
              )}

              {/* Oldham Libraries Legend */}
              {librariesVisible && (
                <LibrariesLegend
                  filteredCount={filteredLibraries.length}
                  showCatchment={librariesShowCatchment}
                />
              )}

              {/* Faith buildings Legend */}
              {faithBuildingsVisible && (
                <FaithBuildingsLegend
                  category={faithBuildingsCategory}
                  filteredCount={filteredFaithBuildingsCount}
                />
              )}

              {/* HAF (Holiday Activities & Food) Legend */}
              {hafProvisionVisible && <HafProvisionLegend />}

              {/* Children in low-income families (DWP FYE 2025) Legend */}
              {lowIncomeVisible && (
                <LowIncomeLegend
                  measure={lowIncomeMeasure}
                  geography={lowIncomeGeography}
                  metric={lowIncomeMetric}
                  scale={lowIncomeScale}
                  activeValue={activeLowIncomeLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'lowIncome'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('lowIncome') : undefined
                  }
                />
              )}

              {/* Participation in education & training Legend */}
              {participationVisible && (
                <ParticipationLegend scope={participationScope} />
              )}

              {/* School attendance Legend */}
              {schoolAttendanceVisible && (
                <SchoolAttendanceLegend
                  period={schoolAttendancePeriod}
                  phase={schoolAttendancePhase}
                  geography={schoolAttendanceGeography}
                  activeAttendancePct={
                    hasSelection
                      ? (selectedWardSchoolAttendanceSummary ??
                          selectedDistrictSchoolAttendanceSummary)?.attendancePct ?? null
                      : null
                  }
                  isActiveFillLayer={activePolygonShadingMode === 'schoolAttendance'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('schoolAttendance') : undefined
                  }
                />
              )}

              {/* Persistent absence heat map Legend */}
              {persistentAbsenceVisible && (
                <PersistentAbsenceLegend
                  metric={persistentAbsenceMetric}
                  period={persistentAbsencePeriod}
                  radiusMeters={persistentAbsenceRadius}
                />
              )}

              {/* Ward attainment Legend */}
              {wardAttainmentVisible && (
                <WardAttainmentLegend
                  measure={wardAttainmentMeasure}
                  geography={wardAttainmentGeography}
                  scale={wardAttainmentScale}
                  activeValue={activeWardAttainmentLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'wardAttainment'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('wardAttainment') : undefined
                  }
                />
              )}

              {/* Apprenticeship take-up Legend */}
              {apprenticeshipVisible && <ApprenticeshipLegend />}

              {/* Youth unemployment (18–24) Legend */}
              {youthUnemploymentVisible && (
                <YouthUnemploymentLegend
                  geography={youthUnemploymentGeography}
                  scale={youthUnemploymentScale}
                  activeValue={activeYouthUnemploymentLegendVal}
                  isActiveFillLayer={activePolygonShadingMode === 'youthUnemployment'}
                  onFocusMapFill={
                    onFocusPolygonLayer ? () => onFocusPolygonLayer('youthUnemployment') : undefined
                  }
                />
              )}

              {/* Destination measures Legend */}
              {destinationMeasuresVisible && (
                <DestinationMeasuresLegend
                  isActiveFillLayer={activePolygonShadingMode === 'destinationMeasures'}
                  onFocusMapFill={
                    onFocusPolygonLayer
                      ? () => onFocusPolygonLayer('destinationMeasures')
                      : undefined
                  }
                />
              )}

              {/* CAMHS waiting times Legend */}
              {camhsVisible && <CamhsLegend />}

              {/* Obesity (Reception & Year 6) Legend */}
              {obesityVisible && <ObesityLegend stage={obesityStage} />}

              {/* Population Legend (vintage-labelled: 2025 modelled estimate OR 2024 ONS) */}
              {anyPopulationVisible && (
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-700">
                    {is2025ModelActive
                      ? showPopulationCircles
                        ? `Population circles (2025 modelled estimate) · ${popLegendTitle}`
                        : `Population (2025 modelled estimate) · ${popLegendTitle}`
                      : showPopulationCircles
                        ? `Population circles (2024 ONS) · ${popLegendTitle}`
                        : `Population (2024 ONS) · ${popLegendTitle}`}
                  </div>

                  {showPopulationCircles ? (
                    <div
                      className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-2.5 py-1.5"
                      aria-label={`Proportional teal circle legend from ${formatMetricValue(populationScale.min, activeMetric)} to ${formatMetricValue(populationScale.max, activeMetric)}`}
                    >
                      <div className="flex items-end justify-around gap-3 py-0.5">
                        {circleLegendStops.map((stop, idx) => (
                          <div key={idx} className="flex flex-col items-center gap-1">
                            <div className="flex h-9 items-center justify-center">
                              <span
                                aria-hidden="true"
                                className="inline-block rounded-full border-2 border-white bg-teal-600/90 shadow-sm ring-1 ring-slate-900/15"
                                style={{
                                  width: `${stop.diameter}px`,
                                  height: `${stop.diameter}px`,
                                }}
                              />
                            </div>
                            <span className="text-[10px] font-mono tabular-nums text-slate-700">
                              {formatMetricValue(stop.value, activeMetric)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                        <span>
                          Circle size by{' '}
                          {is2025ModelActive
                            ? activeMetric === 'share'
                              ? 'share of Oldham cohort'
                              : 'modelled count'
                            : activeMetric === 'share'
                              ? 'share %'
                              : 'resident count'}
                        </span>
                        <span>{activeGeography === 'wards' ? '20 wards' : '5 districts'}</span>
                      </div>
                    </div>
                  ) : (
                    (() => {
                      const activeColor =
                        activeSoloLegendVal !== null
                          ? populationScale.getColor(activeSoloLegendVal)
                          : null;
                      const breakTicks =
                        populationScale.bins.length > 0
                          ? [
                              ...populationScale.bins.map((b) => b.min),
                              populationScale.bins[populationScale.bins.length - 1].max,
                            ]
                          : [];

                      return (
                        <div
                          className="space-y-1"
                          aria-label={`Sequential colour legend from ${formatMetricValue(populationScale.min, activeMetric)} to ${formatMetricValue(populationScale.max, activeMetric)}`}
                        >
                          <div className="grid grid-cols-5 gap-0.5 rounded-md bg-slate-200/80 p-0.5">
                            {populationScale.bins.map((bin, idx) => {
                              const isActiveBin = activeColor === bin.color;
                              return (
                                <div
                                  key={idx}
                                  title={bin.label}
                                  className={`h-3 first:rounded-l-[4px] last:rounded-r-[4px] ${
                                    isActiveBin ? 'ring-2 ring-slate-900 ring-offset-1 z-10' : ''
                                  }`}
                                  style={{ backgroundColor: bin.color }}
                                />
                              );
                            })}
                          </div>
                          <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums text-slate-600">
                            {breakTicks.map((tick, idx) => (
                              <span key={idx} className="whitespace-nowrap">
                                {activeMetric === 'share'
                                  ? idx === breakTicks.length - 1
                                    ? `${tick.toFixed(1)}%`
                                    : tick.toFixed(1)
                                  : Math.round(tick).toLocaleString('en-GB')}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span>
                              Lowest to highest ({activeGeography === 'wards' ? '20 wards' : '5 districts'})
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatMetricValue(populationScale.min, activeMetric)}–
                              {formatMetricValue(populationScale.max, activeMetric)}
                            </span>
                          </div>
                        </div>
                      );
                    })()
                  )}

                  {is2025ModelActive ? (
                    <p className="text-[10px] leading-snug text-slate-500">
                      2025 modelled estimate (Demographics.xlsx; allocated from 2025 borough totals using 2024 ward age profiles).
                      {activeMetric === 'share'
                        ? ` Denominator: matching 2025 Oldham modelled ${activeBand2025Config.shortLabel} cohort (${formatCount(boroughSummary2025.count)}).`
                        : ''}
                    </p>
                  ) : activeMetric === 'share' ? (
                    <p className="text-[10px] leading-snug text-slate-500">
                      2024 ONS share denominator: 2024 all-age {getSexLabel(sex)} population in that area.
                    </p>
                  ) : null}
                </div>
              )}
            </div>
            )}
                </div>
              )}
            </section>
          ) : mobileTab === 'data' ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center md:hidden">
              <p className="text-sm font-semibold text-slate-800">No active data filters</p>
              <p className="mt-1 text-xs text-slate-500">
                Switch on a layer or tap an area or pin on the map to inspect its details here.
              </p>
              <button
                type="button"
                onClick={() => handleSetMobileTab('layers')}
                className="mt-4 min-h-[40px] rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
              >
                Browse layers
              </button>
            </div>
          ) : null}
          </>
        )}
      </aside>
    </>
  );
};

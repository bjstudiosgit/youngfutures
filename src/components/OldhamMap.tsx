import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Map,
  useMap,
  useMapsLibrary,
  useApiIsLoaded,
  useApiLoadingStatus,
  APILoadingStatus,
  type MapMouseEvent,
} from '@vis.gl/react-google-maps';
import { MapOverlayMarker } from './MapOverlayMarker';
import {
  Crosshair,
  Loader2,
  AlertTriangle,
  MapPin,
  X,
  Info,
  Database,
  ChevronDown,
  ChevronUp,
  Building2,
  Layers,
  SlidersHorizontal,
  FileSpreadsheet,
  Download,
  FileText,
} from 'lucide-react';
import {
  OLDHAM_CENTER,
  OLDHAM_BOUNDS,
  OLDHAM_BOUNDARY_RING,
  WORLD_OUTER_RING,
  isPointInOldham,
  type LatLngPoint,
} from '../data/oldhamBoundary';
import {
  AGE_BAND_MAP,
  DISTRICTS,
  DISTRICT_SHADE_COLORS,
  WARDS,
  WARDS_BY_CODE,
  buildChoroplethScale,
  computeCircleDiameterPx,
  formatCount,
  formatMetricValue,
  getBoroughSummary,
  getDistrictSummary,
  getMetricValue,
  getWardSummary,
  type AgeBandId,
  type AreaMetricSummary,
  type ChoroplethScale,
  type DistrictName,
  type GeographyMode,
  type MetricMode,
  type SexFilter,
} from '../lib/populationMetrics';
import {
  MODEL_2025_AGE_BAND_MAP,
  getModel2025BoroughSummary,
  getModel2025DistrictSummary,
  getModel2025MetricValue,
  getModel2025WardSummary,
  getOfficial2025BoroughSummary,
  type Model2025AgeBandId,
  type Model2025AreaSummary,
} from '../lib/population2025Metrics';
import { ONS_MID_2025_SOURCE_URL } from '../data/oldhamPopulation2025';
import {
  EXISTING_OFFER_SUBTITLE,
  OFFER_DCMS_PILLARS,
  getFilteredExistingOfferVenues,
  type ExistingOfferCategory,
  type ExistingOfferVenueWithOffers,
  type OfferDcmsPillarId,
  type OfferGroupCode,
} from '../data/existingOfferData';
import { ExistingOfferPinIcon } from './ExistingOfferSection';
import {
  OLDHAM_HAF_OFFERS,
  filterHafOffers,
  type HafActivityThemeId,
  type HafAgeBandId,
  type HafEvidenceStatusId,
} from '../data/oldhamHafData';
import { HafPinIcon } from './HafProvisionSection';
import {
  EDUCATION_PLACES,
  clusterEducationPositions,
  filterEducationPlaces,
  type EducationCategory,
  type EducationClusterNode,
  type EducationPlacePositionGroup,
} from '../data/educationPlacesData';
import { EducationClusterPin, EducationPinIcon } from './EducationPlacesSection';
import {
  EducationCoverageOverlay,
  type EducationCoverageColorMode,
  type EducationCoverageRadius,
} from './EducationCoverageOverlay';
import {
  PupilsHeatmapOverlay,
  buildPupilsHeatmapPoints,
  type PupilsHeatmapMetric,
  type PupilsHeatmapRadius,
} from './PupilsHeatmapOverlay';
import {
  DEPRIVATION_BY_CODE,
  DEPRIVATION_MEASURE_MAP,
  ENGLAND_WARD_TOTAL,
  OLDHAM_WARD_TOTAL,
  formatRank,
  getDeprivationBoroughOverview,
  getDeprivationDecileColor,
  getWardDeprivationView,
  type DeprivationMeasureId,
  type WardDeprivationView,
} from '../lib/deprivationMetrics';
import {
  DATA_COVERAGE_CARDS,
  hasVerifiedSubBoroughOverlay,
} from '../data/dataCoverage';
import {
  computeModel2025PopulationByDeprivation,
  computePopulationByDeprivation,
  type DeprivationThresholdId,
} from '../lib/populationDeprivation';
import {
  ASYLUM_SUPPORT_VENUES,
  ASYLUM_VENUES_BY_ID,
  OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL,
} from '../data/asylumProvisionVenues';
import {
  loadLayerPreferences,
  saveLayerPreferences,
  type BasemapMode,
  type LayerPreferences,
} from '../lib/layerPreferences';
import { TransitRoutesOverlay } from './TransitRoutesOverlay';
import {
  BusClusterPin,
  BusPinIcon,
  TramPinIcon,
} from './PublicTransportSection';
import {
  clusterBusStops,
  filterTransitServices,
  filterTransitStops,
  separateCoincidentStops,
  type BusStopClusterNode,
} from '../lib/transitClustering';
import {
  DFT_NAPTAN_DOWNLOAD_URL,
  OLDHAM_TOWN_CENTRE_VIEW,
  TFGM_GTFS_URL,
  TFGM_TXC_URL,
  formatGtfsDate,
  type DailySimulationScheduleResponse,
  type OldhamTransitDataset,
  type SimulationShortcutId,
  type SimulationSpeed,
  type SimulatedVehicleState,
  type TransitRouteVariant,
  type TransitServiceRecord,
  type TransitStopRecord,
} from '../lib/transitTypes';
import {
  fetchAccessHeatmap,
  fetchAccessJourney,
  fetchActivityGapMap,
  fetchDailySchedule,
  fetchPupilProfilesDataset,
  fetchSessionCellJourney,
  fetchSessionRoundTripAccess,
  fetchTransitDataset,
  parsePupilProfileCsvInBrowser,
  resetClientTransitCaches,
  safeParseJsonResponse,
} from '../lib/clientTransitEngine';
import {
  addDaysToIsoDate,
  computeNearbyStopDepartures,
  evaluateTripAtTime,
  formatSimTime,
  formatUkDateShort,
  getShortcutDateTime,
  getUkNow,
  getUkTimezoneAbbr,
  precomputeVariantGeometry,
  type PrecomputedVariantGeometry,
} from '../lib/timetableSimulation';
import { TimetableSimulationOverlay } from './TimetableSimulationOverlay';
import { TimetablePlaybackBar } from './TimetablePlaybackBar';
import { PublicTransportAccessOverlay } from './PublicTransportAccessOverlay';
import { ActivityGapMapOverlay } from './ActivityGapMapOverlay';
import {
  ACCESS_BAND_BY_ID,
  DEFAULT_ACCESS_PLACE,
  formatClockHHMM,
  formatDurationMin,
  type AccessDirection,
  type AccessHeatmapCell,
  type AccessHeatmapResponse,
  type AccessJourneyBreakdownResponse,
  type AccessPlaceOption,
} from '../lib/transitAccessTypes';
import {
  buildRoutableSessionsForDate,
  type ActivitiesAccessSectionProps,
  type CostFilter,
  type TimeOfDayFilter,
} from './ActivitiesAccessSection';
import {
  ACTIVITIES_DEFAULT_DATE,
  ACTIVITY_VENUE_BY_ID,
  type ActivityAccessMode,
  type ActivityAudienceType,
  type ActivityCategory,
  type ActivityRecord,
  type SessionOccurrenceRecord,
} from '../data/activitiesAccessData';
import {
  ACTIVITY_GAP_STATUS_BY_ID,
  type ActivityGapMapCell,
  type ActivityGapMapResponse,
  type RoutableSessionInput,
  type SessionCellJourneyBreakdownResponse,
  type SessionRoundTripCell,
  type SessionRoundTripResponse,
} from '../lib/activityAccessTypes';
import {
  DFE_SPC_RELEASE_URL,
  getFsmBandForPct,
  getFsmNumericPct,
  type EducationPinColorMode,
  type OldhamPupilProfileDataset,
} from '../lib/pupilProfileTypes';
import { LayersPanel } from './LayersPanel';
import { DataCoverageSection } from './DataCoverageSection';
import { VenuePinIcon } from './VenueServiceRecordCard';
import {
  HEALTH_CATEGORY_META,
  HEALTH_SERVICES,
  HEALTH_SERVICES_CHECKED_DATE,
  HEALTH_SUMMARY,
  HEALTH_VENUE_BY_ID,
  buildHealthVenuesWithServices,
  type HealthAgeBandFilter,
  type HealthServiceCategory,
  type HealthVenueWithServices,
} from '../data/healthServicesData';
import {
  HealthClusterPin,
  HealthVenuePinIcon,
  clusterHealthVenues,
  type HealthVenueCluster,
} from './HealthServicesSection';
import { OLDHAM_ETHNICITY_2021 } from '../data/oldhamEthnicity2021';
import { OLDHAM_LOW_INCOME_2025 } from '../data/oldhamLowIncome2025';
import {
  ETHNICITY_AGE_BAND_MAP,
  ETHNICITY_DIVERSITY_COLORS,
  ETHNICITY_OPTION_MAP,
  buildEthnicityChoroplethScale,
  getCompositionBackdropColor,
  getEthnicity2021BoroughSummary,
  getEthnicity2021DistrictSummary,
  getEthnicity2021WardSummary,
  getEthnicityColorRamp,
  getEthnicityMetricValue,
  type EthnicityAgeBandId,
  type EthnicityAreaSummary,
  type EthnicityGroupId,
  type EthnicityMapView,
} from '../lib/ethnicity2021Metrics';
import { EthnicityMiniDonut } from './DemographicDetailCards';
import {
  LOW_INCOME_MEASURE_MAP,
  buildLowIncomeChoroplethScale,
  getLowIncome2025BoroughSummary,
  getLowIncome2025DistrictSummary,
  getLowIncome2025WardSummary,
  getLowIncomeMetricValue,
  type LowIncomeAreaSummary,
  type LowIncomeMeasureId,
} from '../lib/lowIncome2025Metrics';
import { OLDHAM_DISABILITY_SEND_DATA } from '../data/oldhamDisabilitySendData';
import {
  buildDisabilitySendChoroplethScale,
  getDisabilityBoroughSummary,
  getDisabilityDistrictSummary,
  getDisabilityWardSummary,
  getSchoolSendBoroughSummary,
  getSchoolSendDistrictSummary,
  getSchoolSendWardSummary,
  type DisabilityAreaSummary,
  type DisabilityMeasureId,
  type DisabilitySendDomain,
  type SchoolSendAreaSummary,
  type SendMeasureId,
} from '../lib/disabilitySendMetrics';
import { OLDHAM_LGBTQ_2021_DATA } from '../data/oldhamLgbtq2021Data';
import { OLDHAM_FSM_2026_DATA } from '../data/oldhamFsm2026Data';
import {
  OLDHAM_EARLY_HELP_CSC_DATA,
  type EarlyHelpHubSite,
} from '../data/oldhamEarlyHelpCscData';
import {
  buildFsmChoroplethScale,
  buildGenderChoroplethScale,
  buildLgbtqChoroplethScale,
  getFsmBoroughSummary,
  getFsmDistrictSummary,
  getFsmWardSummary,
  getGenderBoroughSummary,
  getGenderDistrictSummary,
  getGenderWardSummary,
  getLgbtqBoroughSummary,
  getLgbtqDistrictSummary,
  getLgbtqWardSummary,
  type FsmAreaSummary,
  type FsmPhaseFilter,
  type GenderAgeBandId,
  type GenderAreaSummary,
  type GenderMeasureId,
  type LgbtqAreaSummary,
  type LgbtqDomain,
} from '../lib/additionalDemographicMetrics';
import {
  buildPopProjChoroplethScale,
  buildYoungCarersChoroplethScale,
  getPopProjBoroughSummary,
  getPopProjDistrictSummary,
  getPopProjWardSummary,
  getYoungCarersBoroughSummary,
  getYoungCarersDistrictSummary,
  getYoungCarersWardSummary,
  type PopProjAgeBandId,
  type PopProjAreaSummary,
  type PopProjTargetYear,
  type PopProjViewMode,
  type YoungCarersAgeGroup,
  type YoungCarersAreaSummary,
  type YoungCarersIntensity,
} from '../lib/projectionsAndCarersMetrics';
import { OLDHAM_POP_PROJECTIONS_2022_DATA } from '../data/oldhamPopProjections2022Data';
import { OLDHAM_YOUNG_CARERS_DATA } from '../data/oldhamYoungCarersData';
import {
  OLDHAM_PARKS_OPEN_SPACE_DATA,
  type OldhamParkSite,
  type OpenSpaceTypologyId,
} from '../data/oldhamParksOpenSpaceData';
import {
  buildParksChoroplethScale,
  filterOldhamParkSites,
  getParksBoroughSummary,
  getParksDistrictSummary,
  getParksMetricNumeric,
  getParksWardSummary,
  type OpenSpaceMetricMode,
  type ParkPinFilter,
  type ParksOpenSpaceAreaSummary,
} from '../lib/parksOpenSpaceMetrics';
import { ParksOpenSpaceOverlay } from './ParksOpenSpaceComponents';
import {
  OLDHAM_LIBRARIES_DATA,
  filterOldhamLibraries,
  type LibraryFilterMode,
  type OldhamLibraryBranch,
} from '../data/oldhamLibrariesData';
import { LibrariesOverlay } from './LibrariesComponents';
import {
  FAITH_BUILDINGS_PACK_META,
  type FaithCategoryId,
  type FaithHistoricalDistrictId,
  type FaithHistoricalDistrictSummary,
} from '../lib/faithBuildingsMetrics';
import type { MappedFaithBuilding } from '../data/oldhamFaithBuildingsData';
import {
  FaithBuildingsOverlay,
  filterMappedFaithBuildings,
} from './FaithBuildingsComponents';
import { EarlyHelpCscOverlay } from './EarlyHelpCscOverlay';
import { NeetOverlay } from './NeetOverlay';
import {
  ExclusionsOverlay,
  type ExclusionsHeatmapMetric,
  type ExclusionsHeatmapRadius,
  type HoveredExclusionPinInfo,
} from './ExclusionsOverlay';
import {
  PersistentAbsenceOverlay,
  type HoveredPersistentAbsencePinInfo,
} from './PersistentAbsenceOverlay';
import {
  SchoolAttendancePinsOverlay,
  type HoveredAttendanceSchoolInfo,
} from './SchoolAttendanceComponents';
import type {
  AttendancePeriodId,
  AttendancePhaseFilter,
} from '../data/oldhamSchoolAttendanceData';
import {
  buildAttendanceWardSummaries,
  buildPersistentAbsenceHoverRow,
  buildSchoolAttendanceHoverRow,
  filterAttendanceRecords,
  getAttendanceBandColor,
  type PersistentAbsenceHeatmapMetric,
  type PersistentAbsenceHeatmapRadius,
} from '../lib/schoolAttendanceMetrics';
import {
  buildWardAttainmentHoverRow,
  buildWardAttainmentScale,
  buildWardAttainmentSummaries,
  buildYouthUnemploymentHoverRow,
  buildYouthUnemploymentScale,
  buildYouthUnemploymentSummaries,
  type WardAttainmentMeasureId,
} from '../lib/wardAttainmentMetrics';
import {
  EDUCATION_PACK_JSON_URL,
  getNeetBandStyle,
  getNeetPeriodEntry,
  getSchoolExclusionsForPeriod,
  type EducationPackBundle,
  type ExclusionsPeriodId,
  type NeetPeriodId,
} from '../lib/educationPackTypes';
import {
  getParticipationAreaSummary,
  type ParticipationScopeFilter,
  type ParticipationSiteEntry,
} from '../lib/participationMetrics';
import { ParticipationOverlay } from './ParticipationComponents';
import {
  FFP_NEET_DISTRICT_SHARES,
  POSITIVE_STEPS_DESTINATION_HUB,
} from '../lib/destinationMeasuresMetrics';
import { DestinationMeasuresOverlay } from './DestinationMeasuresComponents';
import type { ApprenticeshipAnchorSite } from '../lib/apprenticeshipMetrics';
import { ApprenticeshipOverlay } from './ApprenticeshipComponents';
import type {
  ObesityHubSite,
  ObesityStageId,
  ObesityWardOutlier,
} from '../lib/obesityMetrics';
import { ObesityOverlay } from './ObesityComponents';
import type { CamhsServiceSite, CamhsViewTab } from '../lib/camhsMetrics';
import { CamhsOverlay } from './CamhsComponents';
import {
  MapHoverInspector,
  buildApprenticeshipHoverRow,
  buildCamhsWaitingTimesHoverRow,
  buildDeprivationWardHoverRow,
  buildDestinationMeasuresHoverRow,
  buildDisabilitySendHoverRow,
  buildEthnicityHoverRow,
  buildFaithBuildingsHoverRow,
  buildFsmHoverRow,
  buildGenderHoverRow,
  buildLgbtqHoverRow,
  buildLibrariesHoverRow,
  buildLowIncomeHoverRow,
  buildNeetWardHoverRow,
  buildObesityHoverRow,
  buildParksOpenSpaceHoverRow,
  buildParticipationHoverRow,
  buildPopProjectionsHoverRow,
  buildPopulationHoverRow,
  buildYoungCarersHoverRow,
  formatExclusionsPeriodShort,
  getDistrictSwatchHex,
  type HoverInspectorMetricRow,
  type HoveredAreaInspectorData,
} from './MapHoverInspector';

interface OldhamMapProps {
  onSelectLocation?: (location: LatLngPoint | null) => void;
}

const WORLD_TILE_SIZE = 256;
const FIT_PADDING_PX = 24;

function latToMercatorY(lat: number): number {
  const sin = Math.sin((lat * Math.PI) / 180);
  const radX2 = Math.log((1 + sin) / (1 - sin)) / 2;
  return Math.max(Math.min(radX2, Math.PI), -Math.PI) / 2;
}

/**
 * Computes the exact fractional zoom so all of Oldham fits cleanly in any viewport
 * without stepping down an integer zoom level and pulling Manchester into view.
 */
function computeOldhamFitZoom(width: number, height: number): number {
  const usableW = Math.max(100, width - FIT_PADDING_PX * 2);
  const usableH = Math.max(100, height - FIT_PADDING_PX * 2);

  const latFraction =
    (latToMercatorY(OLDHAM_BOUNDS.north) - latToMercatorY(OLDHAM_BOUNDS.south)) /
    Math.PI;
  const lngFraction = (OLDHAM_BOUNDS.east - OLDHAM_BOUNDS.west) / 360;

  const zoomY = Math.log2(usableH / (WORLD_TILE_SIZE * latFraction));
  const zoomX = Math.log2(usableW / (WORLD_TILE_SIZE * lngFraction));

  return Math.min(zoomX, zoomY);
}

// Generous pan buffer around Oldham so zoomed-in dragging/scrolling works freely
// in every direction (including pulling western wards clear of the left Layers panel).
const OLDHAM_PAN_BOUNDS = {
  north: OLDHAM_BOUNDS.north + 0.14,
  south: OLDHAM_BOUNDS.south - 0.14,
  east: OLDHAM_BOUNDS.east + 0.24,
  west: OLDHAM_BOUNDS.west - 0.28,
};

const OLDHAM_RESTRICTION: google.maps.MapRestriction = {
  latLngBounds: OLDHAM_PAN_BOUNDS,
  strictBounds: false,
};

// Wider Greater Manchester / West Yorkshire pan bounds when inspecting a full cross-boundary route beyond Oldham
const GM_EXTENDED_RESTRICTION: google.maps.MapRestriction = {
  latLngBounds: {
    north: 53.78,
    south: 53.3,
    east: -1.62,
    west: -2.58,
  },
  strictBounds: false,
};

/**
 * Standard civic map style: removes commercial business clutter while keeping landmarks
 * (parks, attractions, hospitals, civic buildings, places of worship, sports complexes,
 * and transit stations) visible.
 */
const OLDHAM_MAP_STYLES: google.maps.MapTypeStyle[] = [
  {
    featureType: 'poi.business',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.park',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.attraction',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.medical',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.government',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.place_of_worship',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.sports_complex',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'transit',
    stylers: [{ visibility: 'on' }],
  },
];

/**
 * Clean Oldham basemap style: strips ALL Google Maps POIs, transit markers, place icons,
 * and map labels so only the clean Oldham geography (roads, water, parks, terrain) appears
 * underneath Young Futures data layers.
 */
const CLEAN_OLDHAM_MAP_STYLES: google.maps.MapTypeStyle[] = [
  {
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'transit',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{ color: '#f3f5f7' }],
  },
  {
    featureType: 'landscape.natural',
    elementType: 'geometry',
    stylers: [{ color: '#e9f0ec' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#cde5f2' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.fill',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#dde3ea' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.fill',
    stylers: [{ color: '#f8fafc' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#cbd5e1' }],
  },
  {
    featureType: 'administrative.neighborhood',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'administrative.locality',
    stylers: [{ visibility: 'off' }],
  },
];

/**
 * Renders the inverted teal mask outside Oldham, frames all of Oldham on load,
 * syncs the active basemap mode (Map | Satellite | Clean) and relaxed bounds when
 * viewing full cross-boundary public transport routes beyond Oldham.
 */
const OldhamBoundaryLayer: React.FC<{
  containerRef: React.RefObject<HTMLDivElement | null>;
  basemapMode: BasemapMode;
  extendBeyondOldham: boolean;
}> = ({ containerRef, basemapMode, extendBeyondOldham }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const hasInitializedRef = useRef(false);
  const maskPolygonRef = useRef<google.maps.Polygon | null>(null);
  const basemapModeRef = useRef(basemapMode);
  const extendRef = useRef(extendBeyondOldham);
  basemapModeRef.current = basemapMode;
  extendRef.current = extendBeyondOldham;

  const syncOldhamFraming = useCallback(
    (resetCamera: boolean) => {
      if (!map || !containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;

      const fitZoom = computeOldhamFitZoom(width, height);
      const isClean = basemapModeRef.current === 'clean';
      const isSatellite = basemapModeRef.current === 'satellite';
      const isExtended = extendRef.current;

      map.setMapTypeId(isSatellite ? 'satellite' : 'roadmap');
      map.setOptions({
        minZoom: isExtended ? 9 : Math.max(9.5, fitZoom - 1.5),
        maxZoom: 21,
        draggable: true,
        scrollwheel: true,
        disableDoubleClickZoom: false,
        keyboardShortcuts: true,
        clickableIcons: false,
        styles: isClean ? CLEAN_OLDHAM_MAP_STYLES : OLDHAM_MAP_STYLES,
        restriction: isExtended ? GM_EXTENDED_RESTRICTION : OLDHAM_RESTRICTION,
      });

      if (resetCamera) {
        map.setCenter(OLDHAM_CENTER);
        map.setZoom(fitZoom);
      }
    },
    [map, containerRef]
  );

  // React immediately when user switches Map | Satellite | Clean or extends route view beyond Oldham
  useEffect(() => {
    if (!map) return;
    syncOldhamFraming(false);
    if (maskPolygonRef.current) {
      maskPolygonRef.current.setOptions({
        fillOpacity: extendBeyondOldham ? 0.24 : 0.56,
      });
    }
  }, [map, basemapMode, extendBeyondOldham, syncOldhamFraming]);

  useEffect(() => {
    if (!map || !mapsLib) return;

    // Inverted mask polygon: world outer ring (CCW) with Oldham borough hole (CW)
    const maskPolygon = new mapsLib.Polygon({
      paths: [WORLD_OUTER_RING, OLDHAM_BOUNDARY_RING],
      strokeColor: '#0f3d44',
      strokeOpacity: 0.9,
      strokeWeight: 1.5,
      fillColor: '#008299',
      fillOpacity: extendRef.current ? 0.24 : 0.56,
      clickable: false,
      zIndex: 1,
      map,
    });
    maskPolygonRef.current = maskPolygon;

    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      syncOldhamFraming(true);
    }

    const el = containerRef.current;
    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        syncOldhamFraming(false);
      });
      observer.observe(el);
    }

    return () => {
      observer?.disconnect();
      maskPolygon.setMap(null);
      maskPolygonRef.current = null;
    };
  }, [map, mapsLib, containerRef, syncOldhamFraming]);

  return null;
};

type PolygonShadingMode =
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

interface WardChoroplethLayerProps {
  wardsVisible: boolean;
  shadingMode: PolygonShadingMode;
  geography: GeographyMode;
  wardColorsByCode: Record<string, string>;
  selectedKey: string;
  hoveredKey: string | null;
  interactive?: boolean;
  onHoverArea: (areaKey: string | null) => void;
  onClickWard: (wardCode: string, district: DistrictName, point: LatLngPoint | null) => void;
}

/**
 * Renders the 20 official ONS December 2024 ward polygons for whichever combination of
 * ward boundaries and shading is active:
 * - Wards on with no fill shading: crisp official ward boundary outlines (interactive)
 * - Districts on: 5 distinct shades for North, East, South, West and Central districts
 * - Deprivation on: purple 10-step decile ward shading
 * - Ethnicity (Census 2021) on: sequential blue ward or district shading
 * - Children in low-income families (FYE 2025) on: sequential amber-copper ward or district shading
 * - Population alone: warm 5-class OrRd sequential ward or district shading
 * - All off: polygons detached so base map handles clicks directly
 */
const WardChoroplethLayer: React.FC<WardChoroplethLayerProps> = ({
  wardsVisible,
  shadingMode,
  geography,
  wardColorsByCode,
  selectedKey,
  hoveredKey,
  interactive = true,
  onHoverArea,
  onClickWard,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const polygonsRef = useRef<Record<string, google.maps.Polygon>>({});
  const effectiveGeography: GeographyMode =
    shadingMode === 'districts'
      ? 'districts'
      : shadingMode === 'deprivation' || shadingMode === 'none'
        ? 'wards'
        : geography;

  const latestRef = useRef({ effectiveGeography, onHoverArea, onClickWard });
  latestRef.current = { effectiveGeography, onHoverArea, onClickWard };

  useEffect(() => {
    if (!map || !mapsLib) return;

    const created: Record<string, google.maps.Polygon> = {};
    const listeners: google.maps.MapsEventListener[] = [];

    for (const ward of WARDS) {
      const poly = new mapsLib.Polygon({
        paths: ward.paths,
        clickable: true,
        zIndex: 2,
      });

      listeners.push(
        poly.addListener('mouseover', () => {
          const { effectiveGeography: g, onHoverArea: hoverCb } = latestRef.current;
          hoverCb(g === 'wards' ? ward.wardCode : ward.district);
        }),
        poly.addListener('mouseout', () => {
          latestRef.current.onHoverArea(null);
        }),
        poly.addListener('click', (ev: google.maps.PolyMouseEvent) => {
          const point = ev.latLng
            ? { lat: ev.latLng.lat(), lng: ev.latLng.lng() }
            : null;
          latestRef.current.onClickWard(ward.wardCode, ward.district, point);
        })
      );

      created[ward.wardCode] = poly;
    }

    polygonsRef.current = created;

    return () => {
      for (const l of listeners) l.remove();
      for (const code of Object.keys(created)) {
        created[code].setMap(null);
      }
      polygonsRef.current = {};
    };
  }, [map, mapsLib]);

  useEffect(() => {
    if (!map) return;
    const polygons = polygonsRef.current;

    for (const ward of WARDS) {
      const poly = polygons[ward.wardCode];
      if (!poly) continue;

      const areaKey = effectiveGeography === 'wards' ? ward.wardCode : ward.district;
      const isSelected = selectedKey !== '' && selectedKey === areaKey;
      const isHovered = hoveredKey !== null && hoveredKey === areaKey;

      if (shadingMode === 'neet' || (shadingMode === 'none' && !wardsVisible && !isSelected)) {
        if (poly.getMap() !== null) {
          poly.setMap(null);
        }
        continue;
      }

      if (poly.getMap() !== map) {
        poly.setMap(map);
      }

      if (shadingMode === 'none') {
        // Pure official ONS ward boundaries overlay (or selected/hovered ward highlight)
        poly.setOptions({
          clickable: interactive,
          fillColor: '#0f766e',
          fillOpacity: isSelected ? 0.22 : isHovered ? 0.14 : 0.01,
          strokeColor: isSelected ? '#0f172a' : isHovered ? '#0f172a' : '#0f3d44',
          strokeOpacity: isSelected ? 0.98 : isHovered ? 0.96 : 0.82,
          strokeWeight: isSelected ? 3.2 : isHovered ? 2.8 : 1.5,
          zIndex: isSelected ? 14 : isHovered ? 10 : 2,
        });
        continue;
      }

      const fillColor = wardColorsByCode[ward.wardCode] ?? '#fef0d9';

      // Crisp dark slate-teal outlines over choropleths (deep forest green for Parks & Open Spaces)
      const baseStrokeColor = shadingMode === 'parksOpenSpace' ? '#14532d' : '#0f3d44';
      const baseStrokeOpacity =
        shadingMode === 'districts'
          ? wardsVisible
            ? 0.78
            : 0.24
          : !wardsVisible
            ? 0
            : effectiveGeography === 'districts'
              ? 0.65
              : 0.84;
      const baseStrokeWeight =
        shadingMode === 'districts'
          ? wardsVisible
            ? 1.45
            : 0.8
          : !wardsVisible
            ? 0
            : effectiveGeography === 'districts'
              ? 1.35
              : 1.65;

      poly.setOptions({
        clickable: interactive,
        fillColor,
        fillOpacity:
          shadingMode === 'districts'
            ? isSelected
              ? 0.7
              : isHovered
                ? 0.62
                : 0.44
            : shadingMode === 'parksOpenSpace'
              ? isSelected
                ? 0.88
                : isHovered
                  ? 0.84
                  : 0.72
              : isSelected
                ? 0.84
                : isHovered
                  ? 0.8
                  : shadingMode === 'deprivation'
                    ? 0.68
                    : 0.66,
        strokeColor: isSelected ? '#0f172a' : isHovered ? '#0f172a' : baseStrokeColor,
        strokeOpacity: isSelected ? 0.98 : isHovered ? 0.98 : baseStrokeOpacity,
        strokeWeight: isSelected ? 3.2 : isHovered ? 2.8 : baseStrokeWeight,
        zIndex: isSelected ? 14 : isHovered ? 10 : 2,
      });
    }
  }, [
    map,
    wardsVisible,
    shadingMode,
    effectiveGeography,
    wardColorsByCode,
    selectedKey,
    hoveredKey,
    interactive,
  ]);

  return null;
};

interface MapCameraHandle {
  zoomToBounds: (bounds: { north: number; south: number; east: number; west: number }) => void;
  focusPosition: (pos: LatLngPoint, minZoom?: number) => void;
  panTo: (pos: LatLngPoint) => void;
}

/**
 * Tracks live Google Maps zoom for borough-level clustering and exposes imperative
 * pan/zoom actions for clicking education clusters or search results.
 */
const MapCameraController: React.FC<{
  cameraRef: React.MutableRefObject<MapCameraHandle | null>;
  onZoomChange: (zoom: number) => void;
}> = ({ cameraRef, onZoomChange }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const syncZoom = () => {
      const z = map.getZoom();
      if (typeof z === 'number' && !Number.isNaN(z)) {
        onZoomChange(z);
      }
    };

    syncZoom();
    const zoomListener = map.addListener('zoom_changed', syncZoom);

    cameraRef.current = {
      zoomToBounds: (bounds) => {
        const spanLat = Math.abs(bounds.north - bounds.south);
        const spanLng = Math.abs(bounds.east - bounds.west);
        if (spanLat < 0.0005 && spanLng < 0.0005) {
          map.panTo({
            lat: (bounds.north + bounds.south) / 2,
            lng: (bounds.east + bounds.west) / 2,
          });
          map.setZoom(Math.max(map.getZoom() ?? 12, 15));
          return;
        }
        map.fitBounds(bounds, 72);
      },
      focusPosition: (pos, minZoom = 14.5) => {
        map.panTo(pos);
        const currentZoom = map.getZoom() ?? 11.8;
        if (currentZoom < minZoom) {
          map.setZoom(minZoom);
        }
      },
      panTo: (pos) => {
        map.panTo(pos);
      },
    };

    return () => {
      zoomListener.remove();
      cameraRef.current = null;
    };
  }, [map, cameraRef, onZoomChange]);

  return null;
};

/**
 * Floating recenter + Oldham town centre quick-view buttons in the bottom-right corner.
 */
const RecenterButton: React.FC<{
  containerRef: React.RefObject<HTMLDivElement | null>;
  onFocusTownCentre: () => void;
}> = ({ containerRef, onFocusTownCentre }) => {
  const map = useMap();

  const handleRecenter = useCallback(() => {
    if (!map || !containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    const fitZoom = computeOldhamFitZoom(width, height);
    map.setCenter(OLDHAM_CENTER);
    map.setZoom(fitZoom);
  }, [map, containerRef]);

  return (
    <div className="absolute bottom-24 right-2.5 z-10 flex flex-col items-end gap-2 md:bottom-28">
      <button
        type="button"
        onClick={onFocusTownCentre}
        title="Quick view: Oldham town centre (Bus Station, Oldham Central & Mumps)"
        aria-label="Quick view: Oldham town centre"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-md ring-1 ring-black/10 transition hover:bg-sky-50 hover:text-sky-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-700 cursor-pointer"
      >
        <Building2 className="h-4.5 w-4.5" />
      </button>
      <button
        type="button"
        onClick={handleRecenter}
        title="Reset to full Oldham borough view"
        aria-label="Reset to full Oldham borough view"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-md ring-1 ring-black/10 transition hover:bg-slate-50 hover:text-teal-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
      >
        <Crosshair className="h-5 w-5" />
      </button>
    </div>
  );
};

export const OldhamMap: React.FC<OldhamMapProps> = ({ onSelectLocation }) => {
  const isLoaded = useApiIsLoaded();
  const apiStatus = useApiLoadingStatus();
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Existing pin & outside notice state
  const [selectedPoint, setSelectedPoint] = useState<LatLngPoint | null>(null);
  const [outsideNotice, setOutsideNotice] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  // Persisted layer visibility and filters across refreshes
  const [prefs, setPrefs] = useState<LayerPreferences>(() => loadLayerPreferences());

  // Shared ward selection (+ district selection only when Population is solo in Districts mode)
  const [selectedWardCode, setSelectedWardCode] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictName | ''>('');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [selectedVenueId, setSelectedVenueId] = useState<string>('');
  const [hoveredVenueId, setHoveredVenueId] = useState<string | null>(null);
  const [existingOfferSelectedGroups, setExistingOfferSelectedGroups] = useState<
    OfferGroupCode[]
  >([]);
  const [existingOfferPillar, setExistingOfferPillar] = useState<OfferDcmsPillarId | 'all'>('all');
  const [existingOfferPrimaryGroupOnly, setExistingOfferPrimaryGroupOnly] = useState<boolean>(false);
  const [existingOfferCategory, setExistingOfferCategory] = useState<
    ExistingOfferCategory | 'all'
  >('all');
  const [existingOfferSearch, setExistingOfferSearch] = useState<string>('');
  const [selectedOfferVenueId, setSelectedOfferVenueId] = useState<string>('');
  const [hoveredOfferVenueId, setHoveredOfferVenueId] = useState<string | null>(null);
  const [hafSelectedStatuses, setHafSelectedStatuses] = useState<HafEvidenceStatusId[]>([]);
  const [hafSelectedActivities, setHafSelectedActivities] = useState<HafActivityThemeId[]>([]);
  const [hafAgeBand, setHafAgeBand] = useState<HafAgeBandId>('all');
  const [hafSendOnly, setHafSendOnly] = useState<boolean>(false);
  const [selectedHafOfferId, setSelectedHafOfferId] = useState<string>('');
  const [hoveredHafOfferId, setHoveredHafOfferId] = useState<string | null>(null);
  const [healthSearch, setHealthSearch] = useState<string>('');
  const [healthCategoryFilter, setHealthCategoryFilter] = useState<HealthServiceCategory | 'all'>('all');
  const [healthWardFilter, setHealthWardFilter] = useState<string | 'all'>('all');
  const [healthAgeFilter, setHealthAgeFilter] = useState<HealthAgeBandFilter | 'all'>('all');
  const [selectedHealthVenueId, setSelectedHealthVenueId] = useState<string>('');
  const [hoveredHealthVenueId, setHoveredHealthVenueId] = useState<string | null>(null);
  const [hoveredHealthCluster, setHoveredHealthCluster] = useState<HealthVenueCluster | null>(null);
  const [educationCategory, setEducationCategory] = useState<EducationCategory | 'all'>('all');
  const [educationWardFilter, setEducationWardFilter] = useState<string | 'all'>('all');
  const [educationSearch, setEducationSearch] = useState<string>('');
  const [selectedEducationPosKey, setSelectedEducationPosKey] = useState<string>('');
  const [hoveredEducationPosKey, setHoveredEducationPosKey] = useState<string | null>(null);
  const [hoveredEducationCluster, setHoveredEducationCluster] =
    useState<EducationClusterNode | null>(null);
  // Public transport state (loaded from reusable /api/transit/data pipeline)
  const [transitDataset, setTransitDataset] = useState<OldhamTransitDataset | null>(null);
  const [transitLoading, setTransitLoading] = useState<boolean>(true);
  const [transitError, setTransitError] = useState<string | null>(null);
  const [transitSearch, setTransitSearch] = useState<string>('');
  const [transitWardFilter, setTransitWardFilter] = useState<string | 'all'>('all');
  const [selectedTransitStopId, setSelectedTransitStopId] = useState<string>('');
  const [hoveredTransitStopId, setHoveredTransitStopId] = useState<string | null>(null);
  const [hoveredBusCluster, setHoveredBusCluster] = useState<BusStopClusterNode | null>(null);
  const [selectedTransitServiceId, setSelectedTransitServiceId] = useState<string>('');
  const [selectedTransitVariantId, setSelectedTransitVariantId] = useState<string>('');
  const [showFullRouteBeyondOldham, setShowFullRouteBeyondOldham] = useState<boolean>(false);

  // Timetable simulation state (UK local time, defaults to weekday After school 15:20)
  const initialSim = useMemo(() => getShortcutDateTime('after_school', getUkNow().dateStr), []);
  const [simDate, setSimDate] = useState<string>(initialSim.dateStr);
  const [simTimeSec, setSimTimeSec] = useState<number>(initialSim.timeSec);
  const [simPlaying, setSimPlaying] = useState<boolean>(false);
  const [simSpeed, setSimSpeed] = useState<SimulationSpeed>(10);
  const [simActiveShortcut, setSimActiveShortcut] = useState<SimulationShortcutId | null>(
    'after_school'
  );
  const [simFilterServiceId, setSimFilterServiceId] = useState<string>('');
  const [selectedSimTripId, setSelectedSimTripId] = useState<string>('');
  const [hoveredSimTripId, setHoveredSimTripId] = useState<string | null>(null);
  const [followSelectedVehicle, setFollowSelectedVehicle] = useState<boolean>(false);
  const [dailySchedule, setDailySchedule] = useState<DailySimulationScheduleResponse | null>(null);
  const [scheduleLoading, setScheduleLoading] = useState<boolean>(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [scheduleRetryNonce, setScheduleRetryNonce] = useState<number>(0);
  const scheduleCacheRef = useRef<Map<string, DailySimulationScheduleResponse>>(
    new globalThis.Map<string, DailySimulationScheduleResponse>()
  );
  const simTimeRef = useRef<number>(simTimeSec);
  simTimeRef.current = simTimeSec;
  const simDateRef = useRef<string>(simDate);
  simDateRef.current = simDate;
  const lastFollowPanMsRef = useRef<number>(0);

  // Pupil Profile (DfE January 2026 school census) dataset state
  const [pupilProfileDataset, setPupilProfileDataset] =
    useState<OldhamPupilProfileDataset | null>(null);
  const [pupilProfileLoading, setPupilProfileLoading] = useState<boolean>(true);
  const [pupilProfileError, setPupilProfileError] = useState<string | null>(null);

  // Public Education Data Pack (Ward NEET 16–17 + DfE Absence, Exclusions, AP, SEN & EHC plans)
  const [educationPack, setEducationPack] = useState<EducationPackBundle | null>(null);
  const [educationPackLoading, setEducationPackLoading] = useState<boolean>(true);
  const [educationPackError, setEducationPackError] = useState<string | null>(null);
  const [selectedExclusionUrn, setSelectedExclusionUrn] = useState<string>('');
  const [hoveredExclusionPin, setHoveredExclusionPin] = useState<HoveredExclusionPinInfo | null>(
    null
  );
  const [selectedAttendanceUrn, setSelectedAttendanceUrn] = useState<string>('');
  const [hoveredAttendancePin, setHoveredAttendancePin] =
    useState<HoveredAttendanceSchoolInfo | null>(null);
  const [selectedPersistentAbsenceUrn, setSelectedPersistentAbsenceUrn] = useState<string>('');
  const [hoveredPersistentAbsencePin, setHoveredPersistentAbsencePin] =
    useState<HoveredPersistentAbsencePinInfo | null>(null);
  const [selectedParticipationSiteId, setSelectedParticipationSiteId] = useState<string>('');
  const [hoveredParticipationSite, setHoveredParticipationSite] =
    useState<ParticipationSiteEntry | null>(null);
  const [selectedApprenticeshipSiteId, setSelectedApprenticeshipSiteId] = useState<string>('');
  const [hoveredApprenticeshipAnchor, setHoveredApprenticeshipAnchor] =
    useState<ApprenticeshipAnchorSite | null>(null);
  const [hoveredDestinationHub, setHoveredDestinationHub] = useState<boolean>(false);
  const [selectedCamhsSiteId, setSelectedCamhsSiteId] = useState<string>('');
  const [hoveredCamhsSite, setHoveredCamhsSite] = useState<CamhsServiceSite | null>(null);
  const [hoveredObesityOutlier, setHoveredObesityOutlier] =
    useState<ObesityWardOutlier | null>(null);
  const [hoveredObesityHub, setHoveredObesityHub] =
    useState<ObesityHubSite | null>(null);

  // Public transport access travel-time heat map state
  const [accessPlace, setAccessPlace] = useState<AccessPlaceOption>(DEFAULT_ACCESS_PLACE);
  const [accessPickPointMode, setAccessPickPointMode] = useState<boolean>(false);
  const [accessDirection, setAccessDirection] = useState<AccessDirection>('getting_there');
  const [accessDate, setAccessDate] = useState<string>(initialSim.dateStr);
  const [accessDepartureTimeSec, setAccessDepartureTimeSec] = useState<number>(initialSim.timeSec);
  const [accessActiveShortcut, setAccessActiveShortcut] = useState<SimulationShortcutId | null>(
    'after_school'
  );
  const [accessHeatmap, setAccessHeatmap] = useState<AccessHeatmapResponse | null>(null);
  const [accessLoading, setAccessLoading] = useState<boolean>(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [selectedAccessCell, setSelectedAccessCell] = useState<AccessHeatmapCell | null>(null);
  const [hoveredAccessCell, setHoveredAccessCell] = useState<AccessHeatmapCell | null>(null);
  const [selectedAccessJourney, setSelectedAccessJourney] =
    useState<AccessJourneyBreakdownResponse | null>(null);
  const [accessJourneyLoading, setAccessJourneyLoading] = useState<boolean>(false);

  // Activities and access (independent Weekly activities & Activity access gap map state)
  const [activitiesDate, setActivitiesDate] = useState<string>(ACTIVITIES_DEFAULT_DATE);
  const [activitiesAgeFilter, setActivitiesAgeFilter] = useState<number | null>(null);
  const [activitiesSendExt, setActivitiesSendExt] = useState<boolean>(false);
  const [activitiesAudience, setActivitiesAudience] = useState<
    'youth_and_young_parents' | 'all' | ActivityAudienceType
  >('youth_and_young_parents');
  const [activitiesCategory, setActivitiesCategory] = useState<ActivityCategory | 'all'>('all');
  const [activitiesWardOrDistrict, setActivitiesWardOrDistrict] = useState<string>('all');
  const [activitiesCost, setActivitiesCost] = useState<CostFilter>('all');
  const [activitiesAccessMode, setActivitiesAccessMode] = useState<ActivityAccessMode | 'all'>(
    'all'
  );
  const [activitiesTimeOfDay, setActivitiesTimeOfDay] = useState<TimeOfDayFilter>('all');
  const [activitiesEligibilitySearch, setActivitiesEligibilitySearch] = useState<string>('');
  const [activitiesMaxTravelMin, setActivitiesMaxTravelMin] = useState<number>(45);
  const [activitiesOverlayOpacity, setActivitiesOverlayOpacity] = useState<number>(0.48);
  const [selectedActivityOccId, setSelectedActivityOccId] = useState<string | null>(null);
  const [selectedActivitySession, setSelectedActivitySession] =
    useState<RoutableSessionInput | null>(null);
  const [selectedActivitySessionDate, setSelectedActivitySessionDate] =
    useState<string>(ACTIVITIES_DEFAULT_DATE);
  const [activitySessionAccess, setActivitySessionAccess] =
    useState<SessionRoundTripResponse | null>(null);
  const [activitySessionAccessLoading, setActivitySessionAccessLoading] = useState<boolean>(false);
  const [activitySessionAccessError, setActivitySessionAccessError] = useState<string | null>(null);
  const [activityGapMap, setActivityGapMap] = useState<ActivityGapMapResponse | null>(null);
  const [activityGapMapLoading, setActivityGapMapLoading] = useState<boolean>(false);
  const [activityGapMapError, setActivityGapMapError] = useState<string | null>(null);
  const [activityGapMapNonce, setActivityGapMapNonce] = useState<number>(0);
  const [activitySelectedCellId, setActivitySelectedCellId] = useState<number | null>(null);
  const [activityHoveredCell, setActivityHoveredCell] = useState<
    ActivityGapMapCell | SessionRoundTripCell | null
  >(null);
  const [activityCellBreakdown, setActivityCellBreakdown] =
    useState<SessionCellJourneyBreakdownResponse | null>(null);
  const [activityCellBreakdownLoading, setActivityCellBreakdownLoading] = useState<boolean>(false);
  const gapMapSessionsByIdRef = useRef<Map<string, RoutableSessionInput>>(
    new globalThis.Map<string, RoutableSessionInput>()
  );

  const [mapZoom, setMapZoom] = useState<number>(11.8);
  const mapCameraRef = useRef<MapCameraHandle | null>(null);
  const [methodologyOpen, setMethodologyOpen] = useState<boolean>(false);
  const [dataCoverageOpen, setDataCoverageOpen] = useState<boolean>(false);
  const [stakeholderPackOpen, setStakeholderPackOpen] = useState<boolean>(false);
  const [enabledCoverageOverlays, setEnabledCoverageOverlays] = useState<Record<string, boolean>>({});
  const [hoveredParkSite, setHoveredParkSite] = useState<OldhamParkSite | null>(null);
  const [selectedParkSiteId, setSelectedParkSiteId] = useState<string>('');
  const [hoveredLibrary, setHoveredLibrary] = useState<OldhamLibraryBranch | null>(null);
  const [selectedLibraryId, setSelectedLibraryId] = useState<string>('');
  const [hoveredFaithBuilding, setHoveredFaithBuilding] =
    useState<MappedFaithBuilding | null>(null);
  const [selectedFaithBuildingId, setSelectedFaithBuildingId] = useState<string>('');
  const [hoveredFaithDistrict, setHoveredFaithDistrict] =
    useState<FaithHistoricalDistrictSummary | null>(null);
  const [lastActivatedFillLayer, setLastActivatedFillLayer] = useState<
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
  >('deprivation');

  const [panelOpen, setPanelOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [mobileTab, setMobileTab] = useState<'layers' | 'data'>('layers');

  const isMobileViewport = useCallback(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    []
  );

  const openPanelOnTab = useCallback(
    (tab: 'layers' | 'data') => {
      setMobileTab(tab);
      setPanelOpen(true);
      if (isMobileViewport()) {
        setDataCoverageOpen(false);
        setMethodologyOpen(false);
      }
    },
    [isMobileViewport]
  );

  const activeLayerCount = useMemo(() => {
    let n = 0;
    if (prefs.wardsVisible) n += 1;
    if (prefs.districtsVisible) n += 1;
    if (prefs.population2025Visible) n += 1;
    if (prefs.population2024Visible) n += 1;
    if (prefs.deprivationVisible) n += 1;
    if (prefs.ethnicityVisible) n += 1;
    if (prefs.disabilitySendVisible) n += 1;
    if (prefs.genderProfileVisible) n += 1;
    if (prefs.lgbtqVisible) n += 1;
    if (prefs.fsmVisible) n += 1;
    if (prefs.earlyHelpCscVisible) n += 1;
    if (prefs.popProjectionsVisible) n += 1;
    if (prefs.youngCarersVisible) n += 1;
    if (prefs.parksOpenSpaceVisible) n += 1;
    if (prefs.librariesVisible) n += 1;
    if (prefs.faithBuildingsVisible) n += 1;
    if (prefs.lowIncomeVisible) n += 1;
    if (prefs.neetVisible) n += 1;
    if (prefs.participationVisible) n += 1;
    if (prefs.exclusionsVisible) n += 1;
    if (prefs.schoolAttendanceVisible) n += 1;
    if (prefs.persistentAbsenceVisible) n += 1;
    if (prefs.wardAttainmentVisible) n += 1;
    if (prefs.apprenticeshipVisible) n += 1;
    if (prefs.youthUnemploymentVisible) n += 1;
    if (prefs.destinationMeasuresVisible) n += 1;
    if (prefs.camhsVisible) n += 1;
    if (prefs.obesityVisible) n += 1;
    if (prefs.asylumVisible) n += 1;
    if (prefs.existingOfferVisible) n += 1;
    if (prefs.hafProvisionVisible) n += 1;
    if (prefs.activitiesAccessVisible) n += 1;
    if (prefs.activityGapMapVisible) n += 1;
    if (prefs.healthServicesVisible) n += 1;
    if (prefs.educationPlacesVisible) n += 1;
    if (prefs.educationCoverageVisible) n += 1;
    if (prefs.pupilsHeatmapVisible) n += 1;
    if (prefs.busStopsVisible) n += 1;
    if (prefs.busRoutesVisible) n += 1;
    if (prefs.tramStopsVisible) n += 1;
    if (prefs.tramRoutesVisible) n += 1;
    if (prefs.publicTransportAccessVisible) n += 1;
    if (prefs.timetableSimVisible) n += 1;
    return n;
  }, [prefs]);

  const loadTransitDataset = useCallback(async () => {
    setTransitLoading(true);
    setTransitError(null);
    try {
      const data = await fetchTransitDataset();
      setTransitDataset(data);
    } catch (err) {
      setTransitError(
        err instanceof Error
          ? `Could not load public transport data (${err.message}).`
          : 'Could not load public transport data.'
      );
    } finally {
      setTransitLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTransitDataset();
  }, [loadTransitDataset]);

  useEffect(() => {
    let cancelled = false;
    setEducationPackLoading(true);
    setEducationPackError(null);
    fetch(EDUCATION_PACK_JSON_URL, { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as EducationPackBundle;
      })
      .then((data) => {
        if (cancelled) return;
        setEducationPack(data);
        setEducationPackError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setEducationPack(null);
        setEducationPackError(
          err instanceof Error
            ? `Could not load public education pack (${err.message}).`
            : 'Could not load public education pack.'
        );
      })
      .finally(() => {
        if (!cancelled) setEducationPackLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadPupilProfiles = useCallback(async () => {
    setPupilProfileLoading(true);
    setPupilProfileError(null);
    try {
      const data = await fetchPupilProfilesDataset();
      setPupilProfileDataset(data);
    } catch (err) {
      setPupilProfileDataset(null);
      setPupilProfileError(
        err instanceof Error
          ? `Awaiting school census import (${err.message}).`
          : 'Awaiting school census import.'
      );
    } finally {
      setPupilProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPupilProfiles();
  }, [loadPupilProfiles]);

  const handleRefreshPupilProfiles = useCallback(async () => {
    try {
      const res = await fetch('/api/pupil-profiles/refresh', { method: 'POST' });
      const body = await safeParseJsonResponse<{
        ok?: boolean;
        error?: string;
        meta?: OldhamPupilProfileDataset['meta'];
        dataset?: OldhamPupilProfileDataset;
      }>(res);
      if (!body) {
        return {
          ok: false,
          message:
            'Live DfE download requires the server backend. The bundled Jan 2026 school census snapshot is active, or upload a DfE CSV below.',
        };
      }
      if (!res.ok || !body.ok) {
        return {
          ok: false,
          message: body.error ?? `DfE download failed (HTTP ${res.status}). Upload CSV instead.`,
        };
      }
      if (body.dataset) {
        setPupilProfileDataset(body.dataset);
        setPupilProfileError(null);
        return {
          ok: true,
          message: `Loaded ${body.dataset.meta.matchedEducationSites} matched Oldham schools (Jan 2026).`,
        };
      }
      await loadPupilProfiles();
      return {
        ok: true,
        message: body.meta
          ? `Loaded ${body.meta.matchedEducationSites} matched Oldham schools (Jan 2026).`
          : 'Refreshed Oldham school census dataset.',
      };
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error
            ? `DfE refresh failed (${err.message}).`
            : 'DfE refresh failed.',
      };
    }
  }, [loadPupilProfiles]);

  const handleUploadPupilProfileCsv = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        let parsedLocally: OldhamPupilProfileDataset | null = null;
        try {
          const res = await fetch('/api/pupil-profiles/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            body: text,
          });
          const body = await safeParseJsonResponse<{
            ok?: boolean;
            error?: string;
            meta?: OldhamPupilProfileDataset['meta'];
            dataset?: OldhamPupilProfileDataset;
          }>(res);
          if (body) {
            if (!res.ok || !body.ok) {
              return {
                ok: false,
                message: body.error ?? `CSV import failed (HTTP ${res.status}).`,
              };
            }
            if (body.dataset) {
              setPupilProfileDataset(body.dataset);
              setPupilProfileError(null);
              return {
                ok: true,
                message: `Imported ${body.dataset.meta.matchedEducationSites} matched schools (${body.dataset.meta.totalOldhamSourceRows} Oldham rows).`,
              };
            }
            await loadPupilProfiles();
            return {
              ok: true,
              message: body.meta
                ? `Imported ${body.meta.matchedEducationSites} matched schools (${body.meta.totalOldhamSourceRows} Oldham rows).`
                : 'Imported school census CSV.',
            };
          }
        } catch {
          // Fall back to in-browser CSV parsing on static deployments
        }

        parsedLocally = await parsePupilProfileCsvInBrowser(text);
        if (parsedLocally.meta.totalOldhamSourceRows === 0) {
          return {
            ok: false,
            message:
              'No Oldham (E08000004) rows found in uploaded CSV. Check that this is the official DfE school level underlying data CSV.',
          };
        }
        setPupilProfileDataset(parsedLocally);
        setPupilProfileError(null);
        return {
          ok: true,
          message: `Imported ${parsedLocally.meta.matchedEducationSites} matched schools (${parsedLocally.meta.totalOldhamSourceRows} Oldham rows) in browser.`,
        };
      } catch (err) {
        return {
          ok: false,
          message:
            err instanceof Error ? `CSV upload failed (${err.message}).` : 'CSV upload failed.',
        };
      }
    },
    [loadPupilProfiles]
  );

  // Persist layer visibility and filter state whenever prefs change
  useEffect(() => {
    saveLayerPreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const {
    wardsVisible,
    districtsVisible,
    population2025Visible,
    population2024Visible,
    deprivationVisible,
    ethnicityVisible,
    disabilitySendVisible,
    genderProfileVisible,
    lgbtqVisible,
    fsmVisible,
    earlyHelpCscVisible,
    popProjectionsVisible,
    youngCarersVisible,
    lowIncomeVisible,
    neetVisible,
    neetPeriod,
    neetFillOpacity,
    participationVisible,
    participationScope,
    exclusionsVisible,
    exclusionsPeriod,
    exclusionsHeatmapMetric,
    exclusionsHeatmapRadius,
    exclusionsShowSchoolDots,
    schoolAttendanceVisible,
    schoolAttendancePeriod,
    schoolAttendancePhase,
    schoolAttendanceGeography,
    schoolAttendanceShowPins,
    persistentAbsenceVisible,
    persistentAbsencePeriod,
    persistentAbsencePhase,
    persistentAbsenceMetric,
    persistentAbsenceRadius,
    persistentAbsenceShowDots,
    wardAttainmentVisible,
    wardAttainmentMeasure,
    wardAttainmentGeography,
    apprenticeshipVisible,
    apprenticeshipShowPins,
    youthUnemploymentVisible,
    youthUnemploymentGeography,
    destinationMeasuresVisible,
    destinationMeasuresShowBadges,
    camhsVisible,
    camhsTab,
    camhsShowPins,
    obesityVisible,
    obesityStage,
    obesityShowPins,
    asylumVisible,
    existingOfferVisible,
    hafProvisionVisible,
    activitiesAccessVisible,
    activityGapMapVisible,
    healthServicesVisible,
    educationPlacesVisible,
    educationPinColorMode,
    educationCoverageVisible,
    educationCoverageRadius,
    educationCoverageColorMode,
    pupilsHeatmapVisible,
    pupilsHeatmapMetric,
    pupilsHeatmapRadius,
    busStopsVisible,
    busRoutesVisible,
    tramStopsVisible,
    tramRoutesVisible,
    publicTransportAccessVisible,
    timetableSimVisible,
    basemapMode,
    geography,
    ageBand,
    sex,
    metric,
    geography2025,
    ageBand2025,
    metric2025,
    deprivationMeasure,
    deprivationThreshold,
    ethnicityView,
    ethnicityGroup,
    ethnicityAgeBand,
    ethnicitySex,
    ethnicityGeography,
    ethnicityMetric,
    lowIncomeMeasure,
    lowIncomeGeography,
    lowIncomeMetric,
    disabilitySendDomain,
    disabilitySendDisabilityMeasure,
    disabilitySendSendMeasure,
    disabilitySendGeography,
    disabilitySendMetric,
    genderProfileMeasure,
    genderProfileAgeBand,
    genderProfileGeography,
    lgbtqDomain,
    lgbtqGeography,
    lgbtqMetric,
    fsmPhase,
    fsmGeography,
    fsmMetric,
    popProjTargetYear,
    popProjAgeBand,
    popProjView,
    popProjGeography,
    youngCarersAgeGroup,
    youngCarersIntensity,
    youngCarersGeography,
    youngCarersMetric,
    parksOpenSpaceVisible,
    parksTypology,
    parksMetric,
    parksGeography,
    parksPinFilter,
    parksShowPins,
    parksShowPlaygrounds,
    librariesVisible,
    librariesFilter,
    librariesShowCatchment,
    faithBuildingsVisible,
    faithBuildingsCategory,
    faithBuildingsHistoricalDistrict,
    faithBuildingsShowBadges,
  } = prefs;

  const activePopVintage: '2025' | '2024' | null = population2025Visible
    ? '2025'
    : population2024Visible
      ? '2024'
      : null;
  const anyPopulationVisible = activePopVintage !== null;
  const activeGeography: GeographyMode =
    activePopVintage === '2025' ? geography2025 : geography;
  const activeMetric: MetricMode =
    activePopVintage === '2025' ? metric2025 : metric;

  const showEthnicityDonuts = ethnicityVisible && ethnicityView === 'composition';
  const ethnicityUsesPolygonFill = ethnicityVisible && ethnicityView !== 'composition';

  const showPopulationCircles =
    anyPopulationVisible &&
    !showEthnicityDonuts &&
    (deprivationVisible ||
      ethnicityUsesPolygonFill ||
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
      destinationMeasuresVisible ||
      (neetVisible && !publicTransportAccessVisible));

  const polygonShadingMode: PolygonShadingMode = (() => {
    if (lastActivatedFillLayer === 'neet' && neetVisible && !publicTransportAccessVisible)
      return 'neet';
    if (lastActivatedFillLayer === 'districts' && districtsVisible) return 'districts';
    if (lastActivatedFillLayer === 'ethnicity' && ethnicityUsesPolygonFill) return 'ethnicity';
    if (lastActivatedFillLayer === 'disabilitySend' && disabilitySendVisible)
      return 'disabilitySend';
    if (lastActivatedFillLayer === 'genderProfile' && genderProfileVisible)
      return 'genderProfile';
    if (lastActivatedFillLayer === 'lgbtq' && lgbtqVisible) return 'lgbtq';
    if (lastActivatedFillLayer === 'fsm' && fsmVisible) return 'fsm';
    if (lastActivatedFillLayer === 'popProjections' && popProjectionsVisible)
      return 'popProjections';
    if (lastActivatedFillLayer === 'youngCarers' && youngCarersVisible) return 'youngCarers';
    if (lastActivatedFillLayer === 'parksOpenSpace' && parksOpenSpaceVisible)
      return 'parksOpenSpace';
    if (lastActivatedFillLayer === 'lowIncome' && lowIncomeVisible) return 'lowIncome';
    if (lastActivatedFillLayer === 'schoolAttendance' && schoolAttendanceVisible)
      return 'schoolAttendance';
    if (lastActivatedFillLayer === 'wardAttainment' && wardAttainmentVisible)
      return 'wardAttainment';
    if (lastActivatedFillLayer === 'youthUnemployment' && youthUnemploymentVisible)
      return 'youthUnemployment';
    if (lastActivatedFillLayer === 'destinationMeasures' && destinationMeasuresVisible)
      return 'destinationMeasures';
    if (lastActivatedFillLayer === 'deprivation' && deprivationVisible) return 'deprivation';
    if (neetVisible && !publicTransportAccessVisible) return 'neet';
    if (deprivationVisible) return 'deprivation';
    if (disabilitySendVisible) return 'disabilitySend';
    if (genderProfileVisible) return 'genderProfile';
    if (lgbtqVisible) return 'lgbtq';
    if (fsmVisible) return 'fsm';
    if (popProjectionsVisible) return 'popProjections';
    if (youngCarersVisible) return 'youngCarers';
    if (parksOpenSpaceVisible) return 'parksOpenSpace';
    if (lowIncomeVisible) return 'lowIncome';
    if (schoolAttendanceVisible) return 'schoolAttendance';
    if (wardAttainmentVisible) return 'wardAttainment';
    if (youthUnemploymentVisible) return 'youthUnemployment';
    if (destinationMeasuresVisible) return 'destinationMeasures';
    if (ethnicityUsesPolygonFill) return 'ethnicity';
    if (anyPopulationVisible) return 'population';
    if (districtsVisible) return 'districts';
    if (ethnicityVisible) return 'ethnicity';
    return 'none';
  })();

  const activePolygonGeography: GeographyMode =
    polygonShadingMode === 'districts'
      ? 'districts'
      : polygonShadingMode === 'population'
        ? activeGeography
        : polygonShadingMode === 'ethnicity'
          ? ethnicityGeography
          : polygonShadingMode === 'disabilitySend'
            ? disabilitySendGeography
            : polygonShadingMode === 'genderProfile'
              ? genderProfileGeography
              : polygonShadingMode === 'lgbtq'
                ? lgbtqGeography
                : polygonShadingMode === 'fsm'
                  ? fsmGeography
                  : polygonShadingMode === 'popProjections'
                    ? popProjGeography
                    : polygonShadingMode === 'youngCarers'
                      ? youngCarersGeography
                      : polygonShadingMode === 'parksOpenSpace'
                        ? parksGeography
                        : polygonShadingMode === 'lowIncome'
                          ? lowIncomeGeography
                          : polygonShadingMode === 'schoolAttendance'
                            ? schoolAttendanceGeography
                            : polygonShadingMode === 'wardAttainment'
                              ? wardAttainmentGeography
                              : polygonShadingMode === 'youthUnemployment'
                                ? youthUnemploymentGeography
                                : polygonShadingMode === 'destinationMeasures'
                                  ? 'districts'
                                  : 'wards';

  const isDistrictOnlyMode =
    !deprivationVisible && activePolygonGeography === 'districts';

  // --- 2024 ONS summaries (strictly 2024 series & 2024 all-age denominator) ---
  const boroughSummary2024 = useMemo(
    () => getBoroughSummary(ageBand, sex),
    [ageBand, sex]
  );

  const wardSummaries2024ByCode = useMemo(() => {
    const out: Record<string, AreaMetricSummary> = {};
    for (const ward of WARDS) {
      const summary = getWardSummary(ward.wardCode, ageBand, sex);
      if (summary) out[ward.wardCode] = summary;
    }
    return out;
  }, [ageBand, sex]);

  const districtSummaries2024ByName = useMemo(() => {
    const out: Record<string, AreaMetricSummary> = {};
    for (const dist of DISTRICTS) {
      const summary = getDistrictSummary(dist.district, ageBand, sex);
      if (summary) out[dist.district] = summary;
    }
    return out;
  }, [ageBand, sex]);

  const population2024Scale: ChoroplethScale = useMemo(() => {
    const values =
      geography === 'wards'
        ? WARDS.map((w) => getMetricValue(wardSummaries2024ByCode[w.wardCode], metric))
        : DISTRICTS.map((d) => getMetricValue(districtSummaries2024ByName[d.district], metric));
    return buildChoroplethScale(values, metric);
  }, [geography, wardSummaries2024ByCode, districtSummaries2024ByName, metric]);

  // --- 2025 Modelled ward/district summaries (strictly 2025 modelled series & cohort denominator) ---
  const boroughSummary2025 = useMemo(
    () => getModel2025BoroughSummary(ageBand2025),
    [ageBand2025]
  );

  const wardSummaries2025ByCode = useMemo(() => {
    const out: Record<string, Model2025AreaSummary> = {};
    for (const ward of WARDS) {
      const summary = getModel2025WardSummary(ward.wardCode, ageBand2025);
      if (summary) out[ward.wardCode] = summary;
    }
    return out;
  }, [ageBand2025]);

  const districtSummaries2025ByName = useMemo(() => {
    const out: Record<string, Model2025AreaSummary> = {};
    for (const dist of DISTRICTS) {
      const summary = getModel2025DistrictSummary(dist.district, ageBand2025);
      if (summary) out[dist.district] = summary;
    }
    return out;
  }, [ageBand2025]);

  const population2025Scale: ChoroplethScale = useMemo(() => {
    const values =
      geography2025 === 'wards'
        ? WARDS.map((w) =>
            getModel2025MetricValue(wardSummaries2025ByCode[w.wardCode], metric2025)
          )
        : DISTRICTS.map((d) =>
            getModel2025MetricValue(districtSummaries2025ByName[d.district], metric2025)
          );
    return buildChoroplethScale(values, metric2025);
  }, [geography2025, wardSummaries2025ByCode, districtSummaries2025ByName, metric2025]);

  // --- Official 30 June 2025 ONS Borough Summary (for Borough Overview headline) ---
  const official2025BoroughSummary = useMemo(() => {
    if (activePopVintage === '2024') {
      return getOfficial2025BoroughSummary(ageBand, sex);
    }
    if (activePopVintage === '2025') {
      return getOfficial2025BoroughSummary(ageBand2025, 'all');
    }
    return getOfficial2025BoroughSummary('8-25', 'all');
  }, [activePopVintage, ageBand, sex, ageBand2025]);

  // Active scale & solo polygon colours matching whichever population vintage is enabled
  const activePopulationScale =
    activePopVintage === '2025' ? population2025Scale : population2024Scale;

  const populationWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    if (activePopVintage === '2025') {
      for (const ward of WARDS) {
        const summary =
          geography2025 === 'wards'
            ? wardSummaries2025ByCode[ward.wardCode]
            : districtSummaries2025ByName[ward.district];
        const val = summary ? getModel2025MetricValue(summary, metric2025) : 0;
        colors[ward.wardCode] = population2025Scale.getColor(val);
      }
      return colors;
    }

    for (const ward of WARDS) {
      const summary =
        geography === 'wards'
          ? wardSummaries2024ByCode[ward.wardCode]
          : districtSummaries2024ByName[ward.district];
      const val = summary ? getMetricValue(summary, metric) : 0;
      colors[ward.wardCode] = population2024Scale.getColor(val);
    }
    return colors;
  }, [
    activePopVintage,
    geography2025,
    wardSummaries2025ByCode,
    districtSummaries2025ByName,
    metric2025,
    population2025Scale,
    geography,
    wardSummaries2024ByCode,
    districtSummaries2024ByName,
    metric,
    population2024Scale,
  ]);

  // Deprivation (2025) polygon colours (fixed 10-step purple decile ramp)
  const deprivationWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const rec = DEPRIVATION_BY_CODE[ward.wardCode];
      const decile =
        deprivationMeasure === 'imd'
          ? (rec?.imd_england_ward_decile ?? 10)
          : (rec?.idaci_england_ward_decile ?? 10);
      colors[ward.wardCode] = getDeprivationDecileColor(decile);
    }
    return colors;
  }, [deprivationMeasure]);

  // --- Ethnicity (Census 2021 RM032) summaries & scale ---
  const ethnicityBoroughSummary = useMemo(
    () => getEthnicity2021BoroughSummary(ethnicityGroup, ethnicityAgeBand, ethnicitySex),
    [ethnicityGroup, ethnicityAgeBand, ethnicitySex]
  );

  const ethnicityWardSummariesByCode = useMemo(() => {
    const out: Record<string, EthnicityAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getEthnicity2021WardSummary(
        ward.wardCode,
        ethnicityGroup,
        ethnicityAgeBand,
        ethnicitySex
      );
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [ethnicityGroup, ethnicityAgeBand, ethnicitySex]);

  const ethnicityDistrictSummariesByName = useMemo(() => {
    const out: Record<string, EthnicityAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getEthnicity2021DistrictSummary(
        dist.district,
        ethnicityGroup,
        ethnicityAgeBand,
        ethnicitySex
      );
      if (s) out[dist.district] = s;
    }
    return out;
  }, [ethnicityGroup, ethnicityAgeBand, ethnicitySex]);

  const ethnicityScale: ChoroplethScale = useMemo(() => {
    const summaries =
      ethnicityGeography === 'wards'
        ? WARDS.map((w) => ethnicityWardSummariesByCode[w.wardCode]).filter(Boolean)
        : DISTRICTS.map((d) => ethnicityDistrictSummariesByName[d.district]).filter(Boolean);

    if (ethnicityView === 'diversity') {
      const values = summaries.map((s) => s.diversityIndexPct ?? 0);
      return buildEthnicityChoroplethScale(values, 'share', ETHNICITY_DIVERSITY_COLORS);
    }

    const values = summaries.map((s) => getEthnicityMetricValue(s, ethnicityMetric));
    return buildEthnicityChoroplethScale(
      values,
      ethnicityMetric,
      getEthnicityColorRamp(ethnicityGroup)
    );
  }, [
    ethnicityView,
    ethnicityGroup,
    ethnicityGeography,
    ethnicityWardSummariesByCode,
    ethnicityDistrictSummariesByName,
    ethnicityMetric,
  ]);

  const ethnicityWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const summary =
        ethnicityGeography === 'wards'
          ? ethnicityWardSummariesByCode[ward.wardCode]
          : ethnicityDistrictSummariesByName[ward.district];

      if (!summary) {
        colors[ward.wardCode] = '#f8fafc';
        continue;
      }

      if (ethnicityView === 'composition') {
        colors[ward.wardCode] = getCompositionBackdropColor(summary.diversityIndexPct);
      } else if (ethnicityView === 'diversity') {
        colors[ward.wardCode] = ethnicityScale.getColor(summary.diversityIndexPct ?? 0);
      } else {
        const val = getEthnicityMetricValue(summary, ethnicityMetric);
        colors[ward.wardCode] = ethnicityScale.getColor(val);
      }
    }
    return colors;
  }, [
    ethnicityView,
    ethnicityGeography,
    ethnicityWardSummariesByCode,
    ethnicityDistrictSummariesByName,
    ethnicityMetric,
    ethnicityScale,
  ]);

  // --- Children in low-income families (DWP FYE 2025, ages 0–15) summaries & scale ---
  const lowIncomeBoroughSummary = useMemo(
    () => getLowIncome2025BoroughSummary(lowIncomeMeasure),
    [lowIncomeMeasure]
  );

  const lowIncomeWardSummariesByCode = useMemo(() => {
    const out: Record<string, LowIncomeAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getLowIncome2025WardSummary(ward.wardCode, lowIncomeMeasure);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [lowIncomeMeasure]);

  const lowIncomeDistrictSummariesByName = useMemo(() => {
    const out: Record<string, LowIncomeAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getLowIncome2025DistrictSummary(dist.district, lowIncomeMeasure);
      if (s) out[dist.district] = s;
    }
    return out;
  }, [lowIncomeMeasure]);

  const lowIncomeScale: ChoroplethScale = useMemo(() => {
    const values =
      lowIncomeGeography === 'wards'
        ? WARDS.map((w) =>
            getLowIncomeMetricValue(lowIncomeWardSummariesByCode[w.wardCode], lowIncomeMetric)
          )
        : DISTRICTS.map((d) =>
            getLowIncomeMetricValue(lowIncomeDistrictSummariesByName[d.district], lowIncomeMetric)
          );
    return buildLowIncomeChoroplethScale(values, lowIncomeMetric);
  }, [
    lowIncomeGeography,
    lowIncomeWardSummariesByCode,
    lowIncomeDistrictSummariesByName,
    lowIncomeMetric,
  ]);

  const lowIncomeWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const summary =
        lowIncomeGeography === 'wards'
          ? lowIncomeWardSummariesByCode[ward.wardCode]
          : lowIncomeDistrictSummariesByName[ward.district];
      const val = summary ? getLowIncomeMetricValue(summary, lowIncomeMetric) : 0;
      colors[ward.wardCode] = lowIncomeScale.getColor(val);
    }
    return colors;
  }, [
    lowIncomeGeography,
    lowIncomeWardSummariesByCode,
    lowIncomeDistrictSummariesByName,
    lowIncomeMetric,
    lowIncomeScale,
  ]);

  // --- School attendance & Persistent absence summaries ---
  const schoolAttendanceSummaries = useMemo(
    () => buildAttendanceWardSummaries(schoolAttendancePeriod, schoolAttendancePhase),
    [schoolAttendancePeriod, schoolAttendancePhase]
  );

  const persistentAbsenceSummaries = useMemo(
    () => buildAttendanceWardSummaries(persistentAbsencePeriod, persistentAbsencePhase),
    [persistentAbsencePeriod, persistentAbsencePhase]
  );

  const schoolAttendanceRecords = useMemo(
    () => filterAttendanceRecords(schoolAttendancePeriod, schoolAttendancePhase),
    [schoolAttendancePeriod, schoolAttendancePhase]
  );

  const schoolAttendanceWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const summary =
        schoolAttendanceGeography === 'wards'
          ? schoolAttendanceSummaries.byWardCode[ward.wardCode]
          : schoolAttendanceSummaries.byDistrict[ward.district];
      colors[ward.wardCode] = getAttendanceBandColor(summary?.attendancePct).fill;
    }
    return colors;
  }, [schoolAttendanceGeography, schoolAttendanceSummaries]);

  // --- Ward attainment & youth unemployment (Oldham JSNA pp. 6–7) ---
  const wardAttainmentSummaries = useMemo(
    () => buildWardAttainmentSummaries(wardAttainmentMeasure),
    [wardAttainmentMeasure]
  );

  const wardAttainmentScale: ChoroplethScale = useMemo(() => {
    const values =
      wardAttainmentGeography === 'wards'
        ? WARDS.map((w) => wardAttainmentSummaries.byWardCode[w.wardCode]?.activeValue ?? 0)
        : DISTRICTS.map((d) => wardAttainmentSummaries.byDistrict[d.district]?.activeValue ?? 0);
    return buildWardAttainmentScale(values, wardAttainmentMeasure);
  }, [wardAttainmentGeography, wardAttainmentSummaries, wardAttainmentMeasure]);

  const wardAttainmentWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const summary =
        wardAttainmentGeography === 'wards'
          ? wardAttainmentSummaries.byWardCode[ward.wardCode]
          : wardAttainmentSummaries.byDistrict[ward.district];
      colors[ward.wardCode] = wardAttainmentScale.getColor(summary?.activeValue ?? 0);
    }
    return colors;
  }, [wardAttainmentGeography, wardAttainmentSummaries, wardAttainmentScale]);

  // --- Youth unemployment aged 18–24 (Nomis May 2026 via Oldham JSNA) ---
  const youthUnemploymentSummaries = useMemo(() => buildYouthUnemploymentSummaries(), []);

  const youthUnemploymentScale: ChoroplethScale = useMemo(() => {
    const values =
      youthUnemploymentGeography === 'wards'
        ? WARDS.map((w) => youthUnemploymentSummaries.byWardCode[w.wardCode]?.activeValue ?? 0)
        : DISTRICTS.map((d) => youthUnemploymentSummaries.byDistrict[d.district]?.activeValue ?? 0);
    return buildYouthUnemploymentScale(values);
  }, [youthUnemploymentGeography, youthUnemploymentSummaries]);

  const youthUnemploymentWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const summary =
        youthUnemploymentGeography === 'wards'
          ? youthUnemploymentSummaries.byWardCode[ward.wardCode]
          : youthUnemploymentSummaries.byDistrict[ward.district];
      colors[ward.wardCode] = youthUnemploymentScale.getColor(summary?.activeValue ?? 0);
    }
    return colors;
  }, [youthUnemploymentGeography, youthUnemploymentSummaries, youthUnemploymentScale]);

  const destinationMeasuresWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      colors[ward.wardCode] = FFP_NEET_DISTRICT_SHARES[ward.district].fillHex;
    }
    return colors;
  }, []);

  // --- Disability & SEND Prevalence summaries (ONS Census 2021 TS038/RM073 + DfE Jan 2026 SEND/EHCP) ---
  const disabilityBoroughSummary = useMemo(
    () => getDisabilityBoroughSummary(disabilitySendDisabilityMeasure),
    [disabilitySendDisabilityMeasure]
  );

  const disabilityWardSummariesByCode = useMemo(() => {
    const out: Record<string, DisabilityAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getDisabilityWardSummary(ward.wardCode, disabilitySendDisabilityMeasure);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [disabilitySendDisabilityMeasure]);

  const disabilityDistrictSummariesByName = useMemo(() => {
    const out: Record<string, DisabilityAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getDisabilityDistrictSummary(dist.district, disabilitySendDisabilityMeasure);
      if (s) out[dist.district] = s;
    }
    return out;
  }, [disabilitySendDisabilityMeasure]);

  const sendBoroughSummary = useMemo(
    () => getSchoolSendBoroughSummary(disabilitySendSendMeasure),
    [disabilitySendSendMeasure]
  );

  const sendWardSummariesByCode = useMemo(() => {
    const out: Record<string, SchoolSendAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getSchoolSendWardSummary(ward.wardCode, disabilitySendSendMeasure);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [disabilitySendSendMeasure]);

  const sendDistrictSummariesByName = useMemo(() => {
    const out: Record<string, SchoolSendAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getSchoolSendDistrictSummary(dist.district, disabilitySendSendMeasure);
      if (s) out[dist.district] = s;
    }
    return out;
  }, [disabilitySendSendMeasure]);

  const disabilitySendScale: ChoroplethScale = useMemo(() => {
    const getVal = (s: { ratePct: number; count: number } | undefined) =>
      !s ? 0 : disabilitySendMetric === 'share' ? s.ratePct : s.count;

    const values =
      disabilitySendDomain === 'disability'
        ? disabilitySendGeography === 'wards'
          ? WARDS.map((w) => getVal(disabilityWardSummariesByCode[w.wardCode]))
          : DISTRICTS.map((d) => getVal(disabilityDistrictSummariesByName[d.district]))
        : disabilitySendGeography === 'wards'
          ? WARDS.map((w) => getVal(sendWardSummariesByCode[w.wardCode]))
          : DISTRICTS.map((d) => getVal(sendDistrictSummariesByName[d.district]));

    return buildDisabilitySendChoroplethScale(values, disabilitySendMetric);
  }, [
    disabilitySendDomain,
    disabilitySendGeography,
    disabilitySendMetric,
    disabilityWardSummariesByCode,
    disabilityDistrictSummariesByName,
    sendWardSummariesByCode,
    sendDistrictSummariesByName,
  ]);

  const disabilitySendWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const s =
        disabilitySendDomain === 'disability'
          ? disabilitySendGeography === 'wards'
            ? disabilityWardSummariesByCode[ward.wardCode]
            : disabilityDistrictSummariesByName[ward.district]
          : disabilitySendGeography === 'wards'
            ? sendWardSummariesByCode[ward.wardCode]
            : sendDistrictSummariesByName[ward.district];
      const val = !s ? 0 : disabilitySendMetric === 'share' ? s.ratePct : s.count;
      colors[ward.wardCode] = disabilitySendScale.getColor(val);
    }
    return colors;
  }, [
    disabilitySendDomain,
    disabilitySendGeography,
    disabilitySendMetric,
    disabilityWardSummariesByCode,
    disabilityDistrictSummariesByName,
    sendWardSummariesByCode,
    sendDistrictSummariesByName,
    disabilitySendScale,
  ]);

  // --- Gender Profile (ONS Mid-2024 MYE) ---
  const genderBoroughSummary = useMemo(
    () => getGenderBoroughSummary(genderProfileAgeBand, genderProfileMeasure),
    [genderProfileAgeBand, genderProfileMeasure]
  );

  const genderWardSummariesByCode = useMemo(() => {
    const out: Record<string, GenderAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getGenderWardSummary(ward.wardCode, genderProfileAgeBand, genderProfileMeasure);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [genderProfileAgeBand, genderProfileMeasure]);

  const genderDistrictSummariesByName = useMemo(() => {
    const out: Record<string, GenderAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getGenderDistrictSummary(dist.district, genderProfileAgeBand, genderProfileMeasure);
      if (s) out[dist.district] = s;
    }
    return out;
  }, [genderProfileAgeBand, genderProfileMeasure]);

  const genderScale = useMemo(() => {
    const values =
      genderProfileGeography === 'wards'
        ? WARDS.map((w) => genderWardSummariesByCode[w.wardCode]?.value ?? 0)
        : DISTRICTS.map((d) => genderDistrictSummariesByName[d.district]?.value ?? 0);
    return buildGenderChoroplethScale(values, genderProfileMeasure);
  }, [
    genderProfileGeography,
    genderWardSummariesByCode,
    genderDistrictSummariesByName,
    genderProfileMeasure,
  ]);

  const genderWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const s =
        genderProfileGeography === 'wards'
          ? genderWardSummariesByCode[ward.wardCode]
          : genderDistrictSummariesByName[ward.district];
      colors[ward.wardCode] = genderScale.getColor(s?.value ?? 0);
    }
    return colors;
  }, [
    genderProfileGeography,
    genderWardSummariesByCode,
    genderDistrictSummariesByName,
    genderScale,
  ]);

  // --- LGBTQ+ Estimates (ONS Census 2021 TS077 Sexual Orientation & TS078 Gender Identity) ---
  const lgbtqBoroughSummary = useMemo(
    () => getLgbtqBoroughSummary(lgbtqDomain),
    [lgbtqDomain]
  );

  const lgbtqWardSummariesByCode = useMemo(() => {
    const out: Record<string, LgbtqAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getLgbtqWardSummary(ward.wardCode, lgbtqDomain);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [lgbtqDomain]);

  const lgbtqDistrictSummariesByName = useMemo(() => {
    const out: Record<string, LgbtqAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getLgbtqDistrictSummary(dist.district, lgbtqDomain);
      if (s) out[dist.district] = s;
    }
    return out;
  }, [lgbtqDomain]);

  const lgbtqScale = useMemo(() => {
    const values =
      lgbtqGeography === 'wards'
        ? WARDS.map((w) => {
            const s = lgbtqWardSummariesByCode[w.wardCode];
            return !s ? 0 : lgbtqMetric === 'share' ? s.ratePct : s.count;
          })
        : DISTRICTS.map((d) => {
            const s = lgbtqDistrictSummariesByName[d.district];
            return !s ? 0 : lgbtqMetric === 'share' ? s.ratePct : s.count;
          });
    return buildLgbtqChoroplethScale(values, lgbtqMetric);
  }, [lgbtqGeography, lgbtqWardSummariesByCode, lgbtqDistrictSummariesByName, lgbtqMetric]);

  const lgbtqWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const s =
        lgbtqGeography === 'wards'
          ? lgbtqWardSummariesByCode[ward.wardCode]
          : lgbtqDistrictSummariesByName[ward.district];
      const val = !s ? 0 : lgbtqMetric === 'share' ? s.ratePct : s.count;
      colors[ward.wardCode] = lgbtqScale.getColor(val);
    }
    return colors;
  }, [lgbtqGeography, lgbtqMetric, lgbtqWardSummariesByCode, lgbtqDistrictSummariesByName, lgbtqScale]);

  // --- Free School Meals (DfE Jan 2026 School Census · SPC 2025/26) ---
  const fsmBoroughSummary = useMemo(() => getFsmBoroughSummary(fsmPhase), [fsmPhase]);

  const fsmWardSummariesByCode = useMemo(() => {
    const out: Record<string, FsmAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getFsmWardSummary(ward.wardCode, fsmPhase);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [fsmPhase]);

  const fsmDistrictSummariesByName = useMemo(() => {
    const out: Record<string, FsmAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getFsmDistrictSummary(dist.district, fsmPhase);
      if (s) out[dist.district] = s;
    }
    return out;
  }, [fsmPhase]);

  const fsmScale = useMemo(() => {
    const values =
      fsmGeography === 'wards'
        ? WARDS.map((w) => {
            const s = fsmWardSummariesByCode[w.wardCode];
            return !s || s.pupils <= 0 ? 0 : fsmMetric === 'share' ? s.fsmRatePct : s.fsmCount;
          })
        : DISTRICTS.map((d) => {
            const s = fsmDistrictSummariesByName[d.district];
            return !s || s.pupils <= 0 ? 0 : fsmMetric === 'share' ? s.fsmRatePct : s.fsmCount;
          });
    return buildFsmChoroplethScale(values, fsmMetric);
  }, [fsmGeography, fsmWardSummariesByCode, fsmDistrictSummariesByName, fsmMetric]);

  const fsmWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const s =
        fsmGeography === 'wards'
          ? fsmWardSummariesByCode[ward.wardCode]
          : fsmDistrictSummariesByName[ward.district];
      const val = !s || s.pupils <= 0 ? 0 : fsmMetric === 'share' ? s.fsmRatePct : s.fsmCount;
      colors[ward.wardCode] = fsmScale.getColor(val);
    }
    return colors;
  }, [fsmGeography, fsmMetric, fsmWardSummariesByCode, fsmDistrictSummariesByName, fsmScale]);

  // --- Population Projections (ONS 2022-based SNPP · NM_2006_1 · 2024–2040) ---
  const popProjBoroughSummary = useMemo(
    () => getPopProjBoroughSummary(popProjTargetYear, popProjAgeBand),
    [popProjTargetYear, popProjAgeBand]
  );

  const popProjWardSummariesByCode = useMemo(() => {
    const out: Record<string, PopProjAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getPopProjWardSummary(ward.wardCode, popProjTargetYear, popProjAgeBand, popProjView);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [popProjTargetYear, popProjAgeBand, popProjView]);

  const popProjDistrictSummariesByName = useMemo(() => {
    const out: Record<string, PopProjAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getPopProjDistrictSummary(dist.district, popProjTargetYear, popProjAgeBand);
      if (s) out[dist.district] = s;
    }
    return out;
  }, [popProjTargetYear, popProjAgeBand]);

  const popProjScale = useMemo(() => {
    const values =
      popProjGeography === 'wards'
        ? WARDS.map((w) => {
            const s = popProjWardSummariesByCode[w.wardCode];
            return !s ? 0 : popProjView === 'change_pct' ? s.changePct : s.projectedCount;
          })
        : DISTRICTS.map((d) => {
            const s = popProjDistrictSummariesByName[d.district];
            return !s ? 0 : popProjView === 'change_pct' ? s.changePct : s.projectedCount;
          });
    return buildPopProjChoroplethScale(values, popProjView);
  }, [popProjGeography, popProjWardSummariesByCode, popProjDistrictSummariesByName, popProjView]);

  const popProjWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const s =
        popProjGeography === 'wards'
          ? popProjWardSummariesByCode[ward.wardCode]
          : popProjDistrictSummariesByName[ward.district];
      const val = !s ? 0 : popProjView === 'change_pct' ? s.changePct : s.projectedCount;
      colors[ward.wardCode] = popProjScale.getColor(val);
    }
    return colors;
  }, [
    popProjGeography,
    popProjView,
    popProjWardSummariesByCode,
    popProjDistrictSummariesByName,
    popProjScale,
  ]);

  // --- Young Carers (ONS Census 2021 RM113 · 142 LSOAs + DfE Jan 2026 SPC) ---
  const youngCarersBoroughSummary = useMemo(
    () => getYoungCarersBoroughSummary(youngCarersAgeGroup, youngCarersIntensity),
    [youngCarersAgeGroup, youngCarersIntensity]
  );

  const youngCarersWardSummariesByCode = useMemo(() => {
    const out: Record<string, YoungCarersAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getYoungCarersWardSummary(ward.wardCode, youngCarersAgeGroup, youngCarersIntensity);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [youngCarersAgeGroup, youngCarersIntensity]);

  const youngCarersDistrictSummariesByName = useMemo(() => {
    const out: Record<string, YoungCarersAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getYoungCarersDistrictSummary(
        dist.district,
        youngCarersAgeGroup,
        youngCarersIntensity
      );
      if (s) out[dist.district] = s;
    }
    return out;
  }, [youngCarersAgeGroup, youngCarersIntensity]);

  const youngCarersScale = useMemo(() => {
    const values =
      youngCarersGeography === 'wards'
        ? WARDS.map((w) => {
            const s = youngCarersWardSummariesByCode[w.wardCode];
            return !s ? 0 : youngCarersMetric === 'share' ? s.ratePct : s.count;
          })
        : DISTRICTS.map((d) => {
            const s = youngCarersDistrictSummariesByName[d.district];
            return !s ? 0 : youngCarersMetric === 'share' ? s.ratePct : s.count;
          });
    return buildYoungCarersChoroplethScale(values, youngCarersMetric);
  }, [
    youngCarersGeography,
    youngCarersWardSummariesByCode,
    youngCarersDistrictSummariesByName,
    youngCarersMetric,
  ]);

  const youngCarersWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const s =
        youngCarersGeography === 'wards'
          ? youngCarersWardSummariesByCode[ward.wardCode]
          : youngCarersDistrictSummariesByName[ward.district];
      const val = !s ? 0 : youngCarersMetric === 'share' ? s.ratePct : s.count;
      colors[ward.wardCode] = youngCarersScale.getColor(val);
    }
    return colors;
  }, [
    youngCarersGeography,
    youngCarersMetric,
    youngCarersWardSummariesByCode,
    youngCarersDistrictSummariesByName,
    youngCarersScale,
  ]);

  // --- Parks & Open Spaces (Oldham Council Open Space Study 2022 + Green Infrastructure) ---
  const parksBoroughSummary = useMemo(
    () => getParksBoroughSummary(parksTypology),
    [parksTypology]
  );

  const parksWardSummariesByCode = useMemo(() => {
    const out: Record<string, ParksOpenSpaceAreaSummary> = {};
    for (const ward of WARDS) {
      const s = getParksWardSummary(ward.wardCode, parksTypology, parksMetric);
      if (s) out[ward.wardCode] = s;
    }
    return out;
  }, [parksTypology, parksMetric]);

  const parksDistrictSummariesByName = useMemo(() => {
    const out: Record<string, ParksOpenSpaceAreaSummary> = {};
    for (const dist of DISTRICTS) {
      const s = getParksDistrictSummary(dist.district, parksTypology);
      if (s) out[dist.district] = s;
    }
    return out;
  }, [parksTypology]);

  const parksScale = useMemo(() => {
    const values =
      parksGeography === 'wards'
        ? WARDS.map((w) => {
            const s = parksWardSummariesByCode[w.wardCode];
            return s ? getParksMetricNumeric(s.activeRecord, parksMetric) : 0;
          })
        : DISTRICTS.map((d) => {
            const s = parksDistrictSummariesByName[d.district];
            return s ? getParksMetricNumeric(s.activeRecord, parksMetric) : 0;
          });
    return buildParksChoroplethScale(values, parksMetric, parksTypology);
  }, [
    parksGeography,
    parksWardSummariesByCode,
    parksDistrictSummariesByName,
    parksTypology,
    parksMetric,
  ]);

  const parksWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      const s =
        parksGeography === 'wards'
          ? parksWardSummariesByCode[ward.wardCode]
          : parksDistrictSummariesByName[ward.district];
      const val = s ? getParksMetricNumeric(s.activeRecord, parksMetric) : 0;
      colors[ward.wardCode] = parksScale.getColor(val);
    }
    return colors;
  }, [
    parksGeography,
    parksMetric,
    parksWardSummariesByCode,
    parksDistrictSummariesByName,
    parksScale,
  ]);

  const filteredParkSites = useMemo(
    () => filterOldhamParkSites(parksPinFilter),
    [parksPinFilter]
  );

  const filteredLibraries = useMemo(
    () => filterOldhamLibraries(librariesFilter),
    [librariesFilter]
  );

  const districtsWardColorsByCode = useMemo(() => {
    const colors: Record<string, string> = {};
    for (const ward of WARDS) {
      colors[ward.wardCode] = DISTRICT_SHADE_COLORS[ward.district].fill;
    }
    return colors;
  }, []);

  const activePolygonColorsByCode =
    polygonShadingMode === 'districts'
      ? districtsWardColorsByCode
      : polygonShadingMode === 'deprivation'
        ? deprivationWardColorsByCode
        : polygonShadingMode === 'ethnicity'
          ? ethnicityWardColorsByCode
          : polygonShadingMode === 'disabilitySend'
            ? disabilitySendWardColorsByCode
            : polygonShadingMode === 'genderProfile'
              ? genderWardColorsByCode
              : polygonShadingMode === 'lgbtq'
                ? lgbtqWardColorsByCode
                : polygonShadingMode === 'fsm'
                  ? fsmWardColorsByCode
                  : polygonShadingMode === 'popProjections'
                    ? popProjWardColorsByCode
                    : polygonShadingMode === 'youngCarers'
                      ? youngCarersWardColorsByCode
                      : polygonShadingMode === 'parksOpenSpace'
                        ? parksWardColorsByCode
                        : polygonShadingMode === 'lowIncome'
                          ? lowIncomeWardColorsByCode
                          : polygonShadingMode === 'schoolAttendance'
                            ? schoolAttendanceWardColorsByCode
                            : polygonShadingMode === 'wardAttainment'
                              ? wardAttainmentWardColorsByCode
                              : polygonShadingMode === 'youthUnemployment'
                                ? youthUnemploymentWardColorsByCode
                                : polygonShadingMode === 'destinationMeasures'
                                  ? destinationMeasuresWardColorsByCode
                                  : populationWardColorsByCode;

  const activePolygonSelectedKey = isDistrictOnlyMode ? selectedDistrict : selectedWardCode;

  // Dual-overlay proportional teal circles data (rendered when Population + another shaded polygon layer are visible)
  const populationCircles = useMemo(() => {
    if (!showPopulationCircles) return [];

    if (activePopVintage === '2025') {
      if (geography2025 === 'wards') {
        return WARDS.map((ward) => {
          const summary = wardSummaries2025ByCode[ward.wardCode];
          const value = summary ? getModel2025MetricValue(summary, metric2025) : 0;
          const diameter = computeCircleDiameterPx(
            value,
            population2025Scale.min,
            population2025Scale.max,
            'wards'
          );
          return {
            id: ward.wardCode,
            wardCode: ward.wardCode,
            district: ward.district,
            name: ward.wardName,
            position: ward.center,
            value,
            count: summary?.count ?? 0,
            sharePct: summary?.cohortSharePct ?? 0,
            diameter,
            isDistrictCircle: false,
          };
        });
      }

      return DISTRICTS.map((dist) => {
        const summary = districtSummaries2025ByName[dist.district];
        const value = summary ? getModel2025MetricValue(summary, metric2025) : 0;
        const diameter = computeCircleDiameterPx(
          value,
          population2025Scale.min,
          population2025Scale.max,
          'districts'
        );
        return {
          id: dist.district,
          wardCode: '',
          district: dist.district,
          name: `${dist.district} District`,
          position: dist.center,
          value,
          count: summary?.count ?? 0,
          sharePct: summary?.cohortSharePct ?? 0,
          diameter,
          isDistrictCircle: true,
        };
      });
    }

    if (geography === 'wards') {
      return WARDS.map((ward) => {
        const summary = wardSummaries2024ByCode[ward.wardCode];
        const value = summary ? getMetricValue(summary, metric) : 0;
        const diameter = computeCircleDiameterPx(
          value,
          population2024Scale.min,
          population2024Scale.max,
          'wards'
        );
        return {
          id: ward.wardCode,
          wardCode: ward.wardCode,
          district: ward.district,
          name: ward.wardName,
          position: ward.center,
          value,
          count: summary?.count ?? 0,
          sharePct: summary?.sharePct ?? 0,
          diameter,
          isDistrictCircle: false,
        };
      });
    }

    return DISTRICTS.map((dist) => {
      const summary = districtSummaries2024ByName[dist.district];
      const value = summary ? getMetricValue(summary, metric) : 0;
      const diameter = computeCircleDiameterPx(
        value,
        population2024Scale.min,
        population2024Scale.max,
        'districts'
      );
      return {
        id: dist.district,
        wardCode: '',
        district: dist.district,
        name: `${dist.district} District`,
        position: dist.center,
        value,
        count: summary?.count ?? 0,
        sharePct: summary?.sharePct ?? 0,
        diameter,
        isDistrictCircle: true,
      };
    });
  }, [
    showPopulationCircles,
    activePopVintage,
    geography2025,
    wardSummaries2025ByCode,
    districtSummaries2025ByName,
    metric2025,
    population2025Scale,
    geography,
    wardSummaries2024ByCode,
    districtSummaries2024ByName,
    metric,
    population2024Scale,
  ]);

  // Unified selected summaries (2024 ONS & 2025 model)
  const selectedWardPop2024Summary = useMemo(
    () => (selectedWardCode ? (wardSummaries2024ByCode[selectedWardCode] ?? null) : null),
    [selectedWardCode, wardSummaries2024ByCode]
  );

  const selectedDistrictPop2024Summary = useMemo(
    () => (selectedDistrict ? (districtSummaries2024ByName[selectedDistrict] ?? null) : null),
    [selectedDistrict, districtSummaries2024ByName]
  );

  const selectedWardParentDistrict2024Summary = useMemo(() => {
    if (!selectedWardCode) return null;
    const ward = WARDS_BY_CODE[selectedWardCode];
    if (!ward) return null;
    return districtSummaries2024ByName[ward.district] ?? null;
  }, [selectedWardCode, districtSummaries2024ByName]);

  const selectedWardPop2025Summary = useMemo(
    () => (selectedWardCode ? (wardSummaries2025ByCode[selectedWardCode] ?? null) : null),
    [selectedWardCode, wardSummaries2025ByCode]
  );

  const selectedDistrictPop2025Summary = useMemo(
    () => (selectedDistrict ? (districtSummaries2025ByName[selectedDistrict] ?? null) : null),
    [selectedDistrict, districtSummaries2025ByName]
  );

  const selectedWardParentDistrict2025Summary = useMemo(() => {
    if (!selectedWardCode) return null;
    const ward = WARDS_BY_CODE[selectedWardCode];
    if (!ward) return null;
    return districtSummaries2025ByName[ward.district] ?? null;
  }, [selectedWardCode, districtSummaries2025ByName]);

  const deprivationOverview = useMemo(
    () => getDeprivationBoroughOverview(deprivationMeasure),
    [deprivationMeasure]
  );

  const selectedWardDeprivation: WardDeprivationView | null = useMemo(
    () =>
      selectedWardCode
        ? getWardDeprivationView(selectedWardCode, deprivationMeasure)
        : null,
    [selectedWardCode, deprivationMeasure]
  );

  const selectedWardEthnicitySummary = useMemo(
    () => (selectedWardCode ? (ethnicityWardSummariesByCode[selectedWardCode] ?? null) : null),
    [selectedWardCode, ethnicityWardSummariesByCode]
  );

  const selectedDistrictEthnicitySummary = useMemo(
    () =>
      selectedDistrict ? (ethnicityDistrictSummariesByName[selectedDistrict] ?? null) : null,
    [selectedDistrict, ethnicityDistrictSummariesByName]
  );

  const selectedWardLowIncomeSummary = useMemo(
    () => (selectedWardCode ? (lowIncomeWardSummariesByCode[selectedWardCode] ?? null) : null),
    [selectedWardCode, lowIncomeWardSummariesByCode]
  );

  const selectedDistrictLowIncomeSummary = useMemo(
    () =>
      selectedDistrict ? (lowIncomeDistrictSummariesByName[selectedDistrict] ?? null) : null,
    [selectedDistrict, lowIncomeDistrictSummariesByName]
  );

  const selectedWardSchoolAttendanceSummary = useMemo(
    () =>
      selectedWardCode
        ? (schoolAttendanceSummaries.byWardCode[selectedWardCode] ?? null)
        : null,
    [selectedWardCode, schoolAttendanceSummaries]
  );

  const selectedDistrictSchoolAttendanceSummary = useMemo(
    () =>
      selectedDistrict
        ? (schoolAttendanceSummaries.byDistrict[selectedDistrict] ?? null)
        : null,
    [selectedDistrict, schoolAttendanceSummaries]
  );

  const selectedWardPersistentAbsenceSummary = useMemo(
    () =>
      selectedWardCode
        ? (persistentAbsenceSummaries.byWardCode[selectedWardCode] ?? null)
        : null,
    [selectedWardCode, persistentAbsenceSummaries]
  );

  const selectedDistrictPersistentAbsenceSummary = useMemo(
    () =>
      selectedDistrict
        ? (persistentAbsenceSummaries.byDistrict[selectedDistrict] ?? null)
        : null,
    [selectedDistrict, persistentAbsenceSummaries]
  );

  const selectedWardAttainmentSummary = useMemo(
    () => (selectedWardCode ? (wardAttainmentSummaries.byWardCode[selectedWardCode] ?? null) : null),
    [selectedWardCode, wardAttainmentSummaries]
  );

  const selectedDistrictAttainmentSummary = useMemo(
    () => (selectedDistrict ? (wardAttainmentSummaries.byDistrict[selectedDistrict] ?? null) : null),
    [selectedDistrict, wardAttainmentSummaries]
  );

  const selectedWardYouthUnemploymentSummary = useMemo(
    () =>
      selectedWardCode ? (youthUnemploymentSummaries.byWardCode[selectedWardCode] ?? null) : null,
    [selectedWardCode, youthUnemploymentSummaries]
  );

  const selectedDistrictYouthUnemploymentSummary = useMemo(
    () =>
      selectedDistrict ? (youthUnemploymentSummaries.byDistrict[selectedDistrict] ?? null) : null,
    [selectedDistrict, youthUnemploymentSummaries]
  );

  // Live ward-code cross-tabulation using whichever population vintage is selected
  const populationByDeprivation = useMemo(() => {
    if (activePopVintage === '2025') {
      return computeModel2025PopulationByDeprivation(
        ageBand2025,
        deprivationMeasure,
        deprivationThreshold
      );
    }
    return computePopulationByDeprivation(
      ageBand,
      sex,
      deprivationMeasure,
      deprivationThreshold
    );
  }, [
    activePopVintage,
    ageBand2025,
    ageBand,
    sex,
    deprivationMeasure,
    deprivationThreshold,
  ]);

  // Hover readout summaries (supports both 2025 model & 2024 ONS across wards & district circles)
  const hoveredPopReadout: {
    name: string;
    count: number;
    sharePct: number;
    vintageLabel: string;
  } | null = useMemo(() => {
    if (!anyPopulationVisible || !hoveredKey) return null;

    if (activePopVintage === '2025') {
      const distMatch = districtSummaries2025ByName[hoveredKey];
      if (distMatch) {
        return {
          name: distMatch.name,
          count: distMatch.count,
          sharePct: distMatch.cohortSharePct,
          vintageLabel: '2025 model',
        };
      }
      const wardMatch = wardSummaries2025ByCode[hoveredKey];
      if (wardMatch) {
        return {
          name: wardMatch.name,
          count: wardMatch.count,
          sharePct: wardMatch.cohortSharePct,
          vintageLabel: '2025 model',
        };
      }
      return null;
    }

    const distMatch = districtSummaries2024ByName[hoveredKey];
    if (distMatch) {
      return {
        name: distMatch.name,
        count: distMatch.count,
        sharePct: distMatch.sharePct,
        vintageLabel: '2024 ONS',
      };
    }
    const wardMatch = wardSummaries2024ByCode[hoveredKey];
    if (wardMatch) {
      return {
        name: wardMatch.name,
        count: wardMatch.count,
        sharePct: wardMatch.sharePct,
        vintageLabel: '2024 ONS',
      };
    }
    return null;
  }, [
    anyPopulationVisible,
    activePopVintage,
    hoveredKey,
    districtSummaries2025ByName,
    wardSummaries2025ByCode,
    districtSummaries2024ByName,
    wardSummaries2024ByCode,
  ]);

  const hoveredDepWard: WardDeprivationView | null = useMemo(() => {
    if (!deprivationVisible || !hoveredKey) return null;
    return getWardDeprivationView(hoveredKey, deprivationMeasure);
  }, [deprivationVisible, hoveredKey, deprivationMeasure]);

  const hoveredEthnicitySummary: EthnicityAreaSummary | null = useMemo(() => {
    if (!ethnicityVisible || !hoveredKey) return null;
    return (
      ethnicityDistrictSummariesByName[hoveredKey] ??
      ethnicityWardSummariesByCode[hoveredKey] ??
      null
    );
  }, [ethnicityVisible, hoveredKey, ethnicityDistrictSummariesByName, ethnicityWardSummariesByCode]);

  const hoveredLowIncomeSummary: LowIncomeAreaSummary | null = useMemo(() => {
    if (!lowIncomeVisible || !hoveredKey) return null;
    return (
      lowIncomeDistrictSummariesByName[hoveredKey] ??
      lowIncomeWardSummariesByCode[hoveredKey] ??
      null
    );
  }, [lowIncomeVisible, hoveredKey, lowIncomeDistrictSummariesByName, lowIncomeWardSummariesByCode]);

  const hoveredNeetWard = useMemo(() => {
    if (!neetVisible || !hoveredKey || !educationPack) return null;
    const rec = educationPack.neet.byWardCode[hoveredKey];
    if (!rec) return null;
    const entry = getNeetPeriodEntry(rec, neetPeriod);
    return {
      wardCode: rec.wardCode,
      wardName: rec.wardName,
      ratePct: entry?.ratePct ?? null,
      periodLabel: neetPeriod === 'june_2026' ? 'June 2026' : 'June 2024',
    };
  }, [neetVisible, hoveredKey, educationPack, neetPeriod]);

  const hoveredWardOnly = useMemo(() => {
    if (!wardsVisible || !hoveredKey) return null;
    return WARDS_BY_CODE[hoveredKey] ?? null;
  }, [wardsVisible, hoveredKey]);

  const hoveredDistrictOnly = useMemo(() => {
    if (!districtsVisible || !hoveredKey) return null;
    return DISTRICTS.find((d) => d.district === hoveredKey) ?? null;
  }, [districtsVisible, hoveredKey]);

  // Layer preference updaters (Wards, Districts, Deprivation, Ethnicity, Low-Income, Asylum, Existing offer stay independent; 2025 & 2024 population are mutually exclusive)
  const handleToggleWardsVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, wardsVisible: next }));
  }, []);

  const handleToggleDistrictsVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('districts');
    setPrefs((prev) => ({ ...prev, districtsVisible: next }));
  }, []);

  const handleTogglePopulation2025Visible = useCallback((next: boolean) => {
    setHoveredKey(null);
    setPrefs((prev) => ({
      ...prev,
      population2025Visible: next,
      population2024Visible: next ? false : prev.population2024Visible,
    }));
  }, []);

  const handleTogglePopulation2024Visible = useCallback((next: boolean) => {
    setHoveredKey(null);
    setPrefs((prev) => ({
      ...prev,
      population2024Visible: next,
      population2025Visible: next ? false : prev.population2025Visible,
    }));
  }, []);

  const handleToggleDeprivationVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('deprivation');
    setPrefs((prev) => ({ ...prev, deprivationVisible: next }));
  }, []);

  const handleToggleEthnicityVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('ethnicity');
    setPrefs((prev) => ({ ...prev, ethnicityVisible: next }));
  }, []);

  const handleToggleDisabilitySendVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('disabilitySend');
    setPrefs((prev) => ({ ...prev, disabilitySendVisible: next }));
  }, []);

  const handleChangeDisabilitySendDomain = useCallback((next: DisabilitySendDomain) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, disabilitySendDomain: next }));
  }, []);

  const handleChangeDisabilitySendDisabilityMeasure = useCallback((next: DisabilityMeasureId) => {
    setPrefs((prev) => ({ ...prev, disabilitySendDisabilityMeasure: next }));
  }, []);

  const handleChangeDisabilitySendSendMeasure = useCallback((next: SendMeasureId) => {
    setPrefs((prev) => ({ ...prev, disabilitySendSendMeasure: next }));
  }, []);

  const handleChangeDisabilitySendGeography = useCallback((next: GeographyMode) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, disabilitySendGeography: next }));
  }, []);

  const handleChangeDisabilitySendMetric = useCallback((next: MetricMode) => {
    setPrefs((prev) => ({ ...prev, disabilitySendMetric: next }));
  }, []);

  const handleToggleGenderProfileVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('genderProfile');
    setPrefs((prev) => ({ ...prev, genderProfileVisible: next }));
  }, []);

  const handleChangeGenderProfileMeasure = useCallback((next: GenderMeasureId) => {
    setPrefs((prev) => ({ ...prev, genderProfileMeasure: next }));
  }, []);

  const handleChangeGenderProfileAgeBand = useCallback((next: GenderAgeBandId) => {
    setPrefs((prev) => ({ ...prev, genderProfileAgeBand: next }));
  }, []);

  const handleChangeGenderProfileGeography = useCallback((next: GeographyMode) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, genderProfileGeography: next }));
  }, []);

  const handleToggleLgbtqVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('lgbtq');
    setPrefs((prev) => ({ ...prev, lgbtqVisible: next }));
  }, []);

  const handleChangeLgbtqDomain = useCallback((next: LgbtqDomain) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, lgbtqDomain: next }));
  }, []);

  const handleChangeLgbtqGeography = useCallback((next: GeographyMode) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, lgbtqGeography: next }));
  }, []);

  const handleChangeLgbtqMetric = useCallback((next: MetricMode) => {
    setPrefs((prev) => ({ ...prev, lgbtqMetric: next }));
  }, []);

  const handleToggleFsmVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('fsm');
    setPrefs((prev) => ({ ...prev, fsmVisible: next }));
  }, []);

  const handleChangeFsmPhase = useCallback((next: FsmPhaseFilter) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, fsmPhase: next }));
  }, []);

  const handleChangeFsmGeography = useCallback((next: GeographyMode) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, fsmGeography: next }));
  }, []);

  const handleChangeFsmMetric = useCallback((next: MetricMode) => {
    setPrefs((prev) => ({ ...prev, fsmMetric: next }));
  }, []);

  const handleToggleEarlyHelpCscVisible = useCallback((next: boolean) => {
    setPrefs((prev) => ({ ...prev, earlyHelpCscVisible: next }));
  }, []);

  const handleFocusEarlyHelpHub = useCallback((hub: EarlyHelpHubSite) => {
    mapCameraRef.current?.focusPosition({ lat: hub.lat, lng: hub.lng }, 15);
  }, []);

  const handleTogglePopProjectionsVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('popProjections');
    setPrefs((prev) => ({ ...prev, popProjectionsVisible: next }));
  }, []);

  const handleChangePopProjTargetYear = useCallback((next: PopProjTargetYear) => {
    setPrefs((prev) => ({ ...prev, popProjTargetYear: next }));
  }, []);

  const handleChangePopProjAgeBand = useCallback((next: PopProjAgeBandId) => {
    setPrefs((prev) => ({ ...prev, popProjAgeBand: next }));
  }, []);

  const handleChangePopProjView = useCallback((next: PopProjViewMode) => {
    setPrefs((prev) => ({ ...prev, popProjView: next }));
  }, []);

  const handleChangePopProjGeography = useCallback((next: GeographyMode) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, popProjGeography: next }));
  }, []);

  const handleToggleYoungCarersVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('youngCarers');
    setPrefs((prev) => ({ ...prev, youngCarersVisible: next }));
  }, []);

  const handleChangeYoungCarersAgeGroup = useCallback((next: YoungCarersAgeGroup) => {
    setPrefs((prev) => ({ ...prev, youngCarersAgeGroup: next }));
  }, []);

  const handleChangeYoungCarersIntensity = useCallback((next: YoungCarersIntensity) => {
    setPrefs((prev) => ({ ...prev, youngCarersIntensity: next }));
  }, []);

  const handleChangeYoungCarersGeography = useCallback((next: GeographyMode) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, youngCarersGeography: next }));
  }, []);

  const handleChangeYoungCarersMetric = useCallback((next: MetricMode) => {
    setPrefs((prev) => ({ ...prev, youngCarersMetric: next }));
  }, []);

  const handleToggleParksOpenSpaceVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    setHoveredParkSite(null);
    if (!next) {
      setSelectedParkSiteId('');
    } else {
      setLastActivatedFillLayer('parksOpenSpace');
    }
    setPrefs((prev) => ({ ...prev, parksOpenSpaceVisible: next }));
  }, []);

  const handleChangeParksTypology = useCallback((next: OpenSpaceTypologyId) => {
    setPrefs((prev) => ({ ...prev, parksTypology: next }));
  }, []);

  const handleChangeParksMetric = useCallback((next: OpenSpaceMetricMode) => {
    setPrefs((prev) => ({ ...prev, parksMetric: next }));
  }, []);

  const handleChangeParksGeography = useCallback((next: GeographyMode) => {
    setHoveredKey(null);
    setPrefs((prev) => ({ ...prev, parksGeography: next }));
  }, []);

  const handleChangeParksPinFilter = useCallback((next: ParkPinFilter) => {
    setHoveredParkSite(null);
    setPrefs((prev) => ({ ...prev, parksPinFilter: next }));
  }, []);

  const handleToggleParksShowPins = useCallback((next: boolean) => {
    setHoveredParkSite(null);
    if (!next) setSelectedParkSiteId('');
    setPrefs((prev) => ({ ...prev, parksShowPins: next }));
  }, []);

  const handleToggleParksShowPlaygrounds = useCallback((next: boolean) => {
    setPrefs((prev) => ({ ...prev, parksShowPlaygrounds: next }));
  }, []);

  const handleFocusParkSite = useCallback(
    (site: OldhamParkSite) => {
      setSelectedParkSiteId(site.id);
      setHoveredParkSite(site);
      if (site.wardCode) {
        setSelectedDistrict('');
        setSelectedWardCode(site.wardCode);
      }
      mapCameraRef.current?.focusPosition({ lat: site.lat, lng: site.lng }, 15);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleToggleLibrariesVisible = useCallback((next: boolean) => {
    setHoveredLibrary(null);
    if (!next) setSelectedLibraryId('');
    setPrefs((prev) => ({ ...prev, librariesVisible: next }));
  }, []);

  const handleChangeLibrariesFilter = useCallback((next: LibraryFilterMode) => {
    setHoveredLibrary(null);
    setPrefs((prev) => ({ ...prev, librariesFilter: next }));
  }, []);

  const handleToggleLibrariesShowCatchment = useCallback((next: boolean) => {
    setPrefs((prev) => ({ ...prev, librariesShowCatchment: next }));
  }, []);

  const handleFocusLibrary = useCallback(
    (branch: OldhamLibraryBranch) => {
      setSelectedLibraryId(branch.id);
      setHoveredLibrary(branch);
      if (branch.wardCode) {
        setSelectedDistrict('');
        setSelectedWardCode(branch.wardCode);
      }
      mapCameraRef.current?.focusPosition({ lat: branch.lat, lng: branch.lng }, 15);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleToggleFaithBuildingsVisible = useCallback((next: boolean) => {
    setHoveredFaithDistrict(null);
    if (!next) {
      setHoveredFaithBuilding(null);
      setSelectedFaithBuildingId('');
    }
    setPrefs((prev) => ({ ...prev, faithBuildingsVisible: next }));
  }, []);

  const handleChangeFaithBuildingsCategory = useCallback((next: FaithCategoryId) => {
    setHoveredFaithDistrict(null);
    setPrefs((prev) => ({ ...prev, faithBuildingsCategory: next }));
  }, []);

  const handleChangeFaithBuildingsHistoricalDistrict = useCallback(
    (next: FaithHistoricalDistrictId | 'all') => {
      setHoveredFaithDistrict(null);
      setPrefs((prev) => ({ ...prev, faithBuildingsHistoricalDistrict: next }));
    },
    []
  );

  const handleToggleFaithBuildingsShowBadges = useCallback((next: boolean) => {
    setHoveredFaithDistrict(null);
    setPrefs((prev) => ({ ...prev, faithBuildingsShowBadges: next }));
  }, []);

  const handleFocusFaithBuilding = useCallback(
    (site: MappedFaithBuilding) => {
      setSelectedFaithBuildingId(site.id);
      setHoveredFaithBuilding(site);
      setSelectedWardCode(site.wardCode);
      mapCameraRef.current?.focusPosition({ lat: site.lat, lng: site.lng }, 15);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleFocusFaithHistoricalDistrict = useCallback(
    (summary: FaithHistoricalDistrictSummary) => {
      setHoveredFaithDistrict(summary);
      setPrefs((prev) => ({
        ...prev,
        faithBuildingsHistoricalDistrict: summary.historicalDistrict,
      }));
      mapCameraRef.current?.focusPosition(summary.anchorPosition, 13);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleToggleLowIncomeVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('lowIncome');
    setPrefs((prev) => ({ ...prev, lowIncomeVisible: next }));
  }, []);

  const handleToggleNeetVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) setLastActivatedFillLayer('neet');
    setPrefs((prev) => ({ ...prev, neetVisible: next }));
  }, []);

  const handleChangeNeetPeriod = useCallback((next: NeetPeriodId) => {
    setPrefs((prev) => ({ ...prev, neetPeriod: next }));
  }, []);

  const handleChangeNeetFillOpacity = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(0.8, Math.round(next * 100) / 100));
    setPrefs((prev) => ({ ...prev, neetFillOpacity: clamped }));
  }, []);

  const handleToggleParticipationVisible = useCallback((next: boolean) => {
    setHoveredParticipationSite(null);
    if (!next) {
      setSelectedParticipationSiteId('');
    }
    setPrefs((prev) => ({ ...prev, participationVisible: next }));
  }, []);

  const handleChangeParticipationScope = useCallback((next: ParticipationScopeFilter) => {
    setHoveredParticipationSite(null);
    setPrefs((prev) => ({ ...prev, participationScope: next }));
  }, []);

  const handleFocusParticipationSite = useCallback(
    (entry: ParticipationSiteEntry) => {
      setSelectedParticipationSiteId(entry.site.siteId);
      setHoveredParticipationSite(entry);
      if (entry.site.wardCode) {
        setSelectedDistrict('');
        setSelectedWardCode(entry.site.wardCode);
      }
      mapCameraRef.current?.focusPosition(entry.site.position, 14);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleToggleExclusionsVisible = useCallback((next: boolean) => {
    setHoveredExclusionPin(null);
    if (!next) {
      setSelectedExclusionUrn('');
    }
    setPrefs((prev) => ({ ...prev, exclusionsVisible: next }));
  }, []);

  const handleChangeExclusionsPeriod = useCallback((next: ExclusionsPeriodId) => {
    setPrefs((prev) => ({ ...prev, exclusionsPeriod: next }));
  }, []);

  const handleChangeExclusionsHeatmapMetric = useCallback((next: ExclusionsHeatmapMetric) => {
    setPrefs((prev) => ({ ...prev, exclusionsHeatmapMetric: next }));
  }, []);

  const handleChangeExclusionsHeatmapRadius = useCallback((next: ExclusionsHeatmapRadius) => {
    setPrefs((prev) => ({ ...prev, exclusionsHeatmapRadius: next }));
  }, []);

  const handleToggleExclusionsShowSchoolDots = useCallback((next: boolean) => {
    setHoveredExclusionPin(null);
    setPrefs((prev) => ({ ...prev, exclusionsShowSchoolDots: next }));
  }, []);

  const handleToggleSchoolAttendanceVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    setHoveredAttendancePin(null);
    if (next) {
      setLastActivatedFillLayer('schoolAttendance');
    } else {
      setSelectedAttendanceUrn('');
    }
    setPrefs((prev) => ({ ...prev, schoolAttendanceVisible: next }));
  }, []);

  const handleChangeSchoolAttendancePeriod = useCallback((next: AttendancePeriodId) => {
    setHoveredAttendancePin(null);
    setPrefs((prev) => ({ ...prev, schoolAttendancePeriod: next }));
  }, []);

  const handleChangeSchoolAttendancePhase = useCallback((next: AttendancePhaseFilter) => {
    setHoveredAttendancePin(null);
    setPrefs((prev) => ({ ...prev, schoolAttendancePhase: next }));
  }, []);

  const handleChangeSchoolAttendanceGeography = useCallback(
    (next: GeographyMode) => {
      setHoveredKey(null);
      setPrefs((prev) =>
        prev.schoolAttendanceGeography === next
          ? prev
          : { ...prev, schoolAttendanceGeography: next }
      );
      if (next === 'wards') {
        setSelectedDistrict('');
      } else if (selectedWardCode && WARDS_BY_CODE[selectedWardCode]) {
        setSelectedDistrict(WARDS_BY_CODE[selectedWardCode].district);
        setSelectedWardCode('');
      }
    },
    [selectedWardCode]
  );

  const handleToggleSchoolAttendanceShowPins = useCallback((next: boolean) => {
    setHoveredAttendancePin(null);
    setPrefs((prev) => ({ ...prev, schoolAttendanceShowPins: next }));
  }, []);

  const handleTogglePersistentAbsenceVisible = useCallback((next: boolean) => {
    setHoveredPersistentAbsencePin(null);
    if (!next) {
      setSelectedPersistentAbsenceUrn('');
    }
    setPrefs((prev) => ({ ...prev, persistentAbsenceVisible: next }));
  }, []);

  const handleChangePersistentAbsencePeriod = useCallback((next: AttendancePeriodId) => {
    setHoveredPersistentAbsencePin(null);
    setPrefs((prev) => ({ ...prev, persistentAbsencePeriod: next }));
  }, []);

  const handleChangePersistentAbsencePhase = useCallback((next: AttendancePhaseFilter) => {
    setHoveredPersistentAbsencePin(null);
    setPrefs((prev) => ({ ...prev, persistentAbsencePhase: next }));
  }, []);

  const handleChangePersistentAbsenceMetric = useCallback(
    (next: PersistentAbsenceHeatmapMetric) => {
      setPrefs((prev) => ({ ...prev, persistentAbsenceMetric: next }));
    },
    []
  );

  const handleChangePersistentAbsenceRadius = useCallback(
    (next: PersistentAbsenceHeatmapRadius) => {
      setPrefs((prev) => ({ ...prev, persistentAbsenceRadius: next }));
    },
    []
  );

  const handleTogglePersistentAbsenceShowDots = useCallback((next: boolean) => {
    setHoveredPersistentAbsencePin(null);
    setPrefs((prev) => ({ ...prev, persistentAbsenceShowDots: next }));
  }, []);

  const handleToggleWardAttainmentVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) {
      setLastActivatedFillLayer('wardAttainment');
    }
    setPrefs((prev) => ({ ...prev, wardAttainmentVisible: next }));
  }, []);

  const handleChangeWardAttainmentMeasure = useCallback((next: WardAttainmentMeasureId) => {
    setPrefs((prev) => ({ ...prev, wardAttainmentMeasure: next }));
  }, []);

  const handleChangeWardAttainmentGeography = useCallback(
    (next: GeographyMode) => {
      setHoveredKey(null);
      setPrefs((prev) =>
        prev.wardAttainmentGeography === next ? prev : { ...prev, wardAttainmentGeography: next }
      );
      if (next === 'wards') {
        setSelectedDistrict('');
      } else if (selectedWardCode && WARDS_BY_CODE[selectedWardCode]) {
        setSelectedDistrict(WARDS_BY_CODE[selectedWardCode].district);
        setSelectedWardCode('');
      }
    },
    [selectedWardCode]
  );

  const handleToggleApprenticeshipVisible = useCallback((next: boolean) => {
    setHoveredApprenticeshipAnchor(null);
    if (!next) {
      setSelectedApprenticeshipSiteId('');
    }
    setPrefs((prev) => ({ ...prev, apprenticeshipVisible: next }));
  }, []);

  const handleToggleApprenticeshipShowPins = useCallback((next: boolean) => {
    setHoveredApprenticeshipAnchor(null);
    setPrefs((prev) => ({ ...prev, apprenticeshipShowPins: next }));
  }, []);

  const handleFocusApprenticeshipSite = useCallback(
    (site: ApprenticeshipAnchorSite) => {
      setSelectedApprenticeshipSiteId(site.siteId);
      mapCameraRef.current?.focusPosition(site.position, 14);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleToggleCamhsVisible = useCallback((next: boolean) => {
    setHoveredCamhsSite(null);
    setPrefs((prev) => ({ ...prev, camhsVisible: next }));
  }, []);

  const handleChangeCamhsTab = useCallback((next: CamhsViewTab) => {
    setPrefs((prev) => ({ ...prev, camhsTab: next }));
  }, []);

  const handleToggleCamhsShowPins = useCallback((next: boolean) => {
    setHoveredCamhsSite(null);
    setPrefs((prev) => ({ ...prev, camhsShowPins: next }));
  }, []);

  const handleFocusCamhsSite = useCallback(
    (site: CamhsServiceSite) => {
      setSelectedCamhsSiteId(site.venueId);
      mapCameraRef.current?.focusPosition(site.position, 14.5);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleToggleObesityVisible = useCallback((next: boolean) => {
    setHoveredObesityOutlier(null);
    setHoveredObesityHub(null);
    setPrefs((prev) => ({ ...prev, obesityVisible: next }));
  }, []);

  const handleChangeObesityStage = useCallback((next: ObesityStageId) => {
    setHoveredObesityOutlier(null);
    setPrefs((prev) => ({ ...prev, obesityStage: next }));
  }, []);

  const handleToggleObesityShowPins = useCallback((next: boolean) => {
    setHoveredObesityOutlier(null);
    setHoveredObesityHub(null);
    setPrefs((prev) => ({ ...prev, obesityShowPins: next }));
  }, []);

  const handleFocusObesityOutlier = useCallback(
    (outlier: ObesityWardOutlier) => {
      setSelectedDistrict('');
      setSelectedWardCode(outlier.wardCode);
      mapCameraRef.current?.focusPosition(outlier.position, 13);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleFocusObesityHub = useCallback(
    (hub: ObesityHubSite) => {
      mapCameraRef.current?.focusPosition(hub.position, 14);
      openPanelOnTab('data');
    },
    [openPanelOnTab]
  );

  const handleToggleYouthUnemploymentVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    if (next) {
      setLastActivatedFillLayer('youthUnemployment');
    }
    setPrefs((prev) => ({ ...prev, youthUnemploymentVisible: next }));
  }, []);

  const handleChangeYouthUnemploymentGeography = useCallback(
    (next: GeographyMode) => {
      setHoveredKey(null);
      setPrefs((prev) =>
        prev.youthUnemploymentGeography === next
          ? prev
          : { ...prev, youthUnemploymentGeography: next }
      );
      if (next === 'wards') {
        setSelectedDistrict('');
      } else if (selectedWardCode && WARDS_BY_CODE[selectedWardCode]) {
        setSelectedDistrict(WARDS_BY_CODE[selectedWardCode].district);
        setSelectedWardCode('');
      }
    },
    [selectedWardCode]
  );

  const handleToggleDestinationMeasuresVisible = useCallback((next: boolean) => {
    setHoveredKey(null);
    setHoveredDestinationHub(false);
    if (next) {
      setLastActivatedFillLayer('destinationMeasures');
    }
    setPrefs((prev) => ({ ...prev, destinationMeasuresVisible: next }));
  }, []);

  const handleToggleDestinationMeasuresShowBadges = useCallback((next: boolean) => {
    setHoveredDestinationHub(false);
    setPrefs((prev) => ({ ...prev, destinationMeasuresShowBadges: next }));
  }, []);

  const handleFocusDestinationHub = useCallback(() => {
    setSelectedWardCode('');
    setSelectedDistrict(POSITIVE_STEPS_DESTINATION_HUB.district);
    mapCameraRef.current?.focusPosition(POSITIVE_STEPS_DESTINATION_HUB.position, 14);
    openPanelOnTab('data');
  }, [openPanelOnTab]);

  const handleFocusPolygonLayer = useCallback(
    (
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
    ) => {
      setHoveredKey(null);
      setLastActivatedFillLayer(layer);
    },
    []
  );

  const handleToggleAsylumVisible = useCallback((next: boolean) => {
    setHoveredVenueId(null);
    if (!next) {
      setSelectedVenueId('');
    }
    setPrefs((prev) => ({ ...prev, asylumVisible: next }));
  }, []);

  const handleSelectVenue = useCallback(
    (venueId: string) => {
      setSelectedVenueId(venueId);
      if (venueId) {
        openPanelOnTab('data');
      }
    },
    [openPanelOnTab]
  );

  const handleToggleExistingOfferVisible = useCallback((next: boolean) => {
    setHoveredOfferVenueId(null);
    if (!next) {
      setSelectedOfferVenueId('');
    }
    setPrefs((prev) => ({ ...prev, existingOfferVisible: next }));
  }, []);

  const handleToggleHafProvisionVisible = useCallback(
    (next: boolean) => {
      setHoveredHafOfferId(null);
      if (!next) {
        setSelectedHafOfferId('');
      } else {
        openPanelOnTab('data');
      }
      setPrefs((prev) => ({ ...prev, hafProvisionVisible: next }));
    },
    [openPanelOnTab]
  );

  const handleSelectHafOffer = useCallback(
    (offerId: string) => {
      setSelectedHafOfferId(offerId);
      if (offerId) {
        openPanelOnTab('data');
        const found = OLDHAM_HAF_OFFERS.find((o) => o.offerId === offerId);
        if (found) {
          mapCameraRef.current?.panTo(found.position);
        }
      }
    },
    [openPanelOnTab]
  );

  const handleToggleActivitiesAccessVisible = useCallback(
    (next: boolean) => {
      setActivityHoveredCell(null);
      if (!next) {
        setSelectedActivityOccId(null);
        setSelectedActivitySession(null);
        setActivitySessionAccess(null);
        setActivitySelectedCellId(null);
        setActivityCellBreakdown(null);
      } else {
        openPanelOnTab('data');
      }
      setPrefs((prev) => ({ ...prev, activitiesAccessVisible: next }));
    },
    [openPanelOnTab]
  );

  const handleToggleActivityGapMapVisible = useCallback(
    (next: boolean) => {
      setActivityHoveredCell(null);
      setActivitySelectedCellId(null);
      setActivityCellBreakdown(null);
      if (next) {
        // Switching on the borough-wide Gap Map clears any single-session pin overlay so the Gap Map shows immediately
        setSelectedActivityOccId(null);
        setSelectedActivitySession(null);
        openPanelOnTab('data');
      }
      setPrefs((prev) => ({ ...prev, activityGapMapVisible: next }));
    },
    [openPanelOnTab]
  );

  const handleToggleHealthServicesVisible = useCallback((next: boolean) => {
    setHoveredHealthVenueId(null);
    setHoveredHealthCluster(null);
    if (!next) {
      setSelectedHealthVenueId('');
    }
    setPrefs((prev) => ({ ...prev, healthServicesVisible: next }));
  }, []);

  const handleSelectSessionForTransport = useCallback(
    (occ: SessionOccurrenceRecord, act: ActivityRecord) => {
      const venue = ACTIVITY_VENUE_BY_ID.get(occ.venueId);
      if (!venue) return;
      const input: RoutableSessionInput = {
        occurrenceId: occ.occurrenceId,
        activityId: act.activityId,
        activityName: act.activityName,
        venueId: venue.venueId,
        venueName: venue.name,
        lat: venue.lat,
        lng: venue.lng,
        startSec: occ.startSec,
        endSec: occ.endSec,
      };
      setSelectedActivityOccId(occ.occurrenceId);
      setSelectedActivitySession(input);
      setSelectedActivitySessionDate(occ.date);
      setActivitySelectedCellId(null);
      setActivityCellBreakdown(null);
      setActivityHoveredCell(null);
      if (!activitiesAccessVisible) {
        setPrefs((prev) => ({ ...prev, activitiesAccessVisible: true }));
      }
    },
    [activitiesAccessVisible]
  );

  const handleClearSelectedActivitySession = useCallback(() => {
    setSelectedActivityOccId(null);
    setSelectedActivitySession(null);
    setActivitySessionAccess(null);
    setActivitySessionAccessError(null);
    setActivitySelectedCellId(null);
    setActivityCellBreakdown(null);
    setActivityHoveredCell(null);
  }, []);

  // Fetch round-trip public transport access whenever a timed session is selected
  useEffect(() => {
    if (!activitiesAccessVisible || !selectedActivitySession) return;
    const controller = new AbortController();
    setActivitySessionAccessLoading(true);
    setActivitySessionAccessError(null);

    fetchSessionRoundTripAccess(
      {
        date: selectedActivitySessionDate,
        maxTravelMin: activitiesMaxTravelMin,
        session: selectedActivitySession,
      },
      controller.signal
    )
      .then((data) => {
        setActivitySessionAccess(data);
        setActivitySessionAccessError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setActivitySessionAccess(null);
        setActivitySessionAccessError(
          err instanceof Error
            ? `Could not calculate session round-trip access (${err.message}).`
            : 'Could not calculate session round-trip access.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setActivitySessionAccessLoading(false);
        }
      });

    return () => controller.abort();
  }, [
    activitiesAccessVisible,
    selectedActivitySession,
    selectedActivitySessionDate,
    activitiesMaxTravelMin,
  ]);

  // Fetch 4-state Access Gap Map whenever the independent Activity access gap map layer is ON
  useEffect(() => {
    if (!activityGapMapVisible) return;
    const controller = new AbortController();
    setActivityGapMapLoading(true);
    setActivityGapMapError(null);
    setActivitySelectedCellId(null);
    setActivityCellBreakdown(null);

    const { routableSessions, unconfirmedMatchingCount } = buildRoutableSessionsForDate({
      date: activitiesDate,
      ageFilter: activitiesAgeFilter,
      includeSendAgeExtension: activitiesSendExt,
      audienceFilter: activitiesAudience,
      categoryFilter: activitiesCategory,
      wardOrDistrictFilter: activitiesWardOrDistrict,
      costFilter: activitiesCost,
      accessModeFilter: activitiesAccessMode,
      timeOfDayFilter: activitiesTimeOfDay,
      eligibilitySearch: activitiesEligibilitySearch,
    });

    const capped = routableSessions.slice(0, 40);
    const mapById = new globalThis.Map<string, RoutableSessionInput>();
    for (const s of capped) {
      mapById.set(s.occurrenceId, s);
    }
    gapMapSessionsByIdRef.current = mapById;

    fetchActivityGapMap(
      {
        date: activitiesDate,
        maxTravelMin: activitiesMaxTravelMin,
        sessions: capped,
        unconfirmedMatchingCount,
      },
      controller.signal
    )
      .then((data) => {
        setActivityGapMap(data);
        setActivityGapMapError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setActivityGapMap(null);
        setActivityGapMapError(
          err instanceof Error
            ? `Could not compute Access Gap Map (${err.message}).`
            : 'Could not compute Access Gap Map.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setActivityGapMapLoading(false);
        }
      });

    return () => controller.abort();
  }, [
    activityGapMapVisible,
    activitiesDate,
    activitiesAgeFilter,
    activitiesSendExt,
    activitiesAudience,
    activitiesCategory,
    activitiesWardOrDistrict,
    activitiesCost,
    activitiesAccessMode,
    activitiesTimeOfDay,
    activitiesEligibilitySearch,
    activitiesMaxTravelMin,
    activityGapMapNonce,
  ]);

  const hasSessionRoundTripOverlay =
    activitiesAccessVisible &&
    Boolean(
      selectedActivitySession && activitySessionAccess && activitySessionAccess.cells.length > 0
    );
  const hasGapMapOverlay =
    activityGapMapVisible && Boolean(activityGapMap && activityGapMap.cells.length > 0);

  const activitiesOverlayMode: 'gap_map' | 'session_round_trip' = hasSessionRoundTripOverlay
    ? 'session_round_trip'
    : 'gap_map';

  const activitiesOverlayVisible = hasSessionRoundTripOverlay || hasGapMapOverlay;

  const handleSelectActivityOverlayCell = useCallback(
    (cell: { id: number; lat: number; lng: number; wardName: string }) => {
      setActivitySelectedCellId(cell.id);
      let targetSession: RoutableSessionInput | null = null;
      let targetDate = activitiesDate;

      if (activitiesOverlayMode === 'session_round_trip') {
        targetSession = selectedActivitySession;
        targetDate = selectedActivitySessionDate;
      } else {
        const gapCell = activityGapMap?.cells.find((c) => c.id === cell.id);
        if (gapCell?.bestOccurrenceId) {
          targetSession = gapMapSessionsByIdRef.current.get(gapCell.bestOccurrenceId) ?? null;
        }
        if (!targetSession) {
          const firstEntry = gapMapSessionsByIdRef.current.values().next().value;
          targetSession = firstEntry ?? null;
        }
        targetDate = activityGapMap?.date ?? activitiesDate;
      }

      if (!targetSession) {
        setActivityCellBreakdown(null);
        return;
      }

      setActivityCellBreakdownLoading(true);
      fetchSessionCellJourney({
        date: targetDate,
        maxTravelMin: activitiesMaxTravelMin,
        cellLat: cell.lat,
        cellLng: cell.lng,
        session: targetSession,
      })
        .then((data) => {
          setActivityCellBreakdown(data);
          openPanelOnTab('data');
        })
        .catch(() => {
          setActivityCellBreakdown(null);
        })
        .finally(() => {
          setActivityCellBreakdownLoading(false);
        });
    },
    [
      activitiesDate,
      activitiesMaxTravelMin,
      activitiesOverlayMode,
      activityGapMap,
      openPanelOnTab,
      selectedActivitySession,
      selectedActivitySessionDate,
    ]
  );

  const handleFocusActivityVenue = useCallback((lat: number, lng: number) => {
    mapCameraRef.current?.focusPosition({ lat, lng }, 15);
  }, []);

  const handleSelectActivityWardCode = useCallback((wardCode: string) => {
    setSelectedDistrict('');
    setSelectedWardCode(wardCode);
  }, []);

  const activitiesAccessProps: ActivitiesAccessSectionProps = useMemo(
    () => ({
      selectedDate: activitiesDate,
      onChangeSelectedDate: (next) => {
        setActivitiesDate(next);
        setActivitySelectedCellId(null);
        setActivityCellBreakdown(null);
      },
      ageFilter: activitiesAgeFilter,
      onChangeAgeFilter: setActivitiesAgeFilter,
      includeSendAgeExtension: activitiesSendExt,
      onToggleSendAgeExtension: setActivitiesSendExt,
      audienceFilter: activitiesAudience,
      onChangeAudienceFilter: setActivitiesAudience,
      categoryFilter: activitiesCategory,
      onChangeCategoryFilter: setActivitiesCategory,
      wardOrDistrictFilter: activitiesWardOrDistrict,
      onChangeWardOrDistrictFilter: setActivitiesWardOrDistrict,
      costFilter: activitiesCost,
      onChangeCostFilter: setActivitiesCost,
      accessModeFilter: activitiesAccessMode,
      onChangeAccessModeFilter: setActivitiesAccessMode,
      timeOfDayFilter: activitiesTimeOfDay,
      onChangeTimeOfDayFilter: setActivitiesTimeOfDay,
      eligibilitySearch: activitiesEligibilitySearch,
      onChangeEligibilitySearch: setActivitiesEligibilitySearch,
      maxTravelMin: activitiesMaxTravelMin,
      onChangeMaxTravelMin: setActivitiesMaxTravelMin,
      overlayOpacity: activitiesOverlayOpacity,
      onChangeOverlayOpacity: setActivitiesOverlayOpacity,
      selectedSessionOccurrenceId: selectedActivityOccId,
      onSelectSessionForTransport: handleSelectSessionForTransport,
      onClearSelectedSession: handleClearSelectedActivitySession,
      sessionAccess: activitySessionAccess,
      sessionAccessLoading: activitySessionAccessLoading,
      sessionAccessError: activitySessionAccessError,
      gapMap: activityGapMap,
      gapMapLoading: activityGapMapLoading,
      gapMapError: activityGapMapError,
      onRunGapMap: () => setActivityGapMapNonce((n) => n + 1),
      selectedCellBreakdown: activityCellBreakdown,
      cellBreakdownLoading: activityCellBreakdownLoading,
      onClearCellBreakdown: () => {
        setActivitySelectedCellId(null);
        setActivityCellBreakdown(null);
      },
      onSelectWardCode: handleSelectActivityWardCode,
      onFocusVenueLocation: handleFocusActivityVenue,
    }),
    [
      activitiesDate,
      activitiesAgeFilter,
      activitiesSendExt,
      activitiesAudience,
      activitiesCategory,
      activitiesWardOrDistrict,
      activitiesCost,
      activitiesAccessMode,
      activitiesTimeOfDay,
      activitiesEligibilitySearch,
      activitiesMaxTravelMin,
      activitiesOverlayOpacity,
      selectedActivityOccId,
      handleSelectSessionForTransport,
      handleClearSelectedActivitySession,
      activitySessionAccess,
      activitySessionAccessLoading,
      activitySessionAccessError,
      activityGapMap,
      activityGapMapLoading,
      activityGapMapError,
      activityCellBreakdown,
      activityCellBreakdownLoading,
      handleSelectActivityWardCode,
      handleFocusActivityVenue,
    ]
  );

  const handleToggleEducationPlacesVisible = useCallback((next: boolean) => {
    setHoveredEducationPosKey(null);
    setHoveredEducationCluster(null);
    if (!next) {
      setSelectedEducationPosKey('');
    }
    setPrefs((prev) => ({ ...prev, educationPlacesVisible: next }));
  }, []);

  const handleChangeEducationPinColorMode = useCallback((next: EducationPinColorMode) => {
    setPrefs((prev) => ({ ...prev, educationPinColorMode: next }));
  }, []);

  const handleTogglePublicTransportAccessVisible = useCallback((next: boolean) => {
    setHoveredAccessCell(null);
    if (!next) {
      setAccessPickPointMode(false);
    }
    setPrefs((prev) => ({ ...prev, publicTransportAccessVisible: next }));
  }, []);

  const handleChangeBasemapMode = useCallback((next: BasemapMode) => {
    setPrefs((prev) => ({ ...prev, basemapMode: next }));
  }, []);

  const handleToggleBusStopsVisible = useCallback((next: boolean) => {
    setHoveredBusCluster(null);
    setHoveredTransitStopId(null);
    if (!next) {
      setSelectedTransitStopId((cur) => {
        const stop = transitDataset?.stops.find((s) => s.id === cur);
        return stop?.mode === 'bus' ? '' : cur;
      });
    }
    setPrefs((prev) => ({ ...prev, busStopsVisible: next }));
  }, [transitDataset]);

  const handleToggleBusRoutesVisible = useCallback((next: boolean) => {
    if (!next) {
      setSelectedTransitServiceId((cur) => {
        const svc = transitDataset?.services.find((s) => s.serviceId === cur);
        if (svc?.mode === 'bus') {
          setSelectedTransitVariantId('');
          setShowFullRouteBeyondOldham(false);
          return '';
        }
        return cur;
      });
    }
    setPrefs((prev) => ({ ...prev, busRoutesVisible: next }));
  }, [transitDataset]);

  const handleToggleTramStopsVisible = useCallback((next: boolean) => {
    setHoveredTransitStopId(null);
    if (!next) {
      setSelectedTransitStopId((cur) => {
        const stop = transitDataset?.stops.find((s) => s.id === cur);
        return stop?.mode === 'tram' ? '' : cur;
      });
    }
    setPrefs((prev) => ({ ...prev, tramStopsVisible: next }));
  }, [transitDataset]);

  const handleToggleTramRoutesVisible = useCallback((next: boolean) => {
    if (!next) {
      setSelectedTransitServiceId((cur) => {
        const svc = transitDataset?.services.find((s) => s.serviceId === cur);
        if (svc?.mode === 'tram') {
          setSelectedTransitVariantId('');
          setShowFullRouteBeyondOldham(false);
          return '';
        }
        return cur;
      });
    }
    setPrefs((prev) => ({ ...prev, tramRoutesVisible: next }));
  }, [transitDataset]);

  const handleToggleTimetableSimVisible = useCallback((next: boolean) => {
    setPrefs((prev) => ({ ...prev, timetableSimVisible: next }));
    if (next) {
      setSimPlaying(true);
    } else {
      setSimPlaying(false);
      setHoveredSimTripId(null);
      setSelectedSimTripId('');
      setFollowSelectedVehicle(false);
    }
  }, []);

  const handleClearAllLayers = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      wardsVisible: false,
      districtsVisible: false,
      population2025Visible: false,
      population2024Visible: false,
      deprivationVisible: false,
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
      lowIncomeVisible: false,
      neetVisible: false,
      participationVisible: false,
      exclusionsVisible: false,
      schoolAttendanceVisible: false,
      persistentAbsenceVisible: false,
      wardAttainmentVisible: false,
      apprenticeshipVisible: false,
      youthUnemploymentVisible: false,
      destinationMeasuresVisible: false,
      camhsVisible: false,
      obesityVisible: false,
      asylumVisible: false,
      existingOfferVisible: false,
      hafProvisionVisible: false,
      activitiesAccessVisible: false,
      activityGapMapVisible: false,
      healthServicesVisible: false,
      educationPlacesVisible: false,
      educationCoverageVisible: false,
      pupilsHeatmapVisible: false,
      busStopsVisible: false,
      busRoutesVisible: false,
      tramStopsVisible: false,
      tramRoutesVisible: false,
      publicTransportAccessVisible: false,
      timetableSimVisible: false,
    }));
    setHoveredKey(null);
    setSelectedWardCode('');
    setSelectedDistrict('');
    setHoveredParkSite(null);
    setSelectedParkSiteId('');
    setHoveredLibrary(null);
    setSelectedLibraryId('');
    setHoveredFaithDistrict(null);
    setHoveredHafOfferId(null);
    setSelectedHafOfferId('');
    setHoveredExclusionPin(null);
    setSelectedExclusionUrn('');
    setHoveredAttendancePin(null);
    setSelectedAttendanceUrn('');
    setHoveredPersistentAbsencePin(null);
    setSelectedPersistentAbsenceUrn('');
    setHoveredParticipationSite(null);
    setSelectedParticipationSiteId('');
    setHoveredDestinationHub(false);
    setSelectedCamhsSiteId('');
    setHoveredCamhsSite(null);
    setHoveredVenueId(null);
    setSelectedVenueId('');
    setHoveredOfferVenueId(null);
    setSelectedOfferVenueId('');
    setHoveredHealthVenueId(null);
    setHoveredHealthCluster(null);
    setSelectedHealthVenueId('');
    setHoveredEducationPosKey(null);
    setHoveredEducationCluster(null);
    setSelectedEducationPosKey('');
    setActivityHoveredCell(null);
    setSelectedActivityOccId(null);
    setSelectedActivitySession(null);
    setActivitySessionAccess(null);
    setActivitySelectedCellId(null);
    setActivityCellBreakdown(null);
    setHoveredAccessCell(null);
    setSelectedAccessCell(null);
    setSelectedAccessJourney(null);
    setAccessPickPointMode(false);
    setHoveredBusCluster(null);
    setHoveredTransitStopId(null);
    setSelectedTransitStopId('');
    setSelectedTransitServiceId('');
    setSelectedTransitVariantId('');
    setShowFullRouteBeyondOldham(false);
    setSimPlaying(false);
    setHoveredSimTripId(null);
    setSelectedSimTripId('');
    setFollowSelectedVehicle(false);
  }, []);

  // --- Public transport filtered collections & lookups ---
  const transitStopsById = useMemo(() => {
    const map: Record<string, TransitStopRecord> = {};
    if (transitDataset) {
      for (const s of transitDataset.stops) map[s.id] = s;
    }
    return map;
  }, [transitDataset]);

  const transitServicesById = useMemo(() => {
    const map: Record<string, TransitServiceRecord> = {};
    if (transitDataset) {
      for (const svc of transitDataset.services) map[svc.serviceId] = svc;
    }
    return map;
  }, [transitDataset]);

  const transitVariantsById = useMemo(() => {
    const map: Record<string, TransitRouteVariant> = {};
    if (transitDataset) {
      for (const svc of transitDataset.services) {
        for (const v of svc.variants) {
          map[v.variantId] = v;
        }
      }
    }
    return map;
  }, [transitDataset]);

  const variantGeomById = useMemo(() => {
    const map: Record<string, PrecomputedVariantGeometry> = {};
    if (transitDataset) {
      for (const svc of transitDataset.services) {
        for (const v of svc.variants) {
          const geom = precomputeVariantGeometry(v);
          if (geom) {
            map[v.variantId] = geom;
          }
        }
      }
    }
    return map;
  }, [transitDataset]);

  const filteredTransitStops = useMemo(() => {
    if (!transitDataset) return [] as TransitStopRecord[];
    return filterTransitStops(transitDataset.stops, {
      wardCode: transitWardFilter,
      query: transitSearch,
    });
  }, [transitDataset, transitWardFilter, transitSearch]);

  const filteredTransitServices = useMemo(() => {
    if (!transitDataset) return [] as TransitServiceRecord[];
    return filterTransitServices(transitDataset.services, {
      wardCode: transitWardFilter,
      query: transitSearch,
    });
  }, [transitDataset, transitWardFilter, transitSearch]);

  const filteredBusStops = useMemo(
    () => filteredTransitStops.filter((s) => s.mode === 'bus'),
    [filteredTransitStops]
  );

  const filteredTramStops = useMemo(
    () => filteredTransitStops.filter((s) => s.mode === 'tram'),
    [filteredTransitStops]
  );

  const filteredBusServices = useMemo(
    () => filteredTransitServices.filter((s) => s.mode === 'bus'),
    [filteredTransitServices]
  );

  const filteredTramServices = useMemo(
    () => filteredTransitServices.filter((s) => s.mode === 'tram'),
    [filteredTransitServices]
  );

  const selectedTransitStop = useMemo(
    () => (selectedTransitStopId ? transitStopsById[selectedTransitStopId] ?? null : null),
    [selectedTransitStopId, transitStopsById]
  );

  const selectedTransitService = useMemo(
    () => (selectedTransitServiceId ? transitServicesById[selectedTransitServiceId] ?? null : null),
    [selectedTransitServiceId, transitServicesById]
  );

  const selectedTransitVariant = useMemo(() => {
    if (!selectedTransitService) return null;
    return (
      selectedTransitService.variants.find((v) => v.variantId === selectedTransitVariantId) ??
      selectedTransitService.variants[0] ??
      null
    );
  }, [selectedTransitService, selectedTransitVariantId]);

  const selectedRouteStopIds = useMemo(() => {
    const set = new Set<string>();
    if (selectedTransitVariant) {
      for (const st of selectedTransitVariant.stops) {
        set.add(st.stopId);
      }
    }
    return set;
  }, [selectedTransitVariant]);

  const busClusterNodes = useMemo(() => {
    if (!busStopsVisible) return [] as BusStopClusterNode[];
    return clusterBusStops(filteredBusStops, mapZoom, selectedTransitStopId);
  }, [busStopsVisible, filteredBusStops, mapZoom, selectedTransitStopId]);

  // Separate coincident individual bus stops at street zoom (e.g. opposite stops & Oldham Bus Station stands)
  const unclusteredBusStopPositions = useMemo(() => {
    if (!busStopsVisible) return [];
    const singles = busClusterNodes.filter((n) => !n.isCluster).map((n) => n.stops[0]);
    return separateCoincidentStops(singles, mapZoom);
  }, [busStopsVisible, busClusterNodes, mapZoom]);

  const busClustersOnly = useMemo(
    () => busClusterNodes.filter((n) => n.isCluster),
    [busClusterNodes]
  );

  const tramStopPositions = useMemo(() => {
    if (!tramStopsVisible) return [];
    return separateCoincidentStops(filteredTramStops, mapZoom);
  }, [tramStopsVisible, filteredTramStops, mapZoom]);

  const handleFocusTownCentre = useCallback(() => {
    mapCameraRef.current?.focusPosition(
      OLDHAM_TOWN_CENTRE_VIEW.center,
      OLDHAM_TOWN_CENTRE_VIEW.zoom
    );
  }, []);

  const handleSelectTransitStopId = useCallback(
    (stopId: string, focusOnMap = false) => {
      setSelectedTransitStopId(stopId);
      setHoveredBusCluster(null);
      if (!stopId) return;
      const stop = transitStopsById[stopId];
      if (stop) {
        if (stop.mode === 'bus' && !busStopsVisible) {
          setPrefs((prev) => ({ ...prev, busStopsVisible: true }));
        } else if (stop.mode === 'tram' && !tramStopsVisible) {
          setPrefs((prev) => ({ ...prev, tramStopsVisible: true }));
        }
        openPanelOnTab('data');
        if (focusOnMap) {
          mapCameraRef.current?.focusPosition({ lat: stop.lat, lng: stop.lng }, 16);
        }
      }
    },
    [transitStopsById, busStopsVisible, tramStopsVisible, openPanelOnTab]
  );

  const fitVariantBounds = useCallback((variant: TransitRouteVariant, fullExtent: boolean) => {
    const pts: Array<[number, number]> = [];
    if (fullExtent && variant.fullPath.length > 0) {
      pts.push(...variant.fullPath);
    } else if (variant.localSegments.length > 0) {
      for (const seg of variant.localSegments) pts.push(...seg);
    } else if (variant.fullPath.length > 0) {
      pts.push(...variant.fullPath);
    } else {
      for (const st of variant.stops) {
        if (fullExtent || st.inOldham) pts.push([st.lat, st.lng]);
      }
    }
    if (pts.length === 0) return;
    let north = -90;
    let south = 90;
    let east = -180;
    let west = 180;
    for (const [lat, lng] of pts) {
      if (lat > north) north = lat;
      if (lat < south) south = lat;
      if (lng > east) east = lng;
      if (lng < west) west = lng;
    }
    mapCameraRef.current?.zoomToBounds({ north, south, east, west });
  }, []);

  const handleSelectTransitRouteVariant = useCallback(
    (serviceId: string, variantId: string, focusOnMap = false) => {
      const svc = transitServicesById[serviceId];
      if (!svc) return;
      const variant = svc.variants.find((v) => v.variantId === variantId) ?? svc.variants[0];
      if (!variant) return;

      const isDifferentService = serviceId !== selectedTransitServiceId;
      setSelectedTransitServiceId(serviceId);
      setSelectedTransitVariantId(variant.variantId);
      if (isDifferentService) {
        setShowFullRouteBeyondOldham(false);
      }

      if (svc.mode === 'bus' && !busRoutesVisible) {
        setPrefs((prev) => ({ ...prev, busRoutesVisible: true }));
      } else if (svc.mode === 'tram' && !tramRoutesVisible) {
        setPrefs((prev) => ({ ...prev, tramRoutesVisible: true }));
      }
      openPanelOnTab('data');

      if (focusOnMap) {
        fitVariantBounds(variant, isDifferentService ? false : showFullRouteBeyondOldham);
      }
    },
    [
      transitServicesById,
      selectedTransitServiceId,
      busRoutesVisible,
      tramRoutesVisible,
      fitVariantBounds,
      showFullRouteBeyondOldham,
      openPanelOnTab,
    ]
  );

  const handleClearTransitRouteSelection = useCallback(() => {
    setSelectedTransitServiceId('');
    setSelectedTransitVariantId('');
    setShowFullRouteBeyondOldham(false);
  }, []);

  const handleToggleShowFullRouteBeyondOldham = useCallback(
    (next: boolean) => {
      setShowFullRouteBeyondOldham(next);
      if (selectedTransitVariant) {
        window.setTimeout(() => {
          fitVariantBounds(selectedTransitVariant, next);
        }, 60);
      }
    },
    [selectedTransitVariant, fitVariantBounds]
  );

  const handleFitSelectedTransitRoute = useCallback(
    (fullExtent: boolean) => {
      if (!selectedTransitVariant) return;
      fitVariantBounds(selectedTransitVariant, fullExtent);
    },
    [selectedTransitVariant, fitVariantBounds]
  );

  const handleRefreshOfficialTransitFeeds = useCallback(async () => {
    try {
      const res = await fetch('/api/transit/refresh', { method: 'POST' });
      const body = await safeParseJsonResponse<{
        ok?: boolean;
        error?: string;
        meta?: OldhamTransitDataset['meta'];
      }>(res);
      if (!body) {
        return {
          ok: false,
          message:
            'Live TfGM/NaPTAN feed refresh requires the Node.js server backend. The pre-bundled official Oldham timetable snapshot is active on this static deployment.',
        };
      }
      if (!res.ok || !body.ok) {
        return {
          ok: false,
          message:
            body.error ||
            'Could not fetch official TfGM / NaPTAN feeds directly. Download the ZIP/CSV files and use local import below.',
        };
      }
      resetClientTransitCaches();
      scheduleCacheRef.current.clear();
      await loadTransitDataset();
      return {
        ok: true,
        message: body.meta
          ? `Refreshed: ${body.meta.counts.busStopsTotal.toLocaleString('en-GB')} bus stops, ${body.meta.counts.busServices} bus services, ${body.meta.counts.tramStopsTotal} Metrolink stops.`
          : 'Official feeds refreshed successfully.',
      };
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error
            ? `Feed refresh failed (${err.message}). Use local ZIP/CSV import below.`
            : 'Feed refresh failed. Use local ZIP/CSV import below.',
      };
    }
  }, [loadTransitDataset]);

  const handleUploadLocalTransitFeeds = useCallback(
    async (files: { gtfs?: File | null; txc?: File | null; naptan?: File | null }) => {
      try {
        const uploads: Array<{ kind: 'gtfs' | 'txc' | 'naptan'; file: File }> = [];
        if (files.gtfs) uploads.push({ kind: 'gtfs', file: files.gtfs });
        if (files.txc) uploads.push({ kind: 'txc', file: files.txc });
        if (files.naptan) uploads.push({ kind: 'naptan', file: files.naptan });

        if (uploads.length === 0) {
          return { ok: false, message: 'Select a downloaded GTFS ZIP, TXC ZIP, or NaPTAN CSV file first.' };
        }

        for (const item of uploads) {
          const buf = await item.file.arrayBuffer();
          const upRes = await fetch('/api/transit/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/octet-stream',
              'x-feed-kind': item.kind,
              'x-file-name': item.file.name,
            },
            body: buf,
          });
          const upBody = await safeParseJsonResponse<{ ok?: boolean; error?: string }>(upRes);
          if (!upBody) {
            return {
              ok: false,
              message:
                'Local GTFS/TXC ZIP upload requires the Node.js server backend. This static deployment uses the pre-bundled official Oldham timetable snapshot.',
            };
          }
          if (!upRes.ok || !upBody.ok) {
            return {
              ok: false,
              message: upBody.error || `Failed to upload ${item.file.name}.`,
            };
          }
        }

        const runRes = await fetch('/api/transit/run-import', { method: 'POST' });
        const runBody = await safeParseJsonResponse<{
          ok?: boolean;
          error?: string;
          meta?: OldhamTransitDataset['meta'];
        }>(runRes);
        if (!runBody || !runRes.ok || !runBody.ok) {
          return {
            ok: false,
            message: runBody?.error || 'Import processing failed.',
          };
        }

        resetClientTransitCaches();
        scheduleCacheRef.current.clear();
        await loadTransitDataset();
        return {
          ok: true,
          message: runBody.meta
            ? `Imported: ${runBody.meta.counts.busStopsTotal.toLocaleString('en-GB')} bus stops, ${runBody.meta.counts.busServices} bus services, ${runBody.meta.counts.tramStopsTotal} Metrolink stops.`
            : 'Local feed import completed.',
        };
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : 'Local feed import failed.',
        };
      }
    },
    [loadTransitDataset]
  );

  const extendBeyondOldham = Boolean(
    showFullRouteBeyondOldham &&
      selectedTransitVariant &&
      ((selectedTransitVariant.mode === 'bus' && busRoutesVisible) ||
        (selectedTransitVariant.mode === 'tram' && tramRoutesVisible))
  );

  const filteredExistingOffer = useMemo(
    () =>
      getFilteredExistingOfferVenues(
        existingOfferCategory,
        existingOfferSearch,
        existingOfferSelectedGroups,
        existingOfferPillar,
        existingOfferPrimaryGroupOnly
      ),
    [
      existingOfferCategory,
      existingOfferSearch,
      existingOfferSelectedGroups,
      existingOfferPillar,
      existingOfferPrimaryGroupOnly,
    ]
  );

  const filteredExistingOfferByVenueId = useMemo(() => {
    const map: Record<string, ExistingOfferVenueWithOffers> = {};
    for (const entry of filteredExistingOffer.venues) {
      map[entry.venue.venueId] = entry;
    }
    return map;
  }, [filteredExistingOffer.venues]);

  const filteredEducation = useMemo(
    () => filterEducationPlaces(educationCategory, educationWardFilter, educationSearch),
    [educationCategory, educationWardFilter, educationSearch]
  );

  const filteredEducationPositionByKey = useMemo(() => {
    const map: Record<string, EducationPlacePositionGroup> = {};
    for (const pos of filteredEducation.positions) {
      map[pos.positionKey] = pos;
    }
    return map;
  }, [filteredEducation.positions]);

  /**
   * Shared venues visible in BOTH Education places and Existing offer simultaneously.
   * When both layers are ON, these render as a single selectable combined pin on the map
   * that opens both sets of details.
   */
  const activeSharedOfferVenueIds = useMemo(() => {
    const shared = new Set<string>();
    if (!educationPlacesVisible || !existingOfferVisible) return shared;
    for (const pos of filteredEducation.positions) {
      for (const venueId of pos.linkedOfferVenueIds) {
        if (filteredExistingOfferByVenueId[venueId]) {
          shared.add(venueId);
        }
      }
    }
    return shared;
  }, [educationPlacesVisible, existingOfferVisible, filteredEducation.positions, filteredExistingOfferByVenueId]);

  const educationClusterNodes = useMemo(() => {
    if (!educationPlacesVisible) return [];
    return clusterEducationPositions(
      filteredEducation.positions,
      mapZoom,
      activeSharedOfferVenueIds
    );
  }, [educationPlacesVisible, filteredEducation.positions, mapZoom, activeSharedOfferVenueIds]);

  const pupilsHeatmapPoints = useMemo(
    () => buildPupilsHeatmapPoints(filteredEducation.records, pupilsHeatmapMetric),
    [filteredEducation.records, pupilsHeatmapMetric]
  );

  const anyEducationDetailLayerVisible =
    educationPlacesVisible || educationCoverageVisible || pupilsHeatmapVisible;

  const selectedEducationPositionGroup = useMemo(() => {
    if (!anyEducationDetailLayerVisible || !selectedEducationPosKey) return null;
    return filteredEducationPositionByKey[selectedEducationPosKey] ?? null;
  }, [anyEducationDetailLayerVisible, selectedEducationPosKey, filteredEducationPositionByKey]);

  const linkedOfferVenuesForEducationSelection = useMemo(() => {
    if (!existingOfferVisible || !selectedEducationPositionGroup) return [];
    const out: ExistingOfferVenueWithOffers[] = [];
    for (const venueId of selectedEducationPositionGroup.linkedOfferVenueIds) {
      const match = filteredExistingOfferByVenueId[venueId];
      if (match) out.push(match);
    }
    return out;
  }, [existingOfferVisible, selectedEducationPositionGroup, filteredExistingOfferByVenueId]);

  const hoveredEducationPositionGroup = useMemo(() => {
    if (!anyEducationDetailLayerVisible || !hoveredEducationPosKey) return null;
    return filteredEducationPositionByKey[hoveredEducationPosKey] ?? null;
  }, [anyEducationDetailLayerVisible, hoveredEducationPosKey, filteredEducationPositionByKey]);

  const handleSelectEducationPositionKey = useCallback(
    (positionKey: string, focusOnMap = false) => {
      setSelectedEducationPosKey(positionKey);
      if (positionKey) {
        setSelectedOfferVenueId('');
        openPanelOnTab('data');
        if (focusOnMap) {
          const group = filteredEducationPositionByKey[positionKey];
          if (group) {
            mapCameraRef.current?.focusPosition(group.position, 14.6);
          }
        }
      }
    },
    [filteredEducationPositionByKey, openPanelOnTab]
  );

  const handleSelectOfferVenue = useCallback(
    (venueId: string) => {
      setSelectedOfferVenueId(venueId);
      if (venueId) {
        openPanelOnTab('data');
        if (educationPlacesVisible) {
          const linkedEdu = filteredEducation.positions.find((pos) =>
            pos.linkedOfferVenueIds.includes(venueId)
          );
          if (linkedEdu) {
            setSelectedEducationPosKey(linkedEdu.positionKey);
          }
        }
      }
    },
    [educationPlacesVisible, filteredEducation.positions, openPanelOnTab]
  );

  const selectedOfferVenueWithOffers = useMemo(() => {
    if (!selectedOfferVenueId) return null;
    return filteredExistingOfferByVenueId[selectedOfferVenueId] ?? null;
  }, [selectedOfferVenueId, filteredExistingOfferByVenueId]);

  const hoveredOfferVenue = useMemo(() => {
    if (!existingOfferVisible || !hoveredOfferVenueId) return null;
    return filteredExistingOfferByVenueId[hoveredOfferVenueId] ?? null;
  }, [existingOfferVisible, hoveredOfferVenueId, filteredExistingOfferByVenueId]);

  // --- Oldham HAF (Holiday Activities & Food) 2026 filtering ---
  const filteredHafOffers = useMemo(
    () =>
      filterHafOffers(OLDHAM_HAF_OFFERS, {
        statuses: hafSelectedStatuses,
        activities: hafSelectedActivities,
        ageBand: hafAgeBand,
        sendOnly: hafSendOnly,
      }),
    [hafSelectedStatuses, hafSelectedActivities, hafAgeBand, hafSendOnly]
  );

  const selectedHafOffer = useMemo(() => {
    if (!selectedHafOfferId) return null;
    return OLDHAM_HAF_OFFERS.find((o) => o.offerId === selectedHafOfferId) ?? null;
  }, [selectedHafOfferId]);

  const hoveredHafOffer = useMemo(() => {
    if (!hafProvisionVisible || !hoveredHafOfferId) return null;
    return filteredHafOffers.find((o) => o.offerId === hoveredHafOfferId) ?? null;
  }, [hafProvisionVisible, hoveredHafOfferId, filteredHafOffers]);

  // --- Verified public Health services filtering, clustering & transport handoff ---
  const filteredHealthData = useMemo(() => {
    const q = healthSearch.trim().toLowerCase();
    const matchingServices = HEALTH_SERVICES.filter((svc) => {
      if (healthCategoryFilter !== 'all' && svc.category !== healthCategoryFilter) {
        return false;
      }
      if (healthAgeFilter !== 'all' && svc.ageBandFilter !== healthAgeFilter) {
        return false;
      }
      const venue = svc.venueId ? HEALTH_VENUE_BY_ID[svc.venueId] : null;
      if (healthWardFilter !== 'all') {
        if (!venue || venue.wardName !== healthWardFilter) return false;
      }
      if (q) {
        const hay = [
          svc.serviceName,
          svc.provider,
          svc.nhsOrgCode,
          svc.ageEligibility,
          svc.telephone,
          venue?.venueName ?? '',
          venue?.address ?? '',
          venue?.postcode ?? '',
          venue?.wardName ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const mappedVenues = buildHealthVenuesWithServices(matchingServices);
    const totalMappedServices = mappedVenues.reduce(
      (sum, v) => sum + v.patientFacingServices.length,
      0
    );
    const nonMappedServices = matchingServices.filter(
      (s) => s.deliverySetting !== 'patient_facing_clinic'
    );
    const byVenueId: Record<string, HealthVenueWithServices> = {};
    for (const v of mappedVenues) {
      byVenueId[v.venue.venueId] = v;
    }
    return {
      venues: mappedVenues,
      byVenueId,
      totalMappedServices,
      nonMappedServices,
    };
  }, [healthSearch, healthCategoryFilter, healthWardFilter, healthAgeFilter]);

  const allMappedHealthVenues = useMemo(
    () => buildHealthVenuesWithServices(HEALTH_SERVICES),
    []
  );

  const healthClusters = useMemo(
    () => clusterHealthVenues(filteredHealthData.venues, mapZoom),
    [filteredHealthData.venues, mapZoom]
  );

  const selectedHealthVenue = useMemo(() => {
    if (!selectedHealthVenueId) return null;
    return (
      filteredHealthData.byVenueId[selectedHealthVenueId] ??
      allMappedHealthVenues.find((v) => v.venue.venueId === selectedHealthVenueId) ??
      null
    );
  }, [selectedHealthVenueId, filteredHealthData.byVenueId, allMappedHealthVenues]);

  const hoveredHealthVenue = useMemo(() => {
    if (!healthServicesVisible || !hoveredHealthVenueId) return null;
    return filteredHealthData.byVenueId[hoveredHealthVenueId] ?? null;
  }, [healthServicesVisible, hoveredHealthVenueId, filteredHealthData.byVenueId]);

  const handleSelectHealthVenue = useCallback(
    (venueId: string, focusOnMap = false) => {
      setSelectedHealthVenueId(venueId);
      if (venueId) {
        openPanelOnTab('data');
        if (focusOnMap) {
          const target = HEALTH_VENUE_BY_ID[venueId];
          if (target) {
            mapCameraRef.current?.focusPosition({ lat: target.lat, lng: target.lng }, 14.8);
          }
        }
      }
    },
    [openPanelOnTab]
  );

  const makeHealthAccessOption = useCallback(
    (entry: HealthVenueWithServices): AccessPlaceOption => {
      const presets: { label: string; timeSec: number }[] = [];
      const seen = new Set<string>();
      const publishedHoursBits: string[] = [];
      for (const svc of entry.patientFacingServices) {
        if (
          svc.openingTimes &&
          !svc.openingTimes.startsWith('Not published') &&
          publishedHoursBits.length < 2
        ) {
          publishedHoursBits.push(`${svc.serviceName}: ${svc.openingTimes}`);
        }
        for (const p of svc.clinicTimePresets) {
          const k = `${p.label}|${p.timeSec}`;
          if (!seen.has(k)) {
            seen.add(k);
            presets.push(p);
          }
        }
      }
      return {
        id: `health:${entry.venue.venueId}`,
        label: entry.venue.venueName,
        subtitle: `${entry.venue.postcode} · ${entry.venue.wardName} · ${entry.patientFacingServices.length} ${
          entry.patientFacingServices.length === 1 ? 'clinic' : 'clinics'
        }`,
        kind: 'health_venue',
        lat: entry.venue.lat,
        lng: entry.venue.lng,
        clinicTimesNote:
          publishedHoursBits.length > 0
            ? publishedHoursBits.join(' | ')
            : 'Hours vary by practice/clinic — confirm directly with provider',
        clinicTimePresets: presets.length > 0 ? presets : undefined,
      };
    },
    []
  );

  const handleAnalyseHealthVenueTransport = useCallback(
    (
      entry: HealthVenueWithServices,
      direction: AccessDirection,
      optionalTimeSec?: number
    ) => {
      const placeOpt = makeHealthAccessOption(entry);
      setAccessPickPointMode(false);
      setAccessPlace(placeOpt);
      setAccessDirection(direction);
      if (typeof optionalTimeSec === 'number') {
        setAccessDepartureTimeSec(optionalTimeSec);
        setAccessActiveShortcut(null);
      }
      setPrefs((prev) => ({
        ...prev,
        publicTransportAccessVisible: true,
        healthServicesVisible: true,
      }));
      mapCameraRef.current?.panTo({ lat: entry.venue.lat, lng: entry.venue.lng });
      openPanelOnTab('layers');
    },
    [makeHealthAccessOption, openPanelOnTab]
  );

  // --- Timetable simulation daily schedule fetch & cache ---
  const needsDailySchedule =
    timetableSimVisible || existingOfferVisible || Boolean(selectedOfferVenueWithOffers);

  const handleRetrySchedule = useCallback(() => {
    scheduleCacheRef.current.delete(simDate);
    setScheduleRetryNonce((n) => n + 1);
  }, [simDate]);

  useEffect(() => {
    if (!needsDailySchedule) return;
    const cached = scheduleCacheRef.current.get(simDate);
    if (cached) {
      setDailySchedule(cached);
      setScheduleError(null);
      setScheduleLoading(false);
      return;
    }

    const controller = new AbortController();
    setScheduleLoading(true);
    setScheduleError(null);

    fetchDailySchedule(simDate, controller.signal)
      .then((data) => {
        scheduleCacheRef.current.set(simDate, data);
        setDailySchedule(data);
        setScheduleError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setDailySchedule(null);
        setScheduleError(
          err instanceof Error
            ? `Schedule failed to load (${err.message}).`
            : 'Schedule failed to load.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setScheduleLoading(false);
        }
      });

    return () => controller.abort();
  }, [needsDailySchedule, simDate, scheduleRetryNonce]);

  // --- Smooth requestAnimationFrame simulation clock (1x, 10x, 60x, 120x, 360x; rolls over midnight cleanly) ---
  // Uses simTimeRef.current directly inside tick() so slider scrubs or shortcut jumps while playing are never overwritten.
  useEffect(() => {
    if (!timetableSimVisible || !simPlaying || scheduleLoading) return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastCommitTs = lastTs;

    const tick = (now: number) => {
      const dtSec = Math.min(0.25, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      let nextSec = simTimeRef.current + dtSec * simSpeed;

      if (nextSec >= 86400) {
        nextSec -= 86400;
        const nextDate = addDaysToIsoDate(simDateRef.current, 1);
        simDateRef.current = nextDate;
        setSimDate(nextDate);
        setSimActiveShortcut(null);
      }

      simTimeRef.current = nextSec;

      if (now - lastCommitTs >= 33) {
        lastCommitTs = now;
        setSimTimeSec(nextSec);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [timetableSimVisible, simPlaying, simSpeed, scheduleLoading]);

  // --- Public transport access: searchable places (Oldham Bus Station, Family Hubs, Youth venues, Transport stops) ---
  const accessPlaceOptions = useMemo(() => {
    const out: AccessPlaceOption[] = [DEFAULT_ACCESS_PLACE];
    const allOfferVenues = getFilteredExistingOfferVenues('all', '').venues;

    const familyHubs: AccessPlaceOption[] = [];
    const youthVenues: AccessPlaceOption[] = [];

    for (const entry of allOfferVenues) {
      const isFamilyHub =
        entry.venue.name.toLowerCase().includes('family hub') ||
        entry.offers.some((o) => o.provider.toLowerCase().includes('family hub'));
      const opt: AccessPlaceOption = {
        id: `offer:${entry.venue.venueId}`,
        label: entry.venue.name,
        subtitle: `${entry.venue.postcode} · ${entry.offers.length} ${
          entry.offers.length === 1 ? 'offer' : 'offers'
        }`,
        kind: isFamilyHub ? 'family_hub' : 'youth_venue',
        lat: entry.venue.position.lat,
        lng: entry.venue.position.lng,
      };
      if (isFamilyHub) familyHubs.push(opt);
      else youthVenues.push(opt);
    }

    familyHubs.sort((a, b) => a.label.localeCompare(b.label));
    youthVenues.sort((a, b) => a.label.localeCompare(b.label));
    const healthVenues: AccessPlaceOption[] = allMappedHealthVenues.map(makeHealthAccessOption);
    out.push(...familyHubs, ...youthVenues, ...healthVenues);

    if (transitDataset) {
      const tramStops = transitDataset.stops
        .filter((s) => s.mode === 'tram' && s.hasScheduledService)
        .sort((a, b) => a.name.localeCompare(b.name));
      const seenTramNames = new Set<string>();
      for (const s of tramStops) {
        if (seenTramNames.has(s.name)) continue;
        seenTramNames.add(s.name);
        out.push({
          id: `stop:${s.id}`,
          label: s.name,
          subtitle: `Metrolink · ${s.ward || 'Oldham'}`,
          kind: 'transport_stop',
          lat: s.lat,
          lng: s.lng,
        });
      }

      const busStops = transitDataset.stops
        .filter((s) => s.mode === 'bus' && s.hasScheduledService)
        .sort(
          (a, b) =>
            (b.services?.length ?? 0) - (a.services?.length ?? 0) ||
            a.name.localeCompare(b.name)
        );
      for (const s of busStops) {
        const svcCount = s.services?.length ?? 0;
        out.push({
          id: `stop:${s.id}`,
          label: s.indicator ? `${s.name} (${s.indicator})` : s.name,
          subtitle: `Bus stop · ${s.ward || 'Oldham'} · ${svcCount} ${
            svcCount === 1 ? 'service' : 'services'
          }`,
          kind: 'transport_stop',
          lat: s.lat,
          lng: s.lng,
        });
      }
    }

    return out;
  }, [transitDataset, allMappedHealthVenues, makeHealthAccessOption]);

  // --- Public transport access: compute travel-time heat map via server-side timetable router ---
  useEffect(() => {
    if (!publicTransportAccessVisible) return;
    const controller = new AbortController();
    setAccessLoading(true);
    setAccessError(null);
    setSelectedAccessCell(null);
    setSelectedAccessJourney(null);

    fetchAccessHeatmap(
      {
        place: accessPlace,
        direction: accessDirection,
        date: accessDate,
        departureTimeSec: accessDepartureTimeSec,
      },
      controller.signal
    )
      .then((data) => {
        setAccessHeatmap(data);
        setAccessError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setAccessHeatmap(null);
        setAccessError(
          err instanceof Error
            ? `Public transport access calculation failed (${err.message}).`
            : 'Public transport access calculation failed.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAccessLoading(false);
        }
      });

    return () => controller.abort();
  }, [
    publicTransportAccessVisible,
    accessPlace,
    accessDirection,
    accessDate,
    accessDepartureTimeSec,
  ]);

  const handleSelectAccessShortcut = useCallback(
    (shortcut: SimulationShortcutId) => {
      const target = getShortcutDateTime(
        shortcut,
        accessDate,
        transitDataset?.meta.timetableStartDate,
        transitDataset?.meta.timetableEndDate
      );
      setAccessDate(target.dateStr);
      setAccessDepartureTimeSec(target.timeSec);
      setAccessActiveShortcut(shortcut);
    },
    [accessDate, transitDataset]
  );

  const handleSelectAccessCell = useCallback(
    (cell: AccessHeatmapCell) => {
      setSelectedAccessCell(cell);
      setAccessJourneyLoading(true);
      setSelectedAccessJourney(null);
      if (isMobileViewport()) {
        openPanelOnTab('layers');
      }

      fetchAccessJourney({
        place: accessPlace,
        direction: accessDirection,
        date: accessDate,
        departureTimeSec: accessDepartureTimeSec,
        cellLat: cell.lat,
        cellLng: cell.lng,
      })
        .then((data) => {
          setSelectedAccessJourney(data);
        })
        .catch(() => {
          setSelectedAccessJourney(null);
        })
        .finally(() => {
          setAccessJourneyLoading(false);
        });
    },
    [accessPlace, accessDirection, accessDate, accessDepartureTimeSec, isMobileViewport, openPanelOnTab]
  );

  const handlePickAccessMapPoint = useCallback(
    (lat: number, lng: number) => {
      if (!isPointInOldham({ lat, lng })) {
        setOutsideNotice(true);
        if (noticeTimerRef.current !== null) {
          window.clearTimeout(noticeTimerRef.current);
        }
        noticeTimerRef.current = window.setTimeout(() => {
          setOutsideNotice(false);
        }, 2800);
        return;
      }
      let nearestWard = WARDS[0];
      let bestDist = Infinity;
      for (const w of WARDS) {
        const d = (w.center.lat - lat) ** 2 + (w.center.lng - lng) ** 2;
        if (d < bestDist) {
          bestDist = d;
          nearestWard = w;
        }
      }
      setAccessPickPointMode(false);
      setAccessPlace({
        id: `custom:${lat.toFixed(5)},${lng.toFixed(5)}`,
        label: `Map point (${nearestWard.wardName})`,
        subtitle: `${lat.toFixed(4)}, ${lng.toFixed(4)} · ${nearestWard.district} District`,
        kind: 'custom_map_point',
        lat,
        lng,
      });
      if (isMobileViewport()) {
        openPanelOnTab('layers');
      }
    },
    [isMobileViewport, openPanelOnTab]
  );

  // Fast point-in-ward-polygon lookup for Existing Offer venues (memoized once)
  const offerVenueWardById = useMemo(() => {
    const pointInRing = (lat: number, lng: number, ring: LatLngPoint[]): boolean => {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const yi = ring[i].lat;
        const xi = ring[i].lng;
        const yj = ring[j].lat;
        const xj = ring[j].lng;
        const intersects =
          yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
        if (intersects) inside = !inside;
      }
      return inside;
    };

    const map: Record<string, { wardCode: string; wardName: string; district: DistrictName }> = {};
    for (const entry of filteredExistingOffer.venues) {
      const { lat, lng } = entry.venue.position;
      let matched: { wardCode: string; wardName: string; district: DistrictName } | null = null;
      for (const w of WARDS) {
        if (w.paths.some((ring) => pointInRing(lat, lng, ring))) {
          matched = { wardCode: w.wardCode, wardName: w.wardName, district: w.district };
          break;
        }
      }
      if (!matched) {
        let best = WARDS[0];
        let bestD = Infinity;
        for (const w of WARDS) {
          const d = (w.center.lat - lat) ** 2 + (w.center.lng - lng) ** 2;
          if (d < bestD) {
            bestD = d;
            best = w;
          }
        }
        matched = { wardCode: best.wardCode, wardName: best.wardName, district: best.district };
      }
      map[entry.venue.venueId] = matched;
    }
    return map;
  }, [filteredExistingOffer.venues]);

  const hoveredEducationFsmMeta = useMemo(() => {
    if (!hoveredEducationPositionGroup || educationPinColorMode !== 'fsm' || !pupilProfileDataset) {
      return {
        pct: null as number | null,
        color: undefined as string | undefined,
        selectedColor: undefined as string | undefined,
        unavailable: false,
      };
    }
    let pct: number | null = null;
    for (const r of hoveredEducationPositionGroup.records) {
      if (r.urn) {
        const val = getFsmNumericPct(pupilProfileDataset.profilesByUrn[r.urn]);
        if (val !== null) {
          pct = val;
          break;
        }
      }
    }
    const band = getFsmBandForPct(pct);
    return {
      pct,
      color: band?.color,
      selectedColor: band?.selectedColor,
      unavailable: band === null,
    };
  }, [hoveredEducationPositionGroup, educationPinColorMode, pupilProfileDataset]);

  // Comprehensive multi-layer breakdown table for hovered OR selected ward/district (shown down the right side)
  const hoveredAreaInspectorData: HoveredAreaInspectorData | null = useMemo(() => {
    const activeKey = hoveredKey || selectedWardCode || selectedDistrict || '';
    if (!activeKey) return null;

    const inspectorMode: 'hover' | 'selected' = hoveredKey ? 'hover' : 'selected';
    const wardRec = WARDS_BY_CODE[activeKey] ?? null;
    const distRec = wardRec ? null : (DISTRICTS.find((d) => d.district === activeKey) ?? null);
    if (!wardRec && !distRec) return null;

    const areaKind: 'ward' | 'district' = wardRec ? 'ward' : 'district';
    const areaWardCodes = new Set<string>(
      wardRec ? [wardRec.wardCode] : (distRec?.wardCodes ?? [])
    );
    const areaWardNames = new Set<string>(
      wardRec ? [wardRec.wardName] : (distRec?.wardNames ?? [])
    );

    const rows: HoverInspectorMetricRow[] = [];

    // 1. Population (2025 modelled estimate or 2024 ONS)
    if (anyPopulationVisible) {
      if (activePopVintage === '2025') {
        const pop2025 = distRec
          ? (districtSummaries2025ByName[distRec.district] ?? null)
          : wardRec
            ? (wardSummaries2025ByCode[wardRec.wardCode] ?? null)
            : null;
        if (pop2025) {
          rows.push(
            buildPopulationHoverRow({
              count: pop2025.count,
              sharePct: pop2025.cohortSharePct,
              boroughSharePct: pop2025.cohortSharePct,
              vintageLabel: '2025 model',
              bandLabel: MODEL_2025_AGE_BAND_MAP[ageBand2025].label,
              sexLabel: '',
              is2025Model: true,
            })
          );
        }
      } else {
        const pop2024 = distRec
          ? (districtSummaries2024ByName[distRec.district] ?? null)
          : wardRec
            ? (wardSummaries2024ByCode[wardRec.wardCode] ?? null)
            : null;
        if (pop2024) {
          const sexLabel = sex !== 'all' ? (sex === 'female' ? 'Female' : 'Male') : '';
          const boroughSharePct =
            boroughSummary2024.count > 0
              ? (pop2024.count / boroughSummary2024.count) * 100
              : null;
          rows.push(
            buildPopulationHoverRow({
              count: pop2024.count,
              sharePct: pop2024.sharePct,
              boroughSharePct,
              vintageLabel: '2024 ONS',
              bandLabel: AGE_BAND_MAP[ageBand].label,
              sexLabel,
              is2025Model: false,
            })
          );
        }
      }
    }

    // 2. Deprivation (2025 IMD / IDACI)
    const activeDepWard =
      deprivationVisible && wardRec
        ? getWardDeprivationView(wardRec.wardCode, deprivationMeasure)
        : null;
    if (deprivationVisible) {
      if (activeDepWard) {
        rows.push(buildDeprivationWardHoverRow(activeDepWard, deprivationMeasure));
      } else if (distRec) {
        const wardDeps = distRec.wardCodes
          .map((code) => getWardDeprivationView(code, deprivationMeasure))
          .filter((d): d is WardDeprivationView => d !== null);
        if (wardDeps.length > 0) {
          const deciles = wardDeps.map((d) => d.englandDecile);
          const minDec = Math.min(...deciles);
          const maxDec = Math.max(...deciles);
          const mostDeprivedCount = wardDeps.filter((d) => d.englandDecile <= 2).length;
          const mostDeprivedPct = (mostDeprivedCount / wardDeps.length) * 100;
          rows.push({
            id: 'deprivation',
            label: `Deprivation (${DEPRIVATION_MEASURE_MAP[deprivationMeasure].shortLabel})`,
            context: `Deciles ${minDec}–${maxDec} across ${wardDeps.length} wards`,
            countValue: `${mostDeprivedCount}/${wardDeps.length}`,
            countSub: 'in top 20%',
            pctValue: `${mostDeprivedPct.toFixed(0)}%`,
            pctSub: 'deciles 1–2',
            pctColorClass: mostDeprivedCount > 0 ? 'text-rose-700' : 'text-slate-900',
            swatchHex: getDeprivationDecileColor(minDec),
          });
        }
      }
    }

    // 3. Ethnicity (Census 2021)
    if (ethnicityVisible) {
      const ethSummary = distRec
        ? (ethnicityDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (ethnicityWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      if (ethSummary) {
        rows.push(
          buildEthnicityHoverRow({
            summary: ethSummary,
            view: ethnicityView,
            group: ethnicityGroup,
            ageBand: ethnicityAgeBand,
          })
        );
      }
    }

    // 3b. Disability & SEND Prevalence (ONS Census 2021 TS038/RM073 + DfE Jan 2026 SEND/EHCP)
    if (disabilitySendVisible) {
      const disSummary = distRec
        ? (disabilityDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (disabilityWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      const sendSummary = distRec
        ? (sendDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (sendWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      const disSendRow = buildDisabilitySendHoverRow({
        domain: disabilitySendDomain,
        disabilitySummary: disSummary,
        sendSummary,
      });
      if (disSendRow) {
        rows.push(disSendRow);
      }
    }

    // 3c. Gender Profile (ONS Mid-2024 MYE)
    if (genderProfileVisible) {
      const gSummary = distRec
        ? (genderDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (genderWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      const gRow = buildGenderHoverRow(gSummary);
      if (gRow) rows.push(gRow);
    }

    // 3d. LGBTQ+ Estimates (ONS Census 2021 TS077/TS078)
    if (lgbtqVisible) {
      const lSummary = distRec
        ? (lgbtqDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (lgbtqWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      const lRow = buildLgbtqHoverRow(lSummary);
      if (lRow) rows.push(lRow);
    }

    // 3e. Free School Meals (DfE Jan 2026 SPC)
    if (fsmVisible) {
      const fSummary = distRec
        ? (fsmDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (fsmWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      const fRow = buildFsmHoverRow(fSummary);
      if (fRow) rows.push(fRow);
    }

    // 3f. Population Projections (ONS 2022-based SNPP)
    if (popProjectionsVisible) {
      const pSummary = distRec
        ? (popProjDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (popProjWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      const pRow = buildPopProjectionsHoverRow(pSummary);
      if (pRow) rows.push(pRow);
    }

    // 3g. Young Carers (ONS Census 2021 RM113)
    if (youngCarersVisible) {
      const ycSummary = distRec
        ? (youngCarersDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (youngCarersWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      const ycRow = buildYoungCarersHoverRow(ycSummary);
      if (ycRow) rows.push(ycRow);
    }

    // 3h. Parks & Open Spaces (Oldham Open Space Study 2022)
    if (parksOpenSpaceVisible) {
      const parksSummary = distRec
        ? (parksDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (parksWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      const parksRow = buildParksOpenSpaceHoverRow(parksSummary);
      if (parksRow) rows.push(parksRow);
    }

    // 3i. Oldham Libraries (Central + 11 district branches)
    if (librariesVisible) {
      const areaLibs = filteredLibraries.filter(
        (b) => areaWardCodes.has(b.wardCode) || areaWardNames.has(b.wardName)
      );
      rows.push(buildLibrariesHoverRow(areaLibs, filteredLibraries.length));
    }

    // 3j. Faith buildings (mapped places of worship across Oldham)
    if (faithBuildingsVisible) {
      const filteredFaith = filterMappedFaithBuildings({
        category: faithBuildingsCategory,
        historicalDistrict: faithBuildingsHistoricalDistrict,
      });
      const areaFaith = filteredFaith.filter(
        (site) => areaWardCodes.has(site.wardCode) || areaWardNames.has(site.wardName)
      );
      rows.push(buildFaithBuildingsHoverRow(areaFaith, filteredFaith.length));
    }

    // 4. Children in low-income families (DWP FYE 2025)
    if (lowIncomeVisible) {
      const lowIncSummary = distRec
        ? (lowIncomeDistrictSummariesByName[distRec.district] ?? null)
        : wardRec
          ? (lowIncomeWardSummariesByCode[wardRec.wardCode] ?? null)
          : null;
      if (lowIncSummary) {
        rows.push(
          buildLowIncomeHoverRow({
            summary: lowIncSummary,
            measure: lowIncomeMeasure,
          })
        );
      }
    }

    // 5. Education, Employment and Skills (sorted 1–8)
    // 5a. Ward NEET (16–17)
    const activeNeetEntry =
      neetVisible && educationPack && wardRec
        ? getNeetPeriodEntry(educationPack.neet.byWardCode[wardRec.wardCode], neetPeriod)
        : null;
    if (neetVisible && educationPack) {
      if (wardRec) {
        rows.push(
          buildNeetWardHoverRow({
            ratePct: activeNeetEntry?.ratePct ?? null,
            periodLabel: neetPeriod === 'june_2026' ? 'June 2026' : 'June 2024',
          })
        );
      } else if (distRec) {
        const rates = distRec.wardCodes
          .map((code) => getNeetPeriodEntry(educationPack.neet.byWardCode[code], neetPeriod)?.ratePct)
          .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
        if (rates.length > 0) {
          const minRate = Math.min(...rates);
          const maxRate = Math.max(...rates);
          rows.push({
            id: 'neet',
            label: 'Ward NEET (ages 16–17)',
            context: `${neetPeriod === 'june_2026' ? 'June 2026' : 'June 2024'} · Positive Steps`,
            countValue: `${rates.length} wards`,
            countSub: 'verified',
            pctValue: `${minRate.toFixed(1)}–${maxRate.toFixed(1)}%`,
            pctSub: 'ward range',
            pctColorClass: 'text-indigo-700',
            swatchHex: getNeetBandStyle(maxRate).fill,
          });
        }
      }
    }

    // 5b. Participation in education and training (Partial evidence · college & school rolls)
    if (participationVisible) {
      const partSummary = getParticipationAreaSummary({
        wardCodes: areaWardCodes,
        districtName: distRec?.district ?? null,
        areaLabel: wardRec ? wardRec.wardName : (distRec?.district ?? ''),
      });
      rows.push(buildParticipationHoverRow(partSummary));
    }

    // 5c. School attendance
    if (schoolAttendanceVisible) {
      const attSummary = distRec
        ? schoolAttendanceSummaries.byDistrict[distRec.district]
        : wardRec
          ? schoolAttendanceSummaries.byWardCode[wardRec.wardCode]
          : null;
      const attRow = buildSchoolAttendanceHoverRow(
        attSummary,
        schoolAttendancePeriod,
        schoolAttendancePhase
      );
      if (attRow) rows.push(attRow);
    }

    // 5d. Persistent absence
    if (persistentAbsenceVisible) {
      const paSummary = distRec
        ? persistentAbsenceSummaries.byDistrict[distRec.district]
        : wardRec
          ? persistentAbsenceSummaries.byWardCode[wardRec.wardCode]
          : null;
      const paRow = buildPersistentAbsenceHoverRow(
        paSummary,
        persistentAbsencePeriod,
        persistentAbsencePhase
      );
      if (paRow) rows.push(paRow);
    }

    // 5e. Suspensions & exclusions
    if (exclusionsVisible && educationPack) {
      let matchedSchools = 0;
      let totalSusp = 0;
      let totalPerm = 0;
      let boroughSusp = 0;
      for (const r of EDUCATION_PLACES) {
        if (!r.urn) continue;
        const m = getSchoolExclusionsForPeriod(
          educationPack.schoolsByUrn[r.urn],
          exclusionsPeriod
        );
        if (!m) continue;
        if (m.suspensions.value !== null) boroughSusp += m.suspensions.value;
        const inArea =
          areaWardNames.has(r.ward) || (distRec !== null && r.district === distRec.district);
        if (!inArea) continue;
        matchedSchools += 1;
        if (m.suspensions.value !== null) totalSusp += m.suspensions.value;
        if (m.permExclusions.value !== null) totalPerm += m.permExclusions.value;
      }
      const suspSharePct = boroughSusp > 0 ? (totalSusp / boroughSusp) * 100 : 0;
      rows.push({
        id: 'exclusions',
        label: 'Suspensions & exclusions',
        context: `${formatExclusionsPeriodShort(exclusionsPeriod)} · ${matchedSchools} schools`,
        countValue: matchedSchools > 0 ? formatCount(totalSusp) : '0',
        countSub: matchedSchools > 0 ? `${formatCount(totalPerm)} perm` : 'no records',
        pctValue: matchedSchools > 0 && boroughSusp > 0 ? `${suspSharePct.toFixed(1)}%` : '—',
        pctSub: 'of Oldham',
        pctColorClass: totalSusp > 0 ? 'text-rose-700' : 'text-slate-400',
        swatchHex: '#be123c',
      });
    }

    // 5f. Ward attainment (Oldham JSNA pp. 6–7)
    if (wardAttainmentVisible) {
      const waSummary = distRec
        ? wardAttainmentSummaries.byDistrict[distRec.district]
        : wardRec
          ? wardAttainmentSummaries.byWardCode[wardRec.wardCode]
          : null;
      if (waSummary) {
        rows.push(
          buildWardAttainmentHoverRow({
            summary: waSummary,
            measure: wardAttainmentMeasure,
            scale: wardAttainmentScale,
          })
        );
      }
    }

    // 5f-b. Apprenticeship take-up (DfE ILR & ONS Explore Local Statistics, E08000004)
    if (apprenticeshipVisible) {
      rows.push(buildApprenticeshipHoverRow());
    }

    // 5g. Youth unemployment aged 18–24 (Nomis May 2026 via Oldham JSNA)
    if (youthUnemploymentVisible) {
      const yuSummary = distRec
        ? youthUnemploymentSummaries.byDistrict[distRec.district]
        : wardRec
          ? youthUnemploymentSummaries.byWardCode[wardRec.wardCode]
          : null;
      if (yuSummary) {
        rows.push(
          buildYouthUnemploymentHoverRow({
            summary: yuSummary,
            scale: youthUnemploymentScale,
          })
        );
      }
    }

    // 5h. Destination measures (Partial evidence · FFP p.55 & p.57 Positive Steps NEET service)
    if (destinationMeasuresVisible) {
      const destDistrict = distRec ? distRec.district : wardRec?.district ?? null;
      if (destDistrict) {
        rows.push(buildDestinationMeasuresHoverRow(destDistrict));
      }
    }

    // 5i-0. CAMHS waiting times under Health & Wellbeing (Partial evidence – substantial data obtained)
    if (camhsVisible) {
      rows.push(buildCamhsWaitingTimesHoverRow());
    }

    // 5i. Obesity (Reception & Year 6) under Health & Wellbeing (Partial evidence · R031 FFP pp.50–54)
    if (obesityVisible) {
      rows.push(
        buildObesityHoverRow({
          stage: obesityStage,
          wardCode: wardRec?.wardCode,
        })
      );
    }

    // 6. Existing youth & family offer (filtered)
    if (existingOfferVisible) {
      let venueCount = 0;
      let offerCount = 0;
      for (const entry of filteredExistingOffer.venues) {
        const loc = offerVenueWardById[entry.venue.venueId];
        if (loc && areaWardCodes.has(loc.wardCode)) {
          venueCount += 1;
          offerCount += entry.offers.length;
        }
      }
      const totalVenues = filteredExistingOffer.venues.length;
      const sharePct = totalVenues > 0 ? (venueCount / totalVenues) * 100 : 0;
      const offerFilterParts: string[] = [];
      if (existingOfferSelectedGroups.length > 0) {
        offerFilterParts.push(`Groups: ${existingOfferSelectedGroups.join(', ')}`);
      } else if (existingOfferPillar !== 'all') {
        const pillarMeta = OFFER_DCMS_PILLARS.find((p) => p.id === existingOfferPillar);
        if (pillarMeta) offerFilterParts.push(pillarMeta.shortLabel);
      }
      if (existingOfferCategory !== 'all') {
        offerFilterParts.push(existingOfferCategory);
      }
      rows.push({
        id: 'existing-offer',
        label: 'Existing youth & family offer',
        context:
          offerFilterParts.length > 0
            ? offerFilterParts.join(' · ')
            : 'Filtered mapped venues in area',
        countValue: `${venueCount}`,
        countSub: `${offerCount} ${offerCount === 1 ? 'offer' : 'offers'}`,
        pctValue: totalVenues > 0 ? `${sharePct.toFixed(0)}%` : '—',
        pctSub: 'of Oldham',
        pctColorClass: venueCount > 0 ? 'text-blue-700' : 'text-slate-400',
        swatchHex: '#1d4ed8',
      });
    }

    // 6b. HAF (Holiday Activities & Food) 2026 venue register
    if (hafProvisionVisible) {
      let areaTotal = 0;
      let areaWinter = 0;
      for (const offer of filteredHafOffers) {
        if (areaWardCodes.has(offer.wardCode)) {
          areaTotal += 1;
          if (offer.evidenceStatusId === 'winter_2026_confirmed') {
            areaWinter += 1;
          }
        }
      }
      const totalFiltered = filteredHafOffers.length;
      const sharePct = totalFiltered > 0 ? (areaTotal / totalFiltered) * 100 : 0;
      rows.push({
        id: 'haf-provision',
        label: 'HAF (Holiday Activities & Food)',
        context:
          areaWinter > 0
            ? `${areaWinter} confirmed Winter 2026 in area`
            : 'Mapped HAF venues in area (2026 register)',
        countValue: `${areaTotal}`,
        countSub: areaTotal === 1 ? 'venue' : 'venues',
        pctValue: totalFiltered > 0 ? `${sharePct.toFixed(0)}%` : '—',
        pctSub: 'of Oldham',
        pctColorClass: areaTotal > 0 ? 'text-orange-700' : 'text-slate-400',
        swatchHex: '#ea580c',
      });
    }

    // 7. Health services (filtered)
    if (healthServicesVisible) {
      let venueCount = 0;
      let clinicCount = 0;
      for (const hv of filteredHealthData.venues) {
        if (areaWardCodes.has(hv.venue.wardCode) || areaWardNames.has(hv.venue.wardName)) {
          venueCount += 1;
          clinicCount += hv.patientFacingServices.length;
        }
      }
      const totalClinics = filteredHealthData.totalMappedServices;
      const sharePct = totalClinics > 0 ? (clinicCount / totalClinics) * 100 : 0;
      rows.push({
        id: 'health-services',
        label: 'Health services',
        context:
          healthCategoryFilter === 'all'
            ? 'Patient-facing sites (location only)'
            : `${HEALTH_CATEGORY_META[healthCategoryFilter].shortLabel} (location only)`,
        countValue: `${clinicCount}`,
        countSub: `${venueCount} ${venueCount === 1 ? 'venue' : 'venues'}`,
        pctValue: totalClinics > 0 ? `${sharePct.toFixed(0)}%` : '—',
        pctSub: 'of filtered',
        pctColorClass: clinicCount > 0 ? 'text-sky-700' : 'text-slate-400',
        swatchHex: '#0284c7',
      });
    }

    // 8. Education & learning places / Pupils
    if (educationPlacesVisible || educationCoverageVisible || pupilsHeatmapVisible) {
      const areaPlaces = filteredEducation.records.filter(
        (r) => areaWardNames.has(r.ward) || (distRec !== null && r.district === distRec.district)
      );
      let fsmSum = 0;
      let fsmCount = 0;
      let pupilHeadcount = 0;
      let pupilSchools = 0;
      if (pupilProfileDataset) {
        for (const r of areaPlaces) {
          if (r.urn) {
            const prof = pupilProfileDataset.profilesByUrn[r.urn];
            if (prof) {
              if (prof.headcount.value !== null) {
                pupilHeadcount += prof.headcount.value;
                pupilSchools += 1;
              }
              const pct = getFsmNumericPct(prof);
              if (pct !== null) {
                fsmSum += pct;
                fsmCount += 1;
              }
            }
          }
        }
      }
      const totalFilteredPlaces = filteredEducation.records.length;
      const placeSharePct =
        totalFilteredPlaces > 0 ? (areaPlaces.length / totalFilteredPlaces) * 100 : 0;
      rows.push({
        id: 'education-places',
        label: pupilsHeatmapVisible ? 'Education places & Pupils' : 'Education & learning',
        context:
          educationCategory === 'all'
            ? pupilSchools > 0
              ? `${formatCount(pupilHeadcount)} pupils across ${pupilSchools} DfE schools`
              : 'Filtered sites located in area'
            : `Filter: ${educationCategory}`,
        countValue: `${areaPlaces.length}`,
        countSub: areaPlaces.length === 1 ? 'place' : 'places',
        pctValue:
          educationPinColorMode === 'fsm' && fsmCount > 0
            ? `${(fsmSum / fsmCount).toFixed(1)}%`
            : totalFilteredPlaces > 0
              ? `${placeSharePct.toFixed(0)}%`
              : '—',
        pctSub:
          educationPinColorMode === 'fsm' && fsmCount > 0 ? 'avg FSM' : 'of filtered',
        pctColorClass: areaPlaces.length > 0 ? 'text-teal-700' : 'text-slate-400',
        swatchHex: '#0f766e',
      });
    }

    // 10. Weekly activities & sessions
    if (activitiesAccessVisible) {
      const { routableSessions } = buildRoutableSessionsForDate({
        date: activitiesDate,
        ageFilter: activitiesAgeFilter,
        includeSendAgeExtension: activitiesSendExt,
        audienceFilter: activitiesAudience,
        categoryFilter: activitiesCategory,
        wardOrDistrictFilter: activitiesWardOrDistrict,
        costFilter: activitiesCost,
        accessModeFilter: activitiesAccessMode,
        timeOfDayFilter: activitiesTimeOfDay,
        eligibilitySearch: activitiesEligibilitySearch,
      });
      const venueIds = new Set<string>();
      let sessionCount = 0;
      for (const s of routableSessions) {
        const v = ACTIVITY_VENUE_BY_ID.get(s.venueId);
        if (v && (areaWardCodes.has(v.wardCode) || areaWardNames.has(v.wardName))) {
          sessionCount += 1;
          venueIds.add(v.venueId);
        }
      }
      const totalSessions = routableSessions.length;
      const sharePct = totalSessions > 0 ? (sessionCount / totalSessions) * 100 : 0;
      rows.push({
        id: 'activities-weekly',
        label: 'Weekly activities & sessions',
        context: `${activitiesDate} · Matching current filters`,
        countValue: `${sessionCount}`,
        countSub: `${venueIds.size} ${venueIds.size === 1 ? 'venue' : 'venues'}`,
        pctValue: totalSessions > 0 ? `${sharePct.toFixed(0)}%` : '—',
        pctSub: 'of filtered',
        pctColorClass: sessionCount > 0 ? 'text-emerald-700' : 'text-slate-400',
        swatchHex: '#059669',
      });
    }

    // 11. Activity access gap map
    if (activityGapMapVisible && activityGapMap) {
      const wardSums = activityGapMap.wardSummaries.filter(
        (w) => areaWardCodes.has(w.wardCode) || areaWardNames.has(w.wardName)
      );
      const totalCells = wardSums.reduce((acc, w) => acc + w.totalCells, 0);
      const bothCells = wardSums.reduce((acc, w) => acc + w.bothDirectionsCells, 0);
      const outwardOnly = wardSums.reduce((acc, w) => acc + w.outwardOnlyCells, 0);
      if (totalCells > 0) {
        const pct = (bothCells / totalCells) * 100;
        rows.push({
          id: 'activity-gap-map',
          label: 'Activity access gap map',
          context: `Within ${activityGapMap.maxTravelMin} min · Both-way timetable est.`,
          countValue: `${bothCells}/${totalCells}`,
          countSub: outwardOnly > 0 ? `+${outwardOnly} out-only` : '250 m cells',
          pctValue: `${pct.toFixed(0)}%`,
          pctSub: 'both ways',
          pctColorClass:
            pct >= 70 ? 'text-emerald-700' : pct >= 35 ? 'text-amber-700' : 'text-rose-700',
          swatchHex: pct >= 70 ? '#059669' : pct >= 35 ? '#f59e0b' : '#dc2626',
        });
      }
    }

    // 12. Public transport access (travel-time heat map)
    if (publicTransportAccessVisible && accessHeatmap) {
      const areaCells = accessHeatmap.cells.filter((c) => areaWardNames.has(c.wardName));
      const reachable = areaCells
        .filter((c) => c.totalSec >= 0)
        .map((c) => c.totalSec)
        .sort((a, b) => a - b);
      if (areaCells.length > 0) {
        const medianSec =
          reachable.length > 0 ? reachable[Math.floor(reachable.length / 2)] : -1;
        const reachPct = (reachable.length / areaCells.length) * 100;
        rows.push({
          id: 'transport-access',
          label: 'Public transport access',
          context: `${accessDirection === 'getting_home' ? 'From' : 'To'} ${accessPlace.label} · timetable est.`,
          countValue: medianSec >= 0 ? formatDurationMin(medianSec) : 'No route',
          countSub: `${reachable.length}/${areaCells.length} cells`,
          pctValue: `${reachPct.toFixed(0)}%`,
          pctSub: 'within 90m',
          pctColorClass: medianSec >= 0 ? 'text-teal-700' : 'text-slate-400',
          swatchHex: '#0d9488',
        });
      }
    }

    // 13. Bus & Metrolink stops
    if ((busStopsVisible || tramStopsVisible) && transitDataset) {
      let busCount = 0;
      let tramCount = 0;
      let boroughEligibleStops = 0;
      for (const s of filteredTransitStops) {
        const included = (s.mode === 'tram' && tramStopsVisible) || (s.mode !== 'tram' && busStopsVisible);
        if (!included) continue;
        boroughEligibleStops += 1;
        if (s.ward && areaWardNames.has(s.ward)) {
          if (s.mode === 'tram') tramCount += 1;
          else busCount += 1;
        }
      }
      const areaStops = busCount + tramCount;
      const sharePct = boroughEligibleStops > 0 ? (areaStops / boroughEligibleStops) * 100 : 0;
      const splitParts: string[] = [];
      if (busStopsVisible) splitParts.push(`${busCount} bus`);
      if (tramStopsVisible) splitParts.push(`${tramCount} tram`);
      rows.push({
        id: 'transit-stops',
        label: 'Public transport stops',
        context: 'Filtered active stops in area',
        countValue: formatCount(areaStops),
        countSub: splitParts.join(' · '),
        pctValue: boroughEligibleStops > 0 ? `${sharePct.toFixed(1)}%` : '—',
        pctSub: 'of Oldham',
        pctColorClass: areaStops > 0 ? 'text-sky-700' : 'text-slate-400',
        swatchHex: '#0284c7',
      });
    }

    // 14. Asylum support venues
    if (asylumVisible) {
      const venuesInArea = ASYLUM_SUPPORT_VENUES.filter(
        (v) => areaWardCodes.has(v.wardCode) || areaWardNames.has(v.wardName)
      ).length;
      const sharePct =
        ASYLUM_SUPPORT_VENUES.length > 0
          ? (venuesInArea / ASYLUM_SUPPORT_VENUES.length) * 100
          : 0;
      rows.push({
        id: 'asylum-venues',
        label: 'Asylum support venues',
        context: `Mapped sites (${OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL} total & 25 UASC are borough-wide)`,
        countValue: `${venuesInArea}`,
        countSub: venuesInArea === 1 ? 'venue' : 'venues',
        pctValue: ASYLUM_SUPPORT_VENUES.length > 0 ? `${sharePct.toFixed(0)}%` : '—',
        pctSub: 'of mapped',
        pctColorClass: venuesInArea > 0 ? 'text-amber-700' : 'text-slate-400',
        swatchHex: '#d97706',
      });
    }

    // Header swatch matching the active polygon shading
    let headerSwatchHex: string | null = null;
    if (activeNeetEntry && (polygonShadingMode === 'neet' || publicTransportAccessVisible)) {
      headerSwatchHex = getNeetBandStyle(activeNeetEntry.ratePct).fill;
    } else if (activeDepWard && polygonShadingMode === 'deprivation') {
      headerSwatchHex = getDeprivationDecileColor(activeDepWard.englandDecile);
    } else if (distRec && polygonShadingMode === 'districts') {
      headerSwatchHex = getDistrictSwatchHex(distRec.district);
    } else if (wardRec && polygonShadingMode === 'districts') {
      headerSwatchHex = getDistrictSwatchHex(wardRec.district);
    } else if (polygonShadingMode === 'schoolAttendance') {
      const attS = distRec
        ? schoolAttendanceSummaries.byDistrict[distRec.district]
        : wardRec
          ? schoolAttendanceSummaries.byWardCode[wardRec.wardCode]
          : null;
      headerSwatchHex = getAttendanceBandColor(attS?.attendancePct).fill;
    } else if (polygonShadingMode === 'wardAttainment') {
      const waS = distRec
        ? wardAttainmentSummaries.byDistrict[distRec.district]
        : wardRec
          ? wardAttainmentSummaries.byWardCode[wardRec.wardCode]
          : null;
      headerSwatchHex = waS ? wardAttainmentScale.getColor(waS.activeValue) : null;
    } else if (polygonShadingMode === 'youthUnemployment') {
      const yuS = distRec
        ? youthUnemploymentSummaries.byDistrict[distRec.district]
        : wardRec
          ? youthUnemploymentSummaries.byWardCode[wardRec.wardCode]
          : null;
      headerSwatchHex = yuS ? youthUnemploymentScale.getColor(yuS.activeValue) : null;
    } else if (polygonShadingMode === 'destinationMeasures') {
      const destDistrict = distRec ? distRec.district : wardRec?.district ?? null;
      headerSwatchHex = destDistrict
        ? FFP_NEET_DISTRICT_SHARES[destDistrict].fillHex
        : null;
    }

    return {
      mode: inspectorMode,
      areaKind,
      title: wardRec ? wardRec.wardName : `${distRec!.district} District`,
      subtitle: wardRec
        ? `${wardRec.district} District · ${wardRec.wardCode}`
        : `${distRec!.wardNames.length} wards: ${distRec!.wardNames.join(', ')}`,
      headerSwatchHex,
      rows,
      footerHint:
        inspectorMode === 'selected'
          ? 'Hover another area to compare, or click × to dismiss'
          : `Click this ${areaKind} to keep open & scroll`,
    };
  }, [
    hoveredKey,
    selectedWardCode,
    selectedDistrict,
    anyPopulationVisible,
    activePopVintage,
    districtSummaries2025ByName,
    wardSummaries2025ByCode,
    districtSummaries2024ByName,
    wardSummaries2024ByCode,
    boroughSummary2024.count,
    ageBand2025,
    ageBand,
    sex,
    deprivationVisible,
    deprivationMeasure,
    ethnicityVisible,
    ethnicityDistrictSummariesByName,
    ethnicityWardSummariesByCode,
    ethnicityView,
    ethnicityGroup,
    ethnicityAgeBand,
    disabilitySendVisible,
    disabilitySendDomain,
    disabilityDistrictSummariesByName,
    disabilityWardSummariesByCode,
    sendDistrictSummariesByName,
    sendWardSummariesByCode,
    genderProfileVisible,
    genderDistrictSummariesByName,
    genderWardSummariesByCode,
    lgbtqVisible,
    lgbtqDistrictSummariesByName,
    lgbtqWardSummariesByCode,
    fsmVisible,
    fsmDistrictSummariesByName,
    fsmWardSummariesByCode,
    popProjectionsVisible,
    popProjDistrictSummariesByName,
    popProjWardSummariesByCode,
    youngCarersVisible,
    youngCarersDistrictSummariesByName,
    youngCarersWardSummariesByCode,
    parksOpenSpaceVisible,
    parksDistrictSummariesByName,
    parksWardSummariesByCode,
    librariesVisible,
    filteredLibraries,
    faithBuildingsVisible,
    faithBuildingsCategory,
    faithBuildingsHistoricalDistrict,
    lowIncomeVisible,
    lowIncomeDistrictSummariesByName,
    lowIncomeWardSummariesByCode,
    lowIncomeMeasure,
    neetVisible,
    participationVisible,
    educationPack,
    neetPeriod,
    existingOfferVisible,
    filteredExistingOffer.venues,
    offerVenueWardById,
    existingOfferSelectedGroups,
    existingOfferPillar,
    existingOfferCategory,
    hafProvisionVisible,
    filteredHafOffers,
    healthServicesVisible,
    filteredHealthData.venues,
    filteredHealthData.totalMappedServices,
    healthCategoryFilter,
    educationPlacesVisible,
    educationCoverageVisible,
    pupilsHeatmapVisible,
    filteredEducation.records,
    educationCategory,
    educationPinColorMode,
    pupilProfileDataset,
    exclusionsVisible,
    exclusionsPeriod,
    schoolAttendanceVisible,
    schoolAttendanceSummaries,
    schoolAttendancePeriod,
    schoolAttendancePhase,
    persistentAbsenceVisible,
    persistentAbsenceSummaries,
    persistentAbsencePeriod,
    persistentAbsencePhase,
    wardAttainmentVisible,
    wardAttainmentSummaries,
    wardAttainmentMeasure,
    wardAttainmentScale,
    apprenticeshipVisible,
    youthUnemploymentVisible,
    youthUnemploymentSummaries,
    youthUnemploymentScale,
    destinationMeasuresVisible,
    camhsVisible,
    obesityVisible,
    obesityStage,
    activitiesAccessVisible,
    activitiesDate,
    activitiesAgeFilter,
    activitiesSendExt,
    activitiesAudience,
    activitiesCategory,
    activitiesWardOrDistrict,
    activitiesCost,
    activitiesAccessMode,
    activitiesTimeOfDay,
    activitiesEligibilitySearch,
    activityGapMapVisible,
    activityGapMap,
    publicTransportAccessVisible,
    accessHeatmap,
    accessPlace.label,
    accessDirection,
    busStopsVisible,
    tramStopsVisible,
    transitDataset,
    filteredTransitStops,
    asylumVisible,
    polygonShadingMode,
  ]);

  // --- Active simulated vehicles at the current UK timestamp ---
  const activeSimVehicles = useMemo(() => {
    if (!timetableSimVisible || !dailySchedule) return [] as SimulatedVehicleState[];
    const list: SimulatedVehicleState[] = [];
    for (const trip of dailySchedule.trips) {
      if (simFilterServiceId && trip.serviceId !== simFilterServiceId) continue;
      if (simTimeSec < trip.startSec || simTimeSec > trip.endSec) continue;
      const variant = transitVariantsById[trip.variantId];
      const geom = variantGeomById[trip.variantId];
      if (!variant || !geom) continue;
      const evaluated = evaluateTripAtTime(trip, variant, geom, simTimeSec);
      if (evaluated) {
        list.push(evaluated);
      }
    }
    return list;
  }, [
    timetableSimVisible,
    dailySchedule,
    simFilterServiceId,
    simTimeSec,
    transitVariantsById,
    variantGeomById,
  ]);

  const activeSimBusCount = useMemo(
    () => activeSimVehicles.filter((v) => v.mode === 'bus').length,
    [activeSimVehicles]
  );

  const activeSimTramCount = useMemo(
    () => activeSimVehicles.filter((v) => v.mode === 'tram').length,
    [activeSimVehicles]
  );

  const selectedSimVehicle = useMemo(
    () =>
      selectedSimTripId
        ? (activeSimVehicles.find((v) => v.tripId === selectedSimTripId) ?? null)
        : null,
    [selectedSimTripId, activeSimVehicles]
  );

  const hoveredSimVehicle = useMemo(
    () =>
      hoveredSimTripId
        ? (activeSimVehicles.find((v) => v.tripId === hoveredSimTripId) ?? null)
        : null,
    [hoveredSimTripId, activeSimVehicles]
  );

  // Follow selected vehicle smoothly across the map while enabled
  useEffect(() => {
    if (!followSelectedVehicle || !selectedSimVehicle) return;
    const now = performance.now();
    if (now - lastFollowPanMsRef.current < 380) return;
    lastFollowPanMsRef.current = now;
    mapCameraRef.current?.panTo({
      lat: selectedSimVehicle.lat,
      lng: selectedSimVehicle.lng,
    });
  }, [followSelectedVehicle, selectedSimVehicle]);

  // Services available in the simulation filter dropdown (sorted: Metrolink first, then numeric bus routes)
  const simAvailableServices = useMemo(() => {
    if (!transitDataset) return [] as TransitServiceRecord[];
    return [...transitDataset.services].sort((a, b) => {
      if (a.mode !== b.mode) return a.mode === 'tram' ? -1 : 1;
      return a.serviceCode.localeCompare(b.serviceCode, 'en', { numeric: true });
    });
  }, [transitDataset]);

  // Nearby stops & next scheduled departures for the currently selected youth venue
  const simTimeMinuteQuantized = Math.floor(simTimeSec / 60) * 60;
  const nearbyStopDeparturesForSelectedVenue = useMemo(() => {
    if (!selectedOfferVenueWithOffers || !transitDataset || !dailySchedule) {
      return [];
    }
    return computeNearbyStopDepartures(
      selectedOfferVenueWithOffers.venue.position,
      transitDataset.stops,
      dailySchedule.trips,
      transitVariantsById,
      simTimeMinuteQuantized
    );
  }, [
    selectedOfferVenueWithOffers,
    transitDataset,
    dailySchedule,
    transitVariantsById,
    simTimeMinuteQuantized,
  ]);

  const departuresTimeLabel = useMemo(
    () =>
      `${formatUkDateShort(simDate)} · ${formatSimTime(simTimeMinuteQuantized)} ${getUkTimezoneAbbr(simDate)}`,
    [simDate, simTimeMinuteQuantized]
  );

  const handleChangeSimDate = useCallback((nextDate: string) => {
    simDateRef.current = nextDate;
    setSimDate(nextDate);
    setSimActiveShortcut(null);
    setSelectedSimTripId('');
    setFollowSelectedVehicle(false);
  }, []);

  const handleChangeSimTimeSec = useCallback((nextSec: number) => {
    simTimeRef.current = nextSec;
    setSimTimeSec(nextSec);
    setSimActiveShortcut(null);
  }, []);

  const handleSelectSimShortcut = useCallback(
    (shortcut: SimulationShortcutId) => {
      const target = getShortcutDateTime(
        shortcut,
        simDate,
        transitDataset?.meta.timetableStartDate,
        transitDataset?.meta.timetableEndDate
      );
      simDateRef.current = target.dateStr;
      simTimeRef.current = target.timeSec;
      setSimDate(target.dateStr);
      setSimTimeSec(target.timeSec);
      setSimActiveShortcut(shortcut);
      setSelectedSimTripId('');
      setFollowSelectedVehicle(false);
    },
    [simDate, transitDataset]
  );

  const handleFilterSimulationToService = useCallback(
    (serviceId: string) => {
      setSimFilterServiceId(serviceId);
      setSelectedSimTripId('');
      setFollowSelectedVehicle(false);
      if (serviceId && !timetableSimVisible) {
        setPrefs((prev) => ({ ...prev, timetableSimVisible: true }));
        setSimPlaying(true);
      }
      if (serviceId) {
        const svc = transitServicesById[serviceId];
        if (svc && svc.variants[0]) {
          fitVariantBounds(svc.variants[0], false);
        }
      }
    },
    [timetableSimVisible, transitServicesById, fitVariantBounds]
  );

  const handleShowSelectedVehicleRoute = useCallback(
    (vehicle: SimulatedVehicleState) => {
      handleSelectTransitRouteVariant(vehicle.serviceId, vehicle.variantId, true);
    },
    [handleSelectTransitRouteVariant]
  );

  const simFilteredService = simFilterServiceId
    ? (transitServicesById[simFilterServiceId] ?? null)
    : null;
  const effectiveBusRoutesVisible =
    busRoutesVisible || Boolean(timetableSimVisible && simFilteredService?.mode === 'bus');
  const effectiveTramRoutesVisible =
    tramRoutesVisible || Boolean(timetableSimVisible && simFilteredService?.mode === 'tram');
  const effectiveFilteredBusServices = useMemo(() => {
    if (timetableSimVisible && simFilteredService?.mode === 'bus' && !busRoutesVisible) {
      return [simFilteredService];
    }
    return filteredBusServices;
  }, [timetableSimVisible, simFilteredService, busRoutesVisible, filteredBusServices]);
  const effectiveFilteredTramServices = useMemo(() => {
    if (timetableSimVisible && simFilteredService?.mode === 'tram' && !tramRoutesVisible) {
      return [simFilteredService];
    }
    return filteredTramServices;
  }, [timetableSimVisible, simFilteredService, tramRoutesVisible, filteredTramServices]);
  const effectiveSelectedRouteVariant = useMemo(() => {
    if (selectedTransitVariant) return selectedTransitVariant;
    if (timetableSimVisible && selectedSimVehicle) {
      return transitVariantsById[selectedSimVehicle.variantId] ?? null;
    }
    return null;
  }, [selectedTransitVariant, timetableSimVisible, selectedSimVehicle, transitVariantsById]);

  const selectedVenue = selectedVenueId ? (ASYLUM_VENUES_BY_ID[selectedVenueId] ?? null) : null;
  const hoveredVenue =
    asylumVisible && hoveredVenueId ? (ASYLUM_VENUES_BY_ID[hoveredVenueId] ?? null) : null;

  // 2024 ONS filter updaters
  const handleChangeGeography2024 = useCallback(
    (next: GeographyMode) => {
      setHoveredKey(null);
      setPrefs((prev) => (prev.geography === next ? prev : { ...prev, geography: next }));
      if (next === 'wards') {
        setSelectedDistrict('');
      } else if (selectedWardCode && WARDS_BY_CODE[selectedWardCode]) {
        setSelectedDistrict(WARDS_BY_CODE[selectedWardCode].district);
        setSelectedWardCode('');
      }
    },
    [selectedWardCode]
  );

  const handleChangeAgeBand2024 = useCallback((next: AgeBandId) => {
    setPrefs((prev) => ({ ...prev, ageBand: next }));
  }, []);

  const handleChangeSex2024 = useCallback((next: SexFilter) => {
    setPrefs((prev) => ({ ...prev, sex: next }));
  }, []);

  const handleChangeMetric2024 = useCallback((next: MetricMode) => {
    setPrefs((prev) => ({ ...prev, metric: next }));
  }, []);

  // 2025 Model filter updaters (saved independently of 2024 filters)
  const handleChangeGeography2025 = useCallback(
    (next: GeographyMode) => {
      setHoveredKey(null);
      setPrefs((prev) =>
        prev.geography2025 === next ? prev : { ...prev, geography2025: next }
      );
      if (next === 'wards') {
        setSelectedDistrict('');
      } else if (selectedWardCode && WARDS_BY_CODE[selectedWardCode]) {
        setSelectedDistrict(WARDS_BY_CODE[selectedWardCode].district);
        setSelectedWardCode('');
      }
    },
    [selectedWardCode]
  );

  const handleChangeAgeBand2025 = useCallback((next: Model2025AgeBandId) => {
    setPrefs((prev) => ({ ...prev, ageBand2025: next }));
  }, []);

  const handleChangeMetric2025 = useCallback((next: MetricMode) => {
    setPrefs((prev) => ({ ...prev, metric2025: next }));
  }, []);

  const handleChangeDeprivationMeasure = useCallback((next: DeprivationMeasureId) => {
    setPrefs((prev) => ({ ...prev, deprivationMeasure: next }));
  }, []);

  const handleChangeDeprivationThreshold = useCallback((next: DeprivationThresholdId) => {
    setPrefs((prev) => ({ ...prev, deprivationThreshold: next }));
  }, []);

  // Ethnicity (Census 2021) filter updaters
  const handleChangeEthnicityView = useCallback((next: EthnicityMapView) => {
    setPrefs((prev) => ({ ...prev, ethnicityView: next }));
    setLastActivatedFillLayer('ethnicity');
  }, []);

  const handleChangeEthnicityGroup = useCallback((next: EthnicityGroupId) => {
    setPrefs((prev) => ({ ...prev, ethnicityGroup: next }));
  }, []);

  const handleChangeEthnicityAgeBand = useCallback((next: EthnicityAgeBandId) => {
    setPrefs((prev) => ({ ...prev, ethnicityAgeBand: next }));
  }, []);

  const handleChangeEthnicitySex = useCallback((next: SexFilter) => {
    setPrefs((prev) => ({ ...prev, ethnicitySex: next }));
  }, []);

  const handleChangeEthnicityGeography = useCallback(
    (next: GeographyMode) => {
      setHoveredKey(null);
      setPrefs((prev) =>
        prev.ethnicityGeography === next ? prev : { ...prev, ethnicityGeography: next }
      );
      if (next === 'wards') {
        setSelectedDistrict('');
      } else if (selectedWardCode && WARDS_BY_CODE[selectedWardCode]) {
        setSelectedDistrict(WARDS_BY_CODE[selectedWardCode].district);
        setSelectedWardCode('');
      }
    },
    [selectedWardCode]
  );

  const handleChangeEthnicityMetric = useCallback((next: MetricMode) => {
    setPrefs((prev) => ({ ...prev, ethnicityMetric: next }));
  }, []);

  // Children in low-income families (DWP FYE 2025) filter updaters
  const handleChangeLowIncomeMeasure = useCallback((next: LowIncomeMeasureId) => {
    setPrefs((prev) => ({ ...prev, lowIncomeMeasure: next }));
  }, []);

  const handleChangeLowIncomeGeography = useCallback(
    (next: GeographyMode) => {
      setHoveredKey(null);
      setPrefs((prev) =>
        prev.lowIncomeGeography === next ? prev : { ...prev, lowIncomeGeography: next }
      );
      if (next === 'wards') {
        setSelectedDistrict('');
      } else if (selectedWardCode && WARDS_BY_CODE[selectedWardCode]) {
        setSelectedDistrict(WARDS_BY_CODE[selectedWardCode].district);
        setSelectedWardCode('');
      }
    },
    [selectedWardCode]
  );

  const handleChangeLowIncomeMetric = useCallback((next: MetricMode) => {
    setPrefs((prev) => ({ ...prev, lowIncomeMetric: next }));
  }, []);

  const handleFocusSchoolByUrn = useCallback(
    (urn: string) => {
      const target = EDUCATION_PLACES.find((p) => p.urn === urn);
      if (!target) return;
      setPrefs((prev) => ({ ...prev, exclusionsVisible: true }));
      setSelectedExclusionUrn(urn);
      openPanelOnTab('data');
      mapCameraRef.current?.focusPosition(target.position, 14.6);
    },
    [openPanelOnTab]
  );

  const handleToggleEducationCoverageVisible = useCallback((next: boolean) => {
    setPrefs((prev) => ({ ...prev, educationCoverageVisible: next }));
  }, []);

  const handleChangeEducationCoverageRadius = useCallback(
    (next: EducationCoverageRadius) => {
      setPrefs((prev) => ({ ...prev, educationCoverageRadius: next }));
    },
    []
  );

  const handleChangeEducationCoverageColorMode = useCallback(
    (next: EducationCoverageColorMode) => {
      setPrefs((prev) => ({ ...prev, educationCoverageColorMode: next }));
    },
    []
  );

  const handleTogglePupilsHeatmapVisible = useCallback((next: boolean) => {
    setPrefs((prev) => ({ ...prev, pupilsHeatmapVisible: next }));
  }, []);

  const handleChangePupilsHeatmapMetric = useCallback((next: PupilsHeatmapMetric) => {
    setPrefs((prev) => ({ ...prev, pupilsHeatmapMetric: next }));
  }, []);

  const handleChangePupilsHeatmapRadius = useCallback((next: PupilsHeatmapRadius) => {
    setPrefs((prev) => ({ ...prev, pupilsHeatmapRadius: next }));
  }, []);

  const handleToggleCoverageOverlay = useCallback((cardId: string, next: boolean) => {
    setEnabledCoverageOverlays((prev) => ({ ...prev, [cardId]: next }));
  }, []);

  // Future-ready proportional markers for any Data Coverage card that gains verified district or ward data
  const activeCoverageOverlayMarkers = useMemo(() => {
    const markers: Array<{
      key: string;
      position: LatLngPoint;
      diameter: number;
      label: string;
      wardCode?: string;
      district?: DistrictName;
    }> = [];

    for (const card of DATA_COVERAGE_CARDS) {
      if (!enabledCoverageOverlays[card.id] || !hasVerifiedSubBoroughOverlay(card)) continue;
      const overlay = card.verifiedOverlay!;
      const entries = Object.entries(overlay.valuesByAreaId).filter(
        (pair): pair is [string, number] =>
          typeof pair[1] === 'number' && Number.isFinite(pair[1])
      );
      if (entries.length === 0) continue;
      const vals = entries.map(([, v]) => v);
      const min = Math.min(...vals);
      const max = Math.max(...vals);

      for (const [areaId, val] of entries) {
        if (overlay.geography === 'ward') {
          const ward = WARDS_BY_CODE[areaId];
          if (!ward) continue;
          markers.push({
            key: `${card.id}-${ward.wardCode}`,
            position: ward.center,
            diameter: computeCircleDiameterPx(val, min, max, 'wards'),
            label: `${card.title} — ${ward.wardName}: ${formatCount(val)}`,
            wardCode: ward.wardCode,
            district: ward.district,
          });
        } else {
          const dist = DISTRICTS.find((d) => d.district === areaId);
          if (!dist) continue;
          markers.push({
            key: `${card.id}-${dist.district}`,
            position: dist.center,
            diameter: computeCircleDiameterPx(val, min, max, 'districts'),
            label: `${card.title} — ${dist.district} District: ${formatCount(val)}`,
            district: dist.district,
          });
        }
      }
    }

    return markers;
  }, [enabledCoverageOverlays]);

  const handleClickWard = useCallback(
    (wardCode: string, district: DistrictName, point: LatLngPoint | null) => {
      setOutsideNotice(false);
      if (isDistrictOnlyMode) {
        setSelectedWardCode('');
        setSelectedDistrict(district);
      } else {
        setSelectedDistrict('');
        setSelectedWardCode(wardCode);
      }
      if (point) {
        setSelectedPoint(point);
        onSelectLocation?.(point);
      }
    },
    [isDistrictOnlyMode, onSelectLocation]
  );

  const handleMapClick = useCallback(
    (event: MapMouseEvent) => {
      // When Public transport access or Activities & access grid overlay is active, clicks are handled by the canvas overlay
      if (publicTransportAccessVisible || activitiesOverlayVisible) return;
      const latLng = event.detail.latLng;
      if (!latLng) return;

      const point: LatLngPoint = { lat: latLng.lat, lng: latLng.lng };

      if (isPointInOldham(point)) {
        setOutsideNotice(false);
        setSelectedPoint(point);
        onSelectLocation?.(point);
      } else {
        setOutsideNotice(true);
        if (noticeTimerRef.current !== null) {
          window.clearTimeout(noticeTimerRef.current);
        }
        noticeTimerRef.current = window.setTimeout(() => {
          setOutsideNotice(false);
        }, 2800);
      }
    },
    [publicTransportAccessVisible, activitiesOverlayVisible, onSelectLocation]
  );

  const handleClearPin = useCallback(() => {
    setSelectedPoint(null);
    onSelectLocation?.(null);
  }, [onSelectLocation]);

  if (apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 p-6 text-slate-800">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm space-y-2">
          <AlertTriangle className="mx-auto h-8 w-8 text-amber-600" />
          <h2 className="text-base font-semibold">Unable to load Oldham Map</h2>
          <p className="text-sm text-slate-600">
            Please verify your Google Maps API key configuration and active quota.
          </p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-teal-800">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="text-sm font-medium tracking-wide">Loading Oldham boundary map…</span>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <Map
        defaultCenter={OLDHAM_CENTER}
        defaultZoom={12}
        mapTypeId={basemapMode === 'satellite' ? 'satellite' : 'roadmap'}
        styles={basemapMode === 'clean' ? CLEAN_OLDHAM_MAP_STYLES : OLDHAM_MAP_STYLES}
        clickableIcons={false}
        isFractionalZoomEnabled={true}
        gestureHandling="greedy"
        draggable={true}
        scrollwheel={true}
        disableDoubleClickZoom={false}
        keyboardShortcuts={true}
        mapTypeControl={false}
        fullscreenControl={true}
        zoomControl={true}
        streetViewControl={false}
        cameraControl={false}
        onClick={handleMapClick}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="h-full w-full"
      >
        <OldhamBoundaryLayer
          containerRef={containerRef}
          basemapMode={basemapMode}
          extendBeyondOldham={extendBeyondOldham}
        />

        <WardChoroplethLayer
          wardsVisible={wardsVisible}
          shadingMode={polygonShadingMode}
          geography={activePolygonGeography}
          wardColorsByCode={activePolygonColorsByCode}
          selectedKey={activePolygonSelectedKey}
          hoveredKey={hoveredKey}
          interactive={!publicTransportAccessVisible && !activitiesOverlayVisible}
          onHoverArea={setHoveredKey}
          onClickWard={handleClickWard}
        />

        {/* Public transport access travel-time heat map (translucent canvas beneath venues & routes so overlays stay readable) */}
        <PublicTransportAccessOverlay
          visible={publicTransportAccessVisible}
          heatmap={accessHeatmap}
          place={accessPlace}
          direction={accessDirection}
          pickPointMode={accessPickPointMode}
          selectedCellId={selectedAccessCell?.id ?? null}
          hoveredCellId={hoveredAccessCell?.id ?? null}
          onSelectCell={handleSelectAccessCell}
          onHoverCell={setHoveredAccessCell}
          onPickMapPoint={handlePickAccessMapPoint}
        />

        {/* Activities and access overlay (4-state Access Gap Map or single-session round-trip access grid, adjustable opacity for overlaying Population / NEET / Deprivation) */}
        <ActivityGapMapOverlay
          visible={activitiesOverlayVisible}
          mode={activitiesOverlayMode}
          gapMap={activityGapMap}
          sessionAccess={activitySessionAccess}
          opacity={activitiesOverlayOpacity}
          selectedCellId={activitySelectedCellId}
          hoveredCellId={activityHoveredCell?.id ?? null}
          onSelectCell={handleSelectActivityOverlayCell}
          onHoverCell={setActivityHoveredCell}
        />

        {/* Ward-level NEET (16–17) overlay: full choropleth standalone, or non-blocking outlines + centroid badges over Public transport access / Activities overlays */}
        <NeetOverlay
          visible={neetVisible}
          period={neetPeriod}
          fillOpacity={neetFillOpacity}
          pack={educationPack}
          overlayOnHeatmap={publicTransportAccessVisible || activitiesOverlayVisible}
          isPrimaryFillLayer={
            !publicTransportAccessVisible &&
            !activitiesOverlayVisible &&
            polygonShadingMode === 'neet'
          }
          selectedWardCode={selectedWardCode}
          hoveredWardCode={hoveredKey}
          onSelectWardCode={(code) => {
            setSelectedDistrict('');
            setSelectedWardCode(code);
            if (code) {
              openPanelOnTab('data');
            }
          }}
          onHoverWardCode={setHoveredKey}
        />

        {/* Participation in education and training (Partial evidence · college learner & school roll sites) */}
        <ParticipationOverlay
          visible={participationVisible}
          scope={participationScope}
          selectedSiteId={selectedParticipationSiteId}
          onSelectSiteId={(siteId) => {
            setSelectedParticipationSiteId(siteId);
            if (siteId) {
              openPanelOnTab('data');
            }
          }}
          onHoverSite={setHoveredParticipationSite}
        />

        {/* Apprenticeship take-up (DfE ILR & ONS Explore Local Statistics · Oldham delivery & careers hubs) */}
        <ApprenticeshipOverlay
          visible={apprenticeshipVisible}
          showPins={apprenticeshipShowPins}
          selectedSiteId={selectedApprenticeshipSiteId}
          onSelectSite={handleFocusApprenticeshipSite}
          onHoverSite={setHoveredApprenticeshipAnchor}
        />

        {/* Destination measures (Partial evidence · FFP p.55/57 district cohort shares & Positive Steps hub) */}
        <DestinationMeasuresOverlay
          visible={destinationMeasuresVisible}
          showBadges={destinationMeasuresShowBadges}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={(dist) => {
            setSelectedWardCode('');
            setSelectedDistrict(dist);
            openPanelOnTab('data');
          }}
          onHoverHub={setHoveredDestinationHub}
          onFocusHub={handleFocusDestinationHub}
        />

        {/* Health & Wellbeing: CAMHS waiting times & mapped CYP mental health hubs */}
        <CamhsOverlay
          visible={camhsVisible}
          showPins={camhsShowPins}
          selectedSiteId={selectedCamhsSiteId}
          onSelectSite={handleFocusCamhsSite}
          onHoverSite={setHoveredCamhsSite}
        />

        {/* Health & Wellbeing: Obesity (Reception & Year 6) JSNA ward highlights & Best Start Family Hubs */}
        <ObesityOverlay
          visible={obesityVisible}
          stage={obesityStage}
          showPins={obesityShowPins}
          selectedWardCode={selectedWardCode}
          onSelectOutlier={handleFocusObesityOutlier}
          onHoverOutlier={setHoveredObesityOutlier}
          onHoverHub={setHoveredObesityHub}
          onFocusHub={handleFocusObesityHub}
        />

        {/* Early Help & CSC Family Hubs, District Hubs & MASH Front Door pins */}
        <EarlyHelpCscOverlay visible={earlyHelpCscVisible} />

        {/* Parks & Open Spaces: mapped parks, country parks, nature reserves, skateparks & public playgrounds */}
        <ParksOpenSpaceOverlay
          visible={parksOpenSpaceVisible}
          showPins={parksShowPins}
          showPlaygrounds={parksShowPlaygrounds}
          sites={filteredParkSites}
          selectedSiteId={selectedParkSiteId}
          hoveredSiteId={hoveredParkSite?.id ?? null}
          onHoverSite={setHoveredParkSite}
          onSelectSite={handleFocusParkSite}
        />

        {/* Oldham Libraries: Central Library + 11 district/community branches & optional 800m walking catchment rings */}
        <LibrariesOverlay
          visible={librariesVisible}
          branches={filteredLibraries}
          showCatchment={librariesShowCatchment}
          selectedLibraryId={selectedLibraryId}
          hoveredLibraryId={hoveredLibrary?.id ?? null}
          onHoverLibrary={setHoveredLibrary}
          onSelectLibrary={handleFocusLibrary}
        />

        {/* Faith buildings: individual street-level places of worship plotted across Oldham */}
        <FaithBuildingsOverlay
          visible={faithBuildingsVisible}
          showBadges={faithBuildingsShowBadges}
          category={faithBuildingsCategory}
          selectedHistoricalDistrict={faithBuildingsHistoricalDistrict}
          selectedSiteId={selectedFaithBuildingId}
          hoveredSiteId={hoveredFaithBuilding?.id ?? null}
          onSelectSite={handleFocusFaithBuilding}
          onHoverSite={setHoveredFaithBuilding}
          onSelectHistoricalDistrict={(summary) => {
            if (faithBuildingsHistoricalDistrict === summary.historicalDistrict) {
              handleChangeFaithBuildingsHistoricalDistrict('all');
            } else {
              handleFocusFaithHistoricalDistrict(summary);
            }
          }}
          onHoverHistoricalDistrict={setHoveredFaithDistrict}
        />

        {/* Independent school-level Suspensions and exclusions heat map layer */}
        <ExclusionsOverlay
          visible={exclusionsVisible}
          period={exclusionsPeriod}
          metric={exclusionsHeatmapMetric}
          radiusMeters={exclusionsHeatmapRadius}
          showSchoolDots={exclusionsShowSchoolDots}
          hasPolygonFillUnderneath={polygonShadingMode !== 'none'}
          pack={educationPack}
          selectedUrn={selectedExclusionUrn}
          hoveredUrn={hoveredExclusionPin?.urn ?? null}
          onSelectUrn={(urn) => {
            setSelectedExclusionUrn(urn);
            if (urn) {
              openPanelOnTab('data');
            }
          }}
          onHoverPin={setHoveredExclusionPin}
        />

        {/* School attendance clickable school dots */}
        <SchoolAttendancePinsOverlay
          visible={schoolAttendanceVisible && schoolAttendanceShowPins}
          records={schoolAttendanceRecords}
          selectedUrn={selectedAttendanceUrn}
          onSelectUrn={(urn) => {
            setSelectedAttendanceUrn(urn);
            if (urn) {
              openPanelOnTab('data');
            }
          }}
          onHoverPin={setHoveredAttendancePin}
        />

        {/* Persistent & severe absence Gaussian thermal heat map + hotspot dots */}
        <PersistentAbsenceOverlay
          visible={persistentAbsenceVisible}
          period={persistentAbsencePeriod}
          phase={persistentAbsencePhase}
          metric={persistentAbsenceMetric}
          radiusMeters={persistentAbsenceRadius}
          showSchoolDots={persistentAbsenceShowDots}
          hasPolygonFillUnderneath={polygonShadingMode !== 'none'}
          selectedUrn={selectedPersistentAbsenceUrn}
          hoveredUrn={hoveredPersistentAbsencePin?.record.urn ?? null}
          onSelectUrn={(urn) => {
            setSelectedPersistentAbsenceUrn(urn);
            if (urn) {
              openPanelOnTab('data');
            }
          }}
          onHoverPin={setHoveredPersistentAbsencePin}
        />

        {/* Dissolved, borough-clipped coverage colour zones around filtered Education places so gaps stand out */}
        <EducationCoverageOverlay
          visible={educationCoverageVisible}
          positions={filteredEducation.positions}
          radiusMeters={educationCoverageRadius}
          colorMode={educationCoverageColorMode}
          activeCategoryFilter={educationCategory}
          selectedPositionKey={anyEducationDetailLayerVisible ? selectedEducationPosKey : ''}
          hoveredPositionKey={anyEducationDetailLayerVisible ? hoveredEducationPosKey : null}
          hasPolygonFillUnderneath={polygonShadingMode !== 'none'}
        />

        {/* Borough-clipped Gaussian-kernel heat map weighted by published institutional pupil/capacity figures */}
        <PupilsHeatmapOverlay
          visible={pupilsHeatmapVisible}
          points={pupilsHeatmapPoints}
          metricMode={pupilsHeatmapMetric}
          radiusMeters={pupilsHeatmapRadius}
          selectedPositionKey={anyEducationDetailLayerVisible ? selectedEducationPosKey : ''}
          hoveredPositionKey={anyEducationDetailLayerVisible ? hoveredEducationPosKey : null}
          showSiteDots={!educationPlacesVisible}
          hasPolygonFillUnderneath={polygonShadingMode !== 'none'}
        />

        {/* Published scheduled Bus & Metrolink route lines (local Oldham sections by default; full route on toggle) */}
        <TransitRoutesOverlay
          busRoutesVisible={effectiveBusRoutesVisible}
          tramRoutesVisible={effectiveTramRoutesVisible}
          filteredBusServices={effectiveFilteredBusServices}
          filteredTramServices={effectiveFilteredTramServices}
          selectedVariant={effectiveSelectedRouteVariant}
          showFullRouteBeyondOldham={showFullRouteBeyondOldham}
          onSelectRouteVariant={(svcId, varId) =>
            handleSelectTransitRouteVariant(svcId, varId, false)
          }
        />

        {/* Timetable simulation moving vehicle markers (buses with service numbers, distinct hexagonal trams) */}
        <TimetableSimulationOverlay
          visible={timetableSimVisible}
          vehicles={activeSimVehicles}
          selectedTripId={selectedSimTripId}
          hoveredTripId={hoveredSimTripId}
          onSelectTrip={(tripId) => {
            setSelectedSimTripId(tripId);
            setFollowSelectedVehicle(false);
          }}
          onHoverTrip={setHoveredSimTripId}
        />

        {/* Proportional teal circles with crisp white outlines when Population + another shaded polygon layer are visible */}
        {showPopulationCircles &&
          populationCircles.map((circle) => {
            const isSelected = circle.isDistrictCircle
              ? selectedDistrict === circle.district
              : selectedWardCode === circle.wardCode;
            const isHovered = circle.isDistrictCircle
              ? hoveredKey === circle.district
              : hoveredKey === circle.wardCode;
            const labelText = `${circle.name}: ${formatMetricValue(circle.value, activeMetric)} (${formatCount(circle.count)})`;

            return (
              <MapOverlayMarker
                key={`pop-circle-${circle.id}`}
                position={circle.position}
                anchor="center"
                zIndex={isSelected ? 40 : isHovered ? 30 : 20}
              >
                {circle.isDistrictCircle ? (
                  <button
                    type="button"
                    title={labelText}
                    aria-label={`Select ${labelText}`}
                    onMouseEnter={() => setHoveredKey(circle.district)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedWardCode('');
                      setSelectedDistrict(circle.district);
                    }}
                    className={`block rounded-full border-2 border-white bg-teal-600/90 transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 ${
                      isSelected
                        ? 'scale-110 bg-teal-500 ring-2 ring-slate-950 shadow-[0_2px_6px_rgba(15,23,42,0.65)]'
                        : isHovered
                          ? 'scale-110 bg-teal-500 shadow-[0_2px_6px_rgba(15,23,42,0.6)]'
                          : 'shadow-[0_1px_5px_rgba(15,23,42,0.55)] hover:scale-110'
                    }`}
                    style={{
                      width: `${circle.diameter}px`,
                      height: `${circle.diameter}px`,
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    title={labelText}
                    aria-label={`Select ${labelText}`}
                    onMouseEnter={() => setHoveredKey(circle.wardCode)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClickWard(circle.wardCode, circle.district, circle.position);
                    }}
                    className={`block rounded-full border-2 border-white bg-teal-600/90 transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 ${
                      isSelected
                        ? 'scale-110 bg-teal-500 ring-2 ring-slate-950 shadow-[0_2px_6px_rgba(15,23,42,0.65)]'
                        : isHovered
                          ? 'scale-110 bg-teal-500 shadow-[0_2px_6px_rgba(15,23,42,0.6)]'
                          : 'shadow-[0_1px_4px_rgba(15,23,42,0.5)] hover:scale-110'
                    }`}
                    style={{
                      width: `${circle.diameter}px`,
                      height: `${circle.diameter}px`,
                    }}
                  />
                )}
              </MapOverlayMarker>
            );
          })}

        {/* Future verified Data Coverage sub-borough overlays (rendered only when verified district/ward data is enabled) */}
        {activeCoverageOverlayMarkers.map((m) => (
          <MapOverlayMarker
            key={m.key}
            position={m.position}
            anchor="center"
            interactive={false}
            zIndex={22}
          >
            <div
              title={m.label}
              aria-label={m.label}
              className="pointer-events-none rounded-full border-2 border-white bg-amber-600/85 shadow-[0_1px_4px_rgba(15,23,42,0.5)]"
              style={{ width: `${m.diameter}px`, height: `${m.diameter}px` }}
            />
          </MapOverlayMarker>
        ))}

        {/* Verified Asylum and Refugee Provision public service venue pins (distinct teardrop shape) */}
        {asylumVisible &&
          ASYLUM_SUPPORT_VENUES.map((venue) => {
            const isSelected = selectedVenueId === venue.id;
            const isHovered = hoveredVenueId === venue.id;

            return (
              <MapOverlayMarker
                key={`asylum-venue-${venue.id}`}
                position={venue.position}
                anchor="bottom"
                zIndex={isSelected ? 48 : isHovered ? 42 : 35}
              >
                <button
                  type="button"
                  title={`${venue.name} — ${venue.publicAddress}`}
                  aria-label={`Open service record for ${venue.name}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredVenueId(venue.id)}
                  onMouseLeave={() => setHoveredVenueId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectVenue(venue.id);
                  }}
                  className={`block transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 ${
                    isSelected
                      ? 'scale-115'
                      : isHovered
                        ? 'scale-110'
                        : 'hover:scale-110'
                  }`}
                >
                  <VenuePinIcon
                    size={isSelected ? 'lg' : 'md'}
                    selected={isSelected}
                    className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.55)]"
                  />
                </button>
              </MapOverlayMarker>
            );
          })}

        {/* Independent Existing offer public venue pins (shared venues with Education places merge into one pin when both layers are on) */}
        {existingOfferVisible &&
          filteredExistingOffer.venues.map((entry) => {
            const venueId = entry.venue.venueId;
            if (activeSharedOfferVenueIds.has(venueId)) {
              return null;
            }
            const isSelected = selectedOfferVenueId === venueId;
            const isHovered = hoveredOfferVenueId === venueId;
            const offerCount = entry.offers.length;

            return (
              <MapOverlayMarker
                key={`existing-offer-venue-${venueId}`}
                position={entry.venue.position}
                anchor="bottom"
                zIndex={isSelected ? 49 : isHovered ? 44 : offerCount > 1 ? 37 : 36}
              >
                <button
                  type="button"
                  title={`${entry.venue.name} (${entry.venue.postcode}) — ${offerCount} ${offerCount === 1 ? 'offer' : 'offers'}`}
                  aria-label={`Open published offers for ${entry.venue.name}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredOfferVenueId(venueId)}
                  onMouseLeave={() => setHoveredOfferVenueId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectOfferVenue(venueId);
                  }}
                  className={`block transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 ${
                    isSelected
                      ? 'scale-115'
                      : isHovered
                        ? 'scale-110'
                        : 'hover:scale-110'
                  }`}
                >
                  <ExistingOfferPinIcon
                    size={isSelected ? 'lg' : 'md'}
                    selected={isSelected}
                    categories={entry.categories}
                    offerCount={offerCount}
                    className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.5)]"
                  />
                </button>
              </MapOverlayMarker>
            );
          })}

        {/* HAF (Holiday Activities & Food) 2026 mapped venue pins */}
        {hafProvisionVisible &&
          filteredHafOffers.map((offer) => {
            const isSelected = selectedHafOfferId === offer.offerId;
            const isHovered = hoveredHafOfferId === offer.offerId;
            const isWinterConfirmed = offer.evidenceStatusId === 'winter_2026_confirmed';

            return (
              <MapOverlayMarker
                key={`haf-venue-${offer.offerId}`}
                position={offer.position}
                anchor="bottom"
                zIndex={isSelected ? 52 : isHovered ? 47 : isWinterConfirmed ? 41 : 38}
              >
                <button
                  type="button"
                  title={`${offer.venue} — ${offer.offerName} (${offer.provider})`}
                  aria-label={`Open HAF details for ${offer.venue}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredHafOfferId(offer.offerId)}
                  onMouseLeave={() => setHoveredHafOfferId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectHafOffer(isSelected ? '' : offer.offerId);
                  }}
                  className={`block transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 ${
                    isSelected
                      ? 'scale-115'
                      : isHovered
                        ? 'scale-110'
                        : 'hover:scale-110'
                  }`}
                >
                  <HafPinIcon
                    size={isSelected ? 'lg' : 'md'}
                    status={offer.evidenceStatusId}
                    selected={isSelected}
                    className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.5)]"
                  />
                </button>
              </MapOverlayMarker>
            );
          })}

        {/* Verified public Health services pins & borough-zoom clusters (patient-facing clinics only) */}
        {healthServicesVisible &&
          healthClusters.map((node) => {
            if (node.isCluster) {
              const lats = node.venues.map((v) => v.venue.lat);
              const lngs = node.venues.map((v) => v.venue.lng);
              const pad = 0.004;
              const bounds = {
                north: Math.max(...lats) + pad,
                south: Math.min(...lats) - pad,
                east: Math.max(...lngs) + pad,
                west: Math.min(...lngs) - pad,
              };
              const isHovered = hoveredHealthCluster?.clusterId === node.clusterId;
              return (
                <MapOverlayMarker
                  key={node.clusterId}
                  position={{ lat: node.lat, lng: node.lng }}
                  anchor="center"
                  zIndex={isHovered ? 46 : 40}
                >
                  <button
                    type="button"
                    title={`${node.venues.length} verified health venues (${node.totalPatientFacingServices} clinic services) — click to zoom in`}
                    aria-label={`Zoom in to ${node.venues.length} health venues`}
                    onMouseEnter={() => setHoveredHealthCluster(node)}
                    onMouseLeave={() => setHoveredHealthCluster(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setHoveredHealthCluster(null);
                      mapCameraRef.current?.zoomToBounds(bounds);
                    }}
                    className="block transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-800"
                  >
                    <HealthClusterPin
                      venueCount={node.venues.length}
                      serviceCount={node.totalPatientFacingServices}
                      hovered={isHovered}
                    />
                  </button>
                </MapOverlayMarker>
              );
            }

            const entry = node.venues[0];
            const vid = entry.venue.venueId;
            const isSelected = selectedHealthVenueId === vid;
            const isHovered = hoveredHealthVenueId === vid;
            return (
              <MapOverlayMarker
                key={`health-venue-${vid}`}
                position={{ lat: entry.venue.lat, lng: entry.venue.lng }}
                anchor="center"
                zIndex={isSelected ? 52 : isHovered ? 47 : entry.patientFacingServices.length > 1 ? 42 : 41}
              >
                <button
                  type="button"
                  title={`${entry.venue.venueName} (${entry.venue.postcode}) — ${entry.patientFacingServices.length} verified ${entry.patientFacingServices.length === 1 ? 'clinic service' : 'clinic services'}`}
                  aria-label={`Inspect health services at ${entry.venue.venueName}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredHealthVenueId(vid)}
                  onMouseLeave={() => setHoveredHealthVenueId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectHealthVenue(vid, false);
                  }}
                  className="block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-900"
                >
                  <HealthVenuePinIcon
                    category={entry.primaryCategory}
                    serviceCount={entry.patientFacingServices.length}
                    selected={isSelected}
                    hovered={isHovered}
                  />
                </button>
              </MapOverlayMarker>
            );
          })}

        {/* Independent Education places pins & borough-zoom clusters */}
        {educationPlacesVisible &&
          educationClusterNodes.map((node) => {
            if (node.isCluster) {
              return (
                <MapOverlayMarker
                  key={node.id}
                  position={node.position}
                  anchor="center"
                  zIndex={38}
                >
                  <button
                    type="button"
                    title={`${node.records.length} education places — click to zoom in`}
                    aria-label={`Zoom in to ${node.records.length} education places`}
                    onMouseEnter={() => setHoveredEducationCluster(node)}
                    onMouseLeave={() => setHoveredEducationCluster(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setHoveredEducationCluster(null);
                      mapCameraRef.current?.zoomToBounds(node.bounds);
                    }}
                    className="block transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
                  >
                    <EducationClusterPin count={node.records.length} />
                  </button>
                </MapOverlayMarker>
              );
            }

            const posGroup = node.positions[0];
            const isSelected = selectedEducationPosKey === posGroup.positionKey;
            const isHovered = hoveredEducationPosKey === posGroup.positionKey;
            const isSharedWithOffer = posGroup.linkedOfferVenueIds.some((vid) =>
              activeSharedOfferVenueIds.has(vid)
            );
            const primaryRecord = posGroup.records[0];
            let fsmPctForPin: number | null = null;
            if (educationPinColorMode === 'fsm' && pupilProfileDataset) {
              for (const r of posGroup.records) {
                if (r.urn) {
                  const pct = getFsmNumericPct(pupilProfileDataset.profilesByUrn[r.urn]);
                  if (pct !== null) {
                    fsmPctForPin = pct;
                    break;
                  }
                }
              }
            }
            const fsmBandForPin =
              educationPinColorMode === 'fsm' ? getFsmBandForPct(fsmPctForPin) : null;
            const fsmUnavailableForPin =
              educationPinColorMode === 'fsm' && fsmBandForPin === null;
            const fsmTitleSuffix =
              educationPinColorMode === 'fsm'
                ? fsmPctForPin !== null
                  ? ` · ${fsmPctForPin.toFixed(1)}% FSM`
                  : ' · FSM unavailable'
                : '';
            const labelTitle =
              posGroup.records.length > 1
                ? `${posGroup.records.length} education places (${posGroup.records.map((r) => r.name).join(' & ')})${fsmTitleSuffix}`
                : `${primaryRecord.name} (${primaryRecord.category})${fsmTitleSuffix}`;

            return (
              <MapOverlayMarker
                key={`edu-pos-${posGroup.positionKey}`}
                position={posGroup.position}
                anchor="bottom"
                zIndex={
                  isSelected
                    ? 49
                    : isHovered
                      ? 45
                      : isSharedWithOffer
                        ? 40
                        : posGroup.records.length > 1
                          ? 39
                          : 34
                }
              >
                <button
                  type="button"
                  title={
                    isSharedWithOffer
                      ? `${labelTitle} — Shared venue with Existing offer`
                      : labelTitle
                  }
                  aria-label={`Open details for ${labelTitle}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredEducationPosKey(posGroup.positionKey)}
                  onMouseLeave={() => setHoveredEducationPosKey(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectEducationPositionKey(posGroup.positionKey, false);
                  }}
                  className={`block transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900 ${
                    isSelected
                      ? 'scale-115'
                      : isHovered
                        ? 'scale-110'
                        : 'hover:scale-110'
                  }`}
                >
                  <EducationPinIcon
                    category={posGroup.categories[0]}
                    size={isSelected ? 'lg' : 'md'}
                    selected={isSelected}
                    recordCount={posGroup.records.length}
                    isSharedWithExistingOffer={isSharedWithOffer}
                    overrideFillColor={fsmBandForPin?.color}
                    overrideSelectedColor={fsmBandForPin?.selectedColor}
                    isUnavailableMarker={fsmUnavailableForPin}
                    className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.5)]"
                  />
                </button>
              </MapOverlayMarker>
            );
          })}

        {/* Multi-group Ethnicity (Census 2021) mini-donuts directly on each ward or district in Composition view */}
        {showEthnicityDonuts &&
          (ethnicityGeography === 'wards'
            ? WARDS.map((ward) => {
                const summary = ethnicityWardSummariesByCode[ward.wardCode];
                if (!summary) return null;
                const isSelected = selectedWardCode === ward.wardCode;
                const isHovered = hoveredKey === ward.wardCode;
                const topText = summary.largestBroadGroup
                  ? `${summary.largestBroadGroup.compactLabel} ${summary.largestBroadGroup.sharePct?.toFixed(1)}%`
                  : '';
                const secondText =
                  summary.secondBroadGroup && (summary.secondBroadGroup.sharePct ?? 0) >= 1
                    ? `, ${summary.secondBroadGroup.compactLabel} ${summary.secondBroadGroup.sharePct?.toFixed(1)}%`
                    : '';

                return (
                  <MapOverlayMarker
                    key={`eth-donut-ward-${ward.wardCode}`}
                    position={ward.center}
                    anchor="center"
                    zIndex={isSelected ? 41 : isHovered ? 31 : 21}
                  >
                    <button
                      type="button"
                      title={`${ward.wardName}: ${topText}${secondText}`}
                      aria-label={`Select ${ward.wardName} ethnic composition (${topText}${secondText})`}
                      onMouseEnter={() => setHoveredKey(ward.wardCode)}
                      onMouseLeave={() => setHoveredKey(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClickWard(ward.wardCode, ward.district, ward.center);
                      }}
                      className="block rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 cursor-pointer"
                    >
                      <EthnicityMiniDonut
                        breakdown={summary.broadBreakdown}
                        size={30}
                        selected={isSelected}
                        hovered={isHovered}
                        className="drop-shadow-[0_1px_4px_rgba(15,23,42,0.38)]"
                      />
                    </button>
                  </MapOverlayMarker>
                );
              })
            : DISTRICTS.map((dist) => {
                const summary = ethnicityDistrictSummariesByName[dist.district];
                if (!summary) return null;
                const isSelected = selectedDistrict === dist.district;
                const isHovered = hoveredKey === dist.district;
                const topText = summary.largestBroadGroup
                  ? `${summary.largestBroadGroup.compactLabel} ${summary.largestBroadGroup.sharePct?.toFixed(1)}%`
                  : '';

                return (
                  <MapOverlayMarker
                    key={`eth-donut-dist-${dist.district}`}
                    position={dist.center}
                    anchor="center"
                    zIndex={isSelected ? 41 : isHovered ? 31 : 21}
                  >
                    <button
                      type="button"
                      title={`${dist.district} District: ${topText}`}
                      aria-label={`Select ${dist.district} District ethnic composition (${topText})`}
                      onMouseEnter={() => setHoveredKey(dist.district)}
                      onMouseLeave={() => setHoveredKey(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedWardCode('');
                        setSelectedDistrict(dist.district);
                      }}
                      className="block rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 cursor-pointer"
                    >
                      <EthnicityMiniDonut
                        breakdown={summary.broadBreakdown}
                        size={40}
                        selected={isSelected}
                        hovered={isHovered}
                        className="drop-shadow-[0_2px_6px_rgba(15,23,42,0.42)]"
                      />
                    </button>
                  </MapOverlayMarker>
                );
              }))}

        {/* Ward name labels directly in the middle of each ward whenever the Wards layer is enabled */}
        {wardsVisible &&
          WARDS.map((ward) => {
            if (ward.wardCode === selectedWardCode) return null;
            const isHovered = hoveredKey === ward.wardCode;
            const offsetBelowDonut =
              showEthnicityDonuts && ethnicityGeography === 'wards';

            return (
              <MapOverlayMarker
                key={`ward-label-${ward.wardCode}`}
                position={ward.center}
                anchor="center"
                interactive={false}
                zIndex={isHovered ? 26 : 14}
              >
                <div
                  className={`pointer-events-none max-w-[96px] select-none text-center leading-[1.15] tracking-tight transition-all duration-150 [paint-order:stroke_fill] ${
                    offsetBelowDonut ? 'translate-y-[23px]' : ''
                  } ${
                    isHovered
                      ? 'text-[12px] font-extrabold text-teal-800 [-webkit-text-stroke:4px_rgba(255,255,255,0.98)] [text-shadow:0_1px_4px_rgba(15,23,42,0.3)]'
                      : 'text-[11px] font-bold text-slate-900 [-webkit-text-stroke:3.5px_rgba(255,255,255,0.95)] [text-shadow:0_1px_2px_rgba(15,23,42,0.2)]'
                  }`}
                >
                  {ward.wardName}
                </div>
              </MapOverlayMarker>
            );
          })}

        {/* District name labels directly in the middle of each district whenever Districts layer is enabled */}
        {districtsVisible &&
          DISTRICTS.map((dist) => {
            if (dist.district === selectedDistrict && !selectedWardCode) return null;
            const isHovered = hoveredKey === dist.district;
            const shade = DISTRICT_SHADE_COLORS[dist.district];
            return (
              <MapOverlayMarker
                key={`district-label-${dist.district}`}
                position={dist.center}
                anchor="center"
                interactive={false}
                zIndex={isHovered ? 27 : 15}
              >
                <div
                  className={`pointer-events-none select-none whitespace-nowrap text-center uppercase tracking-wider transition-all duration-150 [paint-order:stroke_fill] ${
                    wardsVisible ? '-translate-y-[14px]' : ''
                  } ${
                    isHovered
                      ? 'text-[13px] font-black [-webkit-text-stroke:4.5px_rgba(255,255,255,0.98)]'
                      : 'text-[12px] font-extrabold [-webkit-text-stroke:4px_rgba(255,255,255,0.95)]'
                  }`}
                  style={{ color: shade.stroke }}
                >
                  {dist.district}
                </div>
              </MapOverlayMarker>
            );
          })}

        {/* Selected Ward or District highlighted name label directly on the map (no box) */}
        {selectedWardCode && WARDS_BY_CODE[selectedWardCode] && (
          <MapOverlayMarker
            key={`selected-ward-label-${selectedWardCode}`}
            position={WARDS_BY_CODE[selectedWardCode].center}
            anchor="center"
            interactive={false}
            zIndex={46}
          >
            <div
              className={`pointer-events-none select-none whitespace-nowrap text-center text-[13px] font-extrabold tracking-tight text-teal-800 [paint-order:stroke_fill] [-webkit-text-stroke:4.5px_rgba(255,255,255,1)] [text-shadow:0_2px_6px_rgba(15,23,42,0.35)] ${
                showEthnicityDonuts && ethnicityGeography === 'wards' ? 'translate-y-[26px]' : ''
              }`}
            >
              {WARDS_BY_CODE[selectedWardCode].wardName}
            </div>
          </MapOverlayMarker>
        )}

        {!selectedWardCode &&
          selectedDistrict &&
          DISTRICTS.find((d) => d.district === selectedDistrict) && (
            <MapOverlayMarker
              key={`selected-district-label-${selectedDistrict}`}
              position={DISTRICTS.find((d) => d.district === selectedDistrict)!.center}
              anchor="center"
              interactive={false}
              zIndex={46}
            >
              <div
                className={`pointer-events-none select-none whitespace-nowrap text-center text-[13px] font-extrabold tracking-tight text-teal-800 [paint-order:stroke_fill] [-webkit-text-stroke:4.5px_rgba(255,255,255,1)] [text-shadow:0_2px_6px_rgba(15,23,42,0.35)] ${
                  showEthnicityDonuts && ethnicityGeography === 'districts' ? 'translate-y-[30px]' : ''
                }`}
              >
                {selectedDistrict} District
              </div>
            </MapOverlayMarker>
          )}

        {selectedPoint && (
          <MapOverlayMarker
            position={selectedPoint}
            anchor="bottom"
            interactive={false}
            title="Selected Oldham location"
            zIndex={50}
          >
            <svg
              width="28"
              height="36"
              viewBox="0 0 28 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="block drop-shadow-[0_2px_4px_rgba(15,23,42,0.45)]"
              aria-hidden="true"
            >
              <path
                d="M14 1C6.82 1 1 6.82 1 14C1 22.8 14 35 14 35C14 35 27 22.8 27 14C27 6.82 21.18 1 14 1Z"
                fill="#EA4335"
                stroke="#B31412"
                strokeWidth="1.5"
              />
              <circle cx="14" cy="13.5" r="4.5" fill="#7A0C0B" />
            </svg>
          </MapOverlayMarker>
        )}

        {/* Public transport: Bus stop clusters at borough zoom */}
        {busStopsVisible &&
          busClustersOnly.map((cluster) => {
            const isHovered = hoveredBusCluster?.id === cluster.id;
            return (
              <MapOverlayMarker
                key={cluster.id}
                position={cluster.position}
                anchor="center"
                zIndex={isHovered ? 62 : 44}
              >
                <button
                  type="button"
                  title={`${cluster.stops.length} bus stops — click to zoom in`}
                  aria-label={`Zoom into ${cluster.stops.length} bus stops`}
                  onMouseEnter={() => setHoveredBusCluster(cluster)}
                  onMouseLeave={() =>
                    setHoveredBusCluster((cur) => (cur?.id === cluster.id ? null : cur))
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredBusCluster(null);
                    mapCameraRef.current?.zoomToBounds(cluster.bounds);
                  }}
                  className="block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                >
                  <BusClusterPin count={cluster.stops.length} />
                </button>
              </MapOverlayMarker>
            );
          })}

        {/* Public transport: Individual Bus stops (opposite-direction stops & stands kept distinct) */}
        {busStopsVisible &&
          unclusteredBusStopPositions.map(({ stop, displayPosition }) => {
            const isSelected = selectedTransitStopId === stop.id;
            const isHovered = hoveredTransitStopId === stop.id;
            const isOnSelectedRoute = selectedRouteStopIds.has(stop.id);
            const stopLabel = stop.indicator ? `${stop.name} (${stop.indicator})` : stop.name;

            const uniqueCodes = Array.from(new Set(stop.services.map((s) => s.serviceCode)));

            return (
              <MapOverlayMarker
                key={`bus-stop-${stop.id}`}
                position={displayPosition}
                anchor="center"
                zIndex={isSelected ? 70 : isHovered ? 64 : isOnSelectedRoute ? 56 : 45}
              >
                <button
                  type="button"
                  title={`${stopLabel} · ${stop.ward}${stop.hasScheduledService ? ` · ${uniqueCodes.slice(0, 6).join(', ')}` : ' · No scheduled service in this feed'}`}
                  aria-label={`Inspect bus stop ${stopLabel}`}
                  onMouseEnter={() => setHoveredTransitStopId(stop.id)}
                  onMouseLeave={() =>
                    setHoveredTransitStopId((cur) => (cur === stop.id ? null : cur))
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectTransitStopId(stop.id, false);
                  }}
                  className={`block cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                    isSelected
                      ? 'scale-125 drop-shadow-[0_2px_6px_rgba(12,74,110,0.55)]'
                      : isHovered || isOnSelectedRoute
                        ? 'scale-110'
                        : 'hover:scale-110'
                  }`}
                >
                  <BusPinIcon
                    size={isSelected ? 'lg' : mapZoom >= 15.2 ? 'md' : 'sm'}
                    selected={isSelected}
                    scheduled={stop.hasScheduledService}
                    standLabel={stop.indicator}
                  />
                </button>
              </MapOverlayMarker>
            );
          })}

        {/* Public transport: Metrolink stops (distinct hexagonal pink platform pins per direction) */}
        {tramStopsVisible &&
          tramStopPositions.map(({ stop, displayPosition }) => {
            const isSelected = selectedTransitStopId === stop.id;
            const isHovered = hoveredTransitStopId === stop.id;
            const isOnSelectedRoute = selectedRouteStopIds.has(stop.id);
            const stopLabel = stop.indicator ? `${stop.name} (${stop.indicator})` : stop.name;

            return (
              <MapOverlayMarker
                key={`tram-stop-${stop.id}`}
                position={displayPosition}
                anchor="center"
                zIndex={isSelected ? 72 : isHovered ? 66 : isOnSelectedRoute ? 58 : 48}
              >
                <button
                  type="button"
                  title={`${stopLabel} · ${stop.ward}${stop.hasScheduledService ? ' · Metrolink Pink Line' : ' · No scheduled service in this feed'}`}
                  aria-label={`Inspect Metrolink stop ${stopLabel}`}
                  onMouseEnter={() => setHoveredTransitStopId(stop.id)}
                  onMouseLeave={() =>
                    setHoveredTransitStopId((cur) => (cur === stop.id ? null : cur))
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectTransitStopId(stop.id, false);
                  }}
                  className={`block cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 ${
                    isSelected
                      ? 'scale-125 drop-shadow-[0_2px_6px_rgba(131,24,67,0.55)]'
                      : isHovered || isOnSelectedRoute
                        ? 'scale-110'
                        : 'hover:scale-110'
                  }`}
                >
                  <TramPinIcon
                    size={isSelected ? 'lg' : 'md'}
                    selected={isSelected}
                    scheduled={stop.hasScheduledService}
                  />
                </button>
              </MapOverlayMarker>
            );
          })}

        {/* Hover label for Bus stop cluster */}
        {busStopsVisible && hoveredBusCluster && (
          <MapOverlayMarker
            position={hoveredBusCluster.position}
            anchor="bottom"
            interactive={false}
            zIndex={76}
          >
            <div className="mb-4 whitespace-nowrap rounded-lg border border-slate-200 bg-white/98 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 shadow-lg">
              <span className="font-bold text-sky-800 tabular-nums">
                {hoveredBusCluster.stops.length} bus stops
              </span>
              <span className="ml-1.5 text-slate-500">Click to zoom in</span>
            </div>
          </MapOverlayMarker>
        )}

        {/* Hover label for individual Bus or Metrolink stop */}
        {(busStopsVisible || tramStopsVisible) &&
          hoveredTransitStopId &&
          transitStopsById[hoveredTransitStopId] && (
            <MapOverlayMarker
              position={{
                lat: transitStopsById[hoveredTransitStopId].lat,
                lng: transitStopsById[hoveredTransitStopId].lng,
              }}
              anchor="bottom"
              interactive={false}
              zIndex={78}
            >
              {(() => {
                const st = transitStopsById[hoveredTransitStopId];
                const uniqueCodes = Array.from(new Set(st.services.map((s) => s.serviceCode)));
                const uniqueDests = Array.from(new Set(st.services.map((s) => s.destination)));
                return (
                  <div className="mb-4 max-w-[240px] rounded-lg border border-slate-200 bg-white/98 px-2.5 py-1.5 text-[11px] leading-tight text-slate-800 shadow-lg">
                    <div className="font-bold text-slate-900">
                      {st.name}
                      {st.indicator ? (
                        <span
                          className={`ml-1 font-semibold ${
                            st.mode === 'tram' ? 'text-pink-700' : 'text-sky-700'
                          }`}
                        >
                          ({st.indicator})
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-600">
                      {st.hasScheduledService
                        ? st.mode === 'tram'
                          ? `Metrolink · ${uniqueDests.slice(0, 2).join(' / ')}`
                          : `Routes: ${uniqueCodes.slice(0, 8).join(', ')}${uniqueCodes.length > 8 ? ` +${uniqueCodes.length - 8}` : ''}`
                        : 'No scheduled service in this feed'}
                    </div>
                  </div>
                );
              })()}
            </MapOverlayMarker>
          )}

        {/* Hover tooltip for moving simulated vehicle */}
        {timetableSimVisible && hoveredSimVehicle && (
          <MapOverlayMarker
            position={{ lat: hoveredSimVehicle.lat, lng: hoveredSimVehicle.lng }}
            anchor="bottom"
            interactive={false}
            zIndex={82}
          >
            <div className="mb-4 max-w-[250px] rounded-lg border border-slate-200 bg-white/98 px-2.5 py-1.5 text-[11px] leading-tight text-slate-800 shadow-lg">
              <div className="flex items-baseline gap-1.5">
                <span
                  className={`font-mono font-bold ${
                    hoveredSimVehicle.mode === 'tram' ? 'text-pink-700' : 'text-sky-800'
                  }`}
                >
                  {hoveredSimVehicle.mode === 'tram'
                    ? `Tram ${hoveredSimVehicle.serviceCode}`
                    : `Bus ${hoveredSimVehicle.serviceCode}`}
                </span>
                <span className="font-semibold text-slate-900 truncate">
                  → {hoveredSimVehicle.destination}
                </span>
              </div>
              <div className="mt-0.5 text-[10px] text-slate-600 tabular-nums">
                {hoveredSimVehicle.isDwelling
                  ? `At ${hoveredSimVehicle.currentStopName}${
                      hoveredSimVehicle.dwellUntilSec !== null
                        ? ` · dep ${formatSimTime(hoveredSimVehicle.dwellUntilSec)}`
                        : ''
                    }`
                  : `Next: ${hoveredSimVehicle.nextStopName} · ${formatSimTime(hoveredSimVehicle.nextStopArrivalSec)}`}
              </div>
            </div>
          </MapOverlayMarker>
        )}

        <MapCameraController cameraRef={mapCameraRef} onZoomChange={setMapZoom} />
        <RecenterButton
          containerRef={containerRef}
          onFocusTownCentre={handleFocusTownCentre}
        />
      </Map>

      {/* Top-left Oldham Young Futures label & Basemap Switcher: Map | Satellite | Clear */}
      <div className="pointer-events-none absolute left-2.5 right-14 top-2.5 z-20 flex flex-wrap items-center gap-2 md:left-3 md:right-auto">
        <h1
          className={`text-sm font-bold tracking-tight whitespace-nowrap md:text-[15.5px] ${
            basemapMode === 'satellite'
              ? 'text-white [text-shadow:0_1px_4px_rgba(15,23,42,0.92),0_0_12px_rgba(15,23,42,0.7)]'
              : 'text-slate-900 [text-shadow:0_0_8px_rgba(255,255,255,0.98),0_1px_2px_rgba(255,255,255,0.96)]'
          }`}
        >
          Oldham Young Futures
        </h1>
        <div
          role="group"
          aria-label="Map background style"
          className="pointer-events-auto inline-flex overflow-hidden rounded-lg border border-slate-200/95 bg-white/98 text-[11px] font-semibold shadow-md backdrop-blur-sm md:text-xs"
        >
          {(
            [
              { id: 'map', label: 'Map', title: 'Standard Google Map with civic landmarks' },
              { id: 'satellite', label: 'Satellite', title: 'Aerial satellite imagery' },
              {
                id: 'clean',
                label: 'Clear',
                title: 'Clean Oldham map only — hides all Google place icons, transit badges, and text labels',
              },
            ] as const
          ).map((item, idx) => {
            const active = basemapMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                title={item.title}
                onClick={() => handleChangeBasemapMode(item.id)}
                className={`min-h-[36px] px-2.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer md:min-h-0 md:px-3 ${
                  idx > 0 ? 'border-l border-slate-200' : ''
                } ${
                  active
                    ? item.id === 'clean'
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Slim mobile-only Asylum total strip when no sheet is open (never overlaps panels) */}
      {asylumVisible && !panelOpen && !dataCoverageOpen && !methodologyOpen && !accessPickPointMode && (
        <div
          role="region"
          aria-label="Asylum support borough total"
          className="pointer-events-auto absolute left-2.5 right-14 top-13 z-10 flex items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white/95 px-2.5 py-1.5 text-[11px] text-slate-800 shadow-sm backdrop-blur-sm md:hidden"
        >
          <span className="truncate font-semibold tabular-nums">
            {OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL} Home Office asylum support · 25 UASC
          </span>
          <span className="shrink-0 text-[10px] text-slate-500">Sep 2026</span>
        </div>
      )}

      {/* Floating Pick-on-map banner (especially helpful on mobile after sheet auto-collapses) */}
      {accessPickPointMode && (
        <div
          role="status"
          className="pointer-events-auto absolute left-2.5 right-14 top-13 z-20 flex items-center justify-between gap-2 rounded-lg border border-teal-300 bg-teal-900/95 px-3 py-2 text-xs font-medium text-white shadow-lg md:left-1/2 md:right-auto md:top-3 md:-translate-x-1/2"
        >
          <span className="truncate">Tap anywhere in Oldham to set travel-time place</span>
          <button
            type="button"
            onClick={() => setAccessPickPointMode(false)}
            className="shrink-0 rounded bg-white/15 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/25 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Compact Vertical Layers Panel, Separate Legends, Unified Ward Details & Data Coverage */}
      <LayersPanel
        onClearAllLayers={handleClearAllLayers}
        wardsVisible={wardsVisible}
        onToggleWardsVisible={handleToggleWardsVisible}
        districtsVisible={districtsVisible}
        onToggleDistrictsVisible={handleToggleDistrictsVisible}
        population2025Visible={population2025Visible}
        onTogglePopulation2025Visible={handleTogglePopulation2025Visible}
        population2024Visible={population2024Visible}
        onTogglePopulation2024Visible={handleTogglePopulation2024Visible}
        deprivationVisible={deprivationVisible}
        onToggleDeprivationVisible={handleToggleDeprivationVisible}
        ethnicityVisible={ethnicityVisible}
        onToggleEthnicityVisible={handleToggleEthnicityVisible}
        ethnicityView={ethnicityView}
        onChangeEthnicityView={handleChangeEthnicityView}
        ethnicityGroup={ethnicityGroup}
        onChangeEthnicityGroup={handleChangeEthnicityGroup}
        ethnicityAgeBand={ethnicityAgeBand}
        onChangeEthnicityAgeBand={handleChangeEthnicityAgeBand}
        ethnicitySex={ethnicitySex}
        onChangeEthnicitySex={handleChangeEthnicitySex}
        ethnicityGeography={ethnicityGeography}
        onChangeEthnicityGeography={handleChangeEthnicityGeography}
        ethnicityMetric={ethnicityMetric}
        onChangeEthnicityMetric={handleChangeEthnicityMetric}
        ethnicityBoroughSummary={ethnicityBoroughSummary}
        selectedWardEthnicitySummary={selectedWardEthnicitySummary}
        selectedDistrictEthnicitySummary={selectedDistrictEthnicitySummary}
        ethnicityScale={ethnicityScale}
        disabilitySendVisible={disabilitySendVisible}
        onToggleDisabilitySendVisible={handleToggleDisabilitySendVisible}
        disabilitySendDomain={disabilitySendDomain}
        onChangeDisabilitySendDomain={handleChangeDisabilitySendDomain}
        disabilitySendDisabilityMeasure={disabilitySendDisabilityMeasure}
        onChangeDisabilitySendDisabilityMeasure={handleChangeDisabilitySendDisabilityMeasure}
        disabilitySendSendMeasure={disabilitySendSendMeasure}
        onChangeDisabilitySendSendMeasure={handleChangeDisabilitySendSendMeasure}
        disabilitySendGeography={disabilitySendGeography}
        onChangeDisabilitySendGeography={handleChangeDisabilitySendGeography}
        disabilitySendMetric={disabilitySendMetric}
        onChangeDisabilitySendMetric={handleChangeDisabilitySendMetric}
        disabilityBoroughSummary={disabilityBoroughSummary}
        selectedWardDisabilitySummary={
          selectedWardCode ? (disabilityWardSummariesByCode[selectedWardCode] ?? null) : null
        }
        selectedDistrictDisabilitySummary={
          selectedDistrict ? (disabilityDistrictSummariesByName[selectedDistrict] ?? null) : null
        }
        sendBoroughSummary={sendBoroughSummary}
        selectedWardSendSummary={
          selectedWardCode ? (sendWardSummariesByCode[selectedWardCode] ?? null) : null
        }
        selectedDistrictSendSummary={
          selectedDistrict ? (sendDistrictSummariesByName[selectedDistrict] ?? null) : null
        }
        disabilitySendScale={disabilitySendScale}
        genderProfileVisible={genderProfileVisible}
        onToggleGenderProfileVisible={handleToggleGenderProfileVisible}
        genderProfileMeasure={genderProfileMeasure}
        onChangeGenderProfileMeasure={handleChangeGenderProfileMeasure}
        genderProfileAgeBand={genderProfileAgeBand}
        onChangeGenderProfileAgeBand={handleChangeGenderProfileAgeBand}
        genderProfileGeography={genderProfileGeography}
        onChangeGenderProfileGeography={handleChangeGenderProfileGeography}
        genderBoroughSummary={genderBoroughSummary}
        selectedWardGenderSummary={
          selectedWardCode ? (genderWardSummariesByCode[selectedWardCode] ?? null) : null
        }
        selectedDistrictGenderSummary={
          selectedDistrict ? (genderDistrictSummariesByName[selectedDistrict] ?? null) : null
        }
        genderScale={genderScale}
        lgbtqVisible={lgbtqVisible}
        onToggleLgbtqVisible={handleToggleLgbtqVisible}
        lgbtqDomain={lgbtqDomain}
        onChangeLgbtqDomain={handleChangeLgbtqDomain}
        lgbtqGeography={lgbtqGeography}
        onChangeLgbtqGeography={handleChangeLgbtqGeography}
        lgbtqMetric={lgbtqMetric}
        onChangeLgbtqMetric={handleChangeLgbtqMetric}
        lgbtqBoroughSummary={lgbtqBoroughSummary}
        selectedWardLgbtqSummary={
          selectedWardCode ? (lgbtqWardSummariesByCode[selectedWardCode] ?? null) : null
        }
        selectedDistrictLgbtqSummary={
          selectedDistrict ? (lgbtqDistrictSummariesByName[selectedDistrict] ?? null) : null
        }
        lgbtqScale={lgbtqScale}
        fsmVisible={fsmVisible}
        onToggleFsmVisible={handleToggleFsmVisible}
        fsmPhase={fsmPhase}
        onChangeFsmPhase={handleChangeFsmPhase}
        fsmGeography={fsmGeography}
        onChangeFsmGeography={handleChangeFsmGeography}
        fsmMetric={fsmMetric}
        onChangeFsmMetric={handleChangeFsmMetric}
        fsmBoroughSummary={fsmBoroughSummary}
        selectedWardFsmSummary={
          selectedWardCode ? (fsmWardSummariesByCode[selectedWardCode] ?? null) : null
        }
        selectedDistrictFsmSummary={
          selectedDistrict ? (fsmDistrictSummariesByName[selectedDistrict] ?? null) : null
        }
        fsmScale={fsmScale}
        earlyHelpCscVisible={earlyHelpCscVisible}
        onToggleEarlyHelpCscVisible={handleToggleEarlyHelpCscVisible}
        onFocusEarlyHelpHub={handleFocusEarlyHelpHub}
        popProjectionsVisible={popProjectionsVisible}
        onTogglePopProjectionsVisible={handleTogglePopProjectionsVisible}
        popProjTargetYear={popProjTargetYear}
        onChangePopProjTargetYear={handleChangePopProjTargetYear}
        popProjAgeBand={popProjAgeBand}
        onChangePopProjAgeBand={handleChangePopProjAgeBand}
        popProjView={popProjView}
        onChangePopProjView={handleChangePopProjView}
        popProjGeography={popProjGeography}
        onChangePopProjGeography={handleChangePopProjGeography}
        popProjBoroughSummary={popProjBoroughSummary}
        selectedWardPopProjSummary={
          selectedWardCode ? (popProjWardSummariesByCode[selectedWardCode] ?? null) : null
        }
        selectedDistrictPopProjSummary={
          selectedDistrict ? (popProjDistrictSummariesByName[selectedDistrict] ?? null) : null
        }
        popProjScale={popProjScale}
        youngCarersVisible={youngCarersVisible}
        onToggleYoungCarersVisible={handleToggleYoungCarersVisible}
        youngCarersAgeGroup={youngCarersAgeGroup}
        onChangeYoungCarersAgeGroup={handleChangeYoungCarersAgeGroup}
        youngCarersIntensity={youngCarersIntensity}
        onChangeYoungCarersIntensity={handleChangeYoungCarersIntensity}
        youngCarersGeography={youngCarersGeography}
        onChangeYoungCarersGeography={handleChangeYoungCarersGeography}
        youngCarersMetric={youngCarersMetric}
        onChangeYoungCarersMetric={handleChangeYoungCarersMetric}
        youngCarersBoroughSummary={youngCarersBoroughSummary}
        selectedWardYoungCarersSummary={
          selectedWardCode ? (youngCarersWardSummariesByCode[selectedWardCode] ?? null) : null
        }
        selectedDistrictYoungCarersSummary={
          selectedDistrict ? (youngCarersDistrictSummariesByName[selectedDistrict] ?? null) : null
        }
        youngCarersScale={youngCarersScale}
        parksOpenSpaceVisible={parksOpenSpaceVisible}
        onToggleParksOpenSpaceVisible={handleToggleParksOpenSpaceVisible}
        parksTypology={parksTypology}
        onChangeParksTypology={handleChangeParksTypology}
        parksMetric={parksMetric}
        onChangeParksMetric={handleChangeParksMetric}
        parksGeography={parksGeography}
        onChangeParksGeography={handleChangeParksGeography}
        parksPinFilter={parksPinFilter}
        onChangeParksPinFilter={handleChangeParksPinFilter}
        parksShowPins={parksShowPins}
        onToggleParksShowPins={handleToggleParksShowPins}
        parksShowPlaygrounds={parksShowPlaygrounds}
        onToggleParksShowPlaygrounds={handleToggleParksShowPlaygrounds}
        parksFilteredSiteCount={filteredParkSites.length}
        parksBoroughSummary={parksBoroughSummary}
        selectedWardParksSummary={
          selectedWardCode ? (parksWardSummariesByCode[selectedWardCode] ?? null) : null
        }
        selectedDistrictParksSummary={
          selectedDistrict ? (parksDistrictSummariesByName[selectedDistrict] ?? null) : null
        }
        parksScale={parksScale}
        onFocusParkSite={handleFocusParkSite}
        librariesVisible={librariesVisible}
        onToggleLibrariesVisible={handleToggleLibrariesVisible}
        librariesFilter={librariesFilter}
        onChangeLibrariesFilter={handleChangeLibrariesFilter}
        librariesShowCatchment={librariesShowCatchment}
        onToggleLibrariesShowCatchment={handleToggleLibrariesShowCatchment}
        filteredLibraries={filteredLibraries}
        selectedLibraryId={selectedLibraryId}
        onFocusLibrary={handleFocusLibrary}
        faithBuildingsVisible={faithBuildingsVisible}
        onToggleFaithBuildingsVisible={handleToggleFaithBuildingsVisible}
        faithBuildingsCategory={faithBuildingsCategory}
        onChangeFaithBuildingsCategory={handleChangeFaithBuildingsCategory}
        faithBuildingsHistoricalDistrict={faithBuildingsHistoricalDistrict}
        onChangeFaithBuildingsHistoricalDistrict={handleChangeFaithBuildingsHistoricalDistrict}
        faithBuildingsShowBadges={faithBuildingsShowBadges}
        onToggleFaithBuildingsShowBadges={handleToggleFaithBuildingsShowBadges}
        selectedFaithBuildingId={selectedFaithBuildingId}
        onFocusFaithBuilding={handleFocusFaithBuilding}
        onHoverFaithBuilding={setHoveredFaithBuilding}
        onFocusFaithHistoricalDistrict={handleFocusFaithHistoricalDistrict}
        onHoverFaithHistoricalDistrict={setHoveredFaithDistrict}
        lowIncomeVisible={lowIncomeVisible}
        onToggleLowIncomeVisible={handleToggleLowIncomeVisible}
        lowIncomeMeasure={lowIncomeMeasure}
        onChangeLowIncomeMeasure={handleChangeLowIncomeMeasure}
        lowIncomeGeography={lowIncomeGeography}
        onChangeLowIncomeGeography={handleChangeLowIncomeGeography}
        lowIncomeMetric={lowIncomeMetric}
        onChangeLowIncomeMetric={handleChangeLowIncomeMetric}
        lowIncomeBoroughSummary={lowIncomeBoroughSummary}
        selectedWardLowIncomeSummary={selectedWardLowIncomeSummary}
        selectedDistrictLowIncomeSummary={selectedDistrictLowIncomeSummary}
        lowIncomeScale={lowIncomeScale}
        neetVisible={neetVisible}
        onToggleNeetVisible={handleToggleNeetVisible}
        neetPeriod={neetPeriod}
        onChangeNeetPeriod={handleChangeNeetPeriod}
        neetFillOpacity={neetFillOpacity}
        onChangeNeetFillOpacity={handleChangeNeetFillOpacity}
        participationVisible={participationVisible}
        onToggleParticipationVisible={handleToggleParticipationVisible}
        participationScope={participationScope}
        onChangeParticipationScope={handleChangeParticipationScope}
        selectedParticipationSiteId={selectedParticipationSiteId}
        onSelectParticipationSiteId={setSelectedParticipationSiteId}
        onFocusParticipationSite={handleFocusParticipationSite}
        onHoverParticipationSite={setHoveredParticipationSite}
        exclusionsVisible={exclusionsVisible}
        onToggleExclusionsVisible={handleToggleExclusionsVisible}
        exclusionsPeriod={exclusionsPeriod}
        onChangeExclusionsPeriod={handleChangeExclusionsPeriod}
        exclusionsHeatmapMetric={exclusionsHeatmapMetric}
        onChangeExclusionsHeatmapMetric={handleChangeExclusionsHeatmapMetric}
        exclusionsHeatmapRadius={exclusionsHeatmapRadius}
        onChangeExclusionsHeatmapRadius={handleChangeExclusionsHeatmapRadius}
        exclusionsShowSchoolDots={exclusionsShowSchoolDots}
        onToggleExclusionsShowSchoolDots={handleToggleExclusionsShowSchoolDots}
        selectedExclusionUrn={selectedExclusionUrn}
        onSelectExclusionUrn={setSelectedExclusionUrn}
        schoolAttendanceVisible={schoolAttendanceVisible}
        onToggleSchoolAttendanceVisible={handleToggleSchoolAttendanceVisible}
        schoolAttendancePeriod={schoolAttendancePeriod}
        onChangeSchoolAttendancePeriod={handleChangeSchoolAttendancePeriod}
        schoolAttendancePhase={schoolAttendancePhase}
        onChangeSchoolAttendancePhase={handleChangeSchoolAttendancePhase}
        schoolAttendanceGeography={schoolAttendanceGeography}
        onChangeSchoolAttendanceGeography={handleChangeSchoolAttendanceGeography}
        schoolAttendanceShowPins={schoolAttendanceShowPins}
        onToggleSchoolAttendanceShowPins={handleToggleSchoolAttendanceShowPins}
        schoolAttendanceBoroughSummary={schoolAttendanceSummaries.borough}
        selectedWardSchoolAttendanceSummary={selectedWardSchoolAttendanceSummary}
        selectedDistrictSchoolAttendanceSummary={selectedDistrictSchoolAttendanceSummary}
        selectedAttendanceUrn={selectedAttendanceUrn}
        onSelectAttendanceUrn={setSelectedAttendanceUrn}
        persistentAbsenceVisible={persistentAbsenceVisible}
        onTogglePersistentAbsenceVisible={handleTogglePersistentAbsenceVisible}
        persistentAbsencePeriod={persistentAbsencePeriod}
        onChangePersistentAbsencePeriod={handleChangePersistentAbsencePeriod}
        persistentAbsencePhase={persistentAbsencePhase}
        onChangePersistentAbsencePhase={handleChangePersistentAbsencePhase}
        persistentAbsenceMetric={persistentAbsenceMetric}
        onChangePersistentAbsenceMetric={handleChangePersistentAbsenceMetric}
        persistentAbsenceRadius={persistentAbsenceRadius}
        onChangePersistentAbsenceRadius={handleChangePersistentAbsenceRadius}
        persistentAbsenceShowDots={persistentAbsenceShowDots}
        onTogglePersistentAbsenceShowDots={handleTogglePersistentAbsenceShowDots}
        persistentAbsenceBoroughSummary={persistentAbsenceSummaries.borough}
        selectedWardPersistentAbsenceSummary={selectedWardPersistentAbsenceSummary}
        selectedDistrictPersistentAbsenceSummary={selectedDistrictPersistentAbsenceSummary}
        selectedPersistentAbsenceUrn={selectedPersistentAbsenceUrn}
        onSelectPersistentAbsenceUrn={setSelectedPersistentAbsenceUrn}
        wardAttainmentVisible={wardAttainmentVisible}
        onToggleWardAttainmentVisible={handleToggleWardAttainmentVisible}
        wardAttainmentMeasure={wardAttainmentMeasure}
        onChangeWardAttainmentMeasure={handleChangeWardAttainmentMeasure}
        wardAttainmentGeography={wardAttainmentGeography}
        onChangeWardAttainmentGeography={handleChangeWardAttainmentGeography}
        wardAttainmentBoroughSummary={wardAttainmentSummaries.borough}
        selectedWardAttainmentSummary={selectedWardAttainmentSummary}
        selectedDistrictAttainmentSummary={selectedDistrictAttainmentSummary}
        wardAttainmentScale={wardAttainmentScale}
        apprenticeshipVisible={apprenticeshipVisible}
        onToggleApprenticeshipVisible={handleToggleApprenticeshipVisible}
        apprenticeshipShowPins={apprenticeshipShowPins}
        onToggleApprenticeshipShowPins={handleToggleApprenticeshipShowPins}
        selectedApprenticeshipSiteId={selectedApprenticeshipSiteId}
        onFocusApprenticeshipSite={handleFocusApprenticeshipSite}
        onHoverApprenticeshipSite={setHoveredApprenticeshipAnchor}
        youthUnemploymentVisible={youthUnemploymentVisible}
        onToggleYouthUnemploymentVisible={handleToggleYouthUnemploymentVisible}
        youthUnemploymentGeography={youthUnemploymentGeography}
        onChangeYouthUnemploymentGeography={handleChangeYouthUnemploymentGeography}
        youthUnemploymentBoroughSummary={youthUnemploymentSummaries.borough}
        selectedWardYouthUnemploymentSummary={selectedWardYouthUnemploymentSummary}
        selectedDistrictYouthUnemploymentSummary={selectedDistrictYouthUnemploymentSummary}
        youthUnemploymentScale={youthUnemploymentScale}
        destinationMeasuresVisible={destinationMeasuresVisible}
        onToggleDestinationMeasuresVisible={handleToggleDestinationMeasuresVisible}
        destinationMeasuresShowBadges={destinationMeasuresShowBadges}
        onToggleDestinationMeasuresShowBadges={handleToggleDestinationMeasuresShowBadges}
        onFocusDestinationHub={handleFocusDestinationHub}
        camhsVisible={camhsVisible}
        onToggleCamhsVisible={handleToggleCamhsVisible}
        camhsTab={camhsTab}
        onChangeCamhsTab={handleChangeCamhsTab}
        camhsShowPins={camhsShowPins}
        onToggleCamhsShowPins={handleToggleCamhsShowPins}
        selectedCamhsSiteId={selectedCamhsSiteId}
        onFocusCamhsSite={handleFocusCamhsSite}
        onHoverCamhsSite={setHoveredCamhsSite}
        obesityVisible={obesityVisible}
        onToggleObesityVisible={handleToggleObesityVisible}
        obesityStage={obesityStage}
        onChangeObesityStage={handleChangeObesityStage}
        obesityShowPins={obesityShowPins}
        onToggleObesityShowPins={handleToggleObesityShowPins}
        onFocusObesityOutlier={handleFocusObesityOutlier}
        educationPack={educationPack}
        educationPackLoading={educationPackLoading}
        educationPackError={educationPackError}
        activePolygonShadingMode={polygonShadingMode}
        onFocusPolygonLayer={handleFocusPolygonLayer}
        asylumVisible={asylumVisible}
        onToggleAsylumVisible={handleToggleAsylumVisible}
        existingOfferVisible={existingOfferVisible}
        onToggleExistingOfferVisible={handleToggleExistingOfferVisible}
        existingOfferSelectedGroups={existingOfferSelectedGroups}
        onChangeExistingOfferSelectedGroups={(next) => {
          setExistingOfferSelectedGroups(next);
          setHoveredOfferVenueId(null);
        }}
        existingOfferPillar={existingOfferPillar}
        onChangeExistingOfferPillar={(next) => {
          setExistingOfferPillar(next);
          setHoveredOfferVenueId(null);
        }}
        existingOfferPrimaryGroupOnly={existingOfferPrimaryGroupOnly}
        onChangeExistingOfferPrimaryGroupOnly={(next) => {
          setExistingOfferPrimaryGroupOnly(next);
          setHoveredOfferVenueId(null);
        }}
        existingOfferCategory={existingOfferCategory}
        onChangeExistingOfferCategory={(next) => {
          setExistingOfferCategory(next);
          setHoveredOfferVenueId(null);
        }}
        existingOfferSearch={existingOfferSearch}
        onChangeExistingOfferSearch={setExistingOfferSearch}
        filteredExistingOfferVenues={filteredExistingOffer.venues}
        totalFilteredOffers={filteredExistingOffer.totalOffers}
        filteredExistingOfferOutreach={filteredExistingOffer.outreachRecords}
        selectedOfferVenueWithOffers={selectedOfferVenueWithOffers}
        onSelectOfferVenueId={handleSelectOfferVenue}
        onHoverOfferVenueId={setHoveredOfferVenueId}
        hafProvisionVisible={hafProvisionVisible}
        onToggleHafProvisionVisible={handleToggleHafProvisionVisible}
        hafSelectedStatuses={hafSelectedStatuses}
        onChangeHafSelectedStatuses={(next) => {
          setHafSelectedStatuses(next);
          setHoveredHafOfferId(null);
        }}
        hafSelectedActivities={hafSelectedActivities}
        onChangeHafSelectedActivities={(next) => {
          setHafSelectedActivities(next);
          setHoveredHafOfferId(null);
        }}
        hafAgeBand={hafAgeBand}
        onChangeHafAgeBand={(next) => {
          setHafAgeBand(next);
          setHoveredHafOfferId(null);
        }}
        hafSendOnly={hafSendOnly}
        onChangeHafSendOnly={(next) => {
          setHafSendOnly(next);
          setHoveredHafOfferId(null);
        }}
        filteredHafOffers={filteredHafOffers}
        selectedHafOffer={selectedHafOffer}
        onSelectHafOfferId={handleSelectHafOffer}
        activitiesAccessVisible={activitiesAccessVisible}
        onToggleActivitiesAccessVisible={handleToggleActivitiesAccessVisible}
        activityGapMapVisible={activityGapMapVisible}
        onToggleActivityGapMapVisible={handleToggleActivityGapMapVisible}
        activitiesAccessProps={activitiesAccessProps}
        healthServicesVisible={healthServicesVisible}
        onToggleHealthServicesVisible={handleToggleHealthServicesVisible}
        healthSearch={healthSearch}
        onChangeHealthSearch={setHealthSearch}
        healthCategoryFilter={healthCategoryFilter}
        onChangeHealthCategoryFilter={(next) => {
          setHealthCategoryFilter(next);
          setHoveredHealthVenueId(null);
          setHoveredHealthCluster(null);
        }}
        healthWardFilter={healthWardFilter}
        onChangeHealthWardFilter={(next) => {
          setHealthWardFilter(next);
          setHoveredHealthVenueId(null);
          setHoveredHealthCluster(null);
        }}
        healthAgeFilter={healthAgeFilter}
        onChangeHealthAgeFilter={(next) => {
          setHealthAgeFilter(next);
          setHoveredHealthVenueId(null);
          setHoveredHealthCluster(null);
        }}
        filteredHealthVenues={filteredHealthData.venues}
        filteredNonMappedHealthServices={filteredHealthData.nonMappedServices}
        totalFilteredHealthServices={filteredHealthData.totalMappedServices}
        selectedHealthVenue={selectedHealthVenue}
        onSelectHealthVenueId={handleSelectHealthVenue}
        onHoverHealthVenueId={setHoveredHealthVenueId}
        onAnalyseHealthVenueTransport={handleAnalyseHealthVenueTransport}
        educationPlacesVisible={educationPlacesVisible}
        onToggleEducationPlacesVisible={handleToggleEducationPlacesVisible}
        educationCategory={educationCategory}
        onChangeEducationCategory={(next) => {
          setEducationCategory(next);
          setHoveredEducationPosKey(null);
          setHoveredEducationCluster(null);
        }}
        educationWardFilter={educationWardFilter}
        onChangeEducationWardFilter={(next) => {
          setEducationWardFilter(next);
          setHoveredEducationPosKey(null);
          setHoveredEducationCluster(null);
        }}
        educationSearch={educationSearch}
        onChangeEducationSearch={setEducationSearch}
        educationPinColorMode={educationPinColorMode}
        onChangeEducationPinColorMode={handleChangeEducationPinColorMode}
        pupilProfileDataset={pupilProfileDataset}
        pupilProfileLoading={pupilProfileLoading}
        pupilProfileError={pupilProfileError}
        onRefreshPupilProfiles={handleRefreshPupilProfiles}
        onUploadPupilProfileCsv={handleUploadPupilProfileCsv}
        filteredEducationRecords={filteredEducation.records}
        filteredEducationPositions={filteredEducation.positions}
        educationDistinctWardCount={filteredEducation.distinctWardCount}
        selectedEducationPositionGroup={selectedEducationPositionGroup}
        onSelectEducationPositionKey={handleSelectEducationPositionKey}
        onFocusSchoolByUrn={handleFocusSchoolByUrn}
        onHoverEducationPositionKey={setHoveredEducationPosKey}
        linkedOfferVenuesForEducationSelection={linkedOfferVenuesForEducationSelection}
        educationCoverageVisible={educationCoverageVisible}
        onToggleEducationCoverageVisible={handleToggleEducationCoverageVisible}
        educationCoverageRadius={educationCoverageRadius}
        onChangeEducationCoverageRadius={handleChangeEducationCoverageRadius}
        educationCoverageColorMode={educationCoverageColorMode}
        onChangeEducationCoverageColorMode={handleChangeEducationCoverageColorMode}
        pupilsHeatmapVisible={pupilsHeatmapVisible}
        onTogglePupilsHeatmapVisible={handleTogglePupilsHeatmapVisible}
        pupilsHeatmapMetric={pupilsHeatmapMetric}
        onChangePupilsHeatmapMetric={handleChangePupilsHeatmapMetric}
        pupilsHeatmapRadius={pupilsHeatmapRadius}
        onChangePupilsHeatmapRadius={handleChangePupilsHeatmapRadius}
        pupilsHeatmapPoints={pupilsHeatmapPoints}
        busStopsVisible={busStopsVisible}
        onToggleBusStopsVisible={handleToggleBusStopsVisible}
        busRoutesVisible={busRoutesVisible}
        onToggleBusRoutesVisible={handleToggleBusRoutesVisible}
        tramStopsVisible={tramStopsVisible}
        onToggleTramStopsVisible={handleToggleTramStopsVisible}
        tramRoutesVisible={tramRoutesVisible}
        onToggleTramRoutesVisible={handleToggleTramRoutesVisible}
        publicTransportAccessVisible={publicTransportAccessVisible}
        onTogglePublicTransportAccessVisible={handleTogglePublicTransportAccessVisible}
        accessPlace={accessPlace}
        accessPlaceOptions={accessPlaceOptions}
        onChangeAccessPlace={setAccessPlace}
        accessPickPointMode={accessPickPointMode}
        onToggleAccessPickPointMode={(next) => {
          setAccessPickPointMode(next);
          if (next && isMobileViewport()) {
            setPanelOpen(false);
          }
        }}
        accessDirection={accessDirection}
        onChangeAccessDirection={setAccessDirection}
        accessDate={accessDate}
        onChangeAccessDate={(d) => {
          setAccessDate(d);
          setAccessActiveShortcut(null);
        }}
        accessDepartureTimeSec={accessDepartureTimeSec}
        onChangeAccessDepartureTimeSec={(s) => {
          setAccessDepartureTimeSec(s);
          setAccessActiveShortcut(null);
        }}
        accessActiveShortcut={accessActiveShortcut}
        onSelectAccessShortcut={handleSelectAccessShortcut}
        accessHeatmap={accessHeatmap}
        accessLoading={accessLoading}
        accessError={accessError}
        selectedAccessJourney={selectedAccessJourney}
        accessJourneyLoading={accessJourneyLoading}
        onClearSelectedAccessJourney={() => {
          setSelectedAccessCell(null);
          setSelectedAccessJourney(null);
        }}
        transitLoading={transitLoading}
        transitError={transitError}
        transitMeta={transitDataset?.meta ?? null}
        transitSearch={transitSearch}
        onChangeTransitSearch={setTransitSearch}
        transitWardFilter={transitWardFilter}
        onChangeTransitWardFilter={setTransitWardFilter}
        filteredTransitStops={filteredTransitStops}
        filteredTransitServices={filteredTransitServices}
        selectedTransitStop={selectedTransitStop}
        onSelectTransitStopId={handleSelectTransitStopId}
        selectedTransitService={selectedTransitService}
        selectedTransitVariant={selectedTransitVariant}
        onSelectTransitRouteVariant={handleSelectTransitRouteVariant}
        onClearTransitRouteSelection={handleClearTransitRouteSelection}
        showFullRouteBeyondOldham={showFullRouteBeyondOldham}
        onToggleShowFullRouteBeyondOldham={handleToggleShowFullRouteBeyondOldham}
        onFitSelectedTransitRoute={handleFitSelectedTransitRoute}
        onFocusTownCentre={handleFocusTownCentre}
        onRefreshOfficialTransitFeeds={handleRefreshOfficialTransitFeeds}
        onUploadLocalTransitFeeds={handleUploadLocalTransitFeeds}
        timetableSimVisible={timetableSimVisible}
        onToggleTimetableSimVisible={handleToggleTimetableSimVisible}
        simActiveVehicleCount={activeSimVehicles.length}
        nearbyStopDepartures={nearbyStopDeparturesForSelectedVenue}
        nearbyDeparturesLoading={scheduleLoading}
        departuresTimeLabel={departuresTimeLabel}
        onFilterSimulationToService={handleFilterSimulationToService}
        geography={geography}
        onChangeGeography={handleChangeGeography2024}
        ageBand={ageBand}
        onChangeAgeBand={handleChangeAgeBand2024}
        sex={sex}
        onChangeSex={handleChangeSex2024}
        metric={metric}
        onChangeMetric={handleChangeMetric2024}
        geography2025={geography2025}
        onChangeGeography2025={handleChangeGeography2025}
        ageBand2025={ageBand2025}
        onChangeAgeBand2025={handleChangeAgeBand2025}
        metric2025={metric2025}
        onChangeMetric2025={handleChangeMetric2025}
        deprivationMeasure={deprivationMeasure}
        onChangeDeprivationMeasure={handleChangeDeprivationMeasure}
        selectedWardCode={selectedWardCode}
        onSelectWardCode={(code) => {
          setSelectedDistrict('');
          setSelectedWardCode(code);
          if (code && WARDS_BY_CODE[code]) {
            mapCameraRef.current?.panTo(WARDS_BY_CODE[code].center);
          }
        }}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={(dist) => {
          setSelectedWardCode('');
          setSelectedDistrict(dist);
          if (dist) {
            const match = DISTRICTS.find((d) => d.district === dist);
            if (match) {
              mapCameraRef.current?.panTo(match.center);
            }
          }
        }}
        official2025BoroughSummary={official2025BoroughSummary}
        boroughSummary2024={boroughSummary2024}
        selectedWardPop2024Summary={selectedWardPop2024Summary}
        selectedDistrictPop2024Summary={selectedDistrictPop2024Summary}
        selectedWardParentDistrict2024Summary={selectedWardParentDistrict2024Summary}
        boroughSummary2025={boroughSummary2025}
        selectedWardPop2025Summary={selectedWardPop2025Summary}
        selectedDistrictPop2025Summary={selectedDistrictPop2025Summary}
        selectedWardParentDistrict2025Summary={selectedWardParentDistrict2025Summary}
        populationScale={activePopulationScale}
        deprivationOverview={deprivationOverview}
        selectedWardDeprivation={selectedWardDeprivation}
        deprivationThreshold={deprivationThreshold}
        onChangeDeprivationThreshold={handleChangeDeprivationThreshold}
        populationByDeprivation={populationByDeprivation}
        onHoverWardCode={setHoveredKey}
        selectedVenue={selectedVenue}
        onSelectVenueId={handleSelectVenue}
        onHoverVenueId={setHoveredVenueId}
        isOpen={panelOpen}
        onToggleOpen={() => {
          setPanelOpen((prev) => {
            const next = !prev;
            if (next && isMobileViewport()) {
              setDataCoverageOpen(false);
              setMethodologyOpen(false);
            }
            return next;
          });
        }}
        mobileTab={mobileTab}
        onChangeMobileTab={setMobileTab}
      />

      {/* Compact Timetable Simulation Playback Bar & Selected Vehicle Inspector */}
      <TimetablePlaybackBar
        visible={timetableSimVisible}
        onClose={() => handleToggleTimetableSimVisible(false)}
        panelOpen={panelOpen}
        mobileSheetOpen={panelOpen || dataCoverageOpen || methodologyOpen}
        simDate={simDate}
        onChangeSimDate={handleChangeSimDate}
        simTimeSec={simTimeSec}
        onChangeSimTimeSec={handleChangeSimTimeSec}
        isPlaying={simPlaying}
        onTogglePlay={() => setSimPlaying((prev) => !prev)}
        speed={simSpeed}
        onChangeSpeed={setSimSpeed}
        activeShortcut={simActiveShortcut}
        onSelectShortcut={handleSelectSimShortcut}
        filterServiceId={simFilterServiceId}
        onChangeFilterServiceId={handleFilterSimulationToService}
        availableServices={simAvailableServices}
        schedule={dailySchedule}
        scheduleLoading={scheduleLoading}
        scheduleError={scheduleError}
        onRetrySchedule={handleRetrySchedule}
        busRoutesVisible={busRoutesVisible}
        onToggleBusRoutesVisible={handleToggleBusRoutesVisible}
        tramRoutesVisible={tramRoutesVisible}
        onToggleTramRoutesVisible={handleToggleTramRoutesVisible}
        activeBusCount={activeSimBusCount}
        activeTramCount={activeSimTramCount}
        selectedVehicle={selectedSimVehicle}
        onClearSelectedVehicle={() => {
          setSelectedSimTripId('');
          setFollowSelectedVehicle(false);
        }}
        followSelectedVehicle={followSelectedVehicle}
        onToggleFollowSelectedVehicle={() => setFollowSelectedVehicle((prev) => !prev)}
        onShowSelectedVehicleRoute={handleShowSelectedVehicleRoute}
      />

      {/* Hover inspector is mounted cleanly down the right-hand stack below */}

      {/* Mobile-only tap-to-dismiss backdrop when Data coverage, Stakeholder Matrix, or Sources sheet is open */}
      {(dataCoverageOpen || methodologyOpen || stakeholderPackOpen) && (
        <div
          aria-hidden="true"
          onClick={() => {
            setDataCoverageOpen(false);
            setMethodologyOpen(false);
            setStakeholderPackOpen(false);
          }}
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Bottom-left compact utility bar on desktop (md:, aligned strictly to the 356px left panel width); mobile opens Coverage & Sources as clean bottom sheets */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-start md:inset-x-auto md:bottom-7 md:left-3 md:w-[356px]">
        <div className="pointer-events-auto flex w-full flex-col items-start md:flex-col-reverse">
          {/* Desktop-only compact utility trigger bar (mobile uses the bottom dock) */}
          <div className="hidden w-full grid-cols-3 overflow-hidden rounded-xl border border-slate-200/90 bg-white/95 shadow-md backdrop-blur-sm md:grid">
            <button
              type="button"
              aria-expanded={stakeholderPackOpen}
              aria-label="Toggle Data export downloads"
              title="Data export (Excel · CSV · Reports)"
              onClick={() => {
                setStakeholderPackOpen((prev) => {
                  const next = !prev;
                  if (next) {
                    setDataCoverageOpen(false);
                    setMethodologyOpen(false);
                  }
                  return next;
                });
              }}
              className={`flex items-center justify-center gap-1.5 px-2 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer ${
                stakeholderPackOpen
                  ? 'bg-teal-50 text-teal-900'
                  : 'text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Download className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
              <span className="truncate">Export</span>
              {stakeholderPackOpen ? (
                <ChevronDown className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
              ) : (
                <ChevronUp className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              aria-expanded={dataCoverageOpen}
              aria-label="Toggle Data coverage"
              title="Data coverage (Availability & data gaps)"
              onClick={() => {
                setDataCoverageOpen((prev) => {
                  const next = !prev;
                  if (next) {
                    setMethodologyOpen(false);
                    setStakeholderPackOpen(false);
                  }
                  return next;
                });
              }}
              className={`flex items-center justify-center gap-1.5 border-l border-slate-200/80 px-2 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer ${
                dataCoverageOpen
                  ? 'bg-teal-50 text-teal-900'
                  : 'text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Database className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
              <span className="truncate">Coverage</span>
              {dataCoverageOpen ? (
                <ChevronDown className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
              ) : (
                <ChevronUp className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              aria-expanded={methodologyOpen}
              aria-label="Toggle Sources and methodology"
              title="Sources & methodology (ONS · Census 2021 · DWP · DfE · TfGM)"
              onClick={() => {
                setMethodologyOpen((prev) => {
                  const next = !prev;
                  if (next) {
                    setDataCoverageOpen(false);
                    setStakeholderPackOpen(false);
                  }
                  return next;
                });
              }}
              className={`flex items-center justify-center gap-1.5 border-l border-slate-200/80 px-2 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer ${
                methodologyOpen
                  ? 'bg-teal-50 text-teal-900'
                  : 'text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Info className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
              <span className="truncate">Sources</span>
              {methodologyOpen ? (
                <ChevronDown className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
              ) : (
                <ChevronUp className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              )}
            </button>
          </div>

          {stakeholderPackOpen && (
            <section
              aria-label="Oldham Young Futures Data Export Downloads"
              className="fixed inset-x-0 bottom-0 z-40 flex max-h-[78dvh] flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl md:static md:mb-2 md:w-full md:max-h-[calc(100vh-8rem)] md:rounded-xl md:border md:border-slate-200/95 md:bg-white/98 md:shadow-lg md:backdrop-blur-sm"
            >
              <div className="shrink-0 border-b border-slate-100 px-3.5 pb-2 pt-2.5 md:px-3.5 md:pb-2 md:pt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 md:text-xs">
                      Data export
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      185 directory offers · 280 consolidated rows · 173 providers · 815 source records
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStakeholderPackOpen(false)}
                    aria-label="Close Data export downloads"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer md:h-auto md:w-auto md:p-1 md:text-slate-400"
                  >
                    <X className="h-4 w-4 md:h-3.5 md:w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2 overflow-y-auto p-3.5 md:p-3">
                <a
                  href="/stakeholder-engagement/Oldham%20Young%20Futures%20-%20Existing%20Offer%20and%20Stakeholder%20Matrix.xlsx"
                  download="Oldham Young Futures - Existing Offer and Stakeholder Matrix.xlsx"
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#1B365D]/20 bg-[#1B365D]/5 px-3 py-2.5 text-left transition-colors hover:bg-[#1B365D]/10"
                >
                  <div className="flex items-center gap-2.5">
                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#1B365D]" />
                    <div className="leading-tight">
                      <div className="text-xs font-bold text-[#1B365D]">
                        Existing Offer Workbook (.xlsx)
                      </div>
                      <div className="text-[10px] text-slate-600">
                        13 tabs · 16 themes · 5 districts · 20 wards · live formulas
                      </div>
                    </div>
                  </div>
                  <Download className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" />
                </a>

                <a
                  href="/stakeholder-engagement/Oldham%20Young%20Futures%20-%20Existing%20Offer%20Master%20Matrix.csv"
                  download="Oldham Young Futures - Existing Offer Master Matrix.csv"
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5">
                    <Database className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                    <div className="leading-tight">
                      <div className="text-xs font-semibold text-slate-900">
                        Consolidated Master Matrix (.csv)
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Machine-readable UTF-8 export (280 rows × 37 columns)
                      </div>
                    </div>
                  </div>
                  <Download className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </a>

                <a
                  href="/stakeholder-engagement/Oldham%20Young%20Futures%20-%20Data%20Extraction%20and%20Reconciliation%20Report.md"
                  download="Oldham Young Futures - Data Extraction and Reconciliation Report.md"
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                    <div className="leading-tight">
                      <div className="text-xs font-semibold text-slate-900">
                        Data Extraction &amp; Reconciliation Report (.md)
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Full audit totals, deduplication log &amp; theme/ward tables
                      </div>
                    </div>
                  </div>
                  <Download className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </a>

                <a
                  href="/stakeholder-engagement/Oldham%20Young%20Futures%20-%20Missing%20Information%20Summary%20for%20Stakeholder%20Engagement.md"
                  download="Oldham Young Futures - Missing Information Summary for Stakeholder Engagement.md"
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <div className="leading-tight">
                      <div className="text-xs font-semibold text-slate-900">
                        Missing Information Summary (.md)
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Workshop briefing on unconfirmed fields &amp; priority checks
                      </div>
                    </div>
                  </div>
                  <Download className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </a>
              </div>
            </section>
          )}

          {dataCoverageOpen && (
            <section
              aria-label="Data coverage across borough, district, and ward levels"
              className="fixed inset-x-0 bottom-0 z-40 flex max-h-[78dvh] flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl md:static md:mb-2 md:w-full md:max-h-[calc(100vh-8rem)] md:rounded-xl md:border md:border-slate-200/95 md:bg-white/98 md:shadow-lg md:backdrop-blur-sm"
            >
              <div className="shrink-0 border-b border-slate-100 px-3.5 pb-2 pt-2 md:px-3 md:pb-1.5 md:pt-3">
                <div
                  aria-hidden="true"
                  className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-300 md:hidden"
                />
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 md:text-xs">Data coverage</h2>
                  <button
                    type="button"
                    onClick={() => setDataCoverageOpen(false)}
                    aria-label="Close Data coverage"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer md:h-auto md:w-auto md:p-1 md:text-slate-400"
                  >
                    <X className="h-4.5 w-4.5 md:h-3.5 md:w-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-2.5 pb-6 space-y-2 md:p-3">
                <DataCoverageSection
                  embedded
                  selectedAreaName={
                    selectedWardCode && WARDS_BY_CODE[selectedWardCode]
                      ? WARDS_BY_CODE[selectedWardCode].wardName
                      : selectedDistrict
                        ? `${selectedDistrict} District`
                        : null
                  }
                  selectedAreaType={
                    selectedWardCode ? 'ward' : selectedDistrict ? 'district' : 'borough'
                  }
                  onGoToBoroughSummary={() => {
                    setSelectedWardCode('');
                    setSelectedDistrict('');
                  }}
                  enabledCoverageOverlays={enabledCoverageOverlays}
                  onToggleCoverageOverlay={handleToggleCoverageOverlay}
                />
              </div>
            </section>
          )}

          {methodologyOpen && (
            <section
              aria-label="Sources and methodology details"
              className="fixed inset-x-0 bottom-0 z-40 flex max-h-[78dvh] flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white text-[11px] leading-relaxed text-slate-600 shadow-2xl md:static md:mb-2 md:w-full md:max-h-[calc(100vh-8rem)] md:rounded-xl md:border md:border-slate-200/95 md:bg-white/98 md:text-[10.5px] md:shadow-lg md:backdrop-blur-sm"
            >
              <div className="shrink-0 border-b border-slate-100 px-3.5 pb-2 pt-2 md:px-3 md:pb-1.5 md:pt-3">
                <div
                  aria-hidden="true"
                  className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-300 md:hidden"
                />
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 md:text-xs">
                    Sources &amp; methodology
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMethodologyOpen(false)}
                    aria-label="Close Sources and methodology"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer md:h-auto md:w-auto md:p-1 md:text-slate-400"
                  >
                    <X className="h-4.5 w-4.5 md:h-3.5 md:w-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-2.5 pb-6 space-y-2 md:p-3">
              <p>
                <strong className="text-slate-800">Borough headline (2025 ONS):</strong>{' '}
                Official 30 June 2025 ONS via Nomis mid-year estimates for Oldham (all ages 251,915; ages 8–25 60,964; ages 10–18 32,958).{' '}
                <a
                  href={ONS_MID_2025_SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-teal-800 hover:underline"
                >
                  ONS Mid-2025 release
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">Population (2025 modelled estimate):</strong>{' '}
                Reconciled from Demographics.xlsx. The workbook allocated 2025 borough age-band totals to wards using 2024 ward age profiles, with broad-band assumptions (10–15, 16–17, 18–21, 22–25; all sexes only). No all-age ward denominator, sex split, 8–9, or exact 10–18 ward breakdown. Cohort share divides the selected area by the matching 2025 Oldham modelled band total.
              </p>
              <p>
                <strong className="text-slate-800">Population (2024 ONS):</strong>{' '}
                Map share denominator is the 2024 all-age population of the selected sex in that area. Source: ONS via Nomis, 30 June 2024 · 2023 ward codes · ONS December 2024 boundaries.
              </p>
              <p>
                <strong className="text-slate-800">SEND &amp; data gaps:</strong>{' '}
                All 18–25 and 19–25 figures describe residents by age only; SEND-specific eligibility needs separate SEND data. Ward-level SEND and observed current age-by-ethnicity data remain marked as gaps (illustrative school-share ethnicity figures are excluded).
              </p>
              <p>
                <strong className="text-slate-800">Deprivation (2025):</strong>{' '}
                Ranks and national deciles show relative deprivation across England&rsquo;s 6,793 wards (1 = most deprived) and are not percentages of children or residents in poverty. Source: Oldham Council JSNA 2025; neighbourhoods allocated to wards on a best-fit basis.
              </p>
              <p>
                <strong className="text-slate-800">Ethnicity Profile:</strong>{' '}
                ONS Census 2021 table RM032 (ethnic group × sex × age). Borough figures are official LTLA E08000004 totals (242,086 usual residents). Ward and district figures aggregate all 142 Oldham Census 2021 LSOAs via the official ONS{' '}
                <span className="font-mono">LSOA21_WD24_LAD24_EW_LU</span> best-fit lookup (0 blocked areas). Unscaled Census 2021 counts only—school ethnicity shares and 2025 population scaling are not applied.{' '}
                <a
                  href={OLDHAM_ETHNICITY_2021.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-800 hover:underline"
                >
                  ONS RM032
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">Disability &amp; SEND prevalence:</strong>{' '}
                Combines two official datasets kept clearly distinct: (1) Resident Disability under the Equality Act from ONS Census 2021 table TS038 (all 142 Oldham LSOAs mapped to 20 May 2024 wards via{' '}
                <span className="font-mono">LSOA21_WD24_LAD24_EW_LU</span>; Oldham LTLA 44,249 disabled, 18.3% vs 17.3% England) alongside youth &amp; adult age-by-sex rates from ONS table RM073; and (2) DfE Special Educational Needs in England 2025/26 (Jan 2026 school census across 124 Oldham LA schools: 9,475 Total SEND, 3,575 EHC Plans, 5,900 SEN Support, aggregated by school location across 123 in-borough schools + 1 cross-border school in the borough total) plus DfE Jan 2026 0–25 EHC Plans caseload (3,959 plans).{' '}
                <a
                  href={OLDHAM_DISABILITY_SEND_DATA.sources.onsTs038Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-purple-800 hover:underline"
                >
                  ONS TS038
                </a>
                {' · '}
                <a
                  href={OLDHAM_DISABILITY_SEND_DATA.sources.dfeSenUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-purple-800 hover:underline"
                >
                  DfE SEN 2025/26
                </a>
                {' · '}
                <a
                  href={OLDHAM_DISABILITY_SEND_DATA.sources.dfeEhcpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-purple-800 hover:underline"
                >
                  DfE EHC Plans 2026
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">Gender profile (ONS Mid-2024 MYE):</strong>{' '}
                Official ONS Mid-2024 ward population estimates by sex and single year of age across all 20 May 2024 Oldham wards and 5 districts (Female share %, Male share %, and sex ratio — males per 100 females — across All ages, 10–18, 10–25, 16–24, and 8–25).
              </p>
              <p>
                <strong className="text-slate-800">LGBTQ+ estimates (ONS Census 2021):</strong>{' '}
                Official ONS Census 2021 tables TS077 (Sexual orientation, ages 16+: 4,180 / 2.23% LGB+ in Oldham vs 3.17% England; RM177 ages 16–24: 1,047 / 3.90%) and TS078 (Gender identity different from sex registered at birth, ages 16+: 1,302 / 0.70% vs 0.55% England; RM035 ages 16–24: 240 / 0.89%). Ward figures are population-weighted apportionments from all 34 Oldham MSOAs using official ONS LSOA TS001 counts and{' '}
                <span className="font-mono">LSOA21_WD24_LAD24_EW_LU</span>.{' '}
                <a
                  href={OLDHAM_LGBTQ_2021_DATA.sources.onsTs077Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-fuchsia-800 hover:underline"
                >
                  ONS TS077
                </a>
                {' · '}
                <a
                  href={OLDHAM_LGBTQ_2021_DATA.sources.onsTs078Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-fuchsia-800 hover:underline"
                >
                  ONS TS078
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">Free school meals (DfE Jan 2026):</strong>{' '}
                DfE Schools, Pupils and their Characteristics 2025/26 (Jan 2026 school census) covering 107 state-funded, special and PRU schools in Oldham (16,283 of 45,794 pupils eligible = 35.6% vs 26.5% England), aggregated by school ward across Primary, Secondary, and Special/AP phases.{' '}
                <a
                  href={OLDHAM_FSM_2026_DATA.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-orange-800 hover:underline"
                >
                  DfE SPC 2025/26
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">Early Help &amp; Children&rsquo;s Social Care:</strong>{' '}
                Official DfE statutory local authority returns: Characteristics of Children in Need 2024/25 (2,653 CIN, 441 CPP, 4,196 referrals, 1,846 S47 enquiries, 543 ICPCs) and Children Looked After &amp; Care Leavers 2025/26 (622 CLA, 98/10k vs 69/10k England; 224 care leavers aged 19–21, 50% NEET), paired with 9 verified Oldham Best Start Family Hubs, District Early Help Hubs, and the MASH Front Door. Ward-level Early Help &amp; CSC caseloads are restricted to Oldham Council BI.{' '}
                <a
                  href={OLDHAM_EARLY_HELP_CSC_DATA.sources.dfeCinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-800 hover:underline"
                >
                  DfE CIN 2024/25
                </a>
                {' · '}
                <a
                  href={OLDHAM_EARLY_HELP_CSC_DATA.sources.dfeClaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-800 hover:underline"
                >
                  DfE CLA 2025/26
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">Children in low-income families (DWP FYE 2025):</strong>{' '}
                Published DWP / HMRC local area statistics for financial year ending 2025 (provisional), children aged 0–15 in relative low-income families (before housing costs default; after housing costs selectable), exact May 2024 ward codes (20/20 matched). Rates use ONS mid-2024 ages 0–15 population (56,659); district rates divide summed ward counts by summed ward denominators. Distinct from Deprivation (2025) IMD/IDACI ranks.{' '}
                <a
                  href={OLDHAM_LOW_INCOME_2025.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-amber-900 hover:underline"
                >
                  GOV.UK DWP release
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">Existing offer ({EXISTING_OFFER_SUBTITLE}):</strong>{' '}
                First pass covering published records for internal planning. Pins use approximate public UK postcode positions rather than entrance coordinates; outreach and referral pathways are listed unpinned.
              </p>
              <p>
                <strong className="text-slate-800">Education places &amp; Pupils heat map (135 records · 20 wards):</strong>{' '}
                Bundled DfE Get Information about Schools and Oldham Council directory records across 8 categories (134 distinct positions; co-located records open together on one pin). Joined by <span className="font-mono">site_id</span> (with exact, unique URN fallback) to <span className="font-mono">Oldham-education-headcounts.csv</span>: 250 published figures matching 129 of 135 sites (116 January 2026 school rolls, 128 published capacity figures, and selected college figures). Annual student enrolments are approximate and relevant college metrics are provider-wide. The standalone <strong>Pupils</strong> layer plots a weighted heat map of these published institutional figures over site locations. Headcounts describe institutions and reporting periods, while the population layer describes residents. Education coverage distance bands (400 m, 800 m, 1.2 km, 2 km) are straight-line proximity guides only, styled in the education category colours.
              </p>
              <p>
                <strong className="text-slate-800">Public transport (scheduled — TfGM &amp; DfT NaPTAN):</strong>{' '}
                Scheduled bus and Metrolink services with at least one stop inside Oldham&rsquo;s official borough boundary. Publisher:{' '}
                <strong className="text-slate-700">
                  {transitDataset?.meta.feedPublisherName ?? 'Transport for Greater Manchester (TfGM)'}
                </strong>
                . Feed date:{' '}
                <span className="font-mono">
                  {transitDataset?.meta.feedDate ?? '2026-11-26'}
                </span>
                ; scheduled timetable coverage:{' '}
                <span className="font-medium text-slate-800">
                  {transitDataset
                    ? `${formatGtfsDate(transitDataset.meta.timetableStartDate)} – ${formatGtfsDate(transitDataset.meta.timetableEndDate)}`
                    : '4 Jul 2026 – 3 Jan 2032'}
                </span>
                . Route geometry uses published{' '}
                {transitDataset?.meta.usedTxcFallback
                  ? 'TfGM TransXChange track geometry'
                  : 'TfGM GTFS shapes.txt'}
                {transitDataset
                  ? ` (${transitDataset.meta.counts.variantsWithPublishedGeometry}/${transitDataset.meta.counts.busVariants + transitDataset.meta.counts.tramVariants} variants with published geometry; ${transitDataset.meta.counts.variantsMissingGeometry} missing)`
                  : ''}
                . Local stops are cross-checked against DfT NaPTAN active stop records; active stops absent from the timetable feed are labelled &ldquo;No scheduled service in this feed&rdquo;. All timetable information is scheduled (not live departures). Sources:{' '}
                <a
                  href={TFGM_GTFS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sky-800 hover:underline"
                >
                  TfGM GTFS
                </a>
                ,{' '}
                <a
                  href={TFGM_TXC_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sky-800 hover:underline"
                >
                  TfGM TransXChange
                </a>
                ,{' '}
                <a
                  href={DFT_NAPTAN_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sky-800 hover:underline"
                >
                  DfT NaPTAN
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">
                  Pupil Profile (DfE January 2026 school census):
                </strong>{' '}
                Joined by exact URN from the DfE <em>Schools, pupils and their characteristics</em>{' '}
                2025–26 school-level underlying CSV (Oldham LA <span className="font-mono">E08000004</span>,
                census date 15 January 2026). Describes pupils enrolled at each school (distinct
                from resident population layers). Suppressed (<span className="font-mono">c</span>),
                unavailable (<span className="font-mono">z/x</span>) and unknown (<span className="font-mono">u</span>)
                values are shown explicitly.{' '}
                <a
                  href={DFE_SPC_RELEASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-teal-800 hover:underline"
                >
                  DfE SPC 2025–26 release
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">
                  Ward NEET (16–17) &amp; Public Education Data Pack:
                </strong>{' '}
                June 2026 16–17 NEET rates across all 20 wards extracted from Oldham JSNA ward
                profiles (Positive Steps, Borough 3.7%), including Saddleworth South verified
                directly from its official JSNA PDF (1.4%; West &amp; Lees kept at 2.4% on{' '}
                <span className="font-mono">E05014660</span>). June 2024 20-ward baseline
                (Borough 4.7%) extracted from Oldham Council 10 July 2024 Q8 written answer.
                Joined 1:1 to ONS Dec 2024 ward boundaries and designed to overlay cleanly on the
                Public transport access travel-time heat map. Accompanied by DfE Oldham (
                <span className="font-mono">E08000004</span>) school &amp; borough datasets for
                2025/26 persistent/severe absence, 2024/25 suspensions &amp; permanent exclusions,
                2025/26 alternative provision (LA-level), Jan 2026 school SEN and Jan 2026 borough
                EHC plans.{' '}
                <a
                  href="/data/education-pack/IMPORT_INSTRUCTIONS.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-indigo-800 hover:underline"
                >
                  Pack import guide &amp; manifest
                </a>
                .
              </p>
              <p>
                <strong className="text-slate-800">
                  Public transport access (travel-time heat map):
                </strong>{' '}
                Computes earliest scheduled door-to-door arrival across a 250 m Oldham grid using
                the full TfGM bus and Metrolink timetables (service calendars, date exceptions,
                after-midnight trips, bus-to-bus and bus-to-tram changes, including connections
                outside Oldham where they help an Oldham journey). Walking legs use approximate
                straight-line distances with a 1.25× detour factor at 4.5 km/h (labelled
                &ldquo;Approximate walking times&rdquo;).
              </p>
              <p>
                <strong className="text-slate-800">
                  Timetable simulation (estimated positions):
                </strong>{' '}
                Animates one vehicle marker per active scheduled bus or Metrolink trip using UK
                local time (GMT/BST), TfGM GTFS service calendars (<code className="font-mono text-[10px]">calendar.txt</code>)
                and date exceptions (<code className="font-mono text-[10px]">calendar_dates.txt</code>),
                including trips continuing past midnight. Vehicles hold stationary at stops during
                scheduled dwell times and interpolate smoothly along published route geometry
                between stops in proportion to elapsed scheduled time. Trips missing valid timings
                or route geometry remain in the timetable without animated markers.
              </p>
              <p className="border-t border-slate-100 pt-2">
                <strong className="font-semibold text-slate-900">
                  Public Health Services ({HEALTH_SERVICES_CHECKED_DATE}):
                </strong>{' '}
                {HEALTH_SUMMARY.verifiedPatientFacingServices} verified patient-facing clinic
                services across {HEALTH_SUMMARY.verifiedMappedVenues} physical venues (plus{' '}
                {HEALTH_SUMMARY.verifiedNonMappedServices} outreach, school-delivered and online
                services kept unmapped), verified against NHS England ODS (00Y), Pennine Care NHS
                FT, Northern Care Alliance NHS FT, HCRG Care Group, Early Break (MYNO), Turning
                Point (ROAR), and Oldham Council directories. {HEALTH_SUMMARY.unresolvedOrExcludedAuditRecords}{' '}
                inactive, merged, duplicate, private/non-GP and BI-gap entries are excluded from
                mapped totals and published in{' '}
                <span className="font-mono">/data/health-services/</span>. Ward labels denote
                physical venue location only, not patient catchment.
              </p>
              <p className="border-t border-slate-100 pt-2">
                <strong className="font-semibold text-slate-900">
                  Population Projections (ONS 2022-based SNPP):
                </strong>{' '}
                Official ONS Subnational Population Projections (<span className="font-mono">NM_2006_1</span>,
                2022–2040) for Oldham (<span className="font-mono">E08000004</span>), North West and
                England across youth age cohorts. Ward and district projections scale ONS Mid-2024
                single-year-of-age profiles by Oldham&apos;s official ONS age-specific growth ratios.{' '}
                <a
                  href={OLDHAM_POP_PROJECTIONS_2022_DATA.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-indigo-800 hover:underline"
                >
                  ONS 2022-based SNPP
                </a>
                .
              </p>
              <p className="border-t border-slate-100 pt-2">
                <strong className="font-semibold text-slate-900">
                  Young Carers (ONS Census 2021 RM113 &amp; DfE Jan 2026):
                </strong>{' '}
                Unpaid care by age (5–15, 16–24, 5–24) and weekly hours aggregated directly from all{' '}
                {OLDHAM_YOUNG_CARERS_DATA.lsoaCountTotal} Oldham LSOAs onto all 20 May 2024 wards
                (ONS <span className="font-mono">NM_2213_1</span>), paired with DfE Jan 2026 School
                Census young carers (173 pupils / 0.38% vs 1.08% England) and DfE CIN 2024/25
                assessment factor (113 / 2.6%).
              </p>
              <p className="border-t border-slate-100 pt-2">
                <strong className="font-semibold text-slate-900">
                  Parks &amp; Open Spaces (Oldham Open Space Study 2022 &amp; Green Infrastructure):
                </strong>{' '}
                Ward and borough open space provision across all 9 typologies (1,159 sites, 1,578.09 Ha)
                and 387 audited site Quality &amp; Value scores extracted directly from Oldham Council&apos;s
                official Open Space Study 2022 (Appendix C &amp; Appendix F), paired with{' '}
                {OLDHAM_PARKS_OPEN_SPACE_DATA.sites.length} mapped parks, country parks,
                nature reserves and skateparks (ownership, access and verified youth facilities) plus{' '}
                {OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length} public playgrounds verified inside
                Oldham&apos;s 20 ward polygons.{' '}
                <a
                  href={OLDHAM_PARKS_OPEN_SPACE_DATA.openSpaceStudyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-800 hover:underline"
                >
                  Oldham Open Space Study 2022
                </a>
                .
              </p>
              <p className="border-t border-slate-100 pt-2">
                <strong className="font-semibold text-slate-900">
                  Oldham Libraries ({OLDHAM_LIBRARIES_DATA.checkedDate}):
                </strong>{' '}
                Oldham Central Library and all 11 district/community branches verified directly from
                Oldham Council Heritage, Libraries &amp; Arts (postcodes, current opening times,
                physical accessibility, live HLA youth &amp; family activities, Digital Offer, and
                Royton Library&apos;s temporary relocation to Downey House{' '}
                <span className="font-mono">OL2 5JS</span> during essential building works).{' '}
                  <a
                    href={OLDHAM_LIBRARIES_DATA.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-indigo-800 hover:underline"
                  >
                    Oldham HLA Local Libraries
                  </a>
                  .
                </p>
                <p className="border-t border-slate-100 pt-2">
                  <strong className="font-semibold text-slate-900">
                    Faith buildings ({FAITH_BUILDINGS_PACK_META.sourceDate}):
                  </strong>{' '}
                  {FAITH_BUILDINGS_PACK_META.totalRecords} historical faith building leads (
                  {FAITH_BUILDINGS_PACK_META.christianTotal} Christian,{' '}
                  {FAITH_BUILDINGS_PACK_META.muslimTotal} Muslim,{' '}
                  {FAITH_BUILDINGS_PACK_META.hinduTotal} Hindu) across 6 former 2010 District
                  Partnership areas extracted from Oldham Council&apos;s{' '}
                  <em>Oldham Infrastructure Study</em> (September 2010, Section 7 Cultural
                  Facilities, printed pages {FAITH_BUILDINGS_PACK_META.printedPages}). Every row
                  carries status &ldquo;{FAITH_BUILDINGS_PACK_META.statusLabel}&rdquo;; street
                  postcodes and individual coordinates are not published in the 2010 table and are
                  not estimated.{' '}
                  <a
                    href={FAITH_BUILDINGS_PACK_META.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-amber-800 hover:underline"
                  >
                    Oldham Infrastructure Study (Sept 2010 PDF)
                  </a>
                  .
                </p>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Top-right floating stack on desktop (md:) for Asylum summary & hover inspector */}
      <div className="pointer-events-none absolute top-2.5 right-14 z-20 flex flex-col items-end gap-2">
        {/* Fixed top-right Asylum support borough total card on desktop (mobile uses slim top bar) */}
        {asylumVisible && (
          <div
            role="region"
            aria-label="Asylum support borough total"
            className="pointer-events-auto hidden max-w-[264px] rounded-xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 text-slate-900 shadow-md backdrop-blur-sm md:block"
          >
            <p className="text-xs font-semibold leading-snug text-slate-900 tabular-nums">
              {OLDHAM_ASYLUM_SUPPORT_SEP_2026_TOTAL} people receiving Home Office asylum support in Oldham
            </p>
            <p className="mt-1 text-[11px] leading-tight text-slate-500">
              30 Sep 2026 · 25 UASC in care (DfE Mar 2026)
            </p>
          </div>
        )}

        {/* Right-side filtered data table mirroring left Layers & Filters panels — pops up on hover or select */}
        {!dataCoverageOpen && !methodologyOpen && !outsideNotice && (
          <MapHoverInspector
            areaData={hoveredAreaInspectorData}
            onClearSelection={() => {
              setSelectedWardCode('');
              setSelectedDistrict('');
            }}
            compactMaxHeight={asylumVisible}
            activityHoveredCell={activityHoveredCell}
            activitiesOverlayVisible={activitiesOverlayVisible}
            hoveredHealthVenue={hoveredHealthVenue}
            healthServicesVisible={healthServicesVisible}
            hoveredHealthCluster={hoveredHealthCluster}
            hoveredExclusionPin={hoveredExclusionPin}
            exclusionsVisible={exclusionsVisible}
            hoveredAttendancePin={hoveredAttendancePin}
            schoolAttendanceVisible={schoolAttendanceVisible}
            hoveredPersistentAbsencePin={hoveredPersistentAbsencePin}
            persistentAbsenceVisible={persistentAbsenceVisible}
            hoveredAccessCell={hoveredAccessCell}
            publicTransportAccessVisible={publicTransportAccessVisible}
            accessDestinationLabel={accessPlace.label}
            hoveredEducationCluster={hoveredEducationCluster}
            hoveredEducationPositionGroup={hoveredEducationPositionGroup}
            educationPinColorMode={educationPinColorMode}
            hoveredEducationFsmPct={hoveredEducationFsmMeta.pct}
            hoveredEducationFsmColor={hoveredEducationFsmMeta.color}
            hoveredEducationFsmSelectedColor={hoveredEducationFsmMeta.selectedColor}
            hoveredEducationFsmUnavailable={hoveredEducationFsmMeta.unavailable}
            hoveredEducationHasSharedOffer={Boolean(
              hoveredEducationPositionGroup?.linkedOfferVenueIds.some((vid) =>
                activeSharedOfferVenueIds.has(vid)
              )
            )}
            hoveredOfferVenue={hoveredOfferVenue}
            hoveredHafOffer={hoveredHafOffer}
            hoveredAsylumVenue={hoveredVenue}
            hoveredParkSite={hoveredParkSite}
            hoveredLibrary={hoveredLibrary}
            hoveredFaithBuilding={faithBuildingsVisible ? hoveredFaithBuilding : null}
            hoveredFaithDistrict={faithBuildingsVisible ? hoveredFaithDistrict : null}
            hoveredParticipationSite={hoveredParticipationSite}
            hoveredApprenticeshipAnchor={hoveredApprenticeshipAnchor}
            hoveredDestinationHub={hoveredDestinationHub}
            hoveredCamhsSite={hoveredCamhsSite}
            hoveredObesityOutlier={hoveredObesityOutlier}
            hoveredObesityHub={hoveredObesityHub}
          />
        )}
      </div>

      {/* Mobile-only thumb-zone bottom navigation dock (hidden when any sheet is open) */}
      {!panelOpen && !dataCoverageOpen && !methodologyOpen && !stakeholderPackOpen && (
        <nav
          aria-label="Mobile map controls"
          className="pointer-events-auto fixed inset-x-2 bottom-5 z-20 grid grid-cols-4 overflow-hidden rounded-2xl border border-slate-200/95 bg-white/95 shadow-lg backdrop-blur-md md:hidden"
        >
          <button
            type="button"
            onClick={() => openPanelOnTab('layers')}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-slate-800 transition-colors active:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer"
          >
            <Layers className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span className="text-[10.5px] font-semibold leading-none whitespace-nowrap tabular-nums">
              Layers ({activeLayerCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => openPanelOnTab('data')}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 border-l border-slate-100 px-1 py-1.5 text-slate-800 transition-colors active:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-slate-700" aria-hidden="true" />
            <span className="text-[10.5px] font-semibold leading-none whitespace-nowrap">
              Filters
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPanelOpen(false);
              setMethodologyOpen(false);
              setDataCoverageOpen(true);
            }}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 border-l border-slate-100 px-1 py-1.5 text-slate-800 transition-colors active:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer"
          >
            <Database className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
              Coverage
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPanelOpen(false);
              setDataCoverageOpen(false);
              setMethodologyOpen(true);
            }}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 border-l border-slate-100 px-1 py-1.5 text-slate-800 transition-colors active:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 cursor-pointer"
          >
            <Info className="h-4 w-4 text-slate-700" aria-hidden="true" />
            <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
              Sources
            </span>
          </button>
        </nav>
      )}

      {/* Selected pin coordinates readout (kept clear of LayersPanel, mobile dock, bottom-right title, and recenter controls) */}
      {selectedPoint && (
        <div className="pointer-events-auto absolute bottom-24 left-2.5 z-10 flex items-center gap-2 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs text-slate-800 shadow-md ring-1 ring-black/10 backdrop-blur-sm md:bottom-14 md:left-auto md:right-16 md:px-3 md:py-2">
          <MapPin className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <div className="leading-tight">
            <div className="font-semibold text-slate-900">Selected Pin</div>
            <div className="font-mono text-[11px] text-slate-600 tabular-nums">
              {selectedPoint.lat.toFixed(5)}, {selectedPoint.lng.toFixed(5)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearPin}
            aria-label="Clear selected pin"
            className="ml-0.5 rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {outsideNotice && (
        <div
          role="status"
          className="pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 rounded-lg bg-slate-900/90 px-4 py-2 text-xs font-medium text-white shadow-lg"
        >
          Location is outside the Oldham borough boundary
        </div>
      )}
    </div>
  );
};

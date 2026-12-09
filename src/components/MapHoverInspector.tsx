import React from 'react';
import { X } from 'lucide-react';
import {
  DISTRICT_SHADE_COLORS,
  formatCount,
  type DistrictName,
} from '../lib/populationMetrics';
import {
  DEPRIVATION_MEASURE_MAP,
  ENGLAND_WARD_TOTAL,
  OLDHAM_WARD_TOTAL,
  formatRank,
  getDeprivationDecileColor,
  type DeprivationMeasureId,
  type WardDeprivationView,
} from '../lib/deprivationMetrics';
import {
  ETHNICITY_AGE_BAND_MAP,
  ETHNICITY_OPTION_MAP,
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
  type DisabilitySendDomain,
  type SchoolSendAreaSummary,
} from '../lib/disabilitySendMetrics';
import {
  FSM_PHASE_OPTIONS,
  GENDER_AGE_BAND_MAP,
  type FsmAreaSummary,
  type GenderAreaSummary,
  type LgbtqAreaSummary,
} from '../lib/additionalDemographicMetrics';
import {
  POP_PROJ_AGE_BAND_MAP,
  YOUNG_CARERS_AGE_MAP,
  YOUNG_CARERS_INTENSITY_OPTIONS,
  type PopProjAreaSummary,
  type YoungCarersAreaSummary,
} from '../lib/projectionsAndCarersMetrics';
import type { OldhamParkSite } from '../data/oldhamParksOpenSpaceData';
import type { OldhamLibraryBranch } from '../data/oldhamLibrariesData';
import {
  OPEN_SPACE_TYPOLOGY_MAP,
  type ParksOpenSpaceAreaSummary,
} from '../lib/parksOpenSpaceMetrics';
import {
  formatDfeCell,
  getNeetBandStyle,
  type ExclusionsPeriodId,
} from '../lib/educationPackTypes';
import {
  ACCESS_BAND_BY_ID,
  formatClockHHMM,
  formatDurationMin,
  type AccessHeatmapCell,
} from '../lib/transitAccessTypes';
import {
  ACTIVITY_GAP_STATUS_BY_ID,
  type ActivityGapMapCell,
  type SessionRoundTripCell,
} from '../lib/activityAccessTypes';
import {
  HEALTH_CATEGORY_META,
  type HealthVenueWithServices,
} from '../data/healthServicesData';
import type { HealthVenueCluster } from './HealthServicesSection';
import type {
  EducationClusterNode,
  EducationPlacePositionGroup,
} from '../data/educationPlacesData';
import type { ExistingOfferVenueWithOffers } from '../data/existingOfferData';
import type { PublicSupportVenue } from '../data/asylumProvisionVenues';
import type { HoveredExclusionPinInfo } from './ExclusionsOverlay';
import type { HoveredPersistentAbsencePinInfo } from './PersistentAbsenceOverlay';
import type { HoveredAttendanceSchoolInfo } from './SchoolAttendanceComponents';
import { getAttendanceBandColor, getPersistentAbsencePinColor } from '../lib/schoolAttendanceMetrics';
import { formatHeadcountFigure } from '../data/educationHeadcountsData';
import {
  PARTICIPATION_TIER_META,
  type ParticipationAreaSummary,
  type ParticipationSiteEntry,
} from '../lib/participationMetrics';
import {
  DESTINATION_WEST_NORTH_COMBINED_PCT,
  FFP_NEET_DISTRICT_SHARES,
  POSITIVE_STEPS_DESTINATION_HUB,
} from '../lib/destinationMeasuresMetrics';
import type { ApprenticeshipAnchorSite } from '../lib/apprenticeshipMetrics';
import {
  OBESITY_BENCHMARKS,
  getObesityOutlierForWard,
  type ObesityHubSite,
  type ObesityStageId,
  type ObesityWardOutlier,
} from '../lib/obesityMetrics';
import type { CamhsServiceSite } from '../lib/camhsMetrics';
import {
  type FaithHistoricalDistrictSummary,
} from '../lib/faithBuildingsMetrics';
import {
  MAPPED_FAITH_BUILDINGS,
  MAPPED_FAITH_BUILDINGS_SUMMARY,
  type MappedFaithBuilding,
} from '../data/oldhamFaithBuildingsData';
import { FAITH_CATEGORY_STYLES } from './FaithBuildingsComponents';
import { EducationPinIcon } from './EducationPlacesSection';
import { ExistingOfferPinIcon } from './ExistingOfferSection';
import {
  HAF_STATUS_META,
  type HafOfferRecord,
} from '../data/oldhamHafData';
import { HafPinIcon } from './HafProvisionSection';
import { VenuePinIcon } from './VenueServiceRecordCard';

export interface HoverInspectorMetricRow {
  id: string;
  label: string;
  context: string;
  /** Primary numeric count / quantity column (e.g. "3,420", "12 clinics", "#3 / 20", "—") */
  countValue: string;
  /** Optional secondary count / denominator line (e.g. "6 venues", "4 perm", "of 56,659") */
  countSub?: string;
  /** Primary percentage / rate / rank column (e.g. "14.2%", "Decile 2/10", "74%") */
  pctValue: string;
  /** Optional secondary percentage qualifier (e.g. "of Oldham", "of area", "avg FSM") */
  pctSub?: string;
  /** Semantic text colour class for the percentage / highlight column matching the left panels */
  pctColorClass?: string;
  /** Square swatch colour matching the layer toggle on the left */
  swatchHex?: string;
  /** Optional stacked composition bar + top items (used for Ethnicity composition view) */
  compositionSegments?: Array<{
    id: string;
    label: string;
    count: number;
    sharePct: number;
    color: string;
  }>;
}

export interface HoveredAreaInspectorData {
  mode: 'hover' | 'selected';
  areaKind: 'ward' | 'district';
  title: string;
  subtitle: string;
  headerSwatchHex?: string | null;
  rows: HoverInspectorMetricRow[];
  footerHint: string;
}

export interface MapHoverInspectorProps {
  /** Area (ward or district) breakdown for hovered or selected polygon containing all active layers/filters */
  areaData: HoveredAreaInspectorData | null;
  /** Clear selected ward/district when the user closes a pinned/selected table */
  onClearSelection?: () => void;
  /** True when the Asylum borough total strip sits above this panel on the right */
  compactMaxHeight?: boolean;

  /** Point / cell hover overrides when hovering a specific map marker or grid cell */
  activityHoveredCell: ActivityGapMapCell | SessionRoundTripCell | null;
  activitiesOverlayVisible: boolean;
  hoveredHealthVenue: HealthVenueWithServices | null;
  healthServicesVisible: boolean;
  hoveredHealthCluster: HealthVenueCluster | null;
  hoveredExclusionPin: HoveredExclusionPinInfo | null;
  exclusionsVisible: boolean;
  hoveredAttendancePin?: HoveredAttendanceSchoolInfo | null;
  schoolAttendanceVisible?: boolean;
  hoveredPersistentAbsencePin?: HoveredPersistentAbsencePinInfo | null;
  persistentAbsenceVisible?: boolean;
  hoveredAccessCell: AccessHeatmapCell | null;
  publicTransportAccessVisible: boolean;
  accessDestinationLabel: string;
  hoveredEducationCluster: EducationClusterNode | null;
  hoveredEducationPositionGroup: EducationPlacePositionGroup | null;
  educationPinColorMode: 'category' | 'fsm';
  hoveredEducationFsmPct: number | null;
  hoveredEducationFsmColor?: string;
  hoveredEducationFsmSelectedColor?: string;
  hoveredEducationFsmUnavailable?: boolean;
  hoveredEducationHasSharedOffer: boolean;
  hoveredOfferVenue: ExistingOfferVenueWithOffers | null;
  hoveredHafOffer?: HafOfferRecord | null;
  hoveredAsylumVenue: PublicSupportVenue | null;
  hoveredParkSite?: OldhamParkSite | null;
  hoveredLibrary?: OldhamLibraryBranch | null;
  hoveredParticipationSite?: ParticipationSiteEntry | null;
  hoveredApprenticeshipAnchor?: ApprenticeshipAnchorSite | null;
  hoveredDestinationHub?: boolean;
  hoveredCamhsSite?: CamhsServiceSite | null;
  hoveredFaithBuilding?: MappedFaithBuilding | null;
  hoveredFaithDistrict?: FaithHistoricalDistrictSummary | null;
  hoveredObesityOutlier?: ObesityWardOutlier | null;
  hoveredObesityHub?: ObesityHubSite | null;
}

function InspectorTableShell({
  title,
  kicker,
  subtitle,
  swatchHex,
  headerIcon,
  footerHint,
  interactive,
  onClose,
  compactMaxHeight,
  col2Label = 'Count',
  col3Label = '% / Share',
  showTableHeader = true,
  children,
}: {
  title: string;
  kicker: string;
  subtitle?: string;
  swatchHex?: string | null;
  headerIcon?: React.ReactNode;
  footerHint?: string;
  interactive: boolean;
  onClose?: () => void;
  compactMaxHeight?: boolean;
  col2Label?: string;
  col3Label?: string;
  showTableHeader?: boolean;
  children: React.ReactNode;
}) {
  return (
    <aside
      aria-live="off"
      aria-label={`Filtered data summary for ${title}`}
      className={`${
        interactive ? 'pointer-events-auto' : 'pointer-events-none'
      } hidden flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white/95 text-slate-900 shadow-lg backdrop-blur-sm transition-opacity duration-150 md:flex md:w-[356px] ${
        compactMaxHeight ? 'max-h-[calc(100vh-10.25rem)]' : 'max-h-[calc(100vh-5.75rem)]'
      }`}
    >
      {/* Header mirroring the left Layers & Data & filters panels */}
      <div className="shrink-0 border-b border-slate-200 px-3.5 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium text-slate-500 truncate">{kicker}</div>
            <div className="mt-0.5 flex items-center gap-2">
              {headerIcon ? (
                <span className="shrink-0">{headerIcon}</span>
              ) : swatchHex ? (
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-[3px] border border-black/15"
                  style={{ backgroundColor: swatchHex }}
                />
              ) : null}
              <h2 className="min-w-0 truncate text-sm font-bold tracking-tight text-slate-900">
                {title}
              </h2>
            </div>
            {subtitle ? (
              <div className="mt-0.5 truncate text-[11px] text-slate-500">{subtitle}</div>
            ) : null}
          </div>

          {interactive && onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title} summary`}
              title="Close area summary"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Scrollable tabular breakdown matching the left sidebar density & surface */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        {showTableHeader ? (
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 backdrop-blur-xs">
              <tr>
                <th
                  scope="col"
                  className="py-1.5 pl-3.5 pr-2 text-[11px] font-semibold text-slate-600"
                >
                  Layer &amp; filter
                </th>
                <th
                  scope="col"
                  className="px-2 py-1.5 text-right text-[11px] font-semibold text-slate-600 whitespace-nowrap"
                >
                  {col2Label}
                </th>
                <th
                  scope="col"
                  className="py-1.5 pl-2 pr-3.5 text-right text-[11px] font-semibold text-slate-600 whitespace-nowrap"
                >
                  {col3Label}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">{children}</tbody>
          </table>
        ) : (
          <div className="divide-y divide-slate-100">{children}</div>
        )}
      </div>

      {footerHint ? (
        <div className="shrink-0 border-t border-slate-200/90 bg-slate-50/80 px-3.5 py-2 text-[11px] text-slate-500">
          {footerHint}
        </div>
      ) : null}
    </aside>
  );
}

const InspectorTableRow: React.FC<{ row: HoverInspectorMetricRow }> = ({ row }) => {
  return (
    <tr className="align-top transition-colors hover:bg-slate-50/80">
      <td className="py-2.5 pl-3.5 pr-2">
        <div className="flex items-start gap-2">
          {row.swatchHex ? (
            <span
              aria-hidden="true"
              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-[2px] border border-black/15"
              style={{ backgroundColor: row.swatchHex }}
            />
          ) : null}
          <div className="min-w-0">
            <div className="text-[12px] font-semibold leading-snug text-slate-900">
              {row.label}
            </div>
            <div className="mt-0.5 text-[10.5px] leading-snug text-slate-500">{row.context}</div>
            {row.compositionSegments && row.compositionSegments.length > 0 ? (
              <div className="mt-1.5 space-y-1">
                <div
                  aria-hidden="true"
                  className="flex h-2 w-full max-w-[168px] overflow-hidden rounded-xs ring-1 ring-black/10"
                >
                  {row.compositionSegments.map((seg) =>
                    seg.sharePct > 0 ? (
                      <span
                        key={seg.id}
                        style={{ width: `${seg.sharePct}%`, backgroundColor: seg.color }}
                      />
                    ) : null
                  )}
                </div>
                <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] text-slate-600 tabular-nums">
                  {row.compositionSegments.slice(0, 3).map((seg) => (
                    <span key={seg.id} className="whitespace-nowrap">
                      {seg.label} {seg.sharePct.toFixed(1)}%
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </td>

      <td className="px-2 py-2.5 text-right whitespace-nowrap">
        <div className="font-mono text-[13px] font-bold leading-tight text-slate-900 tabular-nums">
          {row.countValue}
        </div>
        {row.countSub ? (
          <div className="mt-0.5 font-mono text-[10.5px] leading-tight text-slate-500 tabular-nums">
            {row.countSub}
          </div>
        ) : null}
      </td>

      <td className="py-2.5 pl-2 pr-3.5 text-right whitespace-nowrap">
        <div
          className={`font-mono text-[13px] font-bold leading-tight tabular-nums ${
            row.pctColorClass ?? 'text-slate-900'
          }`}
        >
          {row.pctValue}
        </div>
        {row.pctSub ? (
          <div className="mt-0.5 text-[10.5px] leading-tight text-slate-500 tabular-nums">
            {row.pctSub}
          </div>
        ) : null}
      </td>
    </tr>
  );
};

export const MapHoverInspector: React.FC<MapHoverInspectorProps> = ({
  areaData,
  onClearSelection,
  compactMaxHeight = false,
  activityHoveredCell,
  activitiesOverlayVisible,
  hoveredHealthVenue,
  healthServicesVisible,
  hoveredHealthCluster,
  hoveredExclusionPin,
  exclusionsVisible,
  hoveredAttendancePin,
  schoolAttendanceVisible = false,
  hoveredPersistentAbsencePin,
  persistentAbsenceVisible = false,
  hoveredAccessCell,
  publicTransportAccessVisible,
  accessDestinationLabel,
  hoveredEducationCluster,
  hoveredEducationPositionGroup,
  educationPinColorMode,
  hoveredEducationFsmPct,
  hoveredEducationFsmColor,
  hoveredEducationFsmSelectedColor,
  hoveredEducationFsmUnavailable,
  hoveredEducationHasSharedOffer,
  hoveredOfferVenue,
  hoveredHafOffer,
  hoveredAsylumVenue,
  hoveredParkSite,
  hoveredLibrary,
  hoveredParticipationSite,
  hoveredApprenticeshipAnchor,
  hoveredDestinationHub,
  hoveredCamhsSite,
  hoveredFaithBuilding,
  hoveredFaithDistrict,
  hoveredObesityOutlier,
  hoveredObesityHub,
}) => {
  // 1. Activities Gap Map / Round-Trip Cell hover
  if (activitiesOverlayVisible && activityHoveredCell) {
    if ('bestActivityName' in activityHoveredCell) {
      const statusMeta = ACTIVITY_GAP_STATUS_BY_ID[activityHoveredCell.status];
      return (
        <InspectorTableShell
          interactive={false}
          compactMaxHeight={compactMaxHeight}
          kicker="Hover preview · Activity access gap cell · 250 m grid"
          title={activityHoveredCell.wardName}
          subtitle={statusMeta?.shortLabel ?? activityHoveredCell.status}
          swatchHex={statusMeta?.fillHex ?? '#94a3b8'}
          col2Label="Outward"
          col3Label="Return"
          footerHint="Click cell for full outward & return public transport legs"
        >
          {activityHoveredCell.bestActivityName ? (
            <InspectorTableRow
              row={{
                id: 'best-activity',
                label: activityHoveredCell.bestActivityName,
                context: 'Fastest matching eligible session',
                countValue:
                  activityHoveredCell.bestOutwardSec >= 0
                    ? formatDurationMin(activityHoveredCell.bestOutwardSec)
                    : '—',
                countSub: 'outward est.',
                pctValue:
                  activityHoveredCell.bestReturnSec >= 0
                    ? formatDurationMin(activityHoveredCell.bestReturnSec)
                    : 'None',
                pctSub: 'return est.',
                pctColorClass:
                  activityHoveredCell.bestReturnSec >= 0 ? 'text-emerald-700' : 'text-amber-700',
                swatchHex: statusMeta?.fillHex ?? '#059669',
              }}
            />
          ) : (
            <InspectorTableRow
              row={{
                id: 'gap-status',
                label: 'Timetable status',
                context: statusMeta?.shortLabel ?? activityHoveredCell.status,
                countValue: '—',
                pctValue: 'No route',
                pctColorClass: 'text-slate-500',
                swatchHex: statusMeta?.fillHex ?? '#94a3b8',
              }}
            />
          )}
        </InspectorTableShell>
      );
    }

    const statusHex =
      activityHoveredCell.status === 'both_directions'
        ? '#059669'
        : activityHoveredCell.status === 'outward_only'
          ? '#f59e0b'
          : activityHoveredCell.status === 'return_only'
            ? '#0284c7'
            : '#64748b';
    const statusText =
      activityHoveredCell.status === 'both_directions'
        ? 'Reachable both ways'
        : activityHoveredCell.status === 'outward_only'
          ? 'Outward possible · no return'
          : activityHoveredCell.status === 'return_only'
            ? 'Return only'
            : 'No route within limit';

    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Session round-trip cell · 250 m grid"
        title={activityHoveredCell.wardName}
        subtitle={statusText}
        swatchHex={statusHex}
        col2Label="Duration"
        col3Label="Clock"
        footerHint="Click cell for outward & return step-by-step timetable legs"
      >
        <InspectorTableRow
          row={{
            id: 'outward',
            label: 'Outward journey',
            context: 'Arriving before session start',
            countValue:
              activityHoveredCell.outwardSec >= 0
                ? formatDurationMin(activityHoveredCell.outwardSec)
                : 'None',
            pctValue:
              activityHoveredCell.outwardLeaveSec !== null
                ? formatClockHHMM(activityHoveredCell.outwardLeaveSec)
                : '—',
            pctSub: activityHoveredCell.outwardLeaveSec !== null ? 'depart' : undefined,
            pctColorClass:
              activityHoveredCell.outwardSec >= 0 ? 'text-emerald-700' : 'text-slate-500',
            swatchHex: '#059669',
          }}
        />
        <InspectorTableRow
          row={{
            id: 'return',
            label: 'Return journey',
            context: 'Departing after session finish',
            countValue:
              activityHoveredCell.returnSec >= 0
                ? formatDurationMin(activityHoveredCell.returnSec)
                : 'None',
            pctValue:
              activityHoveredCell.returnArriveSec !== null
                ? formatClockHHMM(activityHoveredCell.returnArriveSec)
                : '—',
            pctSub: activityHoveredCell.returnArriveSec !== null ? 'arrive' : undefined,
            pctColorClass:
              activityHoveredCell.returnSec >= 0 ? 'text-sky-700' : 'text-amber-700',
            swatchHex: '#0284c7',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 2. Health venue or cluster hover
  if (healthServicesVisible && hoveredHealthVenue) {
    const catMeta = HEALTH_CATEGORY_META[hoveredHealthVenue.primaryCategory];
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · Health service · ${catMeta.shortLabel}`}
        title={hoveredHealthVenue.venue.venueName}
        subtitle={`${hoveredHealthVenue.venue.wardName} · ${hoveredHealthVenue.venue.postcode}`}
        swatchHex={catMeta.color}
        col2Label="Count"
        col3Label="Status"
        footerHint="Click pin for clinic access arrangements & transport routing"
      >
        <InspectorTableRow
          row={{
            id: 'clinics',
            label: 'Patient-facing clinics',
            context: 'Verified services at this physical building',
            countValue: `${hoveredHealthVenue.patientFacingServices.length}`,
            countSub: hoveredHealthVenue.patientFacingServices.length === 1 ? 'clinic' : 'clinics',
            pctValue: 'Verified',
            pctSub: 'location only',
            pctColorClass: 'text-sky-700 font-sans text-[12px]',
            swatchHex: catMeta.color,
          }}
        />
        {hoveredHealthVenue.patientFacingServices.slice(0, 6).map((svc) => (
          <tr key={svc.serviceId} className="align-top">
            <td colSpan={3} className="px-3.5 py-2">
              <div className="truncate text-[12px] font-medium text-slate-800">
                {svc.serviceName}
              </div>
              <div className="truncate text-[10.5px] text-slate-500">
                {svc.provider}
                {svc.ageEligibility ? ` · ${svc.ageEligibility}` : ''}
              </div>
            </td>
          </tr>
        ))}
        {hoveredHealthVenue.patientFacingServices.length > 6 ? (
          <tr>
            <td colSpan={3} className="px-3.5 py-1.5 text-[11px] text-slate-500">
              +{hoveredHealthVenue.patientFacingServices.length - 6} more linked services
            </td>
          </tr>
        ) : null}
      </InspectorTableShell>
    );
  }

  if (healthServicesVisible && hoveredHealthCluster) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Health services cluster"
        title={`${hoveredHealthCluster.venues.length} health venues`}
        subtitle={`${hoveredHealthCluster.totalPatientFacingServices} verified patient-facing clinics`}
        swatchHex="#0d9488"
        col2Label="Venues"
        col3Label="Clinics"
        footerHint="Click cluster to zoom in and separate venues"
      >
        <InspectorTableRow
          row={{
            id: 'cluster-clinics',
            label: 'Clustered health buildings',
            context: 'Verified patient-facing clinics in cluster',
            countValue: `${hoveredHealthCluster.venues.length}`,
            countSub: 'buildings',
            pctValue: `${hoveredHealthCluster.totalPatientFacingServices}`,
            pctSub: 'clinics',
            pctColorClass: 'text-teal-700',
            swatchHex: '#0d9488',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 3. School Exclusion pin hover
  if (exclusionsVisible && hoveredExclusionPin) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · Suspensions & exclusions · ${hoveredExclusionPin.metrics.periodLabel}`}
        title={hoveredExclusionPin.schoolName}
        subtitle="By school attended · DfE published school-level figures"
        swatchHex="#be123c"
        col2Label="Count"
        col3Label="Rate %"
        footerHint="Click school pin for full suspensions & exclusions breakdown"
      >
        <InspectorTableRow
          row={{
            id: 'suspensions',
            label: 'Suspensions',
            context: 'Episodes & rate per 100 pupils',
            countValue: formatDfeCell(hoveredExclusionPin.metrics.suspensions),
            pctValue: formatDfeCell(hoveredExclusionPin.metrics.suspensionsRate, {
              suffix: '%',
              decimals: 2,
            }),
            pctSub: 'rate',
            pctColorClass: 'text-rose-700',
            swatchHex: '#be123c',
          }}
        />
        <InspectorTableRow
          row={{
            id: 'perm-exclusions',
            label: 'Permanent exclusions',
            context: 'Published school total',
            countValue: formatDfeCell(hoveredExclusionPin.metrics.permExclusions),
            pctValue: formatDfeCell(hoveredExclusionPin.metrics.permExclusionsRate, {
              suffix: '%',
              decimals: 2,
            }),
            pctSub: 'rate',
            pctColorClass: 'text-slate-900',
            swatchHex: '#9f1239',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 3b. School Attendance pin hover
  if (schoolAttendanceVisible && hoveredAttendancePin) {
    const rec = hoveredAttendancePin.record;
    const band = getAttendanceBandColor(rec.attendancePct);
    const periodText = rec.period === '202526' ? '2025/26 Aut–Spr' : '2024/25 Aut–Spr';
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · School attendance · ${periodText}`}
        title={rec.schoolName}
        subtitle={`${rec.ward} Ward · ${rec.phase}`}
        swatchHex={band.fill}
        col2Label="Count"
        col3Label="Rate %"
        footerHint="Click school dot to inspect attendance, absence & PA metrics"
      >
        <InspectorTableRow
          row={{
            id: 'att-overall',
            label: 'Overall attendance',
            context: `${formatCount(rec.enrolments)} enrolments · ${formatCount(rec.sessionsMissed)} missed sessions`,
            countValue: formatCount(rec.enrolments),
            countSub: 'enrolments',
            pctValue: `${rec.attendancePct.toFixed(1)}%`,
            pctSub: `${rec.overallAbsencePct.toFixed(1)}% abs.`,
            pctColorClass:
              rec.attendancePct >= 94.5
                ? 'text-emerald-700'
                : rec.attendancePct >= 93.0
                  ? 'text-amber-700'
                  : 'text-rose-700',
            swatchHex: band.fill,
          }}
        />
        <InspectorTableRow
          row={{
            id: 'att-pa',
            label: 'Persistent absence (≥10%)',
            context: `${rec.severeEnrolments} severe absence (≥50%)`,
            countValue: formatCount(rec.persistentEnrolments),
            countSub: 'PA pupils',
            pctValue: `${rec.persistentAbsencePct.toFixed(1)}%`,
            pctSub: `${rec.severeAbsencePct.toFixed(1)}% sev.`,
            pctColorClass: rec.persistentAbsencePct >= 22 ? 'text-rose-700' : 'text-amber-700',
            swatchHex: getPersistentAbsencePinColor(rec.persistentAbsencePct),
          }}
        />
      </InspectorTableShell>
    );
  }

  // 3c. Persistent Absence hotspot dot hover
  if (persistentAbsenceVisible && hoveredPersistentAbsencePin) {
    const rec = hoveredPersistentAbsencePin.record;
    const dotColor = getPersistentAbsencePinColor(rec.persistentAbsencePct);
    const periodText = rec.period === '202526' ? '2025/26 Aut–Spr' : '2024/25 Aut–Spr';
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · Persistent absence · ${periodText}`}
        title={rec.schoolName}
        subtitle={`${rec.ward} Ward · ${rec.phase}`}
        swatchHex={dotColor}
        col2Label="Pupils"
        col3Label="Rate %"
        footerHint="Click school dot to inspect persistent & severe absence figures"
      >
        <InspectorTableRow
          row={{
            id: 'pa-rate',
            label: 'Persistent absence (≥10%)',
            context: `Of ${formatCount(rec.enrolments)} enrolments`,
            countValue: formatCount(rec.persistentEnrolments),
            countSub: 'PA pupils',
            pctValue: `${rec.persistentAbsencePct.toFixed(1)}%`,
            pctSub: 'PA rate',
            pctColorClass: rec.persistentAbsencePct >= 22 ? 'text-rose-700' : 'text-amber-700',
            swatchHex: dotColor,
          }}
        />
        <InspectorTableRow
          row={{
            id: 'severe-rate',
            label: 'Severe absence (≥50%)',
            context: `Overall attendance ${rec.attendancePct.toFixed(1)}%`,
            countValue: formatCount(rec.severeEnrolments),
            countSub: 'severe pupils',
            pctValue: `${rec.severeAbsencePct.toFixed(1)}%`,
            pctSub: 'severe rate',
            pctColorClass: rec.severeAbsencePct >= 4 ? 'text-rose-800' : 'text-slate-800',
            swatchHex: '#7f1d1d',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 4. Public Transport Access cell hover
  if (publicTransportAccessVisible && hoveredAccessCell) {
    const band = ACCESS_BAND_BY_ID[hoveredAccessCell.band];
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Public transport access · 250 m grid"
        title={hoveredAccessCell.wardName}
        subtitle={`Destination: ${accessDestinationLabel}`}
        swatchHex={band.fillHex}
        col2Label="Est. time"
        col3Label="Band"
        footerHint="Click cell for step-by-step multimodal journey legs"
      >
        <InspectorTableRow
          row={{
            id: 'travel-time',
            label: 'Door-to-door timetable estimate',
            context: hoveredAccessCell.walkOnly
              ? 'Direct walkable route (approx. 4.5 km/h)'
              : 'Bus / Metrolink + approximate walking legs',
            countValue:
              hoveredAccessCell.totalSec >= 0
                ? formatDurationMin(hoveredAccessCell.totalSec)
                : 'No route',
            pctValue: hoveredAccessCell.totalSec >= 0 ? band.label : '90+ min',
            pctColorClass: hoveredAccessCell.totalSec >= 0 ? 'text-teal-700' : 'text-slate-500',
            swatchHex: band.fillHex,
          }}
        />
      </InspectorTableShell>
    );
  }

  // 5. Education cluster or pin hover
  if (hoveredEducationCluster) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Education & learning cluster"
        title={`${hoveredEducationCluster.records.length} education places`}
        subtitle="Multiple schools or providers at this zoom level"
        swatchHex="#0f766e"
        col2Label="Places"
        col3Label="Action"
        footerHint="Click cluster to zoom in and inspect individual sites"
      >
        <InspectorTableRow
          row={{
            id: 'edu-cluster',
            label: 'Filtered places in cluster',
            context: 'Schools, nurseries, colleges & providers',
            countValue: `${hoveredEducationCluster.records.length}`,
            pctValue: 'Zoom in',
            pctColorClass: 'text-teal-700 font-sans text-[12px]',
            swatchHex: '#0f766e',
          }}
        />
      </InspectorTableShell>
    );
  }

  if (hoveredEducationPositionGroup) {
    const title =
      hoveredEducationPositionGroup.records.length > 1
        ? `${hoveredEducationPositionGroup.records.length} co-located education places`
        : hoveredEducationPositionGroup.records[0].name;

    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · Education · ${hoveredEducationPositionGroup.categories[0]}`}
        title={title}
        subtitle={`${hoveredEducationPositionGroup.ward} Ward`}
        headerIcon={
          <EducationPinIcon
            category={hoveredEducationPositionGroup.categories[0]}
            size="sm"
            overrideFillColor={hoveredEducationFsmColor}
            overrideSelectedColor={hoveredEducationFsmSelectedColor}
            isUnavailableMarker={hoveredEducationFsmUnavailable}
          />
        }
        col2Label="Count"
        col3Label="% / Note"
        footerHint="Click pin for pupil profile, headcounts & Ofsted/DfE details"
      >
        <InspectorTableRow
          row={{
            id: 'edu-sites',
            label: 'Sites at location',
            context: hoveredEducationPositionGroup.categories.join(', '),
            countValue: `${hoveredEducationPositionGroup.records.length}`,
            countSub: hoveredEducationPositionGroup.records.length === 1 ? 'site' : 'sites',
            pctValue:
              educationPinColorMode === 'fsm'
                ? hoveredEducationFsmPct !== null
                  ? `${hoveredEducationFsmPct.toFixed(1)}%`
                  : 'N/A'
                : hoveredEducationHasSharedOffer
                  ? 'Shared'
                  : '—',
            pctSub:
              educationPinColorMode === 'fsm'
                ? 'FSM (Jan 26)'
                : hoveredEducationHasSharedOffer
                  ? 'youth offer'
                  : undefined,
            pctColorClass: educationPinColorMode === 'fsm' ? 'text-teal-700' : 'text-blue-700',
            swatchHex: '#0f766e',
          }}
        />
        {hoveredEducationPositionGroup.records.length > 1 ? (
          <tr>
            <td colSpan={3} className="px-3.5 py-2">
              <div className="text-[10.5px] font-semibold text-slate-500">Co-located sites</div>
              <ul className="mt-1 space-y-0.5">
                {hoveredEducationPositionGroup.records.map((r) => (
                  <li key={r.siteId} className="truncate text-[11.5px] font-medium text-slate-800">
                    {r.name}
                  </li>
                ))}
              </ul>
            </td>
          </tr>
        ) : null}
      </InspectorTableShell>
    );
  }

  // 6. Existing offer venue hover
  if (hoveredOfferVenue) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Existing youth & family offer"
        title={hoveredOfferVenue.venue.name}
        subtitle={`${hoveredOfferVenue.venue.postcode} · ${hoveredOfferVenue.groupCodes.join(', ')}`}
        headerIcon={
          <ExistingOfferPinIcon
            size="sm"
            categories={hoveredOfferVenue.categories}
            offerCount={hoveredOfferVenue.offers.length}
          />
        }
        col2Label="Offers"
        col3Label="Groups"
        footerHint="Click pin to inspect offers, opening times & provider links"
      >
        <InspectorTableRow
          row={{
            id: 'offers-count',
            label: 'Published offers at venue',
            context: hoveredOfferVenue.categories.join(', '),
            countValue: `${hoveredOfferVenue.offers.length}`,
            countSub: hoveredOfferVenue.offers.length === 1 ? 'offer' : 'offers',
            pctValue: `${hoveredOfferVenue.groupCodes.length}`,
            pctSub: hoveredOfferVenue.groupCodes.length === 1 ? 'group' : 'groups',
            pctColorClass: 'text-blue-700',
            swatchHex: '#1d4ed8',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 6b. HAF (Holiday Activities & Food) venue hover
  if (hoveredHafOffer) {
    const statusMeta = HAF_STATUS_META[hoveredHafOffer.evidenceStatusId];
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · HAF · ${statusMeta.shortLabel}`}
        title={hoveredHafOffer.venue}
        subtitle={[hoveredHafOffer.locality, hoveredHafOffer.postcode, hoveredHafOffer.wardName]
          .filter(Boolean)
          .join(' · ')}
        headerIcon={<HafPinIcon size="sm" status={hoveredHafOffer.evidenceStatusId} />}
        col2Label="Ages"
        col3Label="Status"
        footerHint="Click pin for dates, session times, SEND support & booking link"
      >
        <InspectorTableRow
          row={{
            id: 'haf-offer-main',
            label: hoveredHafOffer.offerName,
            context: `${hoveredHafOffer.provider} · ${hoveredHafOffer.activityCategory}`,
            countValue: hoveredHafOffer.ageRange ? `${hoveredHafOffer.ageRange}` : '—',
            countSub: hoveredHafOffer.sessionTime || undefined,
            pctValue:
              hoveredHafOffer.evidenceStatusId === 'winter_2026_confirmed'
                ? 'Winter 26'
                : hoveredHafOffer.evidenceStatusId === 'listed_winter_unconfirmed'
                  ? 'Listed'
                  : 'Previous',
            pctSub: hoveredHafOffer.sendLevel !== 'standard' ? 'SEND noted' : 'Free (FSM)',
            pctColorClass: statusMeta.textClass,
            swatchHex: statusMeta.color,
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7. Asylum support venue hover
  if (hoveredAsylumVenue) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Asylum support venue"
        title={hoveredAsylumVenue.name}
        subtitle={`${hoveredAsylumVenue.wardName} · ${hoveredAsylumVenue.postcode}`}
        headerIcon={<VenuePinIcon size="sm" />}
        col2Label="Area"
        col3Label="Borough total"
        footerHint="Click pin for provider & support details"
      >
        <InspectorTableRow
          row={{
            id: 'asylum-district',
            label: 'Support venue location',
            context: 'Home Office Sep 2026 total (775) & 25 UASC are borough-wide',
            countValue: hoveredAsylumVenue.district,
            pctValue: '775',
            pctSub: 'Oldham total',
            pctColorClass: 'text-amber-700',
            swatchHex: '#d97706',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7b. Park / Open Space / Youth Facility site hover
  if (hoveredParkSite) {
    const catLabel =
      hoveredParkSite.category === 'skate_youth'
        ? 'Skatepark / Youth facility'
        : hoveredParkSite.category === 'country_park'
          ? 'Country Park / Countryside'
          : hoveredParkSite.category === 'nature_reserve'
            ? 'Nature Reserve'
            : 'Park / Open Space';
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · ${catLabel}`}
        title={hoveredParkSite.name}
        subtitle={`${hoveredParkSite.wardName} · ${hoveredParkSite.district} District`}
        swatchHex={
          hoveredParkSite.category === 'skate_youth'
            ? '#d97706'
            : hoveredParkSite.category === 'country_park' ||
                hoveredParkSite.category === 'nature_reserve'
              ? '#115e59'
              : '#059669'
        }
        col2Label="Detail"
        col3Label="Audit / Status"
        footerHint="Click pin to focus · Ownership, access & youth facilities"
      >
        <InspectorTableRow
          row={{
            id: 'park-owner-access',
            label: 'Ownership & access',
            context: hoveredParkSite.access,
            countValue: hoveredParkSite.ownership,
            pctValue:
              hoveredParkSite.qualityScore !== null
                ? `Q ${hoveredParkSite.qualityScore}/100`
                : 'Open',
            pctSub:
              hoveredParkSite.qualityBand
                ? `${hoveredParkSite.qualityBand} (OSS)`
                : 'Public space',
            pctColorClass: 'text-emerald-700',
            swatchHex: '#059669',
          }}
        />
        <InspectorTableRow
          row={{
            id: 'park-youth-facilities',
            label: 'Youth & park facilities',
            context: hoveredParkSite.facilities.join(' · '),
            countValue: `${hoveredParkSite.facilities.length}`,
            countSub: hoveredParkSite.facilities.length === 1 ? 'feature' : 'features',
            pctValue:
              hoveredParkSite.valueScore !== null
                ? `V ${hoveredParkSite.valueScore}`
                : hoveredParkSite.hasSkatePark
                  ? 'Skate'
                  : hoveredParkSite.hasPlayArea
                    ? 'Play'
                    : 'Green',
            pctSub: hoveredParkSite.valueBand ? `${hoveredParkSite.valueBand} value` : 'Youth asset',
            pctColorClass: 'text-teal-700',
            swatchHex: '#0d9488',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7c. Oldham Library branch hover
  if (hoveredLibrary) {
    const tierLabel =
      hoveredLibrary.status === 'temp_relocated'
        ? 'Temporary Relocation (Works)'
        : hoveredLibrary.tier === 'central'
          ? 'Central Library'
          : hoveredLibrary.tier === 'hub_branch'
            ? 'District Hub Library'
            : 'Community Branch Library';
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · Oldham Libraries · ${tierLabel}`}
        title={hoveredLibrary.name}
        subtitle={`${hoveredLibrary.address}, ${hoveredLibrary.postcode} · ${hoveredLibrary.wardName}`}
        swatchHex={
          hoveredLibrary.status === 'temp_relocated'
            ? '#d97706'
            : hoveredLibrary.tier === 'central'
              ? '#3730a3'
              : hoveredLibrary.tier === 'hub_branch'
                ? '#2563eb'
                : '#0ea5e9'
        }
        col2Label="Detail"
        col3Label="Status"
        footerHint="Click pin to focus · Postcode, hours, accessibility & youth activities"
      >
        <InspectorTableRow
          row={{
            id: 'lib-hours',
            label: 'Opening times',
            context: hoveredLibrary.openingHoursSummary,
            countValue: `${hoveredLibrary.weeklyHours}h/wk`,
            countSub: hoveredLibrary.openWeekdayEvening ? 'Evening 7pm+' : 'Daytime only',
            pctValue: hoveredLibrary.status === 'temp_relocated' ? 'Temp' : 'Open',
            pctSub: hoveredLibrary.postcode,
            pctColorClass:
              hoveredLibrary.status === 'temp_relocated' ? 'text-amber-700' : 'text-indigo-700',
            swatchHex: '#4338ca',
          }}
        />
        <InspectorTableRow
          row={{
            id: 'lib-access',
            label: 'Accessibility',
            context: hoveredLibrary.accessibilityNote,
            countValue: hoveredLibrary.accessStatus === 'step_free' ? 'Step-free' : 'Steps',
            pctValue: hoveredLibrary.accessStatus === 'step_free' ? 'Accessible' : 'Flagged',
            pctSub: hoveredLibrary.accessStatus === 'step_free' ? 'entrance' : 'steps to door',
            pctColorClass:
              hoveredLibrary.accessStatus === 'step_free' ? 'text-emerald-700' : 'text-amber-700',
            swatchHex: hoveredLibrary.accessStatus === 'step_free' ? '#059669' : '#d97706',
          }}
        />
        <InspectorTableRow
          row={{
            id: 'lib-youth',
            label: 'Youth & family offer',
            context: hoveredLibrary.youthActivities.join(' · '),
            countValue: `${hoveredLibrary.youthActivities.length + hoveredLibrary.familyAndDigitalActivities.length}`,
            countSub: 'activities',
            pctValue: hoveredLibrary.hasYouthClub ? 'Youth club' : 'Study/PCs',
            pctSub: hoveredLibrary.offerMatrixRef.split(' ')[0],
            pctColorClass: hoveredLibrary.hasYouthClub ? 'text-blue-700' : 'text-slate-700',
            swatchHex: '#2563eb',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7c-bis. Individual Faith building pin hover
  if (hoveredFaithBuilding) {
    const style = FAITH_CATEGORY_STYLES[hoveredFaithBuilding.faithCategory];
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · Faith building · ${hoveredFaithBuilding.faithCategory}`}
        title={hoveredFaithBuilding.name}
        subtitle={[
          hoveredFaithBuilding.road,
          hoveredFaithBuilding.postcode,
          hoveredFaithBuilding.wardName,
        ]
          .filter(Boolean)
          .join(' · ')}
        swatchHex={style.hex}
        col2Label="Detail"
        col3Label="Area"
        footerHint="Click pin to focus and inspect in Data & filters"
      >
        <InspectorTableRow
          row={{
            id: 'faith-site-category',
            label: 'Faith tradition',
            context: hoveredFaithBuilding.denomination
              ? `Denomination: ${hoveredFaithBuilding.denomination}`
              : 'Place of worship',
            countValue: hoveredFaithBuilding.faithCategory,
            pctValue: hoveredFaithBuilding.district,
            pctSub: 'district',
            pctColorClass:
              hoveredFaithBuilding.faithCategory === 'Muslim'
                ? 'text-teal-800'
                : hoveredFaithBuilding.faithCategory === 'Hindu'
                  ? 'text-violet-800'
                  : 'text-amber-800',
            swatchHex: style.hex,
          }}
        />
        <InspectorTableRow
          row={{
            id: 'faith-site-location',
            label: 'Location',
            context: [hoveredFaithBuilding.road, hoveredFaithBuilding.suburb]
              .filter(Boolean)
              .join(', ') || hoveredFaithBuilding.wardName,
            countValue: hoveredFaithBuilding.postcode ?? '—',
            pctValue: hoveredFaithBuilding.wardName,
            pctSub: 'ward',
            pctColorClass: 'text-slate-700',
            swatchHex: '#64748b',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7c-ter. Faith buildings district badge hover (fallback)
  if (hoveredFaithDistrict) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Faith buildings · 2010 Infrastructure Study (pp. 72–75)"
        title={`${hoveredFaithDistrict.id} (2010 District)`}
        subtitle={`Maps to ${hoveredFaithDistrict.currentDistrictHint} · Current use & address unverified`}
        swatchHex="#b45309"
        col2Label="Leads"
        col3Label="Share"
        footerHint="Click badge to filter · Historical leads only (2010-09; no verified addresses)"
      >
        <InspectorTableRow
          row={{
            id: 'faith-total',
            label: 'Total historical faith leads',
            context: `Printed pages ${hoveredFaithDistrict.printedPages} · Oldham Infrastructure Study (Sep 2010)`,
            countValue: `${hoveredFaithDistrict.totalCount}`,
            countSub: 'of 148 leads',
            pctValue: `${((hoveredFaithDistrict.totalCount / 148) * 100).toFixed(1)}%`,
            pctSub: 'of borough',
            pctColorClass: 'text-amber-800',
            swatchHex: '#b45309',
          }}
        />
        <InspectorTableRow
          row={{
            id: 'faith-christian',
            label: 'Christian',
            context: 'Named in council table (pp. 72–74)',
            countValue: `${hoveredFaithDistrict.christianCount}`,
            pctValue:
              hoveredFaithDistrict.totalCount > 0
                ? `${((hoveredFaithDistrict.christianCount / hoveredFaithDistrict.totalCount) * 100).toFixed(0)}%`
                : '0%',
            pctSub: 'of district',
            pctColorClass: 'text-amber-800',
            swatchHex: '#b45309',
          }}
        />
        {hoveredFaithDistrict.muslimCount > 0 ? (
          <InspectorTableRow
            row={{
              id: 'faith-muslim',
              label: 'Muslim',
              context: 'Named in council table (pp. 74–75)',
              countValue: `${hoveredFaithDistrict.muslimCount}`,
              pctValue: `${((hoveredFaithDistrict.muslimCount / hoveredFaithDistrict.totalCount) * 100).toFixed(0)}%`,
              pctSub: 'of district',
              pctColorClass: 'text-teal-800',
              swatchHex: '#0f766e',
            }}
          />
        ) : null}
        {hoveredFaithDistrict.hinduCount > 0 ? (
          <InspectorTableRow
            row={{
              id: 'faith-hindu',
              label: 'Hindu',
              context: 'Named in council table (p. 74)',
              countValue: `${hoveredFaithDistrict.hinduCount}`,
              pctValue: `${((hoveredFaithDistrict.hinduCount / hoveredFaithDistrict.totalCount) * 100).toFixed(0)}%`,
              pctSub: 'of district',
              pctColorClass: 'text-purple-800',
              swatchHex: '#7c3aed',
            }}
          />
        ) : null}
      </InspectorTableShell>
    );
  }

  // 7d. Participation in education & training provider hover
  if (hoveredParticipationSite) {
    const tierMeta = PARTICIPATION_TIER_META[hoveredParticipationSite.tier];
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · Participation (${tierMeta.shortLabel}) · Partial evidence`}
        title={hoveredParticipationSite.site.name}
        subtitle={`${hoveredParticipationSite.site.ward} (${hoveredParticipationSite.site.district}) · ${hoveredParticipationSite.site.postcode}`}
        swatchHex={tierMeta.color}
        col2Label="Figure"
        col3Label="Period / Basis"
        footerHint="Click marker to inspect full headcounts · Site figures only (not resident area counts)"
      >
        {hoveredParticipationSite.headcounts.length > 0 ? (
          hoveredParticipationSite.headcounts.slice(0, 4).map((row) => (
            <InspectorTableRow
              key={`${row.siteId}-${row.metric}`}
              row={{
                id: `part-${row.metric}`,
                label: row.metric.replace(/_/g, ' '),
                context: row.basis,
                countValue: formatHeadcountFigure(row),
                pctValue: row.period.split(' ')[0] ?? 'Published',
                pctSub: row.period.split(' ').slice(1, 3).join(' '),
                pctColorClass: 'text-violet-800',
                swatchHex: tierMeta.color,
              }}
            />
          ))
        ) : (
          <InspectorTableRow
            row={{
              id: 'part-hub',
              label: hoveredParticipationSite.site.type,
              context: 'Verified education / careers site (no headcount row in CSV extract)',
              countValue: 'Hub',
              pctValue: hoveredParticipationSite.site.category,
              pctColorClass: 'text-violet-800',
              swatchHex: tierMeta.color,
            }}
          />
        )}
      </InspectorTableShell>
    );
  }

  // 7e-pre. Apprenticeship take-up anchor hub pin hover
  if (hoveredApprenticeshipAnchor) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Apprenticeship take-up · E08000004"
        title={hoveredApprenticeshipAnchor.name}
        subtitle={`${hoveredApprenticeshipAnchor.address}, ${hoveredApprenticeshipAnchor.postcode} · ${hoveredApprenticeshipAnchor.wardName}`}
        swatchHex="#0369a1"
        col2Label="Metric"
        col3Label="Scope"
        footerHint="Click pin to focus & view borough-wide DfE/ONS apprenticeship datasets"
      >
        <InspectorTableRow
          row={{
            id: 'appr-anchor-stat',
            label: hoveredApprenticeshipAnchor.roleLabel,
            context: hoveredApprenticeshipAnchor.detailNote,
            countValue: hoveredApprenticeshipAnchor.headlineStat.split(' ')[0],
            countSub: hoveredApprenticeshipAnchor.headlineStat.split(' ').slice(1).join(' '),
            pctValue: 'Borough',
            pctSub: 'E08000004 ILR',
            pctColorClass: 'text-sky-800',
            swatchHex: '#0369a1',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7e. Positive Steps Destination measures hub pin hover
  if (hoveredDestinationHub) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Destination measures · Partial evidence (FFP p.57)"
        title={POSITIVE_STEPS_DESTINATION_HUB.name}
        subtitle={`${POSITIVE_STEPS_DESTINATION_HUB.address}, ${POSITIVE_STEPS_DESTINATION_HUB.postcode}`}
        swatchHex="#0e7490"
        col2Label="Outcome"
        col3Label="Period / Page"
        footerHint="Click hub to focus & view full FFP destination measures & BI gap"
      >
        <InspectorTableRow
          row={{
            id: 'dest-hub-seeking',
            label: 'Seeking employment or training',
            context: 'At end of time in Positive Steps NEET service',
            countValue: '42.09%',
            pctValue: 'Dec 2025',
            pctSub: 'FFP p. 57',
            pctColorClass: 'text-cyan-900',
            swatchHex: '#0e7490',
          }}
        />
        <InspectorTableRow
          row={{
            id: 'dest-hub-not-ready',
            label: 'Not yet ready for work',
            context: 'At end of time in Positive Steps NEET service',
            countValue: '36.99%',
            pctValue: 'Dec 2025',
            pctSub: 'FFP p. 57',
            pctColorClass: 'text-amber-800',
            swatchHex: '#d97706',
          }}
        />
        <InspectorTableRow
          row={{
            id: 'dest-hub-male',
            label: 'Last in Year 12 who were male',
            context: 'Historical Positive Steps NEET service cohort profile',
            countValue: '60%',
            pctValue: 'Dec 2025',
            pctSub: 'FFP p. 55',
            pctColorClass: 'text-slate-700',
            swatchHex: '#475569',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7e-bis. CAMHS waiting times / CYP mental health hub pin hover
  if (hoveredCamhsSite) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · CAMHS waiting times · Health & Wellbeing"
        title={hoveredCamhsSite.name}
        subtitle={`${hoveredCamhsSite.address} · ${hoveredCamhsSite.wardName} (${hoveredCamhsSite.postcode})`}
        swatchHex="#6d28d9"
        col2Label="Borough wait"
        col3Label="Waiting list"
        footerHint="Click pin to focus · Borough figures (Pennine Care / Oldham ICP); no ward split"
      >
        <InspectorTableRow
          row={{
            id: hoveredCamhsSite.venueId,
            label: hoveredCamhsSite.roleLabel,
            context: hoveredCamhsSite.headlineNote,
            countValue: '12.2 wks',
            countSub: 'avg wait (Sep 25)',
            pctValue: '744',
            pctSub: 'Q4 2025/26 list',
            pctColorClass: 'text-violet-800',
            swatchHex: '#6d28d9',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7f. Obesity (Reception & Year 6) JSNA ward outlier pin hover
  if (hoveredObesityOutlier) {
    const bench = OBESITY_BENCHMARKS[hoveredObesityOutlier.stage];
    const isHighest = hoveredObesityOutlier.rankingRole === 'highest';
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker={`Hover preview · Obesity (${bench.stageLabel}) · Partial evidence`}
        title={`${hoveredObesityOutlier.wardName} (${hoveredObesityOutlier.district})`}
        subtitle={`${hoveredObesityOutlier.periodLabel} · ${hoveredObesityOutlier.sourceNote}`}
        swatchHex={isHighest ? '#be123c' : '#0f766e'}
        col2Label="Ward highlight"
        col3Label="Oldham (24/25)"
        footerHint="Click pin to select ward & compare Reception vs Year 6 NCMP benchmarks"
      >
        <InspectorTableRow
          row={{
            id: hoveredObesityOutlier.id,
            label: isHighest
              ? 'Highest combined excess weight'
              : 'Lowest combined excess weight',
            context: hoveredObesityOutlier.detailNote,
            countValue:
              hoveredObesityOutlier.combinedExcessPct !== null
                ? `${hoveredObesityOutlier.combinedExcessPct.toFixed(1)}%`
                : 'Lowest',
            countSub: 'Overweight + obese',
            pctValue: `${bench.oldhamObesity2024_25Pct.toFixed(1)}%`,
            pctSub: `Eng ${bench.englandObesity2024_25Pct.toFixed(1)}% obese`,
            pctColorClass: isHighest ? 'text-rose-800' : 'text-teal-800',
            swatchHex: isHighest ? '#be123c' : '#0f766e',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 7g. Obesity Best Start Family Hub pin hover
  if (hoveredObesityHub) {
    return (
      <InspectorTableShell
        interactive={false}
        compactMaxHeight={compactMaxHeight}
        kicker="Hover preview · Best Start Family Hub · Health & Wellbeing"
        title={hoveredObesityHub.name}
        subtitle={`${hoveredObesityHub.address} · ${hoveredObesityHub.wardName}`}
        swatchHex="#d97706"
        col2Label="Support"
        col3Label="District"
        footerHint="Click hub to focus Best Start early-years & family weight support location"
      >
        <InspectorTableRow
          row={{
            id: hoveredObesityHub.id,
            label: 'Best Start Family Hub',
            context: hoveredObesityHub.notes,
            countValue: '0–19 hub',
            pctValue: hoveredObesityHub.district,
            pctSub: hoveredObesityHub.postcode,
            pctColorClass: 'text-amber-800',
            swatchHex: '#d97706',
          }}
        />
      </InspectorTableShell>
    );
  }

  // 8. Ward or District polygon hover OR selection — full filtered breakdown table down the right!
  if (areaData) {
    const isSelected = areaData.mode === 'selected';
    const modeLabel = isSelected ? 'Selected' : 'Hover preview';
    const layerSummary =
      areaData.rows.length > 0
        ? `${areaData.rows.length} active ${areaData.rows.length === 1 ? 'layer' : 'layers'}`
        : 'No data layers active';

    return (
      <InspectorTableShell
        interactive={isSelected}
        onClose={isSelected ? onClearSelection : undefined}
        compactMaxHeight={compactMaxHeight}
        kicker={`${modeLabel} · ${areaData.areaKind === 'ward' ? 'Ward' : 'District'} · ${layerSummary}`}
        title={areaData.title}
        subtitle={areaData.subtitle}
        swatchHex={areaData.headerSwatchHex}
        col2Label="Count"
        col3Label="% / Rank"
        showTableHeader={areaData.rows.length > 0}
        footerHint={areaData.footerHint}
      >
        {areaData.rows.length > 0 ? (
          areaData.rows.map((row) => <InspectorTableRow key={row.id} row={row} />)
        ) : (
          <div className="px-3.5 py-3 text-[12px] leading-relaxed text-slate-600">
            Turn on layers on the left (Population, Deprivation, Ethnicity, Low-income, NEET,
            Health, Education, Activities, or Transport) to populate counts and percentages for this{' '}
            {areaData.areaKind}.
          </div>
        )}
      </InspectorTableShell>
    );
  }

  return null;
};

/** Helper to format active area rows consistently for Population, Deprivation, Ethnicity, Low Income, NEET & service layers */
export function buildPopulationHoverRow(params: {
  count: number;
  sharePct: number;
  boroughSharePct: number | null;
  vintageLabel: string;
  bandLabel: string;
  sexLabel: string;
  is2025Model: boolean;
}): HoverInspectorMetricRow {
  return {
    id: 'population',
    label: `Population (${params.vintageLabel})`,
    context: `${params.bandLabel}${params.sexLabel ? ` · ${params.sexLabel}` : ''}`,
    countValue: formatCount(params.count),
    countSub:
      !params.is2025Model && params.boroughSharePct !== null
        ? `${params.boroughSharePct.toFixed(1)}% of Oldham`
        : undefined,
    pctValue: `${params.sharePct.toFixed(1)}%`,
    pctSub: params.is2025Model ? 'of Oldham' : 'of area',
    pctColorClass: 'text-teal-700',
    swatchHex: '#0d9488',
  };
}

export function buildDeprivationWardHoverRow(
  dep: WardDeprivationView,
  measure: DeprivationMeasureId
): HoverInspectorMetricRow {
  const mCfg = DEPRIVATION_MEASURE_MAP[measure];
  return {
    id: 'deprivation',
    label: `Deprivation (${mCfg.shortLabel})`,
    context: `Eng #${formatRank(dep.englandRank)} of ${formatRank(ENGLAND_WARD_TOTAL)}`,
    countValue: `#${dep.oldhamRank}/${OLDHAM_WARD_TOTAL}`,
    countSub: 'Oldham rank',
    pctValue: `D${dep.englandDecile}/10`,
    pctSub: dep.englandDecile <= 2 ? 'top 20% dep.' : `decile ${dep.englandDecile}`,
    pctColorClass: dep.englandDecile <= 2 ? 'text-rose-700' : 'text-slate-900',
    swatchHex: getDeprivationDecileColor(dep.englandDecile),
  };
}

export function buildEthnicityHoverRow(params: {
  summary: EthnicityAreaSummary;
  view: EthnicityMapView;
  group: EthnicityGroupId;
  ageBand: EthnicityAgeBandId;
}): HoverInspectorMetricRow {
  const { summary, view, group, ageBand } = params;
  const ageLabel = ETHNICITY_AGE_BAND_MAP[ageBand].shortLabel;

  if (view === 'composition') {
    const sorted = [...summary.broadBreakdown].sort((a, b) => b.count - a.count);
    const largest = summary.largestBroadGroup;
    return {
      id: 'ethnicity',
      label: 'Ethnicity Profile',
      context: `Composition · ${ageLabel}`,
      countValue: formatCount(summary.denominator),
      countSub: largest ? `${formatCount(largest.count)} ${largest.compactLabel}` : undefined,
      pctValue:
        largest && largest.sharePct !== null ? `${largest.sharePct.toFixed(1)}%` : '—',
      pctSub: largest ? largest.compactLabel : 'unavailable',
      pctColorClass: 'text-blue-700',
      swatchHex: largest?.color ?? '#2563eb',
      compositionSegments: sorted.map((s) => ({
        id: s.id,
        label: s.compactLabel,
        count: s.count,
        sharePct: s.sharePct ?? 0,
        color: s.color,
      })),
    };
  }

  if (view === 'diversity') {
    return {
      id: 'ethnicity',
      label: 'Ethnic diversity (2021)',
      context: `${ageLabel} · Simpson index`,
      countValue: formatCount(summary.denominator),
      countSub: 'residents',
      pctValue:
        summary.diversityIndexPct !== null ? `${summary.diversityIndexPct.toFixed(1)}%` : '—',
      pctSub: 'diversity',
      pctColorClass: 'text-indigo-700',
      swatchHex: '#4f46e5',
    };
  }

  const groupCfg = ETHNICITY_OPTION_MAP[group];
  return {
    id: 'ethnicity',
    label: `Ethnicity · ${groupCfg.shortLabel}`,
    context: `Census 2021 · ${ageLabel}`,
    countValue: formatCount(summary.count),
    countSub: `of ${formatCount(summary.denominator)}`,
    pctValue: summary.sharePct !== null ? `${summary.sharePct.toFixed(1)}%` : '—',
    pctSub: 'of area',
    pctColorClass: 'text-slate-900',
    swatchHex: groupCfg.color,
  };
}

export function buildLowIncomeHoverRow(params: {
  summary: LowIncomeAreaSummary;
  measure: LowIncomeMeasureId;
}): HoverInspectorMetricRow {
  const { summary, measure } = params;
  return {
    id: 'low-income',
    label: 'Low-income children (0–15)',
    context: `DWP FYE 2025 · ${LOW_INCOME_MEASURE_MAP[measure].shortLabel}`,
    countValue: summary.count !== null ? formatCount(summary.count) : '—',
    countSub:
      summary.denominator !== null ? `of ${formatCount(summary.denominator)}` : 'children',
    pctValue: summary.ratePct !== null ? `${summary.ratePct.toFixed(1)}%` : '—',
    pctSub: 'rate',
    pctColorClass: 'text-amber-700',
    swatchHex: '#d97706',
  };
}

export function buildDisabilitySendHoverRow(params: {
  domain: DisabilitySendDomain;
  disabilitySummary: DisabilityAreaSummary | null;
  sendSummary: SchoolSendAreaSummary | null;
}): HoverInspectorMetricRow | null {
  const { domain, disabilitySummary, sendSummary } = params;
  if (domain === 'disability') {
    if (!disabilitySummary) return null;
    const mCfg = DISABILITY_MEASURE_MAP[disabilitySummary.measure];
    return {
      id: 'disability-send',
      label: 'Disability & SEND · Resident',
      context: `Census 2021 TS038 · ${mCfg.shortLabel}`,
      countValue: formatCount(disabilitySummary.count),
      countSub: `of ${formatCount(disabilitySummary.totalResidents)}`,
      pctValue: `${disabilitySummary.ratePct.toFixed(1)}%`,
      pctSub: disabilitySummary.oldhamRateRank ? `#${disabilitySummary.oldhamRateRank}/20` : 'of area',
      pctColorClass: 'text-purple-800',
      swatchHex: '#7e22ce',
    };
  }

  if (!sendSummary) return null;
  const sCfg = SEND_MEASURE_MAP[sendSummary.measure];
  return {
    id: 'disability-send',
    label: 'Disability & SEND · Schools',
    context: `DfE Jan 2026 · ${sCfg.shortLabel} (${sendSummary.schoolCount} schools)`,
    countValue: formatCount(sendSummary.count),
    countSub: `of ${formatCount(sendSummary.totalPupils)} roll`,
    pctValue: `${sendSummary.ratePct.toFixed(1)}%`,
    pctSub: sendSummary.oldhamRateRank ? `#${sendSummary.oldhamRateRank}/20` : 'of roll',
    pctColorClass: 'text-purple-800',
    swatchHex: '#7e22ce',
  };
}

export function buildGenderHoverRow(summary: GenderAreaSummary | null): HoverInspectorMetricRow | null {
  if (!summary) return null;
  const ageCfg = GENDER_AGE_BAND_MAP[summary.ageBand];
  return {
    id: 'gender-profile',
    label: 'Gender profile',
    context: `ONS Mid-2024 · ${ageCfg.shortLabel} (F ${summary.femalePct.toFixed(1)}% / M ${summary.malePct.toFixed(1)}%)`,
    countValue: `${formatCount(summary.femaleCount)} F`,
    countSub: `${formatCount(summary.maleCount)} M`,
    pctValue:
      summary.measure === 'sex_ratio'
        ? `${summary.malesPer100Females.toFixed(1)}`
        : `${summary.value.toFixed(1)}%`,
    pctSub: summary.measure === 'sex_ratio' ? 'M/100F' : summary.measure === 'female_share' ? 'female' : 'male',
    pctColorClass: summary.measure === 'male_share' ? 'text-sky-800' : 'text-pink-800',
    swatchHex: summary.measure === 'male_share' ? '#0369a1' : '#be185d',
  };
}

export function buildLgbtqHoverRow(summary: LgbtqAreaSummary | null): HoverInspectorMetricRow | null {
  if (!summary) return null;
  const isSo = summary.domain === 'sexual_orientation';
  return {
    id: 'lgbtq-estimates',
    label: isSo ? 'LGBTQ+ · Sexual orientation' : 'LGBTQ+ · Gender identity',
    context: `Census 2021 ${isSo ? 'TS077' : 'TS078'} · ages 16+`,
    countValue: formatCount(summary.count),
    countSub: `of ${formatCount(summary.total16Plus)}`,
    pctValue: `${summary.ratePct.toFixed(2)}%`,
    pctSub: summary.oldhamRateRank ? `#${summary.oldhamRateRank}/20` : 'of 16+',
    pctColorClass: 'text-fuchsia-800',
    swatchHex: '#a21caf',
  };
}

export function buildFsmHoverRow(summary: FsmAreaSummary | null): HoverInspectorMetricRow | null {
  if (!summary) return null;
  const phaseLabel = FSM_PHASE_OPTIONS.find((p) => p.id === summary.phase)?.shortLabel ?? 'All';
  return {
    id: 'free-school-meals',
    label: 'Free school meals',
    context: `DfE Jan 2026 · ${phaseLabel} (${summary.schoolCount} schools)`,
    countValue: summary.pupils > 0 ? formatCount(summary.fsmCount) : '—',
    countSub: summary.pupils > 0 ? `of ${formatCount(summary.pupils)} roll` : 'no schools',
    pctValue: summary.pupils > 0 ? `${summary.fsmRatePct.toFixed(1)}%` : '—',
    pctSub: summary.oldhamRateRank ? `#${summary.oldhamRateRank}/20` : 'of roll',
    pctColorClass: 'text-orange-800',
    swatchHex: '#c2410c',
  };
}

export function buildPopProjectionsHoverRow(
  summary: PopProjAreaSummary | null
): HoverInspectorMetricRow | null {
  if (!summary) return null;
  const band = POP_PROJ_AGE_BAND_MAP[summary.ageBand].shortLabel;
  const sign = summary.changePct > 0 ? '+' : '';
  const deltaSign = summary.deltaCount > 0 ? '+' : '';
  return {
    id: 'pop-projections',
    label: `Population proj. (${summary.targetYear})`,
    context: `ONS 2022 SNPP · ${band} (2024: ${formatCount(summary.base2024Count)})`,
    countValue: formatCount(summary.projectedCount),
    countSub: `${deltaSign}${formatCount(summary.deltaCount)}`,
    pctValue: `${sign}${summary.changePct.toFixed(1)}%`,
    pctSub: 'vs 2024',
    pctColorClass:
      summary.changePct > 0.3
        ? 'text-teal-700'
        : summary.changePct < -0.3
          ? 'text-rose-700'
          : 'text-slate-700',
    swatchHex: '#4338ca',
  };
}

export function buildYoungCarersHoverRow(
  summary: YoungCarersAreaSummary | null
): HoverInspectorMetricRow | null {
  if (!summary) return null;
  const ageLbl = YOUNG_CARERS_AGE_MAP[summary.ageGroup].shortLabel;
  const intLbl =
    YOUNG_CARERS_INTENSITY_OPTIONS.find((i) => i.id === summary.intensity)?.shortLabel ?? 'All';
  return {
    id: 'young-carers',
    label: 'Young carers',
    context: `Census 2021 RM113 · ${ageLbl} · ${intLbl}`,
    countValue: formatCount(summary.count),
    countSub: `of ${formatCount(summary.totalResidents)}`,
    pctValue: `${summary.ratePct.toFixed(2)}%`,
    pctSub: summary.oldhamRateRank ? `#${summary.oldhamRateRank}/20` : 'prevalence',
    pctColorClass: 'text-amber-800',
    swatchHex: '#b45309',
  };
}

export function buildParksOpenSpaceHoverRow(
  summary: ParksOpenSpaceAreaSummary | null
): HoverInspectorMetricRow | null {
  if (!summary) return null;
  const meta = OPEN_SPACE_TYPOLOGY_MAP[summary.typology];
  const r = summary.activeRecord;
  const gap = r.surplus2021;
  return {
    id: 'parks-open-space',
    label: `Parks & open space`,
    context: `OSS 2022 · ${meta.shortLabel} (${formatCount(r.count)} sites, ${r.areaHa.toFixed(1)} Ha)`,
    countValue: `${r.haPer1000_2021.toFixed(2)}`,
    countSub: 'ha / 1,000',
    pctValue:
      gap !== null
        ? `${gap > 0 ? '+' : ''}${gap.toFixed(2)}`
        : `Q ${summary.avgQualityScore}`,
    pctSub: gap !== null ? 'vs std' : 'avg quality',
    pctColorClass:
      gap === null
        ? 'text-emerald-700'
        : gap < 0
          ? 'text-rose-700'
          : 'text-emerald-700',
    swatchHex: '#15803d',
  };
}

export function buildLibrariesHoverRow(
  branchesInArea: OldhamLibraryBranch[],
  totalFiltered: number
): HoverInspectorMetricRow {
  const youthCount = branchesInArea.filter((b) => b.hasYouthClub).length;
  const eveningCount = branchesInArea.filter((b) => b.openWeekdayEvening).length;
  const sharePct = totalFiltered > 0 ? (branchesInArea.length / totalFiltered) * 100 : 0;
  return {
    id: 'oldham-libraries',
    label: 'Oldham Libraries',
    context:
      branchesInArea.length > 0
        ? `${branchesInArea.map((b) => b.shortName).join(', ')} (${eveningCount} evening · ${youthCount} youth club)`
        : 'No library branch located inside this area',
    countValue: `${branchesInArea.length}`,
    countSub: branchesInArea.length === 1 ? 'branch' : 'branches',
    pctValue: totalFiltered > 0 ? `${sharePct.toFixed(0)}%` : '—',
    pctSub: 'of network',
    pctColorClass: branchesInArea.length > 0 ? 'text-indigo-700' : 'text-slate-400',
    swatchHex: '#4338ca',
  };
}

export function buildFaithBuildingsHoverRow(
  sitesInArea: readonly MappedFaithBuilding[],
  totalFiltered: number = MAPPED_FAITH_BUILDINGS_SUMMARY.total
): HoverInspectorMetricRow {
  const christian = sitesInArea.filter((s) => s.faithCategory === 'Christian').length;
  const muslim = sitesInArea.filter((s) => s.faithCategory === 'Muslim').length;
  const hindu = sitesInArea.filter((s) => s.faithCategory === 'Hindu').length;
  const parts = [
    christian > 0 ? `${christian} Christian` : null,
    muslim > 0 ? `${muslim} Muslim` : null,
    hindu > 0 ? `${hindu} Hindu` : null,
  ].filter(Boolean);
  const denom = Math.max(1, totalFiltered || MAPPED_FAITH_BUILDINGS.length);
  return {
    id: 'faith-buildings',
    label: 'Faith buildings',
    context: parts.length > 0 ? parts.join(' · ') : 'No mapped venues in area',
    countValue: `${sitesInArea.length}`,
    countSub: `of ${totalFiltered}`,
    pctValue: `${((sitesInArea.length / denom) * 100).toFixed(1)}%`,
    pctSub: 'of shown',
    pctColorClass: sitesInArea.length > 0 ? 'text-amber-800' : 'text-slate-400',
    swatchHex: '#b45309',
  };
}

export function buildNeetWardHoverRow(params: {
  ratePct: number | null;
  periodLabel: string;
}): HoverInspectorMetricRow {
  return {
    id: 'neet',
    label: 'Ward NEET (ages 16–17)',
    context: `${params.periodLabel} · Positive Steps`,
    countValue: '—',
    countSub: 'rate only',
    pctValue: params.ratePct !== null ? `${params.ratePct.toFixed(1)}%` : 'Unverified',
    pctSub: 'ward rate',
    pctColorClass: 'text-indigo-700',
    swatchHex: getNeetBandStyle(params.ratePct).fill,
  };
}

export function buildParticipationHoverRow(
  summary: ParticipationAreaSummary
): HoverInspectorMetricRow {
  const hasColleges = summary.college16to18Total > 0;
  return {
    id: 'participation-education-training',
    label: 'Participation (site headcounts)',
    context: hasColleges
      ? `Partial evidence · ${summary.post16SiteCount} post-16 sites (${formatCount(summary.college16to18Total)} FE 16–18, ${formatCount(summary.apprenticesTotal)} appr.)`
      : summary.allSiteCount > 0
        ? `Partial evidence · ${summary.post16SiteCount} post-16 · ${summary.schoolRollSiteCount} school rolls (site location)`
        : 'Partial evidence · no headcount site in area (resident area counts BI gap)',
    countValue:
      summary.college16to18Total > 0
        ? formatCount(summary.college16to18Total)
        : summary.schoolRollTotal > 0
          ? formatCount(summary.schoolRollTotal)
          : '—',
    countSub:
      summary.college16to18Total > 0
        ? 'FE 16–18'
        : summary.schoolRollTotal > 0
          ? 'Jan 26 rolls'
          : '0 sites',
    pctValue: summary.post16SiteCount > 0 ? `${summary.post16SiteCount}` : 'Partial',
    pctSub: summary.post16SiteCount > 0 ? 'post-16 sites' : 'resident gap',
    pctColorClass: 'text-violet-800',
    swatchHex: '#6d28d9',
  };
}

export function buildApprenticeshipHoverRow(): HoverInspectorMetricRow {
  return {
    id: 'apprenticeship-take-up',
    label: 'Apprenticeship take-up (E08000004)',
    context:
      'Oldham borough by learner home postcode (DfE ILR / ONS) · covers 16–18, 19–24 & 25+ · ward breakdown not established',
    countValue: '1,042',
    countSub: '/100k (16+, 24/25)',
    pctValue: '3.3%',
    pctSub: '16–17 (Mar 26)',
    pctColorClass: 'text-sky-800',
    swatchHex: '#0369a1',
  };
}

export function buildDestinationMeasuresHoverRow(
  districtName: DistrictName
): HoverInspectorMetricRow {
  const share = FFP_NEET_DISTRICT_SHARES[districtName];
  const hasDistrictPct = share.sharePct !== null;
  return {
    id: 'destination-measures',
    label: 'Destination measures (FFP)',
    context: hasDistrictPct
      ? `Partial evidence · ${districtName} share of Positive Steps NEET service cohort (p.55); Oldham outcomes: 42.09% seeking EET, 36.99% not ready (p.57)`
      : `Partial evidence · W+N ${DESTINATION_WEST_NORTH_COMBINED_PCT}% combined (unsplit in FFP p.55); Oldham outcomes: 42.09% seeking EET, 36.99% not ready (p.57)`,
    countValue: '42.09%',
    countSub: 'seeking EET',
    pctValue: hasDistrictPct ? `${share.sharePct}%` : 'Unsplit',
    pctSub: hasDistrictPct ? `${districtName} cohort` : 'W+N 26.64%',
    pctColorClass: hasDistrictPct ? 'text-cyan-800' : 'text-slate-500',
    swatchHex: share.fillHex,
  };
}

export function buildCamhsWaitingTimesHoverRow(): HoverInspectorMetricRow {
  return {
    id: 'camhs-waiting-times',
    label: 'CAMHS waiting times (up to 18)',
    context:
      'Oldham borough only (Pennine Care / Oldham ICP) · 62.7% treated ≤18 wks · Autism 17 mo / ADHD 16 wks · No ward-level dataset',
    countValue: '744',
    countSub: 'list (Q4 25/26)',
    pctValue: '12.2w',
    pctSub: 'avg wait (Sep 25)',
    pctColorClass: 'text-violet-800',
    swatchHex: '#6d28d9',
  };
}

export function buildObesityHoverRow(params: {
  stage: ObesityStageId;
  wardCode?: string;
}): HoverInspectorMetricRow {
  const { stage, wardCode } = params;
  const bench = OBESITY_BENCHMARKS[stage];
  const outlier = wardCode ? getObesityOutlierForWard(wardCode, stage) : null;

  if (outlier) {
    const isHighest = outlier.rankingRole === 'highest';
    return {
      id: 'obesity-reception-year6',
      label: `Obesity (${bench.stageLabel})`,
      context: `JSNA ward outlier · ${outlier.detailNote}`,
      countValue:
        outlier.combinedExcessPct !== null
          ? `${outlier.combinedExcessPct.toFixed(1)}%`
          : 'Lowest',
      countSub: 'Ward excess wt',
      pctValue: `${bench.oldhamObesity2024_25Pct.toFixed(1)}%`,
      pctSub: `Oldham (Eng ${bench.englandObesity2024_25Pct.toFixed(1)}%)`,
      pctColorClass: isHighest ? 'text-rose-800' : 'text-teal-800',
      swatchHex: isHighest ? '#be123c' : '#0f766e',
    };
  }

  return {
    id: 'obesity-reception-year6',
    label: `Obesity (${bench.stageLabel})`,
    context: `Partial evidence (FFP pp.50–54) · Oldham NCMP 2024/25 vs England; full 20-ward CSV extract pending`,
    countValue: stage === 'year_6' ? '42.4%' : '20.8%',
    countSub: 'Oldham excess wt',
    pctValue: `${bench.oldhamObesity2024_25Pct.toFixed(1)}%`,
    pctSub: `Eng ${bench.englandObesity2024_25Pct.toFixed(1)}% obese`,
    pctColorClass: 'text-rose-800',
    swatchHex: '#be123c',
  };
}

export function formatExclusionsPeriodShort(period: ExclusionsPeriodId): string {
  switch (period) {
    case 'full_2024_25':
      return '2024/25 full year';
    case 'autumn_2024_25':
      return 'Autumn 2024/25';
    case 'autumn_2025_26':
      return 'Autumn 2025/26';
    default:
      return String(period);
  }
}

export function getDistrictSwatchHex(district: DistrictName): string {
  return DISTRICT_SHADE_COLORS[district].fill;
}

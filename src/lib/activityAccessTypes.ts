import type { JourneyLeg } from './transitAccessTypes.ts';

export type ActivityGapCellStatus =
  | 'both_directions'
  | 'outward_only'
  | 'no_matching_session'
  | 'insufficient_data';

export type SessionRoundTripCellStatus =
  | 'both_directions'
  | 'outward_only'
  | 'return_only'
  | 'unreachable'
  | 'insufficient_data';

export interface ActivityGapStatusMeta {
  id: ActivityGapCellStatus;
  label: string;
  shortLabel: string;
  fillHex: string;
  strokeHex: string;
  hatched?: boolean;
}

export const ACTIVITY_GAP_STATUSES: readonly ActivityGapStatusMeta[] = [
  {
    id: 'both_directions',
    label: 'Matching session reachable in both directions',
    shortLabel: 'Both directions',
    fillHex: '#059669',
    strokeHex: '#065f46',
  },
  {
    id: 'outward_only',
    label: 'Outward journey possible, return unavailable',
    shortLabel: 'Outward only (no return)',
    fillHex: '#f59e0b',
    strokeHex: '#b45309',
  },
  {
    id: 'no_matching_session',
    label: 'No matching session reachable in verified public records',
    shortLabel: 'No matching session',
    fillHex: '#e11d48',
    strokeHex: '#9f1239',
  },
  {
    id: 'insufficient_data',
    label: 'Insufficient information to calculate',
    shortLabel: 'Not calculated / insufficient data',
    fillHex: '#94a3b8',
    strokeHex: '#475569',
    hatched: true,
  },
] as const;

export const ACTIVITY_GAP_STATUS_BY_ID: Record<ActivityGapCellStatus, ActivityGapStatusMeta> =
  ACTIVITY_GAP_STATUSES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<ActivityGapCellStatus, ActivityGapStatusMeta>
  );

export interface RoutableSessionInput {
  occurrenceId: string;
  activityId: string;
  activityName: string;
  venueId: string;
  venueName: string;
  lat: number;
  lng: number;
  startSec: number;
  endSec: number;
}

export interface SessionRoundTripCell {
  id: number;
  lat: number;
  lng: number;
  wardCode: string;
  wardName: string;
  district: string;
  status: SessionRoundTripCellStatus;
  outwardSec: number; // total time from leaving home to session start (-1 if unavailable)
  outwardTravelSec: number; // actual door-to-venue travel time (-1 if unavailable)
  outwardLeaveSec: number | null;
  outwardArriveSec: number | null;
  outwardWalkOnly: boolean;
  returnSec: number; // total time from session finish to arriving home (-1 if unavailable)
  returnArriveSec: number | null;
  returnWalkOnly: boolean;
}

export interface SessionRoundTripResponse {
  session: RoutableSessionInput;
  date: string;
  weekdayName: string;
  maxTravelMin: number;
  cellLatStep: number;
  cellLngStep: number;
  dataStatus: 'ok' | 'not_calculated';
  notCalculatedReason: string | null;
  estimateDisclaimer: string;
  walkingLabel: string;
  feedDate: string | null;
  timetableStartDate: string | null;
  timetableEndDate: string | null;
  computeMs: number;
  summary: {
    totalCells: number;
    bothDirectionsCells: number;
    outwardOnlyCells: number;
    returnOnlyCells: number;
    unreachableCells: number;
    insufficientDataCells: number;
  };
  cells: SessionRoundTripCell[];
}

export interface ActivityGapMapCell {
  id: number;
  lat: number;
  lng: number;
  wardCode: string;
  wardName: string;
  district: string;
  status: ActivityGapCellStatus;
  bestOccurrenceId: string | null;
  bestActivityName: string | null;
  bestVenueName: string | null;
  bestSessionStartSec: number | null;
  bestSessionEndSec: number | null;
  bestOutwardSec: number;
  bestReturnSec: number;
  reachableBothCount: number;
  reachableOutwardOnlyCount: number;
}

export interface ActivityGapWardSummary {
  wardCode: string;
  wardName: string;
  district: string;
  totalCells: number;
  bothDirectionsCells: number;
  outwardOnlyCells: number;
  noMatchingCells: number;
  insufficientDataCells: number;
  pctBothDirections: number;
  pctOutwardOnly: number;
}

export interface ActivityGapMapResponse {
  date: string;
  weekdayName: string;
  maxTravelMin: number;
  evaluatedSessionsCount: number;
  unconfirmedMatchingCount: number;
  cellLatStep: number;
  cellLngStep: number;
  dataStatus: 'ok' | 'no_matching_sessions' | 'not_calculated';
  notCalculatedReason: string | null;
  missingProvisionCaveat: string;
  estimateDisclaimer: string;
  walkingLabel: string;
  feedDate: string | null;
  timetableStartDate: string | null;
  timetableEndDate: string | null;
  computeMs: number;
  summary: {
    totalCells: number;
    bothDirectionsCells: number;
    outwardOnlyCells: number;
    noMatchingCells: number;
    insufficientDataCells: number;
  };
  wardSummary: ActivityGapWardSummary[];
  cells: ActivityGapMapCell[];
}

export interface SessionDirectionJourney {
  possible: boolean;
  totalSec: number; // elapsed from leave->sessionStart (outward) or sessionEnd->arriveHome (return)
  travelDurationSec: number; // actual movement/wait duration
  leaveSec: number | null;
  arriveSec: number | null;
  walkOnly: boolean;
  changesCount: number;
  usesOutsideOldhamTransfer: boolean;
  legs: JourneyLeg[];
  unavailableReason: string | null;
}

export interface SessionCellJourneyBreakdownResponse {
  cell: {
    lat: number;
    lng: number;
    wardCode: string;
    wardName: string;
    district: string;
  };
  session: RoutableSessionInput;
  date: string;
  weekdayName: string;
  maxTravelMin: number;
  dataStatus: 'ok' | 'not_calculated';
  notCalculatedReason: string | null;
  overallStatus: SessionRoundTripCellStatus;
  estimateDisclaimer: string;
  walkingLabel: string;
  outward: SessionDirectionJourney;
  returnJourney: SessionDirectionJourney;
}

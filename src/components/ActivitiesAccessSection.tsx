import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  Info,
  MapPin,
  Navigation,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  ACCESS_MODE_LABELS,
  ACTIVITIES_CHECKED_DATE,
  ACTIVITIES_PROVIDER_BI_GAPS,
  ACTIVITIES_SUMMARY,
  ACTIVITY_BY_ID,
  ACTIVITY_CATEGORIES,
  ACTIVITY_DISCREPANCIES,
  ACTIVITY_RECORDS,
  ACTIVITY_VENUE_BY_ID,
  AUDIENCE_LABELS,
  SESSION_OCCURRENCES,
  activityMatchesAge,
  formatAgeRange,
  getActivityDistricts,
  getActivityWards,
  type ActivityAccessMode,
  type ActivityAudienceType,
  type ActivityCategory,
  type ActivityRecord,
  type SessionOccurrenceRecord,
} from '../data/activitiesAccessData';
import {
  ACTIVITY_GAP_STATUSES,
  type ActivityGapMapResponse,
  type RoutableSessionInput,
  type SessionCellJourneyBreakdownResponse,
  type SessionDirectionJourney,
  type SessionRoundTripResponse,
} from '../lib/activityAccessTypes';
import { formatClockHHMM, formatDurationMin } from '../lib/transitAccessTypes';

export type ActivitiesPanelTab = 'weekly' | 'gap_map';
export type TimeOfDayFilter = 'all' | 'morning' | 'afternoon' | 'evening';
export type CostFilter = 'all' | 'free' | 'charged';

export interface ActivitiesAccessSectionProps {
  /** Which independent function card is rendered ('weekly' or 'gap_map') */
  mode?: ActivitiesPanelTab;
  selectedDate: string;
  onChangeSelectedDate: (date: string) => void;
  ageFilter: number | null;
  onChangeAgeFilter: (age: number | null) => void;
  includeSendAgeExtension: boolean;
  onToggleSendAgeExtension: (next: boolean) => void;
  audienceFilter: 'youth_and_young_parents' | 'all' | ActivityAudienceType;
  onChangeAudienceFilter: (next: 'youth_and_young_parents' | 'all' | ActivityAudienceType) => void;
  categoryFilter: ActivityCategory | 'all';
  onChangeCategoryFilter: (next: ActivityCategory | 'all') => void;
  wardOrDistrictFilter: string;
  onChangeWardOrDistrictFilter: (next: string) => void;
  costFilter: CostFilter;
  onChangeCostFilter: (next: CostFilter) => void;
  accessModeFilter: ActivityAccessMode | 'all';
  onChangeAccessModeFilter: (next: ActivityAccessMode | 'all') => void;
  timeOfDayFilter: TimeOfDayFilter;
  onChangeTimeOfDayFilter: (next: TimeOfDayFilter) => void;
  eligibilitySearch: string;
  onChangeEligibilitySearch: (next: string) => void;
  maxTravelMin: number;
  onChangeMaxTravelMin: (min: number) => void;
  overlayOpacity: number;
  onChangeOverlayOpacity: (next: number) => void;
  selectedSessionOccurrenceId: string | null;
  onSelectSessionForTransport: (occ: SessionOccurrenceRecord, act: ActivityRecord) => void;
  onClearSelectedSession: () => void;
  sessionAccess: SessionRoundTripResponse | null;
  sessionAccessLoading: boolean;
  sessionAccessError: string | null;
  gapMap: ActivityGapMapResponse | null;
  gapMapLoading: boolean;
  gapMapError: string | null;
  onRunGapMap: () => void;
  selectedCellBreakdown: SessionCellJourneyBreakdownResponse | null;
  cellBreakdownLoading: boolean;
  onClearCellBreakdown: () => void;
  onSelectWardCode: (wardCode: string) => void;
  onFocusVenueLocation: (lat: number, lng: number) => void;
}

const WEEK_QUICK_DATES: ReadonlyArray<{ date: string; label: string; day: string }> = [
  { date: '2026-11-30', label: '30 Nov', day: 'Mon' },
  { date: '2026-12-01', label: '1 Dec', day: 'Tue' },
  { date: '2026-12-02', label: '2 Dec', day: 'Wed' },
  { date: '2026-12-03', label: '3 Dec', day: 'Thu' },
  { date: '2026-12-04', label: '4 Dec', day: 'Fri' },
  { date: '2026-12-05', label: '5 Dec', day: 'Sat' },
  { date: '2026-12-06', label: '6 Dec', day: 'Sun' },
];

const TRAVEL_LIMIT_OPTIONS = [15, 30, 45, 60] as const;

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function matchesAudienceSelection(
  audienceType: ActivityAudienceType,
  filter: 'youth_and_young_parents' | 'all' | ActivityAudienceType
): boolean {
  if (filter === 'all') return true;
  if (filter === 'youth_and_young_parents') {
    return audienceType === 'young_people' || audienceType === 'young_parents';
  }
  return audienceType === filter;
}

export function matchesActivityFilters(params: {
  act: ActivityRecord;
  ageFilter: number | null;
  includeSendAgeExtension: boolean;
  audienceFilter: 'youth_and_young_parents' | 'all' | ActivityAudienceType;
  categoryFilter: ActivityCategory | 'all';
  wardOrDistrictFilter: string;
  costFilter: CostFilter;
  accessModeFilter: ActivityAccessMode | 'all';
  eligibilitySearch: string;
}): boolean {
  const {
    act,
    ageFilter,
    includeSendAgeExtension,
    audienceFilter,
    categoryFilter,
    wardOrDistrictFilter,
    costFilter,
    accessModeFilter,
    eligibilitySearch,
  } = params;

  if (!matchesAudienceSelection(act.audienceType, audienceFilter)) return false;
  if (!activityMatchesAge(act, ageFilter, includeSendAgeExtension)) return false;
  if (categoryFilter !== 'all' && act.category !== categoryFilter) return false;
  if (costFilter === 'free' && act.isFree !== 'yes') return false;
  if (costFilter === 'charged' && act.isFree !== 'no') return false;
  if (accessModeFilter !== 'all' && act.accessMode !== accessModeFilter) return false;

  if (wardOrDistrictFilter !== 'all') {
    const venue = act.venueId ? ACTIVITY_VENUE_BY_ID.get(act.venueId) : null;
    if (!venue) return false;
    if (wardOrDistrictFilter.startsWith('district:')) {
      if (venue.district !== wardOrDistrictFilter.slice(9)) return false;
    } else if (wardOrDistrictFilter.startsWith('ward:')) {
      if (venue.wardName !== wardOrDistrictFilter.slice(5)) return false;
    }
  }

  const q = eligibilitySearch.trim().toLowerCase();
  if (q) {
    const venue = act.venueId ? ACTIVITY_VENUE_BY_ID.get(act.venueId) : null;
    const hay = `${act.activityName} ${act.provider} ${act.additionalEligibility} ${act.bookingOrReferralNotes} ${venue?.name ?? ''} ${venue?.wardName ?? ''}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }

  return true;
}

export function buildRoutableSessionsForDate(params: {
  date: string;
  ageFilter: number | null;
  includeSendAgeExtension: boolean;
  audienceFilter: 'youth_and_young_parents' | 'all' | ActivityAudienceType;
  categoryFilter: ActivityCategory | 'all';
  wardOrDistrictFilter: string;
  costFilter: CostFilter;
  accessModeFilter: ActivityAccessMode | 'all';
  timeOfDayFilter: TimeOfDayFilter;
  eligibilitySearch: string;
}): {
  routableSessions: RoutableSessionInput[];
  unconfirmedMatchingCount: number;
} {
  const { date, timeOfDayFilter } = params;
  const routableSessions: RoutableSessionInput[] = [];

  for (const occ of SESSION_OCCURRENCES) {
    if (occ.date !== date) continue;
    if (timeOfDayFilter === 'morning' && occ.startSec >= 12 * 3600) continue;
    if (timeOfDayFilter === 'afternoon' && (occ.startSec < 12 * 3600 || occ.startSec >= 17 * 3600))
      continue;
    if (timeOfDayFilter === 'evening' && occ.startSec < 17 * 3600) continue;

    const act = ACTIVITY_BY_ID.get(occ.activityId);
    if (!act) continue;
    if (!matchesActivityFilters({ act, ...params })) continue;

    const venue = ACTIVITY_VENUE_BY_ID.get(occ.venueId);
    if (!venue) continue;

    routableSessions.push({
      occurrenceId: occ.occurrenceId,
      activityId: act.activityId,
      activityName: act.activityName,
      venueId: venue.venueId,
      venueName: venue.name,
      lat: venue.lat,
      lng: venue.lng,
      startSec: occ.startSec,
      endSec: occ.endSec,
    });
  }

  let unconfirmedMatchingCount = 0;
  for (const act of ACTIVITY_RECORDS) {
    if (act.scheduleStatus !== 'unconfirmed_schedule' && act.scheduleStatus !== 'venue_withheld') {
      continue;
    }
    if (matchesActivityFilters({ act, ...params })) {
      unconfirmedMatchingCount += 1;
    }
  }

  return { routableSessions, unconfirmedMatchingCount };
}

const DirectionJourneyCard: React.FC<{
  title: string;
  subtitle: string;
  journey: SessionDirectionJourney;
}> = ({ title, subtitle, journey }) => (
  <div
    className={`rounded-md border p-2 ${
      journey.possible
        ? 'border-emerald-200 bg-emerald-50/50'
        : 'border-amber-200 bg-amber-50/60'
    }`}
  >
    <div className="flex items-center justify-between gap-2">
      <div>
        <div className="text-[11px] font-bold text-slate-900">{title}</div>
        <div className="text-[10px] text-slate-600">{subtitle}</div>
      </div>
      {journey.possible ? (
        <span className="rounded bg-emerald-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
          {formatDurationMin(journey.totalSec)}
        </span>
      ) : (
        <span className="rounded bg-amber-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
          Unavailable
        </span>
      )}
    </div>

    {journey.possible ? (
      <div className="mt-1.5 space-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-700">
          {journey.leaveSec !== null && (
            <span>
              Leave: <strong className="font-mono">{formatClockHHMM(journey.leaveSec)}</strong>
            </span>
          )}
          {journey.arriveSec !== null && (
            <span>
              Arrive: <strong className="font-mono">{formatClockHHMM(journey.arriveSec)}</strong>
            </span>
          )}
          <span>
            {journey.walkOnly
              ? 'Walk only'
              : journey.changesCount === 0
              ? 'Direct'
              : `${journey.changesCount} change${journey.changesCount > 1 ? 's' : ''}`}
          </span>
        </div>
        <div className="space-y-1 border-t border-slate-200/80 pt-1">
          {journey.legs.map((leg, idx) => (
            <div key={idx} className="text-[10px] leading-snug text-slate-700">
              {leg.kind === 'walk' && (
                <div>
                  <span className="font-semibold text-slate-800">{leg.label}:</span> {leg.fromName}{' '}
                  → {leg.toName} ({Math.round(leg.durationSec / 60)} min, ~{leg.distanceMeters} m)
                </div>
              )}
              {leg.kind === 'wait' && (
                <div className="text-slate-600">
                  <span className="font-semibold">{leg.label}:</span>{' '}
                  {Math.max(1, Math.round(leg.durationSec / 60))} min at {leg.stopName} (
                  {formatClockHHMM(leg.startSec)}–{formatClockHHMM(leg.endSec)})
                </div>
              )}
              {leg.kind === 'transit' && (
                <div>
                  <span
                    className={`mr-1 inline-block rounded px-1 py-0.2 font-mono text-[9.5px] font-bold text-white ${
                      leg.mode === 'tram' ? 'bg-amber-600' : 'bg-sky-700'
                    }`}
                  >
                    {leg.mode === 'tram' ? 'TRAM' : 'BUS'} {leg.serviceCode}
                  </span>
                  <span className="font-mono font-semibold">
                    {formatClockHHMM(leg.departureSec)}–{formatClockHHMM(leg.arrivalSec)}
                  </span>{' '}
                  {leg.boardStopName} → {leg.alightStopName} ({leg.stopCount} stops)
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    ) : (
      <p className="mt-1 text-[10.5px] leading-snug text-amber-900">
        {journey.unavailableReason ?? 'No scheduled journey found within travel-time limit.'}
      </p>
    )}
  </div>
);

export const ActivitiesAccessSection: React.FC<ActivitiesAccessSectionProps> = ({
  mode = 'weekly',
  selectedDate,
  onChangeSelectedDate,
  ageFilter,
  onChangeAgeFilter,
  includeSendAgeExtension,
  onToggleSendAgeExtension,
  audienceFilter,
  onChangeAudienceFilter,
  categoryFilter,
  onChangeCategoryFilter,
  wardOrDistrictFilter,
  onChangeWardOrDistrictFilter,
  costFilter,
  onChangeCostFilter,
  accessModeFilter,
  onChangeAccessModeFilter,
  timeOfDayFilter,
  onChangeTimeOfDayFilter,
  eligibilitySearch,
  onChangeEligibilitySearch,
  maxTravelMin,
  onChangeMaxTravelMin,
  overlayOpacity,
  onChangeOverlayOpacity,
  selectedSessionOccurrenceId,
  onSelectSessionForTransport,
  onClearSelectedSession,
  sessionAccess,
  sessionAccessLoading,
  sessionAccessError,
  gapMap,
  gapMapLoading,
  gapMapError,
  onRunGapMap,
  selectedCellBreakdown,
  cellBreakdownLoading,
  onClearCellBreakdown,
  onSelectWardCode,
  onFocusVenueLocation,
}) => {
  const activeTab: ActivitiesPanelTab = mode === 'gap_map' ? 'gap_map' : 'weekly';
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [weeklyScope, setWeeklyScope] = useState<'day' | 'week'>('day');
  const [showUnconfirmed, setShowUnconfirmed] = useState(false);
  const [showExpiredHistory, setShowExpiredHistory] = useState(false);
  const [showDiscrepancies, setShowDiscrepancies] = useState(false);

  const districts = useMemo(() => getActivityDistricts(), []);
  const wards = useMemo(() => getActivityWards(), []);

  const weekDatesSet = useMemo(() => new Set(WEEK_QUICK_DATES.map((d) => d.date)), []);

  const filteredActiveOccurrences = useMemo(() => {
    return SESSION_OCCURRENCES.filter((occ) => {
      if (occ.isExpired) return false;
      if (weeklyScope === 'day' ? occ.date !== selectedDate : !weekDatesSet.has(occ.date)) {
        return false;
      }
      if (timeOfDayFilter === 'morning' && occ.startSec >= 12 * 3600) return false;
      if (
        timeOfDayFilter === 'afternoon' &&
        (occ.startSec < 12 * 3600 || occ.startSec >= 17 * 3600)
      ) {
        return false;
      }
      if (timeOfDayFilter === 'evening' && occ.startSec < 17 * 3600) return false;

      const act = ACTIVITY_BY_ID.get(occ.activityId);
      if (!act) return false;
      return matchesActivityFilters({
        act,
        ageFilter,
        includeSendAgeExtension,
        audienceFilter,
        categoryFilter,
        wardOrDistrictFilter,
        costFilter,
        accessModeFilter,
        eligibilitySearch,
      });
    }).sort((a, b) => a.date.localeCompare(b.date) || a.startSec - b.startSec);
  }, [
    weeklyScope,
    selectedDate,
    weekDatesSet,
    timeOfDayFilter,
    ageFilter,
    includeSendAgeExtension,
    audienceFilter,
    categoryFilter,
    wardOrDistrictFilter,
    costFilter,
    accessModeFilter,
    eligibilitySearch,
  ]);

  const filteredUnconfirmedActivities = useMemo(() => {
    return ACTIVITY_RECORDS.filter((act) => {
      if (act.scheduleStatus !== 'unconfirmed_schedule' && act.scheduleStatus !== 'venue_withheld') {
        return false;
      }
      return matchesActivityFilters({
        act,
        ageFilter,
        includeSendAgeExtension,
        audienceFilter,
        categoryFilter,
        wardOrDistrictFilter,
        costFilter,
        accessModeFilter,
        eligibilitySearch,
      });
    });
  }, [
    ageFilter,
    includeSendAgeExtension,
    audienceFilter,
    categoryFilter,
    wardOrDistrictFilter,
    costFilter,
    accessModeFilter,
    eligibilitySearch,
  ]);

  const filteredExpiredOccurrences = useMemo(() => {
    return SESSION_OCCURRENCES.filter((occ) => {
      if (!occ.isExpired) return false;
      const act = ACTIVITY_BY_ID.get(occ.activityId);
      if (!act) return false;
      return matchesActivityFilters({
        act,
        ageFilter,
        includeSendAgeExtension,
        audienceFilter,
        categoryFilter,
        wardOrDistrictFilter,
        costFilter,
        accessModeFilter,
        eligibilitySearch,
      });
    }).sort((a, b) => b.date.localeCompare(a.date) || a.startSec - b.startSec);
  }, [
    ageFilter,
    includeSendAgeExtension,
    audienceFilter,
    categoryFilter,
    wardOrDistrictFilter,
    costFilter,
    accessModeFilter,
    eligibilitySearch,
  ]);

  const selectedDateMatchesForGap = useMemo(
    () =>
      buildRoutableSessionsForDate({
        date: selectedDate,
        ageFilter,
        includeSendAgeExtension,
        audienceFilter,
        categoryFilter,
        wardOrDistrictFilter,
        costFilter,
        accessModeFilter,
        timeOfDayFilter,
        eligibilitySearch,
      }),
    [
      selectedDate,
      ageFilter,
      includeSendAgeExtension,
      audienceFilter,
      categoryFilter,
      wardOrDistrictFilter,
      costFilter,
      accessModeFilter,
      timeOfDayFilter,
      eligibilitySearch,
    ]
  );

  return (
    <div className="space-y-3 text-[11.5px] text-slate-800">
      {/* Header counts: venues, activities, dated sessions reported separately */}
      <div className="rounded-md border border-emerald-200 bg-emerald-50/60 p-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-emerald-950">Verified Public Activity Pack</span>
          <span className="font-mono text-[10px] text-emerald-800">
            Checked {ACTIVITIES_CHECKED_DATE}
          </span>
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded bg-white/90 px-1.5 py-1 ring-1 ring-emerald-200/70">
            <div className="font-mono text-xs font-bold text-slate-900">
              {ACTIVITIES_SUMMARY.distinctVenues}
            </div>
            <div className="text-[9.5px] text-slate-600">Distinct venues</div>
          </div>
          <div className="rounded bg-white/90 px-1.5 py-1 ring-1 ring-emerald-200/70">
            <div className="font-mono text-xs font-bold text-slate-900">
              {ACTIVITIES_SUMMARY.confirmedTimedActivities}
              <span className="text-[9.5px] font-normal text-slate-500">
                +{ACTIVITIES_SUMMARY.unconfirmedOrWithheldActivities}
              </span>
            </div>
            <div className="text-[9.5px] text-slate-600">Timed + unconf.</div>
          </div>
          <div className="rounded bg-white/90 px-1.5 py-1 ring-1 ring-emerald-200/70">
            <div className="font-mono text-xs font-bold text-slate-900">
              {ACTIVITIES_SUMMARY.activeSessionOccurrences}
              <span className="text-[9.5px] font-normal text-slate-500">
                /{ACTIVITIES_SUMMARY.expiredHistoricalOccurrences}
              </span>
            </div>
            <div className="text-[9.5px] text-slate-600">Active / expired</div>
          </div>
        </div>
      </div>

      {/* Collapsible Filters (shared across Weekly sessions and Access Gap Map) */}
      <div className="rounded-md border border-slate-200 bg-slate-50/70">
        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[10.5px] font-bold text-slate-800 cursor-pointer"
        >
          <span>
            {activeTab === 'gap_map' ? 'Gap map filters & travel limit' : 'Session filters & travel limit'}
            <span className="ml-1.5 font-mono text-[10px] font-normal text-slate-500">
              {selectedDate} · {ageFilter !== null ? `Age ${ageFilter}` : 'Any age'} · ≤{maxTravelMin}m
            </span>
          </span>
          <span className="text-[10px] font-medium text-slate-500">
            {filtersOpen ? 'Hide' : 'Show'}
          </span>
        </button>

        {filtersOpen && (
          <div className="space-y-2 border-t border-slate-200 p-2.5">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">
              Actual date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onChangeSelectedDate(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-900"
            />
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">
              Age (blank = any)
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={25}
                placeholder="e.g. 14"
                value={ageFilter ?? ''}
                onChange={(e) => {
                  const v = e.target.value.trim();
                  if (v === '') onChangeAgeFilter(null);
                  else {
                    const n = Math.max(0, Math.min(25, Math.floor(Number(v))));
                    if (Number.isFinite(n)) onChangeAgeFilter(n);
                  }
                }}
                className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-900"
              />
              {ageFilter !== null && (
                <button
                  type="button"
                  onClick={() => onChangeAgeFilter(null)}
                  className="rounded border border-slate-300 bg-white px-1.5 py-1 text-[10px] text-slate-600 hover:bg-slate-100 cursor-pointer"
                  title="Clear age filter"
                >
                  Any
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Quick week strip */}
        <div className="grid grid-cols-7 gap-0.5">
          {WEEK_QUICK_DATES.map((d) => {
            const active = selectedDate === d.date;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => onChangeSelectedDate(d.date)}
                className={`rounded py-1 text-center text-[9.5px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                <div>{d.day}</div>
                <div className="font-mono text-[8.5px] opacity-80">{d.label.split(' ')[0]}</div>
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-1.5 text-[10.5px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={includeSendAgeExtension}
            onChange={(e) => onToggleSendAgeExtension(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 accent-emerald-700"
          />
          <span>Apply published SEND / care-experienced upper age limits (up to 25 where stated)</span>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">Audience</label>
            <select
              value={audienceFilter}
              onChange={(e) =>
                onChangeAudienceFilter(
                  e.target.value as 'youth_and_young_parents' | 'all' | ActivityAudienceType
                )
              }
              className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-slate-900"
            >
              <option value="youth_and_young_parents">Young people &amp; young parents</option>
              <option value="young_people">Young people only</option>
              <option value="young_parents">Young parents &amp; expectant</option>
              <option value="children_families">Children &amp; families</option>
              <option value="babies_under_5">Babies &amp; under-5s</option>
              <option value="all_ages">All ages / community</option>
              <option value="all">All audiences</option>
            </select>
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">
              Activity category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) =>
                onChangeCategoryFilter(e.target.value as ActivityCategory | 'all')
              }
              className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-slate-900"
            >
              <option value="all">All categories</option>
              {ACTIVITY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">
              Ward / district
            </label>
            <select
              value={wardOrDistrictFilter}
              onChange={(e) => onChangeWardOrDistrictFilter(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-slate-900"
            >
              <option value="all">All Oldham wards</option>
              <optgroup label="Districts">
                {districts.map((d) => (
                  <option key={d} value={`district:${d}`}>
                    {d}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Wards">
                {wards.map((w) => (
                  <option key={w} value={`ward:${w}`}>
                    {w}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">
              Time of day
            </label>
            <select
              value={timeOfDayFilter}
              onChange={(e) => onChangeTimeOfDayFilter(e.target.value as TimeOfDayFilter)}
              className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-slate-900"
            >
              <option value="all">Any time</option>
              <option value="morning">Morning (&lt; 12:00)</option>
              <option value="afternoon">Afternoon (12:00–17:00)</option>
              <option value="evening">Evening (17:00+)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">Cost</label>
            <select
              value={costFilter}
              onChange={(e) => onChangeCostFilter(e.target.value as CostFilter)}
              className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-slate-900"
            >
              <option value="all">Free &amp; charged</option>
              <option value="free">Free sessions only</option>
              <option value="charged">Charged / membership</option>
            </select>
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">
              Access arrangement
            </label>
            <select
              value={accessModeFilter}
              onChange={(e) =>
                onChangeAccessModeFilter(e.target.value as ActivityAccessMode | 'all')
              }
              className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-slate-900"
            >
              <option value="all">All access modes</option>
              {(Object.keys(ACCESS_MODE_LABELS) as ActivityAccessMode[]).map((m) => (
                <option key={m} value={m}>
                  {ACCESS_MODE_LABELS[m]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-0.5 block text-[10px] font-semibold text-slate-600">
            Search activity, venue or published eligibility
          </label>
          <input
            type="text"
            value={eligibilitySearch}
            onChange={(e) => onChangeEligibilitySearch(e.target.value)}
            placeholder="e.g. SEND, LGBT+, Mahdlo, Fitton Hill, autism..."
            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-900"
          />
        </div>

        {/* Travel-time limit + Map overlay opacity */}
        <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-2">
          <div>
            <label className="mb-1 block text-[10px] font-semibold text-slate-600">
              Max travel time (each way)
            </label>
            <div className="grid grid-cols-4 gap-1">
              {TRAVEL_LIMIT_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeMaxTravelMin(m)}
                  className={`rounded py-1 font-mono text-[10px] font-semibold cursor-pointer ${
                    maxTravelMin === m
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 flex items-center justify-between text-[10px] font-semibold text-slate-600">
              <span>Overlay opacity</span>
              <span className="font-mono">{Math.round(overlayOpacity * 100)}%</span>
            </label>
            <input
              type="range"
              min={15}
              max={75}
              step={5}
              value={Math.round(overlayOpacity * 100)}
              onChange={(e) => onChangeOverlayOpacity(Number(e.target.value) / 100)}
              className="w-full accent-emerald-700"
            />
          </div>
        </div>
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: WEEKLY VIEW & INDIVIDUAL SESSION ROUND-TRIP ACCESS            */}
      {/* ==================================================================== */}
      {activeTab === 'weekly' && (
        <div className="space-y-2.5">
          {/* Active Selected Session Round-Trip Banner */}
          {selectedSessionOccurrenceId && (
            <div className="space-y-2 rounded-md border border-emerald-300 bg-emerald-50/70 p-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                    Session Round-Trip Transport Access
                  </div>
                  <div className="text-[12px] font-bold text-slate-900">
                    {sessionAccess?.session.activityName ?? 'Calculating…'}
                  </div>
                  {sessionAccess && (
                    <div className="text-[10.5px] text-slate-700">
                      {sessionAccess.session.venueName} · {sessionAccess.weekdayName}{' '}
                      {sessionAccess.date} · {formatClockHHMM(sessionAccess.session.startSec)}–
                      {formatClockHHMM(sessionAccess.session.endSec)} (≤ {maxTravelMin} min each way)
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClearSelectedSession}
                  className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
              </div>

              {sessionAccessLoading && (
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-900">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  Calculating arrive-before-start &amp; return-after-finish across Oldham…
                </div>
              )}

              {sessionAccessError && (
                <div className="rounded border border-red-200 bg-red-50 p-2 text-[11px] text-red-800">
                  {sessionAccessError}
                </div>
              )}

              {sessionAccess && !sessionAccessLoading && (
                <>
                  {sessionAccess.dataStatus === 'not_calculated' ? (
                    <div className="rounded border border-amber-300 bg-amber-50 p-2 text-[11px] text-amber-950">
                      <div className="font-bold">Not calculated</div>
                      <p className="mt-0.5">{sessionAccess.notCalculatedReason}</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                        <div className="rounded bg-white p-1.5 ring-1 ring-emerald-200">
                          <span className="inline-block h-2 w-2 rounded-xs bg-emerald-600 mr-1" />
                          <strong>Both directions:</strong>{' '}
                          <span className="font-mono">
                            {Math.round(
                              (sessionAccess.summary.bothDirectionsCells /
                                Math.max(1, sessionAccess.summary.totalCells)) *
                                100
                            )}
                            %
                          </span>{' '}
                          ({sessionAccess.summary.bothDirectionsCells})
                        </div>
                        <div className="rounded bg-white p-1.5 ring-1 ring-amber-200">
                          <span className="inline-block h-2 w-2 rounded-xs bg-amber-500 mr-1" />
                          <strong>Outward only (no return):</strong>{' '}
                          <span className="font-mono">
                            {Math.round(
                              (sessionAccess.summary.outwardOnlyCells /
                                Math.max(1, sessionAccess.summary.totalCells)) *
                                100
                            )}
                            %
                          </span>{' '}
                          ({sessionAccess.summary.outwardOnlyCells})
                        </div>
                        <div className="rounded bg-white p-1.5 ring-1 ring-sky-200">
                          <span className="inline-block h-2 w-2 rounded-xs bg-sky-600 mr-1" />
                          <strong>Return only:</strong> {sessionAccess.summary.returnOnlyCells}
                        </div>
                        <div className="rounded bg-white p-1.5 ring-1 ring-slate-200">
                          <span className="inline-block h-2 w-2 rounded-xs bg-slate-500 mr-1" />
                          <strong>Outside {maxTravelMin}m:</strong>{' '}
                          {sessionAccess.summary.unreachableCells}
                        </div>
                      </div>
                      <p className="text-[10px] leading-snug text-slate-600">
                        <strong>Timetable-based estimates:</strong> Click any grid cell on the map
                        to inspect separate outward (arrive before start) and return (depart after
                        finish) journeys.
                      </p>
                    </>
                  )}
                </>
              )}
            </div>
          )}

          {/* Clicked-Cell Outward & Return Journey Breakdown */}
          {(selectedCellBreakdown || cellBreakdownLoading) && (
            <div className="space-y-2 rounded-md border border-slate-300 bg-white p-2.5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-slate-900">
                  {cellBreakdownLoading
                    ? 'Calculating outward & return legs…'
                    : `Origin: ${selectedCellBreakdown?.cell.wardName} (${selectedCellBreakdown?.cell.district})`}
                </div>
                <button
                  type="button"
                  onClick={onClearCellBreakdown}
                  className="text-[10px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
              {selectedCellBreakdown && !cellBreakdownLoading && (
                <div className="space-y-2">
                  <div className="text-[10.5px] text-slate-700">
                    <strong>{selectedCellBreakdown.session.activityName}</strong> ·{' '}
                    {selectedCellBreakdown.session.venueName} (
                    {formatClockHHMM(selectedCellBreakdown.session.startSec)}–
                    {formatClockHHMM(selectedCellBreakdown.session.endSec)})
                  </div>
                  <DirectionJourneyCard
                    title="Outward journey (arrive before start)"
                    subtitle={`Target arrival ≤ ${formatClockHHMM(selectedCellBreakdown.session.startSec)}`}
                    journey={selectedCellBreakdown.outward}
                  />
                  <DirectionJourneyCard
                    title="Return journey (depart after finish)"
                    subtitle={`Departing ≥ ${formatClockHHMM(selectedCellBreakdown.session.endSec)}`}
                    journey={selectedCellBreakdown.returnJourney}
                  />
                  <p className="text-[9.5px] text-slate-500">
                    {selectedCellBreakdown.estimateDisclaimer}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Day vs Full Week Toggle */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-900">
              Confirmed timed sessions ({filteredActiveOccurrences.length})
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setWeeklyScope('day')}
                className={`rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                  weeklyScope === 'day'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Selected day
              </button>
              <button
                type="button"
                onClick={() => setWeeklyScope('week')}
                className={`rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                  weeklyScope === 'week'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Full week (30 Nov–6 Dec)
              </button>
            </div>
          </div>

          {/* Active Sessions List */}
          {filteredActiveOccurrences.length === 0 ? (
            <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-3 text-center text-[11px] text-slate-600">
              No verified timed sessions match the current filters on{' '}
              {weeklyScope === 'day' ? selectedDate : 'this week'}.
              <div className="mt-1 text-[10px] text-slate-500">
                Missing listings do not mean no local provision exists. Check unconfirmed schedules
                below or broaden filters.
              </div>
            </div>
          ) : (
            <div className="max-h-[380px] space-y-2 overflow-y-auto pr-0.5">
              {filteredActiveOccurrences.map((occ) => {
                const act = ACTIVITY_BY_ID.get(occ.activityId);
                const venue = ACTIVITY_VENUE_BY_ID.get(occ.venueId);
                if (!act || !venue) return null;
                const isSelected = selectedSessionOccurrenceId === occ.occurrenceId;

                return (
                  <div
                    key={occ.occurrenceId}
                    className={`rounded-md border p-2.5 transition-colors ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-500/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11.5px] font-bold text-slate-900">
                          {act.activityName}
                        </div>
                        <div className="text-[10.5px] text-slate-600">{act.provider}</div>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                          act.audienceType === 'young_people'
                            ? 'bg-teal-100 text-teal-900'
                            : act.audienceType === 'young_parents'
                            ? 'bg-violet-100 text-violet-900'
                            : act.audienceType === 'babies_under_5'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {AUDIENCE_LABELS[act.audienceType]}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-700">
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-900">
                        <Calendar className="h-3 w-3 text-slate-500" />
                        {occ.dayOfWeek.slice(0, 3)} {occ.date}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-900">
                        <Clock className="h-3 w-3 text-emerald-700" />
                        {occ.startTime}–{occ.endTime}
                      </span>
                      <span className="text-[9.5px] text-slate-500">
                        {occ.dateType === 'dated_published' ? 'Dated event' : 'Recurring weekly'}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] text-slate-700">
                      <button
                        type="button"
                        onClick={() => onFocusVenueLocation(venue.lat, venue.lng)}
                        className="inline-flex items-center gap-1 text-left font-medium text-slate-800 hover:text-emerald-800 hover:underline cursor-pointer"
                      >
                        <MapPin className="h-3 w-3 shrink-0 text-slate-500" />
                        <span>
                          {venue.name} ({venue.postcode}) · {venue.wardName}
                        </span>
                      </button>
                    </div>

                    <div className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-1 border-t border-slate-100 pt-1.5 text-[10px] text-slate-600">
                      <div>
                        <span className="font-semibold text-slate-700">Age:</span>{' '}
                        {formatAgeRange(act)}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Access:</span>{' '}
                        {ACCESS_MODE_LABELS[act.accessMode]}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Session charge:</span>{' '}
                        {act.sessionCharge}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Membership fee:</span>{' '}
                        {act.compulsoryMembershipFee}
                      </div>
                      {act.concessions && act.concessions !== 'Not published' && (
                        <div className="col-span-2">
                          <span className="font-semibold text-slate-700">Concessions:</span>{' '}
                          {act.concessions}
                        </div>
                      )}
                      {act.additionalEligibility && (
                        <div className="col-span-2">
                          <span className="font-semibold text-slate-700">Eligibility:</span>{' '}
                          {act.additionalEligibility}
                        </div>
                      )}
                      <div className="col-span-2">
                        <span className="font-semibold text-slate-700">Physical access:</span>{' '}
                        {act.physicalAccessibility}
                      </div>
                      {act.termTimeOnly !== 'unknown' && (
                        <div className="col-span-2">
                          <span className="font-semibold text-slate-700">Term-time only:</span>{' '}
                          {act.termTimeOnly === 'yes' ? 'Yes' : 'No (runs year-round / holiday)'} ·{' '}
                          {act.holidaysAndExceptions}
                        </div>
                      )}
                      {act.sourceDiscrepancyNote && (
                        <div className="col-span-2 rounded bg-amber-50 px-1.5 py-1 text-[9.5px] text-amber-900">
                          <strong>Source note:</strong> {act.sourceDiscrepancyNote}
                        </div>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5">
                      {isSafeHttpUrl(act.sourceUrl) ? (
                        <a
                          href={act.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-medium text-teal-800 hover:underline"
                        >
                          <span>
                            {act.sourceName} ({act.dateChecked})
                          </span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      ) : (
                        <span className="text-[10px] text-slate-500">
                          {act.sourceName} ({act.dateChecked})
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectSessionForTransport(occ, act)}
                        className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-800 text-white'
                            : 'bg-emerald-700 text-white hover:bg-emerald-800'
                        }`}
                      >
                        <Navigation className="h-3 w-3" />
                        {isSelected ? 'Mapped' : 'Check return travel'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Unconfirmed Schedules & Withheld Venues (Listed Separately) */}
          <div className="rounded-md border border-slate-200 bg-slate-50/70">
            <button
              type="button"
              onClick={() => setShowUnconfirmed((v) => !v)}
              className="flex w-full items-center justify-between px-2.5 py-2 text-left text-[11px] font-semibold text-slate-800 cursor-pointer"
            >
              <span>
                Unconfirmed schedules &amp; contact-first groups ({filteredUnconfirmedActivities.length})
              </span>
              <span className="text-[10px] text-slate-500">{showUnconfirmed ? 'Hide' : 'Show'}</span>
            </button>
            {showUnconfirmed && (
              <div className="space-y-1.5 border-t border-slate-200 p-2">
                <p className="text-[10px] text-slate-600">
                  Listed separately — building opening hours are never treated as session times, and
                  safeguarding-withheld venues are not plotted as map pins.
                </p>
                {filteredUnconfirmedActivities.map((act) => {
                  const venue = act.venueId ? ACTIVITY_VENUE_BY_ID.get(act.venueId) : null;
                  return (
                    <div
                      key={act.activityId}
                      className="rounded border border-slate-200 bg-white p-2 text-[10.5px]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-slate-900">{act.activityName}</span>
                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-700">
                          {act.scheduleStatus === 'venue_withheld'
                            ? 'Venue withheld'
                            : 'Schedule unconfirmed'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-600">
                        {act.provider}
                        {venue ? ` · ${venue.name} (${venue.wardName})` : ' · Contact provider for location'}
                        {act.dayOfWeek && act.startTime
                          ? ` · ${act.dayOfWeek} ${act.startTime}–${act.endTime}`
                          : ''}
                      </div>
                      <div className="mt-1 text-[10px] text-slate-700">
                        {formatAgeRange(act)} · {act.bookingOrReferralNotes}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Expired Historical Events (Outside Current Results) */}
          <div className="rounded-md border border-slate-200 bg-slate-50/70">
            <button
              type="button"
              onClick={() => setShowExpiredHistory((v) => !v)}
              className="flex w-full items-center justify-between px-2.5 py-2 text-left text-[11px] font-semibold text-slate-700 cursor-pointer"
            >
              <span>
                Historical / expired events (before 27 Nov 2026) ({filteredExpiredOccurrences.length})
              </span>
              <span className="text-[10px] text-slate-500">
                {showExpiredHistory ? 'Hide' : 'Show'}
              </span>
            </button>
            {showExpiredHistory && (
              <div className="max-h-52 space-y-1.5 overflow-y-auto border-t border-slate-200 p-2">
                <p className="text-[10px] text-slate-600">
                  Retained as historical records only; excluded from active weekly results and
                  current Access Gap Map calculations.
                </p>
                {filteredExpiredOccurrences.map((occ) => {
                  const act = ACTIVITY_BY_ID.get(occ.activityId);
                  const venue = ACTIVITY_VENUE_BY_ID.get(occ.venueId);
                  if (!act) return null;
                  return (
                    <div
                      key={occ.occurrenceId}
                      className="rounded border border-slate-200 bg-white/80 px-2 py-1.5 text-[10px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">{act.activityName}</span>
                        <span className="rounded bg-slate-200 px-1 py-0.2 font-mono text-[9px] text-slate-700">
                          Expired {occ.date}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        {occ.dayOfWeek} {occ.startTime}–{occ.endTime} · {venue?.name ?? 'Venue TBC'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: ACCESS GAP MAP                                                */}
      {/* ==================================================================== */}
      {activeTab === 'gap_map' && (
        <div className="space-y-2.5">
          <div className="rounded-md border border-emerald-200 bg-emerald-50/70 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-emerald-950">
                  Matching timed sessions on {selectedDate}:{' '}
                  <span className="font-mono">{selectedDateMatchesForGap.routableSessions.length}</span>
                </div>
                <div className="text-[10px] text-emerald-900">
                  + {selectedDateMatchesForGap.unconfirmedMatchingCount} matching unconfirmed/withheld
                  records (excluded from routing)
                </div>
              </div>
              <button
                type="button"
                onClick={onRunGapMap}
                disabled={gapMapLoading}
                className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1.5 text-[10.5px] font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3 w-3 ${gapMapLoading ? 'animate-spin' : ''}`} />
                {gapMapLoading ? 'Calculating…' : 'Update map'}
              </button>
            </div>
          </div>

          {gapMapError && (
            <div className="rounded border border-red-200 bg-red-50 p-2 text-[11px] text-red-800">
              {gapMapError}
            </div>
          )}

          {gapMap && (
            <div className="space-y-2.5">
              {gapMap.dataStatus === 'not_calculated' && gapMap.notCalculatedReason && (
                <div className="rounded-md border border-amber-300 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                    Not calculated — insufficient timetable or schedule data
                  </div>
                  <p className="mt-1">{gapMap.notCalculatedReason}</p>
                </div>
              )}

              {/* 4-State Legend + Borough Counts */}
              <div className="space-y-1.5 rounded-md border border-slate-200 bg-white p-2.5">
                <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-900">
                  <span>
                    Access Gap Map ({gapMap.weekdayName} {gapMap.date}, ≤ {gapMap.maxTravelMin} min)
                  </span>
                  <span className="font-mono text-[9.5px] font-normal text-slate-500">
                    {gapMap.computeMs} ms
                  </span>
                </div>
                <div className="space-y-1">
                  {ACTIVITY_GAP_STATUSES.map((st) => {
                    const count =
                      st.id === 'both_directions'
                        ? gapMap.summary.bothDirectionsCells
                        : st.id === 'outward_only'
                        ? gapMap.summary.outwardOnlyCells
                        : st.id === 'no_matching_session'
                        ? gapMap.summary.noMatchingCells
                        : gapMap.summary.insufficientDataCells;
                    const pct = Math.round(
                      (count / Math.max(1, gapMap.summary.totalCells)) * 100
                    );
                    return (
                      <div
                        key={st.id}
                        className="flex items-center justify-between gap-2 text-[10.5px]"
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-xs border"
                            style={{
                              backgroundColor: st.fillHex,
                              borderColor: st.strokeHex,
                            }}
                          />
                          <span className="text-slate-800">{st.label}</span>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-700">
                          {pct}% ({count})
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Explicit missing-provision caveat + timetable estimate disclaimer */}
                <div className="mt-2 space-y-1 border-t border-slate-100 pt-1.5 text-[10px] leading-snug text-slate-600">
                  <div className="flex items-start gap-1.5">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-700" />
                    <span>{gapMap.missingProvisionCaveat}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span>
                      {gapMap.estimateDisclaimer} Overlay works alongside Population, NEET and
                      Deprivation layers — adjust opacity above.
                    </span>
                  </div>
                </div>
              </div>

              {/* Clicked Cell Breakdown inside Gap Map */}
              {(selectedCellBreakdown || cellBreakdownLoading) && (
                <div className="space-y-2 rounded-md border border-slate-300 bg-white p-2.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-slate-900">
                      {cellBreakdownLoading
                        ? 'Calculating outward & return journeys…'
                        : `Selected cell: ${selectedCellBreakdown?.cell.wardName}`}
                    </div>
                    <button
                      type="button"
                      onClick={onClearCellBreakdown}
                      className="text-[10px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                  {selectedCellBreakdown && !cellBreakdownLoading && (
                    <div className="space-y-2">
                      <div className="text-[10.5px] text-slate-700">
                        Best reachable session: <strong>{selectedCellBreakdown.session.activityName}</strong>{' '}
                        @ {selectedCellBreakdown.session.venueName} (
                        {formatClockHHMM(selectedCellBreakdown.session.startSec)}–
                        {formatClockHHMM(selectedCellBreakdown.session.endSec)})
                      </div>
                      <DirectionJourneyCard
                        title="Outward journey (arrive before start)"
                        subtitle={`Target arrival ≤ ${formatClockHHMM(selectedCellBreakdown.session.startSec)}`}
                        journey={selectedCellBreakdown.outward}
                      />
                      <DirectionJourneyCard
                        title="Return journey (depart after finish)"
                        subtitle={`Departing ≥ ${formatClockHHMM(selectedCellBreakdown.session.endSec)}`}
                        journey={selectedCellBreakdown.returnJourney}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Ward-level Access Gap Table (for comparing alongside Population, NEET & Deprivation) */}
              <div className="rounded-md border border-slate-200 bg-white p-2">
                <div className="mb-1.5 text-[10.5px] font-bold text-slate-900">
                  Ward summary (lowest two-way access first — click ward to highlight)
                </div>
                <div className="max-h-52 overflow-y-auto">
                  <table className="w-full text-left text-[10px]">
                    <thead className="sticky top-0 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="py-1 pr-1 font-semibold">Ward</th>
                        <th className="py-1 px-1 text-right font-semibold text-emerald-800">Both</th>
                        <th className="py-1 px-1 text-right font-semibold text-amber-800">Out only</th>
                        <th className="py-1 pl-1 text-right font-semibold text-rose-800">Gap</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {gapMap.wardSummary.map((row) => {
                        const gapPct = Math.max(0, 100 - row.pctBothDirections - row.pctOutwardOnly);
                        return (
                          <tr
                            key={row.wardCode}
                            onClick={() => onSelectWardCode(row.wardCode)}
                            className="hover:bg-slate-50 cursor-pointer"
                          >
                            <td className="py-1 pr-1 font-medium text-slate-800">{row.wardName}</td>
                            <td className="py-1 px-1 text-right font-mono font-semibold text-emerald-700">
                              {row.pctBothDirections}%
                            </td>
                            <td className="py-1 px-1 text-right font-mono text-amber-700">
                              {row.pctOutwardOnly}%
                            </td>
                            <td className="py-1 pl-1 text-right font-mono text-rose-700">
                              {gapPct}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Discrepancy Reconciliation Log + Reusable CSV/JSON Exports */}
      <div className="space-y-1.5 rounded-md border border-slate-200 bg-slate-50/80 p-2.5">
        <button
          type="button"
          onClick={() => setShowDiscrepancies((v) => !v)}
          className="flex w-full items-center justify-between text-left text-[10.5px] font-bold text-slate-800 cursor-pointer"
        >
          <span>
            Source reconciliation &amp; BI gaps ({ACTIVITY_DISCREPANCIES.length} audit notes)
          </span>
          <span className="text-[10px] font-normal text-slate-500">
            {showDiscrepancies ? 'Hide' : 'Show'}
          </span>
        </button>

        {showDiscrepancies && (
          <div className="space-y-1.5 border-t border-slate-200 pt-1.5 text-[10px]">
            {ACTIVITY_DISCREPANCIES.map((d) => (
              <div key={d.discrepancyId} className="rounded border border-slate-200 bg-white p-1.5">
                <div className="font-semibold text-slate-900">{d.topic}</div>
                <div className="text-slate-600">{d.resolution}</div>
              </div>
            ))}
            <div className="rounded border border-amber-200 bg-amber-50/70 p-2">
              <div className="font-bold text-amber-950">Gaps requiring provider / BI input</div>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-amber-900">
                {ACTIVITIES_PROVIDER_BI_GAPS.map((gap, i) => (
                  <li key={i}>{gap}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-2">
          {[
            { label: 'Venues CSV', href: '/data/activities-access/oldham-activity-venues.csv' },
            { label: 'Activities CSV', href: '/data/activities-access/oldham-activities.csv' },
            { label: 'Sessions CSV', href: '/data/activities-access/oldham-session-occurrences.csv' },
            { label: 'Audit CSV', href: '/data/activities-access/oldham-activity-discrepancies-audit.csv' },
            { label: 'Manifest JSON', href: '/data/activities-access/source-manifest.json' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              download
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Download className="h-2.5 w-2.5" />
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

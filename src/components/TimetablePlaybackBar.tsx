import React from 'react';
import {
  AlertTriangle,
  Crosshair,
  Filter,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Route,
  X,
} from 'lucide-react';
import {
  formatSimTime,
  formatUkDateShort,
  getUkTimezoneAbbr,
  isoFromYyyymmdd,
} from '../lib/timetableSimulation';
import type {
  DailySimulationScheduleResponse,
  SimulationShortcutId,
  SimulationSpeed,
  SimulatedVehicleState,
  TransitServiceRecord,
} from '../lib/transitTypes';
import { BusPinIcon, TramPinIcon } from './PublicTransportSection';

export interface TimetablePlaybackBarProps {
  visible: boolean;
  onClose: () => void;
  panelOpen: boolean;
  mobileSheetOpen?: boolean;
  simDate: string; // YYYY-MM-DD (UK)
  onChangeSimDate: (nextDate: string) => void;
  simTimeSec: number; // 0..86399
  onChangeSimTimeSec: (nextSec: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  speed: SimulationSpeed;
  onChangeSpeed: (next: SimulationSpeed) => void;
  activeShortcut: SimulationShortcutId | null;
  onSelectShortcut: (shortcut: SimulationShortcutId) => void;
  filterServiceId: string; // '' = all
  onChangeFilterServiceId: (serviceId: string) => void;
  availableServices: readonly TransitServiceRecord[];
  schedule: DailySimulationScheduleResponse | null;
  scheduleLoading: boolean;
  scheduleError: string | null;
  onRetrySchedule: () => void;
  busRoutesVisible: boolean;
  onToggleBusRoutesVisible: (next: boolean) => void;
  tramRoutesVisible: boolean;
  onToggleTramRoutesVisible: (next: boolean) => void;
  activeBusCount: number;
  activeTramCount: number;
  selectedVehicle: SimulatedVehicleState | null;
  onClearSelectedVehicle: () => void;
  followSelectedVehicle: boolean;
  onToggleFollowSelectedVehicle: () => void;
  onShowSelectedVehicleRoute: (vehicle: SimulatedVehicleState) => void;
}

const SPEED_OPTIONS: readonly SimulationSpeed[] = [1, 10, 60, 120, 360];

const SHORTCUTS: ReadonlyArray<{
  id: SimulationShortcutId;
  label: string;
  title: string;
}> = [
  {
    id: 'after_school',
    label: 'After school',
    title: 'Jump to weekday 15:20 UK time (school dispersal & peak services)',
  },
  {
    id: 'friday_evening',
    label: 'Friday evening',
    title: 'Jump to Friday 21:00 (9 pm) UK time',
  },
  {
    id: 'sunday_afternoon',
    label: 'Sunday afternoon',
    title: 'Jump to Sunday 14:00 (2 pm) UK time',
  },
];

export const TimetablePlaybackBar: React.FC<TimetablePlaybackBarProps> = ({
  visible,
  onClose,
  panelOpen,
  mobileSheetOpen = false,
  simDate,
  onChangeSimDate,
  simTimeSec,
  onChangeSimTimeSec,
  isPlaying,
  onTogglePlay,
  speed,
  onChangeSpeed,
  activeShortcut,
  onSelectShortcut,
  filterServiceId,
  onChangeFilterServiceId,
  availableServices,
  schedule,
  scheduleLoading,
  scheduleError,
  onRetrySchedule,
  busRoutesVisible,
  onToggleBusRoutesVisible,
  tramRoutesVisible,
  onToggleTramRoutesVisible,
  activeBusCount,
  activeTramCount,
  selectedVehicle,
  onClearSelectedVehicle,
  followSelectedVehicle,
  onToggleFollowSelectedVehicle,
  onShowSelectedVehicleRoute,
}) => {
  if (!visible) return null;

  const tzAbbr = getUkTimezoneAbbr(simDate);
  const minIso = isoFromYyyymmdd(schedule?.timetableStartDate) ?? undefined;
  const maxIso = isoFromYyyymmdd(schedule?.timetableEndDate) ?? undefined;

  const totalDayTrips = schedule?.summary.totalTrips ?? 0;
  const skippedCount = schedule?.summary.skippedAnimationTrips ?? 0;

  return (
    <div
      className={`pointer-events-none fixed bottom-[76px] right-2.5 left-2.5 z-20 flex-col items-center gap-2 transition-all duration-150 md:bottom-3 md:flex ${
        mobileSheetOpen ? 'hidden' : 'flex'
      } ${panelOpen ? 'md:left-[376px] md:right-14' : 'md:left-4 md:right-14'}`}
    >
      {/* Selected Moving Vehicle Inspector Card */}
      {selectedVehicle && (
        <section
          aria-label="Selected scheduled vehicle details"
          className="pointer-events-auto w-full max-w-[740px] rounded-xl border border-slate-200/95 bg-white/98 px-3.5 py-2.5 text-slate-900 shadow-lg backdrop-blur-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              {selectedVehicle.mode === 'tram' ? (
                <TramPinIcon size="md" selected className="shrink-0 mt-0.5" />
              ) : (
                <BusPinIcon size="md" selected className="shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="font-mono text-xs font-bold text-slate-950">
                    {selectedVehicle.mode === 'tram'
                      ? `Metrolink ${selectedVehicle.serviceCode}`
                      : `Bus ${selectedVehicle.serviceCode}`}
                  </span>
                  <span className="text-[11px] text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    To {selectedVehicle.destination}
                  </span>
                  <span className="text-[11px] text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[11px] text-slate-600">
                    {selectedVehicle.directionLabel}
                  </span>
                  {selectedVehicle.dayOffset === -1 && (
                    <>
                      <span className="text-[11px] text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[10.5px] font-medium text-indigo-700">
                        After-midnight continuation
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-700">
                  <div>
                    <span className="text-slate-500">Status: </span>
                    {selectedVehicle.isDwelling ? (
                      <span className="font-semibold text-amber-800 tabular-nums">
                        At {selectedVehicle.currentStopName}
                        {selectedVehicle.currentStopIndicator
                          ? ` (${selectedVehicle.currentStopIndicator})`
                          : ''}
                        {selectedVehicle.dwellUntilSec !== null
                          ? ` · departs ${formatSimTime(selectedVehicle.dwellUntilSec)}`
                          : ''}
                      </span>
                    ) : (
                      <span className="font-semibold text-teal-800">
                        Moving along published route
                      </span>
                    )}
                  </div>

                  <span className="text-slate-300" aria-hidden="true">
                    |
                  </span>

                  <div className="tabular-nums">
                    <span className="text-slate-500">Next stop: </span>
                    <span className="font-semibold text-slate-900">
                      {selectedVehicle.nextStopName}
                      {selectedVehicle.nextStopIndicator
                        ? ` (${selectedVehicle.nextStopIndicator})`
                        : ''}
                    </span>{' '}
                    <span className="font-mono font-semibold text-slate-800">
                      {formatSimTime(selectedVehicle.nextStopArrivalSec)}
                    </span>{' '}
                    <span className="text-slate-500">
                      (
                      {Math.max(
                        0,
                        Math.round((selectedVehicle.nextStopArrivalSec - simTimeSec) / 60)
                      ) === 0
                        ? 'due'
                        : `in ${Math.max(
                            1,
                            Math.round((selectedVehicle.nextStopArrivalSec - simTimeSec) / 60)
                          )} min`}
                      )
                    </span>
                  </div>

                  <span className="text-slate-300" aria-hidden="true">
                    |
                  </span>

                  <div className="text-[10.5px] text-slate-500 tabular-nums">
                    Stop {selectedVehicle.nextStopIdx + 1} of {selectedVehicle.totalStops}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleFollowSelectedVehicle}
                aria-pressed={followSelectedVehicle}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-700 ${
                  followSelectedVehicle
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Crosshair className="h-3 w-3" aria-hidden="true" />
                {followSelectedVehicle ? 'Following' : 'Follow'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeFilterServiceId(
                    filterServiceId === selectedVehicle.serviceId ? '' : selectedVehicle.serviceId
                  )
                }
                aria-pressed={filterServiceId === selectedVehicle.serviceId}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-700 ${
                  filterServiceId === selectedVehicle.serviceId
                    ? 'border-sky-700 bg-sky-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Filter className="h-3 w-3" aria-hidden="true" />
                {filterServiceId === selectedVehicle.serviceId
                  ? `Showing ${selectedVehicle.serviceCode}`
                  : `Only ${selectedVehicle.serviceCode}`}
              </button>

              <button
                type="button"
                onClick={() => onShowSelectedVehicleRoute(selectedVehicle)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-700"
              >
                <Route className="h-3 w-3" aria-hidden="true" />
                Route
              </button>

              <button
                type="button"
                onClick={onClearSelectedVehicle}
                aria-label="Close vehicle details"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Compact Floating Playback Bar */}
      <section
        aria-label="Timetable simulation playback controls"
        className="pointer-events-auto w-full max-w-[740px] max-h-[42dvh] overflow-y-auto rounded-xl border border-slate-200/95 bg-white/98 px-2.5 py-2 text-slate-900 shadow-lg backdrop-blur-sm space-y-2 md:max-h-none md:overflow-visible md:px-3.5 md:py-2.5"
      >
        {/* Row 1: Title label + Active vehicle counts + Service filter + Close */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-slate-100 pb-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
            <h2 className="text-xs font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Timetable simulation · estimated positions
            </h2>
            <span className="text-[11px] text-slate-300" aria-hidden="true">
              |
            </span>
            {scheduleLoading ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Loading schedule…
              </span>
            ) : scheduleError ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-red-700">
                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{scheduleError}</span>
                <button
                  type="button"
                  onClick={onRetrySchedule}
                  className="inline-flex items-center gap-0.5 rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
                >
                  <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                  Retry
                </button>
              </span>
            ) : (
              <span className="text-[11px] text-slate-600 tabular-nums">
                <strong className="font-mono font-semibold text-sky-800">{activeBusCount}</strong>{' '}
                {activeBusCount === 1 ? 'bus' : 'buses'} ·{' '}
                <strong className="font-mono font-semibold text-pink-800">{activeTramCount}</strong>{' '}
                {activeTramCount === 1 ? 'tram' : 'trams'} active
                <span className="hidden md:inline text-slate-400">
                  {' '}
                  · {totalDayTrips.toLocaleString('en-GB')} trips on{' '}
                  {schedule?.weekdayName ?? formatUkDateShort(simDate)}
                  {schedule?.summary.archiveTotalTrips
                    ? ` (${schedule.summary.archiveTotalTrips.toLocaleString('en-GB')} in feed)`
                    : ''}
                </span>
                {skippedCount > 0 && (
                  <span className="text-amber-700"> · {skippedCount} un-animated</span>
                )}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <label htmlFor="sim-service-filter" className="sr-only">
              Filter simulation to one service
            </label>
            <select
              id="sim-service-filter"
              value={filterServiceId}
              onChange={(e) => onChangeFilterServiceId(e.target.value)}
              className="max-w-[175px] rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 cursor-pointer"
            >
              <option value="">All services</option>
              {availableServices.map((svc) => (
                <option key={svc.serviceId} value={svc.serviceId}>
                  {svc.mode === 'tram'
                    ? `Tram · ${svc.serviceCode}`
                    : `Bus ${svc.serviceCode} · ${svc.routeLongName}`}
                </option>
              ))}
            </select>

            {filterServiceId && (
              <button
                type="button"
                onClick={() => onChangeFilterServiceId('')}
                title="Show all services"
                className="rounded-md border border-slate-200 px-1.5 py-1 text-[10.5px] font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                All
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              title="Close timetable simulation"
              aria-label="Close timetable simulation"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Row 2: Play/Pause + Speed + UK Clock + Date Picker + Time Slider */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Play / Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause timetable simulation' : 'Play timetable simulation'}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              isPlaying
                ? 'bg-teal-700 text-white hover:bg-teal-800'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </button>

          {/* Speed selector: 1x | 10x | 60x | 120x | 360x */}
          <div
            role="group"
            aria-label="Playback speed"
            className="inline-flex shrink-0 rounded-lg bg-slate-100 p-0.5"
          >
            {SPEED_OPTIONS.map((opt) => {
              const active = speed === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeSpeed(opt)}
                  className={`rounded-md px-1.5 sm:px-2 py-1 font-mono text-[11px] font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt}×
                </button>
              );
            })}
          </div>

          {/* UK Date Picker */}
          <div className="flex items-center gap-1.5 shrink-0">
            <label htmlFor="sim-date-input" className="sr-only">
              Simulation date (UK)
            </label>
            <input
              id="sim-date-input"
              type="date"
              value={simDate}
              min={minIso}
              max={maxIso}
              onChange={(e) => {
                if (e.target.value) onChangeSimDate(e.target.value);
              }}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-[11px] font-medium text-slate-800 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
            />
          </div>

          {/* Live UK Time Readout */}
          <div
            aria-live="off"
            className="shrink-0 font-mono text-xs font-bold text-slate-900 tabular-nums whitespace-nowrap"
          >
            {formatSimTime(simTimeSec, speed === 1)}
            <span className="ml-1 text-[10px] font-semibold text-slate-500">{tzAbbr}</span>
          </div>

          {/* Time Slider (00:00 – 23:59) */}
          <div className="flex min-w-[120px] flex-1 items-center gap-2">
            <label htmlFor="sim-time-slider" className="sr-only">
              Time of day slider (UK local time)
            </label>
            <input
              id="sim-time-slider"
              type="range"
              min={0}
              max={86340}
              step={60}
              value={Math.min(86340, Math.floor(simTimeSec / 60) * 60)}
              onChange={(e) => onChangeSimTimeSec(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-teal-700"
            />
          </div>
        </div>

        {/* Row 3: Quick Time Shortcuts (After school · Friday evening · Sunday afternoon) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] font-medium text-slate-500">Shortcuts:</span>
            {SHORTCUTS.map((sc) => {
              const active = activeShortcut === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  title={sc.title}
                  aria-pressed={active}
                  onClick={() => onSelectShortcut(sc.id)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-700 ${
                    active
                      ? 'border-teal-700 bg-teal-50 text-teal-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500 tabular-nums">
            <span>
              Route lines (vehicles stay visible either way):
            </span>
            <button
              type="button"
              aria-pressed={busRoutesVisible}
              onClick={() => onToggleBusRoutesVisible(!busRoutesVisible)}
              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                busRoutesVisible
                  ? 'border-sky-600 bg-sky-50 text-sky-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Bus routes: {busRoutesVisible ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              aria-pressed={tramRoutesVisible}
              onClick={() => onToggleTramRoutesVisible(!tramRoutesVisible)}
              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tramRoutesVisible
                  ? 'border-pink-600 bg-pink-50 text-pink-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Metrolink routes: {tramRoutesVisible ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        {/* Clear status when no scheduled services are active at the selected time/filter */}
        {!scheduleLoading &&
          !scheduleError &&
          schedule &&
          activeBusCount + activeTramCount === 0 && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[10.5px] text-amber-950"
            >
              <span>
                No scheduled{' '}
                {filterServiceId ? 'trips for the selected service' : 'bus or Metrolink services'}{' '}
                at <strong className="font-mono">{formatSimTime(simTimeSec, false)}</strong>{' '}
                {tzAbbr} on {formatUkDateShort(simDate)}.
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {filterServiceId && (
                  <button
                    type="button"
                    onClick={() => onChangeFilterServiceId('')}
                    className="rounded border border-amber-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                  >
                    Show all services
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSelectShortcut('after_school')}
                  className="rounded border border-amber-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  Jump to After school
                </button>
              </div>
            </div>
          )}
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Footprints,
  Loader2,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  ACCESS_BAND_BY_ID,
  DEFAULT_ACCESS_PLACE,
  formatClockHHMM,
  formatDurationMin,
  type AccessDirection,
  type AccessHeatmapResponse,
  type AccessJourneyBreakdownResponse,
  type AccessPlaceOption,
} from '../lib/transitAccessTypes';
import {
  formatSimTime,
  formatUkDateShort,
  getUkTimezoneAbbr,
  isoFromYyyymmdd,
} from '../lib/timetableSimulation';
import type { SimulationShortcutId } from '../lib/transitTypes';
import type { NeetPeriodId } from '../lib/educationPackTypes';

export interface PublicTransportAccessControlsProps {
  place: AccessPlaceOption;
  placeOptions: readonly AccessPlaceOption[];
  onChangePlace: (next: AccessPlaceOption) => void;
  pickPointMode: boolean;
  onTogglePickPointMode: (next: boolean) => void;
  direction: AccessDirection;
  onChangeDirection: (next: AccessDirection) => void;
  date: string;
  onChangeDate: (next: string) => void;
  departureTimeSec: number;
  onChangeDepartureTimeSec: (nextSec: number) => void;
  activeShortcut: SimulationShortcutId | null;
  onSelectShortcut: (shortcut: SimulationShortcutId) => void;
  heatmap: AccessHeatmapResponse | null;
  loading: boolean;
  error: string | null;
  selectedJourney: AccessJourneyBreakdownResponse | null;
  journeyLoading: boolean;
  onClearSelectedJourney: () => void;
  neetVisible?: boolean;
  neetPeriod?: NeetPeriodId;
  neetFillOpacity?: number;
  onToggleNeetVisible?: (next: boolean) => void;
  onChangeNeetPeriod?: (next: NeetPeriodId) => void;
  onChangeNeetFillOpacity?: (next: number) => void;
}

const KIND_LABELS: Record<AccessPlaceOption['kind'], string> = {
  youth_venue: 'Youth venue',
  family_hub: 'Family Hub',
  health_venue: 'Health venue',
  transport_stop: 'Transport stop',
  custom_map_point: 'Map point',
};

const QUICK_PICKS: ReadonlyArray<{
  id: SimulationShortcutId;
  label: string;
  title: string;
}> = [
  { id: 'after_school', label: 'After school', title: 'Weekday 15:20 UK time' },
  { id: 'friday_evening', label: 'Friday 9 pm', title: 'Friday 21:00 UK time' },
  { id: 'sunday_afternoon', label: 'Sunday afternoon', title: 'Sunday 14:00 UK time' },
];

export const PublicTransportAccessControls: React.FC<PublicTransportAccessControlsProps> = ({
  place,
  placeOptions,
  onChangePlace,
  pickPointMode,
  onTogglePickPointMode,
  direction,
  onChangeDirection,
  date,
  onChangeDate,
  departureTimeSec,
  onChangeDepartureTimeSec,
  activeShortcut,
  onSelectShortcut,
  heatmap,
  loading,
  error,
  selectedJourney,
  journeyLoading,
  onClearSelectedJourney,
  neetVisible = false,
  neetPeriod = 'june_2026',
  neetFillOpacity = 0.35,
  onToggleNeetVisible,
  onChangeNeetPeriod,
  onChangeNeetFillOpacity,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const filteredPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      // Show Oldham Bus Station, Family Hubs, Youth venues, and top interchange stops
      return placeOptions.slice(0, 40);
    }
    return placeOptions
      .filter(
        (opt) =>
          opt.label.toLowerCase().includes(q) ||
          opt.subtitle.toLowerCase().includes(q) ||
          KIND_LABELS[opt.kind].toLowerCase().includes(q)
      )
      .slice(0, 45);
  }, [placeOptions, searchQuery]);

  const tzAbbr = getUkTimezoneAbbr(date);
  const minIso = isoFromYyyymmdd(heatmap?.timetableStartDate) ?? undefined;
  const maxIso = isoFromYyyymmdd(heatmap?.timetableEndDate) ?? undefined;

  const hhmmValue = formatSimTime(departureTimeSec, false);

  const handleTimeInputChange = (val: string) => {
    const m = /^(\d{2}):(\d{2})$/.exec(val);
    if (!m) return;
    const h = Math.min(23, Math.max(0, Number(m[1])));
    const min = Math.min(59, Math.max(0, Number(m[2])));
    onChangeDepartureTimeSec(h * 3600 + min * 60);
  };

  return (
    <div
      aria-label="Public transport access controls"
      className="border-t border-slate-200/80 bg-slate-50/85 px-3 py-2.5 space-y-2.5"
    >
      {/* 1. Place picker (Youth venues, Family Hubs, Transport stops, or Pick on map) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-semibold text-slate-700">Place</span>
          <div className="flex items-center gap-1.5">
            {place.id !== DEFAULT_ACCESS_PLACE.id && (
              <button
                type="button"
                onClick={() => {
                  onTogglePickPointMode(false);
                  onChangePlace(DEFAULT_ACCESS_PLACE);
                }}
                className="text-[10px] font-semibold text-teal-800 hover:underline cursor-pointer"
              >
                Bus Station
              </button>
            )}
            <button
              type="button"
              aria-pressed={pickPointMode}
              onClick={() => onTogglePickPointMode(!pickPointMode)}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pickPointMode
                  ? 'border-teal-700 bg-teal-700 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Crosshair className="h-3 w-3" aria-hidden="true" />
              <span>{pickPointMode ? 'Click map…' : 'Pick on map'}</span>
            </button>
          </div>
        </div>

        {/* Active place summary */}
        <div className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[11px] font-semibold text-slate-900">{place.label}</div>
            <div className="truncate text-[9.5px] text-slate-500">
              {KIND_LABELS[place.kind]} · {place.subtitle}
            </div>
          </div>
        </div>

        {/* Health venue published hours & eligibility separation notice */}
        {place.kind === 'health_venue' && (
          <div className="rounded-md border border-sky-200 bg-sky-50/80 px-2 py-1.5 space-y-1 text-[9.5px] leading-snug text-sky-950">
            <div className="font-semibold">
              Timetable-based estimate · separate from clinical eligibility
            </div>
            <p className="text-sky-900/90">
              Travel reach shows scheduled bus/Metrolink journeys only and does not confirm GP
              registration availability, patient catchment, or appointment slots.
            </p>
            {place.clinicTimesNote && (
              <p className="text-slate-700">
                <strong className="font-semibold">Published hours:</strong> {place.clinicTimesNote}
              </p>
            )}
            {place.clinicTimePresets && place.clinicTimePresets.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                <span className="font-semibold text-sky-900">Clinic times:</span>
                {place.clinicTimePresets.map((preset) => (
                  <button
                    key={`${preset.label}-${preset.timeSec}`}
                    type="button"
                    onClick={() => onChangeDepartureTimeSec(preset.timeSec)}
                    className="rounded border border-sky-300 bg-white px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-sky-950 hover:bg-sky-100 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search health venues, youth venues, Family Hubs & transport stops */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search health venues, youth venues, Family Hubs, stops…"
            aria-label="Search health venues, youth venues, Family Hubs, and transport stops"
            className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white pl-7 pr-6 py-1 text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          />
          {(searchQuery || searchOpen) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(false);
              }}
              aria-label="Close place search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {searchOpen && (
          <ul
            role="listbox"
            aria-label="Matching places"
            className="max-h-40 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200 bg-white shadow-sm"
          >
            {filteredPlaces.length === 0 ? (
              <li className="px-2.5 py-2 text-[10.5px] text-slate-500">
                No matching health venues, youth venues, Family Hubs, or transport stops.
              </li>
            ) : (
              filteredPlaces.map((opt) => {
                const isCurrent = opt.id === place.id;
                return (
                  <li key={opt.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onTogglePickPointMode(false);
                        onChangePlace(opt);
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className={`flex w-full items-start justify-between gap-2 px-2 py-1.5 text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-teal-50 text-teal-950'
                          : 'text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 leading-tight">
                        <div className="truncate text-[11px] font-semibold">{opt.label}</div>
                        <div className="truncate text-[9.5px] text-slate-500">{opt.subtitle}</div>
                      </div>
                      <span className="shrink-0 text-[9.5px] font-medium text-slate-500 whitespace-nowrap">
                        {KIND_LABELS[opt.kind]}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      {/* 2. Direction: Getting there vs Getting home */}
      <div className="space-y-1">
        <div className="text-[10.5px] font-semibold text-slate-700">Direction</div>
        <div
          role="group"
          aria-label="Travel direction"
          className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/75 p-0.5"
        >
          <button
            type="button"
            aria-pressed={direction === 'getting_there'}
            onClick={() => onChangeDirection('getting_there')}
            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              direction === 'getting_there'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Getting there
          </button>
          <button
            type="button"
            aria-pressed={direction === 'getting_home'}
            onClick={() => onChangeDirection('getting_home')}
            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              direction === 'getting_home'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Getting home
          </button>
        </div>
        <p className="text-[9.5px] leading-snug text-slate-500">
          {direction === 'getting_there'
            ? `Journeys from each part of Oldham to ${place.label}.`
            : `Journeys from ${place.label} back to each part of Oldham.`}
        </p>
      </div>

      {/* 3. Day & departure time (Mon–Sun timetable controls + quick picks) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span className="font-semibold text-slate-700">Day &amp; departure time</span>
          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
            {formatUkDateShort(date)} · {hhmmValue} {tzAbbr}
          </span>
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-1.5">
          <input
            type="date"
            aria-label="Timetable date (Monday to Sunday)"
            value={date}
            min={minIso}
            max={maxIso}
            onChange={(e) => {
              if (e.target.value) onChangeDate(e.target.value);
            }}
            className="min-h-[30px] rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-[11px] text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          />
          <input
            type="time"
            aria-label="Departure time (UK local time)"
            value={hhmmValue}
            onChange={(e) => handleTimeInputChange(e.target.value)}
            className="min-h-[30px] rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-[11px] text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          />
        </div>

        <input
          type="range"
          aria-label="Departure time slider"
          min={0}
          max={86100}
          step={300}
          value={Math.min(86100, Math.floor(departureTimeSec / 300) * 300)}
          onChange={(e) => onChangeDepartureTimeSec(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer accent-teal-700"
        />

        <div className="flex flex-wrap items-center gap-1">
          {QUICK_PICKS.map((qp) => {
            const active = activeShortcut === qp.id;
            return (
              <button
                key={qp.id}
                type="button"
                title={qp.title}
                aria-pressed={active}
                onClick={() => onSelectShortcut(qp.id)}
                className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-teal-700 bg-teal-50 text-teal-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {qp.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* NEET ages 16–17 hub-location overlay toggle + adjustable ward fill slider directly inside travel-time controls */}
      {onToggleNeetVisible && (
        <div className="rounded-md border border-indigo-200/80 bg-indigo-50/70 px-2 py-1.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 leading-tight">
              <div className="text-[10.5px] font-semibold text-indigo-950">
                Overlay NEET ages 16–17
              </div>
              <div className="text-[9.5px] text-indigo-800/90">
                {neetVisible
                  ? `${neetPeriod === 'june_2026' ? 'June 2026' : 'June 2024'} · clear outlines & ward rates`
                  : 'Compare hub reach with ward NEET rates'}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {neetVisible && onChangeNeetPeriod && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeNeetPeriod(neetPeriod === 'june_2026' ? 'june_2024' : 'june_2026')
                  }
                  className="rounded border border-indigo-300 bg-white px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
                  title="Switch between June 2026 and June 2024 NEET baseline"
                >
                  {neetPeriod === 'june_2026' ? 'Jun 2026' : 'Jun 2024'}
                </button>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={neetVisible}
                aria-label="Overlay NEET ages 16–17 on travel-time heat map"
                onClick={() => onToggleNeetVisible(!neetVisible)}
                className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  neetVisible ? 'bg-indigo-700' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${
                    neetVisible ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {neetVisible && onChangeNeetFillOpacity && (
            <div className="flex items-center gap-2 border-t border-indigo-200/70 pt-1">
              <label
                htmlFor="transport-neet-fill-slider"
                className="shrink-0 text-[9.5px] font-semibold text-indigo-900"
              >
                Ward fill
              </label>
              <input
                id="transport-neet-fill-slider"
                type="range"
                min={0}
                max={0.8}
                step={0.05}
                value={neetFillOpacity}
                onChange={(e) => onChangeNeetFillOpacity(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-indigo-700"
              />
              <span className="w-8 text-right font-mono text-[9.5px] font-semibold text-indigo-950 tabular-nums">
                {Math.round(neetFillOpacity * 100)}%
              </span>
            </div>
          )}
        </div>
      )}

      {/* Approximate walking times disclosure + calculation status */}
      <div className="flex items-center justify-between gap-2 text-[10px] text-slate-600">
        <span className="font-semibold text-slate-700">
          {heatmap?.walkingLabel ?? 'Approximate walking times'}
        </span>
        {loading ? (
          <span className="inline-flex items-center gap-1 text-teal-800">
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            <span>Calculating…</span>
          </span>
        ) : heatmap && heatmap.dataStatus === 'ok' ? (
          <span className="font-mono text-[9.5px] text-slate-500 tabular-nums">
            {heatmap.summary.activeTripsInWindow.toLocaleString('en-GB')} trips ·{' '}
            {heatmap.computeMs} ms
          </span>
        ) : null}
      </div>

      {/* Missing timetable or routing data display state */}
      {(error || (heatmap && heatmap.dataStatus !== 'ok')) && (
        <div
          role="alert"
          className="flex items-start gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2 py-1.5 text-[10.5px] leading-snug text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            {error ??
              heatmap?.dataStatusMessage ??
              'Timetable or routing data is unavailable for this date.'}
          </span>
        </div>
      )}

      {/* Compact reach summary when loaded */}
      {heatmap && heatmap.dataStatus === 'ok' && !error && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] text-slate-600 tabular-nums">
          <span>
            <strong className="font-mono text-teal-900">
              {Math.round(
                ((heatmap.summary.walkableCells +
                  heatmap.summary.within15Cells +
                  heatmap.summary.within30Cells) /
                  Math.max(1, heatmap.summary.totalCells)) *
                  100
              )}
              %
            </strong>{' '}
            ≤30 min
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono text-slate-900">
              {Math.round(
                ((heatmap.summary.totalCells - heatmap.summary.unreachableCells) /
                  Math.max(1, heatmap.summary.totalCells)) *
                  100
              )}
              %
            </strong>{' '}
            within 90 min
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono text-slate-700">
              {heatmap.summary.unreachableCells.toLocaleString('en-GB')}
            </strong>{' '}
            no journey
          </span>
        </div>
      )}

      {/* Clicked cell Journey Breakdown */}
      {(journeyLoading || selectedJourney) && (
        <div className="rounded-lg border border-slate-300 bg-white p-2 space-y-1.5">
          {journeyLoading ? (
            <div className="flex items-center gap-1.5 py-1 text-[10.5px] text-slate-600">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-700" aria-hidden="true" />
              <span>Calculating step-by-step journey…</span>
            </div>
          ) : selectedJourney ? (
            <>
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-1.5">
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-xs border border-black/20"
                      style={{
                        backgroundColor: ACCESS_BAND_BY_ID[selectedJourney.band].fillHex,
                      }}
                    />
                    <span className="text-[11px] font-bold text-slate-950 tabular-nums">
                      {selectedJourney.totalSec >= 0
                        ? formatDurationMin(selectedJourney.totalSec)
                        : 'No journey within 90 min'}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      · {ACCESS_BAND_BY_ID[selectedJourney.band].shortLabel}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-600 tabular-nums">
                    {selectedJourney.cell.wardName} ({selectedJourney.cell.district} District)
                    {selectedJourney.arrivalSec !== null && (
                      <>
                        {' '}
                        · Dep {formatClockHHMM(selectedJourney.departureTimeSec)} → Arr{' '}
                        <strong className="font-mono text-slate-900">
                          {formatClockHHMM(selectedJourney.arrivalSec)}
                        </strong>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClearSelectedJourney}
                  aria-label="Close journey breakdown"
                  className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {selectedJourney.totalSec < 0 ? (
                <p className="text-[10px] leading-snug text-slate-600">
                  {selectedJourney.unreachableReason}
                </p>
              ) : (
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-[9.5px] text-slate-500 tabular-nums">
                    <span>
                      {selectedJourney.walkOnly
                        ? 'Walking is quicker than public transport here'
                        : selectedJourney.changesCount === 0
                          ? 'Direct scheduled service'
                          : `${selectedJourney.changesCount} ${
                              selectedJourney.changesCount === 1 ? 'change' : 'changes'
                            }`}
                    </span>
                    {selectedJourney.transitAlternativeSec !== null && (
                      <span>
                        · Fastest transit: {formatDurationMin(selectedJourney.transitAlternativeSec)}
                      </span>
                    )}
                    {selectedJourney.usesOutsideOldhamTransfer && (
                      <span className="font-medium text-teal-800">
                        · Uses connection outside Oldham
                      </span>
                    )}
                  </div>

                  <ol className="divide-y divide-slate-100 text-[10px]">
                    {selectedJourney.legs.map((leg, idx) => {
                      if (leg.kind === 'walk') {
                        return (
                          <li key={idx} className="py-1 flex items-start justify-between gap-2">
                            <div className="min-w-0 flex items-start gap-1.5">
                              <Footprints
                                className="mt-0.5 h-3 w-3 shrink-0 text-teal-700"
                                aria-hidden="true"
                              />
                              <div className="min-w-0 leading-snug">
                                <div className="font-semibold text-slate-800">{leg.label}</div>
                                <div className="text-[9.5px] text-slate-500 truncate">
                                  {leg.fromName} → {leg.toName} (~{leg.distanceMeters} m)
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-700 tabular-nums">
                              ~{Math.max(1, Math.round(leg.durationSec / 60))}m
                            </span>
                          </li>
                        );
                      }
                      if (leg.kind === 'wait') {
                        return (
                          <li
                            key={idx}
                            className="py-1 flex items-center justify-between gap-2 text-slate-500"
                          >
                            <span className="truncate">
                              {leg.label} at {leg.stopName}
                            </span>
                            <span className="shrink-0 font-mono text-[10px] tabular-nums">
                              {Math.max(1, Math.round(leg.durationSec / 60))}m wait
                            </span>
                          </li>
                        );
                      }
                      return (
                        <li key={idx} className="py-1 space-y-0.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className={`font-mono text-[10.5px] font-bold ${
                                leg.mode === 'tram' ? 'text-pink-800' : 'text-sky-800'
                              }`}
                            >
                              {leg.mode === 'tram'
                                ? `Metrolink ${leg.serviceCode}`
                                : `Bus ${leg.serviceCode}`}
                            </span>
                            <span className="font-mono text-[10px] font-semibold text-slate-900 tabular-nums">
                              {formatClockHHMM(leg.departureSec)} → {formatClockHHMM(leg.arrivalSec)}{' '}
                              ({Math.max(1, Math.round(leg.durationSec / 60))}m)
                            </span>
                          </div>
                          <div className="text-[9.5px] leading-snug text-slate-700">
                            Board:{' '}
                            <strong className="font-semibold">
                              {leg.boardStopName}
                              {leg.boardStopIndicator ? ` (${leg.boardStopIndicator})` : ''}
                            </strong>
                            {!leg.boardInOldham ? ' (outside Oldham)' : ''}
                          </div>
                          <div className="text-[9.5px] leading-snug text-slate-600">
                            Alight:{' '}
                            <strong className="font-semibold">
                              {leg.alightStopName}
                              {leg.alightStopIndicator ? ` (${leg.alightStopIndicator})` : ''}
                            </strong>
                            {!leg.alightInOldham ? ' (outside Oldham)' : ''} · To {leg.destination} (
                            {leg.stopCount} {leg.stopCount === 1 ? 'stop' : 'stops'})
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}

      {!selectedJourney && !journeyLoading && heatmap && heatmap.dataStatus === 'ok' && (
        <p className="text-[9.5px] text-slate-500">
          Click any coloured cell on the map to see its boarding stop, services, changes and
          scheduled arrival.
        </p>
      )}
    </div>
  );
};

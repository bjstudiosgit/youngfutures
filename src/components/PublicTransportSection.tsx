import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Crosshair,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { WARDS } from '../lib/populationMetrics';
import {
  formatGtfsDate,
  type TransitDatasetMeta,
  type TransitRouteVariant,
  type TransitServiceRecord,
  type TransitStopRecord,
} from '../lib/transitTypes';

export interface BusPinIconProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  scheduled?: boolean;
  standLabel?: string | null;
  className?: string;
}

/**
 * Distinct rounded-square Transit Sky-Blue bus stop marker with crisp bus-front glyph.
 * Unscheduled active NaPTAN stops render in muted slate-blue so scheduled vs unscheduled stops are clear.
 */
export const BusPinIcon: React.FC<BusPinIconProps> = ({
  size = 'md',
  selected = false,
  scheduled = true,
  standLabel = null,
  className = '',
}) => {
  const dims =
    size === 'xs'
      ? 'h-4 w-4'
      : size === 'sm'
        ? 'h-5 w-5'
        : size === 'lg'
          ? 'h-7 w-7'
          : 'h-6 w-6';

  const fill = selected
    ? '#0c4a6e'
    : scheduled
      ? '#0284c7'
      : '#64748b';
  const stroke = selected ? '#0f172a' : '#ffffff';

  // Extract compact stand letter (e.g. "Stand A" -> "A") for high-zoom interchange distinction
  const compactStand =
    standLabel && /^stand\s+([A-Z0-9]{1,2})$/i.test(standLabel.trim())
      ? standLabel.trim().replace(/^stand\s+/i, '').toUpperCase()
      : null;

  return (
    <span className={`relative inline-flex items-center justify-center ${dims} ${className}`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-full"
      >
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          rx="5.5"
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? '2.2' : '1.8'}
        />
        {/* Bus front silhouette */}
        <rect x="6.6" y="5.8" width="10.8" height="10.2" rx="2" fill="#ffffff" />
        <rect x="8" y="7.5" width="8" height="4.2" rx="0.8" fill={fill} />
        <circle cx="9.2" cy="14" r="1" fill={fill} />
        <circle cx="14.8" cy="14" r="1" fill={fill} />
        <rect x="8" y="16" width="1.8" height="1.8" rx="0.5" fill="#ffffff" />
        <rect x="14.2" y="16" width="1.8" height="1.8" rx="0.5" fill="#ffffff" />
      </svg>
      {compactStand && (size === 'md' || size === 'lg') && (
        <span className="absolute -right-1 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full border border-white bg-slate-900 px-0.5 font-mono text-[8.5px] font-bold leading-none text-white">
          {compactStand}
        </span>
      )}
    </span>
  );
};

export const BusClusterPin: React.FC<{ count: number; className?: string }> = ({
  count,
  className = '',
}) => {
  const sizeClass =
    count >= 40
      ? 'h-9 w-9 text-xs'
      : count >= 12
        ? 'h-8 w-8 text-[11px]'
        : 'h-7 w-7 text-[10.5px]';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border-2 border-white bg-sky-700 font-mono font-bold tabular-nums text-white shadow-[0_2px_6px_rgba(15,23,42,0.42)] hover:bg-sky-800 transition-transform ${sizeClass} ${className}`}
    >
      {count}
    </span>
  );
};

export interface TramPinIconProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  scheduled?: boolean;
  className?: string;
}

/**
 * Distinct hexagonal Metrolink Pink/Magenta tram stop marker with crisp tram + pantograph glyph.
 */
export const TramPinIcon: React.FC<TramPinIconProps> = ({
  size = 'md',
  selected = false,
  scheduled = true,
  className = '',
}) => {
  const dims =
    size === 'xs'
      ? 'h-4 w-4'
      : size === 'sm'
        ? 'h-5 w-5'
        : size === 'lg'
          ? 'h-8 w-8'
          : 'h-7 w-7';

  const fill = selected
    ? '#831843'
    : scheduled
      ? '#db2777'
      : '#9d7a89';
  const stroke = selected ? '#0f172a' : '#ffffff';

  return (
    <span className={`relative inline-flex items-center justify-center ${dims} ${className}`}>
      <svg
        viewBox="0 0 26 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-full"
      >
        <polygon
          points="13,1.5 23.5,7.4 23.5,18.6 13,24.5 2.5,18.6 2.5,7.4"
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? '2.2' : '1.8'}
        />
        {/* Pantograph */}
        <path
          d="M10.2 6.6H15.8M13 6.6V8.5"
          stroke="#ffffff"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Tram body */}
        <rect x="8.2" y="8.5" width="9.6" height="9.2" rx="2" fill="#ffffff" />
        <rect x="9.5" y="10" width="7" height="3.8" rx="0.7" fill={fill} />
        <circle cx="10.6" cy="15.7" r="0.95" fill={fill} />
        <circle cx="15.4" cy="15.7" r="0.95" fill={fill} />
        {/* Rails */}
        <path
          d="M9.6 18.2L8.4 20.4M16.4 18.2L17.6 20.4"
          stroke="#ffffff"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
};

export interface PublicTransportSectionProps {
  loading: boolean;
  error: string | null;
  meta: TransitDatasetMeta | null;
  busStopsVisible: boolean;
  busRoutesVisible: boolean;
  tramStopsVisible: boolean;
  tramRoutesVisible: boolean;
  searchQuery: string;
  onChangeSearchQuery: (next: string) => void;
  wardFilter: string | 'all';
  onChangeWardFilter: (next: string | 'all') => void;
  filteredStops: readonly TransitStopRecord[];
  filteredServices: readonly TransitServiceRecord[];
  selectedStop: TransitStopRecord | null;
  onSelectStopId: (stopId: string, focusOnMap?: boolean) => void;
  selectedService: TransitServiceRecord | null;
  selectedVariant: TransitRouteVariant | null;
  onSelectRouteVariant: (serviceId: string, variantId: string, focusOnMap?: boolean) => void;
  onClearRouteSelection: () => void;
  showFullRouteBeyondOldham: boolean;
  onToggleShowFullRouteBeyondOldham: (next: boolean) => void;
  onFitSelectedRoute: (fullExtent: boolean) => void;
  onFocusTownCentre: () => void;
  onRefreshOfficialFeeds: () => Promise<{ ok: boolean; message: string }>;
  onUploadLocalFeeds: (files: {
    gtfs?: File | null;
    txc?: File | null;
    naptan?: File | null;
  }) => Promise<{ ok: boolean; message: string }>;
  detailCardRef?: React.RefObject<HTMLDivElement | null>;
}

export const PublicTransportSection: React.FC<PublicTransportSectionProps> = ({
  loading,
  error,
  meta,
  searchQuery,
  onChangeSearchQuery,
  wardFilter,
  onChangeWardFilter,
  filteredStops,
  filteredServices,
  selectedStop,
  onSelectStopId,
  selectedService,
  selectedVariant,
  onSelectRouteVariant,
  onClearRouteSelection,
  showFullRouteBeyondOldham,
  onToggleShowFullRouteBeyondOldham,
  onFitSelectedRoute,
  onFocusTownCentre,
  onRefreshOfficialFeeds,
  onUploadLocalFeeds,
  detailCardRef,
}) => {
  const [browseTab, setBrowseTab] = useState<'stops' | 'routes'>('stops');
  const [importDrawerOpen, setImportDrawerOpen] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [importNotice, setImportNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [gtfsFile, setGtfsFile] = useState<File | null>(null);
  const [txcFile, setTxcFile] = useState<File | null>(null);
  const [naptanFile, setNaptanFile] = useState<File | null>(null);

  const hasActiveFilter = searchQuery.trim() !== '' || wardFilter !== 'all';
  const sortedWards = React.useMemo(
    () => [...WARDS].sort((a, b) => a.wardName.localeCompare(b.wardName)),
    []
  );

  const handleRunOfficialRefresh = async () => {
    setImportBusy(true);
    setImportNotice(null);
    try {
      const res = await onRefreshOfficialFeeds();
      setImportNotice({ ok: res.ok, text: res.message });
    } finally {
      setImportBusy(false);
    }
  };

  const handleRunLocalImport = async () => {
    if (!gtfsFile) {
      setImportNotice({ ok: false, text: 'Select a downloaded TfGM GTFS ZIP file first.' });
      return;
    }
    setImportBusy(true);
    setImportNotice(null);
    try {
      const res = await onUploadLocalFeeds({
        gtfs: gtfsFile,
        txc: txcFile,
        naptan: naptanFile,
      });
      setImportNotice({ ok: res.ok, text: res.message });
    } finally {
      setImportBusy(false);
    }
  };

  if (loading && !meta) {
    return (
      <div className="py-3 text-xs text-slate-600">
        Loading Oldham public transport feeds…
      </div>
    );
  }

  return (
    <div className="pt-2 space-y-2.5">
      {error && (
        <div className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-2 text-[10.5px] text-amber-950">
          {error}
        </div>
      )}

      {/* Summary counts + Oldham town centre quick view */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-slate-700 tabular-nums">
          <span>
            {filteredStops.length.toLocaleString('en-GB')}{' '}
            {filteredStops.length === 1 ? 'stop' : 'stops'} · {filteredServices.length}{' '}
            {filteredServices.length === 1 ? 'service' : 'services'}
          </span>
          <div className="flex items-center gap-2">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  onChangeSearchQuery('');
                  onChangeWardFilter('all');
                }}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-800 hover:underline cursor-pointer"
              >
                <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
            <button
              type="button"
              onClick={onFocusTownCentre}
              className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer"
            >
              <Crosshair className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Town centre</span>
            </button>
          </div>
        </div>

        {meta && (
          <p className="text-[10px] leading-snug text-slate-500 tabular-nums">
            Scheduled timetable ({formatGtfsDate(meta.timetableStartDate)} –{' '}
            {formatGtfsDate(meta.timetableEndDate)}) · Feed {formatGtfsDate(meta.feedDate)} ·{' '}
            {meta.counts.busStopsTotal.toLocaleString('en-GB')} bus stops,{' '}
            {meta.counts.busServices} bus services, {meta.counts.tramStopsTotal} Metrolink stops,{' '}
            {meta.counts.tramServices} tram service.
          </p>
        )}
      </div>

      {/* Search (stop name, service number, or destination) + Ward filter */}
      <div className="space-y-1.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="transit-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            placeholder="Search stop, service no., or destination…"
            aria-label="Search stops by name, service number, or destination"
            className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white pl-7 pr-7 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearchQuery('')}
              aria-label="Clear public transport search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div>
          <label
            htmlFor="transit-ward-filter"
            className="mb-0.5 block text-[10px] font-semibold text-slate-600"
          >
            Ward
          </label>
          <select
            id="transit-ward-filter"
            value={wardFilter}
            onChange={(e) => onChangeWardFilter(e.target.value)}
            className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11.5px] font-medium text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20"
          >
            <option value="all">All 20 Oldham wards</option>
            {sortedWards.map((w) => (
              <option key={w.wardCode} value={w.wardCode}>
                {w.wardName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Stop Detail Card */}
      {selectedStop && (
        <div
          ref={detailCardRef}
          className={`rounded-lg border p-2.5 space-y-2 ${
            selectedStop.mode === 'tram'
              ? 'border-pink-300 bg-pink-50/40'
              : 'border-sky-300 bg-sky-50/40'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              {selectedStop.mode === 'tram' ? (
                <TramPinIcon
                  size="sm"
                  scheduled={selectedStop.hasScheduledService}
                  className="mt-0.5 shrink-0"
                />
              ) : (
                <BusPinIcon
                  size="sm"
                  scheduled={selectedStop.hasScheduledService}
                  standLabel={selectedStop.indicator}
                  className="mt-0.5 shrink-0"
                />
              )}
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-bold text-slate-950">{selectedStop.name}</div>
                <div className="mt-0.5 text-[10.5px] font-medium text-slate-700">
                  {[
                    selectedStop.indicator,
                    selectedStop.bearing ? `Facing ${selectedStop.bearing}` : null,
                    selectedStop.mode === 'tram' ? 'Metrolink platform' : 'Bus stop',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">
                  {[selectedStop.street, selectedStop.ward, `${selectedStop.district} District`]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectStopId('', false)}
              aria-label="Close stop details"
              className="rounded p-0.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="text-[10px] font-mono text-slate-500 tabular-nums">
            ATCO {selectedStop.atcoCode}
            {selectedStop.naptanCode ? ` · NaPTAN ${selectedStop.naptanCode}` : ''}
          </div>

          {!selectedStop.hasScheduledService ? (
            <div className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-slate-700">
              No scheduled service in this feed
              <span className="mt-0.5 block font-normal text-[9.5px] text-slate-500">
                Active DfT NaPTAN stop record cross-checked inside Oldham with no scheduled calls in
                the current TfGM timetable feed.
              </span>
            </div>
          ) : (
            <div className="rounded-md border border-slate-200 bg-white overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50/80 px-2 py-1 text-[10px] font-semibold text-slate-700">
                Scheduled services at this stop ({selectedStop.services.length}) · click to
                highlight route
              </div>
              <ul className="max-h-48 divide-y divide-slate-100 overflow-y-auto">
                {selectedStop.services.map((svc, idx) => {
                  const isActiveVariant = selectedVariant?.variantId === svc.variantId;
                  return (
                    <li key={`${svc.serviceId}-${svc.directionId}-${svc.destination}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => onSelectRouteVariant(svc.serviceId, svc.variantId, false)}
                        className={`flex w-full items-start justify-between gap-2 px-2 py-1.5 text-left transition-colors cursor-pointer ${
                          isActiveVariant
                            ? svc.mode === 'tram'
                              ? 'bg-pink-50 text-pink-950'
                              : 'bg-sky-50 text-sky-950'
                            : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div className="min-w-0 flex-1 leading-snug">
                          <div className="flex items-baseline gap-1.5">
                            <span
                              className={`font-mono text-[11px] font-bold ${
                                svc.mode === 'tram' ? 'text-pink-700' : 'text-sky-800'
                              }`}
                            >
                              {svc.serviceCode}
                            </span>
                            <span className="text-[10.5px] font-semibold text-slate-900 truncate">
                              to {svc.destination}
                            </span>
                          </div>
                          <div className="text-[9.5px] text-slate-500 tabular-nums">
                            {svc.directionLabel} · Scheduled ({svc.tripCount}{' '}
                            {svc.tripCount === 1 ? 'trip' : 'trips'} in feed)
                          </div>
                        </div>
                        <ChevronRight className="mt-1 h-3 w-3 shrink-0 text-slate-400" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Selected Route & Direction Variant Detail Card */}
      {selectedService && selectedVariant && (
        <div
          ref={selectedStop ? undefined : detailCardRef}
          className={`rounded-lg border p-2.5 space-y-2 ${
            selectedVariant.mode === 'tram'
              ? 'border-pink-300 bg-pink-50/40'
              : 'border-sky-300 bg-sky-50/40'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 leading-tight">
              <div className="flex items-baseline gap-1.5">
                <span
                  className={`font-mono text-xs font-bold ${
                    selectedVariant.mode === 'tram' ? 'text-pink-800' : 'text-sky-900'
                  }`}
                >
                  {selectedService.mode === 'tram' ? 'Metrolink' : 'Bus'}{' '}
                  {selectedService.serviceCode}
                </span>
                <span className="text-[10px] font-medium text-slate-500">Scheduled</span>
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-slate-900 leading-snug">
                {selectedVariant.origin} → {selectedVariant.destination}
              </div>
              {selectedService.operators.length > 0 && (
                <div className="mt-0.5 text-[10px] text-slate-500">
                  {selectedService.operators.join(' · ')}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClearRouteSelection}
              aria-label="Close selected route details"
              className="rounded p-0.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Direction / route variant selector */}
          {selectedService.variants.length > 1 && (
            <div>
              <label
                htmlFor="transit-variant-select"
                className="mb-0.5 block text-[10px] font-semibold text-slate-600"
              >
                Direction &amp; route variant ({selectedService.variants.length})
              </label>
              <select
                id="transit-variant-select"
                value={selectedVariant.variantId}
                onChange={(e) =>
                  onSelectRouteVariant(selectedService.serviceId, e.target.value, false)
                }
                className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20"
              >
                {selectedService.variants.map((v, idx) => (
                  <option key={v.variantId} value={v.variantId}>
                    {v.directionLabel} #{idx + 1}: {v.origin} → {v.destination} ({v.stops.length}{' '}
                    stops · {v.tripCount} trips)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Local Oldham section vs Full route beyond Oldham toggle */}
          {selectedVariant.crossesOldhamBoundary && (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-600">
                <span>Route extent on map</span>
                <button
                  type="button"
                  onClick={() => onFitSelectedRoute(showFullRouteBeyondOldham)}
                  className="font-semibold text-sky-800 hover:underline cursor-pointer"
                >
                  Fit route
                </button>
              </div>
              <div
                role="group"
                aria-label="Route extent on map"
                className="grid grid-cols-2 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={!showFullRouteBeyondOldham}
                  onClick={() => onToggleShowFullRouteBeyondOldham(false)}
                  className={`min-h-[26px] rounded px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    !showFullRouteBeyondOldham
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Oldham section
                </button>
                <button
                  type="button"
                  aria-pressed={showFullRouteBeyondOldham}
                  onClick={() => onToggleShowFullRouteBeyondOldham(true)}
                  className={`min-h-[26px] rounded px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    showFullRouteBeyondOldham
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Full route beyond Oldham
                </button>
              </div>
            </div>
          )}

          {/* Geometry status */}
          {!selectedVariant.hasPublishedGeometry ? (
            <div className="flex items-start gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2 py-1.5 text-[10px] text-amber-950">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                Missing published route geometry for this variant in GTFS shapes and TransXChange.
                Ordered stops are still shown below.
              </span>
            </div>
          ) : (
            <div className="text-[9.5px] text-slate-500">
              Published geometry:{' '}
              {selectedVariant.geometrySource === 'txc_fallback'
                ? 'TfGM TransXChange fallback'
                : 'TfGM GTFS shapes.txt'}
              {selectedVariant.crossesOldhamBoundary
                ? ` · Crosses Oldham boundary to ${selectedVariant.destination}`
                : ' · Entirely within Oldham'}
            </div>
          )}

          {/* Ordered stops along selected route variant */}
          <div className="rounded-md border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50/80 px-2 py-1 text-[10px] font-semibold text-slate-700 tabular-nums">
              Stops in order ({selectedVariant.stops.length} stops ·{' '}
              {selectedVariant.stops.filter((s) => s.inOldham).length} in Oldham)
            </div>
            <ol className="max-h-52 divide-y divide-slate-100 overflow-y-auto">
              {selectedVariant.stops.map((st) => {
                const isSelectedSt = selectedStop?.id === st.stopId;
                return (
                  <li key={`${selectedVariant.variantId}-${st.seq}-${st.stopId}`}>
                    {st.inOldham ? (
                      <button
                        type="button"
                        onClick={() => onSelectStopId(st.stopId, true)}
                        className={`flex w-full items-start gap-2 px-2 py-1 text-left text-[10.5px] transition-colors cursor-pointer ${
                          isSelectedSt
                            ? 'bg-sky-50 font-semibold text-slate-950'
                            : 'text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <span className="w-5 shrink-0 font-mono text-[9.5px] text-slate-400 tabular-nums">
                          {st.seq}.
                        </span>
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="truncate font-medium">
                            {st.name}
                            {st.indicator ? (
                              <span className="text-slate-500"> ({st.indicator})</span>
                            ) : null}
                          </div>
                          {st.ward && (
                            <div className="text-[9.5px] text-slate-500">{st.ward}</div>
                          )}
                        </div>
                      </button>
                    ) : (
                      <div className="flex items-start gap-2 px-2 py-1 text-[10.5px] text-slate-500">
                        <span className="w-5 shrink-0 font-mono text-[9.5px] text-slate-400 tabular-nums">
                          {st.seq}.
                        </span>
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="truncate">
                            {st.name}
                            {st.indicator ? ` (${st.indicator})` : ''}
                          </div>
                          <div className="text-[9.5px] text-slate-400">Outside Oldham</div>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}

      {/* Stops / Routes browse switcher */}
      <div className="space-y-1.5">
        <div
          role="tablist"
          aria-label="Browse Oldham stops or routes"
          className="grid grid-cols-2 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={browseTab === 'stops'}
            onClick={() => setBrowseTab('stops')}
            className={`min-h-[26px] rounded px-2 py-0.5 text-[10.5px] font-semibold tabular-nums transition-colors cursor-pointer ${
              browseTab === 'stops'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stops ({filteredStops.length.toLocaleString('en-GB')})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={browseTab === 'routes'}
            onClick={() => setBrowseTab('routes')}
            className={`min-h-[26px] rounded px-2 py-0.5 text-[10.5px] font-semibold tabular-nums transition-colors cursor-pointer ${
              browseTab === 'routes'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Routes ({filteredServices.length})
          </button>
        </div>

        {browseTab === 'stops' ? (
          filteredStops.length === 0 ? (
            <p className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] text-slate-500">
              No stops match the current search or ward filter.
            </p>
          ) : (
            <div className="space-y-1">
              <ul className="max-h-52 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white">
                {filteredStops.slice(0, 120).map((st) => {
                  const isSelected = selectedStop?.id === st.id;
                  const uniqueCodes = Array.from(new Set(st.services.map((s) => s.serviceCode)));
                  return (
                    <li key={st.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelectStopId(st.id, true)}
                        className={`flex w-full items-start gap-2 px-2 py-1.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? st.mode === 'tram'
                              ? 'bg-pink-50/90 text-slate-950'
                              : 'bg-sky-50/90 text-slate-950'
                            : 'text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        {st.mode === 'tram' ? (
                          <TramPinIcon
                            size="xs"
                            scheduled={st.hasScheduledService}
                            className="mt-0.5 shrink-0"
                          />
                        ) : (
                          <BusPinIcon
                            size="xs"
                            scheduled={st.hasScheduledService}
                            className="mt-0.5 shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="truncate text-[11px] font-semibold">{st.name}</span>
                            {st.indicator && (
                              <span className="shrink-0 text-[9.5px] font-medium text-slate-600">
                                {st.indicator}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-[9.5px] text-slate-500">
                            {st.ward}
                            {st.hasScheduledService
                              ? uniqueCodes.length > 0
                                ? ` · ${uniqueCodes.slice(0, 6).join(', ')}${uniqueCodes.length > 6 ? ` +${uniqueCodes.length - 6}` : ''}`
                                : ''
                              : ' · No scheduled service in this feed'}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {filteredStops.length > 120 && (
                <p className="text-[9.5px] text-slate-500">
                  Showing first 120 of {filteredStops.length.toLocaleString('en-GB')} matching stops.
                  Refine by search or ward to narrow results.
                </p>
              )}
            </div>
          )
        ) : filteredServices.length === 0 ? (
          <p className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] text-slate-500">
            No routes match the current search or ward filter.
          </p>
        ) : (
          <ul className="max-h-52 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white">
            {filteredServices.map((svc) => {
              const isSelected = selectedService?.serviceId === svc.serviceId;
              const primaryVariant = svc.variants[0];
              return (
                <li key={svc.serviceId}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (primaryVariant) {
                        onSelectRouteVariant(svc.serviceId, primaryVariant.variantId, true);
                      }
                    }}
                    className={`flex w-full items-start gap-2 px-2 py-1.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? svc.mode === 'tram'
                          ? 'bg-pink-50/90 text-slate-950'
                          : 'bg-sky-50/90 text-slate-950'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 shrink-0 font-mono text-[11px] font-bold min-w-[34px] ${
                        svc.mode === 'tram' ? 'text-pink-700' : 'text-sky-800'
                      }`}
                    >
                      {svc.serviceCode}
                    </span>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="truncate text-[11px] font-semibold">{svc.routeLongName}</div>
                      <div className="mt-0.5 truncate text-[9.5px] text-slate-500 tabular-nums">
                        {svc.variants.length}{' '}
                        {svc.variants.length === 1 ? 'variant' : 'variants'}
                        {svc.crossesOldhamBoundary ? ' · Crosses boundary' : ' · Local Oldham'}
                        {svc.hasMissingGeometryVariant ? ' · Missing geometry' : ''}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Reusable Feed Refresh & Local ZIP Import Fallback */}
      <div className="rounded-md border border-slate-200 bg-slate-50/70">
        <button
          type="button"
          aria-expanded={importDrawerOpen}
          onClick={() => setImportDrawerOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left text-[10.5px] font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
        >
          <span>Feed &amp; import status</span>
          {importDrawerOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {importDrawerOpen && (
          <div className="border-t border-slate-200 bg-white p-2.5 space-y-2 text-[10px] text-slate-600">
            {meta && (
              <dl className="space-y-0.5 tabular-nums">
                <div>
                  <dt className="inline font-semibold text-slate-700">Source: </dt>
                  <dd className="inline">
                    {meta.importMode === 'uploaded_zip'
                      ? 'Local ZIP import'
                      : meta.importMode === 'official_fetch'
                        ? 'Live official feed fetch'
                        : 'Bundled official TfGM + NaPTAN import'}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-slate-700">Feed date: </dt>
                  <dd className="inline">{formatGtfsDate(meta.feedDate)}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-slate-700">Scheduled dates: </dt>
                  <dd className="inline">
                    {formatGtfsDate(meta.timetableStartDate)} –{' '}
                    {formatGtfsDate(meta.timetableEndDate)}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-slate-700">Route geometry: </dt>
                  <dd className="inline">
                    {meta.counts.variantsWithPublishedGeometry} published
                    {meta.counts.variantsMissingGeometry > 0
                      ? ` · ${meta.counts.variantsMissingGeometry} missing`
                      : ' · 0 missing'}
                    {meta.usedTxcFallback ? ' (TransXChange fallback used)' : ' (GTFS shapes.txt)'}
                  </dd>
                </div>
              </dl>
            )}

            <button
              type="button"
              disabled={importBusy}
              onClick={handleRunOfficialRefresh}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-sky-300 bg-sky-50 px-2 py-1.5 text-[10.5px] font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-3 w-3 ${importBusy ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{importBusy ? 'Refreshing feeds…' : 'Refresh from official TfGM & NaPTAN'}</span>
            </button>

            <div className="border-t border-slate-100 pt-2 space-y-1.5">
              <div className="font-semibold text-slate-700">
                Or import downloaded ZIP / NaPTAN files locally
              </div>
              <div className="space-y-1">
                <label className="block">
                  <span className="text-[9.5px] font-medium text-slate-600">
                    TfGM GTFS ZIP (required)
                  </span>
                  <input
                    type="file"
                    accept=".zip"
                    onChange={(e) => setGtfsFile(e.target.files?.[0] ?? null)}
                    className="mt-0.5 block w-full text-[10px] text-slate-700 file:mr-2 file:rounded file:border file:border-slate-300 file:bg-slate-50 file:px-1.5 file:py-0.5 file:text-[10px] file:font-semibold"
                  />
                </label>
                <label className="block">
                  <span className="text-[9.5px] font-medium text-slate-600">
                    TfGM TransXChange ZIP (optional geometry fallback)
                  </span>
                  <input
                    type="file"
                    accept=".zip"
                    onChange={(e) => setTxcFile(e.target.files?.[0] ?? null)}
                    className="mt-0.5 block w-full text-[10px] text-slate-700 file:mr-2 file:rounded file:border file:border-slate-300 file:bg-slate-50 file:px-1.5 file:py-0.5 file:text-[10px] file:font-semibold"
                  />
                </label>
                <label className="block">
                  <span className="text-[9.5px] font-medium text-slate-600">
                    DfT NaPTAN CSV (optional stop cross-check)
                  </span>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => setNaptanFile(e.target.files?.[0] ?? null)}
                    className="mt-0.5 block w-full text-[10px] text-slate-700 file:mr-2 file:rounded file:border file:border-slate-300 file:bg-slate-50 file:px-1.5 file:py-0.5 file:text-[10px] file:font-semibold"
                  />
                </label>
              </div>
              <button
                type="button"
                disabled={importBusy || !gtfsFile}
                onClick={handleRunLocalImport}
                className="flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <Upload className="h-3 w-3" aria-hidden="true" />
                <span>{importBusy ? 'Importing…' : 'Import local files'}</span>
              </button>
            </div>

            {importNotice && (
              <div
                className={`rounded border px-2 py-1 text-[10px] ${
                  importNotice.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-300 bg-amber-50 text-amber-950'
                }`}
              >
                {importNotice.text}
              </div>
            )}

            {meta && (
              <div className="flex flex-wrap gap-x-2.5 gap-y-1 pt-1 text-[9.5px]">
                <a
                  href={meta.gtfsSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-sky-800 hover:underline"
                >
                  <span>TfGM GTFS</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
                <a
                  href={meta.txcSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-sky-800 hover:underline"
                >
                  <span>TfGM TransXChange</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
                <a
                  href={meta.naptanSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-sky-800 hover:underline"
                >
                  <span>DfT NaPTAN</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

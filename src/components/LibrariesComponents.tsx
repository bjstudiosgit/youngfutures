import React, { useEffect, useRef } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  BookOpen,
  Clock,
  ExternalLink,
  Sparkles,
  Accessibility,
} from 'lucide-react';
import { MapOverlayMarker } from './MapOverlayMarker';
import {
  LIBRARY_FILTER_OPTIONS,
  OLDHAM_LIBRARIES_DATA,
  type LibraryFilterMode,
  type OldhamLibraryBranch,
} from '../data/oldhamLibrariesData';

/**
 * Filter controls for the Oldham Libraries layer inside the Layers panel accordion.
 */
export const LibrariesFilterControls: React.FC<{
  filterMode: LibraryFilterMode;
  onChangeFilterMode: (next: LibraryFilterMode) => void;
  showCatchment: boolean;
  onToggleShowCatchment: (next: boolean) => void;
  filteredCount: number;
}> = ({
  filterMode,
  onChangeFilterMode,
  showCatchment,
  onToggleShowCatchment,
  filteredCount,
}) => {
  return (
    <div className="space-y-2.5 pt-2 pb-1 text-[11px]">
      <div>
        <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          <span>Filter branches</span>
          <span className="font-mono normal-case text-indigo-700">
            {filteredCount} of {OLDHAM_LIBRARIES_DATA.totalBranches}
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {LIBRARY_FILTER_OPTIONS.map((opt) => {
            const active = filterMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeFilterMode(opt.id)}
                className={`rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50/70 px-2 py-1.5 cursor-pointer">
        <span className="text-[10.5px] font-medium text-slate-700">
          800 m walking catchment rings (~10 min walk)
        </span>
        <input
          type="checkbox"
          checked={showCatchment}
          onChange={(e) => onToggleShowCatchment(e.target.checked)}
          className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-700 focus:ring-indigo-600"
        />
      </label>

      <div className="rounded-md bg-amber-50/80 border border-amber-200/80 px-2 py-1.5 text-[10px] text-amber-950 leading-snug">
        <strong>Service notice:</strong> Royton Library (OL2 6QG) is temporarily closed for works;
        pop-up service open at <strong>Downey House (OL2 5JS)</strong> Mon 9am–5pm &amp; Sat
        9.30am–1pm. Delph Library (OL3 5JG) has steps to entrance.
      </div>
    </div>
  );
};

/**
 * Compact legend for the Libraries layer.
 */
export const LibrariesLegend: React.FC<{
  filteredCount: number;
  showCatchment: boolean;
}> = ({ filteredCount, showCatchment }) => {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/75 p-2 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-bold text-slate-900">
          Oldham Libraries ({filteredCount} shown)
        </div>
        <span className="text-[9.5px] font-medium text-slate-500">HLA · Dec 2026</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-700">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-800 ring-1 ring-white" />
          Central Library (1)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600 ring-1 ring-white" />
          District Hub (5)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500 ring-1 ring-white" />
          Community Branch (5)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500 ring-1 ring-white" />
          Temp Relocated (1)
        </span>
      </div>
      {showCatchment && (
        <div className="flex items-center gap-1.5 text-[9.5px] text-indigo-900">
          <span className="h-2.5 w-2.5 rounded-full border border-indigo-600 bg-indigo-500/15" />
          <span>800 m straight-line walking guide (~10 min walk)</span>
        </div>
      )}
    </div>
  );
};

/**
 * Detail card shown in the Data & Filters panel for Oldham Libraries (borough-wide or filtered to selected ward/district).
 */
export const LibrariesDetailCard: React.FC<{
  branches: OldhamLibraryBranch[];
  selectedWardCode: string;
  selectedWardName?: string;
  selectedDistrict: string;
  selectedLibraryId: string;
  onFocusLibrary: (branch: OldhamLibraryBranch) => void;
}> = ({
  branches,
  selectedWardCode,
  selectedWardName,
  selectedDistrict,
  selectedLibraryId,
  onFocusLibrary,
}) => {
  const all = OLDHAM_LIBRARIES_DATA.branches;
  const areaBranches = selectedWardCode
    ? branches.filter((b) => b.wardCode === selectedWardCode)
    : selectedDistrict
      ? branches.filter((b) => b.district === selectedDistrict)
      : branches;

  const wardsWithBranch = new Set(all.map((b) => b.wardCode)).size;
  const eveningCount = all.filter((b) => b.openWeekdayEvening).length;
  const youthClubCount = all.filter((b) => b.hasYouthClub).length;
  const stepFreeCount = all.filter((b) => b.accessStatus === 'step_free').length;

  const areaHeading = selectedWardCode
    ? `${selectedWardName || 'Selected ward'}`
    : selectedDistrict
      ? `${selectedDistrict} District`
      : 'Oldham Borough';

  return (
    <div className="rounded-lg border border-indigo-200/80 bg-white p-2.5 space-y-2.5 text-[11px] shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-indigo-700" aria-hidden="true" />
            <h4 className="truncate text-[12px] font-bold text-slate-900">
              Oldham Libraries · {areaHeading}
            </h4>
          </div>
          <p className="mt-0.5 text-[10px] text-slate-500">
            Central Library + 11 district/community branches · Verified HLA Dec 2026
          </p>
        </div>
        <a
          href={OLDHAM_LIBRARIES_DATA.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-indigo-700 hover:underline"
        >
          <span>HLA</span>
          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
        </a>
      </div>

      {/* Key borough metrics strip */}
      <div className="grid grid-cols-4 gap-1.5 rounded-md bg-slate-50 p-1.5 text-center">
        <div>
          <div className="font-mono text-[13px] font-bold text-indigo-900">12</div>
          <div className="text-[9px] text-slate-500 leading-tight">Branches ({wardsWithBranch}/20 wards)</div>
        </div>
        <div>
          <div className="font-mono text-[13px] font-bold text-emerald-800">{eveningCount}/12</div>
          <div className="text-[9px] text-slate-500 leading-tight">Evening 7pm+</div>
        </div>
        <div>
          <div className="font-mono text-[13px] font-bold text-blue-800">{youthClubCount}/12</div>
          <div className="text-[9px] text-slate-500 leading-tight">Youth clubs</div>
        </div>
        <div>
          <div className="font-mono text-[13px] font-bold text-teal-800">{stepFreeCount}/12</div>
          <div className="text-[9px] text-slate-500 leading-tight">Step-free</div>
        </div>
      </div>

      {/* Selected area notice if ward has 0 branches */}
      {(selectedWardCode || selectedDistrict) && areaBranches.length === 0 && (
        <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-[10.5px] text-slate-700">
          No library branch is located inside <strong>{areaHeading}</strong> under current filters.
          Toggle <strong>800 m walking rings</strong> to inspect nearest neighbouring branches.
        </div>
      )}

      {/* Branch directory cards */}
      <div className="max-h-72 space-y-1.5 overflow-y-auto pr-0.5">
        {(areaBranches.length > 0 ? areaBranches : branches).map((b) => {
          const isSelected = selectedLibraryId === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onFocusLibrary(b)}
              className={`w-full rounded-md border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-300'
                  : 'border-slate-200/90 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-slate-900 leading-tight">
                    {b.name}
                  </div>
                  <div className="mt-0.5 text-[9.5px] text-slate-500">
                    {b.address}, <span className="font-mono font-semibold text-slate-700">{b.postcode}</span> · {b.wardName}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                    b.status === 'temp_relocated'
                      ? 'bg-amber-100 text-amber-900'
                      : b.tier === 'central'
                        ? 'bg-indigo-100 text-indigo-900'
                        : b.tier === 'hub_branch'
                          ? 'bg-blue-100 text-blue-900'
                          : 'bg-sky-100 text-sky-900'
                  }`}
                >
                  {b.status === 'temp_relocated'
                    ? 'Temp site'
                    : `${b.weeklyHours}h/wk`}
                </span>
              </div>

              <div className="mt-1 flex items-start gap-1 text-[9.5px] text-slate-700">
                <Clock className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                <span>{b.openingHoursSummary}</span>
              </div>

              <div className="mt-0.5 flex items-start gap-1 text-[9.5px]">
                {b.accessStatus === 'steps_only' ? (
                  <>
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" aria-hidden="true" />
                    <span className="font-medium text-amber-800">{b.accessibilityNote}</span>
                  </>
                ) : (
                  <>
                    <Accessibility className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span className="text-slate-600">{b.accessibilityNote}</span>
                  </>
                )}
              </div>

              {b.statusNote && (
                <div className="mt-1 rounded bg-amber-50 px-1.5 py-1 text-[9.5px] text-amber-900">
                  {b.statusNote}
                </div>
              )}

              <div className="mt-1 flex flex-wrap gap-1">
                {b.hasYouthClub && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-900">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    Youth club
                  </span>
                )}
                {b.youthActivities.slice(0, 2).map((act) => (
                  <span
                    key={act}
                    className="rounded bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-700 ring-1 ring-slate-200"
                  >
                    {act}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Renders 800m Google Maps circles around visible library branches when catchment mode is toggled on.
 */
const LibraryCatchmentCircles: React.FC<{
  branches: OldhamLibraryBranch[];
  visible: boolean;
}> = ({ branches, visible }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const circlesRef = useRef<google.maps.Circle[]>([]);

  useEffect(() => {
    for (const c of circlesRef.current) c.setMap(null);
    circlesRef.current = [];
    if (!map || !mapsLib || !visible) return;

    circlesRef.current = branches.map(
      (b) =>
        new mapsLib.Circle({
          map,
          center: { lat: b.lat, lng: b.lng },
          radius: 800,
          clickable: false,
          strokeColor: b.status === 'temp_relocated' ? '#d97706' : '#4338ca',
          strokeOpacity: 0.65,
          strokeWeight: 1.3,
          fillColor: b.status === 'temp_relocated' ? '#f59e0b' : '#4f46e5',
          fillOpacity: 0.1,
          zIndex: 8,
        })
    );

    return () => {
      for (const c of circlesRef.current) c.setMap(null);
      circlesRef.current = [];
    };
  }, [map, mapsLib, branches, visible]);

  return null;
};

/**
 * Renders interactive map pins for all filtered Oldham Libraries branches.
 */
export const LibrariesOverlay: React.FC<{
  visible: boolean;
  branches: OldhamLibraryBranch[];
  showCatchment: boolean;
  selectedLibraryId: string;
  hoveredLibraryId: string | null;
  onHoverLibrary: (branch: OldhamLibraryBranch | null) => void;
  onSelectLibrary: (branch: OldhamLibraryBranch) => void;
}> = ({
  visible,
  branches,
  showCatchment,
  selectedLibraryId,
  hoveredLibraryId,
  onHoverLibrary,
  onSelectLibrary,
}) => {
  if (!visible) return null;

  return (
    <>
      <LibraryCatchmentCircles branches={branches} visible={showCatchment} />
      {branches.map((branch) => {
        const isSelected = selectedLibraryId === branch.id;
        const isHovered = hoveredLibraryId === branch.id;
        const pinBg =
          branch.status === 'temp_relocated'
            ? 'bg-amber-500'
            : branch.tier === 'central'
              ? 'bg-indigo-800'
              : branch.tier === 'hub_branch'
                ? 'bg-blue-600'
                : 'bg-sky-500';
        const baseSize = branch.tier === 'central' ? 'h-7 w-7' : 'h-6 w-6';

        return (
          <MapOverlayMarker
            key={branch.id}
            position={{ lat: branch.lat, lng: branch.lng }}
            zIndex={isSelected ? 70 : isHovered ? 60 : branch.tier === 'central' ? 38 : 32}
            anchor="center"
          >
            <button
              type="button"
              aria-label={`${branch.name} (${branch.postcode})`}
              onMouseEnter={() => onHoverLibrary(branch)}
              onMouseLeave={() => onHoverLibrary(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectLibrary(branch);
              }}
              className={`relative flex items-center justify-center rounded-full border-2 border-white text-white shadow-md transition-transform cursor-pointer ${pinBg} ${baseSize} ${
                isSelected
                  ? 'scale-115 ring-2 ring-slate-900'
                  : isHovered
                    ? 'scale-110'
                    : 'hover:scale-110'
              }`}
            >
              <BookOpen className={branch.tier === 'central' ? 'h-3.5 w-3.5' : 'h-3 w-3'} aria-hidden="true" />
              {branch.accessStatus === 'steps_only' && (
                <span
                  title="Steps to main entrance"
                  className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-amber-400 text-[8px] font-bold text-slate-950 ring-1 ring-white"
                >
                  !
                </span>
              )}
            </button>
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Info,
  Landmark,
  MapPin,
  Search,
  UserCheck,
} from 'lucide-react';
import {
  FAITH_BUILDINGS_PACK_META,
  FAITH_HISTORICAL_DISTRICT_ORDER,
  FAITH_HISTORICAL_DISTRICT_SUMMARIES,
  filterFaithBuildings,
  type FaithCategoryId,
  type FaithHistoricalDistrictId,
  type FaithHistoricalDistrictSummary,
} from '../lib/faithBuildingsMetrics';
import { MapOverlayMarker } from './MapOverlayMarker';

export const FaithBuildingsOverlay: React.FC<{
  visible: boolean;
  showBadges: boolean;
  category: FaithCategoryId;
  selectedHistoricalDistrict: FaithHistoricalDistrictId | 'all';
  onSelectHistoricalDistrict: (summary: FaithHistoricalDistrictSummary) => void;
  onHoverHistoricalDistrict: (summary: FaithHistoricalDistrictSummary | null) => void;
}> = ({
  visible,
  showBadges,
  category,
  selectedHistoricalDistrict,
  onSelectHistoricalDistrict,
  onHoverHistoricalDistrict,
}) => {
  if (!visible || !showBadges) return null;

  return (
    <>
      {FAITH_HISTORICAL_DISTRICT_SUMMARIES.map((summary) => {
        const countForCat =
          category === 'all'
            ? summary.totalCount
            : category === 'Christian'
              ? summary.christianCount
              : category === 'Muslim'
                ? summary.muslimCount
                : summary.hinduCount;

        if (countForCat === 0) return null;

        const isSelected = selectedHistoricalDistrict === summary.historicalDistrict;

        return (
          <MapOverlayMarker
            key={`faith-hd-${summary.historicalDistrict}`}
            position={summary.anchorPosition}
            anchor="center"
            zIndex={isSelected ? 83 : 68}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHistoricalDistrict(summary);
              }}
              onMouseEnter={() => onHoverHistoricalDistrict(summary)}
              onMouseLeave={() => onHoverHistoricalDistrict(null)}
              aria-label={`${summary.historicalDistrict} (2010 historical district): ${countForCat} faith building leads`}
              className={`pointer-events-auto flex items-center gap-1 rounded-full border-2 border-white px-2 py-1 text-[10px] font-bold shadow-md transition-transform hover:scale-105 cursor-pointer ${
                isSelected
                  ? 'bg-slate-950 text-white ring-2 ring-amber-400'
                  : 'bg-amber-800 text-white'
              }`}
            >
              <Landmark className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="max-w-[142px] truncate tabular-nums">
                {summary.shortLabel.replace(' (2010)', '')} · {countForCat}
              </span>
            </button>
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

export const FaithBuildingsFilterControls: React.FC<{
  category: FaithCategoryId;
  onChangeCategory: (next: FaithCategoryId) => void;
  historicalDistrict: FaithHistoricalDistrictId | 'all';
  onChangeHistoricalDistrict: (next: FaithHistoricalDistrictId | 'all') => void;
  showBadges: boolean;
  onToggleShowBadges: (next: boolean) => void;
}> = ({
  category,
  onChangeCategory,
  historicalDistrict,
  onChangeHistoricalDistrict,
  showBadges,
  onToggleShowBadges,
}) => {
  return (
    <div className="space-y-2">
      <div className="rounded-md border border-amber-200/90 bg-amber-50/75 px-2 py-1.5 text-[10px] leading-snug text-amber-950">
        <div className="flex items-center gap-1 font-bold uppercase tracking-wide text-[9.5px] text-amber-800">
          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{FAITH_BUILDINGS_PACK_META.statusLabel}</span>
        </div>
        <p className="mt-0.5 text-amber-950/90">
          {FAITH_BUILDINGS_PACK_META.totalRecords} historical leads from the{' '}
          <strong>2010-09 Oldham Infrastructure Study (pp. 72–75)</strong>. Current use &amp; street postcodes are unverified.
        </p>
      </div>

      {/* Faith category filter */}
      <div className="space-y-1">
        <div className="text-[10.5px] font-semibold text-slate-700">
          Faith category in 2010 council table
        </div>
        <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-0.5">
          {(
            [
              { id: 'all', label: 'All (148)' },
              { id: 'Christian', label: 'Christ. (112)' },
              { id: 'Muslim', label: 'Muslim (34)' },
              { id: 'Hindu', label: 'Hindu (2)' },
            ] as const
          ).map((opt) => {
            const active = category === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeCategory(opt.id)}
                className={`rounded-md px-1 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-amber-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Historical district filter */}
      <div className="space-y-1">
        <label
          htmlFor="faith-hist-district-select"
          className="block text-[10.5px] font-semibold text-slate-700"
        >
          Historical district (2010 table)
        </label>
        <select
          id="faith-hist-district-select"
          value={historicalDistrict}
          onChange={(e) =>
            onChangeHistoricalDistrict(e.target.value as FaithHistoricalDistrictId | 'all')
          }
          className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 focus:border-amber-700 focus:outline-none"
        >
          <option value="all">All 6 historical districts (148 leads)</option>
          {FAITH_HISTORICAL_DISTRICT_SUMMARIES.map((s) => (
            <option key={s.historicalDistrict} value={s.historicalDistrict}>
              {s.historicalDistrict} ({s.totalCount} leads)
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="faith-badges-toggle"
          className="text-[10.5px] font-semibold text-slate-700 cursor-pointer"
        >
          Show 2010 historical district count badges
        </label>
        <input
          id="faith-badges-toggle"
          type="checkbox"
          checked={showBadges}
          onChange={(e) => onToggleShowBadges(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-amber-800 focus:ring-amber-700 cursor-pointer"
        />
      </div>
    </div>
  );
};

export const FaithBuildingsLegend: React.FC<{
  category: FaithCategoryId;
  filteredCount: number;
}> = ({ category, filteredCount }) => (
  <div className="space-y-1.5">
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-slate-700 leading-snug">
        <span className="truncate">
          Faith buildings ({filteredCount}/{FAITH_BUILDINGS_PACK_META.totalRecords})
        </span>
        <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-900">
          2010 Lead
        </span>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600 tabular-nums">
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full border border-white bg-amber-800 shadow-xs" />
        <span>2010 historical district total badge</span>
      </span>
      <span className="font-mono text-amber-950 font-semibold">
        {category === 'all' ? '112 Christian · 34 Muslim · 2 Hindu' : `${category} filter active`}
      </span>
    </div>

    <p className="text-[9.5px] leading-snug text-slate-500">
      Source: Oldham Infrastructure Study (Sep 2010, pp. 72–75). Unverified street addresses are not plotted as individual pins.
    </p>
  </div>
);

export const FaithBuildingsDetailCard: React.FC<{
  category: FaithCategoryId;
  onChangeCategory: (next: FaithCategoryId) => void;
  historicalDistrict: FaithHistoricalDistrictId | 'all';
  onChangeHistoricalDistrict: (next: FaithHistoricalDistrictId | 'all') => void;
  onFocusHistoricalDistrict: (summary: FaithHistoricalDistrictSummary) => void;
  onHoverHistoricalDistrict?: (summary: FaithHistoricalDistrictSummary | null) => void;
}> = ({
  category,
  onChangeCategory,
  historicalDistrict,
  onChangeHistoricalDistrict,
  onFocusHistoricalDistrict,
  onHoverHistoricalDistrict,
}) => {
  const [search, setSearch] = useState('');
  const [directoryOpen, setDirectoryOpen] = useState(true);

  const filteredRecords = filterFaithBuildings({
    category,
    historicalDistrict,
    search,
  });

  return (
    <div className="rounded-lg border border-amber-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-900">
            <Landmark className="h-3.5 w-3.5 shrink-0 text-amber-800" aria-hidden="true" />
            <span className="truncate">Faith buildings (FB-001 to FB-148)</span>
          </div>
          <div className="text-[10px] text-slate-500">
            Oldham Infrastructure Study ({FAITH_BUILDINGS_PACK_META.sourceDate}) ·{' '}
            {FAITH_BUILDINGS_PACK_META.printedPages}
          </div>
        </div>
        <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-900">
          {FAITH_BUILDINGS_PACK_META.shortBadge}
        </span>
      </div>

      {/* Validation status banner */}
      <div className="rounded-md border border-amber-200 bg-amber-50/75 px-2 py-1.5 text-[9.5px] leading-snug text-amber-950">
        <div className="flex items-start gap-1">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            <strong>Validation status:</strong> {FAITH_BUILDINGS_PACK_META.validationCaveat}
          </span>
        </div>
      </div>

      {/* Category summary tiles */}
      <div className="grid grid-cols-4 gap-1 text-[10px]">
        {(
          [
            {
              id: 'all',
              label: 'Total leads',
              count: FAITH_BUILDINGS_PACK_META.totalRecords,
              sub: 'pp. 72–75',
            },
            {
              id: 'Christian',
              label: 'Christian',
              count: FAITH_BUILDINGS_PACK_META.christianTotal,
              sub: 'FB-001–112',
            },
            {
              id: 'Muslim',
              label: 'Muslim',
              count: FAITH_BUILDINGS_PACK_META.muslimTotal,
              sub: 'FB-115–148',
            },
            {
              id: 'Hindu',
              label: 'Hindu',
              count: FAITH_BUILDINGS_PACK_META.hinduTotal,
              sub: 'FB-113–114',
            },
          ] as const
        ).map((tile) => {
          const active = category === tile.id;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onChangeCategory(tile.id)}
              className={`rounded border px-1.5 py-1.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-amber-400 bg-amber-50/80'
                  : 'border-slate-100 bg-slate-50 hover:bg-amber-50/40'
              }`}
            >
              <div className="text-[9px] text-slate-600 truncate">{tile.label}</div>
              <div className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                {tile.count}
              </div>
              <div className="text-[8.5px] text-slate-500 truncate">{tile.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Breakdown by 2010 Historical District */}
      <div className="border-t border-slate-100 pt-2 space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
          <span>By 2010 historical district (6 areas)</span>
          {historicalDistrict !== 'all' && (
            <button
              type="button"
              onClick={() => onChangeHistoricalDistrict('all')}
              className="text-[9.5px] font-semibold text-amber-800 hover:underline cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>

        <div className="space-y-1">
          {FAITH_HISTORICAL_DISTRICT_SUMMARIES.map((s) => {
            const isSelected = historicalDistrict === s.historicalDistrict;
            const barPct = Math.round((s.totalCount / 44) * 100);
            return (
              <button
                key={s.historicalDistrict}
                type="button"
                onClick={() => {
                  onChangeHistoricalDistrict(isSelected ? 'all' : s.historicalDistrict);
                  onFocusHistoricalDistrict(s);
                }}
                onMouseEnter={() => onHoverHistoricalDistrict?.(s)}
                onMouseLeave={() => onHoverHistoricalDistrict?.(null)}
                className={`w-full rounded border px-2 py-1.5 text-left text-[10px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-amber-400 bg-amber-50/80'
                    : 'border-slate-100 bg-slate-50/70 hover:bg-amber-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 truncate">
                    {s.historicalDistrict}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] font-bold text-amber-950 tabular-nums">
                    {s.totalCount} leads
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-[9px] text-slate-500 tabular-nums">
                  <span>
                    {s.christianCount} Christian
                    {s.muslimCount > 0 ? ` · ${s.muslimCount} Muslim` : ''}
                    {s.hinduCount > 0 ? ` · ${s.hinduCount} Hindu` : ''}
                  </span>
                  <span>{s.printedPages}</span>
                </div>
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-200/75">
                  <div
                    className="h-full rounded-full bg-amber-700"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Searchable 148-record council table directory */}
      <div className="border-t border-slate-100 pt-2 space-y-1.5">
        <button
          type="button"
          aria-expanded={directoryOpen}
          onClick={() => setDirectoryOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-amber-900 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {directoryOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>
              Council table records ({filteredRecords.length} of{' '}
              {FAITH_BUILDINGS_PACK_META.totalRecords})
            </span>
          </span>
          <Building2 className="h-3 w-3 text-amber-800" aria-hidden="true" />
        </button>

        {directoryOpen && (
          <div className="space-y-1.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search FB-001–148 by name, ID or district…"
                aria-label="Search 148 historical faith building records"
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-1 pl-6.5 pr-2 text-[10px] text-slate-800 placeholder:text-slate-400 focus:border-amber-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 rounded border border-slate-100">
              {filteredRecords.map((rec) => (
                <div
                  key={rec.recordId}
                  className="px-2 py-1.5 text-[9.5px] hover:bg-slate-50/90"
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] font-bold text-amber-900">
                        {rec.recordId}
                      </span>{' '}
                      <span className="font-semibold text-slate-900">{rec.name}</span>
                    </div>
                    <span
                      className={`shrink-0 rounded px-1 py-0.5 text-[8.5px] font-bold ${
                        rec.faithCategory === 'Christian'
                          ? 'bg-sky-50 text-sky-900 border border-sky-200'
                          : rec.faithCategory === 'Muslim'
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                            : 'bg-amber-50 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {rec.faithCategory}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-[9px] text-slate-500">
                    <span className="truncate">
                      {rec.rawHistoricalDistrict} · {rec.sourceDate} · p.{rec.printedPage}
                    </span>
                    <a
                      href={rec.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-amber-800 hover:underline"
                    >
                      <span>PDF p.{rec.printedPage}</span>
                      <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
              {filteredRecords.length === 0 && (
                <div className="px-2 py-3 text-center text-[10px] text-slate-500">
                  No faith building leads match the current filter.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Source & Next step footer */}
      <div className="border-t border-slate-100 pt-1.5 space-y-1 text-[9.5px] leading-snug text-slate-500">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-slate-700">
            Source: {FAITH_BUILDINGS_PACK_META.sourceTitle}
          </span>
          <a
            href={FAITH_BUILDINGS_PACK_META.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline"
          >
            <span>Open PDF (pp. 72–75)</span>
            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
        </div>
        <div className="flex items-start gap-1 text-slate-700">
          <UserCheck className="mt-0.5 h-3 w-3 shrink-0 text-amber-800" aria-hidden="true" />
          <span>
            <strong>Verification route:</strong> {FAITH_BUILDINGS_PACK_META.outstandingRequirement}
          </span>
        </div>
      </div>
    </div>
  );
};

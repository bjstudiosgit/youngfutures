import React, { useMemo, useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Landmark,
  MapPin,
  Search,
} from 'lucide-react';
import {
  FAITH_HISTORICAL_DISTRICT_ORDER,
  type FaithCategoryId,
  type FaithHistoricalDistrictId,
  type FaithHistoricalDistrictSummary,
} from '../lib/faithBuildingsMetrics';
import {
  MAPPED_FAITH_BUILDINGS,
  MAPPED_FAITH_BUILDINGS_SUMMARY,
  type MappedFaithBuilding,
} from '../data/oldhamFaithBuildingsData';
import { MapOverlayMarker } from './MapOverlayMarker';

export const FAITH_CATEGORY_STYLES: Record<
  MappedFaithBuilding['faithCategory'],
  { bgClass: string; badgeClass: string; hex: string; label: string }
> = {
  Christian: {
    bgClass: 'bg-amber-700',
    badgeClass: 'bg-amber-50 text-amber-900 border border-amber-200',
    hex: '#b45309',
    label: 'Christian',
  },
  Muslim: {
    bgClass: 'bg-teal-700',
    badgeClass: 'bg-teal-50 text-teal-900 border border-teal-200',
    hex: '#0f766e',
    label: 'Muslim',
  },
  Hindu: {
    bgClass: 'bg-violet-700',
    badgeClass: 'bg-violet-50 text-violet-900 border border-violet-200',
    hex: '#7c3aed',
    label: 'Hindu',
  },
};

export function filterMappedFaithBuildings(params: {
  category: FaithCategoryId;
  historicalDistrict: FaithHistoricalDistrictId | 'all';
  search?: string;
}): readonly MappedFaithBuilding[] {
  const q = (params.search ?? '').trim().toLowerCase();
  return MAPPED_FAITH_BUILDINGS.filter((site) => {
    if (params.category !== 'all' && site.faithCategory !== params.category) return false;
    if (
      params.historicalDistrict !== 'all' &&
      site.historicalDistrict !== params.historicalDistrict
    ) {
      return false;
    }
    if (q) {
      const hay = [
        site.name,
        site.faithCategory,
        site.denomination ?? '',
        site.road ?? '',
        site.suburb ?? '',
        site.postcode ?? '',
        site.wardName,
        site.district,
        site.historicalDistrict,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export const FaithBuildingsOverlay: React.FC<{
  visible: boolean;
  showBadges?: boolean;
  category: FaithCategoryId;
  selectedHistoricalDistrict: FaithHistoricalDistrictId | 'all';
  selectedSiteId?: string | null;
  hoveredSiteId?: string | null;
  onSelectSite?: (site: MappedFaithBuilding) => void;
  onHoverSite?: (site: MappedFaithBuilding | null) => void;
  onSelectHistoricalDistrict?: (summary: FaithHistoricalDistrictSummary) => void;
  onHoverHistoricalDistrict?: (summary: FaithHistoricalDistrictSummary | null) => void;
}> = ({
  visible,
  category,
  selectedHistoricalDistrict,
  selectedSiteId,
  hoveredSiteId,
  onSelectSite,
  onHoverSite,
}) => {
  const filteredSites = useMemo(
    () =>
      visible
        ? filterMappedFaithBuildings({
            category,
            historicalDistrict: selectedHistoricalDistrict,
          })
        : [],
    [visible, category, selectedHistoricalDistrict]
  );

  if (!visible || filteredSites.length === 0) return null;

  return (
    <>
      {filteredSites.map((site) => {
        const style = FAITH_CATEGORY_STYLES[site.faithCategory];
        const isSelected = selectedSiteId === site.id;
        const isHovered = hoveredSiteId === site.id;
        const isActive = isSelected || isHovered;

        return (
          <MapOverlayMarker
            key={site.id}
            position={{ lat: site.lat, lng: site.lng }}
            anchor="center"
            zIndex={isSelected ? 88 : isHovered ? 84 : 66}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectSite?.(site);
              }}
              onMouseEnter={() => onHoverSite?.(site)}
              onMouseLeave={() => onHoverSite?.(null)}
              aria-label={`${site.name} (${site.faithCategory}, ${site.wardName})`}
              title={`${site.name} · ${site.faithCategory}${site.postcode ? ` · ${site.postcode}` : ''}`}
              className={`pointer-events-auto flex items-center justify-center rounded-full border-[1.5px] border-white text-white shadow-sm transition-transform cursor-pointer ${
                style.bgClass
              } ${
                isActive
                  ? 'h-7 w-7 scale-110 ring-2 ring-slate-900/80 shadow-md'
                  : 'h-5.5 w-5.5 hover:scale-115'
              }`}
            >
              <Landmark className={isActive ? 'h-3.5 w-3.5' : 'h-3 w-3'} aria-hidden="true" />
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
  showBadges?: boolean;
  onToggleShowBadges?: (next: boolean) => void;
}> = ({
  category,
  onChangeCategory,
  historicalDistrict,
  onChangeHistoricalDistrict,
}) => {
  const areaCounts = useMemo(() => {
    const map = new Map<FaithHistoricalDistrictId, number>();
    for (const hd of FAITH_HISTORICAL_DISTRICT_ORDER) map.set(hd, 0);
    for (const site of MAPPED_FAITH_BUILDINGS) {
      map.set(site.historicalDistrict, (map.get(site.historicalDistrict) ?? 0) + 1);
    }
    return map;
  }, []);

  return (
    <div className="space-y-2">
      {/* Faith category filter */}
      <div className="space-y-1">
        <div className="text-[10.5px] font-semibold text-slate-700">
          Faith category
        </div>
        <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-0.5">
          {(
            [
              { id: 'all', label: `All (${MAPPED_FAITH_BUILDINGS_SUMMARY.total})` },
              { id: 'Christian', label: `Christ. (${MAPPED_FAITH_BUILDINGS_SUMMARY.christian})` },
              { id: 'Muslim', label: `Muslim (${MAPPED_FAITH_BUILDINGS_SUMMARY.muslim})` },
              { id: 'Hindu', label: `Hindu (${MAPPED_FAITH_BUILDINGS_SUMMARY.hindu})` },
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

      {/* Area filter */}
      <div className="space-y-1">
        <label
          htmlFor="faith-hist-district-select"
          className="block text-[10.5px] font-semibold text-slate-700"
        >
          Area
        </label>
        <select
          id="faith-hist-district-select"
          value={historicalDistrict}
          onChange={(e) =>
            onChangeHistoricalDistrict(e.target.value as FaithHistoricalDistrictId | 'all')
          }
          className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 focus:border-amber-700 focus:outline-none"
        >
          <option value="all">All Oldham ({MAPPED_FAITH_BUILDINGS_SUMMARY.total} venues)</option>
          {FAITH_HISTORICAL_DISTRICT_ORDER.map((hd) => (
            <option key={hd} value={hd}>
              {hd} ({areaCounts.get(hd) ?? 0})
            </option>
          ))}
        </select>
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
          Faith buildings ({filteredCount}/{MAPPED_FAITH_BUILDINGS_SUMMARY.total})
        </span>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600 tabular-nums">
      {(category === 'all' || category === 'Christian') && (
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full border border-white bg-amber-700 shadow-xs" />
          <span>Christian ({MAPPED_FAITH_BUILDINGS_SUMMARY.christian})</span>
        </span>
      )}
      {(category === 'all' || category === 'Muslim') && (
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full border border-white bg-teal-700 shadow-xs" />
          <span>Muslim ({MAPPED_FAITH_BUILDINGS_SUMMARY.muslim})</span>
        </span>
      )}
      {(category === 'all' || category === 'Hindu') && (
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full border border-white bg-violet-700 shadow-xs" />
          <span>Hindu ({MAPPED_FAITH_BUILDINGS_SUMMARY.hindu})</span>
        </span>
      )}
    </div>

    <p className="text-[9.5px] leading-snug text-slate-500">
      Source: OpenStreetMap places of worship clipped to official ONS Oldham ward boundaries.
    </p>
  </div>
);

export const FaithBuildingsDetailCard: React.FC<{
  category: FaithCategoryId;
  onChangeCategory: (next: FaithCategoryId) => void;
  historicalDistrict: FaithHistoricalDistrictId | 'all';
  onChangeHistoricalDistrict: (next: FaithHistoricalDistrictId | 'all') => void;
  selectedSiteId?: string | null;
  onFocusSite?: (site: MappedFaithBuilding) => void;
  onHoverSite?: (site: MappedFaithBuilding | null) => void;
  onFocusHistoricalDistrict?: (summary: FaithHistoricalDistrictSummary) => void;
  onHoverHistoricalDistrict?: (summary: FaithHistoricalDistrictSummary | null) => void;
}> = ({
  category,
  onChangeCategory,
  historicalDistrict,
  onChangeHistoricalDistrict,
  selectedSiteId,
  onFocusSite,
  onHoverSite,
}) => {
  const [search, setSearch] = useState('');
  const [directoryOpen, setDirectoryOpen] = useState(true);

  const filteredSites = useMemo(
    () =>
      filterMappedFaithBuildings({
        category,
        historicalDistrict,
        search,
      }),
    [category, historicalDistrict, search]
  );

  const areaSummaries = useMemo(() => {
    return FAITH_HISTORICAL_DISTRICT_ORDER.map((hd) => {
      const sites = MAPPED_FAITH_BUILDINGS.filter((s) => s.historicalDistrict === hd);
      return {
        historicalDistrict: hd,
        totalCount: sites.length,
        christianCount: sites.filter((s) => s.faithCategory === 'Christian').length,
        muslimCount: sites.filter((s) => s.faithCategory === 'Muslim').length,
        hinduCount: sites.filter((s) => s.faithCategory === 'Hindu').length,
      };
    });
  }, []);

  const maxAreaCount = Math.max(1, ...areaSummaries.map((a) => a.totalCount));

  return (
    <div className="rounded-lg border border-amber-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-900">
            <Landmark className="h-3.5 w-3.5 shrink-0 text-amber-800" aria-hidden="true" />
            <span className="truncate">Faith buildings</span>
          </div>
          <div className="text-[10px] text-slate-500">
            {MAPPED_FAITH_BUILDINGS_SUMMARY.total} mapped places of worship across Oldham
          </div>
        </div>
      </div>

      {/* Category summary tiles */}
      <div className="grid grid-cols-4 gap-1 text-[10px]">
        {(
          [
            {
              id: 'all',
              label: 'All',
              count: MAPPED_FAITH_BUILDINGS_SUMMARY.total,
            },
            {
              id: 'Christian',
              label: 'Christian',
              count: MAPPED_FAITH_BUILDINGS_SUMMARY.christian,
            },
            {
              id: 'Muslim',
              label: 'Muslim',
              count: MAPPED_FAITH_BUILDINGS_SUMMARY.muslim,
            },
            {
              id: 'Hindu',
              label: 'Hindu',
              count: MAPPED_FAITH_BUILDINGS_SUMMARY.hindu,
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
            </button>
          );
        })}
      </div>

      {/* Breakdown by area */}
      <div className="border-t border-slate-100 pt-2 space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
          <span>By area</span>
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
          {areaSummaries.map((s) => {
            const isSelected = historicalDistrict === s.historicalDistrict;
            const barPct = Math.round((s.totalCount / maxAreaCount) * 100);
            return (
              <button
                key={s.historicalDistrict}
                type="button"
                onClick={() =>
                  onChangeHistoricalDistrict(isSelected ? 'all' : s.historicalDistrict)
                }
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
                    {s.totalCount}
                  </span>
                </div>
                <div className="mt-0.5 text-[9px] text-slate-500 tabular-nums">
                  {s.christianCount} Christian
                  {s.muslimCount > 0 ? ` · ${s.muslimCount} Muslim` : ''}
                  {s.hinduCount > 0 ? ` · ${s.hinduCount} Hindu` : ''}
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

      {/* Searchable mapped venues directory */}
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
              Mapped venues ({filteredSites.length} of {MAPPED_FAITH_BUILDINGS_SUMMARY.total})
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
                placeholder="Search by name, road, postcode or ward…"
                aria-label="Search mapped faith buildings"
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-1 pl-6.5 pr-2 text-[10px] text-slate-800 placeholder:text-slate-400 focus:border-amber-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 rounded border border-slate-100">
              {filteredSites.map((site) => {
                const style = FAITH_CATEGORY_STYLES[site.faithCategory];
                const isSelected = selectedSiteId === site.id;
                return (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => onFocusSite?.(site)}
                    onMouseEnter={() => onHoverSite?.(site)}
                    onMouseLeave={() => onHoverSite?.(null)}
                    className={`w-full px-2 py-1.5 text-left text-[9.5px] transition-colors cursor-pointer ${
                      isSelected ? 'bg-amber-50/90' : 'hover:bg-slate-50/90'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0 font-semibold text-slate-900">
                        {site.name}
                      </div>
                      <span
                        className={`shrink-0 rounded px-1 py-0.5 text-[8.5px] font-bold ${style.badgeClass}`}
                      >
                        {site.faithCategory}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-[9px] text-slate-500">
                      <span className="truncate">
                        {[site.road, site.postcode, site.wardName].filter(Boolean).join(' · ')}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-amber-800">
                        <MapPin className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>Locate</span>
                      </span>
                    </div>
                  </button>
                );
              })}
              {filteredSites.length === 0 && (
                <div className="px-2 py-3 text-center text-[10px] text-slate-500">
                  No faith buildings match the current filter.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Info,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  EDUCATION_CATEGORIES,
  EDUCATION_WARDS,
  getEducationCategoryCounts,
  type EducationCategory,
  type EducationPlacePositionGroup,
  type EducationPlaceRecord,
} from '../data/educationPlacesData';
import {
  EDUCATION_HEADCOUNTS_SUMMARY,
  EDUCATION_HEADCOUNT_METRIC_META,
  formatExactCensusDate,
  formatHeadcountFigure,
  getHeadcountsForSite,
  getHeadcountSourceLabel,
  isApproximateHeadcountRow,
  isProviderWideHeadcountRow,
} from '../data/educationHeadcountsData';
import {
  SCHEDULE_TYPE_LABEL,
  getOfferSourceLinks,
  type ExistingOfferVenueWithOffers,
} from '../data/existingOfferData';
import { getSymbolGroupForCategory } from './ExistingOfferSection';
import { PupilProfileCard } from './PupilProfileCard';
import {
  BoroughExclusionsSummaryCard,
  SchoolEducationPackCard,
} from './EducationPackCards';
import type { EducationPackBundle, ExclusionsPeriodId } from '../lib/educationPackTypes';
import {
  FSM_COLOR_BANDS,
  FSM_UNAVAILABLE_COLOR,
  FSM_UNAVAILABLE_SELECTED_COLOR,
  getFsmBandForPct,
  getFsmNumericPct,
  type EducationPinColorMode,
  type OldhamPupilProfileDataset,
} from '../lib/pupilProfileTypes';

export interface EducationCategoryStyle {
  category: EducationCategory;
  shortLabel: string;
  color: string;
  selectedColor: string;
  badgeClass: string;
}

export const EDUCATION_CATEGORY_STYLES: Record<EducationCategory, EducationCategoryStyle> = {
  Primary: {
    category: 'Primary',
    shortLabel: 'Primary',
    color: '#0d9488',
    selectedColor: '#115e59',
    badgeClass: 'border-teal-200 bg-teal-50 text-teal-900',
  },
  Secondary: {
    category: 'Secondary',
    shortLabel: 'Secondary',
    color: '#2563eb',
    selectedColor: '#1e3a8a',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-900',
  },
  'Special and SEND': {
    category: 'Special and SEND',
    shortLabel: 'Special & SEND',
    color: '#7c3aed',
    selectedColor: '#4c1d95',
    badgeClass: 'border-violet-200 bg-violet-50 text-violet-900',
  },
  'Alternative provision': {
    category: 'Alternative provision',
    shortLabel: 'Alternative provision',
    color: '#ea580c',
    selectedColor: '#9a3412',
    badgeClass: 'border-orange-200 bg-orange-50 text-orange-900',
  },
  'College and university': {
    category: 'College and university',
    shortLabel: 'College & university',
    color: '#4338ca',
    selectedColor: '#312e81',
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-900',
  },
  Independent: {
    category: 'Independent',
    shortLabel: 'Independent',
    color: '#475569',
    selectedColor: '#1e293b',
    badgeClass: 'border-slate-300 bg-slate-100 text-slate-800',
  },
  'Adult learning': {
    category: 'Adult learning',
    shortLabel: 'Adult learning',
    color: '#0891b2',
    selectedColor: '#155e75',
    badgeClass: 'border-cyan-200 bg-cyan-50 text-cyan-900',
  },
  'Careers and employment': {
    category: 'Careers and employment',
    shortLabel: 'Careers & employment',
    color: '#b45309',
    selectedColor: '#78350f',
    badgeClass: 'border-amber-300 bg-amber-50 text-amber-900',
  },
};

const EducationCategoryGlyph: React.FC<{ category: EducationCategory }> = ({ category }) => {
  switch (category) {
    case 'College and university':
      return (
        <g fill="#ffffff">
          <path d="M14 7.6L6.6 11.2L14 14.8L21.4 11.2L14 7.6Z" />
          <path d="M9.5 13.3V16.4C9.5 17.5 11.5 18.5 14 18.5C16.5 18.5 18.5 17.5 18.5 16.4V13.3L14 15.6L9.5 13.3Z" />
        </g>
      );
    case 'Secondary':
      return (
        <g fill="#ffffff">
          <path d="M14 7.5L7.5 11H20.5L14 7.5Z" />
          <rect x="8.8" y="12" width="1.9" height="5.4" rx="0.4" />
          <rect x="13.05" y="12" width="1.9" height="5.4" rx="0.4" />
          <rect x="17.3" y="12" width="1.9" height="5.4" rx="0.4" />
          <rect x="7.5" y="17.8" width="13" height="1.5" rx="0.5" />
        </g>
      );
    case 'Special and SEND':
      return (
        <g fill="#ffffff">
          <path d="M14 7.4L15.7 11.1L19.8 11.6L16.7 14.4L17.6 18.4L14 16.3L10.4 18.4L11.3 14.4L8.2 11.6L12.3 11.1L14 7.4Z" />
        </g>
      );
    case 'Alternative provision':
      return (
        <g fill="#ffffff">
          <circle cx="14" cy="13.2" r="5.3" fill="none" stroke="#ffffff" strokeWidth="1.7" />
          <path d="M14 9.5L15.8 13.2L14 16.9L12.2 13.2L14 9.5Z" />
        </g>
      );
    case 'Independent':
      return (
        <g fill="#ffffff">
          <path d="M14 7.8L8.5 10V13.8C8.5 16.9 10.9 18.8 14 19.6C17.1 18.8 19.5 16.9 19.5 13.8V10L14 7.8Z" />
        </g>
      );
    case 'Adult learning':
      return (
        <g fill="#ffffff">
          <path d="M7.6 9.6C9.6 9.2 11.8 9.6 13.3 10.7V18.3C11.8 17.3 9.6 17 7.6 17.3V9.6Z" />
          <path d="M20.4 9.6C18.4 9.2 16.2 9.6 14.7 10.7V18.3C16.2 17.3 18.4 17 20.4 17.3V9.6Z" />
        </g>
      );
    case 'Careers and employment':
      return (
        <g fill="#ffffff">
          <path
            d="M11.5 10.5V9.3C11.5 8.7 12 8.2 12.6 8.2H15.4C16 8.2 16.5 8.7 16.5 9.3V10.5"
            stroke="#ffffff"
            strokeWidth="1.6"
            fill="none"
          />
          <rect x="7.8" y="10.5" width="12.4" height="7.8" rx="1.6" />
        </g>
      );
    case 'Primary':
    default:
      return (
        <g fill="#ffffff">
          <path d="M14 8L7.5 12.6H9.4V18.3H12.7V14.8H15.3V18.3H18.6V12.6H20.5L14 8Z" />
        </g>
      );
  }
};

export interface EducationPinIconProps {
  category?: EducationCategory;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  recordCount?: number;
  isSharedWithExistingOffer?: boolean;
  overrideFillColor?: string;
  overrideSelectedColor?: string;
  isUnavailableMarker?: boolean;
  className?: string;
}

/**
 * Distinct circular-head map marker pin for Education places.
 * Co-located records at exact same coordinates show a count badge;
 * shared venues with Existing offer show a dual-layer ring & indicator dot.
 */
export const EducationPinIcon: React.FC<EducationPinIconProps> = ({
  category = 'Primary',
  size = 'md',
  selected = false,
  recordCount = 1,
  isSharedWithExistingOffer = false,
  overrideFillColor,
  overrideSelectedColor,
  isUnavailableMarker = false,
  className = '',
}) => {
  const style = EDUCATION_CATEGORY_STYLES[category] ?? EDUCATION_CATEGORY_STYLES.Primary;
  const dims =
    size === 'xs'
      ? 'h-4 w-4'
      : size === 'sm'
        ? 'h-5 w-5'
        : size === 'lg'
          ? 'h-8 w-8'
          : 'h-7 w-7';

  const baseFill = isUnavailableMarker
    ? FSM_UNAVAILABLE_COLOR
    : overrideFillColor ?? style.color;
  const selFill = isUnavailableMarker
    ? FSM_UNAVAILABLE_SELECTED_COLOR
    : overrideSelectedColor ?? style.selectedColor;
  const fill = selected ? selFill : baseFill;
  const stroke = selected
    ? '#0f172a'
    : isSharedWithExistingOffer
      ? '#1d4ed8'
      : isUnavailableMarker
        ? '#e2e8f0'
        : '#ffffff';
  const showCountPill = recordCount > 1 && (size === 'md' || size === 'lg');
  const showSharedDot = isSharedWithExistingOffer && (size === 'md' || size === 'lg');

  return (
    <span className={`relative inline-flex items-center justify-center ${dims} ${className}`}>
      <svg
        viewBox="0 0 28 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-full"
      >
        {isSharedWithExistingOffer && (
          <circle
            cx="14"
            cy="13.5"
            r="12.6"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.4"
          />
        )}
        <path
          d="M14 2C7.65 2 2.5 7.15 2.5 13.5C2.5 19.35 8.15 24.45 13.15 30.8C13.58 31.35 14.42 31.35 14.85 30.8C19.85 24.45 25.5 19.35 25.5 13.5C25.5 7.15 20.35 2 14 2Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={selected || isSharedWithExistingOffer ? '2.2' : '1.9'}
          strokeDasharray={isUnavailableMarker ? '2.5 1.5' : undefined}
        />
        {isUnavailableMarker ? (
          <rect x="9.2" y="12.3" width="9.6" height="2.4" rx="1.2" fill="#ffffff" />
        ) : (
          <EducationCategoryGlyph category={category} />
        )}
      </svg>

      {showCountPill && (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-slate-900 px-1 font-mono text-[9px] font-bold leading-none text-white shadow-xs tabular-nums">
          {recordCount}
        </span>
      )}

      {showSharedDot && (
        <span
          title="Shared venue: Education places + Existing offer"
          className="absolute -left-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-blue-700 px-0.5 text-[9px] font-bold leading-none text-white shadow-xs"
        >
          +
        </span>
      )}
    </span>
  );
};

export interface EducationClusterPinProps {
  count: number;
  selected?: boolean;
  className?: string;
}

export const EducationClusterPin: React.FC<EducationClusterPinProps> = ({
  count,
  selected = false,
  className = '',
}) => {
  const sizeClass =
    count >= 16 ? 'h-9 w-9 text-xs' : count >= 6 ? 'h-8 w-8 text-[11px]' : 'h-7 w-7 text-[10.5px]';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border-2 border-white font-mono font-bold tabular-nums text-white shadow-[0_2px_6px_rgba(15,23,42,0.45)] transition-transform ${sizeClass} ${
        selected ? 'bg-slate-900 ring-2 ring-teal-500' : 'bg-teal-700 hover:bg-teal-800'
      } ${className}`}
    >
      {count}
    </span>
  );
};

export interface EducationPlacesSectionProps {
  categoryFilter: EducationCategory | 'all';
  onChangeCategoryFilter: (next: EducationCategory | 'all') => void;
  wardFilter: string | 'all';
  onChangeWardFilter: (next: string | 'all') => void;
  searchQuery: string;
  onChangeSearchQuery: (next: string) => void;
  pinColorMode: EducationPinColorMode;
  onChangePinColorMode: (next: EducationPinColorMode) => void;
  pupilProfileDataset: OldhamPupilProfileDataset | null;
  educationPack: EducationPackBundle | null;
  exclusionsPeriod: ExclusionsPeriodId;
  onChangeExclusionsPeriod: (next: ExclusionsPeriodId) => void;
  pupilProfileLoading: boolean;
  pupilProfileError: string | null;
  onRefreshPupilProfiles: () => Promise<{ ok: boolean; message: string }>;
  onUploadPupilProfileCsv: (file: File) => Promise<{ ok: boolean; message: string }>;
  filteredRecords: EducationPlaceRecord[];
  filteredPositions: EducationPlacePositionGroup[];
  distinctWardCount: number;
  selectedPositionGroup: EducationPlacePositionGroup | null;
  onSelectPositionKey: (positionKey: string, focusOnMap?: boolean) => void;
  onHoverPositionKey?: (positionKey: string | null) => void;
  existingOfferVisible: boolean;
  onEnableExistingOffer?: () => void;
  linkedOfferVenuesForSelection: ExistingOfferVenueWithOffers[];
  detailCardRef?: React.RefObject<HTMLDivElement | null>;
}

function formatAgeRange(rec: EducationPlaceRecord): string | null {
  if (rec.ageFrom !== null && rec.ageTo !== null) {
    return `Ages ${rec.ageFrom}–${rec.ageTo}${rec.sixthForm ? ' · Sixth form' : ''}`;
  }
  if (rec.sixthForm) return 'Sixth form';
  return null;
}

export const EducationPlacesSection: React.FC<EducationPlacesSectionProps> = ({
  categoryFilter,
  onChangeCategoryFilter,
  wardFilter,
  onChangeWardFilter,
  searchQuery,
  onChangeSearchQuery,
  pinColorMode,
  onChangePinColorMode,
  pupilProfileDataset,
  educationPack,
  exclusionsPeriod,
  onChangeExclusionsPeriod,
  pupilProfileLoading,
  pupilProfileError,
  onRefreshPupilProfiles,
  onUploadPupilProfileCsv,
  filteredRecords,
  filteredPositions,
  distinctWardCount,
  selectedPositionGroup,
  onSelectPositionKey,
  onHoverPositionKey,
  existingOfferVisible,
  onEnableExistingOffer,
  linkedOfferVenuesForSelection,
  detailCardRef,
}) => {
  const [legendOpen, setLegendOpen] = useState(false);
  const [censusImportOpen, setCensusImportOpen] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const csvFileInputRef = useRef<HTMLInputElement | null>(null);

  const categoryCounts = getEducationCategoryCounts();
  const hasActiveFilter =
    categoryFilter !== 'all' || wardFilter !== 'all' || searchQuery.trim() !== '';

  const positionCountByCoordKey = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const pos of filteredPositions) {
      map[pos.positionKey] = pos.records.length;
    }
    return map;
  }, [filteredPositions]);

  const handleRefreshCensus = async () => {
    setImportBusy(true);
    setImportStatus(null);
    try {
      const res = await onRefreshPupilProfiles();
      setImportStatus(res);
    } finally {
      setImportBusy(false);
    }
  };

  const handleUploadCensusFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportBusy(true);
    setImportStatus(null);
    try {
      const res = await onUploadPupilProfileCsv(file);
      setImportStatus(res);
    } finally {
      setImportBusy(false);
    }
  };

  return (
    <div className="pt-2 space-y-2.5">
      {/* Compact counts & scope */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-slate-700 tabular-nums">
          <span>
            {filteredRecords.length} {filteredRecords.length === 1 ? 'record' : 'records'} ·{' '}
            {filteredPositions.length} {filteredPositions.length === 1 ? 'position' : 'positions'} ·{' '}
            {distinctWardCount} {distinctWardCount === 1 ? 'ward' : 'wards'}
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                onChangeCategoryFilter('all');
                onChangeWardFilter('all');
                onChangeSearchQuery('');
              }}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-800 hover:underline cursor-pointer"
            >
              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
        <p className="text-[10px] leading-snug text-slate-600 tabular-nums">
          Dataset includes {EDUCATION_HEADCOUNTS_SUMMARY.schoolRollCount} January 2026 school
          rolls, {EDUCATION_HEADCOUNTS_SUMMARY.publishedCapacityCount} published capacity figures
          and selected college figures ({EDUCATION_HEADCOUNTS_SUMMARY.matchedSiteCount} of{' '}
          {EDUCATION_HEADCOUNTS_SUMMARY.totalSiteCount} sites).
        </p>
        <p className="text-[10px] leading-snug text-slate-500">
          Headcounts describe institutions and reporting periods, while the population layer
          describes residents.
        </p>
      </div>

      {/* Independent compact search + type & ward filters */}
      <div className="space-y-1.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="education-places-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            placeholder="Search by name or postcode…"
            aria-label="Search education places by name or postcode"
            className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white pl-7 pr-7 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearchQuery('')}
              aria-label="Clear education places search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div>
            <label
              htmlFor="education-places-type-filter"
              className="mb-0.5 block text-[10px] font-semibold text-slate-600"
            >
              Type
            </label>
            <select
              id="education-places-type-filter"
              value={categoryFilter}
              onChange={(e) =>
                onChangeCategoryFilter(e.target.value as EducationCategory | 'all')
              }
              className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11.5px] font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              <option value="all">All types (135)</option>
              {EDUCATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({categoryCounts[cat]})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="education-places-ward-filter"
              className="mb-0.5 block text-[10px] font-semibold text-slate-600"
            >
              Ward
            </label>
            <select
              id="education-places-ward-filter"
              value={wardFilter}
              onChange={(e) => onChangeWardFilter(e.target.value)}
              className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11.5px] font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              <option value="all">All 20 wards</option>
              {EDUCATION_WARDS.map((w) => (
                <option key={w.wardCode} value={w.wardCode}>
                  {w.ward} ({w.count})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Map pin colouring: By type vs Free school meal eligibility (%) */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-semibold text-slate-600">Map pin colouring</div>
        <div
          role="group"
          aria-label="Education places pin colouring"
          className="grid grid-cols-2 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
        >
          <button
            type="button"
            aria-pressed={pinColorMode === 'category'}
            onClick={() => onChangePinColorMode('category')}
            className={`min-h-[28px] rounded px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
              pinColorMode === 'category'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            By type
          </button>
          <button
            type="button"
            aria-pressed={pinColorMode === 'fsm'}
            onClick={() => onChangePinColorMode('fsm')}
            className={`min-h-[28px] rounded px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
              pinColorMode === 'fsm'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Free school meals
          </button>
        </div>

        {pinColorMode === 'fsm' && (
          <div className="rounded-md border border-slate-200 bg-white px-2 py-1.5 space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-[10px]">
              <span className="font-semibold text-slate-800">Free school meal eligibility (%)</span>
              <span className="text-[9.5px] text-slate-500">Jan 2026 census</span>
            </div>
            <div className="grid grid-cols-3 gap-x-2 gap-y-1 text-[9.5px] text-slate-700 tabular-nums">
              {FSM_COLOR_BANDS.map((band) => (
                <span key={band.id} className="inline-flex items-center gap-1">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                    style={{ backgroundColor: band.color }}
                  />
                  <span className="truncate">{band.shortLabel}</span>
                </span>
              ))}
              <span className="inline-flex items-center gap-1 text-slate-500">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-dashed border-slate-400"
                  style={{ backgroundColor: FSM_UNAVAILABLE_COLOR }}
                />
                <span className="truncate">Unavailable</span>
              </span>
            </div>
            <div className="text-[9px] leading-snug text-slate-500">
              Denominator: all pupils on roll · schools without published FSM % use neutral grey.
            </div>
          </div>
        )}
      </div>

      {/* Ward filter clarification note */}
      {wardFilter !== 'all' && (
        <div className="flex items-start gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-[10px] leading-snug text-slate-600">
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-teal-700" aria-hidden="true" />
          <span>
            Ward filter selects schools located in this ward. Pupil Profile figures describe all
            pupils enrolled at each school.
          </span>
        </div>
      )}

      {/* Awaiting school census import banner OR collapsible DfE Jan 2026 census import row */}
      {!pupilProfileDataset && !pupilProfileLoading ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-2 space-y-1.5">
          <div className="text-[10.5px] font-bold text-amber-950">
            Awaiting school census import
          </div>
          <p className="text-[10px] leading-snug text-amber-900">
            {pupilProfileError ??
              'Upload the official DfE January 2026 School level underlying data CSV to display Pupil Profiles.'}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={importBusy}
              onClick={() => csvFileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-amber-800/30 bg-white px-2 py-1 text-[10px] font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>Upload DfE CSV</span>
            </button>
            <button
              type="button"
              disabled={importBusy}
              onClick={handleRefreshCensus}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-3 w-3 ${importBusy ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Retry DfE fetch</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-md border border-slate-200 bg-slate-50/70">
          <button
            type="button"
            aria-expanded={censusImportOpen}
            onClick={() => setCensusImportOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 px-2 py-1 text-left text-[10px] font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
          >
            <span className="truncate tabular-nums">
              {pupilProfileLoading
                ? 'Loading Jan 2026 school census…'
                : pupilProfileDataset
                  ? `Pupil Profiles · ${pupilProfileDataset.meta.matchedEducationSites} matched schools (Jan 2026)`
                  : 'School census import (Jan 2026)'}
            </span>
            {censusImportOpen ? (
              <ChevronDown className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
            )}
          </button>

          {censusImportOpen && (
            <div className="border-t border-slate-200 bg-white px-2 py-1.5 space-y-1.5 rounded-b-md text-[10px] text-slate-600">
              {pupilProfileDataset && (
                <div className="tabular-nums leading-snug">
                  DfE LA <span className="font-mono">{pupilProfileDataset.meta.laCode}</span>:{' '}
                  {pupilProfileDataset.meta.totalOldhamSourceRows} school rows ·{' '}
                  {pupilProfileDataset.meta.matchedEducationSites} matched by URN ·{' '}
                  {pupilProfileDataset.meta.fsmNumericMatchedCount} with numeric FSM % ·{' '}
                  {pupilProfileDataset.meta.partialDataMatchedUrns.length} partial independent
                  profiles · {pupilProfileDataset.meta.unmatchedSourceUrns.length} unmatched CSV
                  URNs.
                </div>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={importBusy}
                  onClick={() => csvFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="h-3 w-3" aria-hidden="true" />
                  <span>Upload CSV</span>
                </button>
                <button
                  type="button"
                  disabled={importBusy}
                  onClick={handleRefreshCensus}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${importBusy ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh from DfE</span>
                </button>
              </div>
              {importStatus && (
                <p
                  className={`text-[9.5px] ${
                    importStatus.ok ? 'text-teal-800' : 'text-red-700'
                  }`}
                >
                  {importStatus.message}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <input
        ref={csvFileInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleUploadCensusFile}
        className="hidden"
        aria-hidden="true"
      />

      {/* Published Oldham borough Suspensions & Exclusions summary (with Full 2024/25, Autumn 2024/25, Autumn 2025/26, separate AP & unmatched URN review) */}
      {educationPack?.borough.exclusions && (
        <BoroughExclusionsSummaryCard
          pack={educationPack}
          period={exclusionsPeriod}
          onChangePeriod={onChangeExclusionsPeriod}
          defaultOpen={!selectedPositionGroup}
        />
      )}

      {/* Collapsible compact category key */}
      <div className="rounded-md border border-slate-200 bg-slate-50/70">
        <button
          type="button"
          aria-expanded={legendOpen}
          onClick={() => setLegendOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2 py-1 text-left text-[10.5px] font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
        >
          <span>Category key (8 types)</span>
          {legendOpen ? (
            <ChevronDown className="h-3 w-3 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3 w-3 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {legendOpen && (
          <div className="grid grid-cols-2 gap-1 border-t border-slate-200 bg-white p-2 rounded-b-md">
            {EDUCATION_CATEGORIES.map((cat) => {
              const st = EDUCATION_CATEGORY_STYLES[cat];
              const isSelected = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onChangeCategoryFilter(isSelected ? 'all' : cat)}
                  className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[10px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-teal-50 font-semibold text-teal-950 ring-1 ring-teal-700/30'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <EducationPinIcon category={cat} size="xs" className="shrink-0" />
                  <span className="truncate">{st.shortLabel}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Pin Detail Card (opens all records sharing exact coordinates + linked Existing offer details when both layers are on) */}
      {selectedPositionGroup && (
        <div
          ref={detailCardRef}
          className="rounded-lg border border-teal-700/35 bg-teal-50/35 p-2.5 space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-bold text-slate-950">
                {selectedPositionGroup.records.length > 1
                  ? `${selectedPositionGroup.records.length} education places at this location`
                  : selectedPositionGroup.records[0].name}
              </div>
              <div className="text-[10.5px] text-slate-600">
                {selectedPositionGroup.ward} · {selectedPositionGroup.district} District
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectPositionKey('', false)}
              aria-label="Close selected education place details"
              className="rounded p-0.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {selectedPositionGroup.records.map((rec) => {
              const catStyle = EDUCATION_CATEGORY_STYLES[rec.category];
              const ageText = formatAgeRange(rec);
              const profile =
                rec.urn && pupilProfileDataset
                  ? pupilProfileDataset.profilesByUrn[rec.urn] ?? null
                  : null;
              const fsmPct = getFsmNumericPct(profile);
              const fsmBand = pinColorMode === 'fsm' ? getFsmBandForPct(fsmPct) : null;
              const fsmUnavailable = pinColorMode === 'fsm' && fsmBand === null;
              const headcounts = getHeadcountsForSite(rec.siteId);
              const existingRollRow = headcounts.find((r) => r.metric === 'pupils_on_roll');
              return (
                <article
                  key={rec.siteId}
                  className="rounded-md border border-slate-200 bg-white p-2 space-y-1.5"
                >
                  <div className="flex items-start gap-1.5">
                    <EducationPinIcon
                      category={rec.category}
                      size="sm"
                      overrideFillColor={fsmBand?.color}
                      overrideSelectedColor={fsmBand?.selectedColor}
                      isUnavailableMarker={fsmUnavailable}
                      className="mt-0.5 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-xs font-bold text-slate-900 leading-snug">
                        {rec.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`inline-block rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${catStyle.badgeClass}`}
                        >
                          {rec.category}
                        </span>
                        <span className="text-[10px] font-medium text-slate-600">
                          {rec.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Public contact point & Postcode-level approximate notices */}
                  {(rec.siteKind === 'Public contact point' || rec.isApproximatePostcode) && (
                    <div className="flex flex-wrap gap-1">
                      {rec.siteKind === 'Public contact point' && (
                        <span className="inline-block rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-950">
                          Public contact point
                        </span>
                      )}
                      {rec.isApproximatePostcode && (
                        <span className="inline-block rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-700">
                          Approximate location (postcode level
                          {rec.coordinatePrecision.toLowerCase().includes('inconsistent')
                            ? ' — registry coordinate inconsistent'
                            : ''}
                          )
                        </span>
                      )}
                    </div>
                  )}

                  <dl className="space-y-1 text-[10.5px] leading-snug text-slate-700">
                    <div>
                      <dt className="inline font-semibold text-slate-600">Address: </dt>
                      <dd className="inline">
                        {rec.address}, <span className="font-mono">{rec.postcode}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-slate-600">Ward: </dt>
                      <dd className="inline">
                        {rec.ward} ({rec.district} District ·{' '}
                        <span className="font-mono text-[10px]">{rec.wardCode}</span>)
                      </dd>
                    </div>
                    {(ageText || rec.urn) && (
                      <div>
                        <dt className="inline font-semibold text-slate-600">Details: </dt>
                        <dd className="inline tabular-nums">
                          {[ageText, rec.urn ? `URN ${rec.urn}` : null]
                            .filter(Boolean)
                            .join(' · ')}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Headcounts and capacity section (joined by site_id with unique URN fallback) */}
                  <div className="border-t border-slate-100 pt-2 space-y-1.5">
                    <div className="text-[10.5px] font-bold tracking-tight text-slate-800">
                      Headcounts and capacity
                    </div>
                    {headcounts.length === 0 ? (
                      <p className="text-[10.5px] text-slate-500">
                        No published headcount or capacity available
                      </p>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {headcounts.map((row) => {
                          const meta = EDUCATION_HEADCOUNT_METRIC_META[row.metric];
                          const isApprox = isApproximateHeadcountRow(row);
                          const isProviderWide = isProviderWideHeadcountRow(row);
                          const censusDateText = formatExactCensusDate(row.asAtDate);
                          const qualifiers = [
                            isApprox ? 'Approximate' : null,
                            isProviderWide ? 'Provider-wide' : null,
                          ].filter((q): q is string => q !== null);
                          const sourceLabel = getHeadcountSourceLabel(row.sourceUrl);

                          return (
                            <li
                              key={`${row.siteId}-${row.metric}-${row.period}`}
                              className="py-1.5 first:pt-0 last:pb-0 space-y-0.5"
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="text-[10.5px] font-semibold text-slate-800">
                                  {meta.label}
                                </span>
                                <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-950 tabular-nums">
                                  {formatHeadcountFigure(row)}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[9.5px] leading-snug text-slate-500">
                                {qualifiers.length > 0 && (
                                  <>
                                    <span className="font-semibold text-slate-700">
                                      {qualifiers.join(' · ')}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                  </>
                                )}
                                <span>{row.period}</span>
                                {censusDateText && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums">
                                      Census date: {censusDateText}
                                    </span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <a
                                  href={row.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 font-medium text-teal-800 hover:underline"
                                >
                                  <span>{sourceLabel}</span>
                                  <ExternalLink
                                    className="h-2.5 w-2.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                </a>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  {/* Pupil Profile section (DfE January 2026 school census joined by exact URN) */}
                  <PupilProfileCard
                    profile={profile}
                    datasetLoaded={Boolean(pupilProfileDataset)}
                    schoolUrn={rec.urn}
                    schoolCategory={rec.category}
                    existingRollValue={existingRollRow?.value ?? null}
                  />

                  {/* DfE Public Education Pack: Suspensions & Exclusions (Full 2024/25, Autumn 2024/25, Autumn 2025/26), Absence (2025/26) & SEN (Jan 2026) joined by exact URN */}
                  <SchoolEducationPackCard
                    metrics={
                      rec.urn && educationPack ? educationPack.schoolsByUrn[rec.urn] ?? null : null
                    }
                    schoolUrn={rec.urn}
                    schoolCategory={rec.category}
                    packLoaded={Boolean(educationPack)}
                    exclusionsPeriod={exclusionsPeriod}
                    onChangeExclusionsPeriod={onChangeExclusionsPeriod}
                  />

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5 text-[10px]">
                    <a
                      href={rec.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
                    >
                      <span>Official source record</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <span className="text-slate-400 tabular-nums">
                      Ref {rec.referenceDate}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Linked Existing offer details when both layers are on */}
          {existingOfferVisible && linkedOfferVenuesForSelection.length > 0 && (
            <div className="border-t border-blue-200 pt-2 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold text-blue-950">
                  Existing offer at this shared venue
                </span>
                <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-blue-900">
                  Linked venue
                </span>
              </div>

              {linkedOfferVenuesForSelection.map((entry) => (
                <div key={entry.venue.venueId} className="space-y-1.5">
                  <div className="text-[10px] font-semibold text-slate-600">
                    {entry.venue.name} ({entry.venue.postcode}) · {entry.offers.length}{' '}
                    {entry.offers.length === 1 ? 'offer' : 'offers'}
                  </div>
                  {entry.offers.map((offer) => {
                    const sym = getSymbolGroupForCategory(offer.category);
                    const links = getOfferSourceLinks(offer.sourceKeys);
                    return (
                      <div
                        key={offer.id}
                        className="rounded-md border border-blue-200/80 bg-white p-2 space-y-1 text-[10.5px]"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="font-bold text-slate-900 leading-snug">
                            {offer.activity}
                          </div>
                          <span
                            className={`shrink-0 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${sym.badgeClass}`}
                          >
                            {offer.category}
                          </span>
                        </div>
                        <div className="text-slate-600">{offer.provider}</div>
                        {offer.isPublicContactPoint && (
                          <div className="inline-block rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-950">
                            Public contact point
                          </div>
                        )}
                        <div className="text-slate-700">
                          <span className="font-semibold text-slate-600">Age / eligibility:</span>{' '}
                          {offer.ageAndEligibility}
                        </div>
                        <div className="text-slate-700">
                          <span className="font-semibold text-slate-600">
                            {SCHEDULE_TYPE_LABEL[offer.scheduleType]}:
                          </span>{' '}
                          {offer.sessionOrOpening}
                        </div>
                        <div className="text-slate-700">
                          <span className="font-semibold text-slate-600">Price:</span>{' '}
                          {offer.price}
                        </div>
                        {links.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-0.5">
                            {links.map((lk) => (
                              <a
                                key={lk.url}
                                href={lk.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-blue-800 hover:underline"
                              >
                                <span>{lk.label}</span>
                                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* Subtle cross-layer link hint when Existing offer is currently toggled OFF */}
          {!existingOfferVisible && selectedPositionGroup.linkedOfferVenueIds.length > 0 && (
            <div className="flex items-center justify-between gap-2 rounded border border-blue-200/80 bg-blue-50/70 px-2 py-1.5 text-[10px] text-blue-950">
              <span>Also listed in Existing offer layer.</span>
              {onEnableExistingOffer && (
                <button
                  type="button"
                  onClick={onEnableExistingOffer}
                  className="shrink-0 font-semibold text-blue-800 hover:underline cursor-pointer"
                >
                  Turn on Existing offer
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Searchable / scrollable education places list */}
      <div className="space-y-1">
        <div className="text-[10.5px] font-semibold text-slate-700">
          Matching education places (click to view &amp; highlight)
        </div>

        {filteredRecords.length === 0 ? (
          <p className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] text-slate-500">
            No education places match the current filters.
          </p>
        ) : (
          <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white">
            {filteredRecords.map((rec) => {
              const isSelected = selectedPositionGroup?.positionKey === rec.coordKey;
              const coLocatedCount = positionCountByCoordKey[rec.coordKey] ?? 1;
              const profile =
                rec.urn && pupilProfileDataset
                  ? pupilProfileDataset.profilesByUrn[rec.urn] ?? null
                  : null;
              const fsmPct = getFsmNumericPct(profile);
              const fsmBand = pinColorMode === 'fsm' ? getFsmBandForPct(fsmPct) : null;
              const fsmUnavailable = pinColorMode === 'fsm' && fsmBand === null;
              return (
                <li key={rec.siteId}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectPositionKey(rec.coordKey, true)}
                    onMouseEnter={() => onHoverPositionKey?.(rec.coordKey)}
                    onMouseLeave={() => onHoverPositionKey?.(null)}
                    className={`flex w-full items-start gap-2 px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50/90 text-slate-950'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <EducationPinIcon
                      category={rec.category}
                      size="sm"
                      selected={isSelected}
                      overrideFillColor={fsmBand?.color}
                      overrideSelectedColor={fsmBand?.selectedColor}
                      isUnavailableMarker={fsmUnavailable}
                      className="mt-0.5 shrink-0"
                    />
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-semibold truncate">{rec.name}</span>
                        <span className="shrink-0 font-mono text-[9.5px] text-slate-500 tabular-nums">
                          {pinColorMode === 'fsm'
                            ? fsmPct !== null
                              ? `${fsmPct.toFixed(1)}% FSM`
                              : 'FSM n/a'
                            : rec.postcode}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-slate-500">
                        <span>{rec.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.ward}</span>
                        {rec.siteKind === 'Public contact point' && (
                          <span className="rounded bg-amber-100 px-1 text-[9px] font-semibold text-amber-900">
                            Public contact point
                          </span>
                        )}
                        {coLocatedCount > 1 && (
                          <span className="rounded bg-slate-200 px-1 text-[9px] font-semibold text-slate-700">
                            {coLocatedCount} at pin
                          </span>
                        )}
                        {rec.existingOfferVenueId && (
                          <span className="rounded bg-blue-100 px-1 text-[9px] font-semibold text-blue-900">
                            Shared venue
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
        <MapPin className="h-3 w-3 shrink-0 text-teal-700" aria-hidden="true" />
        <span>Zoom in or click a numbered cluster on the map to expand nearby pins.</span>
      </div>
    </div>
  );
};

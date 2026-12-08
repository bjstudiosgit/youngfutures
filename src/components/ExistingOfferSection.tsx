import React, { useMemo } from 'react';
import {
  Check,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  EXISTING_OFFER_GROUPS,
  EXISTING_OFFER_GROUPS_BY_CODE,
  EXISTING_OFFER_RECORDS,
  EXISTING_OFFER_VENUES,
  SCHEDULE_TYPE_LABEL,
  getExistingOfferGroupCounts,
  getOfferSourceLinks,
  type ExistingOfferCategory,
  type ExistingOfferRecord,
  type ExistingOfferVenueWithOffers,
  type OfferDcmsPillarId,
  type OfferGroupCode,
  type OutreachReferralRecord,
} from '../data/existingOfferData';
import type { NearbyStopDeparturesGroup } from '../lib/transitTypes';
import { formatSimTime } from '../lib/timetableSimulation';
import { BusPinIcon, TramPinIcon } from './PublicTransportSection';

export type OfferSymbolGroupId =
  | 'youth_clubs'
  | 'sport_leisure'
  | 'arts_culture'
  | 'family_hubs'
  | 'health'
  | 'schools_college'
  | 'work_housing';

export interface OfferSymbolGroupConfig {
  id: OfferSymbolGroupId;
  label: string;
  color: string;
  selectedColor: string;
  badgeClass: string;
  categories: readonly ExistingOfferCategory[];
}

export const OFFER_SYMBOL_GROUPS: readonly OfferSymbolGroupConfig[] = [
  {
    id: 'youth_clubs',
    label: 'Youth & clubs',
    color: '#2563eb',
    selectedColor: '#1e3a8a',
    badgeClass: 'text-blue-800',
    categories: ['Council youth', 'Voluntary and community', 'Faith'],
  },
  {
    id: 'sport_leisure',
    label: 'Sport & leisure',
    color: '#059669',
    selectedColor: '#065f46',
    badgeClass: 'text-emerald-800',
    categories: ['Leisure'],
  },
  {
    id: 'schools_college',
    label: 'Schools & college',
    color: '#4f46e5',
    selectedColor: '#312e81',
    badgeClass: 'text-indigo-800',
    categories: ['School-based', 'School and college'],
  },
  {
    id: 'family_hubs',
    label: 'Family hubs',
    color: '#0284c7',
    selectedColor: '#0c4a6e',
    badgeClass: 'text-sky-800',
    categories: ['Family support'],
  },
  {
    id: 'arts_culture',
    label: 'Arts & culture',
    color: '#db2777',
    selectedColor: '#831843',
    badgeClass: 'text-pink-800',
    categories: ['Arts and culture'],
  },
  {
    id: 'health',
    label: 'Health',
    color: '#dc2626',
    selectedColor: '#7f1d1d',
    badgeClass: 'text-red-800',
    categories: ['Health'],
  },
  {
    id: 'work_housing',
    label: 'Work & housing',
    color: '#334155',
    selectedColor: '#0f172a',
    badgeClass: 'text-slate-800',
    categories: ['Employment', 'Housing'],
  },
] as const;

/** Clean descending-volume order for the 12 youth offer categories */
const PRIORITY_GROUP_ORDER: readonly OfferGroupCode[] = [
  'G01', // Open-Access Youth Clubs
  'G02', // Sports, Gyms & Leisure
  'G03', // Arts, Culture & Libraries
  'G08', // SEND & Neurodiversity
  'G10', // Early Help, Care & Housing
  'G09', // Mental Health & Wellbeing
  'G06', // Community & Family Hubs
  'G05', // Schools, Colleges & HAF
  'G07', // Careers, NEET & Skills
  'G04', // VCSE, Faith & Grassroots
  'G12', // Youth Voice & Leadership
  'G11', // Youth Justice & Safety
];

const CATEGORY_TO_GROUP: Record<ExistingOfferCategory, OfferSymbolGroupConfig> =
  OFFER_SYMBOL_GROUPS.reduce(
    (acc, group) => {
      for (const cat of group.categories) {
        acc[cat] = group;
      }
      return acc;
    },
    {} as Record<ExistingOfferCategory, OfferSymbolGroupConfig>
  );

export function getSymbolGroupForCategory(
  category?: ExistingOfferCategory
): OfferSymbolGroupConfig {
  if (!category) return OFFER_SYMBOL_GROUPS[0];
  return CATEGORY_TO_GROUP[category] ?? OFFER_SYMBOL_GROUPS[0];
}

export function getSymbolGroupForVenue(
  categories: readonly ExistingOfferCategory[]
): OfferSymbolGroupConfig {
  if (categories.length === 0) return OFFER_SYMBOL_GROUPS[0];
  return getSymbolGroupForCategory(categories[0]);
}

const SymbolGlyph: React.FC<{ groupId: OfferSymbolGroupId }> = ({ groupId }) => {
  switch (groupId) {
    case 'sport_leisure':
      return (
        <g fill="#ffffff">
          <rect x="7.2" y="10.2" width="2.4" height="6.6" rx="0.9" />
          <rect x="18.4" y="10.2" width="2.4" height="6.6" rx="0.9" />
          <rect x="5.4" y="11.4" width="1.6" height="4.2" rx="0.7" />
          <rect x="21" y="11.4" width="1.6" height="4.2" rx="0.7" />
          <rect x="9.6" y="12.5" width="8.8" height="2" rx="0.8" />
        </g>
      );
    case 'arts_culture':
      return (
        <g fill="#ffffff">
          <path
            d="M12.2 16.4V9.2L19.6 7.8V14.8"
            stroke="#ffffff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="10.5" cy="16.8" r="2.2" />
          <circle cx="17.8" cy="15.3" r="2.2" />
        </g>
      );
    case 'family_hubs':
      return (
        <g fill="#ffffff">
          <path d="M14 7.8L7.6 13H9.5V18.4H12.7V15.1H15.3V18.4H18.5V13H20.4L14 7.8Z" />
        </g>
      );
    case 'health':
      return (
        <g fill="#ffffff">
          <rect x="12.1" y="8.2" width="3.8" height="10.6" rx="1" />
          <rect x="8.7" y="11.6" width="10.6" height="3.8" rx="1" />
        </g>
      );
    case 'schools_college':
      return (
        <g fill="#ffffff">
          <path d="M14 8.2L6.8 11.7L14 15.2L21.2 11.7L14 8.2Z" />
          <path d="M9.6 13.7V16.6C9.6 17.6 11.6 18.6 14 18.6C16.4 18.6 18.4 17.6 18.4 16.6V13.7L14 15.9L9.6 13.7Z" />
        </g>
      );
    case 'work_housing':
      return (
        <g fill="#ffffff">
          <path
            d="M11.5 10.5V9.3C11.5 8.7 12 8.2 12.6 8.2H15.4C16 8.2 16.5 8.7 16.5 9.3V10.5"
            stroke="#ffffff"
            strokeWidth="1.6"
            fill="none"
          />
          <rect x="7.8" y="10.5" width="12.4" height="7.8" rx="1.6" />
          <rect x="12.7" y="13.2" width="2.6" height="1.6" rx="0.4" fill="#334155" />
        </g>
      );
    case 'youth_clubs':
    default:
      return (
        <g fill="#ffffff">
          <circle cx="11.3" cy="10.6" r="2.1" />
          <path d="M7.6 17.8C7.6 15.6 9.2 14 11.3 14C13.4 14 15 15.6 15 17.8H7.6Z" />
          <circle cx="17.1" cy="11.3" r="1.7" />
          <path d="M15.1 17.8C15.3 15.9 16.3 14.7 17.7 14.7C19.2 14.7 20.3 16 20.3 17.8H15.1Z" />
        </g>
      );
  }
};

interface ExistingOfferPinIconProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  offerCount?: number;
  category?: ExistingOfferCategory;
  categories?: readonly ExistingOfferCategory[];
  groupId?: OfferSymbolGroupId;
  className?: string;
}

export const ExistingOfferPinIcon: React.FC<ExistingOfferPinIconProps> = ({
  size = 'md',
  selected = false,
  offerCount = 1,
  category,
  categories,
  groupId,
  className = '',
}) => {
  const group = groupId
    ? (OFFER_SYMBOL_GROUPS.find((g) => g.id === groupId) ?? OFFER_SYMBOL_GROUPS[0])
    : categories && categories.length > 0
      ? getSymbolGroupForVenue(categories)
      : getSymbolGroupForCategory(category);

  const dims =
    size === 'xs'
      ? 'h-4 w-4'
      : size === 'sm'
        ? 'h-5 w-5'
        : size === 'lg'
          ? 'h-8 w-8'
          : 'h-7 w-7';
  const fill = selected ? group.selectedColor : group.color;
  const stroke = selected ? '#0f172a' : '#ffffff';
  const showCountPill = offerCount > 1 && (size === 'md' || size === 'lg');

  return (
    <span className={`relative inline-flex items-center justify-center ${dims} ${className}`}>
      <svg
        viewBox="0 0 28 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-full"
      >
        <path
          d="M5 3.5C3.067 3.5 1.5 5.067 1.5 7V20C1.5 21.933 3.067 23.5 5 23.5H10.2L14 29.5L17.8 23.5H23C24.933 23.5 26.5 21.933 26.5 20V7C26.5 5.067 24.933 3.5 23 3.5H5Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 2.4 : 2}
          strokeLinejoin="round"
        />
        <SymbolGlyph groupId={group.id} />
      </svg>
      {showCountPill && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-slate-900 px-1 font-mono text-[9px] font-bold leading-none text-white shadow-xs"
        >
          {offerCount}
        </span>
      )}
    </span>
  );
};

interface OfferActivityCardProps {
  offer: ExistingOfferRecord;
}

const OfferActivityCard: React.FC<OfferActivityCardProps> = ({ offer }) => {
  const sources = getOfferSourceLinks(
    offer.sourceKeys,
    offer.directSourceUrl,
    offer.directSourceLabel
  );
  const symbolGroup = getSymbolGroupForCategory(offer.category);
  const primaryMeta = EXISTING_OFFER_GROUPS_BY_CODE[offer.primaryGroup];

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0">
          <ExistingOfferPinIcon
            size="xs"
            category={offer.category}
            className="mt-0.5 shrink-0"
          />
          <div className="min-w-0">
            <h4 className="text-[11.5px] font-bold leading-snug text-slate-900">
              {offer.activity}
            </h4>
            <p className="text-[10.5px] font-medium text-slate-600">{offer.provider}</p>
          </div>
        </div>
      </div>

      {/* Plain-English category & provider line */}
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 border-y border-slate-100 py-1 text-[10px] leading-snug text-slate-600">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full shrink-0"
            style={{ backgroundColor: primaryMeta.color }}
          />
          <span>{primaryMeta.shortLabel}</span>
        </span>
        <span className="text-slate-300" aria-hidden="true">·</span>
        <span className={`font-medium ${symbolGroup.badgeClass}`}>{offer.category}</span>
      </div>

      {offer.isPublicContactPoint && (
        <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-800">
          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Public contact point (not a session venue)</span>
        </div>
      )}

      <dl className="grid grid-cols-1 gap-1 pt-0.5 text-[10.5px] leading-snug">
        <div>
          <dt className="inline font-semibold text-slate-700">Ages: </dt>
          <dd className="inline text-slate-600">{offer.ageAndEligibility}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">
            {SCHEDULE_TYPE_LABEL[offer.scheduleType]}:{' '}
          </dt>
          <dd className="inline text-slate-600">{offer.sessionOrOpening}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">When: </dt>
          <dd className="inline text-slate-600">{offer.termHolidayPattern}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Cost: </dt>
          <dd className="inline text-slate-600">{offer.price}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">How to join: </dt>
          <dd className="inline text-slate-600">{offer.bookingOrReferral}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Accessibility &amp; SEND: </dt>
          <dd className="inline text-slate-600">{offer.accessibility}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-slate-100 pt-1.5 text-[10px]">
        <span className="text-slate-400">Checked {offer.checkedDate}</span>
        <div className="flex flex-wrap items-center gap-2">
          {sources.map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              <span>{src.label}</span>
              <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
};


export interface ExistingOfferSectionProps {
  selectedGroups: readonly OfferGroupCode[];
  onChangeSelectedGroups: (next: OfferGroupCode[]) => void;
  pillarFilter: OfferDcmsPillarId | 'all';
  onChangePillarFilter: (next: OfferDcmsPillarId | 'all') => void;
  primaryGroupOnly: boolean;
  onChangePrimaryGroupOnly: (next: boolean) => void;
  categoryFilter: ExistingOfferCategory | 'all';
  onChangeCategoryFilter: (next: ExistingOfferCategory | 'all') => void;
  searchQuery: string;
  onChangeSearchQuery: (next: string) => void;
  filteredVenues: ExistingOfferVenueWithOffers[];
  totalFilteredOffers: number;
  filteredOutreachRecords: OutreachReferralRecord[];
  selectedVenueWithOffers: ExistingOfferVenueWithOffers | null;
  onSelectVenueId: (venueId: string) => void;
  onHoverVenueId?: (venueId: string | null) => void;
  venueRecordRef?: React.RefObject<HTMLDivElement | null>;
  nearbyStopDepartures?: readonly NearbyStopDeparturesGroup[];
  nearbyDeparturesLoading?: boolean;
  departuresTimeLabel?: string;
  onSelectTransitStopId?: (stopId: string, focusOnMap?: boolean) => void;
  onFilterSimulationToService?: (serviceId: string) => void;
}

export const ExistingOfferSection: React.FC<ExistingOfferSectionProps> = ({
  selectedGroups,
  onChangeSelectedGroups,
  pillarFilter,
  onChangePillarFilter,
  primaryGroupOnly,
  categoryFilter,
  onChangeCategoryFilter,
  searchQuery,
  onChangeSearchQuery,
  filteredVenues,
  totalFilteredOffers,
  selectedVenueWithOffers,
  onSelectVenueId,
  venueRecordRef,
  nearbyStopDepartures = [],
  nearbyDeparturesLoading = false,
  departuresTimeLabel,
  onSelectTransitStopId,
  onFilterSimulationToService,
}) => {
  const groupCounts = useMemo(
    () => getExistingOfferGroupCounts(categoryFilter, searchQuery, primaryGroupOnly),
    [categoryFilter, searchQuery, primaryGroupOnly]
  );

  const displayedGroups = useMemo(() => {
    return pillarFilter === 'all'
      ? PRIORITY_GROUP_ORDER.map((code) => EXISTING_OFFER_GROUPS_BY_CODE[code])
      : EXISTING_OFFER_GROUPS.filter((g) => g.dcmsPillarId === pillarFilter);
  }, [pillarFilter]);

  const hasActiveFilter =
    selectedGroups.length > 0 ||
    pillarFilter !== 'all' ||
    categoryFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const toggleGroup = (code: OfferGroupCode) => {
    if (selectedGroups.includes(code)) {
      onChangeSelectedGroups(selectedGroups.filter((c) => c !== code));
    } else {
      onChangeSelectedGroups([...selectedGroups, code]);
    }
  };

  const handleResetAllFilters = () => {
    onChangeSelectedGroups([]);
    onChangePillarFilter('all');
    onChangeCategoryFilter('all');
    onChangeSearchQuery('');
  };

  return (
    <div className="space-y-3 pt-2.5 border-t border-slate-200/80">
      {/* 1. Clean 1-line results summary + one-click Clear */}
      <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
        <div className="min-w-0 text-slate-600 truncate">
          <span className="font-semibold text-slate-900">{filteredVenues.length}</span>
          {hasActiveFilter && (
            <span className="text-slate-400">/{EXISTING_OFFER_VENUES.length}</span>
          )}{' '}
          venues
          <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
          <span className="font-semibold text-slate-900">{totalFilteredOffers}</span>
          {hasActiveFilter && (
            <span className="text-slate-400">/{EXISTING_OFFER_RECORDS.length}</span>
          )}{' '}
          offers
        </div>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleResetAllFilters}
            className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-blue-700 hover:text-blue-900 hover:underline cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      {/* 2. Category filter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-slate-800">
            Category
          </span>
          {selectedGroups.length > 0 && (
            <button
              type="button"
              onClick={() => onChangeSelectedGroups([])}
              className="text-[10px] font-medium text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              Show all ({selectedGroups.length} selected)
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200/90 bg-white"
        >
          {displayedGroups.map((group) => {
            const isSelected = selectedGroups.includes(group.code);
            const counts = groupCounts[group.code];
            const total = counts.totalRecords;

            return (
              <button
                key={group.code}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleGroup(group.code)}
                className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'bg-blue-50/90 text-blue-950'
                    : 'bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                      isSelected
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: group.color }}
                  />
                  <span className="truncate text-[11px] font-medium">
                    {group.shortLabel}
                  </span>
                </span>

                <span
                  className={`shrink-0 font-mono text-[10.5px] tabular-nums whitespace-nowrap ${
                    isSelected
                      ? 'font-semibold text-blue-900'
                      : total === 0
                        ? 'text-slate-300'
                        : 'text-slate-500'
                  }`}
                >
                  {total}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Selected venue details + nearby bus/tram departures */}
      {selectedVenueWithOffers && (
        <div
          ref={venueRecordRef}
          className="rounded-lg border border-blue-200 bg-blue-50/40 p-2.5 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <ExistingOfferPinIcon
                size="sm"
                selected
                categories={selectedVenueWithOffers.categories}
                offerCount={selectedVenueWithOffers.offers.length}
                className="shrink-0 mt-0.5"
              />
              <div className="min-w-0">
                <h3 className="text-xs font-bold leading-snug text-slate-900">
                  {selectedVenueWithOffers.venue.name}
                </h3>
                <p className="text-[10.5px] text-slate-600 tabular-nums">
                  <span className="font-mono font-medium">
                    {selectedVenueWithOffers.venue.postcode}
                  </span>{' '}
                  · {selectedVenueWithOffers.offers.length}{' '}
                  {selectedVenueWithOffers.offers.length === 1 ? 'activity' : 'activities'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectVenueId('')}
              aria-label="Close selected venue details"
              className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-800 cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Nearby stops & next scheduled departures */}
          <div
            aria-label="Nearby public transport stops and next scheduled departures"
            className="rounded-lg border border-slate-200/90 bg-white p-2 space-y-1.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-100 pb-1">
              <div className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-900">
                <Clock className="h-3 w-3 text-sky-700 shrink-0" aria-hidden="true" />
                <span>Nearby bus &amp; tram stops</span>
              </div>
              {departuresTimeLabel && (
                <span className="font-mono text-[9.5px] font-medium text-slate-500 tabular-nums">
                  {departuresTimeLabel}
                </span>
              )}
            </div>

            {nearbyDeparturesLoading ? (
              <div className="flex items-center gap-1.5 py-1 text-[10.5px] text-slate-500">
                <Loader2 className="h-3 w-3 animate-spin shrink-0" aria-hidden="true" />
                <span>Loading departures…</span>
              </div>
            ) : nearbyStopDepartures.length === 0 ? (
              <p className="text-[10px] leading-snug text-slate-500">
                No scheduled departures within walking range in the next 2 hours.
              </p>
            ) : (
              <div className="space-y-1.5">
                {nearbyStopDepartures.map((group) => {
                  const walkMin = Math.max(1, Math.round(group.distanceMeters / 75));
                  return (
                    <div
                      key={group.stop.id}
                      className="rounded-md bg-slate-50/80 px-2 py-1.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectTransitStopId?.(group.stop.id, true)}
                          className="flex min-w-0 items-center gap-1.5 text-left hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-700"
                        >
                          {group.stop.mode === 'tram' ? (
                            <TramPinIcon size="xs" className="shrink-0" />
                          ) : (
                            <BusPinIcon size="xs" className="shrink-0" />
                          )}
                          <span className="truncate text-[10.5px] font-semibold text-slate-900">
                            {group.stop.name}
                            {group.stop.indicator ? ` (${group.stop.indicator})` : ''}
                          </span>
                        </button>
                        <span className="shrink-0 font-mono text-[9.5px] text-slate-500 tabular-nums whitespace-nowrap">
                          {walkMin} min walk
                        </span>
                      </div>

                      {group.departures.length === 0 ? (
                        <div className="text-[9.5px] text-slate-500">
                          No departures in next 2 hours
                        </div>
                      ) : (
                        <ul className="divide-y divide-slate-200/60">
                          {group.departures.map((dep, idx) => (
                            <li
                              key={`${dep.tripId}-${dep.departureSec}-${idx}`}
                              className="flex items-center justify-between gap-2 py-0.5 text-[10px]"
                            >
                              <button
                                type="button"
                                onClick={() => onFilterSimulationToService?.(dep.serviceId)}
                                title="Follow this service on the map"
                                className="flex min-w-0 items-baseline gap-1.5 text-left hover:underline cursor-pointer"
                              >
                                <span
                                  className={`shrink-0 font-mono font-bold ${
                                    dep.mode === 'tram' ? 'text-pink-700' : 'text-sky-800'
                                  }`}
                                >
                                  {dep.mode === 'tram' ? 'Tram' : dep.serviceCode}
                                </span>
                                <span className="truncate text-slate-700">
                                  → {dep.destination}
                                </span>
                              </button>
                              <span className="shrink-0 font-mono tabular-nums whitespace-nowrap text-slate-800">
                                <span className="font-semibold">
                                  {formatSimTime(dep.departureSec)}
                                </span>
                                <span className="ml-1 text-[9.5px] text-slate-500">
                                  {dep.minutesUntil === 0 ? 'due' : `${dep.minutesUntil}m`}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2">
            {selectedVenueWithOffers.offers.map((offer) => (
              <OfferActivityCard key={offer.id} offer={offer} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

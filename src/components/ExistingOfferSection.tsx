import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Info,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  EXISTING_OFFER_BA_GUARDRAILS,
  EXISTING_OFFER_CATEGORIES,
  EXISTING_OFFER_GROUPS,
  EXISTING_OFFER_GROUPS_BY_CODE,
  EXISTING_OFFER_MASTER_MATRIX_SOURCE,
  EXISTING_OFFER_OUTREACH_RECORDS,
  EXISTING_OFFER_RECORDS,
  EXISTING_OFFER_RESEARCH_NOTES,
  EXISTING_OFFER_RESEARCH_UPDATE_DATE,
  EXISTING_OFFER_SCOPE_NOTE,
  EXISTING_OFFER_SUBTITLE,
  EXISTING_OFFER_VENUES,
  OFFER_DCMS_PILLARS,
  SCHEDULE_TYPE_LABEL,
  getExistingOfferCategoryCounts,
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
  // Prioritize the first active category at the venue (reflects any active category filter)
  return getSymbolGroupForCategory(categories[0]);
}

const SymbolGlyph: React.FC<{ groupId: OfferSymbolGroupId }> = ({ groupId }) => {
  switch (groupId) {
    case 'sport_leisure':
      // Crisp dumbbell glyph for gym, swim, sport & athletics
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
      // Crisp eighth-note / performance glyph for drama, dance & arts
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
      // Crisp house glyph for Family Hubs
      return (
        <g fill="#ffffff">
          <path d="M14 7.8L7.6 13H9.5V18.4H12.7V15.1H15.3V18.4H18.5V13H20.4L14 7.8Z" />
        </g>
      );
    case 'health':
      // Crisp medical cross glyph for CAMHS & mental wellbeing
      return (
        <g fill="#ffffff">
          <rect x="12.1" y="8.2" width="3.8" height="10.6" rx="1" />
          <rect x="8.7" y="11.6" width="10.6" height="3.8" rx="1" />
        </g>
      );
    case 'schools_college':
      // Crisp graduation cap glyph for school-based & college provision
      return (
        <g fill="#ffffff">
          <path d="M14 8.2L6.8 11.7L14 15.2L21.2 11.7L14 8.2Z" />
          <path d="M9.6 13.7V16.6C9.6 17.6 11.6 18.6 14 18.6C16.4 18.6 18.4 17.6 18.4 16.6V13.7L14 15.9L9.6 13.7Z" />
        </g>
      );
    case 'work_housing':
      // Crisp briefcase glyph for careers, employment & housing advice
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
      // Crisp two-person youth/community group glyph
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

/**
 * Distinct rounded-square category-symbol badge pin for Existing offer venues,
 * clearly distinguishable from teal population circles and amber teardrop Asylum pins.
 * Co-located venues with multiple offers show a small corner count indicator alongside the symbol.
 */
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

const isCautionStatus = (status?: string): boolean => {
  if (!status) return false;
  const s = status.toLowerCase();
  return s.includes('conflict') || s.includes('dated') || s.includes('interest') || s.includes('confirm venue');
};

const OfferActivityCard: React.FC<OfferActivityCardProps> = ({ offer }) => {
  const sources = getOfferSourceLinks(
    offer.sourceKeys,
    offer.directSourceUrl,
    offer.directSourceLabel
  );
  const symbolGroup = getSymbolGroupForCategory(offer.category);
  const primaryMeta = EXISTING_OFFER_GROUPS_BY_CODE[offer.primaryGroup];
  const secondaryGroups = offer.groups.filter((code) => code !== offer.primaryGroup);
  const caution = isCautionStatus(offer.verificationStatus);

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
              {offer.offerId && (
                <span className="mr-1.5 font-mono text-[10px] font-semibold text-blue-800">
                  {offer.offerId}
                </span>
              )}
              {offer.activity}
            </h4>
            <p className="text-[10.5px] font-medium text-slate-600">{offer.provider}</p>
          </div>
        </div>
        <span className={`shrink-0 text-[10px] font-semibold whitespace-nowrap ${symbolGroup.badgeClass}`}>
          {offer.category}
        </span>
      </div>

      {/* Master Matrix group & tier metadata (unboxed inline typography) */}
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 border-y border-slate-100 py-1 text-[10px] leading-snug text-slate-600">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full shrink-0"
            style={{ backgroundColor: primaryMeta.color }}
          />
          <span className="font-mono">{primaryMeta.code}</span>
          <span>{primaryMeta.shortLabel}</span>
        </span>
        {secondaryGroups.length > 0 && (
          <>
            <span className="text-slate-300">·</span>
            <span className="font-mono text-slate-500">
              Also {secondaryGroups.join(', ')}
            </span>
          </>
        )}
        <span className="text-slate-300">·</span>
        <span className="text-slate-500">{offer.supportTier || primaryMeta.supportTier}</span>
      </div>

      {offer.verificationStatus && (
        <div
          className={`text-[9.5px] font-semibold leading-snug ${
            caution ? 'text-amber-800' : 'text-slate-600'
          }`}
        >
          Status: {offer.verificationStatus}
        </div>
      )}

      {offer.isPublicContactPoint && (
        <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-800">
          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Public contact point (not a session venue)</span>
        </div>
      )}

      <dl className="grid grid-cols-1 gap-1 pt-0.5 text-[10.5px] leading-snug">
        <div>
          <dt className="inline font-semibold text-slate-700">Age &amp; eligibility: </dt>
          <dd className="inline text-slate-600">{offer.ageAndEligibility}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">
            {SCHEDULE_TYPE_LABEL[offer.scheduleType]}:{' '}
          </dt>
          <dd className="inline text-slate-600">{offer.sessionOrOpening}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Term / holidays: </dt>
          <dd className="inline text-slate-600">{offer.termHolidayPattern}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Price: </dt>
          <dd className="inline text-slate-600">{offer.price}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Booking / referral: </dt>
          <dd className="inline text-slate-600">{offer.bookingOrReferral}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">SEND / accessibility: </dt>
          <dd className="inline text-slate-600">{offer.accessibility}</dd>
        </div>
      </dl>

      {offer.baNotes && (
        <p className="rounded bg-slate-50 px-2 py-1 text-[9.5px] leading-snug text-slate-600 border border-slate-100">
          <span className="font-semibold text-slate-700">Notes: </span>
          {offer.baNotes}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-slate-100 pt-1.5 text-[10px]">
        <span className="text-slate-500">Checked {offer.checkedDate}</span>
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

interface OutreachCardProps {
  record: OutreachReferralRecord;
}

const OutreachCard: React.FC<OutreachCardProps> = ({ record }) => {
  const sources = getOfferSourceLinks(
    record.sourceKeys,
    record.directSourceUrl,
    record.directSourceLabel
  );
  const primaryMeta = EXISTING_OFFER_GROUPS_BY_CODE[record.primaryGroup];
  const secondaryGroups = record.groups.filter((code) => code !== record.primaryGroup);
  const caution = isCautionStatus(record.verificationStatus);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-2 space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-[11px] font-bold leading-snug text-slate-900">
            {record.offerId && (
              <span className="mr-1 font-mono text-[9.5px] font-semibold text-blue-800">
                {record.offerId}
              </span>
            )}
            {record.activity}
          </h4>
          <p className="text-[10px] font-medium text-slate-600">{record.provider}</p>
        </div>
        <span className="shrink-0 text-[9.5px] font-semibold text-slate-500 whitespace-nowrap">
          Unpinned route
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 border-y border-slate-100 py-0.5 text-[9.5px] text-slate-600">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
            style={{ backgroundColor: primaryMeta.color }}
          />
          <span className="font-mono">{primaryMeta.code}</span>
          <span>{primaryMeta.shortLabel}</span>
        </span>
        {secondaryGroups.length > 0 && (
          <>
            <span className="text-slate-300">·</span>
            <span className="font-mono text-slate-500">
              Also {secondaryGroups.join(', ')}
            </span>
          </>
        )}
      </div>

      {record.verificationStatus && (
        <div
          className={`text-[9.5px] font-semibold leading-snug ${
            caution ? 'text-amber-800' : 'text-slate-600'
          }`}
        >
          Status: {record.verificationStatus}
        </div>
      )}

      <dl className="space-y-0.5 text-[10px] leading-snug">
        <div>
          <dt className="inline font-semibold text-slate-700">Coverage: </dt>
          <dd className="inline text-slate-600">{record.coverage}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Age &amp; eligibility: </dt>
          <dd className="inline text-slate-600">{record.ageAndEligibility}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">
            {SCHEDULE_TYPE_LABEL[record.scheduleType]}:{' '}
          </dt>
          <dd className="inline text-slate-600">{record.sessionOrOpening}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Contact / referral: </dt>
          <dd className="inline text-slate-600">{record.contactOrReferralRoute}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Term / holidays: </dt>
          <dd className="inline text-slate-600">{record.termHolidayPattern}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">Price: </dt>
          <dd className="inline text-slate-600">{record.price}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-slate-700">SEND / accessibility: </dt>
          <dd className="inline text-slate-600">{record.accessibility}</dd>
        </div>
      </dl>

      {record.baNotes && (
        <p className="rounded bg-slate-50 px-1.5 py-1 text-[9.5px] leading-snug text-slate-600 border border-slate-100">
          <span className="font-semibold text-slate-700">Notes: </span>
          {record.baNotes}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-slate-100 pt-1 text-[9.5px]">
        <span className="text-slate-500">Checked {record.checkedDate}</span>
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
  onChangePrimaryGroupOnly,
  categoryFilter,
  onChangeCategoryFilter,
  searchQuery,
  onChangeSearchQuery,
  filteredVenues,
  totalFilteredOffers,
  filteredOutreachRecords,
  selectedVenueWithOffers,
  onSelectVenueId,
  onHoverVenueId,
  venueRecordRef,
  nearbyStopDepartures = [],
  nearbyDeparturesLoading = false,
  departuresTimeLabel,
  onSelectTransitStopId,
  onFilterSimulationToService,
}) => {
  const [venuesListOpen, setVenuesListOpen] = useState(false);
  const [outreachOpen, setOutreachOpen] = useState(false);
  const [symbolKeyOpen, setSymbolKeyOpen] = useState(false);
  const [guardrailsOpen, setGuardrailsOpen] = useState(false);

  const categoryCounts = useMemo(() => getExistingOfferCategoryCounts(), []);
  const groupCounts = useMemo(
    () => getExistingOfferGroupCounts(categoryFilter, searchQuery, primaryGroupOnly),
    [categoryFilter, searchQuery, primaryGroupOnly]
  );

  const visibleGroups = useMemo(() => {
    if (pillarFilter === 'all') return EXISTING_OFFER_GROUPS;
    return EXISTING_OFFER_GROUPS.filter((g) => g.dcmsPillarId === pillarFilter);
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

  const singleSelectedGroupMeta =
    selectedGroups.length === 1 ? EXISTING_OFFER_GROUPS_BY_CODE[selectedGroups[0]] : null;

  const autoOpenOutreach =
    outreachOpen ||
    (hasActiveFilter && filteredVenues.length === 0 && filteredOutreachRecords.length > 0);

  return (
    <div className="space-y-2.5 pt-2 border-t border-slate-200/80">
      {/* Subtitle & first-pass planning note */}
      <div className="space-y-0.5">
        <p className="text-[10.5px] font-semibold text-blue-900">
          {EXISTING_OFFER_SUBTITLE}
        </p>
        <p className="text-[10px] leading-snug text-slate-500">
          {EXISTING_OFFER_SCOPE_NOTE}
        </p>
      </div>

      {/* Filtered counts summary strip */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-lg border border-blue-100 bg-blue-50/70 px-1.5 py-1">
          <div className="font-mono text-xs font-bold tabular-nums text-blue-900">
            {filteredVenues.length}
            {hasActiveFilter && (
              <span className="text-[9.5px] font-normal text-blue-700/75">
                /{EXISTING_OFFER_VENUES.length}
              </span>
            )}
          </div>
          <div className="text-[9.5px] font-medium text-blue-800">Mapped venues</div>
        </div>
        <div className="rounded-lg border border-blue-100 bg-blue-50/70 px-1.5 py-1">
          <div className="font-mono text-xs font-bold tabular-nums text-blue-900">
            {totalFilteredOffers}
            {hasActiveFilter && (
              <span className="text-[9.5px] font-normal text-blue-700/75">
                /{EXISTING_OFFER_RECORDS.length}
              </span>
            )}
          </div>
          <div className="text-[9.5px] font-medium text-blue-800">Pinned offers</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1">
          <div className="font-mono text-xs font-bold tabular-nums text-slate-800">
            {filteredOutreachRecords.length}
            {hasActiveFilter && (
              <span className="text-[9.5px] font-normal text-slate-500">
                /{EXISTING_OFFER_OUTREACH_RECORDS.length}
              </span>
            )}
          </div>
          <div className="text-[9.5px] font-medium text-slate-600">Outreach routes</div>
        </div>
      </div>

      {/* Master Matrix Super Offer Groups (G01–G12) slicer */}
      <div
        aria-label="Master Matrix Offer Groups slicer"
        className="rounded-lg border border-slate-200 bg-slate-50/70 p-2 space-y-2"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-slate-900">
              Slice by Offer Group (G01–G12)
            </div>
            <div className="text-[9.5px] text-slate-500">
              {selectedGroups.length === 0
                ? pillarFilter === 'all'
                  ? 'All 12 official Master Matrix groups · click to slice'
                  : `Filtered by DCMS pillar (${visibleGroups.length} groups)`
                : `${selectedGroups.length} ${selectedGroups.length === 1 ? 'group' : 'groups'} active (${selectedGroups.join(', ')})`}
            </div>
          </div>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-800 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* DCMS Annex A Pillar quick filter + primary/cross-cutting switch */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <label htmlFor="existing-offer-pillar-select" className="sr-only">
              DCMS Annex A Stakeholder Pillar
            </label>
            <select
              id="existing-offer-pillar-select"
              value={pillarFilter}
              onChange={(e) => {
                const nextPillar = e.target.value as OfferDcmsPillarId | 'all';
                onChangePillarFilter(nextPillar);
                if (nextPillar !== 'all' && selectedGroups.length > 0) {
                  const kept = selectedGroups.filter(
                    (code) => EXISTING_OFFER_GROUPS_BY_CODE[code].dcmsPillarId === nextPillar
                  );
                  if (kept.length !== selectedGroups.length) {
                    onChangeSelectedGroups(kept);
                  }
                }
              }}
              className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[10.5px] font-medium text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="all">All 5 DCMS Annex A stakeholder pillars</option>
              {OFFER_DCMS_PILLARS.map((pillar) => (
                <option key={pillar.id} value={pillar.id}>
                  {pillar.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center justify-between gap-2 text-[10px] text-slate-600 cursor-pointer select-none">
            <span>Include cross-cutting group links (e.g. SEND at Mahdlo)</span>
            <input
              type="checkbox"
              checked={!primaryGroupOnly}
              onChange={(e) => onChangePrimaryGroupOnly(!e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer shrink-0"
            />
          </label>
        </div>

        {/* Interactive G01–G12 rows */}
        <div
          role="group"
          aria-label="Official offer groups G01 to G12"
          className="divide-y divide-slate-200/70 overflow-hidden rounded-md border border-slate-200 bg-white"
        >
          {visibleGroups.map((group) => {
            const isSelected = selectedGroups.includes(group.code);
            const counts = groupCounts[group.code];
            const isEmpty = counts.totalRecords === 0;
            const hasOnlyOutreach = counts.pinnedOffers === 0 && counts.outreachCount > 0;

            return (
              <button
                key={group.code}
                type="button"
                aria-pressed={isSelected}
                title={`${group.code}: ${group.name} (${group.supportTier})`}
                onClick={() => toggleGroup(group.code)}
                className={`flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'bg-blue-50/90 text-blue-950'
                    : isEmpty
                      ? 'bg-white text-slate-500 hover:bg-slate-50'
                      : 'bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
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
                  <span className="shrink-0 font-mono text-[10px] font-bold text-slate-700">
                    {group.code}
                  </span>
                  <span className="truncate text-[10.5px] font-medium">
                    {group.shortLabel}
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] tabular-nums whitespace-nowrap">
                  {isEmpty ? (
                    <span className="text-slate-400">0</span>
                  ) : hasOnlyOutreach ? (
                    <span className="text-slate-600" title="Outreach / referral routes only (unpinned)">
                      {counts.outreachCount} route{counts.outreachCount === 1 ? '' : 's'}
                    </span>
                  ) : (
                    <>
                      <span
                        className={`font-semibold ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}
                        title={`${counts.pinnedVenues} mapped venues · ${counts.pinnedOffers} pinned offers`}
                      >
                        {counts.pinnedOffers}
                      </span>
                      {counts.outreachCount > 0 && (
                        <span
                          className="text-[9.5px] text-slate-500"
                          title={`${counts.outreachCount} unpinned outreach/referral routes`}
                        >
                          +{counts.outreachCount}
                        </span>
                      )}
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Focused Master Matrix scope brief when 1 group is selected */}
        {singleSelectedGroupMeta && (
          <div className="rounded-md border border-blue-200/80 bg-white p-2 space-y-1 text-[10px] leading-snug">
            <div className="flex items-start justify-between gap-2">
              <div className="font-bold text-slate-900">
                <span className="font-mono text-blue-800">{singleSelectedGroupMeta.code}</span> ·{' '}
                {singleSelectedGroupMeta.name}
              </div>
            </div>
            <div className="text-slate-600">
              <span className="font-semibold text-slate-700">Tier:</span>{' '}
              {singleSelectedGroupMeta.supportTier} ·{' '}
              <span className="font-semibold text-slate-700">Youth Matters:</span>{' '}
              {singleSelectedGroupMeta.youthMattersPillar}
            </div>
            <div className="text-slate-600">
              <span className="font-semibold text-slate-700">Scope:</span>{' '}
              {singleSelectedGroupMeta.whatToCollate}
            </div>
            <div className="text-slate-600">
              <span className="font-semibold text-slate-700">Oldham sources:</span>{' '}
              {singleSelectedGroupMeta.whereToPull}
            </div>
            {singleSelectedGroupMeta.relatedLayerHint && (
              <div className="flex items-start gap-1 border-t border-slate-100 pt-1 font-medium text-blue-900">
                <Info className="mt-0.5 h-3 w-3 shrink-0 text-blue-700" aria-hidden="true" />
                <span>{singleSelectedGroupMeta.relatedLayerHint}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compact category filter + search */}
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="existing-offer-category-select"
            className="block text-[10px] font-semibold text-slate-600 mb-0.5"
          >
            Provider type
          </label>
          <select
            id="existing-offer-category-select"
            value={categoryFilter}
            onChange={(e) =>
              onChangeCategoryFilter(e.target.value as ExistingOfferCategory | 'all')
            }
            className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          >
            <option value="all">All types ({EXISTING_OFFER_RECORDS.length})</option>
            {EXISTING_OFFER_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat} ({categoryCounts[cat]})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="existing-offer-search"
            className="block text-[10px] font-semibold text-slate-600 mb-0.5"
          >
            Search venues, offers or group
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="existing-offer-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder="e.g. Mahdlo, G08, SEND, OL1"
              className="w-full rounded-md border border-slate-300 bg-white py-1 pl-6 pr-6 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Selected venue details + co-located activity cards */}
      {selectedVenueWithOffers && (
        <div
          ref={venueRecordRef}
          className="rounded-lg border border-blue-300 bg-blue-50/40 p-2.5 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-1.5 min-w-0">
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
                <p className="text-[10.5px] text-slate-600">
                  <span className="font-mono font-medium">
                    {selectedVenueWithOffers.venue.postcode}
                  </span>{' '}
                  · {selectedVenueWithOffers.offers.length}{' '}
                  {selectedVenueWithOffers.offers.length === 1 ? 'published offer' : 'published offers'}{' '}
                  ·{' '}
                  <span className="font-mono font-semibold text-blue-800">
                    {selectedVenueWithOffers.groupCodes.join(', ')}
                  </span>
                </p>
                <p className="text-[9.5px] text-slate-500">
                  Approximate postcode position (not entrance coordinates)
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

          {/* Nearby stops & next scheduled departures at the selected timetable time */}
          <div
            aria-label="Nearby public transport stops and next scheduled departures"
            className="rounded-lg border border-sky-200/90 bg-white p-2 space-y-1.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-100 pb-1">
              <div className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-900">
                <Clock className="h-3 w-3 text-sky-700 shrink-0" aria-hidden="true" />
                <span>Nearby stops &amp; next departures</span>
              </div>
              {departuresTimeLabel && (
                <span className="font-mono text-[9.5px] font-semibold text-slate-500 tabular-nums">
                  {departuresTimeLabel}
                </span>
              )}
            </div>

            {nearbyDeparturesLoading ? (
              <div className="flex items-center gap-1.5 py-1 text-[10.5px] text-slate-500">
                <Loader2 className="h-3 w-3 animate-spin shrink-0" aria-hidden="true" />
                <span>Loading scheduled departures…</span>
              </div>
            ) : nearbyStopDepartures.length === 0 ? (
              <p className="text-[10px] leading-snug text-slate-500">
                No scheduled departures within walking range in the next 2 hours at this time.
              </p>
            ) : (
              <div className="space-y-1.5">
                {nearbyStopDepartures.map((group) => {
                  const walkMin = Math.max(1, Math.round(group.distanceMeters / 75));
                  return (
                    <div
                      key={group.stop.id}
                      className="rounded-md border border-slate-100 bg-slate-50/75 px-2 py-1.5 space-y-1"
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
                          {group.distanceMeters} m · ~{walkMin} min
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
                                title="Follow this service in Timetable simulation"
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
                <p className="text-[9.5px] leading-snug text-slate-500">
                  Scheduled TfGM timetable times · click a service to follow it in Timetable simulation.
                </p>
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

      {/* Expandable mapped venues list */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <button
          type="button"
          aria-expanded={venuesListOpen || Boolean(searchQuery.trim())}
          onClick={() => setVenuesListOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-800 hover:bg-slate-50 rounded-lg cursor-pointer"
        >
          <span>Mapped venues ({filteredVenues.length})</span>
          {venuesListOpen || Boolean(searchQuery.trim()) ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {(venuesListOpen || Boolean(searchQuery.trim())) && (
          <div className="border-t border-slate-100 max-h-56 overflow-y-auto divide-y divide-slate-100">
            {filteredVenues.length === 0 ? (
              <p className="px-2.5 py-2 text-[10.5px] text-slate-500">
                No mapped venues match the current group or filter slice.
              </p>
            ) : (
              filteredVenues.map((entry) => {
                const isSelected =
                  selectedVenueWithOffers?.venue.venueId === entry.venue.venueId;
                return (
                  <button
                    key={entry.venue.venueId}
                    type="button"
                    onClick={() =>
                      onSelectVenueId(isSelected ? '' : entry.venue.venueId)
                    }
                    onMouseEnter={() => onHoverVenueId?.(entry.venue.venueId)}
                    onMouseLeave={() => onHoverVenueId?.(null)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-start justify-between gap-2 px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-1.5 min-w-0">
                      <ExistingOfferPinIcon
                        size="xs"
                        categories={entry.categories}
                        selected={isSelected}
                        className="mt-0.5 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold leading-snug text-slate-900 truncate">
                          {entry.venue.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 text-[10px] text-slate-500">
                          <span className="font-mono font-semibold text-blue-800">
                            {entry.groupCodes.join(', ')}
                          </span>
                          <span>·</span>
                          <span className="font-mono">{entry.venue.postcode}</span>
                          {entry.hasPublicContactPoint && (
                            <>
                              <span>·</span>
                              <span className="font-medium text-amber-800">
                                Public contact point
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] font-semibold tabular-nums text-slate-700 whitespace-nowrap">
                      {entry.offers.length}{' '}
                      {entry.offers.length === 1 ? 'offer' : 'offers'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Filtered Outreach and referral routes group (unpinned only) */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/70">
        <button
          type="button"
          aria-expanded={autoOpenOutreach}
          onClick={() => setOutreachOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-semibold text-slate-800 hover:bg-slate-100/70 rounded-lg cursor-pointer"
        >
          <div className="min-w-0">
            <span>
              Outreach and referral routes ({filteredOutreachRecords.length}
              {hasActiveFilter ? ` of ${EXISTING_OFFER_OUTREACH_RECORDS.length}` : ''})
            </span>
            <p className="text-[9.5px] font-normal text-slate-500">
              Borough outreach, targeted groups &amp; referral pathways (no map pins)
            </p>
          </div>
          {autoOpenOutreach ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {autoOpenOutreach && (
          <div className="border-t border-slate-200/80 p-2 space-y-2 max-h-64 overflow-y-auto">
            {filteredOutreachRecords.length === 0 ? (
              <p className="text-[10.5px] text-slate-500">
                No unpinned outreach or referral routes match the current slice.
              </p>
            ) : (
              filteredOutreachRecords.map((record) => (
                <OutreachCard key={record.id} record={record} />
              ))
            )}
          </div>
        )}
      </div>

      {/* Collapsible map symbol key */}
      <div className="rounded-lg border border-slate-200/80 bg-white">
        <button
          type="button"
          aria-expanded={symbolKeyOpen}
          onClick={() => setSymbolKeyOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[10.5px] font-semibold text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
        >
          <span>Map pin symbol key</span>
          {symbolKeyOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>
        {symbolKeyOpen && (
          <div
            aria-label="Existing offer map symbol key"
            className="border-t border-slate-100 px-2.5 py-2"
          >
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">
              {OFFER_SYMBOL_GROUPS.map((group) => (
                <div key={group.id} className="flex items-center gap-1.5 min-w-0">
                  <ExistingOfferPinIcon size="xs" groupId={group.id} className="shrink-0" />
                  <span className="truncate text-[10px] font-medium text-slate-700">
                    {group.label}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-1.5 border-t border-slate-100 pt-1 text-[9.5px] text-slate-500">
              Corner numbers mark venues with multiple co-located offers.
            </p>
          </div>
        )}
      </div>

      {/* Collapsible Master Matrix, 1 Dec 2026 Research Notes & BA Scope Guardrails */}
      <div className="rounded-lg border border-slate-200/80 bg-white">
        <button
          type="button"
          aria-expanded={guardrailsOpen}
          onClick={() => setGuardrailsOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[10.5px] font-semibold text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
        >
          <span>Master Matrix, {EXISTING_OFFER_RESEARCH_UPDATE_DATE} notes &amp; guardrails</span>
          {guardrailsOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>
        {guardrailsOpen && (
          <div className="border-t border-slate-100 px-2.5 py-2 space-y-2 text-[10px] leading-snug text-slate-600 max-h-72 overflow-y-auto">
            <p className="text-[9.5px] font-medium text-slate-500">
              Grounded in {EXISTING_OFFER_MASTER_MATRIX_SOURCE}.
            </p>
            <div className="space-y-1.5 border-b border-slate-100 pb-2">
              <div className="text-[10px] font-bold text-slate-900">
                Research update &amp; interpretation notes ({EXISTING_OFFER_RESEARCH_UPDATE_DATE})
              </div>
              {EXISTING_OFFER_RESEARCH_NOTES.map((note) => (
                <div key={note.id}>
                  <div className="font-semibold text-slate-800">{note.topic}</div>
                  <p>{note.detail}</p>
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold text-slate-900">BA scope guardrails</div>
              {EXISTING_OFFER_BA_GUARDRAILS.map((rule) => (
                <div key={rule.id}>
                  <div className="font-semibold text-slate-800">{rule.title}</div>
                  <p>{rule.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

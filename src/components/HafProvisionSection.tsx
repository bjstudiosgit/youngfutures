import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  HAF_ACTIVITY_THEMES,
  HAF_AGE_BANDS,
  HAF_ANNUAL_REPORT_2025_26,
  HAF_OFFICIAL_SOURCES,
  HAF_STATUS_META,
  HAF_STATUS_ORDER,
  OLDHAM_HAF_OFFERS,
  OLDHAM_HAF_SUMMARY,
  formatHafSourceHost,
  matchesHafAgeBand,
  type HafActivityThemeId,
  type HafAgeBandId,
  type HafEvidenceStatusId,
  type HafOfferRecord,
} from '../data/oldhamHafData';

interface HafPinIconProps {
  status?: HafEvidenceStatusId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  className?: string;
}

export const HafPinIcon: React.FC<HafPinIconProps> = ({
  status = 'winter_2026_confirmed',
  size = 'md',
  selected = false,
  className = '',
}) => {
  const meta = HAF_STATUS_META[status];
  const dims =
    size === 'xs'
      ? 'h-4 w-4'
      : size === 'sm'
        ? 'h-5 w-5'
        : size === 'lg'
          ? 'h-8 w-8'
          : 'h-7 w-7';
  const fill = selected ? meta.selectedColor : meta.color;
  const stroke = selected ? '#0f172a' : '#ffffff';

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
          d="M14 2.5C7.649 2.5 2.5 7.425 2.5 13.5C2.5 21.1 14 29.8 14 29.8C14 29.8 25.5 21.1 25.5 13.5C25.5 7.425 20.351 2.5 14 2.5Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 2.4 : 2}
          strokeLinejoin="round"
        />
        {/* Clean fork & spoon / holiday sun motif */}
        <circle cx="14" cy="13" r="3.4" fill="#ffffff" />
        <path
          d="M14 6.8V8.4M14 17.6V19.2M7.8 13H9.4M18.6 13H20.2M9.6 8.6L10.7 9.7M17.3 16.3L18.4 17.4M18.4 8.6L17.3 9.7M10.7 16.3L9.6 17.4"
          stroke="#ffffff"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
};

export interface HafProvisionSectionProps {
  selectedStatuses: readonly HafEvidenceStatusId[];
  onChangeSelectedStatuses: (next: HafEvidenceStatusId[]) => void;
  selectedActivities: readonly HafActivityThemeId[];
  onChangeSelectedActivities: (next: HafActivityThemeId[]) => void;
  ageBand: HafAgeBandId;
  onChangeAgeBand: (next: HafAgeBandId) => void;
  sendOnly: boolean;
  onChangeSendOnly: (next: boolean) => void;
  filteredOffers: readonly HafOfferRecord[];
  selectedOffer: HafOfferRecord | null;
  onSelectOfferId: (offerId: string) => void;
  detailCardRef?: React.RefObject<HTMLDivElement | null>;
}

export const HafProvisionSection: React.FC<HafProvisionSectionProps> = ({
  selectedStatuses,
  onChangeSelectedStatuses,
  selectedActivities,
  onChangeSelectedActivities,
  ageBand,
  onChangeAgeBand,
  sendOnly,
  onChangeSendOnly,
  filteredOffers,
  selectedOffer,
  onSelectOfferId,
  detailCardRef,
}) => {
  const [baselineOpen, setBaselineOpen] = useState(false);

  const hasActiveFilter =
    selectedStatuses.length > 0 ||
    selectedActivities.length > 0 ||
    ageBand !== 'all' ||
    sendOnly;

  const statusCounts = useMemo(() => {
    const counts: Record<HafEvidenceStatusId, number> = {
      winter_2026_confirmed: 0,
      listed_winter_unconfirmed: 0,
      previous_delivery: 0,
    };
    for (const offer of OLDHAM_HAF_OFFERS) {
      if (
        selectedActivities.length > 0 &&
        !selectedActivities.some((t) => offer.activityThemes.includes(t))
      ) {
        continue;
      }
      if (!matchesHafAgeBand(offer, ageBand)) continue;
      if (sendOnly && offer.sendLevel === 'standard') continue;
      counts[offer.evidenceStatusId] += 1;
    }
    return counts;
  }, [selectedActivities, ageBand, sendOnly]);

  const activityCounts = useMemo(() => {
    const counts: Record<HafActivityThemeId, number> = {
      sports: 0,
      play: 0,
      arts: 0,
      wellbeing_send: 0,
      outdoor: 0,
    };
    for (const offer of OLDHAM_HAF_OFFERS) {
      if (
        selectedStatuses.length > 0 &&
        !selectedStatuses.includes(offer.evidenceStatusId)
      ) {
        continue;
      }
      if (!matchesHafAgeBand(offer, ageBand)) continue;
      if (sendOnly && offer.sendLevel === 'standard') continue;
      for (const theme of offer.activityThemes) {
        counts[theme] += 1;
      }
    }
    return counts;
  }, [selectedStatuses, ageBand, sendOnly]);

  const filteredWinterCount = useMemo(
    () => filteredOffers.filter((o) => o.evidenceStatusId === 'winter_2026_confirmed').length,
    [filteredOffers]
  );

  const toggleStatus = (id: HafEvidenceStatusId) => {
    if (selectedStatuses.includes(id)) {
      onChangeSelectedStatuses(selectedStatuses.filter((s) => s !== id));
    } else {
      onChangeSelectedStatuses([...selectedStatuses, id]);
    }
  };

  const toggleActivity = (id: HafActivityThemeId) => {
    if (selectedActivities.includes(id)) {
      onChangeSelectedActivities(selectedActivities.filter((a) => a !== id));
    } else {
      onChangeSelectedActivities([...selectedActivities, id]);
    }
  };

  const handleResetFilters = () => {
    onChangeSelectedStatuses([]);
    onChangeSelectedActivities([]);
    onChangeAgeBand('all');
    onChangeSendOnly(false);
  };

  return (
    <div className="space-y-3 pt-2.5 border-t border-slate-200/80">
      {/* 1. Clean 1-line summary + Clear filters */}
      <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
        <div className="min-w-0 text-slate-600 truncate">
          <span className="font-semibold text-slate-900">{filteredOffers.length}</span>
          {hasActiveFilter && (
            <span className="text-slate-400">/{OLDHAM_HAF_SUMMARY.totalVenues}</span>
          )}{' '}
          venues
          <span className="mx-1.5 text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold text-orange-700">{filteredWinterCount}</span> Winter 2026
        </div>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-orange-700 hover:text-orange-900 hover:underline cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      {/* 2. Provision status checklist */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-slate-800">Status</span>
          {selectedStatuses.length > 0 && (
            <button
              type="button"
              onClick={() => onChangeSelectedStatuses([])}
              className="text-[10px] font-medium text-orange-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              Show all
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter HAF venues by provision status"
          className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200/90 bg-white"
        >
          {HAF_STATUS_ORDER.map((statusId) => {
            const meta = HAF_STATUS_META[statusId];
            const isSelected = selectedStatuses.includes(statusId);
            const count = statusCounts[statusId];

            return (
              <button
                key={statusId}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleStatus(statusId)}
                className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-600 ${
                  isSelected
                    ? 'bg-orange-50/90 text-orange-950'
                    : 'bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                      isSelected
                        ? 'border-orange-600 bg-orange-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span className="truncate text-[11px] font-medium">{meta.label}</span>
                </span>
                <span
                  className={`shrink-0 font-mono text-[10.5px] tabular-nums whitespace-nowrap ${
                    isSelected
                      ? 'font-semibold text-orange-900'
                      : count === 0
                        ? 'text-slate-300'
                        : 'text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Activity checklist */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-slate-800">Activity</span>
          {selectedActivities.length > 0 && (
            <button
              type="button"
              onClick={() => onChangeSelectedActivities([])}
              className="text-[10px] font-medium text-orange-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              Show all
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter HAF venues by activity"
          className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200/90 bg-white"
        >
          {HAF_ACTIVITY_THEMES.map((theme) => {
            const isSelected = selectedActivities.includes(theme.id);
            const count = activityCounts[theme.id];

            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleActivity(theme.id)}
                className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-600 ${
                  isSelected
                    ? 'bg-orange-50/90 text-orange-950'
                    : 'bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                      isSelected
                        ? 'border-orange-600 bg-orange-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: theme.color }}
                  />
                  <span className="truncate text-[11px] font-medium">{theme.label}</span>
                </span>
                <span
                  className={`shrink-0 font-mono text-[10.5px] tabular-nums whitespace-nowrap ${
                    isSelected
                      ? 'font-semibold text-orange-900'
                      : count === 0
                        ? 'text-slate-300'
                        : 'text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Age range & SEND filter */}
      <div className="space-y-2">
        <div className="space-y-1">
          <span className="block text-[11px] font-semibold text-slate-800">Age range</span>
          <div
            role="group"
            aria-label="Filter HAF venues by age range"
            className="grid grid-cols-5 gap-1 rounded-lg bg-slate-100 p-0.5"
          >
            {HAF_AGE_BANDS.map((band) => {
              const active = ageBand === band.id;
              return (
                <button
                  key={band.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeAgeBand(band.id)}
                  className={`rounded-md px-1 py-1 text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-white text-orange-800 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {band.id === 'all' ? 'All' : band.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1.5 text-[11px] text-slate-800 cursor-pointer select-none hover:bg-slate-50">
          <span className="font-medium">
            SEND provision noted ({OLDHAM_HAF_SUMMARY.sendNotedCount})
          </span>
          <input
            type="checkbox"
            checked={sendOnly}
            onChange={(e) => onChangeSendOnly(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-orange-600 focus:ring-orange-500 cursor-pointer shrink-0"
          />
        </label>
      </div>

      {/* 5. Selected HAF venue detail card */}
      {selectedOffer && (
        <div
          ref={detailCardRef}
          className="rounded-lg border border-orange-200 bg-orange-50/40 p-2.5 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <HafPinIcon
                size="sm"
                status={selectedOffer.evidenceStatusId}
                selected
                className="shrink-0 mt-0.5"
              />
              <div className="min-w-0">
                <h3 className="text-xs font-bold leading-snug text-slate-900">
                  {selectedOffer.venue}
                </h3>
                <p className="text-[10.5px] text-slate-600">
                  {[selectedOffer.street, selectedOffer.locality, selectedOffer.postcode]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <p className="text-[10px] text-slate-500">
                  {selectedOffer.wardName} · {selectedOffer.district} District
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectOfferId('')}
              aria-label="Close selected HAF venue details"
              className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-800 cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <article className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1.5">
            <div className="min-w-0">
              <h4 className="text-[11.5px] font-bold leading-snug text-slate-900">
                {selectedOffer.offerName}
              </h4>
              <p className="text-[10.5px] font-medium text-slate-600">{selectedOffer.provider}</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 border-y border-slate-100 py-1 text-[10px] leading-snug text-slate-600">
              <span
                className={`font-semibold ${
                  HAF_STATUS_META[selectedOffer.evidenceStatusId].textClass
                }`}
              >
                {HAF_STATUS_META[selectedOffer.evidenceStatusId].shortLabel}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>{selectedOffer.activityCategory}</span>
            </div>

            <dl className="grid grid-cols-1 gap-1 pt-0.5 text-[10.5px] leading-snug">
              <div>
                <dt className="inline font-semibold text-slate-700">Ages: </dt>
                <dd className="inline text-slate-600">
                  {selectedOffer.ageRange ? `${selectedOffer.ageRange} years` : 'Not specified'}
                </dd>
              </div>
              {selectedOffer.advertisedDatesOrPeriod && (
                <div>
                  <dt className="inline font-semibold text-slate-700">Dates / period: </dt>
                  <dd className="inline text-slate-600 tabular-nums">
                    {selectedOffer.advertisedDatesOrPeriod}
                  </dd>
                </div>
              )}
              {selectedOffer.sessionTime && (
                <div>
                  <dt className="inline font-semibold text-slate-700">Session time: </dt>
                  <dd className="inline text-slate-600 tabular-nums">
                    {selectedOffer.sessionTime}
                  </dd>
                </div>
              )}
              {selectedOffer.capacity && (
                <div>
                  <dt className="inline font-semibold text-slate-700">Capacity: </dt>
                  <dd className="inline text-slate-600 tabular-nums">{selectedOffer.capacity}</dd>
                </div>
              )}
              {selectedOffer.sendProvision && (
                <div>
                  <dt className="inline font-semibold text-teal-800">SEND provision: </dt>
                  <dd className="inline text-slate-700">{selectedOffer.sendProvision}</dd>
                </div>
              )}
              <div>
                <dt className="inline font-semibold text-slate-700">Cost: </dt>
                <dd className="inline text-slate-600">{selectedOffer.cost}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-slate-700">Eligibility: </dt>
                <dd className="inline text-slate-600">{selectedOffer.eligibility}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-slate-100 pt-1.5 text-[10px]">
              <span className="text-slate-400 tabular-nums">
                {selectedOffer.offerId} · Checked {selectedOffer.checkedDate}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {selectedOffer.sourceUrl && (
                  <a
                    href={selectedOffer.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-orange-700 hover:underline"
                  >
                    <span>{formatHafSourceHost(selectedOffer.sourceUrl)}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
                {selectedOffer.secondarySourceUrl && (
                  <a
                    href={selectedOffer.secondarySourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                  >
                    <span>{formatHafSourceHost(selectedOffer.secondarySourceUrl)}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* 6. Quiet collapsible 2025/26 Annual Report baseline & coverage note */}
      <div className="border-t border-slate-200/80 pt-1">
        <button
          type="button"
          aria-expanded={baselineOpen}
          onClick={() => setBaselineOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 py-1.5 text-left text-[10.5px] font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <span>2025/26 HAF baseline &amp; coverage</span>
          {baselineOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          )}
        </button>

        {baselineOpen && (
          <div className="space-y-2 pb-1 text-[10.5px] leading-snug text-slate-600">
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg border border-slate-200/80 bg-slate-50/70 p-2 tabular-nums">
              <div>
                <dt className="text-[9.5px] text-slate-500">Providers / venues</dt>
                <dd className="font-mono font-semibold text-slate-900">
                  {HAF_ANNUAL_REPORT_2025_26.providers} / {HAF_ANNUAL_REPORT_2025_26.deliveryVenues}
                </dd>
              </div>
              <div>
                <dt className="text-[9.5px] text-slate-500">Total sessions</dt>
                <dd className="font-mono font-semibold text-slate-900">
                  {HAF_ANNUAL_REPORT_2025_26.totalSessions.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[9.5px] text-slate-500">Primary / Secondary</dt>
                <dd className="font-mono font-semibold text-slate-900">
                  {HAF_ANNUAL_REPORT_2025_26.primaryAttendees.toLocaleString()} /{' '}
                  {HAF_ANNUAL_REPORT_2025_26.secondaryAttendees.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[9.5px] text-slate-500">SEND attendees</dt>
                <dd className="font-mono font-semibold text-teal-800">
                  {HAF_ANNUAL_REPORT_2025_26.sendParticipants.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[9.5px] text-slate-500">Programme spend</dt>
                <dd className="font-mono font-semibold text-slate-900">
                  {HAF_ANNUAL_REPORT_2025_26.expenditureGbp}
                </dd>
              </div>
              <div>
                <dt className="text-[9.5px] text-slate-500">Mapped register</dt>
                <dd className="font-mono font-semibold text-orange-800">
                  {OLDHAM_HAF_SUMMARY.totalVenues} of {HAF_ANNUAL_REPORT_2025_26.deliveryVenues}
                </dd>
              </div>
            </dl>

            <p className="text-[10px] text-slate-500">
              Seasons: Easter {HAF_ANNUAL_REPORT_2025_26.easterSessions.toLocaleString()} · Summer{' '}
              {HAF_ANNUAL_REPORT_2025_26.summerSessions.toLocaleString()} · October{' '}
              {HAF_ANNUAL_REPORT_2025_26.octoberSessions.toLocaleString()} · Winter{' '}
              {HAF_ANNUAL_REPORT_2025_26.winterSessions.toLocaleString()}.{' '}
              {HAF_ANNUAL_REPORT_2025_26.coverageNote}
            </p>

            <p className="text-[10px] text-slate-500">
              HAF team: {HAF_ANNUAL_REPORT_2025_26.teamEmail} ·{' '}
              {HAF_ANNUAL_REPORT_2025_26.teamPhone}
            </p>

            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
              {HAF_OFFICIAL_SOURCES.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-orange-700 hover:underline"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const HafProvisionLegend: React.FC = () => {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-semibold text-slate-800">
        HAF (Holiday Activities &amp; Food)
      </div>
      <div className="space-y-1">
        {HAF_STATUS_ORDER.map((statusId) => {
          const meta = HAF_STATUS_META[statusId];
          return (
            <div key={statusId} className="flex items-center gap-2 text-[10.5px] text-slate-700">
              <HafPinIcon size="xs" status={statusId} className="shrink-0" />
              <span>{meta.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

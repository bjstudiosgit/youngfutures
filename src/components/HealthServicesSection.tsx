import React, { useState } from 'react';
import {
  Brain,
  Building2,
  Bus,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  HeartHandshake,
  Info,
  MapPin,
  Phone,
  Search,
  ShieldPlus,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  HEALTH_AGE_FILTER_OPTIONS,
  HEALTH_CATEGORY_META,
  HEALTH_CATEGORY_ORDER,
  HEALTH_DELIVERY_SETTING_LABEL,
  HEALTH_SERVICES_CHECKED_DATE,
  HEALTH_SUMMARY,
  HEALTH_UNRESOLVED_AUDIT,
  HEALTH_VENUE_BY_ID,
  HEALTH_WARDS,
  type HealthAgeBandFilter,
  type HealthClinicTimePreset,
  type HealthServiceCategory,
  type HealthServiceRecord,
  type HealthVenueWithServices,
} from '../data/healthServicesData';
import type { AccessDirection } from '../lib/transitAccessTypes';

export interface HealthVenueCluster {
  clusterId: string;
  lat: number;
  lng: number;
  venues: HealthVenueWithServices[];
  totalPatientFacingServices: number;
  primaryCategory: HealthServiceCategory;
  isCluster: boolean;
}

/**
 * Spatial clustering for verified patient-facing health venues at borough zoom.
 * Expands automatically into individual building pins once zoomed in (zoom >= 14).
 */
export function clusterHealthVenues(
  venues: readonly HealthVenueWithServices[],
  zoom: number
): HealthVenueCluster[] {
  if (venues.length === 0) return [];
  if (zoom >= 14) {
    return venues.map((v) => ({
      clusterId: `venue:${v.venue.venueId}`,
      lat: v.venue.lat,
      lng: v.venue.lng,
      venues: [v],
      totalPatientFacingServices: v.patientFacingServices.length,
      primaryCategory: v.primaryCategory,
      isCluster: false,
    }));
  }

  // Approximate degree grid step tuned to Oldham's ~12 km span at zoom 11–13
  const thresholdDeg = zoom <= 11 ? 0.018 : zoom <= 12 ? 0.011 : 0.006;
  const used = new Set<number>();
  const clusters: HealthVenueCluster[] = [];

  for (let i = 0; i < venues.length; i += 1) {
    if (used.has(i)) continue;
    used.add(i);
    const seed = venues[i];
    const group: HealthVenueWithServices[] = [seed];

    for (let j = i + 1; j < venues.length; j += 1) {
      if (used.has(j)) continue;
      const cand = venues[j];
      const dLat = Math.abs(cand.venue.lat - seed.venue.lat);
      const dLng = Math.abs(cand.venue.lng - seed.venue.lng) * 0.6;
      if (Math.hypot(dLat, dLng) <= thresholdDeg) {
        used.add(j);
        group.push(cand);
      }
    }

    if (group.length === 1) {
      clusters.push({
        clusterId: `venue:${seed.venue.venueId}`,
        lat: seed.venue.lat,
        lng: seed.venue.lng,
        venues: group,
        totalPatientFacingServices: seed.patientFacingServices.length,
        primaryCategory: seed.primaryCategory,
        isCluster: false,
      });
    } else {
      const avgLat = group.reduce((sum, g) => sum + g.venue.lat, 0) / group.length;
      const avgLng = group.reduce((sum, g) => sum + g.venue.lng, 0) / group.length;
      const totalServices = group.reduce((sum, g) => sum + g.patientFacingServices.length, 0);
      clusters.push({
        clusterId: `cluster:${group.map((g) => g.venue.venueId).sort().join('|')}`,
        lat: avgLat,
        lng: avgLng,
        venues: group,
        totalPatientFacingServices: totalServices,
        primaryCategory: group[0].primaryCategory,
        isCluster: true,
      });
    }
  }
  return clusters;
}

export const HealthCategoryGlyph: React.FC<{
  category: HealthServiceCategory;
  className?: string;
}> = ({ category, className = 'h-3.5 w-3.5' }) => {
  switch (category) {
    case 'gp_surgery':
      return <Stethoscope className={className} aria-hidden="true" />;
    case 'community_health_centre':
      return <Building2 className={className} aria-hidden="true" />;
    case 'cyp_mental_health':
      return <Brain className={className} aria-hidden="true" />;
    case 'school_nursing':
      return <HeartHandshake className={className} aria-hidden="true" />;
    case 'sexual_health_substance':
      return <ShieldPlus className={className} aria-hidden="true" />;
  }
};

export const HealthVenuePinIcon: React.FC<{
  category: HealthServiceCategory;
  serviceCount: number;
  selected?: boolean;
  hovered?: boolean;
}> = ({ category, serviceCount, selected = false, hovered = false }) => {
  const meta = HEALTH_CATEGORY_META[category];
  const scaleClass = selected ? 'scale-115' : hovered ? 'scale-108' : '';
  return (
    <div
      className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 shadow-md transition-transform ${scaleClass} ${
        selected
          ? 'border-slate-950 ring-2 ring-white/95'
          : hovered
            ? 'border-white ring-2 ring-slate-900/40'
            : 'border-white'
      }`}
      style={{ backgroundColor: meta.color }}
    >
      <HealthCategoryGlyph category={category} className="h-3.5 w-3.5 text-white" />
      {serviceCount > 1 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-slate-900 px-1 font-mono text-[9px] font-bold text-white tabular-nums">
          {serviceCount}
        </span>
      )}
    </div>
  );
};

export const HealthClusterPin: React.FC<{
  venueCount: number;
  serviceCount: number;
  hovered?: boolean;
}> = ({ venueCount, serviceCount, hovered = false }) => {
  const size = venueCount >= 8 ? 'h-10 w-10' : venueCount >= 4 ? 'h-9 w-9' : 'h-8 w-8';
  return (
    <div
      className={`relative flex ${size} flex-col items-center justify-center rounded-full border-2 border-white bg-teal-900 text-white shadow-lg transition-transform ${
        hovered ? 'scale-110 ring-2 ring-teal-500/60' : ''
      }`}
      title={`${venueCount} health venues (${serviceCount} verified clinic services) — click to zoom`}
    >
      <span className="font-mono text-[11px] font-bold leading-none tabular-nums">
        {venueCount}
      </span>
      <span className="text-[7.5px] font-semibold uppercase tracking-tight text-teal-100 leading-none mt-0.5">
        sites
      </span>
    </div>
  );
};

export interface HealthServicesSectionProps {
  search: string;
  onChangeSearch: (next: string) => void;
  categoryFilter: HealthServiceCategory | 'all';
  onChangeCategoryFilter: (next: HealthServiceCategory | 'all') => void;
  wardFilter: string | 'all';
  onChangeWardFilter: (next: string | 'all') => void;
  ageFilter: HealthAgeBandFilter | 'all';
  onChangeAgeFilter: (next: HealthAgeBandFilter | 'all') => void;
  filteredVenues: readonly HealthVenueWithServices[];
  filteredNonMappedServices: readonly HealthServiceRecord[];
  totalFilteredMappedServices: number;
  selectedVenueWithServices: HealthVenueWithServices | null;
  onSelectVenueId: (venueId: string, focusOnMap?: boolean) => void;
  onHoverVenueId?: (venueId: string | null) => void;
  onAnalyseVenueTransport: (
    venue: HealthVenueWithServices,
    direction: AccessDirection,
    optionalTimeSec?: number
  ) => void;
  detailRef?: React.RefObject<HTMLDivElement | null>;
}

export const HealthServicesSection: React.FC<HealthServicesSectionProps> = ({
  search,
  onChangeSearch,
  categoryFilter,
  onChangeCategoryFilter,
  wardFilter,
  onChangeWardFilter,
  ageFilter,
  onChangeAgeFilter,
  filteredVenues,
  filteredNonMappedServices,
  totalFilteredMappedServices,
  selectedVenueWithServices,
  onSelectVenueId,
  onHoverVenueId,
  onAnalyseVenueTransport,
  detailRef,
}) => {
  const [nonMappedOpen, setNonMappedOpen] = useState(false);
  const [downloadsOpen, setDownloadsOpen] = useState(false);

  const hasActiveFilters =
    search.trim() !== '' ||
    categoryFilter !== 'all' ||
    wardFilter !== 'all' ||
    ageFilter !== 'all';

  // Aggregate unique published clinic time presets across patient-facing services at the selected venue
  const selectedVenuePresets: HealthClinicTimePreset[] = [];
  if (selectedVenueWithServices) {
    const seen = new Set<string>();
    for (const svc of selectedVenueWithServices.patientFacingServices) {
      for (const preset of svc.clinicTimePresets) {
        const key = `${preset.label}|${preset.timeSec}`;
        if (!seen.has(key)) {
          seen.add(key);
          selectedVenuePresets.push(preset);
        }
      }
    }
  }

  return (
    <div className="space-y-2.5 text-[11px] text-slate-700">
      {/* Headline verified counts (kept separate: services vs venues; unverified excluded) */}
      <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-slate-200 bg-slate-50/90 p-2 text-center">
        <div>
          <div className="font-mono text-[13px] font-bold text-slate-950 tabular-nums">
            {filteredVenues.length}
            {hasActiveFilters && (
              <span className="text-[10px] font-normal text-slate-400">
                /{HEALTH_SUMMARY.verifiedMappedVenues}
              </span>
            )}
          </div>
          <div className="text-[9.5px] font-medium text-slate-600 leading-tight">
            Mapped venues
          </div>
        </div>
        <div className="border-x border-slate-200 px-1">
          <div className="font-mono text-[13px] font-bold text-teal-900 tabular-nums">
            {totalFilteredMappedServices}
            {hasActiveFilters && (
              <span className="text-[10px] font-normal text-slate-400">
                /{HEALTH_SUMMARY.verifiedPatientFacingServices}
              </span>
            )}
          </div>
          <div className="text-[9.5px] font-medium text-slate-600 leading-tight">
            Clinic services
          </div>
        </div>
        <div>
          <div className="font-mono text-[13px] font-bold text-amber-900 tabular-nums">
            {filteredNonMappedServices.length}
          </div>
          <div className="text-[9.5px] font-medium text-slate-600 leading-tight">
            Outreach / online
          </div>
        </div>
      </div>

      {/* Search by service, practice, ODS code or postcode */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder="Search service, GP practice, ODS code or postcode…"
          aria-label="Search health services by name, practice, ODS code, or postcode"
          className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white pl-8 pr-7 py-1 text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
        />
        {search && (
          <button
            type="button"
            onClick={() => onChangeSearch('')}
            aria-label="Clear health service search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category filter buttons with distinct accessible icons */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          <span>Service category</span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onChangeSearch('');
                onChangeCategoryFilter('all');
                onChangeWardFilter('all');
                onChangeAgeFilter('all');
              }}
              className="text-[10px] font-semibold normal-case text-teal-800 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter health services by category">
          <button
            type="button"
            aria-pressed={categoryFilter === 'all'}
            onClick={() => onChangeCategoryFilter('all')}
            className={`rounded-md border px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
              categoryFilter === 'all'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            All categories
          </button>
          {HEALTH_CATEGORY_ORDER.map((cat) => {
            const meta = HEALTH_CATEGORY_META[cat];
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeCategoryFilter(active ? 'all' : cat)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-white shrink-0"
                  style={{ backgroundColor: meta.color }}
                >
                  <HealthCategoryGlyph category={cat} className="h-2.5 w-2.5" />
                </span>
                <span>{meta.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ward & Published age-eligibility filters */}
      <div className="grid grid-cols-2 gap-1.5">
        <label className="space-y-0.5">
          <span className="block text-[10px] font-semibold text-slate-600">
            Venue ward (location)
          </span>
          <select
            value={wardFilter}
            onChange={(e) => onChangeWardFilter(e.target.value)}
            aria-label="Filter health venues by ward location"
            className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[10.5px] text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          >
            <option value="all">All wards ({HEALTH_WARDS.length})</option>
            {HEALTH_WARDS.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-0.5">
          <span className="block text-[10px] font-semibold text-slate-600">
            Published age group
          </span>
          <select
            value={ageFilter}
            onChange={(e) => onChangeAgeFilter(e.target.value as HealthAgeBandFilter | 'all')}
            aria-label="Filter health services by published age eligibility"
            className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[10.5px] text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          >
            {HEALTH_AGE_FILTER_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Selected Venue Shared-Site Detail Card */}
      {selectedVenueWithServices && (
        <div
          ref={detailRef}
          className="rounded-lg border-2 border-teal-700/80 bg-white p-2.5 shadow-sm space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full text-white shrink-0"
                  style={{
                    backgroundColor:
                      HEALTH_CATEGORY_META[selectedVenueWithServices.primaryCategory].color,
                  }}
                >
                  <HealthCategoryGlyph
                    category={selectedVenueWithServices.primaryCategory}
                    className="h-3 w-3"
                  />
                </span>
                <h4 className="text-[12px] font-bold text-slate-950 leading-snug">
                  {selectedVenueWithServices.venue.venueName}
                </h4>
              </div>
              <p className="text-[10.5px] text-slate-600 leading-snug">
                {selectedVenueWithServices.venue.address},{' '}
                <span className="font-mono font-semibold text-slate-800">
                  {selectedVenueWithServices.venue.postcode}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-500">
                <span>
                  <strong className="text-slate-700">
                    {selectedVenueWithServices.venue.wardName}
                  </strong>{' '}
                  ({selectedVenueWithServices.venue.district} District)
                </span>
                <span>·</span>
                <span className="font-mono text-[9.5px]">
                  ID: {selectedVenueWithServices.venue.venueId}
                  {selectedVenueWithServices.venue.reusedExistingVenueId
                    ? ' (shared existing venue)'
                    : ''}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectVenueId('', false)}
              aria-label="Close health venue details"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Ward location disclaimer */}
          <div className="flex items-start gap-1.5 rounded-md bg-slate-50 px-2 py-1.5 text-[10px] text-slate-600 leading-snug">
            <Info className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
            <span>
              Ward ({selectedVenueWithServices.venue.wardName},{' '}
              <span className="font-mono">{selectedVenueWithServices.venue.wardCode}</span>) marks
              physical location only and does not define patient catchment. Pin position:{' '}
              {selectedVenueWithServices.venue.coordinateSource}.
            </span>
          </div>

          {/* Public transport accessibility integration */}
          <div className="rounded-md border border-teal-200 bg-teal-50/70 p-2 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-teal-950">
                <Bus className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Public transport access to this venue</span>
              </div>
              <span className="text-[9px] font-semibold uppercase tracking-wide text-teal-800">
                Timetable estimate
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onAnalyseVenueTransport(selectedVenueWithServices, 'getting_there')}
                className="rounded-md bg-teal-700 px-2 py-1.5 text-[10.5px] font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
              >
                Journeys to venue
              </button>
              <button
                type="button"
                onClick={() => onAnalyseVenueTransport(selectedVenueWithServices, 'getting_home')}
                className="rounded-md border border-teal-700 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-teal-900 hover:bg-teal-50 transition-colors cursor-pointer"
              >
                Journeys home
              </button>
            </div>
            {selectedVenuePresets.length > 0 && (
              <div className="space-y-1 pt-0.5">
                <div className="text-[9.5px] font-semibold text-teal-900">
                  Check published clinic / session times:
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedVenuePresets.map((preset) => (
                    <button
                      key={`${preset.label}-${preset.timeSec}`}
                      type="button"
                      onClick={() =>
                        onAnalyseVenueTransport(
                          selectedVenueWithServices,
                          'getting_there',
                          preset.timeSec
                        )
                      }
                      className="inline-flex items-center gap-1 rounded border border-teal-300 bg-white px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-teal-900 hover:bg-teal-100 cursor-pointer"
                    >
                      <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="text-[9.5px] leading-snug text-teal-900/85">
              Scheduled TfGM bus/Metrolink estimate only — separate from clinical eligibility, GP
              registration status, and appointment availability.
            </p>
          </div>

          {/* Linked services list (handles shared sites transparently) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <span>
                {selectedVenueWithServices.services.length > 1
                  ? `Shared site · ${selectedVenueWithServices.services.length} linked services`
                  : 'Verified linked service'}
              </span>
              <span className="font-mono normal-case text-slate-500">
                Checked {HEALTH_SERVICES_CHECKED_DATE}
              </span>
            </div>

            <div className="space-y-2">
              {selectedVenueWithServices.services.map((svc) => {
                const meta = HEALTH_CATEGORY_META[svc.category];
                const isPatientFacing = svc.deliverySetting === 'patient_facing_clinic';
                return (
                  <div
                    key={svc.serviceId}
                    className={`rounded-md border p-2 space-y-1.5 ${
                      isPatientFacing
                        ? 'border-slate-200 bg-white'
                        : 'border-amber-200 bg-amber-50/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11.5px] font-bold text-slate-950 leading-snug">
                          {svc.serviceName}
                        </div>
                        <div className="text-[10px] text-slate-600">{svc.provider}</div>
                      </div>
                      {svc.nhsOrgCode && (
                        <span className="shrink-0 rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-slate-700">
                          ODS {svc.nhsOrgCode}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[9.5px]">
                      <span
                        className={`rounded border px-1.5 py-0.5 font-semibold ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
                      >
                        {meta.shortLabel}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-semibold ${
                          isPatientFacing
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                            : 'border-amber-300 bg-amber-100 text-amber-950'
                        }`}
                      >
                        {HEALTH_DELIVERY_SETTING_LABEL[svc.deliverySetting]}
                      </span>
                    </div>

                    <dl className="grid grid-cols-1 gap-1 text-[10px] leading-snug">
                      <div>
                        <dt className="inline font-semibold text-slate-700">Age eligibility: </dt>
                        <dd className="inline text-slate-600">{svc.ageEligibility}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-700">
                          Geographic eligibility:{' '}
                        </dt>
                        <dd className="inline text-slate-600">{svc.geographicEligibility}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-700">
                          Access &amp; referral:{' '}
                        </dt>
                        <dd className="inline text-slate-600">{svc.accessArrangements}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-700">
                          Published hours:{' '}
                        </dt>
                        <dd className="inline text-slate-600">{svc.openingTimes}</dd>
                      </div>
                      {svc.telephone && (
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                          <span className="font-mono text-slate-800">{svc.telephone}</span>
                        </div>
                      )}
                    </dl>

                    {svc.notes && (
                      <p className="rounded bg-slate-50 px-1.5 py-1 text-[9.5px] text-slate-600 leading-snug">
                        {svc.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-1 text-[9.5px] text-slate-500">
                      <div className="flex items-center gap-2">
                        {svc.website && (
                          <a
                            href={svc.website}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 font-semibold text-teal-800 hover:underline"
                          >
                            <span>Website</span>
                            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                          </a>
                        )}
                        <a
                          href={svc.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 font-semibold text-slate-700 hover:underline"
                        >
                          <span>Source</span>
                          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                        </a>
                      </div>
                      <span className="font-mono text-[9px] text-slate-400">
                        Verified {svc.dateChecked}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Matching Mapped Patient-Facing Venues List */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          <span>Mapped patient-facing venues ({filteredVenues.length})</span>
          <span className="normal-case font-normal text-slate-400">Click to inspect</span>
        </div>

        {filteredVenues.length === 0 ? (
          <div className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-3 text-center text-[10.5px] text-slate-500">
            No mapped patient-facing venues match these filters.
            {filteredNonMappedServices.length > 0 && (
              <span className="block mt-0.5 text-amber-800">
                See {filteredNonMappedServices.length} matching outreach / school-delivered /
                digital services below.
              </span>
            )}
          </div>
        ) : (
          <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white">
            {filteredVenues.map((item) => {
              const isSelected = selectedVenueWithServices?.venue.venueId === item.venue.venueId;
              const meta = HEALTH_CATEGORY_META[item.primaryCategory];
              return (
                <li key={item.venue.venueId}>
                  <button
                    type="button"
                    onClick={() => onSelectVenueId(item.venue.venueId, true)}
                    onMouseEnter={() => onHoverVenueId?.(item.venue.venueId)}
                    onMouseLeave={() => onHoverVenueId?.(null)}
                    className={`flex w-full items-start gap-2 px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-teal-50/90' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: meta.color }}
                    >
                      <HealthCategoryGlyph category={item.primaryCategory} className="h-3 w-3" />
                    </span>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate text-[11px] font-semibold text-slate-900">
                          {item.venue.venueName}
                        </span>
                        {item.patientFacingServices.length > 1 && (
                          <span className="shrink-0 rounded bg-slate-100 px-1 py-0.5 font-mono text-[9px] font-bold text-slate-700 tabular-nums">
                            {item.patientFacingServices.length} svcs
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[9.5px] text-slate-500">
                        <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {item.venue.wardName} ·{' '}
                          <span className="font-mono">{item.venue.postcode}</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Collapsible Non-Mapped Services (Outreach, School-Delivered, Online/Text, Team Bases) */}
      <div className="rounded-lg border border-amber-200/90 bg-amber-50/50">
        <button
          type="button"
          aria-expanded={nonMappedOpen}
          onClick={() => setNonMappedOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-amber-950">
              Outreach, school-delivered &amp; digital services ({filteredNonMappedServices.length})
            </div>
            <div className="text-[9.5px] text-amber-900/80">
              Verified public services not mapped as walk-in clinics
            </div>
          </div>
          {nonMappedOpen ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-amber-800" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-amber-800" />
          )}
        </button>

        {nonMappedOpen && (
          <div className="border-t border-amber-200/70 divide-y divide-amber-200/50 max-h-64 overflow-y-auto px-2.5 py-1">
            {filteredNonMappedServices.length === 0 ? (
              <p className="py-2 text-[10px] text-amber-900/80">
                No non-mapped services match the active filter.
              </p>
            ) : (
              filteredNonMappedServices.map((svc) => {
                const baseVenue = svc.venueId ? HEALTH_VENUE_BY_ID[svc.venueId] : null;
                return (
                  <div key={svc.serviceId} className="py-2 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-[10.5px] text-slate-950 leading-snug">
                        {svc.serviceName}
                      </div>
                      <span className="shrink-0 rounded border border-amber-300 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-amber-950">
                        {HEALTH_DELIVERY_SETTING_LABEL[svc.deliverySetting]}
                      </span>
                    </div>
                    <div className="text-[9.5px] text-slate-600">{svc.provider}</div>
                    <div className="text-[9.5px] text-slate-700 leading-snug">
                      <strong>Ages:</strong> {svc.ageEligibility} · <strong>Access:</strong>{' '}
                      {svc.accessArrangements}
                    </div>
                    {baseVenue && (
                      <div className="text-[9.5px] text-slate-500">
                        Published team base: {baseVenue.venueName} ({baseVenue.postcode},{' '}
                        {baseVenue.wardName})
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[9.5px] text-slate-500">
                      <span className="font-mono text-slate-700">{svc.telephone}</span>
                      <a
                        href={svc.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 font-semibold text-teal-800 hover:underline"
                      >
                        <span>Source</span>
                        <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Collapsible Reusable CSV/GeoJSON Exports & Unresolved Audit Summary */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/80">
        <button
          type="button"
          aria-expanded={downloadsOpen}
          onClick={() => setDownloadsOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-700">
            <Download className="h-3 w-3 text-slate-500" aria-hidden="true" />
            <span>
              Data exports &amp; audit ({HEALTH_UNRESOLVED_AUDIT.length} excluded/unresolved)
            </span>
          </div>
          {downloadsOpen ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          )}
        </button>

        {downloadsOpen && (
          <div className="border-t border-slate-200/80 px-2.5 py-2 space-y-1.5 text-[10px]">
            <p className="text-slate-600 leading-snug">
              Checked {HEALTH_SERVICES_CHECKED_DATE}. Inactive/merged practices, duplicate entries,
              private aesthetics clinics, and admin offices are excluded from mapped totals and
              logged in the audit CSV.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Venues CSV', href: '/data/health-services/oldham-health-venues.csv' },
                { label: 'Services CSV', href: '/data/health-services/oldham-health-services.csv' },
                { label: 'Venues GeoJSON', href: '/data/health-services/oldham-health-venues.geojson' },
                {
                  label: 'Unresolved Audit CSV',
                  href: '/data/health-services/oldham-health-unresolved-audit.csv',
                },
                { label: 'Source Manifest', href: '/data/health-services/source-manifest.json' },
              ].map((file) => (
                <a
                  key={file.href}
                  href={file.href}
                  download
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-[9.5px] font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Download className="h-2.5 w-2.5 text-teal-700" aria-hidden="true" />
                  <span>{file.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  ExternalLink,
  HelpCircle,
  Info,
  MapPin,
  Search,
  UserCheck,
} from 'lucide-react';
import {
  APPRENTICESHIP_16_17_COMPARATORS,
  APPRENTICESHIP_ANCHOR_SITES,
  APPRENTICESHIP_ENGLAND_CONTEXT,
  APPRENTICESHIP_EXTRACTABILITY_MATRIX,
  APPRENTICESHIP_PACK_META,
  APPRENTICESHIP_PUBLIC_DATASETS,
  APPRENTICESHIP_STARTS_PER_100K_SERIES,
  type ApprenticeshipAnchorSite,
  type ApprenticeshipAvailabilityStatus,
} from '../lib/apprenticeshipMetrics';
import { MapOverlayMarker } from './MapOverlayMarker';

function getAvailabilityBadgeStyle(status: ApprenticeshipAvailabilityStatus): {
  bgClass: string;
  textClass: string;
  icon: 'check' | 'search' | 'help';
} {
  switch (status) {
    case 'available':
      return {
        bgClass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
        textClass: 'text-emerald-800',
        icon: 'check',
      };
    case 'separate_data':
    case 'further_investigation':
      return {
        bgClass: 'border-sky-200 bg-sky-50 text-sky-900',
        textClass: 'text-sky-800',
        icon: 'search',
      };
    case 'not_isolated':
    case 'not_established':
      return {
        bgClass: 'border-amber-200 bg-amber-50 text-amber-900',
        textClass: 'text-amber-800',
        icon: 'help',
      };
  }
}

export const ApprenticeshipOverlay: React.FC<{
  visible: boolean;
  showPins: boolean;
  selectedSiteId: string;
  onSelectSite: (site: ApprenticeshipAnchorSite) => void;
  onHoverSite: (site: ApprenticeshipAnchorSite | null) => void;
}> = ({ visible, showPins, selectedSiteId, onSelectSite, onHoverSite }) => {
  if (!visible || !showPins) return null;

  return (
    <>
      {APPRENTICESHIP_ANCHOR_SITES.map((site) => {
        const isSelected = selectedSiteId === site.siteId;
        const isCollege = site.siteId === 'gias-130505';
        return (
          <MapOverlayMarker
            key={`appr-anchor-${site.siteId}`}
            position={site.position}
            anchor="center"
            zIndex={isSelected ? 82 : isCollege ? 73 : 66}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectSite(site);
              }}
              onMouseEnter={() => onHoverSite(site)}
              onMouseLeave={() => onHoverSite(null)}
              aria-label={`${site.name} — ${site.headlineStat}`}
              className={`pointer-events-auto flex items-center gap-1 rounded-full border-2 border-white px-2 py-1 text-[10px] font-bold shadow-md transition-transform hover:scale-105 cursor-pointer ${
                isSelected
                  ? 'bg-slate-950 text-white ring-2 ring-sky-500'
                  : isCollege
                    ? 'bg-sky-700 text-white'
                    : 'bg-sky-900/95 text-white'
              }`}
            >
              <Briefcase className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="max-w-[110px] truncate">
                {isCollege ? 'Oldham College · 892' : site.name}
              </span>
            </button>
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

export const ApprenticeshipFilterControls: React.FC<{
  showPins: boolean;
  onToggleShowPins: (next: boolean) => void;
  onFocusProviderSite: (site: ApprenticeshipAnchorSite) => void;
}> = ({ showPins, onToggleShowPins, onFocusProviderSite }) => {
  const collegeAnchor = APPRENTICESHIP_ANCHOR_SITES[0];

  return (
    <div className="space-y-2">
      <div className="rounded-md border border-sky-200/90 bg-sky-50/75 px-2 py-1.5 text-[10px] leading-snug text-sky-950">
        <div className="flex items-center gap-1 font-bold uppercase tracking-wide text-[9.5px] text-sky-900">
          <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{APPRENTICESHIP_PACK_META.statusLabel}</span>
        </div>
        <p className="mt-0.5 text-slate-700">
          Published at <strong>Oldham borough (E08000004)</strong> level by learner home postcode across ages{' '}
          <strong>16–18, 19–24 and 25+</strong> (ward breakdown not established).
        </p>
      </div>

      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="apprenticeship-pins-toggle"
          className="text-[10.5px] font-semibold text-slate-700 cursor-pointer"
        >
          Show Oldham provider &amp; careers hubs ({APPRENTICESHIP_ANCHOR_SITES.length})
        </label>
        <input
          id="apprenticeship-pins-toggle"
          type="checkbox"
          checked={showPins}
          onChange={(e) => onToggleShowPins(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-700 cursor-pointer"
        />
      </div>

      {collegeAnchor && (
        <button
          type="button"
          onClick={() => onFocusProviderSite(collegeAnchor)}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-sky-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-sky-900 hover:bg-sky-50 cursor-pointer"
        >
          <MapPin className="h-3 w-3 shrink-0 text-sky-700" aria-hidden="true" />
          <span>Focus The Oldham College (892 apprentices)</span>
        </button>
      )}
    </div>
  );
};

export const ApprenticeshipLegend: React.FC = () => (
  <div className="space-y-1.5">
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-slate-700 leading-snug">
        <span className="truncate">Apprenticeship take-up (E08000004)</span>
        <span className="shrink-0 rounded border border-sky-300 bg-sky-50 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-sky-900">
          Borough · Partial
        </span>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600 tabular-nums">
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full border border-white bg-sky-700 shadow-xs" />
        <span>Provider / careers hub pin</span>
      </span>
      <span className="font-mono font-semibold text-sky-900">3.3% (16–17, Mar 2026)</span>
      <span className="font-mono font-semibold text-slate-800">1,042 / 100k (16+, 2024/25)</span>
    </div>

    <p className="text-[9.5px] leading-snug text-slate-500">
      DfE ILR &amp; ONS rates are published at Oldham borough level by learner home postcode (not ward-level choropleth).
    </p>
  </div>
);

export const ApprenticeshipDetailCard: React.FC<{
  selectedSiteId: string;
  onFocusSite: (site: ApprenticeshipAnchorSite) => void;
  onHoverSite?: (site: ApprenticeshipAnchorSite | null) => void;
}> = ({ selectedSiteId, onFocusSite, onHoverSite }) => {
  const [matrixOpen, setMatrixOpen] = useState(false);
  const [datasetsOpen, setDatasetsOpen] = useState(false);
  const [anchorsOpen, setAnchorsOpen] = useState(false);

  const maxPer100k = 1250;

  return (
    <div className="rounded-lg border border-sky-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-900">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-sky-700" aria-hidden="true" />
            <span className="truncate">Apprenticeship take-up</span>
          </div>
          <div className="text-[10px] text-slate-500">
            Oldham borough (E08000004) · Learner home postcode (DfE ILR / ONS)
          </div>
        </div>
        <span className="shrink-0 rounded border border-sky-300 bg-sky-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-sky-900">
          {APPRENTICESHIP_PACK_META.shortBadge}
        </span>
      </div>

      {/* Over-18 resolution banner */}
      <div className="rounded-md border border-emerald-200/90 bg-emerald-50/70 px-2 py-1.5 text-[10px] leading-snug text-emerald-950">
        <div className="flex items-center gap-1 font-bold text-emerald-900">
          <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Ages 16–18, 19–24 &amp; 25+ confirmed publicly available</span>
        </div>
        <p className="mt-0.5 text-emerald-900/90">
          {APPRENTICESHIP_PACK_META.over18ResolutionNote}
        </p>
      </div>

      {/* Confirmed headline tiles */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
        <div className="rounded border border-sky-100 bg-sky-50/70 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-600 leading-tight">
            16–17 participation (Mar 2026)
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-sky-950 tabular-nums">
            3.3%
          </div>
          <div className="text-[9px] text-slate-500 tabular-nums">
            Eng 3.6% · NW 5.1% (DfE)
          </div>
        </div>

        <div className="rounded border border-sky-100 bg-sky-50/70 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-600 leading-tight">
            16+ starts / 100k (2024/25)
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-sky-950 tabular-nums">
            1,042
          </div>
          <div className="text-[9px] text-slate-500 tabular-nums">
            1,028 (23/24) · 983 (22/23)
          </div>
        </div>

        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500 leading-tight">
            16–24 starts (2023/24)
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
            540 starts
          </div>
          <div className="text-[9px] text-slate-500">
            ~2% of 16–24 pop. · Oldham Council
          </div>
        </div>

        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500 leading-tight">
            The Oldham College (2024/25)
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
            892 apprentices
          </div>
          <div className="text-[9px] text-slate-500">
            Single provider financial stmt
          </div>
        </div>
      </div>

      {/* 16-17 Comparator bar */}
      <div className="border-t border-slate-100 pt-2 space-y-1">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
          <span>Aged 16–17 apprenticeship participation</span>
          <span className="text-[9.5px] font-normal text-slate-400">March 2026 · DfE</span>
        </div>
        <div className="space-y-1">
          {APPRENTICESHIP_16_17_COMPARATORS.map((row) => (
            <div key={row.area} className="flex items-center gap-2 text-[10px]">
              <span
                className={`w-18 shrink-0 ${
                  row.highlight ? 'font-bold text-sky-950' : 'text-slate-600'
                }`}
              >
                {row.area}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${
                    row.highlight ? 'bg-sky-700' : 'bg-slate-400'
                  }`}
                  style={{ width: `${Math.min(100, (row.pct / 6) * 100)}%` }}
                />
              </div>
              <span
                className={`w-10 shrink-0 text-right font-mono tabular-nums ${
                  row.highlight ? 'font-bold text-sky-900' : 'text-slate-700'
                }`}
              >
                {row.pct.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ONS 6-year starts per 100k time series */}
      <div className="border-t border-slate-100 pt-2 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
          <span>Oldham 16+ starts per 100,000 (2019/20–2024/25)</span>
          <span className="text-[9.5px] font-normal text-slate-400">ONS / DfE</span>
        </div>

        <div className="grid grid-cols-6 gap-1 pt-1">
          {APPRENTICESHIP_STARTS_PER_100K_SERIES.map((pt) => {
            const isLatest = pt.academicYear === '2024/25';
            const heightPct = Math.round((pt.ratePer100k / maxPer100k) * 100);
            return (
              <div
                key={pt.academicYear}
                className="flex flex-col items-center gap-0.5 text-center"
                title={`${pt.academicYear}: ${pt.ratePer100k.toLocaleString('en-GB')} starts per 100,000 aged 16+`}
              >
                <span
                  className={`font-mono text-[9px] tabular-nums ${
                    isLatest ? 'font-bold text-sky-900' : 'text-slate-600'
                  }`}
                >
                  {pt.ratePer100k.toLocaleString('en-GB')}
                </span>
                <div className="flex h-11 w-full items-end rounded-xs bg-slate-100 px-1 pt-1">
                  <div
                    className={`w-full rounded-t-xs ${
                      isLatest ? 'bg-sky-700' : 'bg-sky-500/75'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[9px] font-medium text-slate-500 tabular-nums">
                  {pt.shortYear}
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-[9.5px] leading-snug text-slate-500">
          England context: {APPRENTICESHIP_ENGLAND_CONTEXT.final2024_25Starts.toLocaleString('en-GB')} starts in 2024/25 ({APPRENTICESHIP_ENGLAND_CONTEXT.final2024_25YoYPct}); provisional 2025/26 Aug–Apr {APPRENTICESHIP_ENGLAND_CONTEXT.provisional2025_26AugAprStarts.toLocaleString('en-GB')} ({APPRENTICESHIP_ENGLAND_CONTEXT.provisional2025_26YoYPct}).
        </p>
      </div>

      {/* Collapsible: What we can extract for Young Futures (E08000004) */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={matrixOpen}
          onClick={() => setMatrixOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-sky-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {matrixOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Extractable fields for Oldham ({APPRENTICESHIP_PACK_META.laCode})</span>
          </span>
          <span className="text-[9.5px] font-normal text-slate-500">12 available · 4 partial/gap</span>
        </button>

        {matrixOpen && (
          <div className="mt-1.5 max-h-48 overflow-y-auto divide-y divide-slate-100 rounded border border-slate-100">
            {APPRENTICESHIP_EXTRACTABILITY_MATRIX.map((item) => {
              const style = getAvailabilityBadgeStyle(item.status);
              return (
                <div
                  key={item.requirement}
                  className="flex items-center justify-between gap-2 px-2 py-1 text-[9.5px]"
                >
                  <span className="text-slate-700 leading-tight">{item.requirement}</span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 font-semibold ${style.bgClass}`}
                  >
                    {style.icon === 'check' && <CheckCircle2 className="h-2.5 w-2.5" />}
                    {style.icon === 'search' && <Search className="h-2.5 w-2.5" />}
                    {style.icon === 'help' && <HelpCircle className="h-2.5 w-2.5" />}
                    <span>{item.availabilityLabel}</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Collapsible: Public datasets to download (6) */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={datasetsOpen}
          onClick={() => setDatasetsOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-sky-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {datasetsOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Public DfE &amp; ONS datasets ({APPRENTICESHIP_PUBLIC_DATASETS.length})</span>
          </span>
          <Database className="h-3 w-3 text-sky-700" aria-hidden="true" />
        </button>

        {datasetsOpen && (
          <div className="mt-1.5 space-y-1.5">
            {APPRENTICESHIP_PUBLIC_DATASETS.map((ds) => (
              <div
                key={ds.id}
                className="rounded border border-slate-100 bg-slate-50/70 px-2 py-1.5 text-[9.5px] leading-snug"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-slate-800">{ds.title}</span>
                  <span className="shrink-0 rounded bg-white px-1 py-0.5 font-mono text-[9px] font-semibold text-sky-900 border border-sky-100">
                    {ds.publisher} · {ds.coverage}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-500">{ds.notes}</p>
                <a
                  href={ds.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-semibold text-sky-800 hover:underline"
                >
                  <span>Open {ds.publisher} dataset portal</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible: Oldham provider & careers hubs */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={anchorsOpen}
          onClick={() => setAnchorsOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-sky-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {anchorsOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Oldham delivery &amp; careers hubs ({APPRENTICESHIP_ANCHOR_SITES.length})</span>
          </span>
        </button>

        {anchorsOpen && (
          <div className="mt-1.5 space-y-1">
            {APPRENTICESHIP_ANCHOR_SITES.map((site) => {
              const isSelected = selectedSiteId === site.siteId;
              return (
                <button
                  key={site.siteId}
                  type="button"
                  onClick={() => onFocusSite(site)}
                  onMouseEnter={() => onHoverSite?.(site)}
                  onMouseLeave={() => onHoverSite?.(null)}
                  className={`flex w-full items-start justify-between gap-2 rounded border px-2 py-1.5 text-left text-[10px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-sky-300 bg-sky-50'
                      : 'border-slate-100 bg-slate-50/70 hover:bg-sky-50/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{site.name}</div>
                    <div className="text-[9.5px] text-slate-500 truncate">
                      {site.roleLabel} · {site.wardName} ({site.postcode})
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[9.5px] font-semibold text-sky-900">
                    {site.headlineStat.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming release, dependency & extraction limitation */}
      <div className="border-t border-slate-100 pt-1.5 space-y-1 text-[9.5px] leading-snug text-slate-500">
        <div className="flex items-start gap-1 text-slate-700">
          <CalendarClock className="mt-0.5 h-3 w-3 shrink-0 text-sky-700" aria-hidden="true" />
          <span>
            <strong>Upcoming release:</strong> {APPRENTICESHIP_PACK_META.upcomingReleaseNote}
          </span>
        </div>
        <div className="flex items-start gap-1 text-slate-700">
          <UserCheck className="mt-0.5 h-3 w-3 shrink-0 text-sky-700" aria-hidden="true" />
          <span>
            <strong>Officer dependency:</strong> {APPRENTICESHIP_PACK_META.internalDependency}
          </span>
        </div>
        <div>
          <strong className="text-slate-700">Outstanding extraction:</strong>{' '}
          {APPRENTICESHIP_PACK_META.outstandingRequirements}
        </div>
        <div className="flex items-start gap-1 text-amber-900">
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            <strong>CSV limitation:</strong> {APPRENTICESHIP_PACK_META.extractionLimitationNote}
          </span>
        </div>
      </div>
    </div>
  );
};

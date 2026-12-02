import React, { useState } from 'react';
import {
  AlertTriangle,
  Brain,
  ChevronDown,
  ChevronRight,
  Clock,
  Database,
  ExternalLink,
  Info,
  MapPin,
  Target,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import {
  CAMHS_HEALTHWATCH_FINDINGS,
  CAMHS_HISTORICAL_REFERRALS,
  CAMHS_PACK_META,
  CAMHS_REDUCTION_TARGETS,
  CAMHS_REFERRAL_TREND_NOTE,
  CAMHS_SERVICE_SITES,
  CAMHS_SOURCE_DOCUMENTS,
  CAMHS_TARGET_CAVEAT,
  CAMHS_UNMAPPED_PATHWAYS,
  CAMHS_WAITING_INDICATORS,
  type CamhsServiceSite,
  type CamhsViewTab,
} from '../lib/camhsMetrics';
import { MapOverlayMarker } from './MapOverlayMarker';

export const CamhsOverlay: React.FC<{
  visible: boolean;
  showPins: boolean;
  selectedSiteId: string;
  onSelectSite: (site: CamhsServiceSite) => void;
  onHoverSite: (site: CamhsServiceSite | null) => void;
}> = ({ visible, showPins, selectedSiteId, onSelectSite, onHoverSite }) => {
  if (!visible || !showPins) return null;

  return (
    <>
      {CAMHS_SERVICE_SITES.map((site) => {
        const isPrimaryCamhs = site.venueId === 'camhs';
        const isSelected = selectedSiteId === site.venueId;
        return (
          <MapOverlayMarker
            key={`camhs-site-${site.venueId}`}
            position={site.position}
            anchor="center"
            zIndex={isSelected ? 84 : isPrimaryCamhs ? 75 : 68}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectSite(site);
              }}
              onMouseEnter={() => onHoverSite(site)}
              onMouseLeave={() => onHoverSite(null)}
              aria-label={`${site.name} (${site.wardName})`}
              className={`pointer-events-auto flex items-center gap-1 rounded-full border-2 border-white px-2 py-1 text-[10px] font-bold shadow-md transition-transform hover:scale-105 cursor-pointer ${
                isSelected
                  ? 'bg-slate-950 text-white ring-2 ring-violet-400'
                  : isPrimaryCamhs
                    ? 'bg-violet-700 text-white'
                    : 'bg-violet-900/95 text-white'
              }`}
            >
              <Brain className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="max-w-[138px] truncate tabular-nums">{site.shortLabel}</span>
            </button>
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

export const CamhsFilterControls: React.FC<{
  activeTab: CamhsViewTab;
  onChangeTab: (next: CamhsViewTab) => void;
  showPins: boolean;
  onToggleShowPins: (next: boolean) => void;
  onFocusPrimaryHub: (site: CamhsServiceSite) => void;
}> = ({ activeTab, onChangeTab, showPins, onToggleShowPins, onFocusPrimaryHub }) => {
  const primaryHub = CAMHS_SERVICE_SITES.find((s) => s.venueId === 'camhs') ?? CAMHS_SERVICE_SITES[0];

  return (
    <div className="space-y-2">
      <div className="rounded-md border border-amber-200/90 bg-amber-50/75 px-2 py-1.5 text-[10px] leading-snug text-amber-950">
        <div className="flex items-center gap-1 font-bold uppercase tracking-wide text-[9.5px] text-amber-800">
          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{CAMHS_PACK_META.statusLabel}</span>
        </div>
        <p className="mt-0.5 text-amber-950/90">
          Borough-wide Pennine Care &amp; Oldham ICP figures (up to age 18); no ward-level dataset exists.
        </p>
      </div>

      {/* View focus selector */}
      <div className="space-y-1">
        <div className="text-[10.5px] font-semibold text-slate-700">Evidence view</div>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-0.5">
          {(
            [
              { id: 'waits', label: 'Wait times' },
              { id: 'referrals', label: 'Referrals' },
              { id: 'targets', label: '2026 targets' },
            ] as const
          ).map((opt) => {
            const active = activeTab === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeTab(opt.id)}
                className={`rounded-md px-1.5 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-violet-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="camhs-pins-toggle"
          className="text-[10.5px] font-semibold text-slate-700 cursor-pointer"
        >
          Show Oldham CAMHS &amp; CYP MH hubs ({CAMHS_SERVICE_SITES.length})
        </label>
        <input
          id="camhs-pins-toggle"
          type="checkbox"
          checked={showPins}
          onChange={(e) => onToggleShowPins(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-violet-700 focus:ring-violet-700 cursor-pointer"
        />
      </div>

      {primaryHub && (
        <button
          type="button"
          onClick={() => onFocusPrimaryHub(primaryHub)}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-violet-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-violet-900 hover:bg-violet-50 cursor-pointer"
        >
          <MapPin className="h-3 w-3 shrink-0 text-violet-700" aria-hidden="true" />
          <span>Focus Reflections Building (CAMHS hub)</span>
        </button>
      )}
    </div>
  );
};

export const CamhsLegend: React.FC = () => (
  <div className="space-y-1.5">
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-slate-700 leading-snug">
        <span className="truncate">CAMHS waiting times (up to 18)</span>
        <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-900">
          Partial
        </span>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600 tabular-nums">
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full border border-white bg-violet-700 shadow-xs" />
        <span>Oldham CAMHS (Royal Oldham)</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full border border-white bg-violet-900 shadow-xs" />
        <span>TOGS Mind / Talking Therapies</span>
      </span>
    </div>

    <div className="flex flex-wrap items-center gap-x-2.5 text-[10px] font-mono text-slate-700 tabular-nums">
      <span className="font-semibold text-violet-900">Wait: 12.2 wks avg (Sep 25)</span>
      <span className="text-slate-600">List: 744 (Q4 25/26)</span>
      <span className="text-slate-500">Autism: 17 mo</span>
    </div>
  </div>
);

export const CamhsDetailCard: React.FC<{
  activeTab: CamhsViewTab;
  onChangeTab: (next: CamhsViewTab) => void;
  selectedSiteId: string;
  selectedWardName?: string;
  onFocusSite: (site: CamhsServiceSite) => void;
  onHoverSite?: (site: CamhsServiceSite | null) => void;
}> = ({
  activeTab,
  onChangeTab,
  selectedSiteId,
  selectedWardName,
  onFocusSite,
  onHoverSite,
}) => {
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [hubsOpen, setHubsOpen] = useState(false);

  const maxReferrals = 3500;

  return (
    <div className="rounded-lg border border-violet-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-900">
            <Brain className="h-3.5 w-3.5 shrink-0 text-violet-700" aria-hidden="true" />
            <span className="truncate">CAMHS waiting times</span>
          </div>
          <div className="text-[10px] text-slate-500">
            Oldham borough (E08000004) · Pennine Care NHS FT / Oldham ICP
          </div>
        </div>
        <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-900">
          {CAMHS_PACK_META.shortBadge}
        </span>
      </div>

      {/* Ward selection caveat */}
      {selectedWardName && (
        <div className="rounded-md border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[10px] text-slate-700 leading-snug">
          <strong>{selectedWardName}:</strong> {CAMHS_PACK_META.wardGapCaveat}
        </div>
      )}

      {/* Headline KPI strip */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
        <div className="rounded border border-violet-200 bg-violet-50/75 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-600 leading-tight">
            Total CAMHS waiting list
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-violet-950 tabular-nums">
            744
          </div>
          <div className="text-[9px] text-violet-800">Q4 2025/26 · SEND Reform Plan</div>
        </div>

        <div className="rounded border border-violet-200 bg-violet-50/75 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-600 leading-tight">
            Average CAMHS wait
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-violet-950 tabular-nums">
            12.2 wks
          </div>
          <div className="text-[9px] text-violet-800">Sep 2025 · 2nd in Pennine Care</div>
        </div>

        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500 leading-tight">
            Awaiting initial assessment
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
            618 <span className="font-normal text-rose-700">(447 / 72% &gt;12w)</span>
          </div>
          <div className="text-[9px] text-slate-500">17 Sep 2025 · distinct cohort*</div>
        </div>

        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500 leading-tight">
            Autism / ADHD waits
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
            17 mo <span className="text-slate-400">/</span> 16 wks
          </div>
          <div className="text-[9px] text-slate-500">Sep 2025 · 62.7% ≤18w treatment</div>
        </div>
      </div>

      {/* Crucial comparability caveat */}
      <div className="rounded-md border border-amber-200 bg-amber-50/75 px-2 py-1.5 text-[9.5px] leading-snug text-amber-950">
        <div className="flex items-start gap-1">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{CAMHS_PACK_META.cohortComparisonCaveat}</span>
        </div>
      </div>

      {/* Tabbed drilldown */}
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-0.5 text-[10px]">
        {(
          [
            { id: 'waits', label: 'Wait metrics (8)' },
            { id: 'referrals', label: 'Referrals (+200%)' },
            { id: 'targets', label: 'Targets (2026)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`rounded-md px-1.5 py-1 font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-violet-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'waits' && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-violet-700" aria-hidden="true" />
              <span>Published Oldham CAMHS indicators</span>
            </span>
            <span className="text-[9.5px] font-normal text-slate-400">Up to age 18</span>
          </div>
          <div className="divide-y divide-slate-100 rounded border border-slate-100">
            {CAMHS_WAITING_INDICATORS.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2 px-2 py-1.5 text-[10px]"
                title={item.note}
              >
                <div className="min-w-0">
                  <div className="font-medium text-slate-800 leading-snug">
                    {item.label}
                    {item.distinctCohortFlag ? ' *' : ''}
                  </div>
                  <div className="text-[9px] text-slate-500">{item.period}</div>
                </div>
                <span className="shrink-0 font-mono text-[10.5px] font-bold text-violet-950 tabular-nums">
                  {item.figure}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[9.5px] leading-snug text-slate-600">{CAMHS_HEALTHWATCH_FINDINGS}</p>
        </div>
      )}

      {activeTab === 'referrals' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-violet-700" aria-hidden="true" />
              <span>CAMHS &amp; autism referrals (2019/20–2024/25)</span>
            </span>
            <span className="rounded bg-violet-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-violet-900">
              +200%
            </span>
          </div>

          {/* 6-year referral bar chart */}
          <div className="grid grid-cols-6 gap-1 pt-0.5">
            {CAMHS_HISTORICAL_REFERRALS.map((yr) => {
              const isLatest = yr.financialYear === '2024/25';
              const heightPct = Math.max(10, Math.round((yr.totalReferrals / maxReferrals) * 100));
              return (
                <div
                  key={yr.financialYear}
                  className="flex flex-col items-center gap-0.5 text-center"
                  title={`${yr.financialYear}: ${yr.totalReferrals.toLocaleString('en-GB')} total referrals · Accepted: ${yr.acceptedPct !== null ? `${yr.acceptedPct}%` : 'N/A'} · Autism: ${yr.autismReferrals}`}
                >
                  <span
                    className={`font-mono text-[9px] tabular-nums ${
                      isLatest ? 'font-bold text-violet-950' : 'text-slate-600'
                    }`}
                  >
                    {yr.totalReferrals.toLocaleString('en-GB')}
                  </span>
                  <div className="flex h-12 w-full items-end rounded-xs bg-slate-100 px-1 pt-1">
                    <div
                      className={`w-full rounded-t-xs ${
                        isLatest ? 'bg-violet-700' : 'bg-violet-500/75'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-medium text-slate-500 tabular-nums">
                    {yr.shortYear}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Structured breakdown table */}
          <div className="overflow-hidden rounded border border-slate-100">
            <table className="w-full border-collapse text-[9.5px] tabular-nums">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th scope="col" className="px-2 py-1 text-left font-semibold">
                    Year
                  </th>
                  <th scope="col" className="px-2 py-1 text-right font-semibold">
                    Total
                  </th>
                  <th scope="col" className="px-2 py-1 text-right font-semibold">
                    Accepted
                  </th>
                  <th scope="col" className="px-2 py-1 text-right font-semibold">
                    Autism
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CAMHS_HISTORICAL_REFERRALS.map((yr) => (
                  <tr
                    key={yr.financialYear}
                    className={yr.financialYear === '2024/25' ? 'bg-violet-50/50 font-semibold' : ''}
                  >
                    <td className="px-2 py-1 text-slate-800">{yr.financialYear}</td>
                    <td className="px-2 py-1 text-right font-mono text-slate-900">
                      {yr.totalReferrals.toLocaleString('en-GB')}
                    </td>
                    <td className="px-2 py-1 text-right font-mono text-slate-700">
                      {yr.acceptedPct !== null ? `${yr.acceptedPct}%` : 'N/A'}
                    </td>
                    <td className="px-2 py-1 text-right font-mono text-violet-900">
                      {yr.autismReferrals.toLocaleString('en-GB')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[9.5px] leading-snug text-slate-600">
            <strong>Mental health referrals evidence:</strong> {CAMHS_REFERRAL_TREND_NOTE}
          </p>
        </div>
      )}

      {activeTab === 'targets' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
            <span className="flex items-center gap-1">
              <Target className="h-3 w-3 text-violet-700" aria-hidden="true" />
              <span>SEND Reform Plan 2026 reduction targets</span>
            </span>
            <span className="rounded border border-amber-300 bg-amber-50 px-1 py-0.5 text-[9px] font-bold text-amber-900">
              Planned only
            </span>
          </div>

          <div className="space-y-1.5">
            {CAMHS_REDUCTION_TARGETS.map((row) => {
              const barPct = Math.round((row.waitingList / 744) * 100);
              return (
                <div key={row.id} className="space-y-0.5 text-[10px]">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={
                        row.isBaseline ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                      }
                    >
                      {row.period}
                    </span>
                    <span className="font-mono tabular-nums text-slate-900">
                      <strong>{row.waitingList}</strong>{' '}
                      <span className="text-[9px] text-slate-500">({row.targetReductionLabel})</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        row.isBaseline ? 'bg-violet-700' : 'bg-violet-400/80'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded border border-amber-200 bg-amber-50/75 px-2 py-1 text-[9.5px] font-medium text-amber-950">
            {CAMHS_TARGET_CAVEAT}
          </div>
        </div>
      )}

      {/* Collapsible: Mapped CYP mental health hubs & unmapped pathways */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={hubsOpen}
          onClick={() => setHubsOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-violet-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {hubsOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Oldham CAMHS &amp; CYP hubs ({CAMHS_SERVICE_SITES.length} mapped)</span>
          </span>
          <MapPin className="h-3 w-3 text-violet-700" aria-hidden="true" />
        </button>

        {hubsOpen && (
          <div className="mt-1.5 space-y-1.5">
            {CAMHS_SERVICE_SITES.map((site) => {
              const isSelected = selectedSiteId === site.venueId;
              return (
                <button
                  key={site.venueId}
                  type="button"
                  onClick={() => onFocusSite(site)}
                  onMouseEnter={() => onHoverSite?.(site)}
                  onMouseLeave={() => onHoverSite?.(null)}
                  className={`flex w-full items-start justify-between gap-2 rounded border px-2 py-1.5 text-left text-[10px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-violet-300 bg-violet-50'
                      : 'border-slate-100 bg-slate-50/75 hover:bg-violet-50/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{site.name}</div>
                    <div className="text-[9.5px] text-slate-500 truncate">
                      {site.roleLabel} · {site.wardName} ({site.postcode})
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[9.5px] font-semibold text-violet-800">
                    {site.telephone}
                  </span>
                </button>
              );
            })}

            <div className="rounded border border-slate-100 bg-slate-50/70 px-2 py-1.5 text-[9.5px] text-slate-600">
              <div className="font-semibold text-slate-700">Borough-wide unmapped pathways:</div>
              <ul className="mt-0.5 list-disc pl-3.5 space-y-0.5">
                {CAMHS_UNMAPPED_PATHWAYS.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible: Original source documents */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={sourcesOpen}
          onClick={() => setSourcesOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-violet-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {sourcesOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Source documents ({CAMHS_SOURCE_DOCUMENTS.length})</span>
          </span>
          <Database className="h-3 w-3 text-violet-700" aria-hidden="true" />
        </button>

        {sourcesOpen && (
          <div className="mt-1.5 space-y-1.5">
            {CAMHS_SOURCE_DOCUMENTS.map((doc) => (
              <div
                key={doc.id}
                className="rounded border border-slate-100 bg-slate-50/70 px-2 py-1.5 text-[9.5px] leading-snug"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-slate-800">{doc.title}</span>
                  <span className="shrink-0 rounded bg-white px-1 py-0.5 font-mono text-[9px] font-semibold text-violet-900 border border-violet-100">
                    {doc.sectionRef}
                  </span>
                </div>
                <div className="text-[9px] text-slate-500">
                  {doc.dateLabel} · {doc.sourceLabel}
                </div>
                <p className="mt-0.5 text-slate-600">{doc.notes}</p>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-semibold text-violet-800 hover:underline"
                >
                  <span>Open source portal</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Young Futures Data & Insight Pack metadata */}
      <div className="border-t border-slate-100 pt-1.5 space-y-1 text-[9.5px] leading-snug text-slate-500">
        <div className="flex items-start gap-1 text-slate-700">
          <UserCheck className="mt-0.5 h-3 w-3 shrink-0 text-violet-700" aria-hidden="true" />
          <span>
            <strong>Data owner:</strong> {CAMHS_PACK_META.dataOwner} ({CAMHS_PACK_META.ageCoverage})
          </span>
        </div>
        <div>
          <strong className="text-slate-700">Outstanding requirements:</strong>{' '}
          {CAMHS_PACK_META.outstandingRequirement}
        </div>
        <div className="flex items-start gap-1 text-slate-600">
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-violet-700" aria-hidden="true" />
          <span>
            <strong>Geographic note:</strong> {CAMHS_PACK_META.wardGapCaveat}
          </span>
        </div>
      </div>
    </div>
  );
};

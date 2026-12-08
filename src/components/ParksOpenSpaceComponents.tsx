import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Layers, MapPin, Trees } from 'lucide-react';
import { MapOverlayMarker } from './MapOverlayMarker';
import {
  OLDHAM_PARKS_OPEN_SPACE_DATA,
  type OldhamParkSite,
  type OpenSpaceTypologyId,
} from '../data/oldhamParksOpenSpaceData';
import {
  OPEN_SPACE_TYPOLOGIES,
  OPEN_SPACE_TYPOLOGY_MAP,
  PARK_PIN_FILTER_OPTIONS,
  type OpenSpaceMetricMode,
  type ParkPinFilter,
  type ParksOpenSpaceAreaSummary,
} from '../lib/parksOpenSpaceMetrics';
import {
  formatCount,
  type ChoroplethScale,
  type GeographyMode,
} from '../lib/populationMetrics';

export const ParksOpenSpaceFilterControls: React.FC<{
  typology: OpenSpaceTypologyId;
  onChangeTypology: (next: OpenSpaceTypologyId) => void;
  metric: OpenSpaceMetricMode;
  onChangeMetric: (next: OpenSpaceMetricMode) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
  pinFilter: ParkPinFilter;
  onChangePinFilter: (next: ParkPinFilter) => void;
  showPins: boolean;
  onToggleShowPins: (next: boolean) => void;
  showPlaygrounds: boolean;
  onToggleShowPlaygrounds: (next: boolean) => void;
  filteredSiteCount: number;
}> = ({
  typology,
  onChangeTypology,
  metric,
  onChangeMetric,
  geography,
  onChangeGeography,
  pinFilter,
  onChangePinFilter,
  showPins,
  onToggleShowPins,
  showPlaygrounds,
  onToggleShowPlaygrounds,
  filteredSiteCount,
}) => (
  <div className="space-y-2.5">
    <div>
      <label
        htmlFor="parks-typology-select"
        className="mb-1 block text-[10.5px] font-semibold text-slate-700"
      >
        Open space typology (Open Space Study 2022)
      </label>
      <select
        id="parks-typology-select"
        value={typology}
        onChange={(e) => onChangeTypology(e.target.value as OpenSpaceTypologyId)}
        className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-emerald-700 focus:outline-none"
      >
        {OPEN_SPACE_TYPOLOGIES.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>

    <div className="grid grid-cols-2 gap-2">
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Map metric</span>
        <div
          role="group"
          aria-label="Open space map metric"
          className="grid grid-cols-3 rounded-md bg-slate-200/75 p-0.5"
        >
          {(
            [
              { id: 'surplus', label: 'Gap' },
              { id: 'ha_per_1000', label: 'ha/1k' },
              { id: 'count', label: 'Sites' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={metric === m.id}
              onClick={() => onChangeMetric(m.id)}
              className={`min-h-[30px] rounded px-1 text-[10px] font-semibold cursor-pointer ${
                metric === m.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Geography</span>
        <div
          role="group"
          aria-label="Open space geography"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {(['wards', 'districts'] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={geography === g}
              onClick={() => onChangeGeography(g)}
              className={`min-h-[30px] rounded px-1 text-[11px] font-semibold cursor-pointer ${
                geography === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g === 'wards' ? 'Wards' : 'Districts'}
            </button>
          ))}
        </div>
      </div>
    </div>

    <div className="space-y-1.5 border-t border-emerald-200/70 pt-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-semibold text-slate-700">
          Mapped park &amp; youth facility pins ({filteredSiteCount})
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={showPins}
          onClick={() => onToggleShowPins(!showPins)}
          className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
            showPins ? 'bg-emerald-700' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${
              showPins ? 'translate-x-3.5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {showPins && (
        <div className="flex flex-wrap gap-1">
          {PARK_PIN_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={pinFilter === opt.id}
              onClick={() => onChangePinFilter(opt.id)}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                pinFilter === opt.id
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[10.5px] text-slate-700">
          Show all {OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length} public playground dots
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={showPlaygrounds}
          onClick={() => onToggleShowPlaygrounds(!showPlaygrounds)}
          className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
            showPlaygrounds ? 'bg-lime-600' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${
              showPlaygrounds ? 'translate-x-3.5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>
    </div>

    <p className="text-[10px] leading-snug text-slate-500">
      <strong className="text-slate-700">Oldham Open Space Study (2022)</strong> Appendix F (1,159
      sites, 1,578.09 Ha across 20 wards) &amp; Appendix C (387 quality/value audits) paired with
      verified parks, skateparks &amp; playgrounds.
    </p>
  </div>
);

export const ParksOpenSpaceLegend: React.FC<{
  typology: OpenSpaceTypologyId;
  metric: OpenSpaceMetricMode;
  geography: GeographyMode;
  scale: ChoroplethScale;
  activeValue: number | null;
  showPins: boolean;
  showPlaygrounds: boolean;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({
  typology,
  metric,
  geography,
  scale,
  activeValue,
  showPins,
  showPlaygrounds,
  isActiveFillLayer,
  onFocusMapFill,
}) => {
  const activeColor = activeValue !== null ? scale.getColor(activeValue) : null;
  const breakTicks = scale.bins.length
    ? [...scale.bins.map((b) => b.min), scale.bins[scale.bins.length - 1].max]
    : [];
  const meta = OPEN_SPACE_TYPOLOGY_MAP[typology];
  const isGap = metric === 'surplus' && meta.hasStandard;
  const metricLbl = isGap
    ? `Surplus/deficiency vs ${meta.standardLabel}`
    : metric === 'count'
      ? 'Open space site count'
      : 'Hectares per 1,000 residents';

  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">
          Parks &amp; Open Spaces · {meta.shortLabel}
        </div>
        {!isActiveFillLayer && onFocusMapFill && (
          <button
            type="button"
            onClick={onFocusMapFill}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
          >
            <Layers className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Show fill</span>
          </button>
        )}
      </div>
      <div className="text-[10px] text-slate-500">{metricLbl}</div>
      <div
        className="grid gap-0.5 rounded-md bg-emerald-950/10 p-0.5"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, scale.bins.length)}, minmax(0, 1fr))` }}
      >
        {scale.bins.map((bin, idx) => (
          <div
            key={idx}
            title={bin.label}
            className={`h-3.5 first:rounded-l-[4px] last:rounded-r-[4px] border border-emerald-950/15 ${
              activeColor === bin.color ? 'ring-2 ring-emerald-950 ring-offset-1 z-10' : ''
            }`}
            style={{ backgroundColor: bin.color }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums text-slate-600">
        {breakTicks.map((t, i) => (
          <span key={i}>
            {metric === 'count'
              ? Math.round(t)
              : isGap
                ? `${t > 0 ? '+' : ''}${t.toFixed(2)}`
                : t.toFixed(2)}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (OSS 2022)' : '5 districts (OSS 2022)'}</span>
        <span className="font-medium text-emerald-800">
          {isGap ? 'Pale = deficit · Deep = surplus' : 'Pale = lower · Deep = higher'}
        </span>
      </div>

      {(showPins || showPlaygrounds) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-1 text-[10px] text-slate-600">
          {showPins && (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 ring-1 ring-white" />
                Park / Rec
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-800 ring-1 ring-white" />
                Country / Nature
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-600 ring-1 ring-white" />
                Skatepark
              </span>
            </>
          )}
          {showPlaygrounds && (
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-lime-500 ring-1 ring-lime-900/40" />
              Play area ({OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.length})
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const ParksOpenSpaceDetailCard: React.FC<{
  summary: ParksOpenSpaceAreaSummary;
  onFocusParkSite?: (site: OldhamParkSite) => void;
}> = ({ summary, onFocusParkSite }) => {
  const [typTableOpen, setTypTableOpen] = useState(true);
  const [parksListOpen, setParksListOpen] = useState(true);
  const rec = summary.activeRecord;
  const meta = OPEN_SPACE_TYPOLOGY_MAP[summary.typology];
  const surplus = rec.surplus2021;
  const surplusClass =
    surplus === null
      ? 'text-slate-700'
      : surplus < 0
        ? 'text-rose-700'
        : 'text-emerald-700';

  return (
    <div className="rounded-lg border border-emerald-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-tight">
          <div className="text-[11.5px] font-bold text-slate-900">
            Parks &amp; Open Spaces · {summary.name}
          </div>
          <div className="text-[10px] text-slate-500">{summary.subtitle}</div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={OLDHAM_PARKS_OPEN_SPACE_DATA.greenInfrastructureMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-800 hover:underline whitespace-nowrap"
          >
            <span>GI Map</span>
            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-1.5">
        <div>
          <div className="text-[10px] text-slate-500">{meta.shortLabel} (OSS 2022)</div>
          <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
            {rec.haPer1000_2021.toFixed(2)}{' '}
            <span className="text-[10px] font-normal text-slate-500">ha/1k</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono tabular-nums">
            {rec.areaHa.toFixed(2)} Ha · {formatCount(rec.count)} sites
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">
            {meta.hasStandard ? `vs ${meta.standardLabel} std` : 'Audit quality / value'}
          </div>
          <div className={`text-base font-bold font-mono tabular-nums ${surplusClass}`}>
            {surplus !== null
              ? `${surplus > 0 ? '+' : ''}${surplus.toFixed(2)}`
              : `${summary.avgQualityScore}/100`}
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            {surplus !== null
              ? `2037: ${rec.surplus2037 !== null ? `${rec.surplus2037 > 0 ? '+' : ''}${rec.surplus2037.toFixed(2)}` : '—'} · Avg Q ${summary.avgQualityScore}`
              : `${summary.auditedSiteCount} audited sites`}
          </div>
        </div>
      </div>

      {/* Youth provision callout */}
      <div className="rounded bg-emerald-50/70 border border-emerald-200/70 px-2 py-1.5 text-[10px] text-slate-700 leading-snug">
        <strong className="text-emerald-950">Youth &amp; play snapshot:</strong>{' '}
        <span className="font-mono font-semibold">{summary.mappedParkCount}</span> mapped parks/reserves
        ({summary.mappedYouthParkCount} with play/skate/MUGA/courts) &amp;{' '}
        <span className="font-mono font-semibold">{summary.mappedPlaygroundCount}</span> public play areas.
        Borough Youth &amp; Play provision is{' '}
        <span className="font-mono font-semibold text-rose-700">0.04 ha/1,000 (-0.21 deficit)</span>{' '}
        against Oldham&apos;s 0.25 standard.
      </div>

      {/* Typology breakdown table */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          aria-expanded={typTableOpen}
          onClick={() => setTypTableOpen((p) => !p)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-emerald-800 cursor-pointer"
        >
          <span className="flex items-center gap-1">
            {typTableOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Open space by typology (OSS 2022)</span>
          </span>
          {summary.oldhamRank ? (
            <span className="text-[9.5px] font-mono text-slate-400">Rank #{summary.oldhamRank}/20</span>
          ) : null}
        </button>
        {typTableOpen && (
          <table className="mt-1.5 w-full border-collapse text-[10px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1 text-left font-semibold">Typology</th>
                <th className="py-1 px-1 text-right font-semibold">Sites</th>
                <th className="py-1 px-1 text-right font-semibold">ha/1k</th>
                <th className="py-1 text-right font-semibold">Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {OPEN_SPACE_TYPOLOGIES.map((t) => {
                const tr = summary.allTypologies[t.id];
                if (!tr) return null;
                return (
                  <tr
                    key={t.id}
                    className={t.id === summary.typology ? 'bg-emerald-50/70 font-semibold' : ''}
                  >
                    <td className="py-1 font-sans text-slate-800">{t.shortLabel}</td>
                    <td className="py-1 px-1 text-right text-slate-700">{formatCount(tr.count)}</td>
                    <td className="py-1 px-1 text-right text-slate-800">
                      {tr.haPer1000_2021.toFixed(2)}
                    </td>
                    <td
                      className={`py-1 text-right ${
                        tr.surplus2021 === null
                          ? 'text-slate-400'
                          : tr.surplus2021 < 0
                            ? 'text-rose-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {tr.surplus2021 === null
                        ? '—'
                        : `${tr.surplus2021 > 0 ? '+' : ''}${tr.surplus2021.toFixed(2)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Mapped Parks & Youth Facilities in selected area */}
      {summary.mappedParks.length > 0 && (
        <div className="border-t border-slate-100 pt-2">
          <button
            type="button"
            aria-expanded={parksListOpen}
            onClick={() => setParksListOpen((p) => !p)}
            className="flex w-full items-center justify-between gap-2 text-left text-[10.5px] font-semibold text-slate-800 hover:text-emerald-800 cursor-pointer"
          >
            <span className="flex items-center gap-1">
              {parksListOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>
                Mapped parks &amp; youth sites ({summary.mappedParks.length}
                {summary.geography === 'borough' ? ` of ${summary.mappedParkCount}` : ''})
              </span>
            </span>
          </button>
          {parksListOpen && (
            <div className="mt-1.5 max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
              {summary.mappedParks.map((site) => (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => onFocusParkSite?.(site)}
                  className="w-full rounded-md border border-slate-200/80 bg-slate-50/60 px-2 py-1.5 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/40 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <span className="text-[10.5px] font-semibold text-slate-900 leading-tight">
                      {site.name}
                    </span>
                    {site.qualityScore !== null && (
                      <span className="shrink-0 rounded bg-emerald-100 px-1 py-0.5 font-mono text-[9px] font-bold text-emerald-900">
                        Q {site.qualityScore} ({site.qualityBand})
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[9.5px] text-slate-500">
                    {site.ownership} · {site.access}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {site.facilities.slice(0, 4).map((fac) => (
                      <span
                        key={fac}
                        className="rounded bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-700 ring-1 ring-slate-200"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const ParksOpenSpaceOverlay: React.FC<{
  visible: boolean;
  showPins: boolean;
  showPlaygrounds: boolean;
  sites: OldhamParkSite[];
  selectedSiteId: string;
  hoveredSiteId: string | null;
  onHoverSite: (site: OldhamParkSite | null) => void;
  onSelectSite: (site: OldhamParkSite) => void;
}> = ({
  visible,
  showPins,
  showPlaygrounds,
  sites,
  selectedSiteId,
  hoveredSiteId,
  onHoverSite,
  onSelectSite,
}) => {
  if (!visible) return null;

  return (
    <>
      {showPlaygrounds &&
        OLDHAM_PARKS_OPEN_SPACE_DATA.playgrounds.map((pg) => (
          <MapOverlayMarker
            key={pg.id}
            position={{ lat: pg.lat, lng: pg.lng }}
            zIndex={18}
            anchor="center"
            interactive={false}
          >
            <span
              title={`${pg.name} (${pg.wardName})`}
              className="block h-2 w-2 rounded-full border border-lime-950/50 bg-lime-400 shadow-xs"
            />
          </MapOverlayMarker>
        ))}

      {showPins &&
        sites.map((site) => {
          const isSelected = selectedSiteId === site.id;
          const isHovered = hoveredSiteId === site.id;
          const bgClass =
            site.category === 'skate_youth'
              ? 'bg-amber-600'
              : site.category === 'country_park' || site.category === 'nature_reserve'
                ? 'bg-teal-800'
                : 'bg-emerald-600';
          return (
            <MapOverlayMarker
              key={site.id}
              position={{ lat: site.lat, lng: site.lng }}
              zIndex={isSelected ? 65 : isHovered ? 55 : 28}
              anchor="center"
            >
              <button
                type="button"
                aria-label={`${site.name} (${site.wardName})`}
                onMouseEnter={() => onHoverSite(site)}
                onMouseLeave={() => onHoverSite(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSite(site);
                }}
                className={`flex items-center justify-center rounded-full border-2 border-white text-white shadow-md transition-transform cursor-pointer ${bgClass} ${
                  isSelected
                    ? 'h-7 w-7 scale-110 ring-2 ring-slate-900'
                    : isHovered
                      ? 'h-6 w-6 scale-110'
                      : 'h-5 w-5 hover:scale-110'
                }`}
              >
                {site.category === 'skate_youth' ? (
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Trees className="h-3 w-3" aria-hidden="true" />
                )}
              </button>
            </MapOverlayMarker>
          );
        })}
    </>
  );
};

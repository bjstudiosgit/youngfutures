import React from 'react';
import {
  AlertTriangle,
  Compass,
  Layers,
  MapPin,
  UserCheck,
} from 'lucide-react';
import { DISTRICTS, type DistrictName } from '../lib/populationMetrics';
import {
  DESTINATION_MEASURES_META,
  DESTINATION_REMAINING_OTHER_PCT,
  DESTINATION_WEST_NORTH_COMBINED_PCT,
  FFP_DESTINATION_OUTCOMES,
  FFP_NEET_DISTRICT_SHARES,
  POSITIVE_STEPS_DESTINATION_HUB,
} from '../lib/destinationMeasuresMetrics';
import { MapOverlayMarker } from './MapOverlayMarker';

export const DestinationMeasuresOverlay: React.FC<{
  visible: boolean;
  showBadges: boolean;
  selectedDistrict: DistrictName | '';
  onSelectDistrict: (district: DistrictName) => void;
  onHoverHub: (hovered: boolean) => void;
  onFocusHub: () => void;
}> = ({
  visible,
  showBadges,
  selectedDistrict,
  onSelectDistrict,
  onHoverHub,
  onFocusHub,
}) => {
  if (!visible) return null;

  return (
    <>
      {showBadges &&
        DISTRICTS.map((dist) => {
          const share = FFP_NEET_DISTRICT_SHARES[dist.district];
          const isSelected = selectedDistrict === dist.district;
          const hasValue = share.sharePct !== null;

          return (
            <MapOverlayMarker
              key={`dest-dist-badge-${dist.district}`}
              position={dist.center}
              anchor="center"
              zIndex={isSelected ? 72 : 56}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDistrict(dist.district);
                }}
                title={`${dist.district} District: ${
                  hasValue
                    ? `${share.sharePct!.toFixed(2).replace(/\.00$/, '')}% of Positive Steps NEET service cohort (FFP p. 55)`
                    : `Not separately split in FFP p. 55 (West & North combined ${DESTINATION_WEST_NORTH_COMBINED_PCT}%)`
                }`}
                className={`pointer-events-auto flex flex-col items-center rounded-lg border px-2 py-1 text-center shadow-md transition-transform hover:scale-105 cursor-pointer ${
                  isSelected
                    ? 'border-slate-950 bg-cyan-900 text-white ring-2 ring-white'
                    : hasValue
                      ? 'border-cyan-800/40 bg-white/95 text-slate-900'
                      : 'border-slate-300 bg-slate-100/95 text-slate-600'
                }`}
              >
                <span className="text-[9px] font-bold uppercase tracking-wider leading-none opacity-80">
                  {dist.district}
                </span>
                <span className="mt-0.5 font-mono text-[11px] font-extrabold leading-none tabular-nums">
                  {hasValue ? `${share.sharePct}%` : 'Unsplit'}
                </span>
                <span className="mt-0.5 text-[8.5px] leading-none opacity-75">
                  {hasValue ? 'NEET svc cohort' : 'W+N 26.64%'}
                </span>
              </button>
            </MapOverlayMarker>
          );
        })}

      {/* Positive Steps Oldham service hub pin (Medtia Place) */}
      <MapOverlayMarker
        key="dest-positive-steps-hub"
        position={POSITIVE_STEPS_DESTINATION_HUB.position}
        anchor="center"
        zIndex={78}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFocusHub();
          }}
          onMouseEnter={() => onHoverHub(true)}
          onMouseLeave={() => onHoverHub(false)}
          aria-label={`${POSITIVE_STEPS_DESTINATION_HUB.name} — 42.09% seeking employment/training, 36.99% not yet ready for work (FFP p.57)`}
          className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-cyan-700 text-white shadow-md ring-1 ring-cyan-950/30 transition-transform hover:scale-115 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-800 cursor-pointer"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </MapOverlayMarker>
    </>
  );
};

export const DestinationMeasuresFilterControls: React.FC<{
  showBadges: boolean;
  onToggleShowBadges: (next: boolean) => void;
  onFocusHub: () => void;
}> = ({ showBadges, onToggleShowBadges, onFocusHub }) => (
  <div className="space-y-2">
    <div className="rounded-md border border-amber-200/80 bg-amber-50/75 px-2 py-1.5 text-[10px] leading-snug text-amber-950">
      <div className="flex items-center gap-1 font-bold uppercase tracking-wide text-[9.5px] text-amber-800">
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{DESTINATION_MEASURES_META.statusLabel}</span>
      </div>
      <p className="mt-0.5 text-amber-950/90">
        {DESTINATION_MEASURES_META.summaryNote}
      </p>
    </div>

    <div className="flex items-center justify-between gap-2">
      <label
        htmlFor="dest-measures-badges-toggle"
        className="text-[10.5px] font-semibold text-slate-700 cursor-pointer"
      >
        Show district cohort &amp; hub pins
      </label>
      <input
        id="dest-measures-badges-toggle"
        type="checkbox"
        checked={showBadges}
        onChange={(e) => onToggleShowBadges(e.target.checked)}
        className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-700 cursor-pointer"
      />
    </div>

    <button
      type="button"
      onClick={onFocusHub}
      className="flex w-full items-center justify-center gap-1.5 rounded-md border border-cyan-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-cyan-900 hover:bg-cyan-50 cursor-pointer"
    >
      <MapPin className="h-3 w-3 shrink-0 text-cyan-700" aria-hidden="true" />
      <span>Focus Positive Steps hub (Medtia Place)</span>
    </button>
  </div>
);

export const DestinationMeasuresLegend: React.FC<{
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({ isActiveFillLayer, onFocusMapFill }) => (
  <div className="space-y-1.5">
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-slate-700 leading-snug">
        <span className="truncate">Destination measures (FFP p.55/57)</span>
        <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-900">
          Partial
        </span>
      </div>
      {!isActiveFillLayer && onFocusMapFill && (
        <button
          type="button"
          onClick={onFocusMapFill}
          className="inline-flex shrink-0 items-center gap-1 rounded border border-cyan-200 bg-cyan-50 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-900 hover:bg-cyan-100 cursor-pointer"
        >
          <Layers className="h-2.5 w-2.5" aria-hidden="true" />
          <span>Show fill</span>
        </button>
      )}
    </div>

    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600 tabular-nums">
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-3 rounded-xs border border-black/15 bg-[#0e7490]" />
        <span>South 28.4%</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-3 rounded-xs border border-black/15 bg-[#0891b2]" />
        <span>Central 23.74%</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-3 rounded-xs border border-black/15 bg-[#22d3ee]" />
        <span>East 21.22%</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2.5 w-3 rounded-xs border border-slate-300 bg-[#e2e8f0]" />
        <span>W+N 26.64% comb. (unsplit)</span>
      </span>
    </div>

    <p className="text-[9.5px] leading-snug text-slate-500">
      Shades show Positive Steps NEET service cohort share by district (Dec 2025, FFP p.55), not resident EET progression rates.
    </p>
  </div>
);

export const DestinationMeasuresDetailCard: React.FC<{
  selectedDistrict: DistrictName | '';
  onSelectDistrict: (district: DistrictName | '') => void;
  onFocusHub: () => void;
}> = ({ selectedDistrict, onSelectDistrict, onFocusHub }) => {
  const seeking = FFP_DESTINATION_OUTCOMES[0];
  const notReady = FFP_DESTINATION_OUTCOMES[1];
  const yr12Male = FFP_DESTINATION_OUTCOMES[2];

  const districtRows: readonly {
    district: DistrictName;
    sharePct: number | null;
    fillHex: string;
  }[] = [
    { district: 'South', sharePct: FFP_NEET_DISTRICT_SHARES.South.sharePct, fillHex: FFP_NEET_DISTRICT_SHARES.South.fillHex },
    { district: 'Central', sharePct: FFP_NEET_DISTRICT_SHARES.Central.sharePct, fillHex: FFP_NEET_DISTRICT_SHARES.Central.fillHex },
    { district: 'East', sharePct: FFP_NEET_DISTRICT_SHARES.East.sharePct, fillHex: FFP_NEET_DISTRICT_SHARES.East.fillHex },
    { district: 'West', sharePct: null, fillHex: FFP_NEET_DISTRICT_SHARES.West.fillHex },
    { district: 'North', sharePct: null, fillHex: FFP_NEET_DISTRICT_SHARES.North.fillHex },
  ];

  const selectedShare = selectedDistrict
    ? FFP_NEET_DISTRICT_SHARES[selectedDistrict]
    : null;

  return (
    <div className="rounded-lg border border-cyan-200/90 bg-white px-2.5 py-2.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-900">
            <Compass className="h-3.5 w-3.5 shrink-0 text-cyan-700" aria-hidden="true" />
            <span className="truncate">Destination measures</span>
          </div>
          <div className="text-[10px] text-slate-500">
            Positive Steps NEET service outcomes &amp; cohort profile · Dec 2025
          </div>
        </div>
        <span className="shrink-0 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-900">
          Partial
        </span>
      </div>

      {/* Selected district context if chosen */}
      {selectedShare && (
        <div className="rounded-md border border-cyan-200 bg-cyan-50/75 px-2.5 py-1.5 text-[10px]">
          <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
            <span>{selectedShare.district} District (FFP p. 55)</span>
            <span className="font-mono text-cyan-900 tabular-nums">
              {selectedShare.sharePct !== null
                ? `${selectedShare.sharePct}% of cohort`
                : 'Not separately split'}
            </span>
          </div>
          <div className="mt-0.5 text-slate-600">{selectedShare.coverageNote}</div>
        </div>
      )}

      {/* Key FFP p.57 & p.55 percentages */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
        <div className="rounded bg-cyan-50/70 border border-cyan-100 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-600 leading-tight">
            {seeking.shortLabel}
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-cyan-950 tabular-nums">
            {seeking.valuePct.toFixed(2)}%
          </div>
          <div className="text-[9px] text-slate-500">
            End of service · FFP {seeking.page}
          </div>
        </div>
        <div className="rounded bg-amber-50/70 border border-amber-100 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-600 leading-tight">
            {notReady.shortLabel}
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold text-amber-950 tabular-nums">
            {notReady.valuePct.toFixed(2)}%
          </div>
          <div className="text-[9px] text-slate-500">
            End of service · FFP {notReady.page}
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500 leading-tight">
            Other service-end outcomes
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-800 tabular-nums">
            {DESTINATION_REMAINING_OTHER_PCT}%
          </div>
          <div className="text-[9px] text-slate-400">
            Not itemised in FFP extract
          </div>
        </div>
        <div className="rounded bg-slate-50 px-2 py-1.5">
          <div className="text-[9.5px] text-slate-500 leading-tight">
            {yr12Male.shortLabel}
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
            {yr12Male.valuePct}%
          </div>
          <div className="text-[9px] text-slate-400">
            Cohort profile · FFP {yr12Male.page}
          </div>
        </div>
      </div>

      {/* District cohort distribution (FFP p.55) */}
      <div className="border-t border-slate-100 pt-2 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
          <span>Positive Steps NEET service cohort by district</span>
          <span className="text-[9.5px] font-normal text-slate-400">FFP p. 55</span>
        </div>

        <div className="space-y-1">
          {districtRows.map((row) => {
            const isSel = selectedDistrict === row.district;
            return (
              <button
                key={row.district}
                type="button"
                onClick={() => onSelectDistrict(isSel ? '' : row.district)}
                className={`flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-[10px] transition-colors cursor-pointer ${
                  isSel ? 'bg-cyan-50 ring-1 ring-cyan-300' : 'hover:bg-slate-50'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-xs border border-black/15"
                  style={{ backgroundColor: row.fillHex }}
                />
                <span className="w-14 shrink-0 font-semibold text-slate-800">
                  {row.district}
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  {row.sharePct !== null ? (
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (row.sharePct / 32) * 100)}%`,
                        backgroundColor: row.fillHex,
                      }}
                    />
                  ) : null}
                </div>
                <span className="w-18 shrink-0 text-right font-mono text-[10px] font-semibold text-slate-700 tabular-nums">
                  {row.sharePct !== null ? `${row.sharePct}%` : 'Unsplit'}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-[9.5px] leading-snug text-slate-500">
          South, Central and East account for 73.36% of the service cohort; West and North represent the remaining{' '}
          <strong className="text-slate-700">{DESTINATION_WEST_NORTH_COMBINED_PCT}%</strong> combined (not separately split in FFP p. 55).
        </p>
      </div>

      {/* Positive Steps hub quick-focus */}
      <button
        type="button"
        onClick={onFocusHub}
        className="flex w-full items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-left text-[10px] hover:bg-cyan-50/60 cursor-pointer"
      >
        <div className="min-w-0">
          <div className="font-semibold text-slate-900 truncate">
            {POSITIVE_STEPS_DESTINATION_HUB.name}
          </div>
          <div className="text-[9.5px] text-slate-500 truncate">
            {POSITIVE_STEPS_DESTINATION_HUB.address}, {POSITIVE_STEPS_DESTINATION_HUB.postcode}
          </div>
        </div>
        <span className="shrink-0 font-semibold text-cyan-800">Focus</span>
      </button>

      {/* Work in progress & BI gap note matching spreadsheet */}
      <div className="border-t border-slate-100 pt-1.5 space-y-1 text-[9.5px] leading-snug text-slate-500">
        <div className="flex items-start gap-1 text-slate-700">
          <UserCheck className="mt-0.5 h-3 w-3 shrink-0 text-cyan-700" aria-hidden="true" />
          <span>
            <strong>Lead / status:</strong> {DESTINATION_MEASURES_META.leadNote}
          </span>
        </div>
        <div>
          <strong className="text-slate-700">BI data gap:</strong>{' '}
          {DESTINATION_MEASURES_META.biGapNote}
        </div>
        <div>
          <strong className="text-slate-700">Source:</strong>{' '}
          {DESTINATION_MEASURES_META.sourceNote}
        </div>
      </div>
    </div>
  );
};

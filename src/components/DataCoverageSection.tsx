import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Database, RotateCcw } from 'lucide-react';
import {
  ALL_MEASURE_COVERAGE_ROWS,
  DATA_COVERAGE_CARDS,
  formatConfirmedCount,
  hasVerifiedSubBoroughOverlay,
  type CoverageCardDefinition,
  type GeographyCoverageState,
} from '../data/dataCoverage';

export interface DataCoverageSectionProps {
  /** Currently selected area context (empty when viewing Oldham borough summary) */
  selectedAreaName: string | null;
  selectedAreaType: 'borough' | 'district' | 'ward';
  onGoToBoroughSummary: () => void;
  /** Future-ready map overlay toggles keyed by coverage card id */
  enabledCoverageOverlays: Record<string, boolean>;
  onToggleCoverageOverlay: (cardId: string, next: boolean) => void;
  /** Render content directly inside an external popover without outer accordion toggle */
  embedded?: boolean;
}

function renderCoverageCell(state: GeographyCoverageState): {
  text: string;
  className: string;
  srText: string;
} {
  if (state === 'available') {
    return {
      text: 'Yes',
      className: 'font-semibold text-teal-800',
      srText: 'Available',
    };
  }
  if (state === 'data_needed') {
    return {
      text: 'Needed',
      className: 'text-amber-800',
      srText: 'Data needed',
    };
  }
  return {
    text: 'No',
    className: 'text-slate-400',
    srText: 'Unavailable',
  };
}

export const DataCoverageSection: React.FC<DataCoverageSectionProps> = ({
  selectedAreaName,
  selectedAreaType,
  onGoToBoroughSummary,
  enabledCoverageOverlays,
  onToggleCoverageOverlay,
  embedded = false,
}) => {
  const [sectionOpen, setSectionOpen] = useState(embedded);
  const [matrixOpen, setMatrixOpen] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const card of DATA_COVERAGE_CARDS) {
      initial[card.id] = true;
    }
    return initial;
  });

  const isSubBoroughSelected =
    selectedAreaType === 'ward' || selectedAreaType === 'district';

  const toggleCardExpanded = (cardId: string) => {
    setExpandedCards((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  const renderCard = (card: CoverageCardDefinition) => {
    const isExpanded = expandedCards[card.id] ?? true;
    const canEnableOverlay = hasVerifiedSubBoroughOverlay(card);
    const overlayEnabled = Boolean(enabledCoverageOverlays[card.id]);
    const overlayGeographyLabel =
      card.verifiedOverlay?.geography === 'ward'
        ? 'Ward overlay'
        : card.verifiedOverlay?.geography === 'district'
          ? 'District overlay'
          : 'No map overlay';

    const cardCoverageText =
      card.coverage.ward === 'available'
        ? 'Ward, district & borough'
        : card.coverage.district === 'available'
          ? 'District & borough'
          : card.coverage.borough === 'available'
            ? 'Borough only'
            : 'Data needed';

    const selectedBreakdownUnavailable =
      (selectedAreaType === 'ward' && card.coverage.ward !== 'available') ||
      (selectedAreaType === 'district' && card.coverage.district !== 'available');

    return (
      <div
        key={card.id}
        className="rounded-lg border border-slate-200 bg-slate-50/60"
        data-coverage-card={card.id}
      >
        {/* Card header */}
        <div className="flex items-center gap-2 px-2.5 py-2">
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => toggleCardExpanded(card.id)}
            className="flex min-w-0 flex-1 items-center justify-between gap-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer"
          >
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {card.title}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {cardCoverageText} · {overlayGeographyLabel}
              </div>
            </div>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            )}
          </button>

          {/* Future-ready overlay toggle appears automatically once verified district or ward data is added */}
          {canEnableOverlay && (
            <button
              id={`coverage-overlay-toggle-${card.id}`}
              type="button"
              role="switch"
              aria-checked={overlayEnabled}
              aria-label={`Toggle ${card.title} ${overlayGeographyLabel.toLowerCase()}`}
              onClick={() => onToggleCoverageOverlay(card.id, !overlayEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${
                overlayEnabled ? 'bg-teal-700' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  overlayEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          )}
        </div>

        {/* Expanded card content */}
        {isExpanded && (
          <div className="border-t border-slate-200 bg-white px-3 py-2.5 space-y-2.5 rounded-b-lg">
            {/* Compact geography availability row for this card */}
            <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-500 border-b border-slate-100 pb-1.5">
              <span>Coverage</span>
              <div className="flex items-center gap-2 tabular-nums">
                <span>
                  Borough:{' '}
                  <strong className={renderCoverageCell(card.coverage.borough).className}>
                    {renderCoverageCell(card.coverage.borough).text}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  District:{' '}
                  <strong className={renderCoverageCell(card.coverage.district).className}>
                    {renderCoverageCell(card.coverage.district).text}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Ward:{' '}
                  <strong className={renderCoverageCell(card.coverage.ward).className}>
                    {renderCoverageCell(card.coverage.ward).text}
                  </strong>
                </span>
              </div>
            </div>

            {/* Sub-borough breakdown unavailable notice with link to borough summary */}
            {isSubBoroughSelected && selectedBreakdownUnavailable && (
              <div
                role="status"
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] leading-relaxed text-slate-700 space-y-1"
              >
                <p>
                  {selectedAreaType === 'ward' ? 'Ward' : 'District'} breakdown unavailable
                  {selectedAreaName ? ` for ${selectedAreaName}` : ''}. Figures below are
                  reported at Oldham borough level only.
                </p>
                <button
                  type="button"
                  onClick={onGoToBoroughSummary}
                  className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950 hover:underline focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>View Oldham borough summary</span>
                </button>
              </div>
            )}

            {/* Separate figures + Data needed items */}
            <div className="divide-y divide-slate-100">
              {card.measures.map((item) => {
                const formattedVal = formatConfirmedCount(item.value);
                const isAvailable = item.status === 'available' && formattedVal !== '';

                return (
                  <div key={item.id} className="py-2 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-slate-900 leading-snug">
                        {item.label}
                      </span>
                      <span
                        className={`text-[10.5px] font-medium whitespace-nowrap shrink-0 ${
                          isAvailable ? 'text-teal-800' : 'text-amber-800'
                        }`}
                      >
                        {item.availabilityLabel}
                      </span>
                    </div>

                    {isAvailable ? (
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                          {formattedVal}
                        </span>
                        {item.date && (
                          <span className="text-[11px] text-slate-500 tabular-nums">
                            as at {item.date}
                          </span>
                        )}
                      </div>
                    ) : (
                      /* Missing values stay strictly empty — 0 is reserved for confirmed zero counts */
                      <div
                        className="text-[11px] text-slate-500"
                        aria-label={`${item.label}: Data needed, no figure available`}
                      >
                        <span className="sr-only">Empty value — </span>
                        Data needed
                      </div>
                    )}

                    <p className="text-[11px] leading-snug text-slate-600">
                      {item.definition}
                    </p>

                    {item.source && (
                      <p className="text-[10.5px] leading-snug text-slate-500">
                        Source: {item.source}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="border-t border-slate-100 pt-1.5 text-[10px] leading-snug text-slate-500">
              Missing values are left blank; 0 is reserved strictly for confirmed zero counts.
            </p>
          </div>
        )}
      </div>
    );
  };

  if (embedded) {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-end">
          <button
            type="button"
            aria-expanded={matrixOpen}
            onClick={() => setMatrixOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer whitespace-nowrap"
          >
            <span>{matrixOpen ? 'Hide coverage table' : 'Show all measures table'}</span>
            {matrixOpen ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Expandable Borough / District / Ward coverage matrix for every measure */}
        {matrixOpen && (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-[10.5px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th scope="col" className="px-2 py-1.5 font-semibold">
                    Measure
                  </th>
                  <th scope="col" className="px-1.5 py-1.5 text-center font-semibold">
                    Bor.
                  </th>
                  <th scope="col" className="px-1.5 py-1.5 text-center font-semibold">
                    Dist.
                  </th>
                  <th scope="col" className="px-1.5 py-1.5 text-center font-semibold">
                    Ward
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ALL_MEASURE_COVERAGE_ROWS.map((row) => {
                  const b = renderCoverageCell(row.coverage.borough);
                  const d = renderCoverageCell(row.coverage.district);
                  const w = renderCoverageCell(row.coverage.ward);
                  return (
                    <tr key={row.id} className="align-top">
                      <td className="px-2 py-1.5 text-slate-800">
                        <div className="font-medium leading-snug">{row.label}</div>
                        <div className="text-[10px] text-slate-500">
                          {row.coverageLabel}
                          {!row.hasMapOverlay ? ' · No map overlay' : ''}
                        </div>
                      </td>
                      <td className={`px-1.5 py-1.5 text-center whitespace-nowrap ${b.className}`}>
                        <span aria-label={`Borough: ${b.srText}`}>{b.text}</span>
                      </td>
                      <td className={`px-1.5 py-1.5 text-center whitespace-nowrap ${d.className}`}>
                        <span aria-label={`District: ${d.srText}`}>{d.text}</span>
                      </td>
                      <td className={`px-1.5 py-1.5 text-center whitespace-nowrap ${w.className}`}>
                        <span aria-label={`Ward: ${w.srText}`}>{w.text}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Reusable Data Coverage Cards */}
        <div className="space-y-2">{DATA_COVERAGE_CARDS.map(renderCard)}</div>
      </div>
    );
  }

  return (
    <section
      aria-label="Data coverage across borough, district, and ward levels"
      className="border-t border-slate-200 pt-2.5"
    >
      <button
        type="button"
        aria-expanded={sectionOpen}
        onClick={() => setSectionOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-lg px-1 py-1 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Database className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
          <div className="min-w-0 leading-tight">
            <h2 className="text-xs font-bold tracking-tight text-slate-900">
              Data coverage
            </h2>
            <p className="text-[10.5px] text-slate-500 truncate">
              Borough, district &amp; ward availability · Data gaps
            </p>
          </div>
        </div>
        {sectionOpen ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        )}
      </button>

      {sectionOpen && (
        <div className="mt-2 space-y-2.5">
          <div className="flex items-center justify-end">
            <button
              type="button"
              aria-expanded={matrixOpen}
              onClick={() => setMatrixOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer whitespace-nowrap"
            >
              <span>{matrixOpen ? 'Hide coverage table' : 'Show all measures table'}</span>
              {matrixOpen ? (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Expandable Borough / District / Ward coverage matrix for every measure */}
          {matrixOpen && (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-[10.5px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th scope="col" className="px-2 py-1.5 font-semibold">
                      Measure
                    </th>
                    <th scope="col" className="px-1.5 py-1.5 text-center font-semibold">
                      Bor.
                    </th>
                    <th scope="col" className="px-1.5 py-1.5 text-center font-semibold">
                      Dist.
                    </th>
                    <th scope="col" className="px-1.5 py-1.5 text-center font-semibold">
                      Ward
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ALL_MEASURE_COVERAGE_ROWS.map((row) => {
                    const b = renderCoverageCell(row.coverage.borough);
                    const d = renderCoverageCell(row.coverage.district);
                    const w = renderCoverageCell(row.coverage.ward);
                    return (
                      <tr key={row.id} className="align-top">
                        <td className="px-2 py-1.5 text-slate-800">
                          <div className="font-medium leading-snug">{row.label}</div>
                          <div className="text-[10px] text-slate-500">
                            {row.coverageLabel}
                            {!row.hasMapOverlay ? ' · No map overlay' : ''}
                          </div>
                        </td>
                        <td className={`px-1.5 py-1.5 text-center whitespace-nowrap ${b.className}`}>
                          <span aria-label={`Borough: ${b.srText}`}>{b.text}</span>
                        </td>
                        <td className={`px-1.5 py-1.5 text-center whitespace-nowrap ${d.className}`}>
                          <span aria-label={`District: ${d.srText}`}>{d.text}</span>
                        </td>
                        <td className={`px-1.5 py-1.5 text-center whitespace-nowrap ${w.className}`}>
                          <span aria-label={`Ward: ${w.srText}`}>{w.text}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Reusable Data Coverage Cards */}
          <div className="space-y-2">{DATA_COVERAGE_CARDS.map(renderCard)}</div>
        </div>
      )}
    </section>
  );
};

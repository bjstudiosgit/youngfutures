import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Layers, MapPin, X } from 'lucide-react';
import {
  OLDHAM_ABSENCE_BOROUGH_HEADLINES_2025_26,
  OLDHAM_ABSENCE_CHARACTERISTICS_2025_26,
  OLDHAM_SCHOOL_ATTENDANCE_RECORDS,
  type AttendancePeriodId,
  type AttendancePhaseFilter,
  type SchoolAttendanceRecord,
} from '../data/oldhamSchoolAttendanceData';
import { formatCount, type GeographyMode } from '../lib/populationMetrics';
import {
  ATTENDANCE_BANDS,
  ATTENDANCE_PERIOD_OPTIONS,
  ATTENDANCE_PHASE_OPTIONS,
  PERSISTENT_ABSENCE_METRIC_OPTIONS,
  PERSISTENT_ABSENCE_RADIUS_OPTIONS,
  getAttendanceBandColor,
  getBoroughHeadlineForPhase,
  getPersistentAbsencePinColor,
  type AttendanceAreaSummary,
  type PersistentAbsenceHeatmapMetric,
  type PersistentAbsenceHeatmapRadius,
} from '../lib/schoolAttendanceMetrics';
import { MapOverlayMarker } from './MapOverlayMarker';
import { PERSISTENT_ABSENCE_HEATMAP_GRADIENT_CSS } from './PersistentAbsenceOverlay';

export interface HoveredAttendanceSchoolInfo {
  record: SchoolAttendanceRecord;
}

export const SchoolAttendancePinsOverlay: React.FC<{
  visible: boolean;
  records: readonly SchoolAttendanceRecord[];
  selectedUrn: string;
  onSelectUrn: (urn: string) => void;
  onHoverPin: (info: HoveredAttendanceSchoolInfo | null) => void;
}> = ({ visible, records, selectedUrn, onSelectUrn, onHoverPin }) => {
  if (!visible || records.length === 0) return null;

  return (
    <>
      {records.map((record) => {
        const isSelected = selectedUrn === record.urn;
        const band = getAttendanceBandColor(record.attendancePct);
        const sizePx = isSelected ? 13 : 9;
        const zIndex = isSelected ? 74 : record.attendancePct < 92 ? 60 : 50;

        return (
          <MapOverlayMarker
            key={`att-pin-${record.period}-${record.urn}`}
            position={{ lat: record.lat, lng: record.lng }}
            zIndex={zIndex}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectUrn(isSelected ? '' : record.urn);
              }}
              onMouseEnter={() => onHoverPin({ record })}
              onMouseLeave={() => onHoverPin(null)}
              aria-label={`${record.schoolName}: ${record.attendancePct.toFixed(1)}% attendance (${record.overallAbsencePct.toFixed(1)}% absence, ${record.enrolments} pupils)`}
              className={`pointer-events-auto relative flex items-center justify-center rounded-full shadow-xs transition-transform hover:scale-135 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer ${
                isSelected ? 'scale-125 ring-2 ring-slate-950 ring-offset-1' : ''
              }`}
              style={{
                width: `${sizePx}px`,
                height: `${sizePx}px`,
                backgroundColor: band.fill,
                border: '1.5px solid rgba(255,255,255,0.95)',
              }}
            />
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

function formatDeltaPp(delta: number | null, positiveIsGood: boolean): { text: string; cls: string } | null {
  if (delta === null || !Number.isFinite(delta)) return null;
  const sign = delta > 0 ? '+' : '';
  const good = positiveIsGood ? delta >= 0 : delta <= 0;
  return {
    text: `${sign}${delta.toFixed(2)} pp vs 24/25`,
    cls: good ? 'text-emerald-700' : 'text-rose-700',
  };
}

// ============================================================================
// 1. SCHOOL ATTENDANCE CONTROLS, LEGEND & DETAIL CARD
// ============================================================================

export const SchoolAttendanceFilterControls: React.FC<{
  period: AttendancePeriodId;
  onChangePeriod: (next: AttendancePeriodId) => void;
  phase: AttendancePhaseFilter;
  onChangePhase: (next: AttendancePhaseFilter) => void;
  geography: GeographyMode;
  onChangeGeography: (next: GeographyMode) => void;
  showPins: boolean;
  onToggleShowPins: (next: boolean) => void;
}> = ({
  period,
  onChangePeriod,
  phase,
  onChangePhase,
  geography,
  onChangeGeography,
  showPins,
  onToggleShowPins,
}) => (
  <div className="space-y-2.5">
    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
        Academic period (Aut &amp; spring)
      </span>
      <div
        role="group"
        aria-label="School attendance reporting period"
        className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
      >
        {ATTENDANCE_PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={period === opt.id}
            onClick={() => onChangePeriod(opt.id)}
            className={`min-h-[30px] rounded px-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              period === opt.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.shortLabel} Aut–Spr
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-2">
      <div>
        <label htmlFor="att-phase-select" className="mb-1 block text-[10.5px] font-semibold text-slate-700">
          School phase
        </label>
        <select
          id="att-phase-select"
          value={phase}
          onChange={(e) => onChangePhase(e.target.value as AttendancePhaseFilter)}
          className="min-h-[32px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-emerald-700 focus:outline-none"
        >
          {ATTENDANCE_PHASE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">Geography</span>
        <div
          role="group"
          aria-label="School attendance geography"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {(['wards', 'districts'] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={geography === g}
              onClick={() => onChangeGeography(g)}
              className={`min-h-[30px] rounded px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                geography === g
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g === 'wards' ? 'Wards' : 'Districts'}
            </button>
          ))}
        </div>
      </div>
    </div>

    <label className="flex items-center justify-between gap-2 rounded-md border border-slate-200/90 bg-slate-50/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
      <span>Show clickable school dots (106 schools)</span>
      <input
        type="checkbox"
        checked={showPins}
        onChange={(e) => onToggleShowPins(e.target.checked)}
        className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
      />
    </label>

    <p className="text-[10px] leading-snug text-slate-500">
      <strong className="text-slate-700">DfE Pupil Absence</strong> · Overall attendance % (100 − overall absence %) aggregated by <strong className="text-slate-700">school location</strong> across 106 state-funded schools &amp; all 20 wards (incl. 16 academy conversions resolved by URN).
    </p>
  </div>
);

export const SchoolAttendanceLegend: React.FC<{
  period: AttendancePeriodId;
  phase: AttendancePhaseFilter;
  geography: GeographyMode;
  activeAttendancePct: number | null;
  isActiveFillLayer: boolean;
  onFocusMapFill?: () => void;
}> = ({ period, phase, geography, activeAttendancePct, isActiveFillLayer, onFocusMapFill }) => {
  const activeColor =
    activeAttendancePct !== null ? getAttendanceBandColor(activeAttendancePct).fill : null;
  const phaseLabel =
    ATTENDANCE_PHASE_OPTIONS.find((p) => p.id === phase)?.shortLabel ?? 'All';

  return (
    <div className="space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-700 leading-snug">
          School attendance · {period === '202526' ? '2025/26' : '2024/25'} ({phaseLabel})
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

      <div className="grid grid-cols-5 gap-0.5 rounded-md bg-slate-200/80 p-0.5">
        {ATTENDANCE_BANDS.map((band) => (
          <div
            key={band.id}
            title={band.label}
            className={`h-3 first:rounded-l-[4px] last:rounded-r-[4px] border border-black/10 ${
              activeColor === band.fill ? 'ring-2 ring-slate-900 ring-offset-1 z-10' : ''
            }`}
            style={{ backgroundColor: band.fill }}
          />
        ))}
      </div>

      <div className="flex items-center justify-between text-[9.5px] font-mono tabular-nums text-slate-600">
        {ATTENDANCE_BANDS.map((band) => (
          <span key={band.id} className="truncate">
            {band.shortLabel}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500">
        <span>{geography === 'wards' ? '20 wards (school location)' : '5 districts (school location)'}</span>
        <span>Higher % = greener</span>
      </div>
    </div>
  );
};

export const SchoolAttendanceDetailCard: React.FC<{
  summary: AttendanceAreaSummary;
  period: AttendancePeriodId;
  phase: AttendancePhaseFilter;
  selectedUrn: string;
  onSelectUrn: (urn: string) => void;
}> = ({ summary, period, phase, selectedUrn, onSelectUrn }) => {
  const [schoolsOpen, setSchoolsOpen] = useState(false);

  const selectedSchool = useMemo(() => {
    if (!selectedUrn) return null;
    return (
      OLDHAM_SCHOOL_ATTENDANCE_RECORDS.find(
        (r) => r.period === period && r.urn === selectedUrn
      ) ?? null
    );
  }, [selectedUrn, period]);

  const prevSelectedSchool = useMemo(() => {
    if (!selectedSchool || period !== '202526') return null;
    return (
      OLDHAM_SCHOOL_ATTENDANCE_RECORDS.find(
        (r) => r.period === '202425' && r.urn === selectedSchool.urn
      ) ?? null
    );
  }, [selectedSchool, period]);

  const delta = formatDeltaPp(summary.attendanceYoYDeltaPp, true);
  const boroughHeadline = getBoroughHeadlineForPhase(phase);
  const apHeadline = OLDHAM_ABSENCE_BOROUGH_HEADLINES_2025_26.find(
    (h) => h.phase === 'State-funded alternative provision'
  );

  return (
    <div className="rounded-lg border border-emerald-200/90 bg-white px-2.5 py-2.5 space-y-2">
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="text-[11.5px] font-bold text-slate-900 truncate">
            School attendance · {summary.areaName}
          </div>
          <div className="text-[10px] text-slate-500">
            {period === '202526' ? '2025/26' : '2024/25'} Aut–Spr · {summary.schoolCount}{' '}
            {summary.schoolCount === 1 ? 'school' : 'schools'} · {formatCount(summary.enrolments)}{' '}
            enrolments
          </div>
        </div>
        {delta && (
          <span className={`shrink-0 font-mono text-[10px] font-semibold tabular-nums ${delta.cls}`}>
            {delta.text}
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded border border-emerald-200 bg-emerald-50/70 px-1.5 py-1">
          <div className="text-[9px] text-emerald-900">Attendance</div>
          <div className="font-mono text-xs font-bold text-emerald-950 tabular-nums mt-0.5">
            {summary.attendancePct !== null ? `${summary.attendancePct.toFixed(2)}%` : '—'}
          </div>
        </div>
        <div className="rounded border border-slate-200 bg-slate-50/70 px-1.5 py-1">
          <div className="text-[9px] text-slate-500">Overall absence</div>
          <div className="font-mono text-xs font-bold text-slate-900 tabular-nums mt-0.5">
            {summary.overallAbsencePct !== null ? `${summary.overallAbsencePct.toFixed(2)}%` : '—'}
          </div>
        </div>
        <div className="rounded border border-slate-200 bg-slate-50/70 px-1.5 py-1">
          <div className="text-[9px] text-slate-500">Sessions missed</div>
          <div className="font-mono text-xs font-bold text-slate-900 tabular-nums mt-0.5">
            {formatCount(summary.sessionsMissed)}
          </div>
        </div>
      </div>

      {period === '202526' && summary.areaKey === 'oldham' && (
        <div className="rounded bg-slate-50 px-2 py-1.5 text-[10px] text-slate-600 space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-700">
              DfE official {boroughHeadline.phase} split:
            </span>
            <span className="font-mono tabular-nums text-slate-800">
              Auth {boroughHeadline.authorisedPct?.toFixed(2)}% · Unauth{' '}
              {boroughHeadline.unauthorisedPct?.toFixed(2)}%
            </span>
          </div>
          {phase === 'all' && apHeadline && (
            <div className="text-[9.5px] text-slate-500">
              Note: State-funded AP reported separately ({formatCount(apHeadline.enrolments)} enrolments,{' '}
              {apHeadline.attendancePct?.toFixed(1)}% attendance).
            </div>
          )}
        </div>
      )}

      {selectedSchool && (
        <div className="rounded-md border border-slate-300 bg-slate-50 p-2 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-800">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Selected school · {selectedSchool.ward} Ward</span>
              </div>
              <div className="text-[11.5px] font-bold text-slate-900 leading-snug">
                {selectedSchool.schoolName}
              </div>
              <div className="text-[9.5px] text-slate-500">
                {selectedSchool.phase} · URN {selectedSchool.siteUrn}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectUrn('')}
              aria-label="Clear selected school"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
            <div className="rounded border border-slate-200 bg-white py-1">
              <div className="text-[8.5px] text-slate-500">Attendance</div>
              <div className="font-mono font-bold text-slate-900 tabular-nums">
                {selectedSchool.attendancePct.toFixed(1)}%
              </div>
              {prevSelectedSchool && (
                <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                  ({selectedSchool.attendancePct - prevSelectedSchool.attendancePct >= 0 ? '+' : ''}
                  {(selectedSchool.attendancePct - prevSelectedSchool.attendancePct).toFixed(1)} pp)
                </div>
              )}
            </div>
            <div className="rounded border border-slate-200 bg-white py-1">
              <div className="text-[8.5px] text-slate-500">Absence</div>
              <div className="font-mono font-bold text-slate-900 tabular-nums">
                {selectedSchool.overallAbsencePct.toFixed(1)}%
              </div>
              <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                {formatCount(selectedSchool.sessionsMissed)} sess.
              </div>
            </div>
            <div className="rounded border border-slate-200 bg-white py-1">
              <div className="text-[8.5px] text-slate-500">PA ≥10%</div>
              <div className="font-mono font-bold text-rose-700 tabular-nums">
                {selectedSchool.persistentAbsencePct.toFixed(1)}%
              </div>
              <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                {selectedSchool.persistentEnrolments} pupils
              </div>
            </div>
          </div>
        </div>
      )}

      {summary.schools.length > 0 && (
        <div className="border-t border-slate-100 pt-1.5">
          <button
            type="button"
            aria-expanded={schoolsOpen}
            onClick={() => setSchoolsOpen((v) => !v)}
            className="flex w-full items-center justify-between text-[10.5px] font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            <span>
              {summary.areaKey === 'oldham'
                ? 'Lowest attendance schools (click to focus)'
                : `Schools in ${summary.areaName} (${summary.schools.length})`}
            </span>
            {schoolsOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            )}
          </button>

          {schoolsOpen && (
            <div className="mt-1.5 max-h-44 overflow-y-auto space-y-1 pr-0.5">
              {summary.schools.slice(0, summary.areaKey === 'oldham' ? 12 : 40).map((s) => {
                const active = selectedUrn === s.urn;
                const band = getAttendanceBandColor(s.attendancePct);
                return (
                  <button
                    key={s.urn}
                    type="button"
                    onClick={() => onSelectUrn(active ? '' : s.urn)}
                    className={`flex w-full items-center justify-between gap-2 rounded px-1.5 py-1 text-left text-[10.5px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 font-semibold text-emerald-950 ring-1 ring-emerald-700/30'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: band.fill }}
                      />
                      <span className="truncate">{s.schoolName}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10.5px] font-bold tabular-nums text-slate-900">
                      {s.attendancePct.toFixed(1)}%
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. PERSISTENT ABSENCE CONTROLS, LEGEND & DETAIL CARD
// ============================================================================

export const PersistentAbsenceFilterControls: React.FC<{
  metric: PersistentAbsenceHeatmapMetric;
  onChangeMetric: (next: PersistentAbsenceHeatmapMetric) => void;
  period: AttendancePeriodId;
  onChangePeriod: (next: AttendancePeriodId) => void;
  phase: AttendancePhaseFilter;
  onChangePhase: (next: AttendancePhaseFilter) => void;
  radiusMeters: PersistentAbsenceHeatmapRadius;
  onChangeRadiusMeters: (next: PersistentAbsenceHeatmapRadius) => void;
  showDots: boolean;
  onToggleShowDots: (next: boolean) => void;
}> = ({
  metric,
  onChangeMetric,
  period,
  onChangePeriod,
  phase,
  onChangePhase,
  radiusMeters,
  onChangeRadiusMeters,
  showDots,
  onToggleShowDots,
}) => (
  <div className="space-y-2.5">
    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
        Heat map measure
      </span>
      <div
        role="group"
        aria-label="Persistent absence heat map metric"
        className="grid grid-cols-2 gap-0.5 rounded-md bg-slate-200/75 p-0.5"
      >
        {PERSISTENT_ABSENCE_METRIC_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={metric === opt.id}
            onClick={() => onChangeMetric(opt.id)}
            className={`min-h-[28px] rounded px-1.5 text-[10.5px] font-semibold transition-colors cursor-pointer ${
              metric === opt.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.shortLabel}
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-2 gap-2">
      <div>
        <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
          Academic period
        </span>
        <div
          role="group"
          aria-label="Persistent absence period"
          className="grid grid-cols-2 rounded-md bg-slate-200/75 p-0.5"
        >
          {ATTENDANCE_PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={period === opt.id}
              onClick={() => onChangePeriod(opt.id)}
              className={`min-h-[28px] rounded px-1 text-[10.5px] font-semibold cursor-pointer ${
                period === opt.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="pa-phase-select" className="mb-1 block text-[10.5px] font-semibold text-slate-700">
          Phase
        </label>
        <select
          id="pa-phase-select"
          value={phase}
          onChange={(e) => onChangePhase(e.target.value as AttendancePhaseFilter)}
          className="min-h-[30px] w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-rose-700 focus:outline-none"
        >
          {ATTENDANCE_PHASE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>

    <div>
      <span className="mb-1 block text-[10.5px] font-semibold text-slate-700">
        Hotspot radius
      </span>
      <div
        role="group"
        aria-label="Persistent absence heat map radius"
        className="grid grid-cols-3 rounded-md bg-slate-200/75 p-0.5"
      >
        {PERSISTENT_ABSENCE_RADIUS_OPTIONS.map((opt) => (
          <button
            key={opt.meters}
            type="button"
            aria-pressed={radiusMeters === opt.meters}
            onClick={() => onChangeRadiusMeters(opt.meters)}
            className={`min-h-[26px] rounded px-1.5 text-[10.5px] font-semibold cursor-pointer ${
              radiusMeters === opt.meters
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.shortLabel}
          </button>
        ))}
      </div>
    </div>

    <label className="flex items-center justify-between gap-2 rounded-md border border-slate-200/90 bg-slate-50/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
      <span>Show school hotspot dots</span>
      <input
        type="checkbox"
        checked={showDots}
        onChange={(e) => onToggleShowDots(e.target.checked)}
        className="h-3.5 w-3.5 rounded border-slate-300 text-rose-700 focus:ring-rose-600"
      />
    </label>

    <p className="text-[10px] leading-snug text-slate-500">
      <strong className="text-slate-700">Persistent absence</strong> = pupils missing ≥10% of sessions;{' '}
      <strong className="text-slate-700">Severe absence</strong> = ≥50% missed. Plotted by school location (overlays cleanly on ward shading).
    </p>
  </div>
);

export const PersistentAbsenceLegend: React.FC<{
  metric: PersistentAbsenceHeatmapMetric;
  period: AttendancePeriodId;
  radiusMeters: PersistentAbsenceHeatmapRadius;
}> = ({ metric, period, radiusMeters }) => {
  const metricOpt =
    PERSISTENT_ABSENCE_METRIC_OPTIONS.find((m) => m.id === metric) ??
    PERSISTENT_ABSENCE_METRIC_OPTIONS[0];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-700">
        <span>
          Persistent absence · {metricOpt.shortLabel}
        </span>
        <span className="font-mono text-[10px] text-slate-500">
          {period === '202526' ? '2025/26' : '2024/25'} · {radiusMeters === 1200 ? '1.2 km' : `${radiusMeters} m`}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="h-2.5 w-full rounded-md border border-black/10"
        style={{ backgroundImage: PERSISTENT_ABSENCE_HEATMAP_GRADIENT_CSS }}
      />
      <div className="flex items-center justify-between text-[9.5px] text-slate-500">
        <span>Lower PA concentration</span>
        <span>Peak hotspot concentration</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-[9.5px] text-slate-600">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#0d9488]" /> &lt;10%
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#d97706]" /> 10–14.9%
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#ea580c]" /> 15–21.9%
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#dc2626]" /> 22–29.9%
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#7f1d1d]" /> 30%+
        </span>
      </div>
    </div>
  );
};

export const PersistentAbsenceDetailCard: React.FC<{
  summary: AttendanceAreaSummary;
  period: AttendancePeriodId;
  selectedUrn: string;
  onSelectUrn: (urn: string) => void;
}> = ({ summary, period, selectedUrn, onSelectUrn }) => {
  const [gapsOpen, setGapsOpen] = useState(false);
  const [schoolsOpen, setSchoolsOpen] = useState(false);

  const selectedSchool = useMemo(() => {
    if (!selectedUrn) return null;
    return (
      OLDHAM_SCHOOL_ATTENDANCE_RECORDS.find(
        (r) => r.period === period && r.urn === selectedUrn
      ) ?? null
    );
  }, [selectedUrn, period]);

  const sortedByPa = useMemo(
    () =>
      [...summary.schools].sort(
        (a, b) => b.persistentAbsencePct - a.persistentAbsencePct || b.persistentEnrolments - a.persistentEnrolments
      ),
    [summary.schools]
  );

  const delta = formatDeltaPp(summary.persistentYoYDeltaPp, false);

  const keyGaps = useMemo(() => {
    return OLDHAM_ABSENCE_CHARACTERISTICS_2025_26.filter(
      (r) =>
        r.phase === 'Total' &&
        (r.breakdown === 'FSM eligible' ||
          r.breakdown === 'Not FSM eligible' ||
          r.breakdown === 'Education, health and care (EHC) plan' ||
          r.breakdown === 'SEN support' ||
          r.breakdown === 'No identified SEN')
    );
  }, []);

  return (
    <div className="rounded-lg border border-rose-200/90 bg-white px-2.5 py-2.5 space-y-2">
      <div className="flex items-start justify-between gap-2 leading-tight">
        <div className="min-w-0">
          <div className="text-[11.5px] font-bold text-slate-900 truncate">
            Persistent absence · {summary.areaName}
          </div>
          <div className="text-[10px] text-slate-500">
            {period === '202526' ? '2025/26' : '2024/25'} Aut–Spr · {summary.schoolCount}{' '}
            {summary.schoolCount === 1 ? 'school' : 'schools'} · {formatCount(summary.enrolments)}{' '}
            enrolments
          </div>
        </div>
        {delta && (
          <span className={`shrink-0 font-mono text-[10px] font-semibold tabular-nums ${delta.cls}`}>
            {delta.text}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-1.5 text-center">
        <div className="rounded border border-amber-200/90 bg-amber-50/70 px-2 py-1.5">
          <div className="text-[9px] font-medium text-amber-950">Persistent absence (≥10%)</div>
          <div className="font-mono text-xs font-bold text-amber-950 tabular-nums mt-0.5">
            {summary.persistentAbsencePct !== null
              ? `${summary.persistentAbsencePct.toFixed(2)}%`
              : '—'}
          </div>
          <div className="font-mono text-[9.5px] text-amber-900 tabular-nums">
            {formatCount(summary.persistentEnrolments)} pupils
          </div>
        </div>
        <div className="rounded border border-rose-200/90 bg-rose-50/70 px-2 py-1.5">
          <div className="text-[9px] font-medium text-rose-950">Severe absence (≥50%)</div>
          <div className="font-mono text-xs font-bold text-rose-950 tabular-nums mt-0.5">
            {summary.severeAbsencePct !== null ? `${summary.severeAbsencePct.toFixed(2)}%` : '—'}
          </div>
          <div className="font-mono text-[9.5px] text-rose-900 tabular-nums">
            {formatCount(summary.severeEnrolments)} pupils
          </div>
        </div>
      </div>

      {selectedSchool && (
        <div className="rounded-md border border-slate-300 bg-slate-50 p-2 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10px] font-semibold text-rose-800">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Selected hotspot · {selectedSchool.ward} Ward</span>
              </div>
              <div className="text-[11.5px] font-bold text-slate-900 leading-snug">
                {selectedSchool.schoolName}
              </div>
              <div className="text-[9.5px] text-slate-500">
                {selectedSchool.phase} · {formatCount(selectedSchool.enrolments)} enrolments
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectUrn('')}
              aria-label="Clear selected hotspot school"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
            <div className="rounded border border-amber-200 bg-white py-1">
              <div className="text-[8.5px] text-slate-500">PA ≥10%</div>
              <div className="font-mono font-bold text-amber-900 tabular-nums">
                {selectedSchool.persistentAbsencePct.toFixed(1)}%
              </div>
              <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                {selectedSchool.persistentEnrolments} pupils
              </div>
            </div>
            <div className="rounded border border-rose-200 bg-white py-1">
              <div className="text-[8.5px] text-slate-500">Severe ≥50%</div>
              <div className="font-mono font-bold text-rose-800 tabular-nums">
                {selectedSchool.severeAbsencePct.toFixed(1)}%
              </div>
              <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                {selectedSchool.severeEnrolments} pupils
              </div>
            </div>
            <div className="rounded border border-slate-200 bg-white py-1">
              <div className="text-[8.5px] text-slate-500">Attendance</div>
              <div className="font-mono font-bold text-slate-900 tabular-nums">
                {selectedSchool.attendancePct.toFixed(1)}%
              </div>
              <div className="font-mono text-[8.5px] text-slate-500 tabular-nums">
                {selectedSchool.overallAbsencePct.toFixed(1)}% abs.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Borough FSM & SEND disparity gaps from DfE 2025/26 */}
      <div className="border-t border-slate-100 pt-1.5">
        <button
          type="button"
          aria-expanded={gapsOpen}
          onClick={() => setGapsOpen((v) => !v)}
          className="flex w-full items-center justify-between text-[10.5px] font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          <span>2025/26 borough equity gaps (FSM &amp; SEND)</span>
          {gapsOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {gapsOpen && (
          <div className="mt-1.5 space-y-1 text-[10px]">
            {keyGaps.map((g) => (
              <div
                key={`${g.characteristic}-${g.breakdown}`}
                className="flex items-center justify-between gap-2 rounded bg-slate-50 px-2 py-1"
              >
                <span className="truncate text-slate-700">{g.breakdown}</span>
                <span className="shrink-0 font-mono font-semibold tabular-nums text-slate-900">
                  {g.persistentAbsencePct?.toFixed(1)}% PA · {g.severeAbsencePct?.toFixed(1)}% sev.
                </span>
              </div>
            ))}
            <div className="text-[9.5px] text-slate-500 pt-0.5">
              State-funded Alternative Provision (borough-level): 71.7% PA (86 pupils), 30.8% severe.
            </div>
          </div>
        )}
      </div>

      {sortedByPa.length > 0 && (
        <div className="border-t border-slate-100 pt-1.5">
          <button
            type="button"
            aria-expanded={schoolsOpen}
            onClick={() => setSchoolsOpen((v) => !v)}
            className="flex w-full items-center justify-between text-[10.5px] font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            <span>
              {summary.areaKey === 'oldham'
                ? 'Highest PA schools (click to inspect)'
                : `Schools in ${summary.areaName} (${sortedByPa.length})`}
            </span>
            {schoolsOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            )}
          </button>

          {schoolsOpen && (
            <div className="mt-1.5 max-h-44 overflow-y-auto space-y-1 pr-0.5">
              {sortedByPa.slice(0, summary.areaKey === 'oldham' ? 12 : 40).map((s) => {
                const active = selectedUrn === s.urn;
                const dotColor = getPersistentAbsencePinColor(s.persistentAbsencePct);
                return (
                  <button
                    key={s.urn}
                    type="button"
                    onClick={() => onSelectUrn(active ? '' : s.urn)}
                    className={`flex w-full items-center justify-between gap-2 rounded px-1.5 py-1 text-left text-[10.5px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-rose-50 font-semibold text-rose-950 ring-1 ring-rose-700/30'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span className="truncate">{s.schoolName}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10.5px] font-bold tabular-nums text-rose-800">
                      {s.persistentAbsencePct.toFixed(1)}% ({s.persistentEnrolments})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

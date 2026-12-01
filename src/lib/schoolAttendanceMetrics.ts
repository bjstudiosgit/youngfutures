import {
  DISTRICT_ORDER,
  WARDS,
  formatCount,
  type DistrictName,
  type GeographyMode,
} from './populationMetrics';
import {
  OLDHAM_ABSENCE_BOROUGH_HEADLINES_2025_26,
  OLDHAM_SCHOOL_ATTENDANCE_RECORDS,
  type AttendancePeriodId,
  type AttendancePhaseFilter,
  type SchoolAttendanceRecord,
} from '../data/oldhamSchoolAttendanceData';
import type { HoverInspectorMetricRow } from '../components/MapHoverInspector';

export type PersistentAbsenceHeatmapMetric =
  | 'persistent_rate'
  | 'persistent_count'
  | 'severe_rate'
  | 'severe_count';

export type PersistentAbsenceHeatmapRadius = 500 | 800 | 1200;

export const ATTENDANCE_PERIOD_OPTIONS: readonly {
  id: AttendancePeriodId;
  label: string;
  shortLabel: string;
}[] = [
  { id: '202526', label: '2025/26 Autumn & spring', shortLabel: '2025/26' },
  { id: '202425', label: '2024/25 Autumn & spring', shortLabel: '2024/25' },
] as const;

export const ATTENDANCE_PHASE_OPTIONS: readonly {
  id: AttendancePhaseFilter;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'all', label: 'All state schools', shortLabel: 'All' },
  { id: 'primary', label: 'Primary', shortLabel: 'Primary' },
  { id: 'secondary', label: 'Secondary', shortLabel: 'Secondary' },
  { id: 'special', label: 'Special', shortLabel: 'Special' },
] as const;

export const PERSISTENT_ABSENCE_METRIC_OPTIONS: readonly {
  id: PersistentAbsenceHeatmapMetric;
  shortLabel: string;
  title: string;
  description: string;
}[] = [
  {
    id: 'persistent_rate',
    shortLabel: 'PA ≥10% rate',
    title: 'Persistent absence rate (%)',
    description: 'Pupils missing ≥10% of sessions as % of enrolments',
  },
  {
    id: 'persistent_count',
    shortLabel: 'PA pupils',
    title: 'Persistent absence enrolments',
    description: 'Weighted by number of persistently absent pupils at each school',
  },
  {
    id: 'severe_rate',
    shortLabel: 'Severe ≥50% %',
    title: 'Severe absence rate (%)',
    description: 'Pupils missing ≥50% of sessions as % of enrolments',
  },
  {
    id: 'severe_count',
    shortLabel: 'Severe pupils',
    title: 'Severe absence enrolments',
    description: 'Weighted by pupils missing at least half of all sessions',
  },
] as const;

export const PERSISTENT_ABSENCE_RADIUS_OPTIONS: readonly {
  meters: PersistentAbsenceHeatmapRadius;
  shortLabel: string;
}[] = [
  { meters: 500, shortLabel: '500 m' },
  { meters: 800, shortLabel: '800 m' },
  { meters: 1200, shortLabel: '1.2 km' },
] as const;

export interface AttendanceAreaSummary {
  areaKey: string;
  areaName: string;
  district: DistrictName;
  schoolCount: number;
  enrolments: number;
  possibleSessions: number;
  sessionsMissed: number;
  attendancePct: number | null;
  overallAbsencePct: number | null;
  persistentEnrolments: number;
  persistentAbsencePct: number | null;
  severeEnrolments: number;
  severeAbsencePct: number | null;
  /** Change in attendance rate percentage points compared to 2024/25 when viewing 2025/26 */
  attendanceYoYDeltaPp: number | null;
  /** Change in PA rate percentage points compared to 2024/25 when viewing 2025/26 */
  persistentYoYDeltaPp: number | null;
  schools: SchoolAttendanceRecord[];
}

export interface AttendanceScale {
  minAttendancePct: number;
  maxAttendancePct: number;
  bands: readonly {
    id: string;
    label: string;
    shortLabel: string;
    min: number;
    max: number;
    fill: string;
    stroke: string;
  }[];
}

export const ATTENDANCE_BANDS: AttendanceScale['bands'] = [
  {
    id: 'high',
    label: '95.5%+ attendance',
    shortLabel: '95.5%+',
    min: 95.5,
    max: Infinity,
    fill: '#047857',
    stroke: '#064e3b',
  },
  {
    id: 'good',
    label: '94.5–95.4% attendance',
    shortLabel: '94.5–95.4%',
    min: 94.5,
    max: 95.5,
    fill: '#0d9488',
    stroke: '#115e59',
  },
  {
    id: 'moderate',
    label: '93.5–94.4% attendance',
    shortLabel: '93.5–94.4%',
    min: 93.5,
    max: 94.5,
    fill: '#d97706',
    stroke: '#92400e',
  },
  {
    id: 'low',
    label: '92.0–93.4% attendance',
    shortLabel: '92.0–93.4%',
    min: 92.0,
    max: 93.5,
    fill: '#ea580c',
    stroke: '#9a3412',
  },
  {
    id: 'critical',
    label: '<92.0% attendance',
    shortLabel: '<92.0%',
    min: -Infinity,
    max: 92.0,
    fill: '#be123c',
    stroke: '#881337',
  },
] as const;

export function getAttendanceBandColor(attendancePct: number | null | undefined): {
  fill: string;
  stroke: string;
  label: string;
} {
  if (attendancePct === null || attendancePct === undefined || !Number.isFinite(attendancePct)) {
    return { fill: '#e2e8f0', stroke: '#94a3b8', label: 'No schools in area' };
  }
  for (const band of ATTENDANCE_BANDS) {
    if (attendancePct >= band.min && attendancePct < band.max) {
      return { fill: band.fill, stroke: band.stroke, label: band.label };
    }
  }
  return ATTENDANCE_BANDS[ATTENDANCE_BANDS.length - 1];
}

export function getPersistentAbsencePinColor(paPct: number | null | undefined): string {
  if (paPct === null || paPct === undefined || !Number.isFinite(paPct)) return '#64748b';
  if (paPct >= 30) return '#7f1d1d';
  if (paPct >= 22) return '#dc2626';
  if (paPct >= 15) return '#ea580c';
  if (paPct >= 10) return '#d97706';
  return '#0d9488';
}

export function filterAttendanceRecords(
  period: AttendancePeriodId,
  phase: AttendancePhaseFilter
): SchoolAttendanceRecord[] {
  return OLDHAM_SCHOOL_ATTENDANCE_RECORDS.filter(
    (r) => r.period === period && (phase === 'all' || r.phaseKey === phase)
  );
}

function aggregateGroup(
  areaKey: string,
  areaName: string,
  district: DistrictName,
  schools: SchoolAttendanceRecord[],
  prevSchools: SchoolAttendanceRecord[]
): AttendanceAreaSummary {
  let enrolments = 0;
  let possibleSessions = 0;
  let sessionsMissed = 0;
  let persistentEnrolments = 0;
  let severeEnrolments = 0;

  for (const s of schools) {
    enrolments += s.enrolments;
    possibleSessions += s.possibleSessions;
    sessionsMissed += s.sessionsMissed;
    persistentEnrolments += s.persistentEnrolments;
    severeEnrolments += s.severeEnrolments;
  }

  const overallAbsencePct =
    possibleSessions > 0 ? Number(((sessionsMissed / possibleSessions) * 100).toFixed(2)) : null;
  const attendancePct =
    overallAbsencePct !== null ? Number((100 - overallAbsencePct).toFixed(2)) : null;
  const persistentAbsencePct =
    enrolments > 0 ? Number(((persistentEnrolments / enrolments) * 100).toFixed(2)) : null;
  const severeAbsencePct =
    enrolments > 0 ? Number(((severeEnrolments / enrolments) * 100).toFixed(2)) : null;

  let attendanceYoYDeltaPp: number | null = null;
  let persistentYoYDeltaPp: number | null = null;

  if (prevSchools.length > 0 && attendancePct !== null && persistentAbsencePct !== null) {
    let pEnr = 0;
    let pPoss = 0;
    let pMiss = 0;
    let pPa = 0;
    for (const ps of prevSchools) {
      pEnr += ps.enrolments;
      pPoss += ps.possibleSessions;
      pMiss += ps.sessionsMissed;
      pPa += ps.persistentEnrolments;
    }
    if (pPoss > 0) {
      const prevAtt = 100 - (pMiss / pPoss) * 100;
      attendanceYoYDeltaPp = Number((attendancePct - prevAtt).toFixed(2));
    }
    if (pEnr > 0) {
      const prevPa = (pPa / pEnr) * 100;
      persistentYoYDeltaPp = Number((persistentAbsencePct - prevPa).toFixed(2));
    }
  }

  return {
    areaKey,
    areaName,
    district,
    schoolCount: schools.length,
    enrolments,
    possibleSessions,
    sessionsMissed,
    attendancePct,
    overallAbsencePct,
    persistentEnrolments,
    persistentAbsencePct,
    severeEnrolments,
    severeAbsencePct,
    attendanceYoYDeltaPp,
    persistentYoYDeltaPp,
    schools: [...schools].sort((a, b) => a.attendancePct - b.attendancePct),
  };
}

export function buildAttendanceWardSummaries(
  period: AttendancePeriodId,
  phase: AttendancePhaseFilter
): {
  byWardCode: Record<string, AttendanceAreaSummary>;
  byDistrict: Record<DistrictName, AttendanceAreaSummary>;
  borough: AttendanceAreaSummary;
} {
  const active = filterAttendanceRecords(period, phase);
  const prev = period === '202526' ? filterAttendanceRecords('202425', phase) : [];

  const byWardCode: Record<string, AttendanceAreaSummary> = {};
  for (const w of WARDS) {
    const ws = active.filter((r) => r.wardCode === w.wardCode);
    const pws = prev.filter((r) => r.wardCode === w.wardCode);
    byWardCode[w.wardCode] = aggregateGroup(w.wardCode, w.wardName, w.district, ws, pws);
  }

  const byDistrict = {} as Record<DistrictName, AttendanceAreaSummary>;
  for (const dist of DISTRICT_ORDER) {
    const ds = active.filter((r) => r.district === dist);
    const pds = prev.filter((r) => r.district === dist);
    byDistrict[dist] = aggregateGroup(dist, dist, dist, ds, pds);
  }

  const borough = aggregateGroup('oldham', 'Oldham borough', 'Central', active, prev);
  return { byWardCode, byDistrict, borough };
}

export function getBoroughHeadlineForPhase(phase: AttendancePhaseFilter) {
  const phaseName =
    phase === 'primary'
      ? 'State-funded primary'
      : phase === 'secondary'
        ? 'State-funded secondary'
        : phase === 'special'
          ? 'Special'
          : 'Total';
  return (
    OLDHAM_ABSENCE_BOROUGH_HEADLINES_2025_26.find((h) => h.phase === phaseName) ??
    OLDHAM_ABSENCE_BOROUGH_HEADLINES_2025_26[0]
  );
}

export function formatAttendanceSubtitle(
  period: AttendancePeriodId,
  phase: AttendancePhaseFilter,
  borough: AttendanceAreaSummary
): string {
  const periodShort = period === '202526' ? '2025/26' : '2024/25';
  const phaseLabel =
    phase === 'all' ? '106 schools' : `${borough.schoolCount} ${phase}`;
  const attStr =
    borough.attendancePct !== null ? `${borough.attendancePct.toFixed(1)}% att.` : '—';
  return `${periodShort} Aut–Spr · ${phaseLabel} · ${attStr}`;
}

export function formatPersistentAbsenceSubtitle(
  period: AttendancePeriodId,
  phase: AttendancePhaseFilter,
  borough: AttendanceAreaSummary
): string {
  const periodShort = period === '202526' ? '2025/26' : '2024/25';
  const paRate =
    borough.persistentAbsencePct !== null
      ? `${borough.persistentAbsencePct.toFixed(1)}% PA`
      : '—';
  return `${periodShort} Aut–Spr · ${formatCount(borough.persistentEnrolments)} PA pupils (${paRate})`;
}

export function buildSchoolAttendanceHoverRow(
  summary: AttendanceAreaSummary | null,
  period: AttendancePeriodId,
  phase: AttendancePhaseFilter
): HoverInspectorMetricRow | null {
  if (!summary) return null;
  const periodLabel = period === '202526' ? '2025/26 Aut–Spr' : '2024/25 Aut–Spr';
  const phaseLabel =
    phase === 'all'
      ? 'All schools in area'
      : `${phase[0].toUpperCase()}${phase.slice(1)} schools`;
  const band = getAttendanceBandColor(summary.attendancePct);

  return {
    id: 'school-attendance',
    label: 'School attendance',
    context: `${periodLabel} · ${phaseLabel} (${summary.schoolCount})`,
    countValue:
      summary.schoolCount > 0 ? `${formatCount(summary.enrolments)}` : '0 schools',
    countSub:
      summary.schoolCount > 0
        ? `${formatCount(summary.sessionsMissed)} missed sess.`
        : 'in ward',
    pctValue:
      summary.attendancePct !== null ? `${summary.attendancePct.toFixed(1)}%` : '—',
    pctSub:
      summary.overallAbsencePct !== null
        ? `${summary.overallAbsencePct.toFixed(1)}% absence`
        : 'no data',
    pctColorClass:
      summary.attendancePct !== null && summary.attendancePct >= 94.5
        ? 'text-emerald-700'
        : summary.attendancePct !== null && summary.attendancePct >= 93.0
          ? 'text-amber-700'
          : 'text-rose-700',
    swatchHex: band.fill,
  };
}

export function buildPersistentAbsenceHoverRow(
  summary: AttendanceAreaSummary | null,
  period: AttendancePeriodId,
  phase: AttendancePhaseFilter
): HoverInspectorMetricRow | null {
  if (!summary) return null;
  const periodLabel = period === '202526' ? '2025/26 Aut–Spr' : '2024/25 Aut–Spr';
  const phaseLabel =
    phase === 'all' ? 'All schools in area' : `${phase[0].toUpperCase()}${phase.slice(1)}`;
  const swatchHex = getPersistentAbsencePinColor(summary.persistentAbsencePct);

  return {
    id: 'persistent-absence',
    label: 'Persistent absence (≥10%)',
    context: `${periodLabel} · ${phaseLabel} · ${formatCount(summary.severeEnrolments)} severe (≥50%)`,
    countValue:
      summary.schoolCount > 0
        ? `${formatCount(summary.persistentEnrolments)}`
        : '0 schools',
    countSub:
      summary.schoolCount > 0
        ? `of ${formatCount(summary.enrolments)} pupils`
        : 'in ward',
    pctValue:
      summary.persistentAbsencePct !== null
        ? `${summary.persistentAbsencePct.toFixed(1)}%`
        : '—',
    pctSub:
      summary.severeAbsencePct !== null
        ? `${summary.severeAbsencePct.toFixed(1)}% severe`
        : 'no data',
    pctColorClass:
      summary.persistentAbsencePct !== null && summary.persistentAbsencePct >= 22
        ? 'text-rose-700'
        : summary.persistentAbsencePct !== null && summary.persistentAbsencePct >= 15
          ? 'text-amber-700'
          : 'text-teal-700',
    swatchHex,
  };
}

export function getActiveAttendanceGeographyLabel(geography: GeographyMode): string {
  return geography === 'districts' ? '5 districts' : '20 wards';
}

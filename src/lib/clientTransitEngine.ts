import type {
  DailySimulationScheduleResponse,
  DailySimulationTrip,
  OldhamTransitDataset,
  OldhamTransitScheduleArchive,
} from './transitTypes';
import type {
  AccessDirection,
  AccessHeatmapResponse,
  AccessJourneyBreakdownResponse,
  AccessPlaceOption,
} from './transitAccessTypes';
import type {
  ActivityGapMapResponse,
  RoutableSessionInput,
  SessionCellJourneyBreakdownResponse,
  SessionRoundTripResponse,
} from './activityAccessTypes';
import type { OldhamPupilProfileDataset } from './pupilProfileTypes';
import type { TransitAccessGraph } from './transitAccessRouter';

const STATIC_TRANSIT_URL = '/data/oldham-transit.json';
const STATIC_SCHEDULE_URL = '/data/oldham-transit-schedule.json';
const STATIC_PUPIL_PROFILES_URL = '/data/oldham-pupil-profiles-2026.json';

let apiBackendAvailable: boolean | null = null;
let cachedTransitDataset: OldhamTransitDataset | null = null;
let transitDatasetPromise: Promise<OldhamTransitDataset> | null = null;

interface LoadedScheduleIndex {
  archive: OldhamTransitScheduleArchive;
  calendarByServiceId: Map<string, { daysMask: number; startDate: string; endDate: string }>;
  exceptionsByDate: Map<string, Map<string, 1 | 2>>;
}

let scheduleIndexPromise: Promise<LoadedScheduleIndex> | null = null;
let cachedAccessGraph: TransitAccessGraph | null = null;
let accessGraphPromise: Promise<TransitAccessGraph> | null = null;

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') ?? '';
  return ct.toLowerCase().includes('application/json');
}

function shouldFallbackToStatic(res: Response): boolean {
  if (res.status === 404 || res.status === 405) return true;
  if (!isJsonResponse(res)) return true;
  return false;
}

export function resetClientTransitCaches(): void {
  cachedTransitDataset = null;
  transitDatasetPromise = null;
  scheduleIndexPromise = null;
  cachedAccessGraph = null;
  accessGraphPromise = null;
}

export function seedCachedTransitDataset(dataset: OldhamTransitDataset): void {
  cachedTransitDataset = dataset;
}

async function fetchJsonStrict<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { cache: 'no-store', signal });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  if (!isJsonResponse(res)) {
    throw new Error('Unexpected response format');
  }
  return (await res.json()) as T;
}

export async function fetchTransitDataset(signal?: AbortSignal): Promise<OldhamTransitDataset> {
  if (apiBackendAvailable !== false) {
    try {
      const res = await fetch('/api/transit/data', { cache: 'no-store', signal });
      if (res.ok && isJsonResponse(res)) {
        apiBackendAvailable = true;
        const data = (await res.json()) as OldhamTransitDataset;
        cachedTransitDataset = data;
        return data;
      }
      if (shouldFallbackToStatic(res)) {
        apiBackendAvailable = false;
      } else {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      if (signal?.aborted) throw err;
      if (apiBackendAvailable !== false) {
        apiBackendAvailable = false;
      }
    }
  }

  const data = await fetchJsonStrict<OldhamTransitDataset>(STATIC_TRANSIT_URL, signal);
  cachedTransitDataset = data;
  return data;
}

export async function fetchPupilProfilesDataset(
  signal?: AbortSignal
): Promise<OldhamPupilProfileDataset> {
  if (apiBackendAvailable !== false) {
    try {
      const res = await fetch('/api/pupil-profiles/data', { cache: 'no-store', signal });
      if (res.ok && isJsonResponse(res)) {
        apiBackendAvailable = true;
        return (await res.json()) as OldhamPupilProfileDataset;
      }
      if (!shouldFallbackToStatic(res)) {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      if (signal?.aborted) throw err;
    }
  }

  return fetchJsonStrict<OldhamPupilProfileDataset>(STATIC_PUPIL_PROFILES_URL, signal);
}

async function getClientTransitDataset(signal?: AbortSignal): Promise<OldhamTransitDataset> {
  if (cachedTransitDataset) return cachedTransitDataset;
  if (!transitDatasetPromise) {
    transitDatasetPromise = fetchJsonStrict<OldhamTransitDataset>(STATIC_TRANSIT_URL, signal)
      .then((data) => {
        cachedTransitDataset = data;
        return data;
      })
      .catch((err) => {
        transitDatasetPromise = null;
        throw err;
      });
  }
  return transitDatasetPromise;
}

async function getClientScheduleIndex(signal?: AbortSignal): Promise<LoadedScheduleIndex> {
  if (!scheduleIndexPromise) {
    scheduleIndexPromise = fetchJsonStrict<OldhamTransitScheduleArchive>(
      STATIC_SCHEDULE_URL,
      signal
    )
      .then((archive) => {
        const calendarByServiceId = new Map<
          string,
          { daysMask: number; startDate: string; endDate: string }
        >();
        for (const c of archive.calendars) {
          calendarByServiceId.set(c.serviceId, {
            daysMask: c.daysMask,
            startDate: c.startDate,
            endDate: c.endDate,
          });
        }
        const exceptionsByDate = new Map<string, Map<string, 1 | 2>>();
        for (const ex of archive.exceptions) {
          let m = exceptionsByDate.get(ex.date);
          if (!m) {
            m = new Map<string, 1 | 2>();
            exceptionsByDate.set(ex.date, m);
          }
          m.set(ex.serviceId, ex.exceptionType);
        }
        return { archive, calendarByServiceId, exceptionsByDate };
      })
      .catch((err) => {
        scheduleIndexPromise = null;
        throw err;
      });
  }
  return scheduleIndexPromise;
}

async function getClientAccessGraph(signal?: AbortSignal): Promise<TransitAccessGraph> {
  if (cachedAccessGraph) return cachedAccessGraph;
  if (!accessGraphPromise) {
    accessGraphPromise = Promise.all([
      getClientTransitDataset(signal),
      import('./transitAccessRouter.ts'),
    ])
      .then(([dataset, routerMod]) => {
        const graph = routerMod.buildTransitAccessGraph(dataset);
        cachedAccessGraph = graph;
        return graph;
      })
      .catch((err) => {
        accessGraphPromise = null;
        throw err;
      });
  }
  return accessGraphPromise;
}

function getActiveGtfsServiceIdsForDate(
  loaded: LoadedScheduleIndex,
  yyyymmdd: string,
  mon0Weekday: number
): Set<string> {
  const active = new Set<string>();
  const dayBit = 1 << mon0Weekday;

  for (const [serviceId, rule] of loaded.calendarByServiceId.entries()) {
    if (
      yyyymmdd >= rule.startDate &&
      yyyymmdd <= rule.endDate &&
      (rule.daysMask & dayBit) !== 0
    ) {
      active.add(serviceId);
    }
  }

  const excMap = loaded.exceptionsByDate.get(yyyymmdd);
  if (excMap) {
    for (const [serviceId, excType] of excMap.entries()) {
      if (excType === 1) active.add(serviceId);
      else if (excType === 2) active.delete(serviceId);
    }
  }

  return active;
}

function expandCompactTrip(
  trip: OldhamTransitScheduleArchive['trips'][number],
  dayOffset: 0 | -1
): DailySimulationTrip {
  const shift = dayOffset === -1 ? -86400 : 0;
  const nStops = trip.arrDeltas.length + 1;
  const arrSec = new Array<number>(nStops);
  const depSec = new Array<number>(nStops);

  let curArr = trip.arr0Sec;
  arrSec[0] = curArr >= 0 ? curArr + shift : -1;
  depSec[0] = arrSec[0];

  for (let i = 1; i < nStops; i++) {
    const delta = trip.arrDeltas[i - 1];
    if (delta < 0 || curArr < 0) {
      arrSec[i] = -1;
      depSec[i] = -1;
      curArr = -1;
    } else {
      curArr += delta;
      arrSec[i] = curArr + shift;
      depSec[i] = arrSec[i];
    }
  }

  for (const [idx, dwellSec] of trip.dwells) {
    if (idx >= 0 && idx < nStops && arrSec[idx] >= 0) {
      depSec[idx] = arrSec[idx] + dwellSec;
    }
  }

  return {
    tripId: dayOffset === -1 ? `${trip.tripId}@prev` : trip.tripId,
    variantId: trip.variantId,
    serviceId: trip.serviceId,
    serviceCode: trip.serviceCode,
    mode: trip.mode,
    directionLabel: trip.directionLabel,
    destination: trip.destination,
    dayOffset,
    startSec: trip.arr0Sec + shift,
    endSec: trip.endSec + shift,
    arrSec,
    depSec,
    hasValidTimings: trip.hasValidTimings,
    hasPublishedGeometry: trip.hasPublishedGeometry,
  };
}

function buildDailyScheduleFromIndex(
  loaded: LoadedScheduleIndex,
  rawDate: string
): DailySimulationScheduleResponse {
  const [y, m, d] = rawDate.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  if (Number.isNaN(utcDate.getTime())) {
    throw new Error(`Invalid date: ${rawDate}`);
  }

  const prevUtcDate = new Date(Date.UTC(y, m - 1, d - 1, 12, 0, 0));
  const toYyyymmdd = (dt: Date) =>
    `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(2, '0')}${String(dt.getUTCDate()).padStart(2, '0')}`;
  const toMon0 = (dt: Date) => {
    const jsDay = dt.getUTCDay();
    return jsDay === 0 ? 6 : jsDay - 1;
  };

  const targetYmd = toYyyymmdd(utcDate);
  const prevYmd = toYyyymmdd(prevUtcDate);
  const weekdayNames = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];
  const weekdayName = weekdayNames[toMon0(utcDate)];

  const activeToday = getActiveGtfsServiceIdsForDate(loaded, targetYmd, toMon0(utcDate));
  const activePrevDay = getActiveGtfsServiceIdsForDate(loaded, prevYmd, toMon0(prevUtcDate));

  const trips: DailySimulationTrip[] = [];
  let busTrips = 0;
  let tramTrips = 0;
  let afterMidnightCarryOverTrips = 0;
  let skippedAnimationTrips = 0;
  const activeBusServiceIds = new Set<string>();
  const activeTramServiceIds = new Set<string>();

  for (const t of loaded.archive.trips) {
    if (t.endSec > 86400 && activePrevDay.has(t.gtfsServiceId)) {
      const expanded = expandCompactTrip(t, -1);
      trips.push(expanded);
      afterMidnightCarryOverTrips += 1;
      if (expanded.mode === 'bus') {
        busTrips += 1;
        activeBusServiceIds.add(expanded.serviceId);
      } else {
        tramTrips += 1;
        activeTramServiceIds.add(expanded.serviceId);
      }
      if (!expanded.hasValidTimings || !expanded.hasPublishedGeometry) {
        skippedAnimationTrips += 1;
      }
    }

    if (activeToday.has(t.gtfsServiceId)) {
      const expanded = expandCompactTrip(t, 0);
      trips.push(expanded);
      if (expanded.mode === 'bus') {
        busTrips += 1;
        activeBusServiceIds.add(expanded.serviceId);
      } else {
        tramTrips += 1;
        activeTramServiceIds.add(expanded.serviceId);
      }
      if (!expanded.hasValidTimings || !expanded.hasPublishedGeometry) {
        skippedAnimationTrips += 1;
      }
    }
  }

  trips.sort((a, b) => a.startSec - b.startSec || a.tripId.localeCompare(b.tripId));

  return {
    date: rawDate,
    weekdayName,
    feedDate: loaded.archive.feedDate,
    timetableStartDate: loaded.archive.timetableStartDate,
    timetableEndDate: loaded.archive.timetableEndDate,
    summary: {
      archiveTotalTrips: loaded.archive.trips.length,
      totalTrips: trips.length,
      busTrips,
      tramTrips,
      afterMidnightCarryOverTrips,
      skippedAnimationTrips,
      activeBusServices: activeBusServiceIds.size,
      activeTramServices: activeTramServiceIds.size,
    },
    trips,
  };
}

export async function fetchDailySchedule(
  date: string,
  signal?: AbortSignal
): Promise<DailySimulationScheduleResponse> {
  if (apiBackendAvailable !== false) {
    try {
      const res = await fetch(`/api/transit/schedule?date=${encodeURIComponent(date)}`, {
        cache: 'no-store',
        signal,
      });
      if (res.ok && isJsonResponse(res)) {
        const parsed = (await res.json()) as DailySimulationScheduleResponse;
        if (parsed && Array.isArray(parsed.trips)) {
          apiBackendAvailable = true;
          return parsed;
        }
      }
      if (shouldFallbackToStatic(res)) {
        apiBackendAvailable = false;
      } else {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      if (signal?.aborted) throw err;
      apiBackendAvailable = false;
    }
  }

  const loaded = await getClientScheduleIndex(signal);
  return buildDailyScheduleFromIndex(loaded, date);
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

async function postJsonApiOrFallback<T>(
  url: string,
  payload: unknown,
  signal: AbortSignal | undefined,
  fallbackCompute: () => Promise<T>
): Promise<T> {
  if (apiBackendAvailable !== false) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal,
      });
      if (res.ok && isJsonResponse(res)) {
        apiBackendAvailable = true;
        return (await res.json()) as T;
      }
      if (shouldFallbackToStatic(res)) {
        apiBackendAvailable = false;
      } else if (isJsonResponse(res)) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? `HTTP ${res.status}`);
      } else {
        apiBackendAvailable = false;
      }
    } catch (err) {
      if (signal?.aborted) throw err;
      if (apiBackendAvailable === true) throw err;
      apiBackendAvailable = false;
    }
  }

  await yieldToUi();
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }
  return fallbackCompute();
}

export async function fetchAccessHeatmap(
  params: {
    place: AccessPlaceOption;
    direction: AccessDirection;
    date: string;
    departureTimeSec: number;
  },
  signal?: AbortSignal
): Promise<AccessHeatmapResponse> {
  return postJsonApiOrFallback<AccessHeatmapResponse>(
    '/api/transit/access/heatmap',
    params,
    signal,
    async () => {
      const [graph, loadedSchedule, routerMod] = await Promise.all([
        getClientAccessGraph(signal),
        getClientScheduleIndex(signal),
        import('./transitAccessRouter.ts'),
      ]);
      const schedule = buildDailyScheduleFromIndex(loadedSchedule, params.date);
      return routerMod.computeAccessHeatmap({
        graph,
        archive: loadedSchedule.archive,
        dailyTrips: schedule.trips,
        place: params.place,
        direction: params.direction,
        date: params.date,
        weekdayName: schedule.weekdayName,
        departureTimeSec: Math.floor(params.departureTimeSec),
      });
    }
  );
}

export async function fetchAccessJourney(
  params: {
    place: AccessPlaceOption;
    direction: AccessDirection;
    date: string;
    departureTimeSec: number;
    cellLat: number;
    cellLng: number;
  },
  signal?: AbortSignal
): Promise<AccessJourneyBreakdownResponse> {
  return postJsonApiOrFallback<AccessJourneyBreakdownResponse>(
    '/api/transit/access/journey',
    params,
    signal,
    async () => {
      const [graph, loadedSchedule, routerMod] = await Promise.all([
        getClientAccessGraph(signal),
        getClientScheduleIndex(signal),
        import('./transitAccessRouter.ts'),
      ]);
      const schedule = buildDailyScheduleFromIndex(loadedSchedule, params.date);
      return routerMod.computeCellJourneyBreakdown({
        graph,
        dailyTrips: schedule.trips,
        place: params.place,
        direction: params.direction,
        date: params.date,
        weekdayName: schedule.weekdayName,
        departureTimeSec: Math.floor(params.departureTimeSec),
        cellLat: params.cellLat,
        cellLng: params.cellLng,
      });
    }
  );
}

export async function fetchSessionRoundTripAccess(
  params: {
    date: string;
    maxTravelMin: number;
    session: RoutableSessionInput;
  },
  signal?: AbortSignal
): Promise<SessionRoundTripResponse> {
  return postJsonApiOrFallback<SessionRoundTripResponse>(
    '/api/transit/activities/session-access',
    params,
    signal,
    async () => {
      const [graph, loadedSchedule, routerMod] = await Promise.all([
        getClientAccessGraph(signal),
        getClientScheduleIndex(signal),
        import('./transitAccessRouter.ts'),
      ]);
      const schedule = buildDailyScheduleFromIndex(loadedSchedule, params.date);
      return routerMod.computeSessionRoundTripAccess({
        graph,
        archive: loadedSchedule.archive,
        dailyTrips: schedule.trips,
        session: params.session,
        date: params.date,
        weekdayName: schedule.weekdayName,
        maxTravelMin: Math.round(params.maxTravelMin),
      });
    }
  );
}

export async function fetchActivityGapMap(
  params: {
    date: string;
    maxTravelMin: number;
    sessions: RoutableSessionInput[];
    unconfirmedMatchingCount: number;
  },
  signal?: AbortSignal
): Promise<ActivityGapMapResponse> {
  return postJsonApiOrFallback<ActivityGapMapResponse>(
    '/api/transit/activities/gap-map',
    params,
    signal,
    async () => {
      const [graph, loadedSchedule, routerMod] = await Promise.all([
        getClientAccessGraph(signal),
        getClientScheduleIndex(signal),
        import('./transitAccessRouter.ts'),
      ]);
      const schedule = buildDailyScheduleFromIndex(loadedSchedule, params.date);
      return routerMod.computeActivityGapMap({
        graph,
        archive: loadedSchedule.archive,
        dailyTrips: schedule.trips,
        sessions: params.sessions,
        unconfirmedMatchingCount: params.unconfirmedMatchingCount,
        date: params.date,
        weekdayName: schedule.weekdayName,
        maxTravelMin: Math.round(params.maxTravelMin),
      });
    }
  );
}

export async function fetchSessionCellJourney(
  params: {
    date: string;
    maxTravelMin: number;
    cellLat: number;
    cellLng: number;
    session: RoutableSessionInput;
  },
  signal?: AbortSignal
): Promise<SessionCellJourneyBreakdownResponse> {
  return postJsonApiOrFallback<SessionCellJourneyBreakdownResponse>(
    '/api/transit/activities/session-journey',
    params,
    signal,
    async () => {
      const [graph, loadedSchedule, routerMod] = await Promise.all([
        getClientAccessGraph(signal),
        getClientScheduleIndex(signal),
        import('./transitAccessRouter.ts'),
      ]);
      const schedule = buildDailyScheduleFromIndex(loadedSchedule, params.date);
      return routerMod.computeSessionCellJourneyBreakdown({
        graph,
        archive: loadedSchedule.archive,
        dailyTrips: schedule.trips,
        session: params.session,
        date: params.date,
        weekdayName: schedule.weekdayName,
        maxTravelMin: Math.round(params.maxTravelMin),
        cellLat: params.cellLat,
        cellLng: params.cellLng,
      });
    }
  );
}

export async function parsePupilProfileCsvInBrowser(
  csvText: string
): Promise<OldhamPupilProfileDataset> {
  const mod = await import('./pupilProfileImporter.ts');
  return mod.buildOldhamPupilProfileDataset(csvText);
}

export async function safeParseJsonResponse<T>(res: Response): Promise<T | null> {
  if (!isJsonResponse(res)) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

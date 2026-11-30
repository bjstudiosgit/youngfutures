import { OLDHAM_BOUNDS, isPointInOldham, type LatLngPoint } from '../data/oldhamBoundary.ts';
import { WARDS, type WardRecord } from './populationMetrics.ts';
import type {
  DailySimulationTrip,
  OldhamTransitDataset,
  OldhamTransitScheduleArchive,
  TransitMode,
  TransitRouteVariant,
} from './transitTypes.ts';
import {
  classifyTravelTimeBand,
  type AccessDirection,
  type AccessHeatmapCell,
  type AccessHeatmapResponse,
  type AccessJourneyBreakdownResponse,
  type AccessPlaceOption,
  type JourneyLeg,
} from './transitAccessTypes.ts';
import type {
  ActivityGapCellStatus,
  ActivityGapMapCell,
  ActivityGapMapResponse,
  ActivityGapWardSummary,
  RoutableSessionInput,
  SessionCellJourneyBreakdownResponse,
  SessionDirectionJourney,
  SessionRoundTripCell,
  SessionRoundTripCellStatus,
  SessionRoundTripResponse,
} from './activityAccessTypes.ts';

const LAT_M_PER_DEG = 111320;
const LNG_M_PER_DEG = 111320 * Math.cos((53.54 * Math.PI) / 180);

// Grid spacing: ~250 m × 250 m across Oldham borough (~2,250 cells inside official boundary)
const CELL_SIZE_M = 250;
const CELL_LAT_STEP = CELL_SIZE_M / LAT_M_PER_DEG;
const CELL_LNG_STEP = CELL_SIZE_M / LNG_M_PER_DEG;

// Walking model (straight-line distance × 1.25 street detour factor at 1.25 m/s = 4.5 km/h)
const WALK_DETOUR_FACTOR = 1.25;
const WALK_SPEED_MPS = 1.25;
const MAX_ACCESS_WALK_M = 1100; // ~18 min walk to/from boarding/alighting stop
const MAX_TRANSFER_WALK_M = 450; // ~7.5 min footpath transfer between nearby stops (bus↔bus, bus↔tram)
const MAX_DIRECT_WALK_SEC = 25 * 60; // 25 min (~1.5 km street walk) threshold for Walkable direct foot journey
const MIN_TRANSFER_SEC = 60; // 1 min minimum interchange buffer between transit legs
const MAX_JOURNEY_SEC = 90 * 60; // 90-minute travel-time horizon

const WALKING_LABEL = 'Approximate walking times';
const WALKING_ASSUMPTIONS =
  'Walking legs use straight-line distance × 1.25 street detour at 4.5 km/h (max 1.1 km stop walk, 450 m interchange walk, 25 min direct walkable cap).';

interface RoutingStop {
  idx: number;
  stopId: string;
  name: string;
  indicator: string | null;
  lat: number;
  lng: number;
  inOldham: boolean;
  ward: string | null;
}

interface FootpathEdge {
  toIdx: number;
  distM: number;
  walkSec: number;
}

interface GridCellMeta {
  id: number;
  lat: number;
  lng: number;
  wardCode: string;
  wardName: string;
  district: string;
  nearbyStops: Array<{ stopIdx: number; distM: number; walkSec: number }>;
}

export interface TransitAccessGraph {
  stops: RoutingStop[];
  stopIdxById: Map<string, number>;
  footpaths: FootpathEdge[][];
  variantsById: Map<string, TransitRouteVariant>;
  variantStopIndices: Map<string, number[]>;
  gridCells: GridCellMeta[];
  cellLatStep: number;
  cellLngStep: number;
}

function approxDistM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dy = (lat2 - lat1) * LAT_M_PER_DEG;
  const dx = (lng2 - lng1) * LNG_M_PER_DEG;
  return Math.hypot(dx, dy);
}

function approxWalkSec(straightLineMeters: number): number {
  return Math.round((straightLineMeters * WALK_DETOUR_FACTOR) / WALK_SPEED_MPS);
}

function isPointInRing(point: LatLngPoint, ring: LatLngPoint[]): boolean {
  const { lat, lng } = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].lng;
    const yi = ring[i].lat;
    const xj = ring[j].lng;
    const yj = ring[j].lat;
    const intersects =
      yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function findOldhamWard(lat: number, lng: number): WardRecord {
  const pt = { lat, lng };
  for (const w of WARDS) {
    for (const ring of w.paths) {
      if (isPointInRing(pt, ring)) return w;
    }
  }
  let best = WARDS[0];
  let bestD = Infinity;
  for (const w of WARDS) {
    const d = approxDistM(lat, lng, w.center.lat, w.center.lng);
    if (d < bestD) {
      bestD = d;
      best = w;
    }
  }
  return best;
}

/**
 * Builds the spatial routing graph from the full TfGM transit dataset (all stops inside AND
 * beyond Oldham that appear on any Oldham-serving bus or Metrolink route variant) plus the
 * 250 m Oldham borough grid and nearby-stop indices.
 */
export function buildTransitAccessGraph(dataset: OldhamTransitDataset): TransitAccessGraph {
  const stops: RoutingStop[] = [];
  const stopIdxById = new Map<string, number>();
  const variantsById = new Map<string, TransitRouteVariant>();
  const variantStopIndices = new Map<string, number[]>();

  // 1. Register every stop referenced in any route variant (both inside & outside Oldham)
  for (const svc of dataset.services) {
    for (const v of svc.variants) {
      variantsById.set(v.variantId, v);
      const idxs: number[] = [];
      for (const st of v.stops) {
        let idx = stopIdxById.get(st.stopId);
        if (idx === undefined) {
          idx = stops.length;
          stopIdxById.set(st.stopId, idx);
          stops.push({
            idx,
            stopId: st.stopId,
            name: st.name,
            indicator: st.indicator,
            lat: st.lat,
            lng: st.lng,
            inOldham: st.inOldham,
            ward: st.ward,
          });
        }
        idxs.push(idx);
      }
      variantStopIndices.set(v.variantId, idxs);
    }
  }

  // Also include scheduled stops from dataset.stops if not yet registered
  for (const st of dataset.stops) {
    if (!st.hasScheduledService) continue;
    if (!stopIdxById.has(st.id)) {
      const idx = stops.length;
      stopIdxById.set(st.id, idx);
      stops.push({
        idx,
        stopId: st.id,
        name: st.name,
        indicator: st.indicator,
        lat: st.lat,
        lng: st.lng,
        inOldham: true,
        ward: st.ward,
      });
    }
  }

  // 2. Spatial bucket grid (~500m buckets) for fast O(1) stop neighbor queries
  const BUCKET_M = 500;
  const BUCKET_LAT = BUCKET_M / LAT_M_PER_DEG;
  const BUCKET_LNG = BUCKET_M / LNG_M_PER_DEG;
  const buckets = new Map<string, number[]>();
  const bucketKey = (lat: number, lng: number) =>
    `${Math.floor(lat / BUCKET_LAT)},${Math.floor(lng / BUCKET_LNG)}`;

  for (const st of stops) {
    const k = bucketKey(st.lat, st.lng);
    let arr = buckets.get(k);
    if (!arr) {
      arr = [];
      buckets.set(k, arr);
    }
    arr.push(st.idx);
  }

  function queryStopsWithin(
    lat: number,
    lng: number,
    radiusM: number
  ): Array<{ stopIdx: number; distM: number; walkSec: number }> {
    const by = Math.floor(lat / BUCKET_LAT);
    const bx = Math.floor(lng / BUCKET_LNG);
    const span = Math.ceil(radiusM / BUCKET_M);
    const out: Array<{ stopIdx: number; distM: number; walkSec: number }> = [];
    for (let dy = -span; dy <= span; dy++) {
      for (let dx = -span; dx <= span; dx++) {
        const arr = buckets.get(`${by + dy},${bx + dx}`);
        if (!arr) continue;
        for (const sIdx of arr) {
          const st = stops[sIdx];
          const d = approxDistM(lat, lng, st.lat, st.lng);
          if (d <= radiusM) {
            out.push({ stopIdx: sIdx, distM: Math.round(d), walkSec: approxWalkSec(d) });
          }
        }
      }
    }
    out.sort((a, b) => a.distM - b.distM);
    return out;
  }

  // 3. Precompute footpath transfer edges between nearby stops (bus-to-bus, bus-to-tram, tram-to-bus, including outside Oldham!)
  const footpaths: FootpathEdge[][] = Array.from({ length: stops.length }, () => []);
  for (const st of stops) {
    const near = queryStopsWithin(st.lat, st.lng, MAX_TRANSFER_WALK_M);
    const list: FootpathEdge[] = [];
    for (const n of near) {
      if (n.stopIdx === st.idx) continue;
      list.push({ toIdx: n.stopIdx, distM: n.distM, walkSec: n.walkSec });
    }
    footpaths[st.idx] = list;
  }

  // 4. Generate 250 m grid cells inside Oldham's official borough boundary
  const gridCells: GridCellMeta[] = [];
  let cellId = 0;
  for (
    let lat = OLDHAM_BOUNDS.south + CELL_LAT_STEP * 0.5;
    lat <= OLDHAM_BOUNDS.north;
    lat += CELL_LAT_STEP
  ) {
    for (
      let lng = OLDHAM_BOUNDS.west + CELL_LNG_STEP * 0.5;
      lng <= OLDHAM_BOUNDS.east;
      lng += CELL_LNG_STEP
    ) {
      if (!isPointInOldham({ lat, lng })) continue;
      const ward = findOldhamWard(lat, lng);
      const nearbyStops = queryStopsWithin(lat, lng, MAX_ACCESS_WALK_M);
      gridCells.push({
        id: cellId++,
        lat: Math.round(lat * 100000) / 100000,
        lng: Math.round(lng * 100000) / 100000,
        wardCode: ward.wardCode,
        wardName: ward.wardName,
        district: ward.district,
        nearbyStops,
      });
    }
  }

  return {
    stops,
    stopIdxById,
    footpaths,
    variantsById,
    variantStopIndices,
    gridCells,
    cellLatStep: CELL_LAT_STEP,
    cellLngStep: CELL_LNG_STEP,
  };
}

function queryStopsNearPoint(
  graph: TransitAccessGraph,
  lat: number,
  lng: number,
  radiusM: number
): Array<{ stopIdx: number; distM: number; walkSec: number }> {
  const out: Array<{ stopIdx: number; distM: number; walkSec: number }> = [];
  for (let i = 0; i < graph.stops.length; i++) {
    const st = graph.stops[i];
    const d = approxDistM(lat, lng, st.lat, st.lng);
    if (d <= radiusM) {
      out.push({ stopIdx: i, distM: Math.round(d), walkSec: approxWalkSec(d) });
    }
  }
  out.sort((a, b) => a.distM - b.distM);
  return out;
}

function findNearestStop(
  graph: TransitAccessGraph,
  lat: number,
  lng: number
): { stop: RoutingStop; distM: number } | null {
  let best: RoutingStop | null = null;
  let bestD = Infinity;
  for (const st of graph.stops) {
    const d = approxDistM(lat, lng, st.lat, st.lng);
    if (d < bestD) {
      bestD = d;
      best = st;
    }
  }
  return best ? { stop: best, distM: Math.round(bestD) } : null;
}

/* =========================================================================
 * FORWARD MULTIMODAL RAPTOR ("Getting home": Place -> all stops & cells)
 * ========================================================================= */

interface ForwardLabel {
  arrSec: number;
  kind: 'walk_origin' | 'transit' | 'footpath';
  prevStopIdx: number;
  tripIdx: number; // index into activeTrips
  boardStopSeq: number;
  alightStopSeq: number;
  walkDistM: number;
  walkSec: number;
  round: number;
}

interface ForwardRaptorResult {
  bestArrAtStop: Int32Array;
  bestRoundAtStop: Int8Array;
  labelsByRound: Array<Array<ForwardLabel | null>>;
  activeTrips: DailySimulationTrip[];
  outsideOldhamStopsReached: number;
}

function runForwardRaptor(
  graph: TransitAccessGraph,
  dailyTrips: readonly DailySimulationTrip[],
  placeLat: number,
  placeLng: number,
  departureSec: number
): ForwardRaptorResult {
  const INF = 1e9;
  const maxArrSec = departureSec + MAX_JOURNEY_SEC;
  const nStops = graph.stops.length;
  const MAX_ROUNDS = 3; // up to 2 changes (3 transit legs)

  // Filter trips overlapping [departureSec, maxArrSec]
  const activeTrips: DailySimulationTrip[] = [];
  const tripsByVariant = new Map<string, number[]>();
  for (const t of dailyTrips) {
    if (!t.hasValidTimings) continue;
    if (t.endSec < departureSec || t.startSec > maxArrSec) continue;
    if (!graph.variantStopIndices.has(t.variantId)) continue;
    const tIdx = activeTrips.length;
    activeTrips.push(t);
    let arr = tripsByVariant.get(t.variantId);
    if (!arr) {
      arr = [];
      tripsByVariant.set(t.variantId, arr);
    }
    arr.push(tIdx);
  }

  // Sort trips within each variant by startSec ascending so first catchable trip is found rapidly
  for (const arr of tripsByVariant.values()) {
    arr.sort((a, b) => activeTrips[a].startSec - activeTrips[b].startSec);
  }

  const bestArrAtStop = new Int32Array(nStops).fill(INF);
  const bestRoundAtStop = new Int8Array(nStops).fill(-1);
  const labelsByRound: Array<Array<ForwardLabel | null>> = Array.from(
    { length: MAX_ROUNDS + 1 },
    () => new Array<ForwardLabel | null>(nStops).fill(null)
  );

  // Round 0: walk from chosen place to all stops within MAX_ACCESS_WALK_M
  let markedStops = new Set<number>();
  const originStops = queryStopsNearPoint(graph, placeLat, placeLng, MAX_ACCESS_WALK_M);
  for (const os of originStops) {
    const arr = departureSec + os.walkSec;
    if (arr <= maxArrSec) {
      bestArrAtStop[os.stopIdx] = arr;
      bestRoundAtStop[os.stopIdx] = 0;
      labelsByRound[0][os.stopIdx] = {
        arrSec: arr,
        kind: 'walk_origin',
        prevStopIdx: -1,
        tripIdx: -1,
        boardStopSeq: -1,
        alightStopSeq: -1,
        walkDistM: os.distM,
        walkSec: os.walkSec,
        round: 0,
      };
      markedStops.add(os.stopIdx);
    }
  }

  // Pre-index which active variants visit each stop
  const variantsAtStop: Array<Array<{ variantId: string; seq: number }>> = Array.from(
    { length: nStops },
    () => []
  );
  for (const variantId of tripsByVariant.keys()) {
    const sIdxs = graph.variantStopIndices.get(variantId);
    if (!sIdxs) continue;
    for (let seq = 0; seq < sIdxs.length; seq++) {
      variantsAtStop[sIdxs[seq]].push({ variantId, seq });
    }
  }

  for (let round = 1; round <= MAX_ROUNDS && markedStops.size > 0; round++) {
    // Copy previous round arrivals to scan cleanly
    const prevLabels = labelsByRound[round - 1];
    const curLabels = labelsByRound[round];

    // Collect variants touched by markedStops with earliest marked stop sequence
    const variantEarliestSeq = new Map<string, number>();
    for (const sIdx of markedStops) {
      for (const ref of variantsAtStop[sIdx]) {
        const cur = variantEarliestSeq.get(ref.variantId);
        if (cur === undefined || ref.seq < cur) {
          variantEarliestSeq.set(ref.variantId, ref.seq);
        }
      }
    }

    const nextMarked = new Set<number>();
    const minTransferBuffer = round === 1 ? 0 : MIN_TRANSFER_SEC;

    for (const [variantId, startSeq] of variantEarliestSeq.entries()) {
      const stopIdxs = graph.variantStopIndices.get(variantId)!;
      const vTripIdxs = tripsByVariant.get(variantId)!;
      const nSeq = stopIdxs.length;

      let activeTripIdx = -1;
      let boardSeq = -1;

      for (let seq = startSeq; seq < nSeq; seq++) {
        const sIdx = stopIdxs[seq];

        // 1. Try alighting from active trip at stop seq
        if (activeTripIdx !== -1) {
          const trip = activeTrips[activeTripIdx];
          const arr = trip.arrSec[seq];
          if (arr >= 0 && arr <= maxArrSec && arr < bestArrAtStop[sIdx]) {
            bestArrAtStop[sIdx] = arr;
            bestRoundAtStop[sIdx] = round;
            curLabels[sIdx] = {
              arrSec: arr,
              kind: 'transit',
              prevStopIdx: stopIdxs[boardSeq],
              tripIdx: activeTripIdx,
              boardStopSeq: boardSeq,
              alightStopSeq: seq,
              walkDistM: 0,
              walkSec: 0,
              round,
            };
            nextMarked.add(sIdx);
          }
        }

        // 2. Check if we can board an earlier trip at stop seq using previous round's arrival
        const prevLbl = prevLabels[sIdx];
        if (prevLbl && seq < nSeq - 1) {
          const readyAt = prevLbl.arrSec + minTransferBuffer;
          const curTripDep =
            activeTripIdx !== -1 ? activeTrips[activeTripIdx].depSec[seq] : INF;

          if (readyAt < curTripDep) {
            // Find earliest trip in vTripIdxs with depSec[seq] >= readyAt
            let bestCand = -1;
            let bestDep = curTripDep;
            for (let k = 0; k < vTripIdxs.length; k++) {
              const tIdx = vTripIdxs[k];
              const dep = activeTrips[tIdx].depSec[seq];
              if (dep >= readyAt && dep < bestDep && dep <= maxArrSec) {
                bestDep = dep;
                bestCand = tIdx;
              }
            }
            if (bestCand !== -1) {
              activeTripIdx = bestCand;
              boardSeq = seq;
            }
          }
        }
      }
    }

    // 3. Relax footpath transfers from newly improved transit stops (bus↔bus, bus↔tram, including outside Oldham!)
    const footpathMarked: number[] = [];
    for (const sIdx of nextMarked) {
      const lbl = curLabels[sIdx];
      if (!lbl || lbl.kind !== 'transit') continue;
      const edges = graph.footpaths[sIdx];
      for (let e = 0; e < edges.length; e++) {
        const edge = edges[e];
        const candArr = lbl.arrSec + edge.walkSec;
        if (candArr <= maxArrSec && candArr < bestArrAtStop[edge.toIdx]) {
          bestArrAtStop[edge.toIdx] = candArr;
          bestRoundAtStop[edge.toIdx] = round;
          curLabels[edge.toIdx] = {
            arrSec: candArr,
            kind: 'footpath',
            prevStopIdx: sIdx,
            tripIdx: -1,
            boardStopSeq: -1,
            alightStopSeq: -1,
            walkDistM: edge.distM,
            walkSec: edge.walkSec,
            round,
          };
          footpathMarked.push(edge.toIdx);
        }
      }
    }
    for (const idx of footpathMarked) nextMarked.add(idx);

    markedStops = nextMarked;
  }

  let outsideOldhamStopsReached = 0;
  for (let i = 0; i < nStops; i++) {
    if (bestArrAtStop[i] < INF && !graph.stops[i].inOldham) {
      outsideOldhamStopsReached += 1;
    }
  }

  return {
    bestArrAtStop,
    bestRoundAtStop,
    labelsByRound,
    activeTrips,
    outsideOldhamStopsReached,
  };
}

/* =========================================================================
 * BACKWARD PROFILE CONNECTION SCAN ("Getting there": all cells -> Place)
 * Computes EXACT earliest scheduled arrival at `place` for a fixed departure
 * time `departureSec` from EVERY grid cell in Oldham (with transfers & footpaths).
 * ========================================================================= */

interface ElementaryConn {
  tripIdx: number;
  fromStopIdx: number;
  toStopIdx: number;
  fromSeq: number;
  toSeq: number;
  depSec: number;
  arrSec: number;
}

interface ProfileEntry {
  depSec: number;
  arrAtPlace: number;
  tripIdx: number;
  boardSeq: number;
  alightSeq: number;
  alightStopIdx: number;
  legsCount: number;
  usesOutsideStop: boolean;
  /** If continuing by transfer after alightStopIdx, next step info */
  nextKind: 'walk_dest' | 'transfer_same_stop' | 'transfer_footpath';
  transferWalkStopIdx: number;
  transferWalkDistM: number;
  transferWalkSec: number;
  nextEntryIdx: number;
}

interface BackwardProfileResult {
  /** Pareto-optimal boarding profiles at each stop (sorted descending by depSec as inserted!) */
  boardProfiles: ProfileEntry[][];
  activeTrips: DailySimulationTrip[];
  outsideOldhamStopsUsed: number;
  destWalkSecByStop: Int32Array;
  destWalkDistByStop: Int32Array;
}

function lookupProfileEarliest(
  profileDesc: ProfileEntry[],
  readyDepSec: number
): ProfileEntry | null {
  // profileDesc is strictly descending in depSec AND strictly descending in arrAtPlace.
  // We want the entry with depSec >= readyDepSec that has the SMALLEST arrAtPlace,
  // which is the LAST index in profileDesc where entry.depSec >= readyDepSec!
  const n = profileDesc.length;
  if (n === 0 || profileDesc[0].depSec < readyDepSec) return null;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (profileDesc[mid].depSec >= readyDepSec) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return profileDesc[lo];
}

function lookupProfileEarliestIdx(
  profileDesc: ProfileEntry[],
  readyDepSec: number
): number {
  const n = profileDesc.length;
  if (n === 0 || profileDesc[0].depSec < readyDepSec) return -1;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (profileDesc[mid].depSec >= readyDepSec) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo;
}

function runBackwardProfileCsa(
  graph: TransitAccessGraph,
  dailyTrips: readonly DailySimulationTrip[],
  placeLat: number,
  placeLng: number,
  departureSec: number
): BackwardProfileResult {
  const INF = 1e9;
  const maxArrSec = departureSec + MAX_JOURNEY_SEC;
  const nStops = graph.stops.length;

  const destWalkSecByStop = new Int32Array(nStops).fill(INF);
  const destWalkDistByStop = new Int32Array(nStops).fill(0);
  const destStops = queryStopsNearPoint(graph, placeLat, placeLng, MAX_ACCESS_WALK_M);
  for (const ds of destStops) {
    destWalkSecByStop[ds.stopIdx] = ds.walkSec;
    destWalkDistByStop[ds.stopIdx] = ds.distM;
  }

  // Build elementary connections for all active trips in [departureSec, maxArrSec]
  const activeTrips: DailySimulationTrip[] = [];
  const conns: ElementaryConn[] = [];

  for (const t of dailyTrips) {
    if (!t.hasValidTimings) continue;
    if (t.endSec < departureSec || t.startSec > maxArrSec) continue;
    const stopIdxs = graph.variantStopIndices.get(t.variantId);
    if (!stopIdxs || stopIdxs.length !== t.arrSec.length) continue;

    const tripIdx = activeTrips.length;
    activeTrips.push(t);

    for (let seq = 0; seq < stopIdxs.length - 1; seq++) {
      const dep = t.depSec[seq];
      const arr = t.arrSec[seq + 1];
      if (dep < departureSec || arr > maxArrSec || dep < 0 || arr < dep) continue;
      conns.push({
        tripIdx,
        fromStopIdx: stopIdxs[seq],
        toStopIdx: stopIdxs[seq + 1],
        fromSeq: seq,
        toSeq: seq + 1,
        depSec: dep,
        arrSec: arr,
      });
    }
  }

  // Sort connections by depSec DESC; tie-break by fromSeq DESC so staying on the same trip propagates properly
  conns.sort((a, b) => b.depSec - a.depSec || b.fromSeq - a.fromSeq);

  const boardProfiles: ProfileEntry[][] = Array.from({ length: nStops }, () => []);

  // Per-trip best downstream state while scanning backward along trip legs
  interface TripBestState {
    arrAtPlace: number;
    alightSeq: number;
    alightStopIdx: number;
    legsCount: number;
    usesOutsideStop: boolean;
    nextKind: 'walk_dest' | 'transfer_same_stop' | 'transfer_footpath';
    transferWalkStopIdx: number;
    transferWalkDistM: number;
    transferWalkSec: number;
    nextEntryIdx: number;
  }
  const tripBest: Array<TripBestState | null> = new Array(activeTrips.length).fill(null);

  const insertIntoProfile = (stopIdx: number, entry: ProfileEntry) => {
    const prof = boardProfiles[stopIdx];
    const len = prof.length;
    if (len > 0) {
      const last = prof[len - 1];
      // Since we insert in non-increasing depSec order:
      // - If arrAtPlace >= last.arrAtPlace (and depSec <= last.depSec), strictly dominated!
      if (
        entry.arrAtPlace > last.arrAtPlace ||
        (entry.arrAtPlace === last.arrAtPlace && entry.legsCount >= last.legsCount)
      ) {
        return;
      }
      // - If same depSec and better arrAtPlace, replace last in-place
      if (entry.depSec === last.depSec) {
        prof[len - 1] = entry;
        return;
      }
    }
    prof.push(entry);
  };

  for (let i = 0; i < conns.length; i++) {
    const c = conns[i];
    const v = c.toStopIdx;

    let bestArr = INF;
    let bestAlightSeq = c.toSeq;
    let bestAlightStopIdx = v;
    let bestLegs = 1;
    let bestOutside = !graph.stops[v].inOldham || !graph.stops[c.fromStopIdx].inOldham;
    let bestNextKind: 'walk_dest' | 'transfer_same_stop' | 'transfer_footpath' = 'walk_dest';
    let bestWalkStopIdx = -1;
    let bestWalkDistM = 0;
    let bestWalkSec = 0;
    let bestNextEntryIdx = -1;

    // Option A: Alight at v and walk directly to destination place
    const dw = destWalkSecByStop[v];
    if (dw < INF && c.arrSec + dw <= maxArrSec) {
      bestArr = c.arrSec + dw;
      bestAlightSeq = c.toSeq;
      bestAlightStopIdx = v;
      bestLegs = 1;
      bestOutside = !graph.stops[v].inOldham || !graph.stops[c.fromStopIdx].inOldham;
      bestNextKind = 'walk_dest';
    }

    // Option B: Stay on board trip c.tripIdx
    const tb = tripBest[c.tripIdx];
    if (
      tb &&
      (tb.arrAtPlace < bestArr ||
        (tb.arrAtPlace === bestArr && tb.legsCount < bestLegs))
    ) {
      bestArr = tb.arrAtPlace;
      bestAlightSeq = tb.alightSeq;
      bestAlightStopIdx = tb.alightStopIdx;
      bestLegs = tb.legsCount;
      bestOutside = tb.usesOutsideStop || !graph.stops[c.fromStopIdx].inOldham;
      bestNextKind = tb.nextKind;
      bestWalkStopIdx = tb.transferWalkStopIdx;
      bestWalkDistM = tb.transferWalkDistM;
      bestWalkSec = tb.transferWalkSec;
      bestNextEntryIdx = tb.nextEntryIdx;
    }

    // Option C1: Transfer at same stop v (wait >= MIN_TRANSFER_SEC)
    const sameStopProf = boardProfiles[v];
    const sameIdx = lookupProfileEarliestIdx(sameStopProf, c.arrSec + MIN_TRANSFER_SEC);
    if (sameIdx !== -1) {
      const nextE = sameStopProf[sameIdx];
      if (nextE.legsCount < 3) {
        const candLegs = nextE.legsCount + 1;
        if (
          nextE.arrAtPlace < bestArr ||
          (nextE.arrAtPlace === bestArr && candLegs < bestLegs)
        ) {
          bestArr = nextE.arrAtPlace;
          bestAlightSeq = c.toSeq;
          bestAlightStopIdx = v;
          bestLegs = candLegs;
          bestOutside =
            nextE.usesOutsideStop || !graph.stops[v].inOldham || !graph.stops[c.fromStopIdx].inOldham;
          bestNextKind = 'transfer_same_stop';
          bestWalkStopIdx = v;
          bestWalkDistM = 0;
          bestWalkSec = 0;
          bestNextEntryIdx = sameIdx;
        }
      }
    }

    // Option C2: Alight at v, walk footpath to nearby stop w (bus↔bus, bus↔tram, including outside Oldham!), and transfer
    const edges = graph.footpaths[v];
    for (let e = 0; e < edges.length; e++) {
      const edge = edges[e];
      const wProf = boardProfiles[edge.toIdx];
      if (wProf.length === 0) continue;
      const readyAtW = c.arrSec + edge.walkSec + MIN_TRANSFER_SEC;
      const wIdx = lookupProfileEarliestIdx(wProf, readyAtW);
      if (wIdx !== -1) {
        const nextE = wProf[wIdx];
        if (nextE.legsCount < 3) {
          const candLegs = nextE.legsCount + 1;
          if (
            nextE.arrAtPlace < bestArr ||
            (nextE.arrAtPlace === bestArr && candLegs < bestLegs)
          ) {
            bestArr = nextE.arrAtPlace;
            bestAlightSeq = c.toSeq;
            bestAlightStopIdx = v;
            bestLegs = candLegs;
            bestOutside =
              nextE.usesOutsideStop ||
              !graph.stops[v].inOldham ||
              !graph.stops[edge.toIdx].inOldham ||
              !graph.stops[c.fromStopIdx].inOldham;
            bestNextKind = 'transfer_footpath';
            bestWalkStopIdx = edge.toIdx;
            bestWalkDistM = edge.distM;
            bestWalkSec = edge.walkSec;
            bestNextEntryIdx = wIdx;
          }
        }
      }
    }

    if (bestArr <= maxArrSec) {
      // Update trip best state for earlier stops along this same trip
      tripBest[c.tripIdx] = {
        arrAtPlace: bestArr,
        alightSeq: bestAlightSeq,
        alightStopIdx: bestAlightStopIdx,
        legsCount: bestLegs,
        usesOutsideStop: bestOutside,
        nextKind: bestNextKind,
        transferWalkStopIdx: bestWalkStopIdx,
        transferWalkDistM: bestWalkDistM,
        transferWalkSec: bestWalkSec,
        nextEntryIdx: bestNextEntryIdx,
      };

      // Record boarding option at c.fromStopIdx
      insertIntoProfile(c.fromStopIdx, {
        depSec: c.depSec,
        arrAtPlace: bestArr,
        tripIdx: c.tripIdx,
        boardSeq: c.fromSeq,
        alightSeq: bestAlightSeq,
        alightStopIdx: bestAlightStopIdx,
        legsCount: bestLegs,
        usesOutsideStop: bestOutside,
        nextKind: bestNextKind,
        transferWalkStopIdx: bestWalkStopIdx,
        transferWalkDistM: bestWalkDistM,
        transferWalkSec: bestWalkSec,
        nextEntryIdx: bestNextEntryIdx,
      });
    }
  }

  let outsideOldhamStopsUsed = 0;
  for (let s = 0; s < nStops; s++) {
    if (boardProfiles[s].length > 0 && !graph.stops[s].inOldham) {
      outsideOldhamStopsUsed += 1;
    }
  }

  return {
    boardProfiles,
    activeTrips,
    outsideOldhamStopsUsed,
    destWalkSecByStop,
    destWalkDistByStop,
  };
}

/* =========================================================================
 * PUBLIC API: HEAT MAP COMPUTATION & SINGLE-CELL JOURNEY BREAKDOWN
 * ========================================================================= */

export function computeAccessHeatmap(params: {
  graph: TransitAccessGraph;
  archive: OldhamTransitScheduleArchive;
  dailyTrips: readonly DailySimulationTrip[];
  place: AccessPlaceOption;
  direction: AccessDirection;
  date: string;
  weekdayName: string;
  departureTimeSec: number;
}): AccessHeatmapResponse {
  const tStart = performance.now();
  const {
    graph,
    archive,
    dailyTrips,
    place,
    direction,
    date,
    weekdayName,
    departureTimeSec,
  } = params;

  const INF = 1e9;
  const maxArrSec = departureTimeSec + MAX_JOURNEY_SEC;

  // Detect missing timetable coverage for requested date (0 trips scheduled on this day)
  if (dailyTrips.length === 0) {
    const cells: AccessHeatmapCell[] = graph.gridCells.map((cell) => ({
      id: cell.id,
      lat: cell.lat,
      lng: cell.lng,
      wardCode: cell.wardCode,
      wardName: cell.wardName,
      district: cell.district,
      totalSec: -1,
      band: 'missing_data',
      walkOnly: false,
      transitLegs: 0,
    }));

    return {
      place,
      direction,
      date,
      weekdayName,
      departureTimeSec,
      cellLatStep: graph.cellLatStep,
      cellLngStep: graph.cellLngStep,
      walkingModel: 'straight_line_approximate',
      walkingLabel: WALKING_LABEL,
      walkingAssumptions: WALKING_ASSUMPTIONS,
      dataStatus: 'no_timetable_for_date',
      dataStatusMessage: `No scheduled TfGM bus or Metrolink services are covered in the imported timetable for ${date}.`,
      feedDate: archive.feedDate,
      timetableStartDate: archive.timetableStartDate,
      timetableEndDate: archive.timetableEndDate,
      computeMs: Math.round(performance.now() - tStart),
      summary: {
        totalCells: cells.length,
        walkableCells: 0,
        within15Cells: 0,
        within30Cells: 0,
        within45Cells: 0,
        within60Cells: 0,
        within90Cells: 0,
        unreachableCells: 0,
        missingDataCells: cells.length,
        activeTripsInWindow: 0,
        activeStopsInWindow: 0,
        outsideOldhamStopsUsed: 0,
      },
      cells,
    };
  }

  let activeTripsInWindow = 0;
  let activeStopsInWindow = 0;
  let outsideOldhamStopsUsed = 0;
  const cells: AccessHeatmapCell[] = new Array(graph.gridCells.length);

  if (direction === 'getting_home') {
    const res = runForwardRaptor(graph, dailyTrips, place.lat, place.lng, departureTimeSec);
    activeTripsInWindow = res.activeTrips.length;
    outsideOldhamStopsUsed = res.outsideOldhamStopsReached;
    for (let i = 0; i < res.bestArrAtStop.length; i++) {
      if (res.bestArrAtStop[i] < INF) activeStopsInWindow += 1;
    }

    for (let cIdx = 0; cIdx < graph.gridCells.length; cIdx++) {
      const cell = graph.gridCells[cIdx];
      const directDist = approxDistM(place.lat, place.lng, cell.lat, cell.lng);
      const directWalk = approxWalkSec(directDist);

      let bestTransitSec = INF;
      let bestTransitLegs = 0;

      for (let k = 0; k < cell.nearbyStops.length; k++) {
        const ns = cell.nearbyStops[k];
        const stopArr = res.bestArrAtStop[ns.stopIdx];
        if (stopArr >= INF) continue;
        const round = res.bestRoundAtStop[ns.stopIdx];
        if (round <= 0) continue; // round 0 is walk-only from place to stop
        const total = stopArr + ns.walkSec - departureTimeSec;
        if (total <= MAX_JOURNEY_SEC && total < bestTransitSec) {
          bestTransitSec = total;
          bestTransitLegs = round;
        }
      }

      const canDirectWalk = directWalk <= MAX_DIRECT_WALK_SEC;
      let finalSec = -1;
      let walkOnly = false;
      let transitLegs = 0;

      if (canDirectWalk && (bestTransitSec >= INF || directWalk <= bestTransitSec)) {
        finalSec = directWalk;
        walkOnly = true;
        transitLegs = 0;
      } else if (bestTransitSec <= MAX_JOURNEY_SEC) {
        finalSec = bestTransitSec;
        walkOnly = false;
        transitLegs = bestTransitLegs;
      }

      cells[cIdx] = {
        id: cell.id,
        lat: cell.lat,
        lng: cell.lng,
        wardCode: cell.wardCode,
        wardName: cell.wardName,
        district: cell.district,
        totalSec: finalSec,
        band: classifyTravelTimeBand(finalSec, walkOnly, false),
        walkOnly,
        transitLegs,
      };
    }
  } else {
    // "Getting there": Backward Profile CSA (all cells departing at departureTimeSec -> place)
    const res = runBackwardProfileCsa(graph, dailyTrips, place.lat, place.lng, departureTimeSec);
    activeTripsInWindow = res.activeTrips.length;
    outsideOldhamStopsUsed = res.outsideOldhamStopsUsed;
    for (let i = 0; i < res.boardProfiles.length; i++) {
      if (res.boardProfiles[i].length > 0) activeStopsInWindow += 1;
    }

    for (let cIdx = 0; cIdx < graph.gridCells.length; cIdx++) {
      const cell = graph.gridCells[cIdx];
      const directDist = approxDistM(cell.lat, cell.lng, place.lat, place.lng);
      const directWalk = approxWalkSec(directDist);

      let bestTransitSec = INF;
      let bestTransitLegs = 0;

      for (let k = 0; k < cell.nearbyStops.length; k++) {
        const ns = cell.nearbyStops[k];
        const prof = res.boardProfiles[ns.stopIdx];
        if (prof.length === 0) continue;
        const ready = departureTimeSec + ns.walkSec;
        const entry = lookupProfileEarliest(prof, ready);
        if (!entry) continue;
        const total = entry.arrAtPlace - departureTimeSec;
        if (total <= MAX_JOURNEY_SEC && total < bestTransitSec) {
          bestTransitSec = total;
          bestTransitLegs = entry.legsCount;
        }
      }

      const canDirectWalk = directWalk <= MAX_DIRECT_WALK_SEC;
      let finalSec = -1;
      let walkOnly = false;
      let transitLegs = 0;

      if (canDirectWalk && (bestTransitSec >= INF || directWalk <= bestTransitSec)) {
        finalSec = directWalk;
        walkOnly = true;
        transitLegs = 0;
      } else if (bestTransitSec <= MAX_JOURNEY_SEC) {
        finalSec = bestTransitSec;
        walkOnly = false;
        transitLegs = bestTransitLegs;
      }

      cells[cIdx] = {
        id: cell.id,
        lat: cell.lat,
        lng: cell.lng,
        wardCode: cell.wardCode,
        wardName: cell.wardName,
        district: cell.district,
        totalSec: finalSec,
        band: classifyTravelTimeBand(finalSec, walkOnly, false),
        walkOnly,
        transitLegs,
      };
    }
  }

  let walkableCells = 0;
  let within15Cells = 0;
  let within30Cells = 0;
  let within45Cells = 0;
  let within60Cells = 0;
  let within90Cells = 0;
  let unreachableCells = 0;

  for (const c of cells) {
    if (c.band === 'walkable') walkableCells += 1;
    else if (c.band === '0-15') within15Cells += 1;
    else if (c.band === '15-30') within30Cells += 1;
    else if (c.band === '30-45') within45Cells += 1;
    else if (c.band === '45-60') within60Cells += 1;
    else if (c.band === '60-90') within90Cells += 1;
    else unreachableCells += 1;
  }

  void maxArrSec;

  return {
    place,
    direction,
    date,
    weekdayName,
    departureTimeSec,
    cellLatStep: graph.cellLatStep,
    cellLngStep: graph.cellLngStep,
    walkingModel: 'straight_line_approximate',
    walkingLabel: WALKING_LABEL,
    walkingAssumptions: WALKING_ASSUMPTIONS,
    dataStatus: 'ok',
    dataStatusMessage: null,
    feedDate: archive.feedDate,
    timetableStartDate: archive.timetableStartDate,
    timetableEndDate: archive.timetableEndDate,
    computeMs: Math.round(performance.now() - tStart),
    summary: {
      totalCells: cells.length,
      walkableCells,
      within15Cells,
      within30Cells,
      within45Cells,
      within60Cells,
      within90Cells,
      unreachableCells,
      missingDataCells: 0,
      activeTripsInWindow,
      activeStopsInWindow,
      outsideOldhamStopsUsed,
    },
    cells,
  };
}

/**
 * Reconstructs the exact step-by-step multimodal journey breakdown for a clicked cell
 * (including first walk, wait, boarding stop, service numbers, transfers/changes, final walk,
 * and scheduled arrival time).
 */
export function computeCellJourneyBreakdown(params: {
  graph: TransitAccessGraph;
  dailyTrips: readonly DailySimulationTrip[];
  place: AccessPlaceOption;
  direction: AccessDirection;
  date: string;
  weekdayName: string;
  departureTimeSec: number;
  cellLat: number;
  cellLng: number;
}): AccessJourneyBreakdownResponse {
  const {
    graph,
    dailyTrips,
    place,
    direction,
    date,
    weekdayName,
    departureTimeSec,
    cellLat,
    cellLng,
  } = params;

  const ward = findOldhamWard(cellLat, cellLng);
  const nearestStopInfo = findNearestStop(graph, cellLat, cellLng);
  const directDist = approxDistM(cellLat, cellLng, place.lat, place.lng);
  const directWalkSec = approxWalkSec(directDist);
  const cellLabel = `${ward.wardName} (${cellLat.toFixed(4)}, ${cellLng.toFixed(4)})`;

  if (dailyTrips.length === 0) {
    return {
      cell: {
        lat: cellLat,
        lng: cellLng,
        wardCode: ward.wardCode,
        wardName: ward.wardName,
        district: ward.district,
      },
      place,
      direction,
      date,
      weekdayName,
      departureTimeSec,
      band: 'missing_data',
      totalSec: -1,
      arrivalSec: null,
      walkOnly: false,
      changesCount: 0,
      usesOutsideOldhamTransfer: false,
      walkingLabel: WALKING_LABEL,
      legs: [],
      transitAlternativeSec: null,
      unreachableReason: `No scheduled timetable data available for ${date}.`,
      nearestStopName: nearestStopInfo?.stop.name ?? null,
      nearestStopDistanceM: nearestStopInfo?.distM ?? null,
    };
  }

  const INF = 1e9;
  const cellNearbyStops = queryStopsNearPoint(graph, cellLat, cellLng, MAX_ACCESS_WALK_M);

  const transitLegs: JourneyLeg[] = [];
  let bestTransitTotalSec = INF;
  let bestTransitArrivalSec: number | null = null;
  let transitLegCount = 0;
  let usesOutsideOldhamTransfer = false;

  if (direction === 'getting_home') {
    const res = runForwardRaptor(graph, dailyTrips, place.lat, place.lng, departureTimeSec);

    let bestStopIdx = -1;
    let bestEgressDist = 0;
    let bestEgressWalk = 0;
    let bestRound = -1;

    for (const ns of cellNearbyStops) {
      const stopArr = res.bestArrAtStop[ns.stopIdx];
      const round = res.bestRoundAtStop[ns.stopIdx];
      if (stopArr >= INF || round <= 0) continue;
      const total = stopArr + ns.walkSec - departureTimeSec;
      if (total <= MAX_JOURNEY_SEC && total < bestTransitTotalSec) {
        bestTransitTotalSec = total;
        bestTransitArrivalSec = stopArr + ns.walkSec;
        bestStopIdx = ns.stopIdx;
        bestEgressDist = ns.distM;
        bestEgressWalk = ns.walkSec;
        bestRound = round;
      }
    }

    if (bestStopIdx !== -1 && bestRound > 0) {
      // Backtrack from (bestRound, bestStopIdx) back to round 0
      const chain: Array<{ stopIdx: number; label: ForwardLabel }> = [];
      let curRound = bestRound;
      let curStop = bestStopIdx;
      while (curRound >= 0 && curStop !== -1) {
        const lbl = res.labelsByRound[curRound][curStop];
        if (!lbl) break;
        chain.push({ stopIdx: curStop, label: lbl });
        if (lbl.kind === 'walk_origin') break;
        if (lbl.kind === 'footpath') {
          curStop = lbl.prevStopIdx;
          // stay in same round to pick up the transit arrival label
        } else {
          curStop = lbl.prevStopIdx;
          curRound -= 1;
        }
      }
      chain.reverse();

      let cursorSec = departureTimeSec;
      for (const step of chain) {
        const lbl = step.label;
        const stop = graph.stops[step.stopIdx];
        if (lbl.kind === 'walk_origin') {
          transitLegs.push({
            kind: 'walk',
            label: 'Walk to boarding stop',
            fromName: place.label,
            toName: stop.indicator ? `${stop.name} (${stop.indicator})` : stop.name,
            distanceMeters: lbl.walkDistM,
            durationSec: lbl.walkSec,
            startSec: departureTimeSec,
            endSec: departureTimeSec + lbl.walkSec,
            approximate: true,
          });
          cursorSec = departureTimeSec + lbl.walkSec;
        } else if (lbl.kind === 'footpath') {
          const prevStop = graph.stops[lbl.prevStopIdx];
          if (!prevStop.inOldham || !stop.inOldham) {
            usesOutsideOldhamTransfer = true;
          }
          transitLegs.push({
            kind: 'walk',
            label: 'Transfer walk between stops',
            fromName: prevStop.indicator ? `${prevStop.name} (${prevStop.indicator})` : prevStop.name,
            toName: stop.indicator ? `${stop.name} (${stop.indicator})` : stop.name,
            distanceMeters: lbl.walkDistM,
            durationSec: lbl.walkSec,
            startSec: cursorSec,
            endSec: cursorSec + lbl.walkSec,
            approximate: true,
          });
          cursorSec += lbl.walkSec;
        } else if (lbl.kind === 'transit') {
          const trip = res.activeTrips[lbl.tripIdx];
          const boardStop = graph.stops[lbl.prevStopIdx];
          const alightStop = stop;
          const boardDepSec = trip.depSec[lbl.boardStopSeq];
          const alightArrSec = trip.arrSec[lbl.alightStopSeq];
          if (boardDepSec > cursorSec) {
            transitLegs.push({
              kind: 'wait',
              label: transitLegCount === 0 ? 'Wait for departure' : 'Transfer wait',
              stopName: boardStop.indicator
                ? `${boardStop.name} (${boardStop.indicator})`
                : boardStop.name,
              durationSec: boardDepSec - cursorSec,
              startSec: cursorSec,
              endSec: boardDepSec,
            });
          }
          if (transitLegCount > 0 && !boardStop.inOldham) {
            usesOutsideOldhamTransfer = true;
          }
          transitLegs.push({
            kind: 'transit',
            mode: trip.mode as TransitMode,
            serviceId: trip.serviceId,
            serviceCode: trip.serviceCode,
            directionLabel: trip.directionLabel,
            destination: trip.destination,
            tripId: trip.tripId,
            variantId: trip.variantId,
            boardStopId: boardStop.stopId,
            boardStopName: boardStop.name,
            boardStopIndicator: boardStop.indicator,
            boardInOldham: boardStop.inOldham,
            alightStopId: alightStop.stopId,
            alightStopName: alightStop.name,
            alightStopIndicator: alightStop.indicator,
            alightInOldham: alightStop.inOldham,
            departureSec: boardDepSec,
            arrivalSec: alightArrSec,
            durationSec: Math.max(0, alightArrSec - boardDepSec),
            stopCount: Math.max(1, lbl.alightStopSeq - lbl.boardStopSeq),
          });
          transitLegCount += 1;
          cursorSec = alightArrSec;
        }
      }

      const finalStop = graph.stops[bestStopIdx];
      transitLegs.push({
        kind: 'walk',
        label: 'Final walk to destination',
        fromName: finalStop.indicator
          ? `${finalStop.name} (${finalStop.indicator})`
          : finalStop.name,
        toName: cellLabel,
        distanceMeters: bestEgressDist,
        durationSec: bestEgressWalk,
        startSec: cursorSec,
        endSec: cursorSec + bestEgressWalk,
        approximate: true,
      });
    }
  } else {
    // "Getting there": Backward Profile CSA from clicked cell -> place
    const res = runBackwardProfileCsa(graph, dailyTrips, place.lat, place.lng, departureTimeSec);

    let bestStartStopIdx = -1;
    let bestAccessDist = 0;
    let bestAccessWalk = 0;
    let bestFirstEntry: ProfileEntry | null = null;

    for (const ns of cellNearbyStops) {
      const prof = res.boardProfiles[ns.stopIdx];
      if (prof.length === 0) continue;
      const ready = departureTimeSec + ns.walkSec;
      const entry = lookupProfileEarliest(prof, ready);
      if (!entry) continue;
      const total = entry.arrAtPlace - departureTimeSec;
      if (total <= MAX_JOURNEY_SEC && total < bestTransitTotalSec) {
        bestTransitTotalSec = total;
        bestTransitArrivalSec = entry.arrAtPlace;
        bestStartStopIdx = ns.stopIdx;
        bestAccessDist = ns.distM;
        bestAccessWalk = ns.walkSec;
        bestFirstEntry = entry;
      }
    }

    if (bestStartStopIdx !== -1 && bestFirstEntry) {
      const startStop = graph.stops[bestStartStopIdx];
      transitLegs.push({
        kind: 'walk',
        label: 'Walk to boarding stop',
        fromName: cellLabel,
        toName: startStop.indicator ? `${startStop.name} (${startStop.indicator})` : startStop.name,
        distanceMeters: bestAccessDist,
        durationSec: bestAccessWalk,
        startSec: departureTimeSec,
        endSec: departureTimeSec + bestAccessWalk,
        approximate: true,
      });

      let cursorSec = departureTimeSec + bestAccessWalk;
      let curStopIdx = bestStartStopIdx;
      let curEntry: ProfileEntry | null = bestFirstEntry;
      let guard = 0;

      while (curEntry && guard < 4) {
        guard += 1;
        const trip = res.activeTrips[curEntry.tripIdx];
        const boardStop = graph.stops[curStopIdx];
        const alightStop = graph.stops[curEntry.alightStopIdx];
        const boardDepSec = trip.depSec[curEntry.boardSeq];
        const alightArrSec = trip.arrSec[curEntry.alightSeq];

        if (boardDepSec > cursorSec) {
          transitLegs.push({
            kind: 'wait',
            label: transitLegCount === 0 ? 'Wait for departure' : 'Transfer wait',
            stopName: boardStop.indicator
              ? `${boardStop.name} (${boardStop.indicator})`
              : boardStop.name,
            durationSec: boardDepSec - cursorSec,
            startSec: cursorSec,
            endSec: boardDepSec,
          });
        }

        if (transitLegCount > 0 && !boardStop.inOldham) {
          usesOutsideOldhamTransfer = true;
        }

        transitLegs.push({
          kind: 'transit',
          mode: trip.mode as TransitMode,
          serviceId: trip.serviceId,
          serviceCode: trip.serviceCode,
          directionLabel: trip.directionLabel,
          destination: trip.destination,
          tripId: trip.tripId,
          variantId: trip.variantId,
          boardStopId: boardStop.stopId,
          boardStopName: boardStop.name,
          boardStopIndicator: boardStop.indicator,
          boardInOldham: boardStop.inOldham,
          alightStopId: alightStop.stopId,
          alightStopName: alightStop.name,
          alightStopIndicator: alightStop.indicator,
          alightInOldham: alightStop.inOldham,
          departureSec: boardDepSec,
          arrivalSec: alightArrSec,
          durationSec: Math.max(0, alightArrSec - boardDepSec),
          stopCount: Math.max(1, curEntry.alightSeq - curEntry.boardSeq),
        });
        transitLegCount += 1;
        cursorSec = alightArrSec;

        if (curEntry.nextKind === 'walk_dest') {
          const finalWalkSec = res.destWalkSecByStop[curEntry.alightStopIdx];
          const finalWalkDist = res.destWalkDistByStop[curEntry.alightStopIdx];
          transitLegs.push({
            kind: 'walk',
            label: 'Final walk to destination',
            fromName: alightStop.indicator
              ? `${alightStop.name} (${alightStop.indicator})`
              : alightStop.name,
            toName: place.label,
            distanceMeters: finalWalkDist,
            durationSec: finalWalkSec,
            startSec: cursorSec,
            endSec: cursorSec + finalWalkSec,
            approximate: true,
          });
          break;
        }

        if (curEntry.nextKind === 'transfer_footpath') {
          const nextBoardStop = graph.stops[curEntry.transferWalkStopIdx];
          if (!alightStop.inOldham || !nextBoardStop.inOldham) {
            usesOutsideOldhamTransfer = true;
          }
          transitLegs.push({
            kind: 'walk',
            label: 'Transfer walk between stops',
            fromName: alightStop.indicator
              ? `${alightStop.name} (${alightStop.indicator})`
              : alightStop.name,
            toName: nextBoardStop.indicator
              ? `${nextBoardStop.name} (${nextBoardStop.indicator})`
              : nextBoardStop.name,
            distanceMeters: curEntry.transferWalkDistM,
            durationSec: curEntry.transferWalkSec,
            startSec: cursorSec,
            endSec: cursorSec + curEntry.transferWalkSec,
            approximate: true,
          });
          cursorSec += curEntry.transferWalkSec;
          curStopIdx = curEntry.transferWalkStopIdx;
          curEntry = res.boardProfiles[curStopIdx][curEntry.nextEntryIdx] ?? null;
        } else {
          if (!alightStop.inOldham) usesOutsideOldhamTransfer = true;
          curStopIdx = curEntry.alightStopIdx;
          curEntry = res.boardProfiles[curStopIdx][curEntry.nextEntryIdx] ?? null;
        }
      }
    }
  }

  const canDirectWalk = directWalkSec <= MAX_DIRECT_WALK_SEC;
  const hasTransit = bestTransitTotalSec <= MAX_JOURNEY_SEC;

  if (canDirectWalk && (!hasTransit || directWalkSec <= bestTransitTotalSec)) {
    return {
      cell: {
        lat: cellLat,
        lng: cellLng,
        wardCode: ward.wardCode,
        wardName: ward.wardName,
        district: ward.district,
      },
      place,
      direction,
      date,
      weekdayName,
      departureTimeSec,
      band: 'walkable',
      totalSec: directWalkSec,
      arrivalSec: departureTimeSec + directWalkSec,
      walkOnly: true,
      changesCount: 0,
      usesOutsideOldhamTransfer: false,
      walkingLabel: WALKING_LABEL,
      legs: [
        {
          kind: 'walk',
          label: 'Walk directly (quickest option)',
          fromName: direction === 'getting_home' ? place.label : cellLabel,
          toName: direction === 'getting_home' ? cellLabel : place.label,
          distanceMeters: Math.round(directDist),
          durationSec: directWalkSec,
          startSec: departureTimeSec,
          endSec: departureTimeSec + directWalkSec,
          approximate: true,
        },
      ],
      transitAlternativeSec: hasTransit ? bestTransitTotalSec : null,
      unreachableReason: null,
      nearestStopName: nearestStopInfo?.stop.name ?? null,
      nearestStopDistanceM: nearestStopInfo?.distM ?? null,
    };
  }

  if (hasTransit && bestTransitArrivalSec !== null) {
    return {
      cell: {
        lat: cellLat,
        lng: cellLng,
        wardCode: ward.wardCode,
        wardName: ward.wardName,
        district: ward.district,
      },
      place,
      direction,
      date,
      weekdayName,
      departureTimeSec,
      band: classifyTravelTimeBand(bestTransitTotalSec, false, false),
      totalSec: bestTransitTotalSec,
      arrivalSec: bestTransitArrivalSec,
      walkOnly: false,
      changesCount: Math.max(0, transitLegCount - 1),
      usesOutsideOldhamTransfer,
      walkingLabel: WALKING_LABEL,
      legs: transitLegs,
      transitAlternativeSec: null,
      unreachableReason: null,
      nearestStopName: nearestStopInfo?.stop.name ?? null,
      nearestStopDistanceM: nearestStopInfo?.distM ?? null,
    };
  }

  // Unreachable within 90 minutes
  let reason =
    'No scheduled bus or Metrolink journey completes within 90 minutes at this departure time.';
  if (cellNearbyStops.length === 0 && nearestStopInfo) {
    reason = `Nearest scheduled stop (${nearestStopInfo.stop.name}) is ${(
      nearestStopInfo.distM / 1000
    ).toFixed(2)} km away (beyond the ${(MAX_ACCESS_WALK_M / 1000).toFixed(
      1
    )} km stop-walk threshold).`;
  }

  return {
    cell: {
      lat: cellLat,
      lng: cellLng,
      wardCode: ward.wardCode,
      wardName: ward.wardName,
      district: ward.district,
    },
    place,
    direction,
    date,
    weekdayName,
    departureTimeSec,
    band: 'unreachable',
    totalSec: -1,
    arrivalSec: null,
    walkOnly: false,
    changesCount: 0,
    usesOutsideOldhamTransfer: false,
    walkingLabel: WALKING_LABEL,
    legs: [],
    transitAlternativeSec: null,
    unreachableReason: reason,
    nearestStopName: nearestStopInfo?.stop.name ?? null,
    nearestStopDistanceM: nearestStopInfo?.distM ?? null,
  };
}

/* =========================================================================
 * ACTIVITIES AND ACCESS: ROUND-TRIP SESSION ROUTING & ACCESS GAP MAP
 * ========================================================================= */

const TIMETABLE_ESTIMATE_DISCLAIMER =
  'Timetable-based estimates using scheduled TfGM bus & Metrolink timetables and approximate walking times (1.25× straight-line detour at 4.5 km/h). Actual journeys may differ due to traffic, cancellations, or street routing.';

const MISSING_PROVISION_CAVEAT =
  'Based on verified public records only. Missing listings do not mean no local provision exists — school clubs, faith/community groups, and unpublished sessions may not appear in council calendars.';

function formatYyyymmddIso(raw: string | null | undefined): string {
  if (!raw || raw.length !== 8) return raw ?? 'unknown';
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
}

function checkDateValidityReason(
  dateIso: string,
  archive: OldhamTransitScheduleArchive,
  dailyTripsCount: number
): string | null {
  const compact = dateIso.replace(/-/g, '');
  if (
    archive.timetableStartDate &&
    archive.timetableEndDate &&
    (compact < archive.timetableStartDate || compact > archive.timetableEndDate)
  ) {
    return `Selected date (${dateIso}) is outside the imported TfGM timetable validity period (${formatYyyymmddIso(
      archive.timetableStartDate
    )} to ${formatYyyymmddIso(archive.timetableEndDate)}).`;
  }
  if (dailyTripsCount === 0) {
    return `No scheduled TfGM bus or Metrolink trips are active in the imported timetable for ${dateIso}.`;
  }
  return null;
}

interface EvaluatedSessionSlot {
  outwardSec: Int32Array;
  outwardTravelSec: Int32Array;
  outwardLeaveSec: Int32Array;
  outwardArriveSec: Int32Array;
  outwardWalkOnly: Uint8Array;
  returnSec: Int32Array;
  returnArriveSec: Int32Array;
  returnWalkOnly: Uint8Array;
}

/**
 * Evaluates a single (venue, startSec, endSec) slot across all ~2,250 Oldham grid cells:
 * - Outward: arrive at venue <= startSec, leaving home within maxTravelSec of startSec.
 * - Return: depart venue >= endSec, arriving home within maxTravelSec of endSec.
 */
function evaluateSessionSlotAcrossGrid(
  graph: TransitAccessGraph,
  dailyTrips: readonly DailySimulationTrip[],
  lat: number,
  lng: number,
  startSec: number,
  endSec: number,
  maxTravelSec: number
): EvaluatedSessionSlot {
  const nCells = graph.gridCells.length;
  const outwardSec = new Int32Array(nCells).fill(-1);
  const outwardTravelSec = new Int32Array(nCells).fill(-1);
  const outwardLeaveSec = new Int32Array(nCells).fill(-1);
  const outwardArriveSec = new Int32Array(nCells).fill(-1);
  const outwardWalkOnly = new Uint8Array(nCells);
  const returnSec = new Int32Array(nCells).fill(-1);
  const returnArriveSec = new Int32Array(nCells).fill(-1);
  const returnWalkOnly = new Uint8Array(nCells);

  const INF = 1e9;
  const windowStartSec = Math.max(0, startSec - maxTravelSec);

  // 1. Outward: Backward Profile CSA over [startSec - maxTravelSec, startSec]
  const backRes = runBackwardProfileCsa(graph, dailyTrips, lat, lng, windowStartSec);
  // 2. Return: Forward RAPTOR departing at endSec
  const fwdRes = runForwardRaptor(graph, dailyTrips, lat, lng, endSec);

  for (let cIdx = 0; cIdx < nCells; cIdx++) {
    const cell = graph.gridCells[cIdx];
    const directDist = approxDistM(cell.lat, cell.lng, lat, lng);
    const directWalk = approxWalkSec(directDist);
    const canDirectWalk = directWalk <= MAX_DIRECT_WALK_SEC && directWalk <= maxTravelSec;

    // --- Outward: arrive <= startSec ---
    let bestOutElapsed = INF;
    let bestOutTravel = INF;
    let bestOutLeave = -1;
    let bestOutArr = -1;

    for (let k = 0; k < cell.nearbyStops.length; k++) {
      const ns = cell.nearbyStops[k];
      const prof = backRes.boardProfiles[ns.stopIdx];
      if (prof.length === 0) continue;

      for (let p = 0; p < prof.length; p++) {
        const entry = prof[p];
        if (entry.arrAtPlace > startSec) continue;
        const leaveSec = entry.depSec - ns.walkSec;
        if (leaveSec < windowStartSec) continue;
        const elapsedToStart = startSec - leaveSec;
        const travelDur = entry.arrAtPlace - leaveSec;
        if (elapsedToStart <= maxTravelSec) {
          if (
            elapsedToStart < bestOutElapsed ||
            (elapsedToStart === bestOutElapsed && travelDur < bestOutTravel)
          ) {
            bestOutElapsed = elapsedToStart;
            bestOutTravel = travelDur;
            bestOutLeave = leaveSec;
            bestOutArr = entry.arrAtPlace;
          }
        }
      }
    }

    if (canDirectWalk && (bestOutElapsed >= INF || directWalk <= bestOutElapsed)) {
      outwardSec[cIdx] = directWalk;
      outwardTravelSec[cIdx] = directWalk;
      outwardLeaveSec[cIdx] = startSec - directWalk;
      outwardArriveSec[cIdx] = startSec;
      outwardWalkOnly[cIdx] = 1;
    } else if (bestOutElapsed <= maxTravelSec) {
      outwardSec[cIdx] = bestOutElapsed;
      outwardTravelSec[cIdx] = bestOutTravel;
      outwardLeaveSec[cIdx] = bestOutLeave;
      outwardArriveSec[cIdx] = bestOutArr;
      outwardWalkOnly[cIdx] = 0;
    }

    // --- Return: depart >= endSec ---
    let bestRetSec = INF;
    for (let k = 0; k < cell.nearbyStops.length; k++) {
      const ns = cell.nearbyStops[k];
      const stopArr = fwdRes.bestArrAtStop[ns.stopIdx];
      if (stopArr >= INF) continue;
      if (fwdRes.bestRoundAtStop[ns.stopIdx] <= 0) continue;
      const total = stopArr + ns.walkSec - endSec;
      if (total <= maxTravelSec && total < bestRetSec) {
        bestRetSec = total;
      }
    }

    if (canDirectWalk && (bestRetSec >= INF || directWalk <= bestRetSec)) {
      returnSec[cIdx] = directWalk;
      returnArriveSec[cIdx] = endSec + directWalk;
      returnWalkOnly[cIdx] = 1;
    } else if (bestRetSec <= maxTravelSec) {
      returnSec[cIdx] = bestRetSec;
      returnArriveSec[cIdx] = endSec + bestRetSec;
      returnWalkOnly[cIdx] = 0;
    }
  }

  return {
    outwardSec,
    outwardTravelSec,
    outwardLeaveSec,
    outwardArriveSec,
    outwardWalkOnly,
    returnSec,
    returnArriveSec,
    returnWalkOnly,
  };
}

export function computeSessionRoundTripAccess(params: {
  graph: TransitAccessGraph;
  archive: OldhamTransitScheduleArchive;
  dailyTrips: readonly DailySimulationTrip[];
  session: RoutableSessionInput;
  date: string;
  weekdayName: string;
  maxTravelMin: number;
}): SessionRoundTripResponse {
  const tStart = performance.now();
  const { graph, archive, dailyTrips, session, date, weekdayName, maxTravelMin } = params;
  const maxTravelSec = Math.max(600, Math.min(MAX_JOURNEY_SEC, Math.round(maxTravelMin * 60)));

  const invalidReason =
    !Number.isFinite(session.lat) || !Number.isFinite(session.lng)
      ? 'Session venue does not have verified coordinates.'
      : session.endSec <= session.startSec
      ? 'Session start and end times are incomplete or invalid.'
      : checkDateValidityReason(date, archive, dailyTrips.length);

  if (invalidReason) {
    const cells: SessionRoundTripCell[] = graph.gridCells.map((cell) => ({
      id: cell.id,
      lat: cell.lat,
      lng: cell.lng,
      wardCode: cell.wardCode,
      wardName: cell.wardName,
      district: cell.district,
      status: 'insufficient_data',
      outwardSec: -1,
      outwardTravelSec: -1,
      outwardLeaveSec: null,
      outwardArriveSec: null,
      outwardWalkOnly: false,
      returnSec: -1,
      returnArriveSec: null,
      returnWalkOnly: false,
    }));
    return {
      session,
      date,
      weekdayName,
      maxTravelMin,
      cellLatStep: graph.cellLatStep,
      cellLngStep: graph.cellLngStep,
      dataStatus: 'not_calculated',
      notCalculatedReason: invalidReason,
      estimateDisclaimer: TIMETABLE_ESTIMATE_DISCLAIMER,
      walkingLabel: WALKING_LABEL,
      feedDate: archive.feedDate,
      timetableStartDate: archive.timetableStartDate,
      timetableEndDate: archive.timetableEndDate,
      computeMs: Math.round(performance.now() - tStart),
      summary: {
        totalCells: cells.length,
        bothDirectionsCells: 0,
        outwardOnlyCells: 0,
        returnOnlyCells: 0,
        unreachableCells: 0,
        insufficientDataCells: cells.length,
      },
      cells,
    };
  }

  const slot = evaluateSessionSlotAcrossGrid(
    graph,
    dailyTrips,
    session.lat,
    session.lng,
    session.startSec,
    session.endSec,
    maxTravelSec
  );

  let bothDirectionsCells = 0;
  let outwardOnlyCells = 0;
  let returnOnlyCells = 0;
  let unreachableCells = 0;

  const cells: SessionRoundTripCell[] = graph.gridCells.map((cell, idx) => {
    const outOk = slot.outwardSec[idx] >= 0;
    const retOk = slot.returnSec[idx] >= 0;
    let status: SessionRoundTripCellStatus = 'unreachable';
    if (outOk && retOk) {
      status = 'both_directions';
      bothDirectionsCells += 1;
    } else if (outOk) {
      status = 'outward_only';
      outwardOnlyCells += 1;
    } else if (retOk) {
      status = 'return_only';
      returnOnlyCells += 1;
    } else {
      unreachableCells += 1;
    }

    return {
      id: cell.id,
      lat: cell.lat,
      lng: cell.lng,
      wardCode: cell.wardCode,
      wardName: cell.wardName,
      district: cell.district,
      status,
      outwardSec: slot.outwardSec[idx],
      outwardTravelSec: slot.outwardTravelSec[idx],
      outwardLeaveSec: slot.outwardLeaveSec[idx] >= 0 ? slot.outwardLeaveSec[idx] : null,
      outwardArriveSec: slot.outwardArriveSec[idx] >= 0 ? slot.outwardArriveSec[idx] : null,
      outwardWalkOnly: slot.outwardWalkOnly[idx] === 1,
      returnSec: slot.returnSec[idx],
      returnArriveSec: slot.returnArriveSec[idx] >= 0 ? slot.returnArriveSec[idx] : null,
      returnWalkOnly: slot.returnWalkOnly[idx] === 1,
    };
  });

  return {
    session,
    date,
    weekdayName,
    maxTravelMin,
    cellLatStep: graph.cellLatStep,
    cellLngStep: graph.cellLngStep,
    dataStatus: 'ok',
    notCalculatedReason: null,
    estimateDisclaimer: TIMETABLE_ESTIMATE_DISCLAIMER,
    walkingLabel: WALKING_LABEL,
    feedDate: archive.feedDate,
    timetableStartDate: archive.timetableStartDate,
    timetableEndDate: archive.timetableEndDate,
    computeMs: Math.round(performance.now() - tStart),
    summary: {
      totalCells: cells.length,
      bothDirectionsCells,
      outwardOnlyCells,
      returnOnlyCells,
      unreachableCells,
      insufficientDataCells: 0,
    },
    cells,
  };
}

export function computeSessionCellJourneyBreakdown(params: {
  graph: TransitAccessGraph;
  archive: OldhamTransitScheduleArchive;
  dailyTrips: readonly DailySimulationTrip[];
  session: RoutableSessionInput;
  date: string;
  weekdayName: string;
  maxTravelMin: number;
  cellLat: number;
  cellLng: number;
}): SessionCellJourneyBreakdownResponse {
  const { graph, archive, dailyTrips, session, date, weekdayName, maxTravelMin, cellLat, cellLng } =
    params;
  const maxTravelSec = Math.max(600, Math.min(MAX_JOURNEY_SEC, Math.round(maxTravelMin * 60)));
  const ward = findOldhamWard(cellLat, cellLng);
  const cellLabel = `${ward.wardName} (${cellLat.toFixed(4)}, ${cellLng.toFixed(4)})`;

  const invalidReason = checkDateValidityReason(date, archive, dailyTrips.length);
  if (invalidReason) {
    const emptyDir: SessionDirectionJourney = {
      possible: false,
      totalSec: -1,
      travelDurationSec: -1,
      leaveSec: null,
      arriveSec: null,
      walkOnly: false,
      changesCount: 0,
      usesOutsideOldhamTransfer: false,
      legs: [],
      unavailableReason: invalidReason,
    };
    return {
      cell: {
        lat: cellLat,
        lng: cellLng,
        wardCode: ward.wardCode,
        wardName: ward.wardName,
        district: ward.district,
      },
      session,
      date,
      weekdayName,
      maxTravelMin,
      dataStatus: 'not_calculated',
      notCalculatedReason: invalidReason,
      overallStatus: 'insufficient_data',
      estimateDisclaimer: TIMETABLE_ESTIMATE_DISCLAIMER,
      walkingLabel: WALKING_LABEL,
      outward: emptyDir,
      returnJourney: emptyDir,
    };
  }

  const INF = 1e9;
  const directDist = approxDistM(cellLat, cellLng, session.lat, session.lng);
  const directWalkSec = approxWalkSec(directDist);
  const canDirectWalk = directWalkSec <= MAX_DIRECT_WALK_SEC && directWalkSec <= maxTravelSec;
  const cellNearbyStops = queryStopsNearPoint(graph, cellLat, cellLng, MAX_ACCESS_WALK_M);
  const nearestStopInfo = findNearestStop(graph, cellLat, cellLng);

  // ---------------- 1. OUTWARD (arrive at or before session.startSec) ----------------
  const windowStartSec = Math.max(0, session.startSec - maxTravelSec);
  const backRes = runBackwardProfileCsa(graph, dailyTrips, session.lat, session.lng, windowStartSec);

  let bestOutElapsed = INF;
  let bestOutTravel = INF;
  let bestOutLeave = -1;
  let bestOutArr = -1;
  let bestStartStopIdx = -1;
  let bestAccessDist = 0;
  let bestAccessWalk = 0;
  let bestFirstEntry: ProfileEntry | null = null;

  for (let k = 0; k < cellNearbyStops.length; k++) {
    const ns = cellNearbyStops[k];
    const prof = backRes.boardProfiles[ns.stopIdx];
    if (prof.length === 0) continue;

    for (let p = 0; p < prof.length; p++) {
      const entry = prof[p];
      if (entry.arrAtPlace > session.startSec) continue;
      const leaveSec = entry.depSec - ns.walkSec;
      if (leaveSec < windowStartSec) continue;
      const elapsedToStart = session.startSec - leaveSec;
      const travelDur = entry.arrAtPlace - leaveSec;
      if (
        elapsedToStart <= maxTravelSec &&
        (elapsedToStart < bestOutElapsed ||
          (elapsedToStart === bestOutElapsed && travelDur < bestOutTravel))
      ) {
        bestOutElapsed = elapsedToStart;
        bestOutTravel = travelDur;
        bestOutLeave = leaveSec;
        bestOutArr = entry.arrAtPlace;
        bestStartStopIdx = ns.stopIdx;
        bestAccessDist = ns.distM;
        bestAccessWalk = ns.walkSec;
        bestFirstEntry = entry;
      }
    }
  }

  let outward: SessionDirectionJourney;
  if (canDirectWalk && (bestOutElapsed >= INF || directWalkSec <= bestOutElapsed)) {
    const leaveSec = session.startSec - directWalkSec;
    outward = {
      possible: true,
      totalSec: directWalkSec,
      travelDurationSec: directWalkSec,
      leaveSec,
      arriveSec: session.startSec,
      walkOnly: true,
      changesCount: 0,
      usesOutsideOldhamTransfer: false,
      legs: [
        {
          kind: 'walk',
          label: 'Walk directly to venue (quickest option)',
          fromName: cellLabel,
          toName: session.venueName,
          distanceMeters: Math.round(directDist),
          durationSec: directWalkSec,
          startSec: leaveSec,
          endSec: session.startSec,
          approximate: true,
        },
      ],
      unavailableReason: null,
    };
  } else if (bestStartStopIdx !== -1 && bestFirstEntry && bestOutElapsed <= maxTravelSec) {
    const legs: JourneyLeg[] = [];
    const startStop = graph.stops[bestStartStopIdx];
    let transitLegCount = 0;
    let usesOutside = false;

    legs.push({
      kind: 'walk',
      label: 'Walk to boarding stop',
      fromName: cellLabel,
      toName: startStop.indicator ? `${startStop.name} (${startStop.indicator})` : startStop.name,
      distanceMeters: bestAccessDist,
      durationSec: bestAccessWalk,
      startSec: bestOutLeave,
      endSec: bestOutLeave + bestAccessWalk,
      approximate: true,
    });

    let cursorSec = bestOutLeave + bestAccessWalk;
    let curStopIdx = bestStartStopIdx;
    let curEntry: ProfileEntry | null = bestFirstEntry;
    let guard = 0;

    while (curEntry && guard < 4) {
      guard += 1;
      const trip = backRes.activeTrips[curEntry.tripIdx];
      const boardStop = graph.stops[curStopIdx];
      const alightStop = graph.stops[curEntry.alightStopIdx];
      const boardDepSec = trip.depSec[curEntry.boardSeq];
      const alightArrSec = trip.arrSec[curEntry.alightSeq];

      if (boardDepSec > cursorSec) {
        legs.push({
          kind: 'wait',
          label: transitLegCount === 0 ? 'Wait for departure' : 'Transfer wait',
          stopName: boardStop.indicator ? `${boardStop.name} (${boardStop.indicator})` : boardStop.name,
          durationSec: boardDepSec - cursorSec,
          startSec: cursorSec,
          endSec: boardDepSec,
        });
      }
      if (transitLegCount > 0 && !boardStop.inOldham) usesOutside = true;

      legs.push({
        kind: 'transit',
        mode: trip.mode as TransitMode,
        serviceId: trip.serviceId,
        serviceCode: trip.serviceCode,
        directionLabel: trip.directionLabel,
        destination: trip.destination,
        tripId: trip.tripId,
        variantId: trip.variantId,
        boardStopId: boardStop.stopId,
        boardStopName: boardStop.name,
        boardStopIndicator: boardStop.indicator,
        boardInOldham: boardStop.inOldham,
        alightStopId: alightStop.stopId,
        alightStopName: alightStop.name,
        alightStopIndicator: alightStop.indicator,
        alightInOldham: alightStop.inOldham,
        departureSec: boardDepSec,
        arrivalSec: alightArrSec,
        durationSec: Math.max(0, alightArrSec - boardDepSec),
        stopCount: Math.max(1, curEntry.alightSeq - curEntry.boardSeq),
      });
      transitLegCount += 1;
      cursorSec = alightArrSec;

      if (curEntry.nextKind === 'walk_dest') {
        const finalWalkSec = backRes.destWalkSecByStop[curEntry.alightStopIdx];
        const finalWalkDist = backRes.destWalkDistByStop[curEntry.alightStopIdx];
        legs.push({
          kind: 'walk',
          label: 'Walk to activity venue',
          fromName: alightStop.indicator ? `${alightStop.name} (${alightStop.indicator})` : alightStop.name,
          toName: session.venueName,
          distanceMeters: finalWalkDist,
          durationSec: finalWalkSec,
          startSec: cursorSec,
          endSec: cursorSec + finalWalkSec,
          approximate: true,
        });
        cursorSec += finalWalkSec;
        break;
      }

      if (curEntry.nextKind === 'transfer_footpath') {
        const nextBoardStop = graph.stops[curEntry.transferWalkStopIdx];
        if (!alightStop.inOldham || !nextBoardStop.inOldham) usesOutside = true;
        legs.push({
          kind: 'walk',
          label: 'Transfer walk between stops',
          fromName: alightStop.indicator ? `${alightStop.name} (${alightStop.indicator})` : alightStop.name,
          toName: nextBoardStop.indicator
            ? `${nextBoardStop.name} (${nextBoardStop.indicator})`
            : nextBoardStop.name,
          distanceMeters: curEntry.transferWalkDistM,
          durationSec: curEntry.transferWalkSec,
          startSec: cursorSec,
          endSec: cursorSec + curEntry.transferWalkSec,
          approximate: true,
        });
        cursorSec += curEntry.transferWalkSec;
        curStopIdx = curEntry.transferWalkStopIdx;
        curEntry = backRes.boardProfiles[curStopIdx][curEntry.nextEntryIdx] ?? null;
      } else {
        if (!alightStop.inOldham) usesOutside = true;
        curStopIdx = curEntry.alightStopIdx;
        curEntry = backRes.boardProfiles[curStopIdx][curEntry.nextEntryIdx] ?? null;
      }
    }

    if (session.startSec > cursorSec) {
      legs.push({
        kind: 'wait',
        label: 'Arrive early before session starts',
        stopName: session.venueName,
        durationSec: session.startSec - cursorSec,
        startSec: cursorSec,
        endSec: session.startSec,
      });
    }

    outward = {
      possible: true,
      totalSec: bestOutElapsed,
      travelDurationSec: bestOutTravel,
      leaveSec: bestOutLeave,
      arriveSec: bestOutArr,
      walkOnly: false,
      changesCount: Math.max(0, transitLegCount - 1),
      usesOutsideOldhamTransfer: usesOutside,
      legs,
      unavailableReason: null,
    };
  } else {
    const reason =
      cellNearbyStops.length === 0 && nearestStopInfo
        ? `Nearest stop (${nearestStopInfo.stop.name}) is ${(nearestStopInfo.distM / 1000).toFixed(
            2
          )} km away (beyond the 1.1 km walk threshold).`
        : `No scheduled public transport journey arrives before session start within the ${maxTravelMin}-minute limit.`;
    outward = {
      possible: false,
      totalSec: -1,
      travelDurationSec: -1,
      leaveSec: null,
      arriveSec: null,
      walkOnly: false,
      changesCount: 0,
      usesOutsideOldhamTransfer: false,
      legs: [],
      unavailableReason: reason,
    };
  }

  // ---------------- 2. RETURN (depart at or after session.endSec) ----------------
  const returnPlace: AccessPlaceOption = {
    id: `venue:${session.venueId}`,
    label: session.venueName,
    subtitle: session.activityName,
    kind: 'youth_venue',
    lat: session.lat,
    lng: session.lng,
  };
  const retBreakdown = computeCellJourneyBreakdown({
    graph,
    dailyTrips,
    place: returnPlace,
    direction: 'getting_home',
    date,
    weekdayName,
    departureTimeSec: session.endSec,
    cellLat,
    cellLng,
  });

  let returnJourney: SessionDirectionJourney;
  if (retBreakdown.totalSec >= 0 && retBreakdown.totalSec <= maxTravelSec) {
    returnJourney = {
      possible: true,
      totalSec: retBreakdown.totalSec,
      travelDurationSec: retBreakdown.totalSec,
      leaveSec: session.endSec,
      arriveSec: retBreakdown.arrivalSec,
      walkOnly: retBreakdown.walkOnly,
      changesCount: retBreakdown.changesCount,
      usesOutsideOldhamTransfer: retBreakdown.usesOutsideOldhamTransfer,
      legs: retBreakdown.legs,
      unavailableReason: null,
    };
  } else {
    const reason =
      retBreakdown.totalSec > maxTravelSec
        ? `Earliest return journey after session finish takes ${Math.round(
            retBreakdown.totalSec / 60
          )} min (exceeds the ${maxTravelMin}-minute limit).`
        : retBreakdown.unreachableReason ??
          `No scheduled return bus or Metrolink service found after session finish within ${maxTravelMin} min.`;
    returnJourney = {
      possible: false,
      totalSec: -1,
      travelDurationSec: -1,
      leaveSec: null,
      arriveSec: null,
      walkOnly: false,
      changesCount: 0,
      usesOutsideOldhamTransfer: false,
      legs: [],
      unavailableReason: reason,
    };
  }

  let overallStatus: SessionRoundTripCellStatus = 'unreachable';
  if (outward.possible && returnJourney.possible) overallStatus = 'both_directions';
  else if (outward.possible) overallStatus = 'outward_only';
  else if (returnJourney.possible) overallStatus = 'return_only';

  return {
    cell: {
      lat: cellLat,
      lng: cellLng,
      wardCode: ward.wardCode,
      wardName: ward.wardName,
      district: ward.district,
    },
    session,
    date,
    weekdayName,
    maxTravelMin,
    dataStatus: 'ok',
    notCalculatedReason: null,
    overallStatus,
    estimateDisclaimer: TIMETABLE_ESTIMATE_DISCLAIMER,
    walkingLabel: WALKING_LABEL,
    outward,
    returnJourney,
  };
}

export function computeActivityGapMap(params: {
  graph: TransitAccessGraph;
  archive: OldhamTransitScheduleArchive;
  dailyTrips: readonly DailySimulationTrip[];
  sessions: readonly RoutableSessionInput[];
  unconfirmedMatchingCount: number;
  date: string;
  weekdayName: string;
  maxTravelMin: number;
}): ActivityGapMapResponse {
  const tStart = performance.now();
  const {
    graph,
    archive,
    dailyTrips,
    sessions,
    unconfirmedMatchingCount,
    date,
    weekdayName,
    maxTravelMin,
  } = params;
  const maxTravelSec = Math.max(600, Math.min(MAX_JOURNEY_SEC, Math.round(maxTravelMin * 60)));

  const buildWardSummary = (cells: readonly ActivityGapMapCell[]): ActivityGapWardSummary[] => {
    const map = new Map<string, ActivityGapWardSummary>();
    for (const c of cells) {
      let row = map.get(c.wardCode);
      if (!row) {
        row = {
          wardCode: c.wardCode,
          wardName: c.wardName,
          district: c.district,
          totalCells: 0,
          bothDirectionsCells: 0,
          outwardOnlyCells: 0,
          noMatchingCells: 0,
          insufficientDataCells: 0,
          pctBothDirections: 0,
          pctOutwardOnly: 0,
        };
        map.set(c.wardCode, row);
      }
      row.totalCells += 1;
      if (c.status === 'both_directions') row.bothDirectionsCells += 1;
      else if (c.status === 'outward_only') row.outwardOnlyCells += 1;
      else if (c.status === 'no_matching_session') row.noMatchingCells += 1;
      else row.insufficientDataCells += 1;
    }
    const list = Array.from(map.values());
    for (const row of list) {
      row.pctBothDirections =
        row.totalCells > 0 ? Math.round((row.bothDirectionsCells / row.totalCells) * 100) : 0;
      row.pctOutwardOnly =
        row.totalCells > 0 ? Math.round((row.outwardOnlyCells / row.totalCells) * 100) : 0;
    }
    return list.sort((a, b) => a.pctBothDirections - b.pctBothDirections || a.wardName.localeCompare(b.wardName));
  };

  // Check timetable validity first
  const invalidReason = checkDateValidityReason(date, archive, dailyTrips.length);
  if (invalidReason) {
    const cells: ActivityGapMapCell[] = graph.gridCells.map((cell) => ({
      id: cell.id,
      lat: cell.lat,
      lng: cell.lng,
      wardCode: cell.wardCode,
      wardName: cell.wardName,
      district: cell.district,
      status: 'insufficient_data',
      bestOccurrenceId: null,
      bestActivityName: null,
      bestVenueName: null,
      bestSessionStartSec: null,
      bestSessionEndSec: null,
      bestOutwardSec: -1,
      bestReturnSec: -1,
      reachableBothCount: 0,
      reachableOutwardOnlyCount: 0,
    }));
    return {
      date,
      weekdayName,
      maxTravelMin,
      evaluatedSessionsCount: 0,
      unconfirmedMatchingCount,
      cellLatStep: graph.cellLatStep,
      cellLngStep: graph.cellLngStep,
      dataStatus: 'not_calculated',
      notCalculatedReason: invalidReason,
      missingProvisionCaveat: MISSING_PROVISION_CAVEAT,
      estimateDisclaimer: TIMETABLE_ESTIMATE_DISCLAIMER,
      walkingLabel: WALKING_LABEL,
      feedDate: archive.feedDate,
      timetableStartDate: archive.timetableStartDate,
      timetableEndDate: archive.timetableEndDate,
      computeMs: Math.round(performance.now() - tStart),
      summary: {
        totalCells: cells.length,
        bothDirectionsCells: 0,
        outwardOnlyCells: 0,
        noMatchingCells: 0,
        insufficientDataCells: cells.length,
      },
      wardSummary: buildWardSummary(cells),
      cells,
    };
  }

  // Handle zero routable verified sessions on this date/filter
  if (sessions.length === 0) {
    const isInsufficientBecauseOnlyUnconfirmed = unconfirmedMatchingCount > 0;
    const cellStatus: ActivityGapCellStatus = isInsufficientBecauseOnlyUnconfirmed
      ? 'insufficient_data'
      : 'no_matching_session';
    const cells: ActivityGapMapCell[] = graph.gridCells.map((cell) => ({
      id: cell.id,
      lat: cell.lat,
      lng: cell.lng,
      wardCode: cell.wardCode,
      wardName: cell.wardName,
      district: cell.district,
      status: cellStatus,
      bestOccurrenceId: null,
      bestActivityName: null,
      bestVenueName: null,
      bestSessionStartSec: null,
      bestSessionEndSec: null,
      bestOutwardSec: -1,
      bestReturnSec: -1,
      reachableBothCount: 0,
      reachableOutwardOnlyCount: 0,
    }));
    return {
      date,
      weekdayName,
      maxTravelMin,
      evaluatedSessionsCount: 0,
      unconfirmedMatchingCount,
      cellLatStep: graph.cellLatStep,
      cellLngStep: graph.cellLngStep,
      dataStatus: isInsufficientBecauseOnlyUnconfirmed ? 'not_calculated' : 'no_matching_sessions',
      notCalculatedReason: isInsufficientBecauseOnlyUnconfirmed
        ? `No confirmed timed sessions match these filters on ${date}; ${unconfirmedMatchingCount} matching activity record(s) have unconfirmed schedules or withheld venues.`
        : null,
      missingProvisionCaveat: MISSING_PROVISION_CAVEAT,
      estimateDisclaimer: TIMETABLE_ESTIMATE_DISCLAIMER,
      walkingLabel: WALKING_LABEL,
      feedDate: archive.feedDate,
      timetableStartDate: archive.timetableStartDate,
      timetableEndDate: archive.timetableEndDate,
      computeMs: Math.round(performance.now() - tStart),
      summary: {
        totalCells: cells.length,
        bothDirectionsCells: 0,
        outwardOnlyCells: 0,
        noMatchingCells: cellStatus === 'no_matching_session' ? cells.length : 0,
        insufficientDataCells: cellStatus === 'insufficient_data' ? cells.length : 0,
      },
      wardSummary: buildWardSummary(cells),
      cells,
    };
  }

  // Deduplicate routing computations by (lat, lng, startSec, endSec)
  const slotCache = new Map<string, EvaluatedSessionSlot>();
  const evaluatedSessions: Array<{ session: RoutableSessionInput; slot: EvaluatedSessionSlot }> = [];

  for (const s of sessions) {
    const key = `${s.lat.toFixed(5)}:${s.lng.toFixed(5)}:${s.startSec}:${s.endSec}`;
    let slot = slotCache.get(key);
    if (!slot) {
      slot = evaluateSessionSlotAcrossGrid(
        graph,
        dailyTrips,
        s.lat,
        s.lng,
        s.startSec,
        s.endSec,
        maxTravelSec
      );
      slotCache.set(key, slot);
    }
    evaluatedSessions.push({ session: s, slot });
  }

  const INF = 1e9;
  let bothDirectionsCells = 0;
  let outwardOnlyCells = 0;
  let noMatchingCells = 0;

  const cells: ActivityGapMapCell[] = graph.gridCells.map((cell, cIdx) => {
    let bestBothScore = INF;
    let bestBothSession: RoutableSessionInput | null = null;
    let bestBothOut = -1;
    let bestBothRet = -1;
    let reachableBothCount = 0;

    let bestOutOnlySec = INF;
    let bestOutOnlySession: RoutableSessionInput | null = null;
    let reachableOutwardOnlyCount = 0;

    for (let i = 0; i < evaluatedSessions.length; i++) {
      const { session, slot } = evaluatedSessions[i];
      const outS = slot.outwardSec[cIdx];
      const retS = slot.returnSec[cIdx];
      if (outS >= 0 && retS >= 0) {
        reachableBothCount += 1;
        const score = outS + retS;
        if (score < bestBothScore) {
          bestBothScore = score;
          bestBothSession = session;
          bestBothOut = outS;
          bestBothRet = retS;
        }
      } else if (outS >= 0) {
        reachableOutwardOnlyCount += 1;
        if (outS < bestOutOnlySec) {
          bestOutOnlySec = outS;
          bestOutOnlySession = session;
        }
      }
    }

    if (bestBothSession) {
      bothDirectionsCells += 1;
      return {
        id: cell.id,
        lat: cell.lat,
        lng: cell.lng,
        wardCode: cell.wardCode,
        wardName: cell.wardName,
        district: cell.district,
        status: 'both_directions',
        bestOccurrenceId: bestBothSession.occurrenceId,
        bestActivityName: bestBothSession.activityName,
        bestVenueName: bestBothSession.venueName,
        bestSessionStartSec: bestBothSession.startSec,
        bestSessionEndSec: bestBothSession.endSec,
        bestOutwardSec: bestBothOut,
        bestReturnSec: bestBothRet,
        reachableBothCount,
        reachableOutwardOnlyCount,
      };
    }

    if (bestOutOnlySession) {
      outwardOnlyCells += 1;
      return {
        id: cell.id,
        lat: cell.lat,
        lng: cell.lng,
        wardCode: cell.wardCode,
        wardName: cell.wardName,
        district: cell.district,
        status: 'outward_only',
        bestOccurrenceId: bestOutOnlySession.occurrenceId,
        bestActivityName: bestOutOnlySession.activityName,
        bestVenueName: bestOutOnlySession.venueName,
        bestSessionStartSec: bestOutOnlySession.startSec,
        bestSessionEndSec: bestOutOnlySession.endSec,
        bestOutwardSec: bestOutOnlySec,
        bestReturnSec: -1,
        reachableBothCount: 0,
        reachableOutwardOnlyCount,
      };
    }

    noMatchingCells += 1;
    return {
      id: cell.id,
      lat: cell.lat,
      lng: cell.lng,
      wardCode: cell.wardCode,
      wardName: cell.wardName,
      district: cell.district,
      status: 'no_matching_session',
      bestOccurrenceId: null,
      bestActivityName: null,
      bestVenueName: null,
      bestSessionStartSec: null,
      bestSessionEndSec: null,
      bestOutwardSec: -1,
      bestReturnSec: -1,
      reachableBothCount: 0,
      reachableOutwardOnlyCount: 0,
    };
  });

  return {
    date,
    weekdayName,
    maxTravelMin,
    evaluatedSessionsCount: sessions.length,
    unconfirmedMatchingCount,
    cellLatStep: graph.cellLatStep,
    cellLngStep: graph.cellLngStep,
    dataStatus: 'ok',
    notCalculatedReason: null,
    missingProvisionCaveat: MISSING_PROVISION_CAVEAT,
    estimateDisclaimer: TIMETABLE_ESTIMATE_DISCLAIMER,
    walkingLabel: WALKING_LABEL,
    feedDate: archive.feedDate,
    timetableStartDate: archive.timetableStartDate,
    timetableEndDate: archive.timetableEndDate,
    computeMs: Math.round(performance.now() - tStart),
    summary: {
      totalCells: cells.length,
      bothDirectionsCells,
      outwardOnlyCells,
      noMatchingCells,
      insufficientDataCells: 0,
    },
    wardSummary: buildWardSummary(cells),
    cells,
  };
}

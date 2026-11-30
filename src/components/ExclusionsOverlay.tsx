import React, { useEffect, useMemo, useRef } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  OLDHAM_BOUNDARY_RING,
  OLDHAM_BOUNDS,
  type LatLngPoint,
} from '../data/oldhamBoundary';
import { EDUCATION_PLACES, type EducationPlaceRecord } from '../data/educationPlacesData';
import {
  getSchoolExclusionsForPeriod,
  type EducationPackBundle,
  type ExclusionsPeriodId,
  type SchoolExclusionsMetrics,
} from '../lib/educationPackTypes';
import { MapOverlayMarker } from './MapOverlayMarker';

export type ExclusionsHeatmapMetric =
  | 'suspensions'
  | 'suspensions_rate'
  | 'pupils_one_plus_susp'
  | 'perm_exclusions';

export type ExclusionsHeatmapRadius = 500 | 800 | 1200;

export const EXCLUSIONS_HEATMAP_METRIC_OPTIONS: readonly {
  id: ExclusionsHeatmapMetric;
  shortLabel: string;
  title: string;
  description: string;
}[] = [
  {
    id: 'suspensions',
    shortLabel: 'Suspensions',
    title: 'Suspension events',
    description: 'Weighted by total suspension events at each school',
  },
  {
    id: 'suspensions_rate',
    shortLabel: 'Susp. rate %',
    title: 'Suspension rate (%)',
    description: 'Weighted by published suspension rate per 100 pupils',
  },
  {
    id: 'pupils_one_plus_susp',
    shortLabel: '1+ susp. pupils',
    title: 'Pupils with 1+ suspension',
    description: 'Weighted by pupil enrolments with at least one suspension',
  },
  {
    id: 'perm_exclusions',
    shortLabel: 'Perm. excl.',
    title: 'Permanent exclusions',
    description: 'Weighted by permanent exclusions at each school',
  },
] as const;

export const EXCLUSIONS_HEATMAP_RADIUS_OPTIONS: readonly {
  meters: ExclusionsHeatmapRadius;
  shortLabel: string;
}[] = [
  { meters: 500, shortLabel: '500 m' },
  { meters: 800, shortLabel: '800 m' },
  { meters: 1200, shortLabel: '1.2 km' },
] as const;

export const EXCLUSIONS_HEATMAP_GRADIENT_CSS =
  'linear-gradient(90deg, rgba(254,243,199,0.75) 0%, #fbbf24 22%, #f97316 48%, #e11d48 74%, #881337 92%, #4c0519 100%)';

export interface ExclusionRateBand {
  id: string;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  fill: string;
  stroke: string;
}

export const EXCLUSIONS_RATE_BANDS: readonly ExclusionRateBand[] = [
  {
    id: 'zero',
    label: '0% (zero suspensions)',
    shortLabel: '0%',
    min: 0,
    max: 0.0001,
    fill: '#0d9488',
    stroke: '#115e59',
  },
  {
    id: 'low',
    label: '0.1–4.9%',
    shortLabel: '0.1–4.9%',
    min: 0.0001,
    max: 5,
    fill: '#f59e0b',
    stroke: '#b45309',
  },
  {
    id: 'mod',
    label: '5.0–14.9%',
    shortLabel: '5–14.9%',
    min: 5,
    max: 15,
    fill: '#ea580c',
    stroke: '#9a3412',
  },
  {
    id: 'high',
    label: '15.0–29.9%',
    shortLabel: '15–29.9%',
    min: 15,
    max: 30,
    fill: '#dc2626',
    stroke: '#991b1b',
  },
  {
    id: 'very_high',
    label: '30%+ (incl. AP)',
    shortLabel: '30%+',
    min: 30,
    max: Infinity,
    fill: '#7f1d1d',
    stroke: '#450a0a',
  },
] as const;

export const EXCLUSIONS_UNAVAILABLE_BAND: ExclusionRateBand = {
  id: 'unavailable',
  label: 'Unavailable / suppressed',
  shortLabel: 'N/A',
  min: -1,
  max: -1,
  fill: '#94a3b8',
  stroke: '#475569',
};

export function getExclusionRateBand(ratePct: number | null | undefined): ExclusionRateBand {
  if (ratePct === null || ratePct === undefined || !Number.isFinite(ratePct)) {
    return EXCLUSIONS_UNAVAILABLE_BAND;
  }
  for (const band of EXCLUSIONS_RATE_BANDS) {
    if (ratePct >= band.min && ratePct < band.max) return band;
  }
  return EXCLUSIONS_RATE_BANDS[EXCLUSIONS_RATE_BANDS.length - 1];
}

export interface HoveredExclusionPinInfo {
  urn: string;
  schoolName: string;
  ward: string;
  phase: string;
  metrics: SchoolExclusionsMetrics;
}

export interface ExclusionsOverlayProps {
  visible: boolean;
  period: ExclusionsPeriodId;
  metric: ExclusionsHeatmapMetric;
  radiusMeters: ExclusionsHeatmapRadius;
  showSchoolDots: boolean;
  hasPolygonFillUnderneath: boolean;
  pack: EducationPackBundle | null;
  selectedUrn: string;
  hoveredUrn: string | null;
  onSelectUrn: (urn: string) => void;
  onHoverPin: (info: HoveredExclusionPinInfo | null) => void;
}

interface ExclusionHeatItem {
  site: EducationPlaceRecord;
  urn: string;
  position: LatLngPoint;
  metrics: SchoolExclusionsMetrics;
  band: ExclusionRateBand;
  metricValue: number;
  suspCount: number;
  permCount: number;
}

const EARTH_RADIUS_M = 6378137;
const MAX_HEATMAP_PIXEL_DIM = 1400;

interface RenderedHeatmapExtent {
  north: number;
  south: number;
  east: number;
  west: number;
  zoom: number;
}

/**
 * Precomputed 256-entry RGBA thermal colour ramp for Suspensions & exclusions:
 * Transparent -> Warm Amber -> Tangy Orange -> Vivid Rose-Crimson -> Deep Burgundy -> Aubergine.
 */
const EXCLUSIONS_HEAT_LUT = (() => {
  const lut = new Uint8ClampedArray(256 * 4);
  const stops: Array<{ t: number; r: number; g: number; b: number; a: number }> = [
    { t: 0.0, r: 254, g: 243, b: 199, a: 0 },
    { t: 0.14, r: 251, g: 191, b: 36, a: 118 },
    { t: 0.36, r: 249, g: 115, b: 22, a: 178 },
    { t: 0.62, r: 225, g: 29, b: 72, a: 218 },
    { t: 0.84, r: 136, g: 19, b: 55, a: 236 },
    { t: 1.0, r: 76, g: 5, b: 25, a: 245 },
  ];

  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let lo = stops[0];
    let hi = stops[stops.length - 1];
    for (let s = 0; s < stops.length - 1; s++) {
      if (t >= stops[s].t && t <= stops[s + 1].t) {
        lo = stops[s];
        hi = stops[s + 1];
        break;
      }
    }
    const span = hi.t - lo.t || 1;
    const f = Math.max(0, Math.min(1, (t - lo.t) / span));
    lut[i * 4] = Math.round(lo.r + (hi.r - lo.r) * f);
    lut[i * 4 + 1] = Math.round(lo.g + (hi.g - lo.g) * f);
    lut[i * 4 + 2] = Math.round(lo.b + (hi.b - lo.b) * f);
    lut[i * 4 + 3] = Math.round(lo.a + (hi.a - lo.a) * f);
  }
  return lut;
})();

function extractMetricValue(
  metrics: SchoolExclusionsMetrics,
  metric: ExclusionsHeatmapMetric
): number {
  if (metric === 'suspensions_rate') {
    return Math.max(0, metrics.suspensionsRate.value ?? 0);
  }
  if (metric === 'pupils_one_plus_susp') {
    return Math.max(0, metrics.pupilsOnePlusSusp.value ?? 0);
  }
  if (metric === 'perm_exclusions') {
    return Math.max(0, metrics.permExclusions.value ?? 0);
  }
  return Math.max(0, metrics.suspensions.value ?? 0);
}

/**
 * Calibrated point intensity per measure and reporting period so both full-year
 * and single-autumn-term periods show clear hotspot contrast across Oldham.
 */
function computeExclusionIntensity(
  value: number,
  metric: ExclusionsHeatmapMetric,
  period: ExclusionsPeriodId
): number {
  if (value <= 0) return 0;
  const isFullYear = period === 'full_2024_25';
  let refScale: number;
  let exponent: number;

  if (metric === 'suspensions') {
    refScale = isFullYear ? 320 : 125;
    exponent = 0.62;
  } else if (metric === 'suspensions_rate') {
    refScale = isFullYear ? 38 : 16;
    exponent = 0.66;
  } else if (metric === 'pupils_one_plus_susp') {
    refScale = isFullYear ? 130 : 68;
    exponent = 0.65;
  } else {
    // perm_exclusions
    refScale = isFullYear ? 6 : 3;
    exponent = 0.72;
  }

  const normalized = Math.min(1, Math.pow(value / refScale, exponent));
  return Math.max(0.18, Math.min(0.95, 0.18 + 0.77 * normalized));
}

/**
 * Renders a smooth, borough-clipped Canvas 2D Gaussian-kernel heat map for
 * DfE school-level Suspensions and permanent exclusions ("By school attended"),
 * paired with optional compact clickable school dots so users can inspect
 * individual schools right from any hotspot.
 */
export const ExclusionsOverlay: React.FC<ExclusionsOverlayProps> = ({
  visible,
  period,
  metric,
  radiusMeters,
  showSchoolDots,
  hasPolygonFillUnderneath,
  pack,
  selectedUrn,
  hoveredUrn,
  onSelectUrn,
  onHoverPin,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  const items = useMemo<ExclusionHeatItem[]>(() => {
    if (!visible || !pack) return [];
    const out: ExclusionHeatItem[] = [];
    const seenUrns = new Set<string>();

    for (const site of EDUCATION_PLACES) {
      if (!site.urn) continue;
      const urn = site.urn.trim();
      if (seenUrns.has(urn)) continue;
      const schoolPack = pack.schoolsByUrn[urn];
      const metrics = getSchoolExclusionsForPeriod(schoolPack, period);
      if (!metrics) continue;
      seenUrns.add(urn);
      const band = getExclusionRateBand(metrics.suspensionsRate.value);
      out.push({
        site,
        urn,
        position: site.position,
        metrics,
        band,
        metricValue: extractMetricValue(metrics, metric),
        suspCount: metrics.suspensions.value ?? 0,
        permCount: metrics.permExclusions.value ?? 0,
      });
    }

    return out.sort((a, b) => a.metricValue - b.metricValue || a.permCount - b.permCount);
  }, [visible, pack, period, metric]);

  const propsRef = useRef({
    visible,
    items,
    period,
    metric,
    radiusMeters,
    selectedUrn,
    hoveredUrn,
    hasPolygonFillUnderneath,
  });
  propsRef.current = {
    visible,
    items,
    period,
    metric,
    radiusMeters,
    selectedUrn,
    hoveredUrn,
    hasPolygonFillUnderneath,
  };

  const overlayRef = useRef<google.maps.OverlayView | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;

    let canvas: HTMLCanvasElement | null = null;
    let heatCanvas: HTMLCanvasElement | null = null;
    let renderedExtent: RenderedHeatmapExtent | null = null;
    let rafId: number | null = null;

    class ExclusionsHeatmapCanvasOverlay extends google.maps.OverlayView {
      onAdd() {
        const el = document.createElement('canvas');
        el.style.position = 'absolute';
        el.style.pointerEvents = 'none';
        el.style.willChange = 'transform';
        el.setAttribute('aria-hidden', 'true');
        canvas = el;

        const panes = this.getPanes();
        panes?.overlayLayer.appendChild(el);
      }

      draw() {
        if (!canvas) return;
        const {
          visible: isVisible,
          items: activeItems,
          period: activePeriod,
          metric: activeMetric,
          radiusMeters: radiusM,
          selectedUrn: selUrn,
          hoveredUrn: hovUrn,
          hasPolygonFillUnderneath: hasUnderFill,
        } = propsRef.current;

        if (!isVisible || activeItems.length === 0) {
          canvas.style.display = 'none';
          renderedExtent = null;
          return;
        }

        const projection = this.getProjection();
        const mapBounds = map.getBounds();
        const currentZoom = map.getZoom();
        if (!projection || !mapBounds || typeof currentZoom !== 'number') {
          return;
        }

        const ne = mapBounds.getNorthEast();
        const sw = mapBounds.getSouthWest();
        const padLat = (ne.lat() - sw.lat()) * 0.28;
        const padLng = (ne.lng() - sw.lng()) * 0.28;

        const north = Math.min(OLDHAM_BOUNDS.north + 0.006, ne.lat() + padLat);
        const south = Math.max(OLDHAM_BOUNDS.south - 0.006, sw.lat() - padLat);
        const east = Math.min(OLDHAM_BOUNDS.east + 0.01, ne.lng() + padLng);
        const west = Math.max(OLDHAM_BOUNDS.west - 0.01, sw.lng() - padLng);

        if (north <= south || east <= west) {
          canvas.style.display = 'none';
          renderedExtent = null;
          return;
        }

        const topLeftPx = projection.fromLatLngToDivPixel(
          new google.maps.LatLng(north, west)
        );
        const bottomRightPx = projection.fromLatLngToDivPixel(
          new google.maps.LatLng(south, east)
        );
        if (!topLeftPx || !bottomRightPx) return;

        const cssWidth = Math.ceil(bottomRightPx.x - topLeftPx.x);
        const cssHeight = Math.ceil(bottomRightPx.y - topLeftPx.y);
        if (cssWidth <= 2 || cssHeight <= 2) {
          canvas.style.display = 'none';
          renderedExtent = null;
          return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const maxSide = Math.max(cssWidth, cssHeight);
        const renderScale =
          maxSide * dpr > MAX_HEATMAP_PIXEL_DIM
            ? MAX_HEATMAP_PIXEL_DIM / maxSide
            : dpr;

        const pixelW = Math.max(1, Math.round(cssWidth * renderScale));
        const pixelH = Math.max(1, Math.round(cssHeight * renderScale));

        canvas.style.display = 'block';
        canvas.style.left = `${topLeftPx.x}px`;
        canvas.style.top = `${topLeftPx.y}px`;
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;

        if (canvas.width !== pixelW || canvas.height !== pixelH) {
          canvas.width = pixelW;
          canvas.height = pixelH;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, pixelW, pixelH);

        // Compute Web Mercator pixels per meter at Oldham's latitude
        const refLat = 53.545;
        const refLng = -2.11;
        const dLatDeg = (radiusM / EARTH_RADIUS_M) * (180 / Math.PI);
        const refCenterPx = projection.fromLatLngToDivPixel(
          new google.maps.LatLng(refLat, refLng)
        );
        const refNorthPx = projection.fromLatLngToDivPixel(
          new google.maps.LatLng(refLat + dLatDeg, refLng)
        );
        if (!refCenterPx || !refNorthPx) return;

        const rawRadiusPx = Math.abs(refCenterPx.y - refNorthPx.y);
        const radiusPx = Math.max(20, rawRadiusPx);
        if (!Number.isFinite(radiusPx)) return;

        // Pre-project Oldham borough clip ring
        const clipPoints: Array<{ x: number; y: number }> = [];
        for (const pt of OLDHAM_BOUNDARY_RING) {
          const px = projection.fromLatLngToDivPixel(
            new google.maps.LatLng(pt.lat, pt.lng)
          );
          if (px) {
            clipPoints.push({
              x: px.x - topLeftPx.x,
              y: px.y - topLeftPx.y,
            });
          }
        }

        const projectedPoints: Array<{
          urn: string;
          x: number;
          y: number;
          intensity: number;
          isSelected: boolean;
          isHovered: boolean;
        }> = [];

        const cullMargin = radiusPx + 20;
        for (const item of activeItems) {
          const px = projection.fromLatLngToDivPixel(
            new google.maps.LatLng(item.position.lat, item.position.lng)
          );
          if (!px) continue;
          const lx = px.x - topLeftPx.x;
          const ly = px.y - topLeftPx.y;
          if (
            lx < -cullMargin ||
            lx > cssWidth + cullMargin ||
            ly < -cullMargin ||
            ly > cssHeight + cullMargin
          ) {
            continue;
          }
          projectedPoints.push({
            urn: item.urn,
            x: lx,
            y: ly,
            intensity: computeExclusionIntensity(item.metricValue, activeMetric, activePeriod),
            isSelected: selUrn !== '' && selUrn === item.urn,
            isHovered: hovUrn !== null && hovUrn === item.urn,
          });
        }

        if (projectedPoints.length === 0) {
          renderedExtent = { north, south, east, west, zoom: currentZoom };
          return;
        }

        // Stage 1: Accumulate Gaussian radial kernels on offscreen heat canvas
        const heatScale = Math.min(renderScale, 0.75);
        const heatW = Math.max(2, Math.round(cssWidth * heatScale));
        const heatH = Math.max(2, Math.round(cssHeight * heatScale));

        if (!heatCanvas) {
          heatCanvas = document.createElement('canvas');
        }
        if (heatCanvas.width !== heatW || heatCanvas.height !== heatH) {
          heatCanvas.width = heatW;
          heatCanvas.height = heatH;
        }
        const hctx = heatCanvas.getContext('2d', { willReadFrequently: true });
        if (!hctx) return;

        hctx.setTransform(1, 0, 0, 1, 0, 0);
        hctx.clearRect(0, 0, heatW, heatH);

        const hRadius = Math.max(9, radiusPx * heatScale);
        for (const p of projectedPoints) {
          if (p.intensity <= 0) continue;
          const hx = p.x * heatScale;
          const hy = p.y * heatScale;
          const grad = hctx.createRadialGradient(hx, hy, 0, hx, hy, hRadius);
          grad.addColorStop(0, `rgba(0, 0, 0, ${p.intensity.toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(0, 0, 0, ${(p.intensity * 0.52).toFixed(3)})`);
          grad.addColorStop(0.78, `rgba(0, 0, 0, ${(p.intensity * 0.14).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          hctx.fillStyle = grad;
          hctx.beginPath();
          hctx.arc(hx, hy, hRadius, 0, Math.PI * 2);
          hctx.fill();
        }

        // Map accumulated alpha through 256-entry thermal LUT
        const imgData = hctx.getImageData(0, 0, heatW, heatH);
        const data = imgData.data;
        const alphaBoost = hasUnderFill ? 0.88 : 1.0;

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 8) {
            data[i + 3] = 0;
            continue;
          }
          const lutIdx = a * 4;
          data[i] = EXCLUSIONS_HEAT_LUT[lutIdx];
          data[i + 1] = EXCLUSIONS_HEAT_LUT[lutIdx + 1];
          data[i + 2] = EXCLUSIONS_HEAT_LUT[lutIdx + 2];
          data[i + 3] = Math.round(EXCLUSIONS_HEAT_LUT[lutIdx + 3] * alphaBoost);
        }
        hctx.putImageData(imgData, 0, 0);

        // Stage 2: Composite onto main canvas strictly clipped to Oldham boundary
        ctx.save();
        ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
        if (clipPoints.length >= 3) {
          ctx.beginPath();
          ctx.moveTo(clipPoints[0].x, clipPoints[0].y);
          for (let i = 1; i < clipPoints.length; i++) {
            ctx.lineTo(clipPoints[i].x, clipPoints[i].y);
          }
          ctx.closePath();
          ctx.clip();
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(heatCanvas, 0, 0, cssWidth, cssHeight);

        // Crisp focus halo around selected or hovered school
        for (const p of projectedPoints) {
          if (!p.isSelected && !p.isHovered) continue;
          const haloR = p.isSelected ? 12 : 10;
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.2;
          if (!p.isSelected) {
            ctx.setLineDash([4, 3]);
          }
          ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
        renderedExtent = { north, south, east, west, zoom: currentZoom };
      }

      onRemove() {
        if (canvas && canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
        canvas = null;
        heatCanvas = null;
        renderedExtent = null;
      }
    }

    const overlay = new ExclusionsHeatmapCanvasOverlay();
    overlay.setMap(map);
    overlayRef.current = overlay;

    const scheduleDraw = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        overlay.draw();
      });
    };

    const idleListener = map.addListener('idle', scheduleDraw);
    const zoomListener = map.addListener('zoom_changed', scheduleDraw);
    const boundsListener = map.addListener('bounds_changed', () => {
      if (!propsRef.current.visible) return;
      if (!renderedExtent) {
        scheduleDraw();
        return;
      }
      const b = map.getBounds();
      const z = map.getZoom();
      if (!b || typeof z !== 'number') return;
      if (Math.abs(z - renderedExtent.zoom) > 0.01) {
        scheduleDraw();
        return;
      }
      const ne = b.getNorthEast();
      const sw = b.getSouthWest();
      const needsNorth =
        ne.lat() > renderedExtent.north && renderedExtent.north < OLDHAM_BOUNDS.north + 0.005;
      const needsSouth =
        sw.lat() < renderedExtent.south && renderedExtent.south > OLDHAM_BOUNDS.south - 0.005;
      const needsEast =
        ne.lng() > renderedExtent.east && renderedExtent.east < OLDHAM_BOUNDS.east + 0.009;
      const needsWest =
        sw.lng() < renderedExtent.west && renderedExtent.west > OLDHAM_BOUNDS.west - 0.009;

      if (needsNorth || needsSouth || needsEast || needsWest) {
        scheduleDraw();
      }
    });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      idleListener.remove();
      zoomListener.remove();
      boundsListener.remove();
      overlay.setMap(null);
      overlayRef.current = null;
    };
  }, [map, mapsLib]);

  useEffect(() => {
    overlayRef.current?.draw();
  }, [
    visible,
    items,
    period,
    metric,
    radiusMeters,
    selectedUrn,
    hoveredUrn,
    hasPolygonFillUnderneath,
  ]);

  if (!visible || !showSchoolDots || items.length === 0) return null;

  return (
    <>
      {items.map((item) => {
        const isSelected = selectedUrn === item.urn;
        const hasPerm = item.permCount > 0;
        const isZeroOnActive = item.metricValue <= 0;

        // Compact anchor dots so the heat map surface stays clean and legible
        const sizePx = isSelected
          ? 13
          : hasPerm
            ? 11
            : item.metricValue > 0
              ? 9
              : 6;

        const zIndex = isSelected ? 75 : hasPerm ? 62 : item.metricValue > 0 ? 54 : 46;

        return (
          <MapOverlayMarker
            key={`excl-dot-${period}-${item.urn}`}
            position={item.position}
            zIndex={zIndex}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectUrn(isSelected ? '' : item.urn);
              }}
              onMouseEnter={() =>
                onHoverPin({
                  urn: item.urn,
                  schoolName: item.site.name,
                  ward: item.site.ward,
                  phase: item.metrics.phase,
                  metrics: item.metrics,
                })
              }
              onMouseLeave={() => onHoverPin(null)}
              aria-label={`${item.site.name}: ${item.metrics.suspensions.raw || 'Unavailable'} suspensions, ${item.metrics.permExclusions.raw || 'Unavailable'} permanent exclusions (${item.metrics.period})`}
              className={`pointer-events-auto relative flex items-center justify-center rounded-full shadow-xs transition-transform hover:scale-135 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer ${
                isSelected ? 'scale-125 ring-2 ring-slate-950 ring-offset-1' : ''
              }`}
              style={{
                width: `${sizePx}px`,
                height: `${sizePx}px`,
                backgroundColor: isZeroOnActive ? 'rgba(15,118,110,0.65)' : '#881337',
                border: hasPerm
                  ? '2px solid #0f172a'
                  : '1.5px solid rgba(255,255,255,0.92)',
              }}
            >
              {hasPerm && (
                <span
                  title={`${item.permCount} permanent exclusion${item.permCount === 1 ? '' : 's'}`}
                  className="absolute -right-1.5 -top-1.5 flex h-3 min-w-[12px] items-center justify-center rounded-full border border-white bg-slate-950 px-0.5 font-mono text-[7.5px] font-bold leading-none text-white tabular-nums shadow-xs"
                >
                  {item.permCount}
                </span>
              )}
            </button>
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

import React, { useEffect, useRef } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  OLDHAM_BOUNDARY_RING,
  OLDHAM_BOUNDS,
  type LatLngPoint,
} from '../data/oldhamBoundary';
import type { EducationCategory, EducationPlaceRecord } from '../data/educationPlacesData';
import {
  getHeadcountsForSite,
  isApproximateHeadcountRow,
  isProviderWideHeadcountRow,
  type EducationHeadcountMetric,
} from '../data/educationHeadcountsData';

export type PupilsHeatmapMetric =
  | 'pupils_on_roll'
  | 'published_capacity'
  | 'rolls_and_colleges';

export type PupilsHeatmapRadius = 500 | 800 | 1200;

export const PUPILS_HEATMAP_METRIC_OPTIONS: readonly {
  id: PupilsHeatmapMetric;
  shortLabel: string;
  title: string;
  periodNote: string;
}[] = [
  {
    id: 'pupils_on_roll',
    shortLabel: 'School rolls',
    title: 'Pupils on roll',
    periodNote: 'January 2026 school census (116 schools)',
  },
  {
    id: 'published_capacity',
    shortLabel: 'Capacity',
    title: 'Published capacity',
    periodNote: 'November 2026 DfE register extract (128 sites)',
  },
  {
    id: 'rolls_and_colleges',
    shortLabel: 'Rolls + colleges',
    title: 'School rolls & college figures',
    periodNote: 'Jan 2026 school rolls, Oct 2025 Sixth Form roll & 2024/25 approx. Oldham College enrolments',
  },
] as const;

export const PUPILS_HEATMAP_RADIUS_OPTIONS: readonly {
  meters: PupilsHeatmapRadius;
  shortLabel: string;
}[] = [
  { meters: 500, shortLabel: '500 m' },
  { meters: 800, shortLabel: '800 m' },
  { meters: 1200, shortLabel: '1.2 km' },
] as const;

export interface PupilsHeatmapPoint {
  siteId: string;
  positionKey: string;
  name: string;
  category: EducationCategory;
  ward: string;
  wardCode: string;
  position: LatLngPoint;
  value: number;
  metric: EducationHeadcountMetric;
  isApproximate: boolean;
  isProviderWide: boolean;
  period: string;
  asAtDate: string | null;
  sourceUrl: string;
}

/**
 * Extracts one weighted heatmap point per filtered education record for the active measure.
 * Keeps distinct institutional metrics explicit and never silently invents missing numbers.
 */
export function buildPupilsHeatmapPoints(
  records: readonly EducationPlaceRecord[],
  metricMode: PupilsHeatmapMetric
): PupilsHeatmapPoint[] {
  const points: PupilsHeatmapPoint[] = [];

  for (const rec of records) {
    const rows = getHeadcountsForSite(rec.siteId);
    if (rows.length === 0) continue;

    let chosen = null;
    if (metricMode === 'pupils_on_roll') {
      chosen = rows.find((r) => r.metric === 'pupils_on_roll') ?? null;
    } else if (metricMode === 'published_capacity') {
      chosen = rows.find((r) => r.metric === 'published_capacity') ?? null;
    } else {
      chosen =
        rows.find((r) => r.metric === 'pupils_on_roll') ??
        rows.find((r) => r.metric === 'students_on_roll') ??
        rows.find((r) => r.metric === 'annual_student_enrolments') ??
        null;
    }

    if (!chosen || chosen.value <= 0) continue;

    points.push({
      siteId: rec.siteId,
      positionKey: rec.coordKey,
      name: rec.name,
      category: rec.category,
      ward: rec.ward,
      wardCode: rec.wardCode,
      position: rec.position,
      value: chosen.value,
      metric: chosen.metric,
      isApproximate: isApproximateHeadcountRow(chosen),
      isProviderWide: isProviderWideHeadcountRow(chosen),
      period: chosen.period,
      asAtDate: chosen.asAtDate,
      sourceUrl: chosen.sourceUrl,
    });
  }

  points.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  return points;
}

export interface PupilsHeatmapOverlayProps {
  visible: boolean;
  points: readonly PupilsHeatmapPoint[];
  metricMode: PupilsHeatmapMetric;
  radiusMeters: PupilsHeatmapRadius;
  selectedPositionKey: string;
  hoveredPositionKey: string | null;
  showSiteDots: boolean;
  hasPolygonFillUnderneath: boolean;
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
 * Precomputed 256-entry RGBA thermal colour ramp:
 * Transparent -> Warm Gold -> Amber Orange -> Vermilion Red -> Deep Crimson -> Ruby Plum.
 */
const HEATMAP_COLOR_LUT = (() => {
  const lut = new Uint8ClampedArray(256 * 4);
  const stops: Array<{ t: number; r: number; g: number; b: number; a: number }> = [
    { t: 0.0, r: 254, g: 240, b: 138, a: 0 },
    { t: 0.14, r: 253, g: 224, b: 71, a: 112 },
    { t: 0.36, r: 251, g: 146, b: 60, a: 174 },
    { t: 0.62, r: 239, g: 68, b: 68, a: 212 },
    { t: 0.84, r: 185, g: 28, b: 28, a: 232 },
    { t: 1.0, r: 107, g: 15, b: 26, a: 242 },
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

function computePointIntensity(value: number, metricMode: PupilsHeatmapMetric): number {
  const refScale =
    metricMode === 'published_capacity'
      ? 2200
      : metricMode === 'rolls_and_colleges'
        ? 1800
        : 1450;
  const exponent = metricMode === 'published_capacity' ? 0.68 : 0.72;
  const normalized = Math.min(1, Math.pow(Math.max(0, value) / refScale, exponent));
  return Math.max(0.14, Math.min(0.92, 0.14 + 0.78 * normalized));
}

/**
 * Renders a smooth, borough-clipped Canvas 2D Gaussian-kernel heat map weighted by
 * published institutional headcounts/capacity over Oldham's education places.
 * Uses Google Maps OverlayView on `overlayLayer` (zero deprecated HeatmapLayer APIs).
 */
export const PupilsHeatmapOverlay: React.FC<PupilsHeatmapOverlayProps> = ({
  visible,
  points,
  metricMode,
  radiusMeters,
  selectedPositionKey,
  hoveredPositionKey,
  showSiteDots,
  hasPolygonFillUnderneath,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  const propsRef = useRef({
    visible,
    points,
    metricMode,
    radiusMeters,
    selectedPositionKey,
    hoveredPositionKey,
    showSiteDots,
    hasPolygonFillUnderneath,
  });
  propsRef.current = {
    visible,
    points,
    metricMode,
    radiusMeters,
    selectedPositionKey,
    hoveredPositionKey,
    showSiteDots,
    hasPolygonFillUnderneath,
  };

  const overlayRef = useRef<google.maps.OverlayView | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;

    let canvas: HTMLCanvasElement | null = null;
    let heatCanvas: HTMLCanvasElement | null = null;
    let renderedExtent: RenderedHeatmapExtent | null = null;
    let rafId: number | null = null;

    class HeatmapCanvasOverlay extends google.maps.OverlayView {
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
          points: activePoints,
          metricMode: mode,
          radiusMeters: radiusM,
          selectedPositionKey: selectedKey,
          hoveredPositionKey: hoveredKey,
          showSiteDots: drawDots,
          hasPolygonFillUnderneath: hasUnderFill,
        } = propsRef.current;

        if (!isVisible || activePoints.length === 0) {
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
        // Clamp min visible kernel radius so zoomed-out borough overview stays rich & readable
        const radiusPx = Math.max(18, rawRadiusPx);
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

        // Pre-project weighted education sites
        const projectedPoints: Array<{
          key: string;
          x: number;
          y: number;
          intensity: number;
          value: number;
          isSelected: boolean;
          isHovered: boolean;
        }> = [];

        const cullMargin = radiusPx + 16;
        for (const pt of activePoints) {
          const px = projection.fromLatLngToDivPixel(
            new google.maps.LatLng(pt.position.lat, pt.position.lng)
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
            key: pt.positionKey,
            x: lx,
            y: ly,
            intensity: computePointIntensity(pt.value, mode),
            value: pt.value,
            isSelected: selectedKey !== '' && selectedKey === pt.positionKey,
            isHovered: hoveredKey !== null && hoveredKey === pt.positionKey,
          });
        }

        if (projectedPoints.length === 0) {
          renderedExtent = { north, south, east, west, zoom: currentZoom };
          return;
        }

        // Stage 1: Accumulate radial Gaussian density on an offscreen heat canvas (at 0.5x pixel res for speed & smoothness)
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

        const hRadius = Math.max(8, radiusPx * heatScale);
        for (const p of projectedPoints) {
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

        // Colorize accumulated alpha through 256-entry thermal LUT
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
          data[i] = HEATMAP_COLOR_LUT[lutIdx];
          data[i + 1] = HEATMAP_COLOR_LUT[lutIdx + 1];
          data[i + 2] = HEATMAP_COLOR_LUT[lutIdx + 2];
          data[i + 3] = Math.round(HEATMAP_COLOR_LUT[lutIdx + 3] * alphaBoost);
        }
        hctx.putImageData(imgData, 0, 0);

        // Stage 2: Composite colorized heat map onto main canvas clipped strictly to Oldham's boundary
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

        // Subtle site anchor dots when Education places pins are OFF so peaks tie directly to exact sites
        if (drawDots) {
          for (const p of projectedPoints) {
            const dotR = p.intensity > 0.72 ? 3.2 : p.intensity > 0.45 ? 2.6 : 2.1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
            ctx.fillStyle = '#7f1d1d';
            ctx.fill();
            ctx.lineWidth = 1.25;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.stroke();
          }
        }

        // Crisp halo highlight for hovered or selected site from the Pupils list or map pin
        for (const p of projectedPoints) {
          if (!p.isSelected && !p.isHovered) continue;
          const haloR = p.isSelected ? 11 : 9;
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
          ctx.strokeStyle = '#881337';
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

    const overlay = new HeatmapCanvasOverlay();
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
    points,
    metricMode,
    radiusMeters,
    selectedPositionKey,
    hoveredPositionKey,
    showSiteDots,
    hasPolygonFillUnderneath,
  ]);

  return null;
};

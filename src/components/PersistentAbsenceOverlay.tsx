import React, { useEffect, useMemo, useRef } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  OLDHAM_BOUNDARY_RING,
  OLDHAM_BOUNDS,
  type LatLngPoint,
} from '../data/oldhamBoundary';
import type {
  AttendancePeriodId,
  AttendancePhaseFilter,
  SchoolAttendanceRecord,
} from '../data/oldhamSchoolAttendanceData';
import {
  filterAttendanceRecords,
  getPersistentAbsencePinColor,
  type PersistentAbsenceHeatmapMetric,
  type PersistentAbsenceHeatmapRadius,
} from '../lib/schoolAttendanceMetrics';
import { MapOverlayMarker } from './MapOverlayMarker';

export const PERSISTENT_ABSENCE_HEATMAP_GRADIENT_CSS =
  'linear-gradient(90deg, rgba(254,243,199,0.75) 0%, #fbbf24 22%, #f97316 48%, #dc2626 74%, #991b1b 92%, #450a0a 100%)';

export interface HoveredPersistentAbsencePinInfo {
  record: SchoolAttendanceRecord;
}

export interface PersistentAbsenceOverlayProps {
  visible: boolean;
  period: AttendancePeriodId;
  phase: AttendancePhaseFilter;
  metric: PersistentAbsenceHeatmapMetric;
  radiusMeters: PersistentAbsenceHeatmapRadius;
  showSchoolDots: boolean;
  hasPolygonFillUnderneath: boolean;
  selectedUrn: string;
  hoveredUrn: string | null;
  onSelectUrn: (urn: string) => void;
  onHoverPin: (info: HoveredPersistentAbsencePinInfo | null) => void;
}

interface PersistentAbsenceHeatItem {
  record: SchoolAttendanceRecord;
  position: LatLngPoint;
  metricValue: number;
  pinColor: string;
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

const PERSISTENT_ABSENCE_HEAT_LUT = (() => {
  const lut = new Uint8ClampedArray(256 * 4);
  const stops: Array<{ t: number; r: number; g: number; b: number; a: number }> = [
    { t: 0.0, r: 254, g: 243, b: 199, a: 0 },
    { t: 0.14, r: 251, g: 191, b: 36, a: 118 },
    { t: 0.36, r: 249, g: 115, b: 22, a: 178 },
    { t: 0.62, r: 220, g: 38, b: 38, a: 218 },
    { t: 0.84, r: 153, g: 27, b: 27, a: 236 },
    { t: 1.0, r: 69, g: 10, b: 10, a: 245 },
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
  record: SchoolAttendanceRecord,
  metric: PersistentAbsenceHeatmapMetric
): number {
  if (metric === 'persistent_count') return Math.max(0, record.persistentEnrolments);
  if (metric === 'severe_rate') return Math.max(0, record.severeAbsencePct);
  if (metric === 'severe_count') return Math.max(0, record.severeEnrolments);
  return Math.max(0, record.persistentAbsencePct);
}

function computePersistentAbsenceIntensity(
  value: number,
  metric: PersistentAbsenceHeatmapMetric
): number {
  if (value <= 0) return 0;
  let refScale: number;
  let exponent: number;

  if (metric === 'persistent_rate') {
    refScale = 40;
    exponent = 0.72;
  } else if (metric === 'persistent_count') {
    refScale = 260;
    exponent = 0.65;
  } else if (metric === 'severe_rate') {
    refScale = 12;
    exponent = 0.68;
  } else {
    // severe_count
    refScale = 48;
    exponent = 0.68;
  }

  const normalized = Math.min(1, Math.pow(value / refScale, exponent));
  return Math.max(0.18, Math.min(0.95, 0.18 + 0.77 * normalized));
}

/**
 * Borough-clipped Canvas 2D Gaussian-kernel heat map for DfE school-level
 * Persistent (≥10%) and Severe (≥50%) absence across all 106 state-funded schools,
 * paired with clickable school hotspot dots.
 */
export const PersistentAbsenceOverlay: React.FC<PersistentAbsenceOverlayProps> = ({
  visible,
  period,
  phase,
  metric,
  radiusMeters,
  showSchoolDots,
  hasPolygonFillUnderneath,
  selectedUrn,
  hoveredUrn,
  onSelectUrn,
  onHoverPin,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  const items = useMemo<PersistentAbsenceHeatItem[]>(() => {
    if (!visible) return [];
    const records = filterAttendanceRecords(period, phase);
    return records
      .map((record) => ({
        record,
        position: { lat: record.lat, lng: record.lng },
        metricValue: extractMetricValue(record, metric),
        pinColor: getPersistentAbsencePinColor(record.persistentAbsencePct),
      }))
      .sort((a, b) => a.metricValue - b.metricValue || a.record.severeEnrolments - b.record.severeEnrolments);
  }, [visible, period, phase, metric]);

  const propsRef = useRef({
    visible,
    items,
    metric,
    radiusMeters,
    selectedUrn,
    hoveredUrn,
    hasPolygonFillUnderneath,
  });
  propsRef.current = {
    visible,
    items,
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

    class PersistentAbsenceHeatmapCanvasOverlay extends google.maps.OverlayView {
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
            urn: item.record.urn,
            x: lx,
            y: ly,
            intensity: computePersistentAbsenceIntensity(item.metricValue, activeMetric),
            isSelected: selUrn !== '' && selUrn === item.record.urn,
            isHovered: hovUrn !== null && hovUrn === item.record.urn,
          });
        }

        if (projectedPoints.length === 0) {
          renderedExtent = { north, south, east, west, zoom: currentZoom };
          return;
        }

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

        const imgData = hctx.getImageData(0, 0, heatW, heatH);
        const data = imgData.data;
        const alphaBoost = hasUnderFill ? 0.86 : 0.96;

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 8) {
            data[i + 3] = 0;
            continue;
          }
          const lutIdx = a * 4;
          data[i] = PERSISTENT_ABSENCE_HEAT_LUT[lutIdx];
          data[i + 1] = PERSISTENT_ABSENCE_HEAT_LUT[lutIdx + 1];
          data[i + 2] = PERSISTENT_ABSENCE_HEAT_LUT[lutIdx + 2];
          data[i + 3] = Math.round(PERSISTENT_ABSENCE_HEAT_LUT[lutIdx + 3] * alphaBoost);
        }
        hctx.putImageData(imgData, 0, 0);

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

    const overlay = new PersistentAbsenceHeatmapCanvasOverlay();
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
        const { record } = item;
        const isSelected = selectedUrn === record.urn;
        const hasHighSevere = record.severeAbsencePct >= 4.0 || record.severeEnrolments >= 15;
        const sizePx = isSelected
          ? 13
          : record.persistentAbsencePct >= 28
            ? 11
            : record.persistentAbsencePct >= 15
              ? 9
              : 7;

        const zIndex = isSelected
          ? 76
          : record.persistentAbsencePct >= 28
            ? 64
            : record.persistentAbsencePct >= 15
              ? 55
              : 48;

        return (
          <MapOverlayMarker
            key={`pa-dot-${period}-${record.urn}`}
            position={item.position}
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
              aria-label={`${record.schoolName}: ${record.persistentAbsencePct.toFixed(1)}% persistent absence (${record.persistentEnrolments} pupils), ${record.severeAbsencePct.toFixed(1)}% severe`}
              className={`pointer-events-auto relative flex items-center justify-center rounded-full shadow-xs transition-transform hover:scale-135 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer ${
                isSelected ? 'scale-125 ring-2 ring-slate-950 ring-offset-1' : ''
              }`}
              style={{
                width: `${sizePx}px`,
                height: `${sizePx}px`,
                backgroundColor: item.pinColor,
                border: hasHighSevere
                  ? '2px solid #0f172a'
                  : '1.5px solid rgba(255,255,255,0.92)',
              }}
            />
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

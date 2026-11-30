import React, { useEffect, useRef } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapOverlayMarker } from './MapOverlayMarker';
import {
  ACCESS_BAND_BY_ID,
  type AccessDirection,
  type AccessHeatmapCell,
  type AccessHeatmapResponse,
  type AccessPlaceOption,
} from '../lib/transitAccessTypes';

export interface PublicTransportAccessOverlayProps {
  visible: boolean;
  heatmap: AccessHeatmapResponse | null;
  place: AccessPlaceOption;
  direction: AccessDirection;
  pickPointMode: boolean;
  selectedCellId: number | null;
  hoveredCellId: number | null;
  onSelectCell: (cell: AccessHeatmapCell) => void;
  onHoverCell: (cell: AccessHeatmapCell | null) => void;
  onPickMapPoint: (lat: number, lng: number) => void;
}

const MAX_CANVAS_CSS_PX = 2400;

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Translucent Canvas 2D OverlayView rendering the 250 m Oldham Public transport access
 * travel-time heat map underneath pins and route polylines so youth venues, schools, and
 * transport lines remain completely readable.
 *
 * - Distinct diagonal-hatched teal style for Walkable cells
 * - Green (<=15m), Yellow (15-30m), Orange (30-45m), Red (45-60m), Deep Red (60-90m)
 * - Neutral grey for No journey found within 90 min
 * - Cross-hatched slate for Missing timetable / routing data
 */
export const PublicTransportAccessOverlay: React.FC<PublicTransportAccessOverlayProps> = ({
  visible,
  heatmap,
  place,
  direction,
  pickPointMode,
  selectedCellId,
  hoveredCellId,
  onSelectCell,
  onHoverCell,
  onPickMapPoint,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  const propsRef = useRef({
    visible,
    heatmap,
    pickPointMode,
    selectedCellId,
    hoveredCellId,
    onSelectCell,
    onHoverCell,
    onPickMapPoint,
  });
  propsRef.current = {
    visible,
    heatmap,
    pickPointMode,
    selectedCellId,
    hoveredCellId,
    onSelectCell,
    onHoverCell,
    onPickMapPoint,
  };

  const overlayRef = useRef<google.maps.OverlayView | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;

    let canvas: HTMLCanvasElement | null = null;
    let listeners: google.maps.MapsEventListener[] = [];

    // Offscreen hatch patterns for Walkable and Missing data
    const makeHatchPattern = (
      ctx: CanvasRenderingContext2D,
      bgRgba: string,
      strokeRgba: string,
      cross = false
    ): CanvasPattern | null => {
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 10;
      pCanvas.height = 10;
      const pCtx = pCanvas.getContext('2d');
      if (!pCtx) return null;
      pCtx.fillStyle = bgRgba;
      pCtx.fillRect(0, 0, 10, 10);
      pCtx.strokeStyle = strokeRgba;
      pCtx.lineWidth = 1.4;
      pCtx.beginPath();
      pCtx.moveTo(-2, 10);
      pCtx.lineTo(10, -2);
      pCtx.moveTo(0, 12);
      pCtx.lineTo(12, 0);
      if (cross) {
        pCtx.moveTo(-2, 0);
        pCtx.lineTo(10, 12);
        pCtx.moveTo(0, -2);
        pCtx.lineTo(12, 10);
      }
      pCtx.stroke();
      return ctx.createPattern(pCanvas, 'repeat');
    };

    const drawGrid = () => {
      const overlay = overlayRef.current;
      if (!overlay || !canvas) return;
      const projection = overlay.getProjection();
      const mapDiv = map.getDiv();
      if (!projection || !mapDiv) return;

      const {
        visible: isVisible,
        heatmap: data,
        selectedCellId: selId,
        hoveredCellId: hovId,
      } = propsRef.current;

      const width = Math.min(MAX_CANVAS_CSS_PX, Math.max(1, mapDiv.clientWidth));
      const height = Math.min(MAX_CANVAS_CSS_PX, Math.max(1, mapDiv.clientHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const bounds = map.getBounds();
      if (!bounds) return;
      const ne = bounds.getNorthEast();
      const sw = bounds.getSouthWest();
      const topLeft = projection.fromLatLngToDivPixel(
        new google.maps.LatLng(ne.lat(), sw.lng())
      );
      if (!topLeft) return;

      canvas.style.left = `${Math.round(topLeft.x)}px`;
      canvas.style.top = `${Math.round(topLeft.y)}px`;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!isVisible || !data || data.cells.length === 0) return;

      const walkablePattern = makeHatchPattern(
        ctx,
        'rgba(13, 148, 136, 0.36)',
        'rgba(15, 118, 110, 0.55)',
        false
      );
      const missingPattern = makeHatchPattern(
        ctx,
        'rgba(148, 163, 184, 0.28)',
        'rgba(100, 116, 139, 0.45)',
        true
      );

      const halfLat = data.cellLatStep * 0.5;
      const halfLng = data.cellLngStep * 0.5;

      let selectedRect: { x: number; y: number; w: number; h: number } | null = null;
      let hoveredRect: { x: number; y: number; w: number; h: number } | null = null;

      for (let i = 0; i < data.cells.length; i++) {
        const cell = data.cells[i];
        const nwPt = projection.fromLatLngToDivPixel(
          new google.maps.LatLng(cell.lat + halfLat, cell.lng - halfLng)
        );
        const sePt = projection.fromLatLngToDivPixel(
          new google.maps.LatLng(cell.lat - halfLat, cell.lng + halfLng)
        );
        if (!nwPt || !sePt) continue;

        const x = nwPt.x - topLeft.x;
        const y = nwPt.y - topLeft.y;
        const w = Math.max(2, sePt.x - nwPt.x);
        const h = Math.max(2, sePt.y - nwPt.y);

        if (x + w < -20 || x > width + 20 || y + h < -20 || y > height + 20) continue;

        const band = ACCESS_BAND_BY_ID[cell.band];
        if (cell.band === 'walkable' && walkablePattern) {
          ctx.fillStyle = walkablePattern;
        } else if (cell.band === 'missing_data' && missingPattern) {
          ctx.fillStyle = missingPattern;
        } else {
          const alpha =
            cell.band === 'unreachable'
              ? 0.40
              : cell.band === '60-90'
                ? 0.48
                : 0.45;
          ctx.fillStyle = hexToRgba(band.fillHex, alpha);
        }

        // Slight +0.4px bleed eliminates hairline gaps between adjacent grid cells
        ctx.fillRect(x, y, w + 0.4, h + 0.4);

        if (cell.id === selId) {
          selectedRect = { x, y, w, h };
        } else if (cell.id === hovId) {
          hoveredRect = { x, y, w, h };
        }
      }

      if (hoveredRect) {
        ctx.save();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(hoveredRect.x, hoveredRect.y, hoveredRect.w, hoveredRect.h);
        ctx.restore();
      }

      if (selectedRect) {
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.strokeRect(selectedRect.x, selectedRect.y, selectedRect.w, selectedRect.h);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(selectedRect.x, selectedRect.y, selectedRect.w, selectedRect.h);
        ctx.restore();
      }
    };

    const findCellAtLatLng = (latLng: google.maps.LatLng): AccessHeatmapCell | null => {
      const data = propsRef.current.heatmap;
      if (!data || data.cells.length === 0) return null;
      const lat = latLng.lat();
      const lng = latLng.lng();
      const halfLat = data.cellLatStep * 0.55;
      const halfLng = data.cellLngStep * 0.55;

      let best: AccessHeatmapCell | null = null;
      let bestDist = Infinity;
      for (let i = 0; i < data.cells.length; i++) {
        const c = data.cells[i];
        const dLat = Math.abs(c.lat - lat);
        const dLng = Math.abs(c.lng - lng);
        if (dLat <= halfLat && dLng <= halfLng) {
          const d = dLat * dLat + dLng * dLng;
          if (d < bestDist) {
            bestDist = d;
            best = c;
          }
        }
      }
      return best;
    };

    class AccessGridOverlay extends mapsLib.OverlayView {
      onAdd() {
        canvas = document.createElement('canvas');
        canvas.style.position = 'absolute';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '10';
        const panes = this.getPanes();
        // overlayLayer renders beneath marker/overlayMouseTarget panes so youth venues & transit icons remain readable above
        panes?.overlayLayer.appendChild(canvas);
        window.requestAnimationFrame(() => drawGrid());
      }

      draw() {
        drawGrid();
      }

      onRemove() {
        if (canvas && canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
        canvas = null;
      }
    }

    const overlay = new AccessGridOverlay();
    overlay.setMap(map);
    overlayRef.current = overlay;
    redrawRef.current = drawGrid;

    listeners = [
      map.addListener('idle', drawGrid),
      map.addListener('bounds_changed', drawGrid),
      map.addListener('zoom_changed', drawGrid),
      map.addListener('projection_changed', drawGrid),
      map.addListener('click', (e: google.maps.MapMouseEvent) => {
        if (!propsRef.current.visible || !e.latLng) return;
        if (propsRef.current.pickPointMode) {
          propsRef.current.onPickMapPoint(e.latLng.lat(), e.latLng.lng());
          return;
        }
        const cell = findCellAtLatLng(e.latLng);
        if (cell) {
          propsRef.current.onSelectCell(cell);
        }
      }),
      map.addListener('mousemove', (e: google.maps.MapMouseEvent) => {
        if (!propsRef.current.visible || !e.latLng) return;
        if (propsRef.current.pickPointMode) {
          map.setOptions({ draggableCursor: 'crosshair' });
          return;
        }
        const cell = findCellAtLatLng(e.latLng);
        const nextId = cell?.id ?? null;
        if (nextId !== propsRef.current.hoveredCellId) {
          propsRef.current.onHoverCell(cell);
        }
      }),
    ];

    return () => {
      for (const l of listeners) l.remove();
      map.setOptions({ draggableCursor: null });
      overlay.setMap(null);
      overlayRef.current = null;
      redrawRef.current = null;
    };
  }, [map, mapsLib]);

  useEffect(() => {
    if (!map) return;
    if (visible && pickPointMode) {
      map.setOptions({ draggableCursor: 'crosshair' });
    } else {
      map.setOptions({ draggableCursor: null });
    }
  }, [map, visible, pickPointMode]);

  useEffect(() => {
    redrawRef.current?.();
  }, [visible, heatmap, selectedCellId, hoveredCellId]);

  if (!visible) return null;

  return (
    <MapOverlayMarker
      position={{ lat: place.lat, lng: place.lng }}
      anchor="bottom"
      interactive={false}
      zIndex={52}
    >
      <div className="pointer-events-none flex flex-col items-center">
        <div className="mb-0.5 max-w-[180px] truncate rounded-md border border-slate-900 bg-slate-900/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
          {direction === 'getting_home' ? 'From: ' : 'To: '}
          {place.label}
        </div>
        <svg
          width="26"
          height="32"
          viewBox="0 0 26 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.55)]"
        >
          <path
            d="M13 1.5C6.92 1.5 2 6.42 2 12.5C2 20.1 13 30.5 13 30.5C13 30.5 24 20.1 24 12.5C24 6.42 19.08 1.5 13 1.5Z"
            fill="#0f172a"
            stroke="#ffffff"
            strokeWidth="2"
          />
          <circle cx="13" cy="12.5" r="4.3" fill="#2dd4bf" />
        </svg>
      </div>
    </MapOverlayMarker>
  );
};

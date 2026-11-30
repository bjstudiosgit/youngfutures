import React, { useEffect, useRef } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapOverlayMarker } from './MapOverlayMarker';
import {
  ACTIVITY_GAP_STATUS_BY_ID,
  type ActivityGapMapCell,
  type ActivityGapMapResponse,
  type SessionRoundTripCell,
  type SessionRoundTripResponse,
} from '../lib/activityAccessTypes';
import { formatClockHHMM } from '../lib/transitAccessTypes';

export interface ActivityGapMapOverlayProps {
  visible: boolean;
  mode: 'gap_map' | 'session_round_trip';
  gapMap: ActivityGapMapResponse | null;
  sessionAccess: SessionRoundTripResponse | null;
  opacity: number;
  selectedCellId: number | null;
  hoveredCellId: number | null;
  onSelectCell: (cell: { id: number; lat: number; lng: number; wardName: string }) => void;
  onHoverCell: (cell: ActivityGapMapCell | SessionRoundTripCell | null) => void;
}

const MAX_CANVAS_CSS_PX = 2400;

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const SESSION_STATUS_HEX: Record<SessionRoundTripCell['status'], string> = {
  both_directions: '#059669',
  outward_only: '#f59e0b',
  return_only: '#0284c7',
  unreachable: '#64748b',
  insufficient_data: '#94a3b8',
};

export const ActivityGapMapOverlay: React.FC<ActivityGapMapOverlayProps> = ({
  visible,
  mode,
  gapMap,
  sessionAccess,
  opacity,
  selectedCellId,
  hoveredCellId,
  onSelectCell,
  onHoverCell,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  const propsRef = useRef({
    visible,
    mode,
    gapMap,
    sessionAccess,
    opacity,
    selectedCellId,
    hoveredCellId,
    onSelectCell,
    onHoverCell,
  });
  propsRef.current = {
    visible,
    mode,
    gapMap,
    sessionAccess,
    opacity,
    selectedCellId,
    hoveredCellId,
    onSelectCell,
    onHoverCell,
  };

  const overlayRef = useRef<google.maps.OverlayView | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;

    let canvas: HTMLCanvasElement | null = null;
    let listeners: google.maps.MapsEventListener[] = [];

    const makeCrossHatch = (
      ctx: CanvasRenderingContext2D,
      bgRgba: string,
      strokeRgba: string
    ): CanvasPattern | null => {
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 10;
      pCanvas.height = 10;
      const pCtx = pCanvas.getContext('2d');
      if (!pCtx) return null;
      pCtx.fillStyle = bgRgba;
      pCtx.fillRect(0, 0, 10, 10);
      pCtx.strokeStyle = strokeRgba;
      pCtx.lineWidth = 1.3;
      pCtx.beginPath();
      pCtx.moveTo(-2, 10);
      pCtx.lineTo(10, -2);
      pCtx.moveTo(0, 12);
      pCtx.lineTo(12, 0);
      pCtx.moveTo(-2, 0);
      pCtx.lineTo(10, 12);
      pCtx.moveTo(0, -2);
      pCtx.lineTo(12, 10);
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
        mode: activeMode,
        gapMap: gData,
        sessionAccess: sData,
        opacity: fillAlpha,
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

      if (!isVisible) return;

      const activeData = activeMode === 'session_round_trip' ? sData : gData;
      if (!activeData || activeData.cells.length === 0) return;

      const clampedAlpha = Math.max(0.15, Math.min(0.8, fillAlpha));
      const insufficientPattern = makeCrossHatch(
        ctx,
        `rgba(148, 163, 184, ${(clampedAlpha * 0.65).toFixed(2)})`,
        `rgba(71, 85, 105, ${(clampedAlpha * 0.95).toFixed(2)})`
      );

      const halfLat = activeData.cellLatStep * 0.5;
      const halfLng = activeData.cellLngStep * 0.5;

      let selectedRect: { x: number; y: number; w: number; h: number } | null = null;
      let hoveredRect: { x: number; y: number; w: number; h: number } | null = null;

      for (let i = 0; i < activeData.cells.length; i++) {
        const cell = activeData.cells[i];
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

        if (cell.status === 'insufficient_data' && insufficientPattern) {
          ctx.fillStyle = insufficientPattern;
        } else if (activeMode === 'session_round_trip') {
          const hex = SESSION_STATUS_HEX[cell.status as SessionRoundTripCell['status']] ?? '#64748b';
          const alpha = cell.status === 'unreachable' ? clampedAlpha * 0.65 : clampedAlpha;
          ctx.fillStyle = hexToRgba(hex, alpha);
        } else {
          const meta = ACTIVITY_GAP_STATUS_BY_ID[cell.status as ActivityGapMapCell['status']];
          const alpha =
            cell.status === 'no_matching_session' ? clampedAlpha * 0.85 : clampedAlpha;
          ctx.fillStyle = hexToRgba(meta.fillHex, alpha);
        }

        ctx.fillRect(x, y, w + 0.4, h + 0.4);

        if (cell.id === selId) selectedRect = { x, y, w, h };
        else if (cell.id === hovId) hoveredRect = { x, y, w, h };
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
        ctx.lineWidth = 3.4;
        ctx.strokeRect(selectedRect.x, selectedRect.y, selectedRect.w, selectedRect.h);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(selectedRect.x, selectedRect.y, selectedRect.w, selectedRect.h);
        ctx.restore();
      }
    };

    const findCellAtLatLng = (
      latLng: google.maps.LatLng
    ): ActivityGapMapCell | SessionRoundTripCell | null => {
      const { mode: activeMode, gapMap: gData, sessionAccess: sData } = propsRef.current;
      const activeData = activeMode === 'session_round_trip' ? sData : gData;
      if (!activeData || activeData.cells.length === 0) return null;

      const lat = latLng.lat();
      const lng = latLng.lng();
      const halfLat = activeData.cellLatStep * 0.55;
      const halfLng = activeData.cellLngStep * 0.55;

      let best: ActivityGapMapCell | SessionRoundTripCell | null = null;
      let bestDist = Infinity;
      for (let i = 0; i < activeData.cells.length; i++) {
        const c = activeData.cells[i];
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

    class ActivityGapGridOverlay extends mapsLib.OverlayView {
      onAdd() {
        canvas = document.createElement('canvas');
        canvas.style.position = 'absolute';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '11';
        const panes = this.getPanes();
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

    const overlay = new ActivityGapGridOverlay();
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
        const cell = findCellAtLatLng(e.latLng);
        if (cell) {
          propsRef.current.onSelectCell({
            id: cell.id,
            lat: cell.lat,
            lng: cell.lng,
            wardName: cell.wardName,
          });
        }
      }),
      map.addListener('mousemove', (e: google.maps.MapMouseEvent) => {
        if (!propsRef.current.visible || !e.latLng) return;
        const cell = findCellAtLatLng(e.latLng);
        const nextId = cell?.id ?? null;
        if (nextId !== propsRef.current.hoveredCellId) {
          propsRef.current.onHoverCell(cell);
        }
      }),
    ];

    return () => {
      for (const l of listeners) l.remove();
      overlay.setMap(null);
      overlayRef.current = null;
      redrawRef.current = null;
    };
  }, [map, mapsLib]);

  useEffect(() => {
    redrawRef.current?.();
  }, [visible, mode, gapMap, sessionAccess, opacity, selectedCellId, hoveredCellId]);

  if (!visible) return null;

  if (mode === 'session_round_trip' && sessionAccess) {
    const s = sessionAccess.session;
    return (
      <MapOverlayMarker
        position={{ lat: s.lat, lng: s.lng }}
        anchor="bottom"
        interactive={false}
        zIndex={54}
      >
        <div className="pointer-events-none flex flex-col items-center">
          <div className="mb-0.5 max-w-[220px] truncate rounded-md border border-emerald-900 bg-emerald-950/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
            {s.activityName} ({formatClockHHMM(s.startSec)}–{formatClockHHMM(s.endSec)})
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
              fill="#059669"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <circle cx="13" cy="12.5" r="4.3" fill="#ffffff" />
          </svg>
        </div>
      </MapOverlayMarker>
    );
  }

  return null;
};

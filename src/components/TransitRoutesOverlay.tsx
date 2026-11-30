import React, { useEffect, useRef } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import type { TransitRouteVariant, TransitServiceRecord } from '../lib/transitTypes';

export interface TransitRoutesOverlayProps {
  busRoutesVisible: boolean;
  tramRoutesVisible: boolean;
  filteredBusServices: readonly TransitServiceRecord[];
  filteredTramServices: readonly TransitServiceRecord[];
  selectedVariant: TransitRouteVariant | null;
  showFullRouteBeyondOldham: boolean;
  onSelectRouteVariant: (serviceId: string, variantId: string) => void;
}

const BUS_LINE_COLOR = '#0284c7'; // Transit Sky-Blue
const BUS_SELECTED_COLOR = '#0369a1';
const TRAM_LINE_COLOR = '#db2777'; // Official Metrolink Pink Line Magenta
const TRAM_SELECTED_COLOR = '#9d174d';

const MAX_CANVAS_CSS_PX = 2400;

interface DrawableRouteItem {
  serviceId: string;
  variantId: string;
  mode: 'bus' | 'tram';
  segments: Array<Array<[number, number]>>;
  isSelected: boolean;
}

function pointToSegmentDistSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return (px - ax) * (px - ax) + (py - ay) * (py - ay);
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return (px - projX) * (px - projX) + (py - projY) * (py - projY);
}

/**
 * Renders Oldham's published bus & Metrolink route networks smoothly on a Canvas 2D
 * Google Maps OverlayView (`overlayLayer`) — showing local Oldham sections by default,
 * highlighting the selected direction/variant with crisp white casing and directional
 * arrowheads, optionally extending beyond Oldham to the full destination, and supporting
 * direct map clicks on any drawn bus or tram route line.
 */
export const TransitRoutesOverlay: React.FC<TransitRoutesOverlayProps> = ({
  busRoutesVisible,
  tramRoutesVisible,
  filteredBusServices,
  filteredTramServices,
  selectedVariant,
  showFullRouteBeyondOldham,
  onSelectRouteVariant,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  const propsRef = useRef({
    busRoutesVisible,
    tramRoutesVisible,
    filteredBusServices,
    filteredTramServices,
    selectedVariant,
    showFullRouteBeyondOldham,
    onSelectRouteVariant,
  });
  propsRef.current = {
    busRoutesVisible,
    tramRoutesVisible,
    filteredBusServices,
    filteredTramServices,
    selectedVariant,
    showFullRouteBeyondOldham,
    onSelectRouteVariant,
  };

  const overlayRef = useRef<google.maps.OverlayView | null>(null);
  const drawablesRef = useRef<DrawableRouteItem[]>([]);

  useEffect(() => {
    if (!map || !mapsLib) return;

    let canvas: HTMLCanvasElement | null = null;
    let rafId: number | null = null;

    const buildDrawables = (): DrawableRouteItem[] => {
      const {
        busRoutesVisible: showBus,
        tramRoutesVisible: showTram,
        filteredBusServices: busSvcs,
        filteredTramServices: tramSvcs,
        selectedVariant: selVar,
        showFullRouteBeyondOldham: showFull,
      } = propsRef.current;

      const items: DrawableRouteItem[] = [];

      // Background bus network: draw up to the 2 primary directional variants per service (plus any selected variant)
      if (showBus) {
        for (const svc of busSvcs) {
          const pickedDir = new Set<string>();
          for (const v of svc.variants) {
            if (!v.hasPublishedGeometry) continue;
            const isSel = selVar?.variantId === v.variantId;
            if (!isSel && pickedDir.has(v.directionId)) continue;
            pickedDir.add(v.directionId);
            const segs = isSel && showFull && v.fullPath.length >= 2 ? [v.fullPath] : v.localSegments;
            if (segs.length === 0) continue;
            items.push({
              serviceId: svc.serviceId,
              variantId: v.variantId,
              mode: 'bus',
              segments: segs,
              isSelected: isSel,
            });
          }
        }
      }

      // Background Metrolink network
      if (showTram) {
        for (const svc of tramSvcs) {
          const pickedDir = new Set<string>();
          for (const v of svc.variants) {
            if (!v.hasPublishedGeometry) continue;
            const isSel = selVar?.variantId === v.variantId;
            if (!isSel && pickedDir.has(v.directionId)) continue;
            pickedDir.add(v.directionId);
            const segs = isSel && showFull && v.fullPath.length >= 2 ? [v.fullPath] : v.localSegments;
            if (segs.length === 0) continue;
            items.push({
              serviceId: svc.serviceId,
              variantId: v.variantId,
              mode: 'tram',
              segments: segs,
              isSelected: isSel,
            });
          }
        }
      }

      // Always ensure the explicitly selected route variant renders even if its mode toggle was off or it's a secondary variant
      if (selVar && selVar.hasPublishedGeometry) {
        const alreadyIncluded = items.some((it) => it.variantId === selVar.variantId);
        if (!alreadyIncluded) {
          const segs =
            showFull && selVar.fullPath.length >= 2 ? [selVar.fullPath] : selVar.localSegments;
          if (segs.length > 0) {
            items.push({
              serviceId: selVar.serviceId,
              variantId: selVar.variantId,
              mode: selVar.mode,
              segments: segs,
              isSelected: true,
            });
          }
        }
      }

      return items;
    };

    class RoutesCanvasOverlay extends google.maps.OverlayView {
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
        const drawables = buildDrawables();
        drawablesRef.current = drawables;

        if (drawables.length === 0) {
          canvas.style.display = 'none';
          return;
        }

        const projection = this.getProjection();
        const mapBounds = map.getBounds();
        const zoom = map.getZoom();
        if (!projection || !mapBounds || typeof zoom !== 'number') return;

        const ne = mapBounds.getNorthEast();
        const sw = mapBounds.getSouthWest();
        const padLat = (ne.lat() - sw.lat()) * 0.25;
        const padLng = (ne.lng() - sw.lng()) * 0.25;

        const north = Math.min(84, ne.lat() + padLat);
        const south = Math.max(-84, sw.lat() - padLat);
        const east = Math.min(179, ne.lng() + padLng);
        const west = Math.max(-179, sw.lng() - padLng);

        const topLeftPx = projection.fromLatLngToDivPixel(new google.maps.LatLng(north, west));
        const bottomRightPx = projection.fromLatLngToDivPixel(new google.maps.LatLng(south, east));
        if (!topLeftPx || !bottomRightPx) return;

        const cssWidth = Math.ceil(bottomRightPx.x - topLeftPx.x);
        const cssHeight = Math.ceil(bottomRightPx.y - topLeftPx.y);
        if (cssWidth <= 2 || cssHeight <= 2) {
          canvas.style.display = 'none';
          return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const maxSide = Math.max(cssWidth, cssHeight);
        const renderScale =
          maxSide * dpr > MAX_CANVAS_CSS_PX * 1.5
            ? (MAX_CANVAS_CSS_PX * 1.5) / maxSide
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

        ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
        ctx.clearRect(0, 0, cssWidth, cssHeight);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const hasSelection = Boolean(propsRef.current.selectedVariant);

        const drawSegments = (
          segments: Array<Array<[number, number]>>,
          strokeStyle: string,
          lineWidth: number,
          alpha: number,
          drawArrows = false
        ) => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = strokeStyle;
          ctx.lineWidth = lineWidth;

          for (const seg of segments) {
            if (seg.length < 2) continue;
            const projected: Array<{ x: number; y: number }> = [];
            ctx.beginPath();
            for (let i = 0; i < seg.length; i++) {
              const pt = projection.fromLatLngToDivPixel(
                new google.maps.LatLng(seg[i][0], seg[i][1])
              );
              if (!pt) continue;
              const lx = pt.x - topLeftPx.x;
              const ly = pt.y - topLeftPx.y;
              projected.push({ x: lx, y: ly });
              if (projected.length === 1) ctx.moveTo(lx, ly);
              else ctx.lineTo(lx, ly);
            }
            ctx.stroke();

            // Draw crisp white directional chevrons along the selected route so direction of travel is unmistakable
            if (drawArrows && projected.length >= 2) {
              let accum = 40;
              const spacing = 85;
              ctx.save();
              ctx.fillStyle = '#ffffff';
              ctx.strokeStyle = strokeStyle;
              ctx.lineWidth = 1.2;
              for (let i = 1; i < projected.length; i++) {
                const a = projected[i - 1];
                const b = projected[i];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 1) continue;
                accum += dist;
                if (accum >= spacing) {
                  accum = 0;
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2;
                  const angle = Math.atan2(dy, dx);
                  ctx.save();
                  ctx.translate(mx, my);
                  ctx.rotate(angle);
                  ctx.beginPath();
                  ctx.moveTo(5.5, 0);
                  ctx.lineTo(-3.5, -4);
                  ctx.lineTo(-1.8, 0);
                  ctx.lineTo(-3.5, 4);
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();
                  ctx.restore();
                }
              }
              ctx.restore();
            }
          }
          ctx.restore();
        };

        // Pass 1: Background Bus routes
        const busWidth = zoom >= 14.5 ? 2.6 : zoom >= 12.5 ? 2.1 : 1.7;
        for (const item of drawables) {
          if (item.mode !== 'bus' || item.isSelected) continue;
          drawSegments(
            item.segments,
            BUS_LINE_COLOR,
            busWidth,
            hasSelection ? 0.24 : 0.56
          );
        }

        // Pass 2: Background Metrolink routes (bold magenta rail line with white casing)
        const tramWidth = zoom >= 14.5 ? 4.4 : 3.6;
        for (const item of drawables) {
          if (item.mode !== 'tram' || item.isSelected) continue;
          drawSegments(item.segments, '#ffffff', tramWidth + 2.4, hasSelection ? 0.4 : 0.85);
          drawSegments(item.segments, TRAM_LINE_COLOR, tramWidth, hasSelection ? 0.4 : 0.92);
        }

        // Pass 3: Selected route variant on top with crisp casing + direction chevrons
        for (const item of drawables) {
          if (!item.isSelected) continue;
          const mainColor = item.mode === 'tram' ? TRAM_SELECTED_COLOR : BUS_SELECTED_COLOR;
          const selWidth = item.mode === 'tram' ? 5.6 : 4.8;
          drawSegments(item.segments, '#ffffff', selWidth + 3.4, 0.96);
          drawSegments(item.segments, mainColor, selWidth, 1.0, true);
        }
      }

      onRemove() {
        if (canvas && canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
        canvas = null;
      }
    }

    const overlay = new RoutesCanvasOverlay();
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

    // Hit-test clicks on the map against currently rendered bus & Metrolink route lines
    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      const { busRoutesVisible: showBus, tramRoutesVisible: showTram } = propsRef.current;
      if ((!showBus && !showTram) || !e.latLng) return;
      const projection = overlay.getProjection();
      if (!projection) return;

      const clickPx = projection.fromLatLngToDivPixel(e.latLng);
      if (!clickPx) return;

      const hitRadiusPx = 10;
      const hitRadiusSq = hitRadiusPx * hitRadiusPx;
      let bestItem: DrawableRouteItem | null = null;
      let bestDistSq = hitRadiusSq;

      // Prefer Metrolink slightly when overlapping at same pixel, else closest polyline segment
      for (const item of drawablesRef.current) {
        for (const seg of item.segments) {
          for (let i = 1; i < seg.length; i++) {
            const pA = projection.fromLatLngToDivPixel(
              new google.maps.LatLng(seg[i - 1][0], seg[i - 1][1])
            );
            const pB = projection.fromLatLngToDivPixel(
              new google.maps.LatLng(seg[i][0], seg[i][1])
            );
            if (!pA || !pB) continue;
            const dSq = pointToSegmentDistSq(clickPx.x, clickPx.y, pA.x, pA.y, pB.x, pB.y);
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              bestItem = item;
            }
          }
        }
      }

      if (bestItem) {
        propsRef.current.onSelectRouteVariant(bestItem.serviceId, bestItem.variantId);
      }
    });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      idleListener.remove();
      zoomListener.remove();
      clickListener.remove();
      overlay.setMap(null);
      overlayRef.current = null;
    };
  }, [map, mapsLib]);

  useEffect(() => {
    overlayRef.current?.draw();
  }, [
    busRoutesVisible,
    tramRoutesVisible,
    filteredBusServices,
    filteredTramServices,
    selectedVariant,
    showFullRouteBeyondOldham,
  ]);

  return null;
};

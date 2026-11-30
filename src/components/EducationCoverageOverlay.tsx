import React, { useEffect, useRef } from 'react';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  OLDHAM_BOUNDARY_RING,
  OLDHAM_BOUNDS,
  type LatLngPoint,
} from '../data/oldhamBoundary';
import {
  EDUCATION_CATEGORIES,
  type EducationCategory,
  type EducationPlacePositionGroup,
} from '../data/educationPlacesData';
import { EDUCATION_CATEGORY_STYLES } from './EducationPlacesSection';

export type EducationCoverageRadius = 400 | 800 | 1200 | 2000;
export type EducationCoverageColorMode = 'uniform' | 'category';

export const EDUCATION_COVERAGE_RADIUS_OPTIONS: readonly {
  meters: EducationCoverageRadius;
  shortLabel: string;
  walkLabel: string;
}[] = [
  { meters: 400, shortLabel: '400 m', walkLabel: '~5 min walk' },
  { meters: 800, shortLabel: '800 m', walkLabel: '~10 min walk' },
  { meters: 1200, shortLabel: '1.2 km', walkLabel: '~15 min walk' },
  { meters: 2000, shortLabel: '2 km', walkLabel: '~25 min walk' },
] as const;

export function formatEducationRadius(meters: EducationCoverageRadius): string {
  const match = EDUCATION_COVERAGE_RADIUS_OPTIONS.find((opt) => opt.meters === meters);
  return match ? match.shortLabel : `${meters} m`;
}

export interface EducationCoverageOverlayProps {
  visible: boolean;
  positions: EducationPlacePositionGroup[];
  radiusMeters: EducationCoverageRadius;
  colorMode: EducationCoverageColorMode;
  activeCategoryFilter: EducationCategory | 'all';
  selectedPositionKey: string;
  hoveredPositionKey: string | null;
  hasPolygonFillUnderneath: boolean;
}

const UNIFORM_ALL_FILL = '#4f46e5';
const UNIFORM_ALL_BORDER = '#312e81';
const EARTH_RADIUS_M = 6378137;
const MAX_CANVAS_CSS_PX = 2200;

interface RenderedCoverageExtent {
  north: number;
  south: number;
  east: number;
  west: number;
  zoom: number;
}

/**
 * Renders dissolved, non-muddy colour coverage zones around filtered Education places
 * clipped strictly to the official Oldham borough boundary so coverage gaps inside
 * Oldham stand out immediately.
 *
 * Uses a 2-pass Canvas 2D union inside a Google Maps OverlayView on `overlayLayer`
 * (below interactive map pins and ward labels, above the base map, pointer-events: none).
 */
export const EducationCoverageOverlay: React.FC<EducationCoverageOverlayProps> = ({
  visible,
  positions,
  radiusMeters,
  colorMode,
  activeCategoryFilter,
  selectedPositionKey,
  hoveredPositionKey,
  hasPolygonFillUnderneath,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  const propsRef = useRef({
    visible,
    positions,
    radiusMeters,
    colorMode,
    activeCategoryFilter,
    selectedPositionKey,
    hoveredPositionKey,
    hasPolygonFillUnderneath,
  });
  propsRef.current = {
    visible,
    positions,
    radiusMeters,
    colorMode,
    activeCategoryFilter,
    selectedPositionKey,
    hoveredPositionKey,
    hasPolygonFillUnderneath,
  };

  const overlayRef = useRef<google.maps.OverlayView | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;

    let canvas: HTMLCanvasElement | null = null;
    let scratchCanvas: HTMLCanvasElement | null = null;
    let renderedExtent: RenderedCoverageExtent | null = null;
    let rafId: number | null = null;

    class CoverageCanvasOverlay extends google.maps.OverlayView {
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
          positions: activePositions,
          radiusMeters: radiusM,
          colorMode: mode,
          activeCategoryFilter: catFilter,
          selectedPositionKey: selectedKey,
          hoveredPositionKey: hoveredKey,
          hasPolygonFillUnderneath: hasUnderFill,
        } = propsRef.current;

        if (!isVisible || activePositions.length === 0) {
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

        // Compute viewport padded by 30% so gentle pans stay seamless, intersected with Oldham bounds
        const ne = mapBounds.getNorthEast();
        const sw = mapBounds.getSouthWest();
        const padLat = (ne.lat() - sw.lat()) * 0.3;
        const padLng = (ne.lng() - sw.lng()) * 0.3;

        // Small geographic margin around Oldham bounds so border clipping never clips outer stroke
        const north = Math.min(OLDHAM_BOUNDS.north + 0.005, ne.lat() + padLat);
        const south = Math.max(OLDHAM_BOUNDS.south - 0.005, sw.lat() - padLat);
        const east = Math.min(OLDHAM_BOUNDS.east + 0.008, ne.lng() + padLng);
        const west = Math.max(OLDHAM_BOUNDS.west - 0.008, sw.lng() - padLng);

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

        // Keep backing bitmap safe even at extreme zoom levels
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

        // Compute exact Web Mercator pixels-per-meter at Oldham's latitude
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

        const radiusPx = Math.abs(refCenterPx.y - refNorthPx.y);
        if (!Number.isFinite(radiusPx) || radiusPx < 1) return;

        // Pre-project Oldham borough clip ring to local canvas coordinates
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

        // Pre-project visible education places (with radius margin)
        const projectedSites: Array<{
          key: string;
          x: number;
          y: number;
          categories: EducationCategory[];
          isSelected: boolean;
          isHovered: boolean;
        }> = [];

        const cullMargin = radiusPx + 12;
        for (const pos of activePositions) {
          const px = projection.fromLatLngToDivPixel(
            new google.maps.LatLng(pos.position.lat, pos.position.lng)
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
          projectedSites.push({
            key: pos.positionKey,
            x: lx,
            y: ly,
            categories: pos.categories,
            isSelected: selectedKey !== '' && selectedKey === pos.positionKey,
            isHovered: hoveredKey !== null && hoveredKey === pos.positionKey,
          });
        }

        if (projectedSites.length === 0) {
          renderedExtent = { north, south, east, west, zoom: currentZoom };
          return;
        }

        // Clip cleanly to Oldham's official borough boundary
        ctx.save();
        if (clipPoints.length >= 3) {
          ctx.beginPath();
          ctx.moveTo(clipPoints[0].x, clipPoints[0].y);
          for (let i = 1; i < clipPoints.length; i++) {
            ctx.lineTo(clipPoints[i].x, clipPoints[i].y);
          }
          ctx.closePath();
          ctx.clip();
        }

        const borderWidth = Math.max(1.5, Math.min(2.6, radiusPx * 0.055));
        const useCategoryLayers = mode === 'category' && catFilter === 'all';

        if (!useCategoryLayers) {
          // SINGLE DISSOLVED UNION COVERAGE ZONE (uniform opacity across overlaps, crisp outer perimeter)
          const fillHex =
            catFilter !== 'all'
              ? EDUCATION_CATEGORY_STYLES[catFilter].color
              : UNIFORM_ALL_FILL;
          const borderHex =
            catFilter !== 'all'
              ? EDUCATION_CATEGORY_STYLES[catFilter].selectedColor
              : UNIFORM_ALL_BORDER;

          // Use offscreen scratch canvas so 2-pass border+fill composites at exact uniform alpha
          if (!scratchCanvas) {
            scratchCanvas = document.createElement('canvas');
          }
          if (scratchCanvas.width !== pixelW || scratchCanvas.height !== pixelH) {
            scratchCanvas.width = pixelW;
            scratchCanvas.height = pixelH;
          }
          const sctx = scratchCanvas.getContext('2d');
          if (sctx) {
            sctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
            sctx.clearRect(0, 0, cssWidth, cssHeight);
            sctx.globalCompositeOperation = 'source-over';

            // Pass 1: Dissolved union fill (uniform opacity regardless of how many sites overlap)
            sctx.fillStyle = fillHex;
            sctx.beginPath();
            for (const s of projectedSites) {
              sctx.moveTo(s.x + radiusPx, s.y);
              sctx.arc(s.x, s.y, radiusPx, 0, Math.PI * 2);
            }
            sctx.fill();

            ctx.save();
            ctx.globalAlpha = hasUnderFill ? 0.32 : 0.38;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(scratchCanvas, 0, 0);
            ctx.restore();

            // Pass 2: Crisp dissolved outer perimeter contour (zero interior spaghetti rings)
            sctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
            sctx.clearRect(0, 0, cssWidth, cssHeight);
            sctx.globalCompositeOperation = 'source-over';
            sctx.fillStyle = borderHex;
            sctx.beginPath();
            for (const s of projectedSites) {
              sctx.moveTo(s.x + radiusPx + borderWidth, s.y);
              sctx.arc(s.x, s.y, radiusPx + borderWidth, 0, Math.PI * 2);
            }
            sctx.fill();

            sctx.globalCompositeOperation = 'destination-out';
            sctx.beginPath();
            for (const s of projectedSites) {
              sctx.moveTo(s.x + radiusPx, s.y);
              sctx.arc(s.x, s.y, radiusPx, 0, Math.PI * 2);
            }
            sctx.fill();
            sctx.globalCompositeOperation = 'source-over';

            ctx.save();
            ctx.globalAlpha = hasUnderFill ? 0.72 : 0.82;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(scratchCanvas, 0, 0);
            ctx.restore();
          }
        } else {
          // BY EDUCATION TYPE: Dissolve overlaps per category so each type has a clean, non-muddy colour wash
          if (!scratchCanvas) {
            scratchCanvas = document.createElement('canvas');
          }
          if (scratchCanvas.width !== pixelW || scratchCanvas.height !== pixelH) {
            scratchCanvas.width = pixelW;
            scratchCanvas.height = pixelH;
          }
          const sctx = scratchCanvas.getContext('2d');

          if (sctx) {
            const sitesByCategory: Record<EducationCategory, typeof projectedSites> = {
              Primary: [],
              Secondary: [],
              'Special and SEND': [],
              'Alternative provision': [],
              'College and university': [],
              Independent: [],
              'Adult learning': [],
              'Careers and employment': [],
            };

            for (const s of projectedSites) {
              for (const cat of s.categories) {
                sitesByCategory[cat].push(s);
              }
            }

            // Draw broadest category (Primary) first so smaller specialist types stay readable on top
            for (const cat of EDUCATION_CATEGORIES) {
              const catSites = sitesByCategory[cat];
              if (catSites.length === 0) continue;
              const style = EDUCATION_CATEGORY_STYLES[cat];

              // Dissolved fill per category
              sctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
              sctx.clearRect(0, 0, cssWidth, cssHeight);
              sctx.globalCompositeOperation = 'source-over';
              sctx.fillStyle = style.color;
              sctx.beginPath();
              for (const s of catSites) {
                sctx.moveTo(s.x + radiusPx, s.y);
                sctx.arc(s.x, s.y, radiusPx, 0, Math.PI * 2);
              }
              sctx.fill();

              ctx.save();
              ctx.globalAlpha = hasUnderFill ? 0.24 : 0.3;
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.drawImage(scratchCanvas, 0, 0);
              ctx.restore();

              // Crisp dissolved perimeter outline for this category
              sctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
              sctx.clearRect(0, 0, cssWidth, cssHeight);
              sctx.globalCompositeOperation = 'source-over';
              sctx.fillStyle = style.selectedColor;
              sctx.beginPath();
              for (const s of catSites) {
                sctx.moveTo(s.x + radiusPx + borderWidth * 0.85, s.y);
                sctx.arc(s.x, s.y, radiusPx + borderWidth * 0.85, 0, Math.PI * 2);
              }
              sctx.fill();

              sctx.globalCompositeOperation = 'destination-out';
              sctx.beginPath();
              for (const s of catSites) {
                sctx.moveTo(s.x + radiusPx, s.y);
                sctx.arc(s.x, s.y, radiusPx, 0, Math.PI * 2);
              }
              sctx.fill();
              sctx.globalCompositeOperation = 'source-over';

              ctx.save();
              ctx.globalAlpha = 0.68;
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.drawImage(scratchCanvas, 0, 0);
              ctx.restore();
            }
          }
        }

        // Highlight ring for currently selected or hovered education place so its individual reach is crystal clear
        ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
        for (const s of projectedSites) {
          if (!s.isSelected && !s.isHovered) continue;
          const primaryCat = s.categories[0];
          const ringColor =
            catFilter !== 'all'
              ? EDUCATION_CATEGORY_STYLES[catFilter].selectedColor
              : mode === 'category' && primaryCat
                ? EDUCATION_CATEGORY_STYLES[primaryCat].selectedColor
                : '#0f172a';

          ctx.save();
          ctx.beginPath();
          ctx.arc(s.x, s.y, radiusPx, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = s.isSelected ? 4 : 3;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(s.x, s.y, radiusPx, 0, Math.PI * 2);
          ctx.strokeStyle = ringColor;
          ctx.lineWidth = s.isSelected ? 2.2 : 1.7;
          if (!s.isSelected) {
            ctx.setLineDash([5, 4]);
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
        scratchCanvas = null;
        renderedExtent = null;
      }
    }

    const overlay = new CoverageCanvasOverlay();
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
        ne.lat() > renderedExtent.north && renderedExtent.north < OLDHAM_BOUNDS.north + 0.004;
      const needsSouth =
        sw.lat() < renderedExtent.south && renderedExtent.south > OLDHAM_BOUNDS.south - 0.004;
      const needsEast =
        ne.lng() > renderedExtent.east && renderedExtent.east < OLDHAM_BOUNDS.east + 0.007;
      const needsWest =
        sw.lng() < renderedExtent.west && renderedExtent.west > OLDHAM_BOUNDS.west - 0.007;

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

  // Redraw immediately whenever visibility, filtered places, radius, colour mode, or selection changes
  useEffect(() => {
    overlayRef.current?.draw();
  }, [
    visible,
    positions,
    radiusMeters,
    colorMode,
    activeCategoryFilter,
    selectedPositionKey,
    hoveredPositionKey,
    hasPolygonFillUnderneath,
  ]);

  return null;
};

/**
 * Helper to check if a point lies within `radiusMeters` of any site (used if needed for summaries).
 */
export function distanceMetersBetween(a: LatLngPoint, b: LatLngPoint): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinLng *
      sinLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

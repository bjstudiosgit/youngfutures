import React, { useEffect, useMemo } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import { WARDS } from '../lib/populationMetrics';
import {
  getNeetBandStyle,
  getNeetPeriodEntry,
  type EducationPackBundle,
  type NeetPeriodId,
} from '../lib/educationPackTypes';
import { MapOverlayMarker } from './MapOverlayMarker';

export interface NeetOverlayProps {
  visible: boolean;
  period: NeetPeriodId;
  /** User-adjustable ward fill opacity (0 to 0.8) so NEET works standalone or over the travel-time heat map */
  fillOpacity: number;
  pack: EducationPackBundle | null;
  /**
   * When true (Public transport access heat map is active underneath), render high-contrast
   * ward outlines, user-controlled translucent ward fill, and ward-centroid NEET rate callouts
   * without capturing polygon clicks so travel-time grid cells remain clickable.
   */
  overlayOnHeatmap: boolean;
  /** True when NEET owns the primary choropleth polygon fill (no other choropleth on top) */
  isPrimaryFillLayer: boolean;
  selectedWardCode: string;
  hoveredWardCode: string | null;
  onSelectWardCode: (wardCode: string) => void;
  onHoverWardCode: (wardCode: string | null) => void;
}

export const NeetOverlay: React.FC<NeetOverlayProps> = ({
  visible,
  period,
  fillOpacity: userFillOpacity,
  pack,
  overlayOnHeatmap,
  isPrimaryFillLayer,
  selectedWardCode,
  hoveredWardCode,
  onSelectWardCode,
  onHoverWardCode,
}) => {
  const map = useMap();

  const wardItems = useMemo(() => {
    if (!pack) return [];
    return WARDS.map((w) => {
      const rec = pack.neet.byWardCode[w.wardCode];
      const entry = getNeetPeriodEntry(rec, period);
      const ratePct = entry?.ratePct ?? null;
      const band = getNeetBandStyle(ratePct);
      return {
        ward: w,
        record: rec ?? null,
        entry,
        ratePct,
        band,
      };
    });
  }, [pack, period]);

  // Draw Google Maps polygons for NEET (standalone choropleth or adjustable translucent overlay + outlines on heat map)
  useEffect(() => {
    if (!map || !visible || wardItems.length === 0) return;

    const polygons: google.maps.Polygon[] = [];
    const listeners: google.maps.MapsEventListener[] = [];

    const clampedOpacity = Math.max(0, Math.min(0.8, userFillOpacity));

    for (const item of wardItems) {
      const isSelected = selectedWardCode === item.ward.wardCode;
      const isHovered = hoveredWardCode === item.ward.wardCode;

      // Apply user-adjustable ward fill opacity in both standalone and heat-map overlay modes
      const useOverlayStyle = overlayOnHeatmap || !isPrimaryFillLayer;
      const baseFillOpacity = overlayOnHeatmap
        ? clampedOpacity * 0.65 // slightly gentler over travel-time heat map while still fully adjustable 0..52%
        : isPrimaryFillLayer
          ? Math.max(0.05, Math.min(0.85, clampedOpacity + 0.25))
          : clampedOpacity * 0.45;

      const resolvedFillOpacity =
        clampedOpacity === 0
          ? isSelected
            ? 0.14
            : 0
          : isSelected
            ? Math.min(0.85, baseFillOpacity + 0.14)
            : isHovered
              ? Math.min(0.82, baseFillOpacity + 0.08)
              : baseFillOpacity;

      const strokeWeight = useOverlayStyle
        ? isSelected
          ? Math.max(3.6, item.band.outlineWeight + 1.2)
          : Math.max(2, item.band.outlineWeight)
        : isSelected
          ? 3.2
          : isHovered
            ? 2.4
            : 1.5;

      const strokeColor = isSelected ? '#0f172a' : item.band.stroke;
      const strokeOpacity = useOverlayStyle ? 0.98 : 0.92;

      const poly = new google.maps.Polygon({
        paths: item.ward.paths,
        strokeColor,
        strokeOpacity,
        strokeWeight,
        fillColor: item.band.fill,
        fillOpacity: resolvedFillOpacity,
        // Critical: keep travel-time heat map cells clickable underneath when overlaid!
        clickable: !overlayOnHeatmap && isPrimaryFillLayer,
        zIndex: overlayOnHeatmap ? (isSelected ? 42 : 34) : isSelected ? 22 : 16,
        map,
      });

      if (!overlayOnHeatmap && isPrimaryFillLayer) {
        listeners.push(
          poly.addListener('mouseover', () => onHoverWardCode(item.ward.wardCode)),
          poly.addListener('mouseout', () => onHoverWardCode(null)),
          poly.addListener('click', () => onSelectWardCode(item.ward.wardCode))
        );
      }

      polygons.push(poly);
    }

    return () => {
      listeners.forEach((l) => l.remove());
      polygons.forEach((p) => p.setMap(null));
    };
  }, [
    map,
    visible,
    wardItems,
    userFillOpacity,
    overlayOnHeatmap,
    isPrimaryFillLayer,
    selectedWardCode,
    hoveredWardCode,
    onSelectWardCode,
    onHoverWardCode,
  ]);

  if (!visible || wardItems.length === 0) return null;

  // Render crisp ward-centroid NEET rate callouts (clickable in both standalone and travel-time heat map overlay modes)
  return (
    <>
      {wardItems.map((item) => {
        const isSelected = selectedWardCode === item.ward.wardCode;
        const rateLabel =
          item.ratePct !== null ? `${item.ratePct.toFixed(1)}%` : 'N/A';
        const shortWard = item.ward.wardName
          .replace('Saddleworth West & Lees', 'Sadd. W & Lees')
          .replace('Saddleworth North', 'Sadd. North')
          .replace('Saddleworth South', 'Sadd. South')
          .replace('Chadderton ', 'Chadd. ')
          .replace('Failsworth ', 'Failsw. ');

        return (
          <MapOverlayMarker
            key={`neet-badge-${period}-${item.ward.wardCode}`}
            position={item.ward.center}
            zIndex={isSelected ? 48 : 38}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectWardCode(
                  selectedWardCode === item.ward.wardCode ? '' : item.ward.wardCode
                );
              }}
              onMouseEnter={() => onHoverWardCode(item.ward.wardCode)}
              onMouseLeave={() => onHoverWardCode(null)}
              title={`${item.ward.wardName} — ${period === 'june_2026' ? 'June 2026' : 'June 2024'} NEET ages 16–17: ${rateLabel}`}
              className={`pointer-events-auto flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] leading-none shadow-sm transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-indigo-700 cursor-pointer ${
                isSelected ? 'ring-2 ring-slate-900 scale-105' : ''
              }`}
              style={{
                backgroundColor: item.band.badgeBg,
                color: item.band.badgeText,
                borderColor: isSelected ? '#0f172a' : item.band.stroke,
              }}
            >
              {overlayOnHeatmap && (
                <span className="max-w-[78px] truncate font-medium opacity-95">
                  {shortWard}
                </span>
              )}
              <span className="font-mono font-bold tabular-nums">{rateLabel}</span>
            </button>
          </MapOverlayMarker>
        );
      })}
    </>
  );
};

import React, { useEffect, useRef } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import {
  OLDHAM_EARLY_HELP_CSC_DATA,
  type EarlyHelpHubSite,
  type EarlyHelpHubType,
} from '../data/oldhamEarlyHelpCscData';

const HUB_COLORS: Record<EarlyHelpHubType, { bg: string; label: string }> = {
  family_hub: { bg: '#059669', label: 'Best Start Family Hub' },
  district_hub: { bg: '#0891b2', label: 'District Early Help Hub' },
  front_door: { bg: '#e11d48', label: 'MASH & CSC Front Door' },
};

function buildHubMarkerSvgUrl(hubType: EarlyHelpHubType): string {
  const color = HUB_COLORS[hubType].bg;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <circle cx="14" cy="14" r="11" fill="${color}" stroke="#ffffff" stroke-width="2.4"/>
    <path d="M14 8.5L8.8 13h1.7v5.5h7V13h1.7L14 8.5zm-1.2 8.2v-2.7h2.4v2.7h-2.4z" fill="#ffffff"/>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export interface EarlyHelpCscOverlayProps {
  visible: boolean;
}

export const EarlyHelpCscOverlay: React.FC<EarlyHelpCscOverlayProps> = ({ visible }) => {
  const map = useMap();
  const markersRef = useRef<google.maps.Marker[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);

  useEffect(() => {
    // Cleanup previous markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    if (infoWindowRef.current) {
      infoWindowRef.current.close();
    }

    if (!map || !visible || !window.google?.maps) return;

    const iw = infoWindowRef.current ?? new google.maps.InfoWindow();
    infoWindowRef.current = iw;

    const created: google.maps.Marker[] = OLDHAM_EARLY_HELP_CSC_DATA.earlyHelpHubs.map(
      (hub: EarlyHelpHubSite) => {
        const marker = new google.maps.Marker({
          map,
          position: { lat: hub.lat, lng: hub.lng },
          title: `${hub.name} (${HUB_COLORS[hub.hubType].label})`,
          zIndex: 620,
          icon: {
            url: buildHubMarkerSvgUrl(hub.hubType),
            scaledSize: new google.maps.Size(26, 26),
            anchor: new google.maps.Point(13, 13),
          },
        });

        marker.addListener('click', () => {
          const meta = HUB_COLORS[hub.hubType];
          const safe = (s: string) =>
            s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          iw.setContent(
            `<div style="font-family: 'Plus Jakarta Sans', system-ui, sans-serif; max-width: 245px; padding: 2px 2px;">
              <div style="font-size: 10px; font-weight: 700; color: ${meta.bg}; text-transform: uppercase; letter-spacing: 0.04em;">${safe(meta.label)}</div>
              <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-top: 2px;">${safe(hub.name)}</div>
              <div style="font-size: 11px; color: #475569; margin-top: 2px;">${safe(hub.address)}</div>
              <div style="font-size: 10.5px; color: #64748b; margin-top: 2px;">${safe(hub.district)} District · ${safe(hub.wardName)} ward</div>
              <div style="font-size: 11px; color: #334155; margin-top: 6px; line-height: 1.35;">${safe(hub.notes)}</div>
            </div>`
          );
          iw.open({ map, anchor: marker });
        });

        return marker;
      }
    );

    markersRef.current = created;

    return () => {
      created.forEach((m) => m.setMap(null));
      iw.close();
    };
  }, [map, visible]);

  return null;
};

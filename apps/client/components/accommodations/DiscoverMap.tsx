"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type MapPin = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  matchPct?: number;
  rent?: number;
};

const TILES = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

type Props = {
  pins: MapPin[];
  selectedId?: string | null;
  hoveredId?: string | null;
  center: { lat: number; lng: number };
  zoom?: number;
  onPinSelect?: (id: string) => void;
  onPinHover?: (id: string | null) => void;
};

export function DiscoverMap({
  pins,
  selectedId,
  hoveredId,
  center,
  zoom = 12,
  onPinSelect,
  onPinHover,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Record<string, L.CircleMarker>>({});
  const pinsKeyRef = useRef<string>("");

  useEffect(() => {
    if (!wrapRef.current || mapRef.current) return;

    const map = L.map(wrapRef.current, {
      zoomControl: true,
      attributionControl: true,
      scrollWheelZoom: true,
    }).setView([center.lat, center.lng], zoom);

    L.tileLayer(TILES, {
      maxZoom: 20,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> · CARTO',
      subdomains: "abcd",
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      markersRef.current = {};
    };
  }, [center.lat, center.lng, zoom]);

  /** Rebuild geo layers only when pins array meaningfully changes */
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    const key = pins.map((p) => p.id).join("|");
    if (key === pinsKeyRef.current) return;
    pinsKeyRef.current = key;

    layer.clearLayers();
    markersRef.current = {};

    for (const pin of pins) {
      const mk = L.circleMarker([pin.lat, pin.lng]).addTo(layer);

      mk.bindPopup(
        `<div style="font-size:12px;min-width:160px;line-height:1.35;color:#111">
          <strong>${pin.title.slice(0, 48)}</strong><br/>
          ${pin.rent ? `Rent ~ ₹${pin.rent}/mo<br/>` : ""}
          ${pin.matchPct != null ? `Fit ${pin.matchPct}%` : ""}
        </div>`,
      );

      mk.on("click", () => onPinSelect?.(pin.id));
      mk.on("mouseover", () => onPinHover?.(pin.id));
      mk.on("mouseout", () => onPinHover?.(null));

      markersRef.current[pin.id] = mk;
    }

    if (pins.length > 1) {
      const bounds = L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number]));
      map.fitBounds(bounds.pad(0.12), { animate: false, maxZoom: 14 });
    } else if (pins.length === 1) {
      map.setView([pins[0].lat, pins[0].lng], 14, { animate: false });
    }
  }, [pins, onPinHover, onPinSelect]);

  useEffect(() => {
    if (!mapRef.current) return;
    for (const [id, marker] of Object.entries(markersRef.current)) {
      const sel = id === selectedId;
      const hi = id === hoveredId;
      const r = sel ? 10 : hi ? 9 : 7;
      marker.setStyle({
        radius: r,
        color: "rgba(255,255,255,0.45)",
        weight: sel ? 2 : 1,
        fillColor: sel ? "#a5b4fc" : hi ? "#93c5fd" : "#6366f1",
        fillOpacity: sel ? 0.92 : hi ? 0.82 : 0.65,
      });
    }
  }, [selectedId, hoveredId]);

  return <div ref={wrapRef} className="relative z-0 min-h-[320px] w-full rounded-2xl border border-neutral-200 bg-zinc-900/75" />;
}

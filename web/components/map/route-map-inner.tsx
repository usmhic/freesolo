"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";

export interface MapStop {
  name: string;
  lat: number;
  lng: number;
}

export interface RouteMapProps {
  stops: MapStop[];
  /** Route line as [lng, lat] pairs (GeoJSON order). */
  line?: [number, number][] | null;
  /** Dashed line = straight-line estimate rather than a real route. */
  estimated?: boolean;
  activeIndex?: number | null;
  onMapClick?: (lat: number, lng: number) => void;
  onStopClick?: (index: number) => void;
  className?: string;
  interactive?: boolean;
  /** How far the map may zoom in when it frames the stops: 13 suits road trips, ~16 a city walk. */
  fitMaxZoom?: number;
}

// Basemap tiles. The default is OpenStreetMap's own raster tiles: free and
// keyless, but meant for modest traffic (operations.osmfoundation.org/policies/tiles).
// For production scale, set NEXT_PUBLIC_MAP_TILE_URL (and optionally a
// _DARK_URL and _ATTRIBUTION) to a provider you have an account with.
const CUSTOM_LIGHT = process.env.NEXT_PUBLIC_MAP_TILE_URL;
const CUSTOM_DARK = process.env.NEXT_PUBLIC_MAP_TILE_DARK_URL;
const TILES = {
  light: CUSTOM_LIGHT || "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  dark: CUSTOM_DARK || CUSTOM_LIGHT || "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
};
// Without a dedicated dark style, dark mode tints the light tiles in CSS.
const FILTER_DARK_TILES = !CUSTOM_DARK;
const ATTRIBUTION =
  process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function stopIcon(n: number, active: boolean) {
  return L.divIcon({
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;
      background:${active ? "#FF6D1D" : "#233846"};color:#fff;font:700 12px/1 var(--font-body),system-ui,sans-serif;
      border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)">${n}</span>`,
  });
}

function fitTo(map: L.Map, stops: MapStop[], line?: [number, number][] | null, maxZoom = 13) {
  const pts: [number, number][] = [
    ...stops.map((s) => [s.lat, s.lng] as [number, number]),
    ...((line ?? []).map(([lng, lat]) => [lat, lng]) as [number, number][]),
  ];
  if (pts.length === 0) return;
  // A single stop: the old regional default, or the requested street-level zoom.
  if (pts.length === 1) map.setView(pts[0], Math.max(map.getZoom(), maxZoom > 13 ? maxZoom : 11));
  else map.fitBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom });
}

/** A route on a Leaflet map. Leaflet draws outside React, so each effect below keeps one layer in step with the props. */
export default function RouteMapInner({
  stops,
  line,
  estimated,
  activeIndex,
  onMapClick,
  onStopClick,
  className,
  interactive = true,
  fitMaxZoom,
}: RouteMapProps) {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const [map, setMap] = useState<L.Map | null>(null);
  const markers = useRef<L.Marker[]>([]);
  // The newest props, for handlers and effects that must not run again on every render.
  const latest = useRef({ stops, line, activeIndex, onMapClick, onStopClick, fitMaxZoom });
  useEffect(() => {
    latest.current = { stops, line, activeIndex, onMapClick, onStopClick, fitMaxZoom };
  });

  // Creates the map when its element appears and removes it with the element.
  const container = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return;
      const created = L.map(el, {
        center: [39.5, -8.0],
        zoom: 6,
        scrollWheelZoom: interactive,
        dragging: interactive,
        zoomControl: interactive,
      });
      created.on("click", (e) => latest.current.onMapClick?.(e.latlng.lat, e.latlng.lng));
      setMap(created);
      return () => {
        created.remove();
        setMap(null);
      };
    },
    [interactive]
  );

  useEffect(() => {
    if (!map) return;
    const tiles = L.tileLayer(dark ? TILES.dark : TILES.light, {
      attribution: ATTRIBUTION,
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);
    return () => void tiles.remove();
  }, [map, dark]);

  const positions = useMemo(
    () =>
      line && line.length > 1
        ? line.map(([lng, lat]) => [lat, lng] as [number, number])
        : stops.map((s) => [s.lat, s.lng] as [number, number]),
    [line, stops]
  );
  useEffect(() => {
    if (!map || positions.length < 2) return;
    const outline = L.polyline(positions, { color: "#ffffff", weight: 9, opacity: 0.9 }).addTo(map);
    const route = L.polyline(positions, {
      color: "#FF6D1D",
      weight: 5,
      opacity: 1,
      dashArray: estimated ? "2 10" : undefined,
      lineCap: "round",
    }).addTo(map);
    return () => {
      outline.remove();
      route.remove();
    };
  }, [map, positions, estimated]);

  // Markers are rebuilt only when a stop is added, moved or renamed.
  const markersKey = JSON.stringify(stops.map((s) => [s.name, s.lat, s.lng]));
  useEffect(() => {
    if (!map) return;
    const created = latest.current.stops.map((s, i) => {
      // Text, not HTML: people name their own stops.
      const name = document.createElement("span");
      name.textContent = s.name;
      return L.marker([s.lat, s.lng], { icon: stopIcon(i + 1, latest.current.activeIndex === i) })
        .bindTooltip(name, { direction: "top", offset: [0, -14] })
        .on("click", () => latest.current.onStopClick?.(i))
        .addTo(map);
    });
    markers.current = created;
    return () => created.forEach((marker) => marker.remove());
  }, [map, markersKey]);
  useEffect(() => {
    markers.current.forEach((marker, i) => marker.setIcon(stopIcon(i + 1, activeIndex === i)));
  }, [activeIndex]);

  // Frames the route when the set of stops changes, not on every render.
  const placesKey = stops.map((s) => `${s.lat.toFixed(4)},${s.lng.toFixed(4)}`).join("|");
  useEffect(() => {
    if (map) fitTo(map, latest.current.stops, latest.current.line, latest.current.fitMaxZoom);
  }, [map, placesKey]);

  // Keeps Leaflet's size in sync with its container (panels, sheets) and, when
  // the map was hidden and becomes visible (the phone Map tab), frames the route.
  useEffect(() => {
    if (!map) return;
    const el = map.getContainer();
    let wasHidden = el.clientWidth === 0 || el.clientHeight === 0;
    const ro = new ResizeObserver(() => {
      map.invalidateSize();
      const hidden = el.clientWidth === 0 || el.clientHeight === 0;
      if (wasHidden && !hidden) fitTo(map, latest.current.stops, latest.current.line, latest.current.fitMaxZoom);
      wasHidden = hidden;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);

  return (
    // The outer element carries the classes that change: Leaflet adds its own to the inner one.
    // `isolate` keeps Leaflet's internal z-indexes (400+) from painting over the sticky header.
    <div
      className={["isolate", className, dark && FILTER_DARK_TILES ? "map-tiles-dark" : ""].filter(Boolean).join(" ")}
      style={{ height: "100%", width: "100%" }}
    >
      <div ref={container} style={{ height: "100%", width: "100%" }} />
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  MapPin, 
  Navigation, 
  Clock, 
  Copy, 
  Check, 
  Maximize2, 
  Compass, 
  Layers, 
  ExternalLink
} from 'lucide-react';
import { BookingState } from '../types';
import {
  calculateEstimatedKilometers,
  estimateDriveMinutes,
  formatDuration,
  detectRouteCorridor
} from '../utils/pricing';

interface BarcelonaRouteMapProps {
  state: BookingState;
  onUpdateCoords?: (type: 'pickup' | 'dropoff', coords: { lat: number; lng: number }, name?: string) => void;
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const BarcelonaRouteMap: React.FC<BarcelonaRouteMapProps> = ({
  state,
  onUpdateCoords
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const [mapStyle, setMapStyle] = useState<'dark' | 'streets'>('dark');
  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);
  const [activePinSelection, setActivePinSelection] = useState<'pickup' | 'dropoff'>('dropoff');
  const activePinSelectionRef = useRef<'pickup' | 'dropoff'>(activePinSelection);
  const onUpdateCoordsRef = useRef(onUpdateCoords);

  useEffect(() => {
    activePinSelectionRef.current = activePinSelection;
  }, [activePinSelection]);

  useEffect(() => {
    onUpdateCoordsRef.current = onUpdateCoords;
  }, [onUpdateCoords]);

  const pickup = state.pickupCoords || { lat: 41.2882, lng: 2.0722 }; // BCN T1
  const dropoff = state.dropoffCoords || { lat: 41.3916, lng: 2.1649 }; // Passeig de Gràcia

  const km = calculateEstimatedKilometers(state);
  const miles = Math.round(km * 0.621371 * 10) / 10;
  const minutes = estimateDriveMinutes(state, km);
  const durationLabel = formatDuration(minutes);
  const corridor = detectRouteCorridor(state);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [41.35, 2.12],
        zoom: 12,
        minZoom: 4,
        zoomControl: false,
        attributionControl: true
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      mapInstanceRef.current = map;
      routeLayerRef.current = L.layerGroup().addTo(map);

      // Map click handler to place pin
      map.on('click', (e: L.LeafletMouseEvent) => {
        if (onUpdateCoordsRef.current) {
          const lat = parseFloat(e.latlng.lat.toFixed(5));
          const lng = parseFloat(e.latlng.lng.toFixed(5));
          const approxName = `Pinned Location (${lat}° N, ${lng}° ${lng >= 0 ? 'E' : 'W'})`;
          onUpdateCoordsRef.current(activePinSelectionRef.current, { lat, lng }, approxName);
        }
      });
      // Ensure tiles fill container after layout settles (especially on mobile)
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 150);
    }

    return () => {
      // Cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Tile Layer when mapStyle changes (free OpenStreetMap, no API key required)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove existing tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      className: mapStyle === 'dark' ? 'dark-osm-tiles' : ''
    }).addTo(map);
  }, [mapStyle]);

  // Update Markers and Polyline Route
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = routeLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. Pick-up Marker (Gold)
    const pickupIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
          <div style="background: linear-gradient(135deg, #e5be65, #a67d16); color: #07090e; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 9999px; box-shadow: 0 4px 15px rgba(197, 155, 39, 0.5); white-space: nowrap; border: 1.5px solid #ffffff;">
            A · Pick-Up
          </div>
          <div style="width: 14px; height: 14px; background: #e5be65; border: 3px solid #07090e; border-radius: 50%; box-shadow: 0 0 12px #e5be65; margin-top: -3px;"></div>
        </div>
      `,
      iconSize: [0, 0]
    });

    const pickupMarker = L.marker([pickup.lat, pickup.lng], { icon: pickupIcon })
      .bindPopup(`
        <div style="padding: 4px; font-size: 12px;">
          <strong style="color: #e5be65;">Pick-Up Point</strong><br/>
          <span>${escapeHtml(state.pickup)}</span><br/>
          <small style="color: #94a3b8; font-family: monospace;">${pickup.lat.toFixed(4)}° N, ${pickup.lng.toFixed(4)}° E</small>
        </div>
      `);
    layerGroup.addLayer(pickupMarker);

    // 2. Drop-off Marker (Emerald)
    const dropoffIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
          <div style="background: linear-gradient(135deg, #10b981, #047857); color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 9999px; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.5); white-space: nowrap; border: 1.5px solid #ffffff;">
            B · Destination
          </div>
          <div style="width: 14px; height: 14px; background: #10b981; border: 3px solid #07090e; border-radius: 50%; box-shadow: 0 0 12px #10b981; margin-top: -3px;"></div>
        </div>
      `,
      iconSize: [0, 0]
    });

    const dropoffMarker = L.marker([dropoff.lat, dropoff.lng], { icon: dropoffIcon })
      .bindPopup(`
        <div style="padding: 4px; font-size: 12px;">
          <strong style="color: #10b981;">Destination Point</strong><br/>
          <span>${escapeHtml(state.dropoff)}</span><br/>
          <small style="color: #94a3b8; font-family: monospace;">${dropoff.lat.toFixed(4)}° N, ${dropoff.lng.toFixed(4)}° E</small>
        </div>
      `);
    layerGroup.addLayer(dropoffMarker);

    // 3. Intermediate stops if any
    const points: [number, number][] = [[pickup.lat, pickup.lng]];

    if (state.intermediateStops && state.intermediateStops.length > 0) {
      state.intermediateStops.forEach((stop, i) => {
        if (stop.coords) {
          points.push([stop.coords.lat, stop.coords.lng]);
          const stopIcon = L.divIcon({
            className: 'custom-leaflet-marker',
            html: `
              <div style="position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
                <div style="background: #242c3e; color: #e5be65; font-weight: 700; font-size: 10px; padding: 2px 7px; border-radius: 6px; border: 1px solid #c59b27;">
                  Stop ${i + 1}
                </div>
                <div style="width: 10px; height: 10px; background: #c59b27; border-radius: 50%;"></div>
              </div>
            `,
            iconSize: [0, 0]
          });
          const stopMarker = L.marker([stop.coords.lat, stop.coords.lng], { icon: stopIcon })
            .bindPopup(`<strong>Stop #${i + 1}:</strong> ${escapeHtml(stop.address)}`);
          layerGroup.addLayer(stopMarker);
        }
      });
    }

    points.push([dropoff.lat, dropoff.lng]);

    // 4. Generate curved / realistic route segments scaled to distance
    const latDiff = dropoff.lat - pickup.lat;
    const lngDiff = dropoff.lng - pickup.lng;
    const span = Math.hypot(latDiff, lngDiff);
    const curveOffset = Math.min(0.45, Math.max(0.004, span * 0.08));
    const midLat = (pickup.lat + dropoff.lat) / 2 + curveOffset * (lngDiff >= 0 ? 0.6 : -0.6);
    const midLng = (pickup.lng + dropoff.lng) / 2 - curveOffset * (latDiff >= 0 ? 0.4 : -0.4);

    const routeCurve: [number, number][] = [
      [pickup.lat, pickup.lng],
      [midLat, midLng],
      [dropoff.lat, dropoff.lng]
    ];

    // Background track line
    const bgLine = L.polyline(routeCurve, {
      color: '#161c28',
      weight: 8,
      opacity: 0.8
    });
    layerGroup.addLayer(bgLine);

    // Glowing Gold Active Corridor
    const activeRouteLine = L.polyline(routeCurve, {
      color: '#e5be65',
      weight: 4,
      opacity: 0.95,
      dashArray: '8, 8',
      lineCap: 'round'
    });
    layerGroup.addLayer(activeRouteLine);

    // Fit bounds with comfortable padding across city or cross-border corridors
    if (span < 0.0005) {
      map.setView([pickup.lat, pickup.lng], 13);
    } else {
      const bounds = L.latLngBounds([
        [pickup.lat, pickup.lng],
        [dropoff.lat, dropoff.lng]
      ]);
      map.fitBounds(bounds, {
        padding: [55, 55],
        maxZoom: span > 2 ? 7 : span > 0.5 ? 10 : 14
      });
    }
  }, [pickup.lat, pickup.lng, dropoff.lat, dropoff.lng, state.intermediateStops]);

  const copyCoordinates = (label: string, lat: number, lng: number) => {
    const text = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    navigator.clipboard.writeText(text);
    setCopiedCoords(label);
    setTimeout(() => setCopiedCoords(null), 2000);
  };

  return (
    <div className="bg-luxury-950 border border-luxury-800 rounded-3xl overflow-hidden shadow-2xl relative">
      {/* Interactive Top Information Strip */}
      <div className="p-4 sm:p-5 border-b border-luxury-800 bg-luxury-900/90 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              {corridor.region} Route Map
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {corridor.note}
          </p>
        </div>

        {/* Telemetry Metrics */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-xl bg-luxury-950 border border-gold-500/40 text-gold-400 flex items-center gap-1.5 shadow-sm">
            <Navigation className="w-3.5 h-3.5" />
            <span className="font-bold">{km} km</span>
            <span className="text-slate-500 text-[10px]">({miles} mi)</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-luxury-950 border border-luxury-700 text-slate-200 flex items-center gap-1.5 shadow-sm">
            <Clock className="w-3.5 h-3.5 text-gold-400" />
            <span>~{durationLabel}</span>
          </div>

          {/* Map theme switcher */}
          <button
            type="button"
            onClick={() => setMapStyle(mapStyle === 'dark' ? 'streets' : 'dark')}
            className="px-2.5 py-1.5 rounded-xl bg-luxury-800 hover:bg-luxury-700 border border-luxury-700 text-slate-300 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Toggle map style"
          >
            <Layers className="w-3.5 h-3.5 text-gold-400" />
            <span className="hidden sm:inline capitalize">{mapStyle} Layer</span>
          </button>
        </div>
      </div>

      {/* Coordinate Verification Badges */}
      <div className="px-4 py-2.5 bg-luxury-950/95 border-b border-luxury-800 text-[11px] font-mono grid grid-cols-1 sm:grid-cols-2 gap-2">
        {/* Pickup Coordinate */}
        <div className="flex items-center justify-between bg-luxury-900/80 px-3 py-1.5 rounded-lg border border-luxury-800">
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-gold-400"></span>
            <span className="text-slate-400 font-sans">Pick-up:</span>
            <span className="text-gold-300 font-semibold truncate">
              {pickup.lat.toFixed(4)}° N, {pickup.lng.toFixed(4)}° E
            </span>
          </div>
          <button
            type="button"
            onClick={() => copyCoordinates('pickup', pickup.lat, pickup.lng)}
            className="text-slate-400 hover:text-white p-1 ml-2 transition-colors shrink-0"
            title="Copy coordinates"
          >
            {copiedCoords === 'pickup' ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Dropoff Coordinate */}
        <div className="flex items-center justify-between bg-luxury-900/80 px-3 py-1.5 rounded-lg border border-luxury-800">
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-slate-400 font-sans">Drop-off:</span>
            <span className="text-emerald-300 font-semibold truncate">
              {dropoff.lat.toFixed(4)}° N, {dropoff.lng.toFixed(4)}° E
            </span>
          </div>
          <button
            type="button"
            onClick={() => copyCoordinates('dropoff', dropoff.lat, dropoff.lng)}
            className="text-slate-400 hover:text-white p-1 ml-2 transition-colors shrink-0"
            title="Copy coordinates"
          >
            {copiedCoords === 'dropoff' ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Map Interactive Canvas */}
      <div className="relative">
        <div ref={mapContainerRef} className="h-72 sm:h-80 w-full z-0" />

        {/* Map Click Instructions Overlay Pill */}
        <div className="absolute top-3 left-3 z-10 bg-luxury-950/85 backdrop-blur-md border border-luxury-700/80 rounded-xl p-2 sm:px-3 sm:py-2 text-xs flex items-center gap-2 text-slate-300 shadow-xl">
          <span className="text-slate-400 text-[11px] hidden sm:inline">Set Pin by Click:</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActivePinSelection('pickup')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                activePinSelection === 'pickup'
                  ? 'bg-gold-500 text-luxury-950 shadow-sm'
                  : 'bg-luxury-800 text-slate-300 hover:text-white'
              }`}
            >
              Pick-Up (A)
            </button>
            <button
              type="button"
              onClick={() => setActivePinSelection('dropoff')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                activePinSelection === 'dropoff'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-luxury-800 text-slate-300 hover:text-white'
              }`}
            >
              Drop-Off (B)
            </button>
          </div>
        </div>

        {/* Direct Google Maps Navigation Link */}
        <div className="absolute bottom-3 left-3 z-10">
          <a
            href={`https://www.google.com/maps/dir/?api=1&origin=${pickup.lat},${pickup.lng}&destination=${dropoff.lat},${dropoff.lng}&travelmode=driving`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-luxury-900/90 hover:bg-luxury-800 backdrop-blur-md border border-luxury-700 text-[11px] text-gold-400 font-semibold shadow-lg transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>
        </div>
      </div>

      {/* Dynamic Corridor & Dispatch Notes */}
      <div className="p-3.5 bg-luxury-900/60 border-t border-luxury-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <span className="text-gold-400">●</span>
          <span>
            {corridor.region} · Est. Tolls/Permits: €{corridor.tollsEur} ({corridor.note})
          </span>
        </span>
        <span className="text-emerald-400 font-medium">
          {corridor.isCrossBorder
            ? 'Cross-Border Permits & Border Wait Included'
            : '60-Min Airport Gate Waiting Time Included'}
        </span>
      </div>
    </div>
  );
};

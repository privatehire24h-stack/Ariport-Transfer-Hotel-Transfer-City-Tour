import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin,
  Navigation,
  Radio,
  Square,
  ExternalLink,
  AlertCircle,
  Crosshair
} from 'lucide-react';
import { RosterDriver } from '../utils/driverRoster';

export interface LiveDriverLocation {
  driverId: string;
  name: string;
  phone: string;
  plate: string;
  vehicleLabel: string;
  lat: number;
  lng: number;
  accuracy?: number;
  heading?: number | null;
  speed?: number | null;
  status: string;
  updatedAt: string;
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatAgo(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

interface DriversLiveMapProps {
  roster: RosterDriver[];
  defaultDriverId?: string;
}

export const DriversLiveMap: React.FC<DriversLiveMapProps> = ({ roster, defaultDriverId }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const activeShareIdRef = useRef<string | null>(null);
  const sessionTokenRef = useRef<string | null>(null);

  const [locations, setLocations] = useState<LiveDriverLocation[]>([]);
  const [selectedDriverId, setSelectedDriverId] = useState<string>(defaultDriverId || roster[0]?.id || 'default-jordi');
  const [driverStatus, setDriverStatus] = useState<string>('Available');
  const [isSharing, setIsSharing] = useState<boolean>(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [myAccuracy, setMyAccuracy] = useState<number | null>(null);
  const [lastPingTime, setLastPingTime] = useState<string | null>(null);
  const [connectionState, setConnectionState] = useState<'connecting' | 'live' | 'offline'>('connecting');

  // Keep selectedDriverId valid if roster changes
  useEffect(() => {
    if (!roster.some((d) => d.id === selectedDriverId) && roster[0]) {
      setSelectedDriverId(roster[0].id);
    }
  }, [roster, selectedDriverId]);

  // Initialize Leaflet map with free OpenStreetMap dark-styled tiles
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [41.3851, 2.1734], // Barcelona default view
      zoom: 12,
      minZoom: 4,
      zoomControl: false,
      attributionControl: true
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      className: 'dark-osm-tiles'
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Subscribe to authoritative server SSE stream for live driver positions
  useEffect(() => {
    let closed = false;
    let source: EventSource | null = null;

    const fetchInitial = async () => {
      try {
        const res = await fetch('/api/drivers/locations');
        if (!res.ok) return;
        const data = await res.json();
        if (!closed && Array.isArray(data.locations)) {
          setLocations(data.locations);
        }
      } catch {
        // SSE will handle reconnect
      }
    };

    void fetchInitial();

    try {
      source = new EventSource('/api/drivers/locations/stream');
      source.onopen = () => {
        if (!closed) setConnectionState('live');
      };
      source.onmessage = (event) => {
        if (closed) return;
        try {
          const data = JSON.parse(event.data);
          if (Array.isArray(data.locations)) {
            setLocations(data.locations);
            setConnectionState('live');
          }
        } catch {
          // Ignore malformed event
        }
      };
      source.onerror = () => {
        if (!closed) setConnectionState('offline');
      };
    } catch {
      setConnectionState('offline');
    }

    return () => {
      closed = true;
      source?.close();
    };
  }, []);

  // Update Leaflet markers whenever live server locations change
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (locations.length === 0) return;

    const latLngs: L.LatLngExpression[] = [];

    locations.forEach((loc) => {
      const point: L.LatLngExpression = [loc.lat, loc.lng];
      latLngs.push(point);

      const safeName = escapeHtml(loc.name);
      const safePlate = escapeHtml(loc.plate);
      const safeVehicle = escapeHtml(loc.vehicleLabel);
      const safePhone = escapeHtml(loc.phone);
      const safeStatus = escapeHtml(loc.status);

      const markerIcon = L.divIcon({
        className: 'mrdriver-live-marker',
        html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
          <div style="background:#0e121b;color:#f5dc99;border:1.5px solid #c59b27;border-radius:8px;padding:2px 7px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.65);">${safeName}</div>
          <div style="width:14px;height:14px;border-radius:9999px;background:#10b981;border:2.5px solid #ffffff;box-shadow:0 0 12px rgba(16,185,129,0.85);margin-top:3px;"></div>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });

      const googleMapsLink = `https://www.google.com/maps?q=${encodeURIComponent(`${loc.lat},${loc.lng}`)}`;
      const marker = L.marker(point, { icon: markerIcon }).bindPopup(
        `<div style="min-width:190px;font-size:12px;line-height:1.45;">
          <div style="font-weight:700;color:#ffffff;font-size:13px;">${safeName}</div>
          <div style="color:#e5be65;font-size:11px;margin-bottom:4px;">${safeStatus}</div>
          ${safeVehicle ? `<div style="color:#cbd5e1;">${safeVehicle}</div>` : ''}
          ${safePlate ? `<div style="color:#94a3b8;font-family:monospace;">${safePlate}</div>` : ''}
          ${safePhone ? `<div style="color:#cbd5e1;font-family:monospace;margin-top:2px;">${safePhone}</div>` : ''}
          ${typeof loc.accuracy === 'number' ? `<div style="color:#94a3b8;font-size:11px;margin-top:4px;">GPS accuracy: ±${loc.accuracy} m</div>` : ''}
          <div style="color:#94a3b8;font-size:11px;">Updated: ${escapeHtml(formatAgo(loc.updatedAt))}</div>
          <a href="${googleMapsLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;color:#e5be65;font-weight:600;text-decoration:underline;">Open in Google Maps</a>
        </div>`
      );

      marker.addTo(layer);
    });

    if (latLngs.length === 1) {
      map.setView(latLngs[0], Math.max(map.getZoom(), 14), { animate: true });
    } else if (latLngs.length > 1) {
      map.fitBounds(L.latLngBounds(latLngs), { padding: [48, 48], maxZoom: 15 });
    }
  }, [locations]);

  // Stop sharing cleanly on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (activeShareIdRef.current) {
        const headers: Record<string, string> = {};
        if (sessionTokenRef.current) {
          headers['X-Driver-Token'] = sessionTokenRef.current;
        }
        void fetch(`/api/drivers/location/${encodeURIComponent(activeShareIdRef.current)}`, {
          method: 'DELETE',
          headers,
          keepalive: true
        }).catch(() => {});
        sessionTokenRef.current = null;
      }
    };
  }, []);

  const sendPositionToServer = async (driver: RosterDriver, coords: GeolocationCoordinates, status: string) => {
    try {
      const res = await fetch('/api/drivers/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverId: driver.id,
          name: driver.name,
          phone: driver.phone,
          plate: driver.plate,
          vehicleLabel: driver.vehicleLabel,
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy: coords.accuracy,
          heading: coords.heading,
          speed: coords.speed,
          status,
          ...(sessionTokenRef.current ? { sessionToken: sessionTokenRef.current } : {})
        })
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (typeof data?.sessionToken === 'string' && data.sessionToken) {
          sessionTokenRef.current = data.sessionToken;
        }
        setMyAccuracy(Math.round(coords.accuracy));
        setLastPingTime(new Date().toISOString());
        setGeoError(null);
      } else {
        const errData = await res.json().catch(() => ({}));
        setGeoError(typeof errData?.error === 'string' ? errData.error : 'Could not publish GPS location to the server.');
      }
    } catch {
      setGeoError('Network issue while sending GPS update. Retrying on next movement.');
    }
  };

  const handleStartSharing = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('Live GPS is not supported by this browser or device.');
      return;
    }

    const driver = roster.find((d) => d.id === selectedDriverId) || roster[0];
    if (!driver) return;

    activeShareIdRef.current = driver.id;
    setIsSharing(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        void sendPositionToServer(driver, position.coords, driverStatus);
      },
      (err) => {
        setIsSharing(false);
        activeShareIdRef.current = null;
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('Location permission denied. Allow location access in browser settings to share live GPS.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGeoError('GPS signal unavailable right now. Please try again outdoors or enable device location.');
        } else {
          setGeoError('Location request timed out. Please tap Share Live Location again.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000
      }
    );
  };

  const handleStopSharing = async () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    const idToClear = activeShareIdRef.current;
    const tokenToClear = sessionTokenRef.current;
    activeShareIdRef.current = null;
    sessionTokenRef.current = null;
    setIsSharing(false);
    setMyAccuracy(null);
    setLastPingTime(null);
    setGeoError(null);

    if (idToClear) {
      try {
        const headers: Record<string, string> = {};
        if (tokenToClear) headers['X-Driver-Token'] = tokenToClear;
        await fetch(`/api/drivers/location/${encodeURIComponent(idToClear)}`, { method: 'DELETE', headers });
      } catch {
        // Ignore network failure on stop
      }
    }
  };

  const handleFocusDriver = (loc: LiveDriverLocation) => {
    mapRef.current?.setView([loc.lat, loc.lng], 15, { animate: true });
  };

  return (
    <section className="bg-luxury-900 border border-luxury-800 rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-luxury-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Radio className={`w-4 h-4 shrink-0 ${locations.length > 0 ? 'text-emerald-400' : 'text-gold-400'}`} />
            <span className={locations.length > 0 ? 'text-emerald-400' : 'text-gold-400'}>
              {locations.length} {locations.length === 1 ? 'driver' : 'drivers'} live now
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">
              {connectionState === 'live' ? 'Live feed connected' : connectionState === 'connecting' ? 'Connecting…' : 'Reconnecting…'}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">All Drivers Live Location</h3>
          <p className="text-xs text-slate-400">
            Drivers share real browser GPS from their phone or laptop so Admin and dispatch can track everyone on one map.
          </p>
        </div>

        {/* Share Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select driver to share location"
            value={selectedDriverId}
            disabled={isSharing}
            onChange={(e) => setSelectedDriverId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-luxury-950 border border-luxury-700 text-xs text-white disabled:opacity-60 focus:outline-none focus:border-gold-500"
          >
            {roster.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.city})
              </option>
            ))}
          </select>

          <select
            aria-label="Driver duty status"
            value={driverStatus}
            disabled={isSharing}
            onChange={(e) => setDriverStatus(e.target.value)}
            className="px-3 py-2 rounded-xl bg-luxury-950 border border-luxury-700 text-xs text-white disabled:opacity-60 focus:outline-none focus:border-gold-500"
          >
            <option value="Available">Available</option>
            <option value="En Route">En Route</option>
            <option value="At Terminal">At Terminal</option>
            <option value="With Passenger">With Passenger</option>
          </select>

          {!isSharing ? (
            <button
              type="button"
              onClick={handleStartSharing}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Share Live Location</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleStopSharing()}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5 fill-white" />
              <span>Stop Sharing</span>
            </button>
          )}
        </div>
      </div>

      {/* Live sharing status or error */}
      {geoError && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{geoError}</span>
        </div>
      )}

      {isSharing && !geoError && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium">
            Sharing live GPS for {roster.find((d) => d.id === activeShareIdRef.current)?.name || 'Driver'}
          </span>
          <span className="font-mono text-[11px] text-emerald-200 tabular-nums">
            {myAccuracy !== null ? `±${myAccuracy} m` : 'Acquiring GPS…'}
            {lastPingTime ? ` · Updated ${formatAgo(lastPingTime)}` : ''}
          </span>
        </div>
      )}

      {/* Map Container */}
      <div className="relative rounded-2xl overflow-hidden border border-luxury-800 bg-luxury-950 h-[340px] sm:h-[380px]">
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {locations.length === 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
            <div className="px-4 py-2 rounded-xl bg-luxury-950/90 border border-luxury-700 text-xs text-slate-300 shadow-lg text-center">
              No drivers sharing live GPS yet — choose a driver above and tap <strong className="text-white">Share Live Location</strong>.
            </div>
          </div>
        )}
      </div>

      {/* Active Drivers List */}
      {locations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {locations.map((loc) => (
            <div
              key={loc.driverId}
              className="p-3.5 rounded-xl bg-luxury-950 border border-luxury-800 flex flex-col justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white truncate">{loc.name}</span>
                  <span className="text-emerald-400 font-medium shrink-0">{loc.status}</span>
                </div>
                <p className="text-slate-400 font-mono truncate">
                  {loc.plate || loc.vehicleLabel || 'Executive Vehicle'}
                </p>
                <p className="text-slate-500 font-mono text-[11px] tabular-nums">
                  {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                  {typeof loc.accuracy === 'number' ? ` · ±${loc.accuracy}m` : ''}
                  {` · ${formatAgo(loc.updatedAt)}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleFocusDriver(loc)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-luxury-800 hover:bg-luxury-700 text-gold-300 font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Focus</span>
                </button>
                <a
                  href={`https://www.google.com/maps?q=${encodeURIComponent(`${loc.lat},${loc.lng}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-luxury-800 hover:bg-luxury-700 text-slate-200 font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Maps</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

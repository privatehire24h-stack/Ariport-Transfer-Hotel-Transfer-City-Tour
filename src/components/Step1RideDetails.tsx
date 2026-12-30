import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Clock,
  Plane,
  Calendar,
  Users,
  Briefcase,
  Plus,
  Trash2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Navigation,
  Globe,
  Receipt
} from 'lucide-react';
import { BookingState, FixedRoute, GeoCoordinate } from '../types';
import {
  FIXED_BARCELONA_ROUTES,
  BARCELONA_COORDINATES
} from '../data/routes';
import { LUXURY_FLEET } from '../data/fleet';
import {
  calculateEstimatedKilometers,
  estimateDriveMinutes,
  formatDuration,
  detectRouteCorridor,
  computeBookingPrice
} from '../utils/pricing';
import { BarcelonaRouteMap } from './BarcelonaRouteMap';
import { GooglePlacesAutocomplete } from './GooglePlacesAutocomplete';
import { BarcelonaHighlights } from './BarcelonaHighlights';

type RegionFilter = 'all' | 'barcelona' | 'spain' | 'andorra' | 'france';

const REGION_TABS: { id: RegionFilter; label: string }[] = [
  { id: 'all', label: 'All Regions' },
  { id: 'barcelona', label: 'Barcelona' },
  { id: 'spain', label: 'Spain' },
  { id: 'andorra', label: 'Andorra' },
  { id: 'france', label: 'France' }
];

const BARCELONA_KEYS = new Set([
  'bcn_t1',
  'bcn_t2',
  'mandarin_oriental',
  'w_barcelona',
  'hotel_arts',
  'el_palace',
  'port_cruises',
  'sagrada_familia',
  'park_guell',
  'barceloneta_beach',
  'camp_nou',
  'sitges',
  'montserrat',
  'costa_brava',
  'girona_airport',
  'tarragona',
  'lleida'
]);

const matchesRegionPreset = (key: string, item: GeoCoordinate, region: RegionFilter): boolean => {
  if (region === 'all') return true;
  if (region === 'barcelona') return BARCELONA_KEYS.has(key);
  if (region === 'spain') return item.country === 'ES' && !BARCELONA_KEYS.has(key);
  if (region === 'andorra') return item.country === 'AD';
  if (region === 'france') return item.country === 'FR';
  return true;
};

const matchesRegionRoute = (route: FixedRoute, region: RegionFilter): boolean => {
  if (region === 'all') return true;
  if (region === 'andorra') return route.country === 'AD';
  if (region === 'france') return route.country === 'FR';
  if (region === 'spain') return route.country === 'ES' && route.zone.toLowerCase().includes('spain');
  if (region === 'barcelona') return route.country === 'ES' && !route.zone.toLowerCase().includes('spain');
  return true;
};

interface Step1RideDetailsProps {
  bookingState: BookingState;
  updateState: (updates: Partial<BookingState>) => void;
  onNext: () => void;
}

export const Step1RideDetails: React.FC<Step1RideDetailsProps> = ({
  bookingState,
  updateState,
  onNext
}) => {
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');

  const selectedVehicle =
    LUXURY_FLEET.find((v) => v.id === bookingState.selectedVehicleId) || LUXURY_FLEET[0];
  const liveKm = calculateEstimatedKilometers(bookingState);
  const liveMinutes = estimateDriveMinutes(bookingState, liveKm);
  const liveDuration = formatDuration(liveMinutes);
  const liveCorridor = detectRouteCorridor(bookingState);
  const livePrice = computeBookingPrice(bookingState, selectedVehicle);

  const filteredRoutes = FIXED_BARCELONA_ROUTES.filter((route) =>
    matchesRegionRoute(route, regionFilter)
  );
  const filteredPresets = Object.entries(BARCELONA_COORDINATES).filter(([key, item]) =>
    matchesRegionPreset(key, item, regionFilter)
  );

  // Quick preset location selection with coordinates
  const handleSelectPreset = (field: 'pickup' | 'dropoff', presetKey: string) => {
    const item = BARCELONA_COORDINATES[presetKey];
    if (!item) return;

    if (field === 'pickup') {
      updateState({
        pickup: item.name,
        pickupCoords: { lat: item.lat, lng: item.lng }
      });
    } else {
      updateState({
        dropoff: item.name,
        dropoffCoords: { lat: item.lat, lng: item.lng }
      });
    }
  };

  // Swap pickup & dropoff along with their coordinates
  const handleSwapLocations = () => {
    updateState({
      pickup: bookingState.dropoff,
      dropoff: bookingState.pickup,
      pickupCoords: bookingState.dropoffCoords,
      dropoffCoords: bookingState.pickupCoords
    });
  };

  // Map pin click handler
  const handleMapCoordUpdate = (
    type: 'pickup' | 'dropoff',
    coords: { lat: number; lng: number },
    addressName?: string
  ) => {
    if (type === 'pickup') {
      updateState({
        pickup: addressName || `Pinned Pick-Up (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
        pickupCoords: coords
      });
    } else {
      updateState({
        dropoff: addressName || `Pinned Destination (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
        dropoffCoords: coords
      });
    }
  };

  // Intermediate stops
  const handleAddStop = () => {
    if (bookingState.intermediateStops.length >= 3) return;
    updateState({
      intermediateStops: [...bookingState.intermediateStops, { address: '' }]
    });
  };

  const handleUpdateStop = (index: number, val: string) => {
    const updated = [...bookingState.intermediateStops];
    updated[index] = { address: val };
    updateState({ intermediateStops: updated });
  };

  const handleRemoveStop = (index: number) => {
    const updated = bookingState.intermediateStops.filter((_, i) => i !== index);
    updateState({ intermediateStops: updated });
  };

  // Passenger & luggage counter
  const handleAdjustCount = (type: 'passengers' | 'luggage', delta: number) => {
    if (type === 'passengers') {
      const next = Math.max(1, Math.min(8, bookingState.passengers + delta));
      updateState({ passengers: next });
    } else {
      const next = Math.max(0, Math.min(10, bookingState.luggage + delta));
      updateState({ luggage: next });
    }
  };

  // Proceed to Step 2 with automatic graceful fallbacks
  const handleProceed = () => {
    let date = bookingState.date;
    let time = bookingState.time;
    if (!date) {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      date = d.toISOString().split('T')[0];
    }
    if (!time) {
      time = '14:30';
    }

    let pickup = bookingState.pickup.trim();
    let dropoff = bookingState.dropoff.trim();
    let pickupCoords = bookingState.pickupCoords;
    let dropoffCoords = bookingState.dropoffCoords;

    if (bookingState.rideType === 'distance') {
      if (!pickup) {
        pickup = BARCELONA_COORDINATES.bcn_t1.name;
        pickupCoords = { lat: BARCELONA_COORDINATES.bcn_t1.lat, lng: BARCELONA_COORDINATES.bcn_t1.lng };
      }
      if (!dropoff) {
        dropoff = BARCELONA_COORDINATES.mandarin_oriental.name;
        dropoffCoords = { lat: BARCELONA_COORDINATES.mandarin_oriental.lat, lng: BARCELONA_COORDINATES.mandarin_oriental.lng };
      }
    } else if (bookingState.rideType === 'hourly') {
      if (!pickup) {
        pickup = BARCELONA_COORDINATES.bcn_t1.name;
        pickupCoords = { lat: BARCELONA_COORDINATES.bcn_t1.lat, lng: BARCELONA_COORDINATES.bcn_t1.lng };
      }
    } else if (bookingState.rideType === 'flat') {
      const route = FIXED_BARCELONA_ROUTES.find(r => r.id === bookingState.flatRouteId) || FIXED_BARCELONA_ROUTES[0];
      pickup = route.from;
      dropoff = route.to;
      pickupCoords = route.fromCoords;
      dropoffCoords = route.toCoords;
    }

    updateState({ date, time, pickup, dropoff, pickupCoords, dropoffCoords });
    onNext();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title & Description with MR DRIVER Brand Emblem */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-gold-400 text-xs uppercase tracking-widest font-semibold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>MR DRIVER · Spain, Andorra &amp; France Chauffeur Service</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
            Enter Journey Route &amp; Coordinates
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Search any airport, hotel, ski resort, or city address across Spain, Andorra, and France for instant distance, toll, and fare calculation.
          </p>
        </div>

        {/* MR DRIVER Emblem thumbnail */}
        <div className="flex items-center gap-3 p-2 rounded-2xl bg-luxury-950 border border-luxury-800 self-start sm:self-auto">
          <img
            src="/assets/aistudio/mr-driver-logo_25654bc1.jpg"
            alt="MR DRIVER"
            className="w-10 h-10 rounded-xl object-cover border border-gold-500/40 shadow-md"
          />
          <div className="pr-2 leading-tight">
            <span className="text-xs font-bold text-white uppercase block font-serif tracking-wider">
              MR DRIVER
            </span>
            <span className="text-[10px] text-gold-400 font-mono">
              ES · AD · FR
            </span>
          </div>
        </div>
      </div>

      {/* Service Type Tab Bar */}
      <div className="p-1.5 rounded-2xl bg-luxury-900 border border-luxury-800 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => updateState({ rideType: 'distance' })}
          className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2.5 ${
            bookingState.rideType === 'distance'
              ? 'bg-gradient-to-r from-gold-400 to-gold-500 text-luxury-950 shadow-md font-bold'
              : 'text-slate-300 hover:text-white hover:bg-luxury-800/60'
          }`}
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>Distance (Point-to-Point)</span>
        </button>

        <button
          type="button"
          onClick={() =>
            updateState({
              rideType: 'hourly',
              hours: Math.min(8, Math.max(2, bookingState.hours))
            })
          }
          className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2.5 ${
            bookingState.rideType === 'hourly'
              ? 'bg-gradient-to-r from-gold-400 to-gold-500 text-luxury-950 shadow-md font-bold'
              : 'text-slate-300 hover:text-white hover:bg-luxury-800/60'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Hourly (City / 40 km)</span>
        </button>

        <button
          type="button"
          onClick={() => updateState({ rideType: 'flat' })}
          className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2.5 ${
            bookingState.rideType === 'flat'
              ? 'bg-gradient-to-r from-gold-400 to-gold-500 text-luxury-950 shadow-md font-bold'
              : 'text-slate-300 hover:text-white hover:bg-luxury-800/60'
          }`}
        >
          <Plane className="w-4 h-4" />
          <span>Fixed &amp; Cross-Border Routes</span>
        </button>
      </div>

      {/* Dynamic Fields Section */}
      <div className="space-y-6">
        {/* DISTANCE MODE WITH GOOGLE MAPS PLACES AUTOCOMPLETE */}
        {bookingState.rideType === 'distance' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
              {/* Pickup Field with Google Places Autocomplete */}
              <div className="relative">
                <GooglePlacesAutocomplete
                  label="Pick-Up Location (Spain · Andorra · France)"
                  type="pickup"
                  value={bookingState.pickup}
                  currentCoords={bookingState.pickupCoords}
                  placeholder="Search city, airport, hotel, or address (e.g. BCN, Madrid, Andorra, Nice)..."
                  onChange={(address, coords) => {
                    updateState({
                      pickup: address,
                      ...(coords ? { pickupCoords: coords } : {})
                    });
                  }}
                />
              </div>

              {/* Swap Button (Desktop) */}
              <button
                type="button"
                onClick={handleSwapLocations}
                className="hidden md:flex absolute left-1/2 top-8 -translate-x-1/2 w-8 h-8 rounded-full bg-luxury-800 border border-luxury-700 text-slate-300 hover:text-gold-400 hover:border-gold-500/50 items-center justify-center z-10 shadow-md transition-all cursor-pointer"
                title="Swap pick-up and destination"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>

              {/* Dropoff Field with Google Places Autocomplete */}
              <div className="relative">
                <GooglePlacesAutocomplete
                  label="Drop-Off Destination (Spain · Andorra · France)"
                  type="dropoff"
                  value={bookingState.dropoff}
                  currentCoords={bookingState.dropoffCoords}
                  placeholder="Search Madrid, Valencia, Andorra la Vella, Toulouse, Paris..."
                  onChange={(address, coords) => {
                    updateState({
                      dropoff: address,
                      ...(coords ? { dropoffCoords: coords } : {})
                    });
                  }}
                />
              </div>
            </div>

            {/* Intermediate Waypoints */}
            {bookingState.intermediateStops.map((stop, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-luxury-800 border border-luxury-700 flex items-center justify-center text-[10px] text-gold-400 font-bold shrink-0">
                  {index + 1}
                </div>
                <input
                  type="text"
                  value={stop.address}
                  onChange={(e) => handleUpdateStop(index, e.target.value)}
                  placeholder={`Intermediate Waypoint #${index + 1} (e.g. Girona, Zaragoza, Andorra, Perpignan)`}
                  className="flex-1 px-4 py-2.5 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveStop(index)}
                  className="p-2.5 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-rose-950/30 transition-colors cursor-pointer"
                  title="Remove stop"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleAddStop}
                disabled={bookingState.intermediateStops.length >= 3}
                className="text-xs font-semibold text-gold-400 hover:text-gold-300 flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Intermediate Waypoint (Max 3)</span>
              </button>

              {/* Round Trip Toggle */}
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={bookingState.isRoundTrip}
                  onChange={(e) => updateState({ isRoundTrip: e.target.checked })}
                  className="accent-gold-500 w-4 h-4 rounded cursor-pointer"
                />
                <span className="font-medium">Round Trip Transfer (Save 10% on return leg)</span>
              </label>
            </div>

            {/* Round trip extra date/time fields */}
            {bookingState.isRoundTrip && (
              <div className="p-4 rounded-xl bg-luxury-900/80 border border-luxury-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
                    Return Date *
                  </label>
                  <input
                    type="date"
                    value={bookingState.returnDate || bookingState.date}
                    onChange={(e) => updateState({ returnDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
                    Return Scheduled Pick-Up Time *
                  </label>
                  <input
                    type="time"
                    value={bookingState.returnTime || '18:00'}
                    onChange={(e) => updateState({ returnTime: e.target.value })}
                    className="w-full px-4 py-2.5 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* HOURLY CHARTER MODE (CITY & SHOPPING UP TO 40 KM) */}
        {bookingState.rideType === 'hourly' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-gold-500/10 border border-gold-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <div className="text-slate-200 leading-relaxed">
                <strong className="text-gold-300">Hourly Scope: City &amp; Shopping (up to 40 km total).</strong>{' '}
                Available strictly for local city use, appointments, and shopping trips around 40 km. For longer trips to other cities, use Distance or Fixed Routes.
              </div>
              <button
                type="button"
                onClick={() => updateState({ rideType: 'distance' })}
                className="px-3 py-1.5 rounded-lg bg-luxury-900 border border-gold-500/40 text-gold-300 hover:bg-gold-500 hover:text-luxury-950 font-semibold transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                Long Trip? Switch to Distance
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <GooglePlacesAutocomplete
                  label="Pick-Up Address (City & Local Shopping Area)"
                  type="pickup"
                  value={bookingState.pickup}
                  currentCoords={bookingState.pickupCoords}
                  placeholder="Enter Barcelona hotel, airport, or local pickup address..."
                  onChange={(address, coords) => {
                    updateState({
                      pickup: address,
                      ...(coords ? { pickupCoords: coords } : {})
                    });
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gold-400" />
                  <span>Charter Duration *</span>
                </label>
                <select
                  value={Math.min(8, Math.max(2, bookingState.hours))}
                  onChange={(e) => updateState({ hours: parseInt(e.target.value, 10) })}
                  className="w-full px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
                >
                  <option value="2">2 Hours (Local appointments &amp; restaurant transfers)</option>
                  <option value="3">3 Hours (City shopping &amp; executive meetings)</option>
                  <option value="4">4 Hours (Half-day city or shopping — up to 40 km)</option>
                  <option value="6">6 Hours (Extended city &amp; shopping — up to 40 km)</option>
                  <option value="8">8 Hours (Full-day city &amp; shopping — up to 40 km)</option>
                </select>
              </div>
            </div>

            {/* Quick Hours Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-400">Popular:</span>
              {[2, 3, 4, 6, 8].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => updateState({ hours: h })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    bookingState.hours === h
                      ? 'bg-gold-500/20 text-gold-400 border-gold-500/50'
                      : 'bg-luxury-900 border-luxury-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {h} Hours
                </button>
              ))}
              <span className="text-[11px] text-slate-400 ml-auto font-mono">
                Max ~40 km included · City / Shopping only
              </span>
            </div>
          </div>
        )}

        {/* FIXED SPAIN, ANDORRA & FRANCE PACKAGE ROUTES */}
        {bookingState.rideType === 'flat' && (
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
                  <Plane className="w-3.5 h-3.5 text-gold-400" />
                  <span>Select Package Route (Spain · Andorra · France) *</span>
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  {REGION_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRegionFilter(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                        regionFilter === tab.id
                          ? 'bg-gold-500/20 text-gold-400 border-gold-500/50'
                          : 'bg-luxury-900 border-luxury-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* One-Way vs Return Toggle for Fixed Packages */}
              <div className="p-3.5 rounded-xl bg-luxury-900/80 border border-luxury-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-white block">
                    Trip Type
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Choose One-Way or Return package pricing (Andorra fixed packages include tolls &amp; border permit).
                  </span>
                </div>
                <div className="inline-flex p-1 rounded-xl bg-luxury-950 border border-luxury-800 self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => updateState({ isRoundTrip: false })}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      !bookingState.isRoundTrip
                        ? 'bg-gold-500 text-luxury-950 font-bold shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    One-Way
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState({ isRoundTrip: true })}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      bookingState.isRoundTrip
                        ? 'bg-gold-500 text-luxury-950 font-bold shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Return (Round Trip)
                  </button>
                </div>
              </div>

              {bookingState.isRoundTrip && (
                <div className="p-4 rounded-xl bg-luxury-900/80 border border-luxury-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
                      Return Date *
                    </label>
                    <input
                      type="date"
                      value={bookingState.returnDate || bookingState.date}
                      onChange={(e) => updateState({ returnDate: e.target.value })}
                      className="w-full px-4 py-2.5 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
                      Return Scheduled Pick-Up Time *
                    </label>
                    <input
                      type="time"
                      value={bookingState.returnTime || '18:00'}
                      onChange={(e) => updateState({ returnTime: e.target.value })}
                      className="w-full px-4 py-2.5 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredRoutes.map((route) => {
                  const isSelected = bookingState.flatRouteId === route.id;
                  const economyRate = LUXURY_FLEET[0]?.flatRates[route.id];
                  const economyReturn = LUXURY_FLEET[0]?.flatReturnRates?.[route.id];
                  const businessRate = LUXURY_FLEET[1]?.flatRates[route.id];
                  const businessReturn = LUXURY_FLEET[1]?.flatReturnRates?.[route.id];
                  const groupRate = LUXURY_FLEET[2]?.flatRates[route.id];
                  const groupReturn = LUXURY_FLEET[2]?.flatReturnRates?.[route.id];
                  const hasReturnPackage =
                    typeof economyReturn === 'number' &&
                    typeof businessReturn === 'number' &&
                    typeof groupReturn === 'number';
                  const displayKm = bookingState.isRoundTrip ? route.kilometers * 2 : route.kilometers;
                  const displayMinutes = bookingState.isRoundTrip
                    ? route.estimatedMinutes * 2
                    : route.estimatedMinutes;

                  return (
                    <div
                      key={route.id}
                      onClick={() => {
                        updateState({
                          flatRouteId: route.id,
                          pickup: route.from,
                          dropoff: route.to,
                          pickupCoords: route.fromCoords,
                          dropoffCoords: route.toCoords
                        });
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 relative ${
                        isSelected
                          ? 'bg-luxury-900 border-gold-500 shadow-md shadow-gold-500/10 ring-1 ring-gold-500'
                          : 'bg-luxury-950/60 border-luxury-800 hover:border-luxury-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-white block">
                          {route.name}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 mt-2 font-mono">
                        <span className="text-gold-300 font-semibold">{displayKm} km</span>
                        <span>·</span>
                        <span>Est. {formatDuration(displayMinutes)}</span>
                        <span>·</span>
                        <span className="text-slate-400 font-sans">{route.zone}</span>
                        {route.crossBorder && (
                          <>
                            <span>·</span>
                            <span className="text-emerald-400 font-sans font-semibold">Cross-Border</span>
                          </>
                        )}
                      </div>

                      {hasReturnPackage && (
                        <div className="mt-3 pt-2.5 border-t border-luxury-800/80 grid grid-cols-3 gap-2 text-[11px]">
                          <div>
                            <span className="text-slate-400 block">Tesla / Lexus</span>
                            <span className="font-mono font-bold text-gold-300">
                              €{bookingState.isRoundTrip ? economyReturn : economyRate}
                            </span>
                            <span className="text-[10px] text-slate-500 block font-mono">
                              {bookingState.isRoundTrip ? `1-way €${economyRate}` : `Return €${economyReturn}`}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Mercedes EQE</span>
                            <span className="font-mono font-bold text-gold-300">
                              €{bookingState.isRoundTrip ? businessReturn : businessRate}
                            </span>
                            <span className="text-[10px] text-slate-500 block font-mono">
                              {bookingState.isRoundTrip ? `1-way €${businessRate}` : `Return €${businessReturn}`}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">V-Class</span>
                            <span className="font-mono font-bold text-gold-300">
                              €{bookingState.isRoundTrip ? groupReturn : groupRate}
                            </span>
                            <span className="text-[10px] text-slate-500 block font-mono">
                              {bookingState.isRoundTrip ? `1-way €${groupRate}` : `Return €${groupReturn}`}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Quick Destination Presets across Spain, Andorra & France */}
        {bookingState.rideType !== 'flat' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-gold-400" />
                <span>Quick Destination Presets:</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {REGION_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRegionFilter(tab.id)}
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border transition-all cursor-pointer ${
                      regionFilter === tab.id
                        ? 'bg-gold-500/20 text-gold-400 border-gold-500/50'
                        : 'bg-luxury-900 border-luxury-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {filteredPresets.map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (
                      bookingState.rideType === 'hourly' ||
                      !bookingState.pickup ||
                      bookingState.pickup.includes('Destination')
                    ) {
                      handleSelectPreset('pickup', key);
                    } else if (bookingState.pickup !== item.name) {
                      handleSelectPreset('dropoff', key);
                    } else {
                      handleSelectPreset('pickup', key);
                    }
                  }}
                  className="text-xs px-2.5 py-1 rounded-lg bg-luxury-900 border border-luxury-800 text-slate-300 hover:text-gold-400 hover:border-gold-500/40 transition-colors cursor-pointer"
                >
                  {item.shortName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Live Route & Fare Calculation Summary Strip */}
        <div className="p-4 rounded-2xl bg-luxury-900/75 border border-luxury-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Navigation className="w-3 h-3 text-gold-400" />
              <span>Distance</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-white font-mono">
              {liveKm} km
            </span>
          </div>

          <div className="space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3 text-gold-400" />
              <span>Est. Drive Time</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-white font-mono">
              {liveDuration}
            </span>
          </div>

          <div className="space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Globe className="w-3 h-3 text-gold-400" />
              <span>Corridor</span>
            </span>
            <span className="text-xs sm:text-sm font-semibold text-emerald-400 block truncate" title={liveCorridor.region}>
              {liveCorridor.region}
            </span>
          </div>

          <div className="space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Receipt className="w-3 h-3 text-gold-400" />
              <span>Tolls / Permits</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-200 font-mono">
              {livePrice.tollsAndPermits === 0 && liveCorridor.isCrossBorder
                ? 'Included'
                : `€${livePrice.tollsAndPermits.toFixed(0)}`}
            </span>
          </div>

          <div className="space-y-0.5 col-span-2 sm:col-span-1 border-t sm:border-t-0 sm:border-l border-luxury-800 pt-2 sm:pt-0 sm:pl-3">
            <span className="text-[10px] uppercase tracking-wider text-gold-400 font-semibold block">
              Est. Fare ({selectedVehicle.category.split(' ')[0]})
            </span>
            <span className="text-base sm:text-lg font-extrabold text-gold-400 font-mono">
              €{livePrice.total.toFixed(0)}
            </span>
            <span className="text-[10px] text-slate-400 block">
              {(livePrice.outsideCitySurcharge ?? 0) > 0
                ? 'Incl. +20% outside city & 21% IVA'
                : 'Incl. 21% Spanish IVA'}
            </span>
          </div>
        </div>

        {/* Date, Time, Passengers, Luggage Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Pickup Date */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gold-400" />
              <span>Date *</span>
            </label>
            <input
              type="date"
              value={bookingState.date}
              onChange={(e) => updateState({ date: e.target.value })}
              className="w-full px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
            />
          </div>

          {/* Pickup Time */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gold-400" />
              <span>Time *</span>
            </label>
            <input
              type="time"
              value={bookingState.time}
              onChange={(e) => updateState({ time: e.target.value })}
              className="w-full px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
            />
          </div>

          {/* Passengers Counter */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-gold-400" />
              <span>Passengers</span>
            </label>
            <div className="flex items-center justify-between px-3 py-2 bg-luxury-950 border border-luxury-700 rounded-xl">
              <button
                type="button"
                onClick={() => handleAdjustCount('passengers', -1)}
                className="w-8 h-8 rounded-lg bg-luxury-800 text-white hover:bg-gold-500 hover:text-black transition-colors font-bold flex items-center justify-center cursor-pointer"
              >
                −
              </button>
              <span className="font-bold text-white text-base px-2">
                {bookingState.passengers}
              </span>
              <button
                type="button"
                onClick={() => handleAdjustCount('passengers', 1)}
                className="w-8 h-8 rounded-lg bg-luxury-800 text-white hover:bg-gold-500 hover:text-black transition-colors font-bold flex items-center justify-center cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Luggage Counter */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-gold-400" />
              <span>Luggage Pieces</span>
            </label>
            <div className="flex items-center justify-between px-3 py-2 bg-luxury-950 border border-luxury-700 rounded-xl">
              <button
                type="button"
                onClick={() => handleAdjustCount('luggage', -1)}
                className="w-8 h-8 rounded-lg bg-luxury-800 text-white hover:bg-gold-500 hover:text-black transition-colors font-bold flex items-center justify-center cursor-pointer"
              >
                −
              </button>
              <span className="font-bold text-white text-base px-2">
                {bookingState.luggage}
              </span>
              <button
                type="button"
                onClick={() => handleAdjustCount('luggage', 1)}
                className="w-8 h-8 rounded-lg bg-luxury-800 text-white hover:bg-gold-500 hover:text-black transition-colors font-bold flex items-center justify-center cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* REAL LEAFLET ROUTE MAP COMPONENT WITH COORDINATES */}
      <BarcelonaRouteMap
        state={bookingState}
        onUpdateCoords={handleMapCoordUpdate}
      />

      {/* ANDORRA TOUR FIXED PACKAGES */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-gold-400 text-[11px] uppercase tracking-widest font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Andorra Cross-Border Packages</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-serif mt-0.5">
              Andorra Tour Fixed Packages
            </h3>
          </div>
          <p className="text-xs text-emerald-400 font-medium">
            Tolls, C-16 Tunnel del Cadí &amp; border permit included
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              vehicleId: 'economy-tesla',
              title: 'Tesla or Lexus',
              subtitle: 'Economy · Up to 4 pax',
              oneWay: 480,
              roundTrip: 850
            },
            {
              vehicleId: 'mercedes-e-class',
              title: 'Mercedes-Benz EQE',
              subtitle: 'Business · EQE / E-Class',
              oneWay: 610,
              roundTrip: 1160
            },
            {
              vehicleId: 'mercedes-v-class',
              title: 'Mercedes-Benz V-Class',
              subtitle: 'Group · Up to 7 pax',
              oneWay: 740,
              roundTrip: 1400
            }
          ].map((pkg) => {
            const andorraRoute =
              FIXED_BARCELONA_ROUTES.find((r) => r.id === 'bcn-andorra') || FIXED_BARCELONA_ROUTES[0];
            const isPkgActive =
              bookingState.rideType === 'flat' &&
              (bookingState.flatRouteId === 'bcn-andorra' ||
                bookingState.flatRouteId === 'bcn-pas-de-la-casa') &&
              bookingState.selectedVehicleId === pkg.vehicleId;

            const selectAndorraPkg = (roundTrip: boolean) => {
              updateState({
                rideType: 'flat',
                flatRouteId: 'bcn-andorra',
                selectedVehicleId: pkg.vehicleId,
                isRoundTrip: roundTrip,
                pickup: andorraRoute.from,
                dropoff: andorraRoute.to,
                pickupCoords: andorraRoute.fromCoords,
                dropoffCoords: andorraRoute.toCoords
              });
              window.scrollTo({ top: 140, behavior: 'smooth' });
            };

            return (
              <div
                key={pkg.vehicleId}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all duration-200 ${
                  isPkgActive
                    ? 'bg-luxury-900 border-gold-500 ring-1 ring-gold-500/70 shadow-lg shadow-gold-500/10'
                    : 'bg-luxury-950/75 border-luxury-800 hover:border-gold-500/40'
                }`}
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-gold-400 font-semibold block">
                    {pkg.subtitle}
                  </span>
                  <h4 className="text-base font-bold text-white mt-0.5">{pkg.title}</h4>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 pt-3 border-t border-luxury-800/80">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        One-Way
                      </span>
                      <span className="text-xl font-extrabold text-white font-mono">
                        €{pkg.oneWay}
                      </span>
                    </div>
                    <div className="border-l border-luxury-800/80 pl-2.5">
                      <span className="text-[10px] uppercase tracking-wider text-gold-400 block">
                        Return
                      </span>
                      <span className="text-xl font-extrabold text-gold-400 font-mono">
                        €{pkg.roundTrip.toLocaleString('en-US')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => selectAndorraPkg(false)}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      isPkgActive && !bookingState.isRoundTrip
                        ? 'bg-gold-500 text-luxury-950'
                        : 'bg-luxury-800 hover:bg-luxury-700 text-slate-200'
                    }`}
                  >
                    One-Way €{pkg.oneWay}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectAndorraPkg(true)}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      isPkgActive && bookingState.isRoundTrip
                        ? 'bg-gold-500 text-luxury-950'
                        : 'bg-gold-500/15 hover:bg-gold-500/25 text-gold-300 border border-gold-500/40'
                    }`}
                  >
                    Return €{pkg.roundTrip.toLocaleString('en-US')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* BARCELONA HIGHLIGHTS */}
      <BarcelonaHighlights
        currentDropoff={bookingState.dropoff}
        onSelectHighlight={(name, coords) => {
          updateState({
            rideType: 'distance',
            dropoff: name,
            dropoffCoords: coords
          });
          window.scrollTo({ top: 140, behavior: 'smooth' });
        }}
      />

      {/* Bottom Action Footer */}
      <div className="flex justify-end pt-4 border-t border-luxury-800">
        <button
          type="button"
          onClick={handleProceed}
          className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 hover:from-gold-500 hover:to-gold-700 text-luxury-950 font-extrabold text-sm transition-all duration-200 shadow-lg shadow-gold-500/20 flex items-center gap-2 cursor-pointer hover:scale-[1.01]"
        >
          <span>Choose Fleet Vehicle</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

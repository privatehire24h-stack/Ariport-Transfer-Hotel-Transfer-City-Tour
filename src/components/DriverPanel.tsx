import React, { useState } from 'react';
import { 
  Car, 
  MapPin, 
  Navigation, 
  Phone, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  ShieldCheck, 
  Star, 
  Tablet, 
  Maximize, 
  Minimize, 
  Compass, 
  ExternalLink,
  Users,
  Briefcase,
  Plane,
  FileText,
  Download
} from 'lucide-react';
import { BookingState, SavedBooking } from '../types';
import { LUXURY_FLEET } from '../data/fleet';
import { BarcelonaRouteMap } from './BarcelonaRouteMap';
import { OfficialPdfModal } from './OfficialPdfModal';
import { AdminDispatchPanel, ManualRideInput } from './AdminDispatchPanel';
import { AdminAuthGate } from './AdminAuthGate';
import { DriversLiveMap } from './DriversLiveMap';
import { buildDriverRoster, loadDriverApplications, RosterDriver } from '../utils/driverRoster';
import { downloadVoucherFile } from '../utils/pdfExport';

interface DriverPanelProps {
  currentBooking: BookingState;
  savedBookings: SavedBooking[];
  onAssignDriver?: (
    bookingId: string,
    driver: { name: string; phone: string; vehiclePlate: string; rating: number }
  ) => void;
  onUpdateBookingStatus?: (bookingId: string, status: SavedBooking['status']) => void;
  onCreateManualRide?: (input: ManualRideInput) => void;
}

export const DriverPanel: React.FC<DriverPanelProps> = ({
  currentBooking,
  savedBookings,
  onAssignDriver,
  onUpdateBookingStatus,
  onCreateManualRide
}) => {
  const [panelTab, setPanelTab] = useState<'chauffeur' | 'admin'>('admin');
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [roster, setRoster] = useState<RosterDriver[]>(() => buildDriverRoster(loadDriverApplications()));
  const [driverDutyStatus, setDriverDutyStatus] = useState<
    'available' | 'en_route' | 'arrived' | 'in_transit' | 'completed'
  >('en_route');
  const [showFullScreenIpadSign, setShowFullScreenIpadSign] = useState<boolean>(false);

  const assignedVehicle = LUXURY_FLEET.find(v => v.id === currentBooking.selectedVehicleId) || LUXURY_FLEET[0];
  const matchedSavedBooking = savedBookings.find((b) => b.id === currentBooking.bookingReference) || savedBookings[0];

  // Driver details (reflects driver assigned by Admin when available)
  const driver = {
    name: matchedSavedBooking?.driver.name || 'Jordi Soler',
    title: 'Senior Barcelona Executive Chauffeur',
    phone: matchedSavedBooking?.driver.phone || '+34 662 524 244',
    rating: matchedSavedBooking?.driver.rating || 4.99,
    trips: 840,
    vehicle: assignedVehicle.modelsLabel || assignedVehicle.name,
    plate: matchedSavedBooking?.driver.vehiclePlate || '7824 MLX (Barcelona)',
    licenseVtc: 'VTC-CAT #88392-BCN',
    avatar: matchedSavedBooking?.driver.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
  };

  // Passenger & Ride information
  const passenger = currentBooking.contact;
  const displayNameSign =
    passenger.nameSignText.trim() ||
    `${passenger.title ? passenger.title + ' ' : ''}${passenger.firstName || 'MR.'} ${passenger.lastName || 'HAMILTON'}`.toUpperCase();

  const handleNextStatus = () => {
    if (driverDutyStatus === 'available') setDriverDutyStatus('en_route');
    else if (driverDutyStatus === 'en_route') setDriverDutyStatus('arrived');
    else if (driverDutyStatus === 'arrived') setDriverDutyStatus('in_transit');
    else if (driverDutyStatus === 'in_transit') setDriverDutyStatus('completed');
    else setDriverDutyStatus('available');
  };

  const statusLabels: Record<string, { label: string; color: string; desc: string }> = {
    available: {
      label: 'On Duty & Waiting in BCN Staging Area',
      color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      desc: 'Vehicle sanitized, chilled water loaded, GPS standby at BCN Airport VIP pool.'
    },
    en_route: {
      label: 'En Route to Pick-Up Location',
      color: 'bg-gold-500/20 text-gold-400 border-gold-500/30',
      desc: 'Driver navigating via C-31 highway. ETA 12 minutes.'
    },
    arrived: {
      label: 'Arrived at Terminal / Hotel Gate',
      color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      desc: 'Positioned inside arrivals terminal holding digital iPad name board.'
    },
    in_transit: {
      label: 'Passenger Onboard - In Transit',
      color: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      desc: 'En route to destination. VIP climate set to 21°C.'
    },
    completed: {
      label: 'Transfer Completed & Settled',
      color: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
      desc: 'Passenger discharged at final address. Receipt voucher confirmed.'
    }
  };

  const currentStatusInfo = statusLabels[driverDutyStatus];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Sub-navigation: Admin Assign Rides vs Chauffeur View */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="p-1 rounded-xl bg-luxury-900 border border-luxury-800 inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPanelTab('admin')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              panelTab === 'admin'
                ? 'bg-gold-500 text-luxury-950'
                : 'text-slate-300 hover:text-white hover:bg-luxury-800'
            }`}
          >
            Admin Assign Rides
          </button>
          <button
            type="button"
            onClick={() => setPanelTab('chauffeur')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              panelTab === 'chauffeur'
                ? 'bg-gold-500 text-luxury-950'
                : 'text-slate-300 hover:text-white hover:bg-luxury-800'
            }`}
          >
            Chauffeur View
          </button>
        </div>

        <span className="text-xs text-slate-400">
          Active driver: <strong className="text-white">{driver.name}</strong>
        </span>
      </div>

      {/* All Drivers Live GPS Map (stays mounted across Admin & Chauffeur tabs so sharing never drops) */}
      <DriversLiveMap roster={roster} />

      {panelTab === 'admin' ? (
        <AdminAuthGate
          token={adminToken}
          onAuthenticated={setAdminToken}
          onLogout={() => setAdminToken(null)}
        >
          <AdminDispatchPanel
            savedBookings={savedBookings}
            onAssignDriver={(bookingId, driverInfo) => {
              onAssignDriver?.(bookingId, driverInfo);
            }}
            onUpdateBookingStatus={(bookingId, status) => {
              onUpdateBookingStatus?.(bookingId, status);
            }}
            onCreateManualRide={onCreateManualRide}
            onRosterChange={setRoster}
          />
        </AdminAuthGate>
      ) : (
      <div className="space-y-8">
      {/* Driver Profile & Shift Status Header */}
      <div className="bg-luxury-900 border border-luxury-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-gold-500 shadow-xl shadow-gold-500/10">
              <img src={driver.avatar} alt={driver.name} className="w-full h-full object-cover" />
            </div>
            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-luxury-900 flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl sm:text-2xl font-bold text-white font-serif">{driver.name}</h3>
              <span className="text-[10px] uppercase font-bold tracking-widest text-gold-400 bg-gold-500/10 px-2 py-0.5 rounded border border-gold-500/20">
                PRO CHAUFFEUR
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{driver.title} · {driver.licenseVtc}</p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 mt-2 font-mono">
              <span className="flex items-center gap-1 text-gold-400">
                <Star className="w-3.5 h-3.5 fill-gold-400" />
                <strong className="text-white">{driver.rating}</strong> ({driver.trips} rides)
              </span>
              <span>·</span>
              <span className="text-white">{driver.vehicle}</span>
              <span>·</span>
              <span className="bg-luxury-950 px-2 py-0.5 rounded text-gold-300 border border-luxury-700">
                {driver.plate}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Driver Communication / Helpline */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <a
            href="tel:+34662524244"
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-white text-xs font-semibold flex items-center justify-center gap-2 border border-luxury-700 hover:border-gold-500/50 transition-colors"
          >
            <Phone className="w-4 h-4 text-gold-400" />
            <span className="font-mono">+34 662 524 244</span>
          </a>

          <a
            href="https://wa.me/34662524244"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2 border border-emerald-500/30 transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp Dispatch</span>
          </a>
        </div>
      </div>

      {/* Driver Operational Metrics Grid (no rates or fares visible to driver) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-luxury-950 border border-luxury-800">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Pick-Up Schedule</span>
          <span className="text-2xl font-bold font-mono text-gold-400 mt-1 block tabular-nums">{currentBooking.time || 'TBD'}</span>
          <span className="text-[10px] text-slate-400">{currentBooking.date || 'Upcoming trip'}</span>
        </div>

        <div className="p-4 rounded-2xl bg-luxury-950 border border-luxury-800">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Assigned Rides</span>
          <span className="text-2xl font-bold font-mono text-white mt-1 block tabular-nums">{savedBookings.length || 1}</span>
          <span className="text-[10px] text-slate-400">Managed by Dispatch</span>
        </div>

        <div className="p-4 rounded-2xl bg-luxury-950 border border-luxury-800">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Party &amp; Luggage</span>
          <span className="text-2xl font-bold font-mono text-white mt-1 block tabular-nums">
            {currentBooking.passengers} Pax · {currentBooking.luggage} Bags
          </span>
          <span className="text-[10px] text-slate-400">{assignedVehicle.name}</span>
        </div>

        <div className="p-4 rounded-2xl bg-luxury-950 border border-luxury-800">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Airport Grace Buffer</span>
          <span className="text-2xl font-bold font-mono text-white mt-1 block tabular-nums">60 min</span>
          <span className="text-[10px] text-gold-400">Meet &amp; greet standby</span>
        </div>
      </div>

      {/* ACTIVE DISPATCH CONTROL CENTER */}
      <div className="bg-luxury-900/90 border border-luxury-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        {/* Status Bar & Action Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-luxury-800">
          <div>
            <div className="flex items-center gap-2.5">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${currentStatusInfo.color}`}>
                ● {currentStatusInfo.label}
              </span>
              <span className="text-xs font-mono text-slate-400">
                Ref: {currentBooking.bookingReference || 'MRD-BCN-8842'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{currentStatusInfo.desc}</p>
          </div>

          {/* Stepper advancement button */}
          <button
            type="button"
            onClick={handleNextStatus}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-500 hover:to-gold-600 text-luxury-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-gold-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01]"
          >
            <span>Advance Trip Status:</span>
            <strong className="underline">
              {driverDutyStatus === 'en_route'
                ? 'Mark Arrived at Gate'
                : driverDutyStatus === 'arrived'
                ? 'Mark Passenger Onboard'
                : driverDutyStatus === 'in_transit'
                ? 'Complete Trip'
                : 'Set En Route'}
            </strong>
          </button>
        </div>

        {/* Passenger & Flight Manifest Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="p-5 rounded-2xl bg-luxury-950 border border-luxury-800 space-y-4">
              <div className="flex items-center justify-between border-b border-luxury-800 pb-3">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <Users className="w-4 h-4 text-gold-400" />
                  <span>Lead Passenger Manifest</span>
                </div>
                <span className="text-xs font-mono text-gold-400">
                  {currentBooking.passengers} Pax · {currentBooking.luggage} Bags
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-500 block text-xs">Passenger Name:</span>
                  <span className="font-bold text-white">
                    {passenger.title} {passenger.firstName} {passenger.lastName}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 block text-xs">Passenger Direct Phone:</span>
                  <a href={`tel:${passenger.countryCode}${passenger.phone}`} className="font-bold text-gold-400 font-mono hover:underline">
                    {passenger.countryCode} {passenger.phone}
                  </a>
                </div>

                <div className="sm:col-span-2">
                  <span className="text-slate-500 block text-xs">Pick-Up Location:</span>
                  <span className="font-semibold text-white">{currentBooking.pickup}</span>
                </div>

                {currentBooking.dropoff && (
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 block text-xs">Drop-Off Destination:</span>
                    <span className="font-semibold text-white">{currentBooking.dropoff}</span>
                  </div>
                )}

                {passenger.flightNumber && (
                  <div>
                    <span className="text-slate-500 block text-xs">Flight Number:</span>
                    <span className="font-mono text-gold-400 font-bold">
                      {passenger.airline ? `${passenger.airline} ` : ''}
                      {passenger.flightNumber}
                    </span>
                  </div>
                )}

                <div>
                  <span className="text-slate-500 block text-xs">Payment Status:</span>
                  <span className="font-semibold text-white">
                    {passenger.paymentMethod === 'cash' ? 'Handled via Dispatch Desk' : 'Prepaid / Corporate Account'}
                  </span>
                </div>

                {passenger.specialInstructions && (
                  <div className="sm:col-span-2 p-3 rounded-xl bg-luxury-900 border border-luxury-800 text-xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Driver Notes:</span>
                    <span className="text-slate-300 italic">“{passenger.specialInstructions}”</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Turn-by-Turn GPS Prompts */}
            <div className="p-4 rounded-2xl bg-luxury-950 border border-luxury-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span className="flex items-center gap-1.5 text-gold-400">
                  <Compass className="w-4 h-4" />
                  <span>Barcelona Executive Route Guidance</span>
                </span>
                <span className="font-mono text-slate-400">C-31 / B-10 Ronda Litoral</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-mono">
                1. Depart BCN Airport T1 VIP pick-up lane via Autovía C-31 Nord.<br />
                2. Merge onto B-10 (Ronda Litoral) towards Port / Ciutat Vella.<br />
                3. Exit 21 towards Passeig de Colom / Via Laietana to destination.
              </p>
            </div>
          </div>

          {/* iPad Welcome Board Quick Launch Card */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="p-5 rounded-2xl bg-luxury-950 border border-gold-500/50 shadow-xl space-y-4">
              <div className="flex items-center gap-2 text-gold-400">
                <Tablet className="w-5 h-5" />
                <h4 className="text-xs uppercase font-bold tracking-wider">
                  Chauffeur iPad Arrival Board
                </h4>
              </div>

              {/* Tablet preview mini screen */}
              <div className="rounded-xl p-3 bg-[#07090e] border border-gold-500/40 text-center space-y-1 shadow-inner">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <img
                    src="/assets/aistudio/mr-driver-logo_25654bc1.jpg"
                    alt="MR DRIVER"
                    className="w-5 h-5 rounded-md object-cover border border-gold-500/40"
                  />
                  <span className="text-[9px] uppercase tracking-[0.2em] text-gold-400 font-bold font-serif">
                    MR DRIVER BARCELONA
                  </span>
                </div>
                <div className="w-8 h-px bg-gold-500/40 mx-auto my-1"></div>
                <span className="text-sm font-extrabold text-white uppercase tracking-wider block font-serif truncate">
                  {displayNameSign}
                </span>
                <span className="text-[7px] text-slate-500 tracking-wider uppercase block">
                  BCN Terminal VIP Meet & Greet
                </span>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Tap below to open the dedicated full-screen electronic tablet arrival sign to hold up at BCN Terminal 1 / 2 baggage arrivals.
              </p>

              <button
                type="button"
                onClick={() => setShowFullScreenIpadSign(true)}
                className="w-full py-3 rounded-xl bg-luxury-800 hover:bg-gold-500 hover:text-luxury-950 border border-gold-500/40 text-gold-400 font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Maximize className="w-4 h-4" />
                <span>Launch Full-Screen iPad Board</span>
              </button>
            </div>

            {/* Direct Google Maps Navigation Button */}
            <a
              href={`https://www.google.com/maps/dir/?api=1&origin=${currentBooking.pickupCoords?.lat || 41.2882},${currentBooking.pickupCoords?.lng || 2.0722}&destination=${currentBooking.dropoffCoords?.lat || 41.3916},${currentBooking.dropoffCoords?.lng || 2.1649}&travelmode=driving`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-luxury-700 transition-colors"
            >
              <Navigation className="w-4 h-4 text-emerald-400" />
              <span>Launch Driver Turn-by-Turn GPS</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </div>
        </div>

        {/* Live Route Map Telemetry Embedded in Driver Panel */}
        <div className="pt-2">
          <BarcelonaRouteMap state={currentBooking} />
        </div>
      </div>

      {/* FULL-SCREEN IPAD ARRIVAL SIGN MODAL */}
      {showFullScreenIpadSign && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center select-none">
          {/* Close / Minimize button */}
          <button
            type="button"
            onClick={() => setShowFullScreenIpadSign(false)}
            className="absolute top-6 right-6 px-4 py-2 rounded-xl bg-luxury-900 border border-luxury-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Minimize className="w-4 h-4" />
            <span>Close Display</span>
          </button>

          {/* Luxury Brass Tablet Border */}
          <div className="w-full max-w-4xl p-8 sm:p-14 rounded-3xl bg-[#07090e] border-4 border-gold-500 shadow-2xl space-y-6">
            <div className="flex flex-col items-center justify-center space-y-2">
              <img
                src="/assets/aistudio/mr-driver-logo_25654bc1.jpg"
                alt="MR DRIVER"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-gold-500/80 shadow-lg mb-1"
              />
              <span className="text-base sm:text-lg font-extrabold tracking-[0.3em] text-gold-400 uppercase font-serif">
                MR DRIVER · BARCELONA
              </span>
              <div className="w-24 h-1 bg-gradient-to-r from-transparent via-gold-400 to-transparent mx-auto"></div>
            </div>

            <div className="py-6 sm:py-10">
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-widest uppercase font-serif leading-tight">
                {displayNameSign}
              </h1>
            </div>

            <div className="flex items-center justify-center gap-6 text-xs sm:text-sm text-slate-400 font-mono tracking-widest uppercase">
              <span>Barcelona Executive Chauffeur</span>
              <span>·</span>
              <span>Flight {passenger.flightNumber || 'VIP DIRECT'}</span>
              <span>·</span>
              <span className="text-gold-400">{assignedVehicle.name}</span>
            </div>
          </div>
        </div>
      )}
      </div>
      )}
    </div>
  );
};

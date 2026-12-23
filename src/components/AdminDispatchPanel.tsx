import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  Plus,
  Check,
  Trash2,
  MessageSquare,
  Calendar,
  MapPin,
  Car,
  Users,
  ShieldCheck,
  Copy,
  X
} from 'lucide-react';
import { DriverApplication, SavedBooking } from '../types';
import { LUXURY_FLEET } from '../data/fleet';
import { DRIVER_APPS_STORAGE_KEY } from './DriverSignupPage';
import { buildDriverRoster, loadDriverApplications, RosterDriver } from '../utils/driverRoster';

export interface ManualRideInput {
  passengerName: string;
  passengerPhone: string;
  date: string;
  time: string;
  pickup: string;
  dropoff: string;
  flightNumber: string;
  passengers: number;
  vehicleId: string;
  adminFareEur: number;
  driver: { name: string; phone: string; vehiclePlate: string; rating: number };
}

interface AdminDispatchPanelProps {
  savedBookings: SavedBooking[];
  onAssignDriver: (
    bookingId: string,
    driver: { name: string; phone: string; vehiclePlate: string; rating: number }
  ) => void;
  onUpdateBookingStatus: (bookingId: string, status: SavedBooking['status']) => void;
  onCreateManualRide?: (input: ManualRideInput) => void;
  onRosterChange?: (roster: RosterDriver[]) => void;
}

const STATUS_OPTIONS: SavedBooking['status'][] = [
  'Confirmed',
  'Chauffeur En Route',
  'At Terminal',
  'In Transit',
  'Completed'
];

export const AdminDispatchPanel: React.FC<AdminDispatchPanelProps> = ({
  savedBookings,
  onAssignDriver,
  onUpdateBookingStatus,
  onCreateManualRide,
  onRosterChange
}) => {
  const [driverApps, setDriverApps] = useState<DriverApplication[]>([]);
  const [assignedFeedback, setAssignedFeedback] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Quick-add driver inline form
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('+34 ');
  const [newModel, setNewModel] = useState('');
  const [newPlate, setNewPlate] = useState('');
  const [newCity, setNewCity] = useState('Barcelona');

  // Quick-add manual ride form
  const todayStr = new Date().toISOString().split('T')[0];
  const [showNewRide, setShowNewRide] = useState(false);
  const [ridePassenger, setRidePassenger] = useState('');
  const [ridePhone, setRidePhone] = useState('+34 ');
  const [rideDate, setRideDate] = useState(todayStr);
  const [rideTime, setRideTime] = useState('14:00');
  const [ridePickup, setRidePickup] = useState('Barcelona Airport (BCN) T1');
  const [rideDropoff, setRideDropoff] = useState('');
  const [rideFlight, setRideFlight] = useState('');
  const [ridePax, setRidePax] = useState(2);
  const [rideVehicleId, setRideVehicleId] = useState(LUXURY_FLEET[0].id);
  const [rideFare, setRideFare] = useState<number>(45);
  const [rideDriverId, setRideDriverId] = useState('default-jordi');

  useEffect(() => {
    const loaded = loadDriverApplications();
    setDriverApps(loaded);
    onRosterChange?.(buildDriverRoster(loaded));
  }, []);

  const persistDriverApps = (next: DriverApplication[]) => {
    setDriverApps(next);
    onRosterChange?.(buildDriverRoster(next));
    try {
      localStorage.setItem(DRIVER_APPS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore write issues
    }
  };

  const handleApproveDriver = (id: string) => {
    persistDriverApps(driverApps.map((app) => (app.id === id ? { ...app, status: 'Approved' } : app)));
  };

  const handleRemoveDriver = (id: string) => {
    persistDriverApps(driverApps.filter((app) => app.id !== id));
  };

  const handleQuickAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim() || !newPlate.trim()) return;

    const app: DriverApplication = {
      id: `MRD-DRV-${Math.floor(1000 + Math.random() * 9000)}`,
      submittedAt: new Date().toISOString(),
      fullName: newName.trim(),
      email: 'dispatch-added@mrdriver.local',
      countryCode: '',
      phone: newPhone.trim(),
      baseCity: newCity.trim() || 'Barcelona',
      serviceRegions: ['Spain'],
      languages: ['Spanish', 'English'],
      yearsExperience: 3,
      vehicleClass: 'Business (Mercedes-Benz E-Class)',
      vehicleMakeModel: newModel.trim() || 'Executive Vehicle',
      vehicleYear: 2024,
      vehicleColor: 'Black',
      licensePlate: newPlate.trim().toUpperCase(),
      vtcLicenseNumber: 'VERIFIED-ADMIN',
      licenseRegion: 'Spain',
      availability: 'Full-time',
      notes: 'Added by Admin',
      insuranceConfirmed: true,
      termsAccepted: true,
      status: 'Approved'
    };

    persistDriverApps([app, ...driverApps]);
    setNewName('');
    setNewPhone('+34 ');
    setNewModel('');
    setNewPlate('');
    setShowAddDriver(false);
    setAssignedFeedback(`Added driver ${app.fullName} to your roster`);
    setTimeout(() => setAssignedFeedback(null), 3000);
  };

  const roster: RosterDriver[] = buildDriverRoster(driverApps);

  const handleOneTapAssign = (booking: SavedBooking, chosenDriver: RosterDriver) => {
    if (chosenDriver.status !== 'Approved' && !chosenDriver.isDefault) {
      handleApproveDriver(chosenDriver.id);
    }

    onAssignDriver(booking.id, {
      name: chosenDriver.name,
      phone: chosenDriver.phone,
      vehiclePlate: chosenDriver.plate,
      rating: chosenDriver.rating
    });

    setAssignedFeedback(`${booking.id} assigned to ${chosenDriver.name}`);
    setTimeout(() => setAssignedFeedback(null), 3000);
  };

  const handleCreateManualRideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateManualRide || !ridePassenger.trim() || !ridePickup.trim()) return;

    const chosenDriver = roster.find((d) => d.id === rideDriverId) || roster[0];
    if (chosenDriver.status !== 'Approved' && !chosenDriver.isDefault) {
      handleApproveDriver(chosenDriver.id);
    }

    onCreateManualRide({
      passengerName: ridePassenger.trim(),
      passengerPhone: ridePhone.trim(),
      date: rideDate,
      time: rideTime,
      pickup: ridePickup.trim(),
      dropoff: rideDropoff.trim() || 'As Directed',
      flightNumber: rideFlight.trim().toUpperCase(),
      passengers: ridePax,
      vehicleId: rideVehicleId,
      adminFareEur: Math.max(0, Number(rideFare) || 0),
      driver: {
        name: chosenDriver.name,
        phone: chosenDriver.phone,
        vehiclePlate: chosenDriver.plate,
        rating: chosenDriver.rating
      }
    });

    setRidePassenger('');
    setRidePhone('+34 ');
    setRideDropoff('');
    setRideFlight('');
    setShowNewRide(false);
    setAssignedFeedback(`New ride created & assigned to ${chosenDriver.name}`);
    setTimeout(() => setAssignedFeedback(null), 3500);
  };

  // Rate-free trip text sent to driver (never includes price or fare)
  const buildDriverTripText = (booking: SavedBooking) => {
    const b = booking.bookingState;
    const vehicle = LUXURY_FLEET.find((v) => v.id === b.selectedVehicleId) || LUXURY_FLEET[0];
    return [
      `MR DRIVER — RIDE ASSIGNED`,
      `Ref: ${booking.id}`,
      `Driver: ${booking.driver.name}`,
      `Date & Time: ${b.date} @ ${b.time}`,
      `Passenger: ${b.contact.firstName} ${b.contact.lastName} (${b.contact.countryCode} ${b.contact.phone})`.trim(),
      `Pick-Up: ${b.pickup}`,
      `Drop-Off: ${b.dropoff || 'As Directed'}`,
      b.contact.flightNumber ? `Flight: ${b.contact.flightNumber}` : null,
      `Vehicle Class: ${vehicle.name} · ${b.passengers} Pax`,
      `Payment: ${b.contact.paymentMethod === 'cash' ? 'Confirm with Dispatch' : 'Prepaid / Corporate'}`
    ]
      .filter(Boolean)
      .join('\n');
  };

  const buildDriverWhatsAppUrl = (booking: SavedBooking) => {
    const phoneDigits = booking.driver.phone.replace(/\D/g, '') || '34662524244';
    return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(buildDriverTripText(booking))}`;
  };

  const handleCopyDriverTrip = async (booking: SavedBooking) => {
    try {
      await navigator.clipboard.writeText(buildDriverTripText(booking));
      setCopiedId(booking.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const getDriverActiveCount = (driver: RosterDriver) =>
    savedBookings.filter(
      (b) => b.status !== 'Completed' && b.driver.name === driver.name && b.driver.phone === driver.phone
    ).length;

  const filteredBookings = savedBookings.filter((b) => {
    if (filter === 'active') return b.status !== 'Completed';
    if (filter === 'completed') return b.status === 'Completed';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="bg-luxury-900 border border-luxury-800 rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-gold-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Admin Dispatch</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">One-Tap Ride Assignment</h2>
          <p className="text-xs text-slate-400">
            Tap any driver name on a ride to assign instantly, then send trip details via WhatsApp (rates stay hidden).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onCreateManualRide && (
            <button
              type="button"
              onClick={() => {
                setShowNewRide((prev) => !prev);
                setShowAddDriver(false);
              }}
              className="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-luxury-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {showNewRide ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{showNewRide ? 'Close' : 'New Ride'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setShowAddDriver((prev) => !prev);
              setShowNewRide(false);
            }}
            className="px-4 py-2.5 rounded-xl bg-luxury-800 hover:bg-luxury-700 border border-luxury-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {showAddDriver ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4 text-gold-400" />}
            <span>{showAddDriver ? 'Close' : 'Add Driver'}</span>
          </button>
        </div>
      </div>

      {assignedFeedback && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{assignedFeedback}</span>
        </div>
      )}

      {/* Quick Create & Assign Manual Ride Form */}
      {showNewRide && onCreateManualRide && (
        <form
          onSubmit={handleCreateManualRideSubmit}
          className="bg-luxury-900 border border-gold-500/40 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-luxury-800 pb-2">
            <h3 className="text-sm font-bold text-white">Create &amp; Assign Ride (Phone / WhatsApp Booking)</h3>
            <span className="text-[11px] text-slate-400">Rate is saved for Admin only</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Passenger Name *</label>
              <input
                type="text"
                required
                value={ridePassenger}
                onChange={(e) => setRidePassenger(e.target.value)}
                placeholder="Marco Silva"
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Passenger Phone</label>
              <input
                type="tel"
                value={ridePhone}
                onChange={(e) => setRidePhone(e.target.value)}
                placeholder="+34 600 123 456"
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs font-mono focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Date *</label>
              <input
                type="date"
                required
                value={rideDate}
                onChange={(e) => setRideDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs font-mono focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Time *</label>
              <input
                type="time"
                required
                value={rideTime}
                onChange={(e) => setRideTime(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs font-mono focus:outline-none focus:border-gold-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">Pick-Up Address *</label>
              <input
                type="text"
                required
                value={ridePickup}
                onChange={(e) => setRidePickup(e.target.value)}
                placeholder="Barcelona Airport (BCN) T1"
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs focus:outline-none focus:border-gold-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">Drop-Off Address</label>
              <input
                type="text"
                value={rideDropoff}
                onChange={(e) => setRideDropoff(e.target.value)}
                placeholder="W Barcelona Hotel / Andorra la Vella"
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Flight #</label>
              <input
                type="text"
                value={rideFlight}
                onChange={(e) => setRideFlight(e.target.value.toUpperCase())}
                placeholder="VY 8012"
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs font-mono uppercase focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Vehicle Class</label>
              <select
                value={rideVehicleId}
                onChange={(e) => {
                  const id = e.target.value;
                  setRideVehicleId(id);
                  const found = LUXURY_FLEET.find((v) => v.id === id);
                  if (found) setRideFare(found.baseRate);
                }}
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs focus:outline-none focus:border-gold-500"
              >
                {LUXURY_FLEET.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} (€{v.baseRate}+)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Passengers</label>
              <input
                type="number"
                min={1}
                max={8}
                value={ridePax}
                onChange={(e) => setRidePax(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs font-mono focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Admin Fare (€ hidden from driver)</label>
              <input
                type="number"
                min={0}
                value={rideFare}
                onChange={(e) => setRideFare(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-gold-300 text-xs font-mono focus:outline-none focus:border-gold-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-luxury-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-slate-400 mr-1">Assign to:</span>
              {roster.map((d) => {
                const selected = rideDriverId === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setRideDriverId(d.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : 'bg-luxury-950 text-slate-300 border-luxury-700 hover:border-gold-500/60'
                    }`}
                  >
                    {d.name}
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-luxury-950 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              Create &amp; Assign Ride
            </button>
          </div>
        </form>
      )}

      {/* Quick Add Driver Form */}
      {showAddDriver && (
        <form
          onSubmit={handleQuickAddDriver}
          className="bg-luxury-900 border border-gold-500/40 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Driver Name *</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Carlos Ruiz"
              className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs focus:outline-none focus:border-gold-500"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Phone / WhatsApp *</label>
            <input
              type="tel"
              required
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+34 600 111 222"
              className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs font-mono focus:outline-none focus:border-gold-500"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Car Model</label>
            <input
              type="text"
              value={newModel}
              onChange={(e) => setNewModel(e.target.value)}
              placeholder="Mercedes V-Class"
              className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs focus:outline-none focus:border-gold-500"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Plate *</label>
            <input
              type="text"
              required
              value={newPlate}
              onChange={(e) => setNewPlate(e.target.value.toUpperCase())}
              placeholder="4910 KLM"
              className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs font-mono uppercase focus:outline-none focus:border-gold-500"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">City</label>
            <input
              type="text"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              placeholder="Barcelona"
              className="w-full px-3 py-2 rounded-lg bg-luxury-950 border border-luxury-700 text-white text-xs focus:outline-none focus:border-gold-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-luxury-950 font-bold text-xs cursor-pointer h-[34px] whitespace-nowrap"
          >
            Save Driver
          </button>
        </form>
      )}

      {/* Bookings Assignment Board */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-luxury-800 pb-3">
          <h3 className="text-xl font-serif font-semibold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gold-400" />
            <span>Rides ({filteredBookings.length})</span>
          </h3>

          <div className="p-1 rounded-lg bg-luxury-950 border border-luxury-800 inline-flex items-center gap-1">
            {(['all', 'active', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize cursor-pointer transition-colors ${
                  filter === tab ? 'bg-luxury-800 text-gold-300' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="p-8 rounded-2xl bg-luxury-900/70 border border-luxury-800 text-center space-y-2">
            <p className="text-sm font-medium text-white">No rides in this view yet</p>
            <p className="text-xs text-slate-400">
              Tap <strong className="text-gold-400">New Ride</strong> above to add a phone/WhatsApp booking, or complete a booking in the Rider Portal.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const b = booking.bookingState;
              const vehicle = LUXURY_FLEET.find((v) => v.id === b.selectedVehicleId) || LUXURY_FLEET[0];

              return (
                <div
                  key={booking.id}
                  className="bg-luxury-900 border border-luxury-800 rounded-2xl p-5 space-y-4"
                >
                  {/* Top Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-luxury-800 pb-3">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-gold-400 tabular-nums">{booking.id}</span>
                        <span className="text-slate-600">·</span>
                        <span className="text-white font-semibold">
                          {b.contact.firstName} {b.contact.lastName}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-400">{vehicle.name}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        {b.date} @ {b.time}
                        {b.contact.flightNumber ? ` · Flight ${b.contact.flightNumber}` : ''}
                        {` · Admin Fare: €${booking.priceBreakdown.total.toFixed(2)}`}
                      </p>
                    </div>

                    <select
                      aria-label={`Trip status for ${booking.id}`}
                      value={booking.status}
                      onChange={(e) => onUpdateBookingStatus(booking.id, e.target.value as SavedBooking['status'])}
                      className="px-3 py-1.5 rounded-lg bg-luxury-950 border border-luxury-700 text-xs font-medium text-white focus:outline-none focus:border-gold-500"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Route */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-gold-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-slate-500 block">Pick-Up</span>
                        <span className="text-white">{b.pickup}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-slate-500 block">Drop-Off</span>
                        <span className="text-white">{b.dropoff || 'As Directed'}</span>
                      </div>
                    </div>
                  </div>

                  {/* 1-Tap Driver Assignment Buttons */}
                  <div className="pt-3 border-t border-luxury-800/80 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-400 flex items-center gap-1.5 mr-1">
                        <Car className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                        <span>Tap driver to assign:</span>
                      </span>

                      {roster.map((driver) => {
                        const isAssigned =
                          booking.driver.name === driver.name && booking.driver.phone === driver.phone;
                        return (
                          <button
                            key={driver.id}
                            type="button"
                            onClick={() => handleOneTapAssign(booking, driver)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                              isAssigned
                                ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm'
                                : 'bg-luxury-950 border-luxury-700 text-slate-200 hover:border-gold-500 hover:text-gold-300'
                            }`}
                          >
                            {isAssigned && <Check className="w-3.5 h-3.5 shrink-0" />}
                            <span>{driver.name}</span>
                            <span className={`text-[10px] ${isAssigned ? 'text-emerald-100' : 'text-slate-500'}`}>
                              {driver.city}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Send Actions (Rate-Free!) */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        Currently assigned: <strong className="text-white">{booking.driver.name}</strong> ({booking.driver.vehiclePlate})
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleCopyDriverTrip(booking)}
                          className="px-3 py-1.5 rounded-lg bg-luxury-800 hover:bg-luxury-700 border border-luxury-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          {copiedId === booking.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === booking.id ? 'Copied' : 'Copy Trip'}</span>
                        </button>

                        <a
                          href={buildDriverWhatsAppUrl(booking)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Send WhatsApp to {booking.driver.name.split(' ')[0]}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Drivers Roster */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-luxury-800 pb-3">
          <h3 className="text-xl font-serif font-semibold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-gold-400" />
            <span>Drivers Roster ({roster.length})</span>
          </h3>
          <span className="text-xs text-slate-400">New signups appear here automatically</span>
        </div>

        <div className="divide-y divide-luxury-800 bg-luxury-900 border border-luxury-800 rounded-2xl overflow-hidden">
          {roster.map((driver) => {
            const activeCount = getDriverActiveCount(driver);
            return (
              <div
                key={driver.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">{driver.name}</span>
                    <span className="text-slate-600">·</span>
                    <span
                      className={
                        driver.status === 'Approved' ? 'text-emerald-400 font-medium' : 'text-gold-400 font-medium'
                      }
                    >
                      {driver.status}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400 tabular-nums">
                      {activeCount} active {activeCount === 1 ? 'ride' : 'rides'}
                    </span>
                  </div>
                  <p className="text-slate-400 font-mono">
                    {driver.phone} · {driver.vehicleLabel} · {driver.plate}
                  </p>
                </div>

                {!driver.isDefault && (
                  <div className="flex items-center gap-2 shrink-0">
                    {driver.status !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => handleApproveDriver(driver.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveDriver(driver.id)}
                      aria-label={`Remove ${driver.name}`}
                      className="p-1.5 rounded-lg bg-luxury-950 hover:bg-red-500/15 border border-luxury-800 text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

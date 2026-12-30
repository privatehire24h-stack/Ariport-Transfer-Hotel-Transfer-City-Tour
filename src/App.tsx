/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { StepProgressBar } from './components/StepProgressBar';
import { Step1RideDetails } from './components/Step1RideDetails';
import { Step2FleetSelection } from './components/Step2FleetSelection';
import { Step3ExtraServices } from './components/Step3ExtraServices';
import { Step4PassengerBilling } from './components/Step4PassengerBilling';
import { Step5SummaryBreakdown } from './components/Step5SummaryBreakdown';
import { ConfirmationVoucher } from './components/ConfirmationVoucher';
import { DriverPanel } from './components/DriverPanel';
import { ManualRideInput } from './components/AdminDispatchPanel';
import { DriverSignupPage } from './components/DriverSignupPage';
import { MyBookingsModal } from './components/MyBookingsModal';
import { Footer } from './components/Footer';
import { BookingState, SavedBooking, AppViewMode, DeviceViewMode } from './types';
import { LUXURY_FLEET } from './data/fleet';
import { computeBookingPrice } from './utils/pricing';
import { BARCELONA_COORDINATES } from './data/routes';
import {
  buildDispatchPayload,
  formatDispatchText,
  sendDispatchNotification,
  DISPATCH_EMAIL_ADDRESS,
  DISPATCH_WHATSAPP_DISPLAY
} from './utils/dispatch';
import { Smartphone, Monitor, Wifi, Battery, Signal } from 'lucide-react';
import { SpeedInsights } from '@vercel/speed-insights/react';

const STORAGE_KEY = 'aura_barcelona_saved_bookings_v2';

export default function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>('rider');
  const [deviceMode, setDeviceMode] = useState<DeviceViewMode>('desktop');

  // Tomorrow's date
  const getTomorrowDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const getInitialState = (): BookingState => ({
    currentStep: 1,
    rideType: 'distance',
    pickup: BARCELONA_COORDINATES.bcn_t1.name,
    dropoff: BARCELONA_COORDINATES.mandarin_oriental.name,
    pickupCoords: { lat: 41.2882, lng: 2.0722 },
    dropoffCoords: { lat: 41.3916, lng: 2.1649 },
    intermediateStops: [],
    isRoundTrip: false,
    returnDate: '',
    returnTime: '18:00',
    hours: 4,
    flatRouteId: 'bcn-passeig',
    date: getTomorrowDate(),
    time: '14:30',
    passengers: 2,
    luggage: 2,
    selectedVehicleId: 'economy-tesla',
    selectedExtras: {},
    contact: {
      title: 'Mr.',
      firstName: 'Alexander',
      lastName: 'Hamilton',
      email: 'alexander@hamilton-holdings.com',
      phone: '662 524 244',
      countryCode: '+34',
      flightNumber: 'BA 0474',
      airline: 'British Airways',
      nameSignText: 'MR. ALEXANDER HAMILTON',
      specialInstructions: 'Terminal 1 Meet & Greet with name sign inside baggage claim.',
      paymentMethod: 'card'
    },
    gratuityPercent: 0,
    promoCode: '',
    promoDiscount: 0,
    termsAccepted: true
  });

  const [bookingState, setBookingState] = useState<BookingState>(getInitialState);
  const [furthestStep, setFurthestStep] = useState<number>(1);
  const [savedBookings, setSavedBookings] = useState<SavedBooking[]>([]);
  const [isSavedBookingsOpen, setIsSavedBookingsOpen] = useState<boolean>(false);

  // Load bookings from localStorage safely
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (item) => item && typeof item === 'object' && typeof item.id === 'string' && item.bookingState
          );
          setSavedBookings(valid);
        }
      }
    } catch {
      // Ignore malformed local storage
    }
  }, []);

  // Update state helper
  const updateState = (updates: Partial<BookingState>) => {
    setBookingState((prev) => ({
      ...prev,
      ...updates
    }));
  };

  // Step transitions
  const handleGoToStep = (stepNumber: number) => {
    setBookingState((prev) => ({ ...prev, currentStep: stepNumber }));
    if (stepNumber > furthestStep) {
      setFurthestStep(stepNumber);
    }
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handleNextStep = () => {
    const nextStep = bookingState.currentStep + 1;
    handleGoToStep(nextStep);
  };

  const handlePrevStep = () => {
    const prevStep = Math.max(1, bookingState.currentStep - 1);
    handleGoToStep(prevStep);
  };

  // Final booking confirmation + automatic WhatsApp & Email dispatch
  const handleConfirmReservation = () => {
    const randomRefNum = Math.floor(1000 + Math.random() * 9000);
    const bookingRef = `MRD-BCN-${randomRefNum}`;
    const vehicle = LUXURY_FLEET.find((v) => v.id === bookingState.selectedVehicleId) || LUXURY_FLEET[0];
    const pricing = computeBookingPrice(bookingState, vehicle);
    const createdAt = new Date().toISOString();

    const dispatchPayload = buildDispatchPayload(bookingState, vehicle, pricing, bookingRef);
    const initialDispatchStatus = {
      state: 'sending' as const,
      messageText: formatDispatchText(dispatchPayload),
      whatsapp: { sent: false, target: DISPATCH_WHATSAPP_DISPLAY },
      email: { sent: false, target: DISPATCH_EMAIL_ADDRESS }
    };

    const confirmedBookingState: BookingState = {
      ...bookingState,
      bookingReference: bookingRef,
      createdAt,
      dispatchStatus: initialDispatchStatus
    };

    const newBookingRecord: SavedBooking = {
      id: bookingRef,
      createdAt,
      bookingState: confirmedBookingState,
      priceBreakdown: pricing,
      status: 'Confirmed',
      driver: {
        name: 'Jordi Soler',
        vehiclePlate: '7824 MLX (Barcelona)',
        phone: '+34 662 524 244',
        rating: 4.99,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
      }
    };

    const updatedList = [newBookingRecord, ...savedBookings];
    setSavedBookings(updatedList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.warn('Failed to save to localStorage', e);
    }

    // Advance immediately to voucher confirmation screen (step 6)
    setBookingState({
      ...confirmedBookingState,
      currentStep: 6
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Automatically trigger server-side WhatsApp & Email dispatch
    void sendDispatchNotification(dispatchPayload).then((result) => {
      setBookingState((prev) =>
        prev.bookingReference === bookingRef ? { ...prev, dispatchStatus: result } : prev
      );
      setSavedBookings((prevList) => {
        const nextList = prevList.map((item) =>
          item.id === bookingRef
            ? { ...item, bookingState: { ...item.bookingState, dispatchStatus: result } }
            : item
        );
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
        } catch (e) {
          console.warn('Failed to persist dispatch status', e);
        }
        return nextList;
      });
    });
  };

  // Reset to initial booking form
  const handleBookAnother = () => {
    setBookingState(getInitialState());
    setFurthestStep(1);
    setViewMode('rider');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete saved booking
  const handleDeleteBooking = (id: string) => {
    const updated = savedBookings.filter((b) => b.id !== id);
    setSavedBookings(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to delete from localStorage', e);
    }
  };

  // Select a past booking to view its voucher
  const handleSelectBooking = (booking: SavedBooking) => {
    setBookingState({
      ...booking.bookingState,
      currentStep: 6
    });
    setViewMode('rider');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin: assign a ride to a driver
  const handleAssignDriver = (
    bookingId: string,
    driverInfo: { name: string; phone: string; vehiclePlate: string; rating: number }
  ) => {
    setSavedBookings((prevList) => {
      const updated = prevList.map((item) =>
        item.id === bookingId
          ? {
              ...item,
              status: item.status === 'Confirmed' ? ('Chauffeur En Route' as const) : item.status,
              driver: {
                ...item.driver,
                name: driverInfo.name,
                phone: driverInfo.phone,
                vehiclePlate: driverInfo.vehiclePlate,
                rating: driverInfo.rating
              }
            }
          : item
      );
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to persist driver assignment', e);
      }
      return updated;
    });
  };

  // Admin: update a booking status
  const handleUpdateBookingStatus = (bookingId: string, status: SavedBooking['status']) => {
    setSavedBookings((prevList) => {
      const updated = prevList.map((item) => (item.id === bookingId ? { ...item, status } : item));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to persist booking status', e);
      }
      return updated;
    });
  };

  // Admin: create a manual ride (phone/WhatsApp booking) and assign immediately
  const handleCreateManualRide = (input: ManualRideInput) => {
    const bookingId = `MRD-ADM-${Math.floor(1000 + Math.random() * 9000)}`;
    const createdAt = new Date().toISOString();
    const [firstName, ...rest] = input.passengerName.trim().split(/\s+/);
    const lastName = rest.join(' ');
    const baseState = getInitialState();

    const newRecord: SavedBooking = {
      id: bookingId,
      createdAt,
      status: 'Chauffeur En Route',
      bookingState: {
        ...baseState,
        currentStep: 6,
        bookingReference: bookingId,
        createdAt,
        pickup: input.pickup,
        dropoff: input.dropoff,
        date: input.date,
        time: input.time,
        passengers: input.passengers,
        selectedVehicleId: input.vehicleId,
        contact: {
          ...baseState.contact,
          title: '',
          firstName: firstName || input.passengerName,
          lastName,
          phone: input.passengerPhone,
          countryCode: '',
          email: '',
          flightNumber: input.flightNumber,
          airline: '',
          nameSignText: input.passengerName.toUpperCase(),
          specialInstructions: 'Created & assigned by Admin Dispatch.'
        }
      },
      priceBreakdown: {
        baseRate: input.adminFareEur,
        tripFare: input.adminFareEur,
        outsideCitySurcharge: 0,
        extrasTotal: 0,
        tollsAndPermits: 0,
        subtotal: input.adminFareEur,
        discount: 0,
        vatTax: Number((input.adminFareEur * (21 / 121)).toFixed(2)),
        gratuity: 0,
        total: input.adminFareEur
      },
      driver: {
        name: input.driver.name,
        phone: input.driver.phone,
        vehiclePlate: input.driver.vehiclePlate,
        rating: input.driver.rating,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
      }
    };

    setSavedBookings((prevList) => {
      const updated = [newRecord, ...prevList];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to persist manual ride', e);
      }
      return updated;
    });
  };

  // Main interactive body content
  const renderMainBody = () => {
    if (viewMode === 'driver') {
      return (
        <DriverPanel
          currentBooking={bookingState}
          savedBookings={savedBookings}
          onAssignDriver={handleAssignDriver}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onCreateManualRide={handleCreateManualRide}
        />
      );
    }

    if (viewMode === 'driver_signup') {
      return (
        <DriverSignupPage
          onBackToBooking={() => {
            setViewMode('rider');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      );
    }

    return (
      <>
        {/* Step Progress Bar (Only visible during steps 1 to 5) */}
        {bookingState.currentStep <= 5 && (
          <StepProgressBar
            currentStep={bookingState.currentStep}
            onStepClick={handleGoToStep}
            furthestStep={furthestStep}
          />
        )}

        {/* Wizard Main Card */}
        <div className="bg-luxury-900/80 border border-luxury-800 rounded-3xl shadow-2xl backdrop-blur-md p-6 sm:p-8 md:p-10 relative">
          {/* STEP 1: RIDE DETAILS & INTERACTIVE BARCELONA MAP */}
          {bookingState.currentStep === 1 && (
            <Step1RideDetails
              bookingState={bookingState}
              updateState={updateState}
              onNext={handleNextStep}
            />
          )}

          {/* STEP 2: FLEET SELECTION */}
          {bookingState.currentStep === 2 && (
            <Step2FleetSelection
              bookingState={bookingState}
              updateState={updateState}
              onNext={handleNextStep}
              onBack={handlePrevStep}
            />
          )}

          {/* STEP 3: VIP EXTRAS & AMENITIES */}
          {bookingState.currentStep === 3 && (
            <Step3ExtraServices
              bookingState={bookingState}
              updateState={updateState}
              onNext={handleNextStep}
              onBack={handlePrevStep}
            />
          )}

          {/* STEP 4: PASSENGER & CONTACT BILLING */}
          {bookingState.currentStep === 4 && (
            <Step4PassengerBilling
              bookingState={bookingState}
              updateState={updateState}
              onNext={handleNextStep}
              onBack={handlePrevStep}
            />
          )}

          {/* STEP 5: REVIEW SUMMARY & PRICE BREAKDOWN */}
          {bookingState.currentStep === 5 && (
            <Step5SummaryBreakdown
              bookingState={bookingState}
              updateState={updateState}
              onConfirm={handleConfirmReservation}
              onBack={handlePrevStep}
            />
          )}

          {/* CONFIRMATION / PRINTABLE VOUCHER SCREEN */}
          {bookingState.currentStep === 6 && (
            <ConfirmationVoucher
              bookingState={bookingState}
              onBookAnother={handleBookAnother}
            />
          )}
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-luxury-950 text-slate-100 flex flex-col font-sans selection:bg-gold-500 selection:text-black">
      {/* Top Navbar */}
      <Navbar
        viewMode={viewMode}
        onToggleViewMode={setViewMode}
        deviceMode={deviceMode}
        onToggleDeviceMode={setDeviceMode}
        savedBookingsCount={savedBookings.length}
        onOpenSavedBookings={() => setIsSavedBookingsOpen(true)}
        onNewBooking={handleBookAnother}
      />

      {/* Main Container: Desktop vs Mobile Frame */}
      {deviceMode === 'mobile' ? (
        <div className="flex-1 flex flex-col items-center justify-center p-4 py-8 bg-[#030508] relative">
          <div className="mb-4 flex items-center gap-2 text-xs text-slate-400">
            <Smartphone className="w-4 h-4 text-gold-400" />
            <span>Mobile Device Simulation View (iPhone 16 Pro)</span>
            <button
              type="button"
              onClick={() => setDeviceMode('desktop')}
              className="ml-2 text-gold-400 hover:underline font-semibold"
            >
              Switch to Desktop
            </button>
          </div>

          {/* Realistic Mobile Frame */}
          <div className="mobile-device-frame bg-luxury-950 flex flex-col border border-luxury-800">
            {/* Top iOS Status Bar */}
            <div className="h-11 px-6 flex items-center justify-between text-xs font-mono text-slate-300 shrink-0 bg-luxury-950/90 z-20">
              <span className="font-bold text-[11px]">14:30</span>
              {/* Dynamic Island Cutout */}
              <div className="w-24 h-5 rounded-full bg-black mx-auto"></div>
              <div className="flex items-center gap-1.5 text-slate-300">
                <Signal className="w-3 h-3" />
                <Wifi className="w-3 h-3" />
                <Battery className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Scrollable Mobile Screen Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {renderMainBody()}
            </div>

            {/* Bottom iOS Home Indicator */}
            <div className="h-6 flex items-center justify-center shrink-0 bg-luxury-950">
              <div className="w-32 h-1 rounded-full bg-slate-600"></div>
            </div>
          </div>
        </div>
      ) : (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {renderMainBody()}
        </main>
      )}

      {/* Stored Bookings Modal */}
      <MyBookingsModal
        isOpen={isSavedBookingsOpen}
        onClose={() => setIsSavedBookingsOpen(false)}
        bookings={savedBookings}
        onSelectBooking={handleSelectBooking}
        onDeleteBooking={handleDeleteBooking}
      />

      {/* Footer */}
      <Footer
        onOpenDriverSignup={() => {
          setViewMode('driver_signup');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      
      {/* Vercel Speed Insights */}
      <SpeedInsights />
    </div>
  );
}

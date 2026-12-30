import React, { useState } from 'react';
import { 
  Receipt, 
  MapPin, 
  Calendar, 
  Clock, 
  Users, 
  Briefcase, 
  Car, 
  Sparkles, 
  ShieldCheck, 
  Tag, 
  Check, 
  ArrowLeft, 
  CreditCard,
  AlertCircle,
  FileText,
  Loader2,
  X
} from 'lucide-react';
import { BookingState } from '../types';
import { LUXURY_FLEET } from '../data/fleet';
import { FIXED_BARCELONA_ROUTES } from '../data/routes';
import { LUXURY_EXTRAS, VALID_PROMO_CODES } from '../data/extras';
import { computeBookingPrice, calculateEstimatedKilometers, isBarcelonaAndorraPackage } from '../utils/pricing';

interface Step5SummaryBreakdownProps {
  bookingState: BookingState;
  updateState: (updates: Partial<BookingState>) => void;
  onConfirm: () => void;
  onBack: () => void;
}

export const Step5SummaryBreakdown: React.FC<Step5SummaryBreakdownProps> = ({
  bookingState,
  updateState,
  onConfirm,
  onBack
}) => {
  const [promoInput, setPromoInput] = useState<string>(bookingState.promoCode || '');
  const [promoMessage, setPromoMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showTermsModal, setShowTermsModal] = useState<boolean>(false);
  const [termsError, setTermsError] = useState<boolean>(false);

  const vehicle = LUXURY_FLEET.find(v => v.id === bookingState.selectedVehicleId) || LUXURY_FLEET[0];
  const pricing = computeBookingPrice(bookingState, vehicle);
  const estKm = calculateEstimatedKilometers(bookingState);
  const isAndorraPkg = isBarcelonaAndorraPackage(bookingState);
  const matchedFlatRoute = FIXED_BARCELONA_ROUTES.find(r => r.id === bookingState.flatRouteId);

  // Apply promo code
  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    if (VALID_PROMO_CODES[code]) {
      const promo = VALID_PROMO_CODES[code];
      let discountVal = 0;
      if (promo.discountPercent) {
        discountVal = (pricing.subtotal * promo.discountPercent) / 100;
      } else if (promo.discountAmount) {
        discountVal = promo.discountAmount;
      }

      updateState({
        promoCode: code,
        promoDiscount: discountVal
      });

      setPromoMessage({
        type: 'success',
        text: `Promo "${code}" applied: ${promo.desc}`
      });
    } else {
      setPromoMessage({
        type: 'error',
        text: 'Invalid promotion code. Try "MRDRIVER10" or "BCNWELCOME".'
      });
    }
  };

  // Remove promo code
  const handleRemovePromo = () => {
    setPromoInput('');
    updateState({ promoCode: '', promoDiscount: 0 });
    setPromoMessage(null);
  };

  // Final confirmation
  const handleConfirmBooking = () => {
    if (!bookingState.termsAccepted) {
      updateState({ termsAccepted: true });
    }
    setTermsError(false);
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      onConfirm();
    }, 1200);
  };

  // Selected extras entries
  const selectedExtrasList = Object.entries(bookingState.selectedExtras)
    .filter(([_, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = LUXURY_EXTRAS.find(e => e.id === id);
      return { item, qty, total: (item?.price || 0) * qty };
    })
    .filter(e => e.item !== undefined);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 text-gold-400 text-xs uppercase tracking-widest font-semibold mb-1">
          <Sparkles className="w-4 h-4" />
          <span>Final Booking Review</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
          Review Itinerary & Price Breakdown
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Please verify all journey specifications and fare items prior to dispatching your Barcelona chauffeur.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Itinerary & Vehicle Specs (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Selected Vehicle Card */}
          <div className="bg-luxury-900 border border-luxury-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-full sm:w-44 h-28 rounded-xl overflow-hidden bg-luxury-950 shrink-0 border border-luxury-700/60">
              <img
                src={vehicle.image}
                alt={vehicle.name}
                className="w-full h-full object-cover object-[center_35%]"
              />
            </div>
            <div className="flex-1 text-center sm:text-left min-w-0">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gold-400 font-mono block">
                {vehicle.category}
              </span>
              <h3 className="text-xl font-bold text-white tracking-tight mt-0.5">
                {vehicle.name}
              </h3>
              {vehicle.modelsLabel && (
                <p className="text-xs text-gold-400 font-mono mt-0.5">{vehicle.modelsLabel}</p>
              )}
              <p className="text-xs text-slate-400 mt-1">{vehicle.subtitle}</p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-300 mt-3 pt-3 border-t border-luxury-800 font-mono">
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-gold-400" />
                  <span>Max {vehicle.passengers} Pax</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-gold-400" />
                  <span>Max {vehicle.luggage} Bags</span>
                </span>
                <span className="text-emerald-400 text-[11px] font-sans">
                  ✓ Wi-Fi & Bottled Water Included
                </span>
              </div>
            </div>
          </div>

          {/* Journey Specifications Card */}
          <div className="bg-luxury-950/70 border border-luxury-800 rounded-2xl p-6 space-y-4">
            <h4 className="text-xs uppercase tracking-wider font-bold text-gold-400 font-mono flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>Itinerary Details</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-500 block text-xs">Service Type</span>
                <span className="font-semibold text-white capitalize">
                  {isAndorraPkg
                    ? bookingState.isRoundTrip
                      ? 'Andorra Tour Fixed Package (Return)'
                      : 'Andorra Tour Fixed Package (One-Way)'
                    : bookingState.rideType === 'distance'
                    ? `Point-to-Point Distance (~${estKm} km)`
                    : bookingState.rideType === 'hourly'
                    ? `Hourly Charter (${bookingState.hours} Hours · City / Shopping up to 40 km)`
                    : matchedFlatRoute?.name || 'Fixed Package Route'}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block text-xs">Scheduled Date & Time</span>
                <span className="font-semibold text-white font-mono">
                  {bookingState.date} at {bookingState.time}
                </span>
              </div>

              <div className="sm:col-span-2">
                <span className="text-slate-500 block text-xs">Pick-up Location</span>
                <span className="font-semibold text-white">{bookingState.pickup}</span>
              </div>

              {bookingState.intermediateStops.length > 0 && (
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block text-xs">Intermediate Stops</span>
                  <div className="space-y-1 mt-1">
                    {bookingState.intermediateStops.map((stop, i) => (
                      <span key={i} className="block text-slate-300 font-medium">
                        Stop #{i + 1}: {stop.address}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {bookingState.rideType !== 'hourly' && (
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block text-xs">Destination Address</span>
                  <span className="font-semibold text-white">{bookingState.dropoff}</span>
                </div>
              )}

              {bookingState.isRoundTrip && (
                <div className="sm:col-span-2 p-3 rounded-xl bg-gold-500/10 border border-gold-500/30 text-xs text-gold-300">
                  <strong>Round Trip Scheduled:</strong> Return on {bookingState.returnDate} at {bookingState.returnTime}
                </div>
              )}
            </div>
          </div>

          {/* Passenger & Billing Card */}
          <div className="bg-luxury-950/70 border border-luxury-800 rounded-2xl p-6 space-y-4">
            <h4 className="text-xs uppercase tracking-wider font-bold text-gold-400 font-mono flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Lead Passenger & Protocol</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-500 block text-xs">Passenger Name</span>
                <span className="font-semibold text-white">
                  {bookingState.contact.title} {bookingState.contact.firstName} {bookingState.contact.lastName}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block text-xs">Mobile Phone</span>
                <span className="font-semibold text-white font-mono">
                  {bookingState.contact.countryCode} {bookingState.contact.phone}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block text-xs">Email Confirmation</span>
                <span className="font-semibold text-white">{bookingState.contact.email}</span>
              </div>

              <div>
                <span className="text-slate-500 block text-xs">Payment Method</span>
                <span className="font-semibold text-white capitalize">
                  {bookingState.contact.paymentMethod.replace('_', ' ')}
                </span>
              </div>

              {bookingState.contact.flightNumber && (
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block text-xs">Flight Tracking Number</span>
                  <span className="font-semibold text-gold-400 font-mono">
                    {bookingState.contact.airline ? `${bookingState.contact.airline} - ` : ''}
                    {bookingState.contact.flightNumber}
                  </span>
                </div>
              )}

              {bookingState.contact.nameSignText && (
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block text-xs">Arrival Name Sign</span>
                  <span className="font-semibold text-white uppercase tracking-wider font-serif">
                    “{bookingState.contact.nameSignText}”
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Selected Extras Itemized */}
          {selectedExtrasList.length > 0 && (
            <div className="bg-luxury-950/70 border border-luxury-800 rounded-2xl p-6 space-y-3">
              <h4 className="text-xs uppercase tracking-wider font-bold text-gold-400 font-mono flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Selected VIP Amenities</span>
              </h4>

              <div className="space-y-2 text-xs sm:text-sm">
                {selectedExtrasList.map(({ item, qty, total }) => (
                  <div key={item!.id} className="flex justify-between items-center py-1 border-b border-luxury-800/60 last:border-0">
                    <span className="text-slate-300">
                      {item!.title} {qty > 1 ? `(x${qty})` : ''}
                    </span>
                    <span className="font-mono text-gold-400 font-semibold">
                      €{total.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Complete Itemized Price Breakdown (1 col) */}
        <div className="space-y-6">
          <div className="bg-luxury-950 border border-gold-500/50 rounded-2xl p-6 shadow-2xl relative flex flex-col justify-between">
            <div className="space-y-5">
              <div className="border-b border-luxury-800 pb-3 flex items-center justify-between">
                <div>
                  <h4 className="text-sm uppercase font-bold tracking-wider text-white font-mono">
                    Fare Calculation
                  </h4>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest block">
                    Catalunya Rate Matrix
                  </span>
                </div>
                <span className="text-xs text-emerald-400 font-medium">Guaranteed</span>
              </div>

              {/* Line Items */}
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>
                    {bookingState.rideType === 'distance'
                      ? 'Base Fare (incl. up to 20 km)'
                      : 'Base Vehicle Dispatch'}
                  </span>
                  <span className="text-white font-mono">€{pricing.baseRate.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-400">
                  <span>
                    {isAndorraPkg
                      ? bookingState.isRoundTrip
                        ? 'Andorra Fixed Tour Package (Return)'
                        : 'Andorra Fixed Tour Package (One-Way)'
                      : bookingState.rideType === 'distance'
                      ? `Extra Distance (~${estKm} km total)`
                      : bookingState.rideType === 'hourly'
                      ? `Hourly Charter (${bookingState.hours} hrs · up to 40 km)`
                      : bookingState.isRoundTrip
                      ? 'Fixed Return Package Fare'
                      : 'Fixed Transfer Fare'}
                  </span>
                  <span className="text-white font-mono">€{pricing.tripFare.toFixed(2)}</span>
                </div>

                {(pricing.outsideCitySurcharge ?? 0) > 0 && (
                  <div className="flex justify-between text-amber-300">
                    <span>Outside-City / Other City (+20%)</span>
                    <span className="font-mono">+€{(pricing.outsideCitySurcharge ?? 0).toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-emerald-400">
                  <span>Chilled Bottled Water</span>
                  <span className="font-mono font-semibold">Complimentary</span>
                </div>

                {pricing.extrasTotal > 0 && (
                  <div className="flex justify-between text-slate-400">
                    <span>Selected Extras (Seats / Tablet Board)</span>
                    <span className="text-white font-mono">€{pricing.extrasTotal.toFixed(2)}</span>
                  </div>
                )}

                {pricing.tollsAndPermits > 0 && (
                  <div className="flex justify-between text-slate-400">
                    <span>Motorway Tolls &amp; Border Permits</span>
                    <span className="text-white font-mono">€{pricing.tollsAndPermits.toFixed(2)}</span>
                  </div>
                )}

                {/* Promo Code Discount */}
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-medium">
                    <span>Promo Discount ({bookingState.promoCode})</span>
                    <span className="font-mono">-€{pricing.discount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-400 text-xs">
                  <span>IVA / Spanish VAT (21% included)</span>
                  <span className="text-slate-300 font-mono">€{pricing.vatTax.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-400">
                  <span>Chauffeur Gratuity ({bookingState.gratuityPercent}%)</span>
                  <span className="text-white font-mono">€{pricing.gratuity.toFixed(2)}</span>
                </div>
              </div>

              {/* Gratuity Selector */}
              <div className="pt-2 border-t border-luxury-800 space-y-2">
                <label className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
                  Chauffeur Gratuity:
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 10, 15, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => updateState({ gratuityPercent: pct })}
                      className={`py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                        bookingState.gratuityPercent === pct
                          ? 'bg-gold-500 text-luxury-950 font-bold border-gold-500'
                          : 'bg-luxury-900 border-luxury-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      {pct === 0 ? 'None' : `${pct}%`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Promo Code Input */}
              <div className="pt-2 border-t border-luxury-800 space-y-2">
                <label className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
                  Promotional Voucher Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      if (promoMessage) setPromoMessage(null);
                    }}
                    placeholder="e.g. MRDRIVER10"
                    className="flex-1 px-3 py-2 bg-luxury-900 border border-luxury-700 rounded-lg text-white uppercase text-xs focus:outline-none focus:border-gold-500 font-mono"
                  />
                  {bookingState.promoCode ? (
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="px-3 py-2 bg-rose-950/60 border border-rose-800 text-rose-300 rounded-lg text-xs hover:bg-rose-900 transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-3.5 py-2 bg-luxury-800 hover:bg-luxury-700 border border-luxury-700 text-gold-400 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>

                {promoMessage && (
                  <p
                    className={`text-[11px] ${
                      promoMessage.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {promoMessage.text}
                  </p>
                )}
              </div>

              {/* Final Total Amount Display */}
              <div className="pt-4 border-t border-luxury-800 flex items-baseline justify-between">
                <div>
                  <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold block">
                    Final Price Due
                  </span>
                  <span className="text-[10px] text-emerald-400 font-medium">
                    All taxes & tolls included
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold text-gold-400 font-mono">
                  €{pricing.total.toFixed(2)}
                </div>
              </div>

              {/* Carriage Agreement Terms Checkbox */}
              <div className="pt-4 border-t border-luxury-800 space-y-2">
                <label className="flex items-start gap-2.5 text-xs text-slate-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={bookingState.termsAccepted}
                    onChange={(e) => {
                      updateState({ termsAccepted: e.target.checked });
                      if (e.target.checked) setTermsError(false);
                    }}
                    className="mt-0.5 accent-gold-500 w-4 h-4 rounded cursor-pointer"
                  />
                  <span>
                    I accept the{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowTermsModal(true);
                      }}
                      className="text-gold-400 underline hover:text-gold-300"
                    >
                      Terms of Executive Carriage
                    </button>{' '}
                    and 24-hour complimentary cancellation policy.
                  </span>
                </label>
              </div>
            </div>

            {/* Confirmation CTA Button */}
            <div className="pt-6 mt-6 border-t border-luxury-800">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmBooking}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 hover:from-gold-500 hover:to-gold-700 text-luxury-950 font-extrabold text-base transition-all duration-200 shadow-xl shadow-gold-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Dispatching Barcelona Chauffeur...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Authorize Transfer</span>
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-start pt-6 border-t border-luxury-800">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-slate-300 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Passenger Details</span>
        </button>
      </div>

      {/* Terms of Carriage Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-luxury-950 border border-luxury-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-luxury-800 pb-3">
              <h3 className="text-base font-bold text-white font-serif">
                Terms of Executive Carriage & Cancellation (Catalunya)
              </h3>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 max-h-80 overflow-y-auto pr-2 leading-relaxed">
              <p>
                <strong>1. Guaranteed Fixed Pricing:</strong> The quote rendered in Euros (€) includes driver fees, VTC operating permits, airport concession fees, and standard highway tolls (C-32 Garraf tunnels, Ronda Litoral). No surge pricing will ever apply.
              </p>
              <p>
                <strong>2. BCN Airport Waiting Time:</strong> Commercial flight arrivals receive 60 minutes complimentary waiting time starting from wheels-down touchdown. Private jet arrivals receive 30 minutes complimentary waiting time.
              </p>
              <p>
                <strong>3. 24-Hour Cancellation Policy:</strong> Full 100% refund with zero cancellation penalty when cancelled up to 24 hours prior to scheduled pick-up time.
              </p>
              <p>
                <strong>4. Driver Attire & Confidentiality:</strong> Chauffeurs adhere to formal dark business suits, non-disclosure agreements, and official Catalunya VTC regulatory standards.
              </p>
            </div>

            <div className="pt-3 border-t border-luxury-800 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  updateState({ termsAccepted: true });
                  setShowTermsModal(false);
                }}
                className="px-5 py-2.5 bg-gold-500 text-luxury-950 font-bold rounded-xl text-xs cursor-pointer"
              >
                Accept Terms
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

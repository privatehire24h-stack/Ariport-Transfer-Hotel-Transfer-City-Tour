import React, { useState } from 'react';
import { 
  Users, 
  Briefcase, 
  Wifi, 
  Sparkles, 
  Check, 
  ArrowLeft, 
  ArrowRight, 
  Images,
  Info,
  ChevronRight,
  Zap,
  Luggage
} from 'lucide-react';
import { BookingState, Vehicle } from '../types';
import { LUXURY_FLEET } from '../data/fleet';
import { computeBookingPrice } from '../utils/pricing';
import { CarDetailsModal } from './CarDetailsModal';

interface Step2FleetSelectionProps {
  bookingState: BookingState;
  updateState: (updates: Partial<BookingState>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step2FleetSelection: React.FC<Step2FleetSelectionProps> = ({
  bookingState,
  updateState,
  onNext,
  onBack
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [inspectingVehicle, setInspectingVehicle] = useState<Vehicle | null>(null);

  const filteredFleet = LUXURY_FLEET.filter((v) => {
    if (categoryFilter === 'all') return true;
    if (categoryFilter === 'economy') return v.category === 'Economy';
    if (categoryFilter === 'business') return v.category === 'Business';
    if (categoryFilter === 'group') return v.category === 'Group';
    return true;
  });

  const handleSelectVehicle = (id: string) => {
    updateState({ selectedVehicleId: id });
  };

  const selectedVehicleObj = LUXURY_FLEET.find(v => v.id === bookingState.selectedVehicleId) || LUXURY_FLEET[0];
  const inspectingVehiclePricing = inspectingVehicle ? computeBookingPrice(bookingState, inspectingVehicle) : computeBookingPrice(bookingState, selectedVehicleObj);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-gold-400 text-xs uppercase tracking-widest font-semibold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>MR DRIVER Official Fleet · Barcelona VTC</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
            Select Your Chauffeur Fleet Class
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Explore authentic exterior, interior cabin, and luggage trunk pictures for each vehicle class.
          </p>
        </div>

        {/* Selected Route Badge summary */}
        <div className="self-start md:self-auto bg-luxury-900 border border-luxury-800 rounded-2xl px-4 py-2.5 text-xs">
          <span className="text-slate-400 block text-[10px] uppercase font-semibold font-mono">
            Booking Requirements:
          </span>
          <span className="text-gold-400 font-medium">
            {bookingState.passengers} Passenger(s) · {bookingState.luggage} Suitcase(s)
          </span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-luxury-900 border border-luxury-800 rounded-2xl overflow-x-auto">
        {[
          { id: 'all', label: `All Fleet (${LUXURY_FLEET.length})` },
          { id: 'economy', label: 'Economy (Tesla or Lexus)' },
          { id: 'business', label: 'Business (Mercedes EQE / E-Class)' },
          { id: 'group', label: 'Group (Mercedes V-Class)' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer ${
              categoryFilter === tab.id
                ? 'bg-gold-500 text-luxury-950 shadow-md font-bold'
                : 'text-slate-300 hover:text-white hover:bg-luxury-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Fleet Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFleet.map((vehicle) => {
          const isSelected = vehicle.id === bookingState.selectedVehicleId;
          const pricing = computeBookingPrice(bookingState, vehicle);
          const gallery = vehicle.gallery || [{ url: vehicle.image, caption: 'Exterior', type: 'exterior' }];

          return (
            <div
              key={vehicle.id}
              onClick={() => handleSelectVehicle(vehicle.id)}
              className={`rounded-3xl border transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between group ${
                isSelected
                  ? 'bg-luxury-900 border-gold-500 ring-2 ring-gold-500/80 shadow-2xl shadow-gold-500/15'
                  : 'bg-luxury-950/80 border-luxury-800 hover:border-luxury-700'
              }`}
            >
              <div>
                {/* Top Card Header */}
                <div className="p-5 pb-3 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] uppercase font-bold tracking-widest text-gold-400 block font-mono">
                      {vehicle.category} Class
                    </span>
                    <h3 className="text-xl font-bold text-white tracking-tight mt-0.5">
                      {vehicle.name}
                    </h3>
                    {vehicle.modelsLabel && (
                      <p className="text-xs text-slate-300 font-mono mt-0.5">
                        {vehicle.modelsLabel}
                      </p>
                    )}
                  </div>
                  {vehicle.popularTag && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-gold-500/15 text-gold-300 border border-gold-500/30 shrink-0 font-mono">
                      {vehicle.popularTag}
                    </span>
                  )}
                </div>

                {/* Primary High-Resolution Image Container */}
                <div className="h-52 sm:h-56 w-full relative overflow-hidden bg-luxury-900">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-full h-full object-cover object-center transform group-hover:scale-103 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-luxury-950 via-transparent to-transparent opacity-65"></div>

                  {/* Selected checkmark on photo */}
                  {isSelected && (
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-gold-500 text-luxury-950 flex items-center justify-center shadow-lg font-bold">
                      <Check className="w-5 h-5 stroke-[2.5]" />
                    </div>
                  )}

                  {/* View Original Pictures Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectingVehicle(vehicle);
                    }}
                    className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-luxury-950/85 hover:bg-gold-500 hover:text-luxury-950 text-white text-xs font-semibold backdrop-blur-md border border-luxury-700 flex items-center gap-1.5 transition-all shadow-lg cursor-pointer"
                  >
                    <Images className="w-3.5 h-3.5 text-gold-400" />
                    <span>View {gallery.length} Photos & Specs</span>
                  </button>

                  {/* MR DRIVER Original Asset Badge */}
                  {vehicle.image.includes('MR_DRIVER') && (
                    <span className="absolute bottom-12 left-3 px-2 py-0.5 rounded-md bg-gold-500/90 text-luxury-950 text-[10px] font-bold font-mono flex items-center gap-1 shadow-md">
                      <Sparkles className="w-3 h-3 fill-luxury-950" />
                      Official Barcelona Fleet Photo
                    </span>
                  )}

                  {/* Capacity badges over photo bottom */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold backdrop-blur-md bg-luxury-950/85 text-slate-200 border border-luxury-700">
                        <Users className="w-3.5 h-3.5 text-gold-400" />
                        <span>Max {vehicle.passengers} Pax</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold backdrop-blur-md bg-luxury-950/85 text-slate-200 border border-luxury-700">
                        <Briefcase className="w-3.5 h-3.5 text-gold-400" />
                        <span>Max {vehicle.luggage} Bags</span>
                      </span>
                    </div>

                    <span className="hidden sm:inline-flex bg-luxury-950/85 backdrop-blur-md text-emerald-400 text-[11px] px-2.5 py-1 rounded-lg border border-luxury-700">
                      ✓ In Stock
                    </span>
                  </div>
                </div>

                {/* Mini Image Thumbnails Strip */}
                {gallery.length > 1 && (
                  <div className="px-5 pt-3 pb-1 flex items-center gap-2">
                    {gallery.map((img, i) => (
                      <div
                        key={i}
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectingVehicle(vehicle);
                        }}
                        className="w-14 h-9 rounded-lg overflow-hidden border border-luxury-800 hover:border-gold-500 cursor-pointer transition-colors shrink-0"
                        title={img.caption}
                      >
                        <img src={img.url} alt={img.caption} className="w-full h-full object-cover" />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectingVehicle(vehicle);
                      }}
                      className="text-[11px] text-gold-400 hover:underline font-mono ml-auto"
                    >
                      +{gallery.length} Photos &raquo;
                    </button>
                  </div>
                )}

                {/* Features Highlights */}
                <div className="p-5 space-y-3">
                  <div className="space-y-1.5 text-xs text-slate-300">
                    {vehicle.features.slice(0, 3).map((feat, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* View Details modal link */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectingVehicle(vehicle);
                    }}
                    className="text-xs text-gold-400 hover:text-gold-300 font-semibold flex items-center gap-1 cursor-pointer pt-1"
                  >
                    <span>Inspect Interior, Engine & Trunk Specs</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Price & Select Button Bar */}
              <div className="p-5 pt-4 border-t border-luxury-800 flex items-center justify-between mt-auto bg-luxury-900/40">
                <div>
                  <span className="text-[11px] text-slate-400 block font-sans">
                    {bookingState.rideType === 'flat'
                      ? bookingState.isRoundTrip
                        ? 'Fixed Return Package Fare'
                        : 'Fixed One-Way Package Fare'
                      : 'Estimated Total Fare'}
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                      €{pricing.total.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">all fees inc.</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectingVehicle(vehicle);
                    }}
                    className="p-2.5 rounded-xl bg-luxury-800 text-slate-300 hover:text-white hover:bg-luxury-700 transition-colors cursor-pointer"
                    title="View gallery photos"
                  >
                    <Images className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectVehicle(vehicle.id)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-gold-500 text-luxury-950 shadow-md shadow-gold-500/20'
                        : 'bg-luxury-800 text-slate-200 hover:bg-luxury-700 hover:text-white'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>Selected</span>
                      </>
                    ) : (
                      <span>Select Class</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-luxury-800">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-slate-300 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Ride Details</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 hover:from-gold-500 hover:to-gold-700 text-luxury-950 font-extrabold text-sm transition-all duration-200 shadow-lg shadow-gold-500/20 flex items-center gap-2 cursor-pointer hover:scale-[1.01]"
        >
          <span>Continue to VIP Extras</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Car Details & Photo Gallery Modal */}
      {inspectingVehicle && (
        <CarDetailsModal
          vehicle={inspectingVehicle}
          pricing={inspectingVehiclePricing}
          isSelected={bookingState.selectedVehicleId === inspectingVehicle.id}
          onSelect={(id) => handleSelectVehicle(id)}
          onClose={() => setInspectingVehicle(null)}
        />
      )}
    </div>
  );
};

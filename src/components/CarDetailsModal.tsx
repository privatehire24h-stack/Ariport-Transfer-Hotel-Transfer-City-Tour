import React, { useState } from 'react';
import { 
  X, 
  Users, 
  Briefcase, 
  DoorClosed, 
  Cog, 
  Zap, 
  Volume2, 
  Wind, 
  Sparkles, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2,
  Luggage,
  ShieldCheck,
  Fuel
} from 'lucide-react';
import { Vehicle, PriceBreakdown } from '../types';

interface CarDetailsModalProps {
  vehicle: Vehicle | null;
  pricing: PriceBreakdown;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export const CarDetailsModal: React.FC<CarDetailsModalProps> = ({
  vehicle,
  pricing,
  isSelected,
  onSelect,
  onClose
}) => {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');

  if (!vehicle) return null;

  const gallery = vehicle.gallery || [
    { url: vehicle.image, caption: `${vehicle.name} Exterior`, type: 'exterior' }
  ];

  const currentPhoto = gallery[activePhotoIndex] || gallery[0];
  const isOriginalMrDriver = currentPhoto.url.includes('MR_DRIVER') || currentPhoto.caption.includes('MR DRIVER');

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIndex((prev) => (prev + 1) % gallery.length);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div 
        className="bg-luxury-950 border border-luxury-700/80 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl relative flex flex-col my-auto animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-luxury-950/95 backdrop-blur-md px-6 py-4 border-b border-luxury-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gold-400 font-mono bg-gold-500/10 px-2 py-0.5 rounded border border-gold-500/20">
                {vehicle.category} Class
              </span>
              {vehicle.popularTag && (
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-300 bg-luxury-800 px-2 py-0.5 rounded border border-luxury-700">
                  {vehicle.popularTag}
                </span>
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-serif mt-1">
              {vehicle.name}
            </h3>
            {vehicle.modelsLabel && (
              <p className="text-xs text-gold-300 font-mono">{vehicle.modelsLabel}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-luxury-900 border border-luxury-700 hover:border-gold-500/50 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Main High-Resolution Photo Carousel */}
          <div className="space-y-3">
            <div className="relative h-72 sm:h-[420px] w-full rounded-2xl overflow-hidden bg-black/95 border border-luxury-800 shadow-xl group flex items-center justify-center">
              <img
                src={currentPhoto.url}
                alt={currentPhoto.caption}
                className={`w-full h-full transition-all duration-300 ${
                  fitMode === 'contain' ? 'object-contain' : 'object-cover object-center'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-luxury-950/80 via-transparent to-transparent pointer-events-none"></div>

              {/* MR DRIVER Original Badge */}
              {isOriginalMrDriver && (
                <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-gold-500 text-luxury-950 text-xs font-bold font-mono flex items-center gap-1.5 shadow-xl z-10">
                  <Sparkles className="w-3.5 h-3.5 fill-luxury-950" />
                  <span>Original MR DRIVER Photo</span>
                </div>
              )}

              {/* Fit/Fill Toggle Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFitMode(prev => prev === 'cover' ? 'contain' : 'cover');
                }}
                className="absolute top-3 right-3 px-2.5 py-1.5 rounded-xl bg-luxury-950/85 hover:bg-gold-500 hover:text-luxury-950 text-white border border-luxury-700 text-xs font-mono flex items-center gap-1.5 transition-all shadow-md z-10 cursor-pointer backdrop-blur-md"
                title="Toggle fit full view"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{fitMode === 'cover' ? 'Fit Full Photo' : 'Fill Screen'}</span>
              </button>

              {/* Prev / Next buttons */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-luxury-950/80 hover:bg-gold-500 hover:text-luxury-950 text-white border border-luxury-700 flex items-center justify-center transition-all cursor-pointer backdrop-blur-sm z-10"
                    title="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-luxury-950/80 hover:bg-gold-500 hover:text-luxury-950 text-white border border-luxury-700 flex items-center justify-center transition-all cursor-pointer backdrop-blur-sm z-10"
                    title="Next image"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Caption and photo counter badge */}
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white z-10">
                <span className="bg-luxury-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-luxury-700 font-medium truncate max-w-[75%]">
                  {currentPhoto.caption}
                </span>
                <span className="bg-luxury-950/90 backdrop-blur-md px-2.5 py-1 rounded-xl border border-luxury-700 font-mono text-[11px] text-gold-400">
                  {activePhotoIndex + 1} / {gallery.length}
                </span>
              </div>
            </div>

            {/* Clickable Image Thumbnails */}
            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActivePhotoIndex(i)}
                    className={`h-16 sm:h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer relative ${
                      activePhotoIndex === i
                        ? 'border-gold-500 ring-2 ring-gold-500/50 scale-[1.02]'
                        : 'border-luxury-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt={img.caption} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 right-1 text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-black/80 text-slate-300 font-mono">
                      {img.type}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Metrics & Capacity Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-luxury-950 text-gold-400 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Capacity</span>
                <span className="text-sm font-bold text-white font-mono">Max {vehicle.passengers} Passengers</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-luxury-950 text-gold-400 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Luggage Hold</span>
                <span className="text-sm font-bold text-white font-mono">Max {vehicle.luggage} Suitcases</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-luxury-950 text-gold-400 flex items-center justify-center shrink-0">
                <DoorClosed className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Configuration</span>
                <span className="text-sm font-bold text-white font-mono">{vehicle.doors} Doors ({vehicle.category})</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-luxury-950 text-gold-400 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Transmission</span>
                <span className="text-sm font-bold text-white truncate max-w-[120px] font-mono">{vehicle.transmission.split(' ')[0]}</span>
              </div>
            </div>
          </div>

          {/* Technical Specifications Grid */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-bold text-gold-400 font-mono flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Executive Vehicle Specifications</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-4 rounded-xl bg-luxury-900/60 border border-luxury-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Powertrain & Engine</span>
                <span className="text-white font-bold">{vehicle.specs.engine}</span>
              </div>

              <div className="p-4 rounded-xl bg-luxury-900/60 border border-luxury-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Drivetrain</span>
                <span className="text-white font-bold">{vehicle.drivetrain}</span>
              </div>

              <div className="p-4 rounded-xl bg-luxury-900/60 border border-luxury-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Interior Finishes</span>
                <span className="text-white font-bold">{vehicle.specs.interior}</span>
              </div>

              <div className="p-4 rounded-xl bg-luxury-900/60 border border-luxury-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Trunk / Cargo Volume</span>
                <span className="text-white font-bold">{vehicle.specs.trunkVolume}</span>
              </div>

              <div className="p-4 rounded-xl bg-luxury-900/60 border border-luxury-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Acoustics & Sound</span>
                <span className="text-white font-bold">{vehicle.specs.soundSystem}</span>
              </div>

              <div className="p-4 rounded-xl bg-luxury-900/60 border border-luxury-800 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Climate Control</span>
                <span className="text-white font-bold">{vehicle.specs.climateZones}-Zone Independent Electronic Thermostat</span>
              </div>
            </div>
          </div>

          {/* Key Vehicle Highlights */}
          {vehicle.highlights && vehicle.highlights.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs uppercase tracking-widest font-bold text-gold-400 font-mono">
                Key Fleet Features
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {vehicle.highlights.map((hl, i) => (
                  <div key={i} className="p-4 rounded-xl bg-luxury-900/80 border border-luxury-800 space-y-1.5">
                    <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                      <span>{hl.title}</span>
                    </h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                      {hl.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Included Amenities List */}
          <div className="p-4 rounded-2xl bg-luxury-900/40 border border-luxury-800 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">
              Always Included with MR DRIVER Service:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Chilled mineral water & Catalan refreshments</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Encrypted high-speed 5G Wi-Fi & USB-C fast charging</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>60 minutes complimentary BCN airport gate wait time</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Formally suited, vetted executive VTC master chauffeur</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="sticky bottom-0 z-20 bg-luxury-950/95 backdrop-blur-md px-6 py-4 border-t border-luxury-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-sans">
              Estimated Total Fare
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-gold-400 font-mono">
                €{pricing.total.toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">all taxes & fees inc.</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onSelect(vehicle.id);
                onClose();
              }}
              className="px-7 py-3 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-500 hover:to-gold-600 text-luxury-950 font-bold text-xs sm:text-sm shadow-lg shadow-gold-500/20 transition-all cursor-pointer flex items-center gap-2"
            >
              {isSelected ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Selected Vehicle</span>
                </>
              ) : (
                <span>Select This Class</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

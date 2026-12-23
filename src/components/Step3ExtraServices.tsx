import React from 'react';
import {
  Baby,
  Armchair,
  Tablet,
  Droplets,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Plus,
  Minus,
  Check
} from 'lucide-react';
import { BookingState } from '../types';
import { LUXURY_EXTRAS } from '../data/extras';

interface Step3ExtraServicesProps {
  bookingState: BookingState;
  updateState: (updates: Partial<BookingState>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step3ExtraServices: React.FC<Step3ExtraServicesProps> = ({
  bookingState,
  updateState,
  onNext,
  onBack
}) => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'Armchair':
        return Armchair;
      case 'Baby':
        return Baby;
      case 'Tablet':
        return Tablet;
      case 'Droplets':
        return Droplets;
      default:
        return Sparkles;
    }
  };

  const handleUpdateExtra = (id: string, delta: number, maxAllowed: number) => {
    const current = bookingState.selectedExtras[id] || 0;
    const next = Math.max(0, Math.min(maxAllowed, current + delta));
    updateState({
      selectedExtras: {
        ...bookingState.selectedExtras,
        [id]: next
      }
    });
  };

  const totalExtrasAmount = Object.entries(bookingState.selectedExtras).reduce((acc, [id, qty]) => {
    const item = LUXURY_EXTRAS.find((e) => e.id === id);
    return acc + (item ? item.price * qty : 0);
  }, 0);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-gold-400 text-xs uppercase tracking-widest font-semibold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>MR DRIVER Extras</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
            Child Seats, Welcome Board &amp; Water
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Add a booster seat, baby seat, or digital welcome sign board. Bottled water is always complimentary.
          </p>
        </div>

        {/* Extras Subtotal */}
        <div className="self-start sm:self-auto bg-luxury-900 border border-luxury-800 rounded-xl px-4 py-2 text-right">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
            Extras Subtotal
          </span>
          <span className="text-lg font-bold text-gold-400 font-mono">
            €{totalExtrasAmount.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Extras Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LUXURY_EXTRAS.map((extra) => {
          const Icon = getIcon(extra.iconName);
          const isComplimentary = extra.price === 0;
          const currentCount = isComplimentary ? 1 : bookingState.selectedExtras[extra.id] || 0;
          const isSelected = currentCount > 0;

          return (
            <div
              key={extra.id}
              className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                isComplimentary
                  ? 'bg-emerald-950/20 border-emerald-500/40'
                  : isSelected
                  ? 'bg-luxury-900 border-gold-500/80 shadow-md shadow-gold-500/10'
                  : 'bg-luxury-950/70 border-luxury-800 hover:border-luxury-700'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isComplimentary
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : isSelected
                      ? 'bg-gold-500 text-luxury-950 shadow-md shadow-gold-500/30'
                      : 'bg-luxury-800 text-gold-400'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-white leading-tight">
                      {extra.title}
                    </h4>
                    {isComplimentary ? (
                      <span className="text-xs font-bold font-mono text-emerald-400 shrink-0 uppercase tracking-wide">
                        Free
                      </span>
                    ) : (
                      <span className="text-sm font-bold font-mono text-gold-400 shrink-0">
                        €{extra.price}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {extra.description}
                  </p>
                </div>
              </div>

              {/* Bottom Quantity Selector / Complimentary Status */}
              <div className="mt-4 pt-3 border-t border-luxury-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">
                  {isComplimentary
                    ? 'Always included with every ride'
                    : extra.maxAllowed > 1
                    ? `Max ${extra.maxAllowed} units`
                    : 'Single service item'}
                </span>

                {isComplimentary ? (
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Complimentary</span>
                  </span>
                ) : extra.maxAllowed === 1 ? (
                  <button
                    type="button"
                    onClick={() => handleUpdateExtra(extra.id, isSelected ? -1 : 1, 1)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-gold-500 text-luxury-950 shadow-sm'
                        : 'bg-luxury-800 text-slate-300 hover:text-white hover:bg-luxury-700'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Included</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Service</span>
                      </>
                    )}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateExtra(extra.id, -1, extra.maxAllowed)}
                      disabled={currentCount === 0}
                      className="w-7 h-7 rounded-lg bg-luxury-800 text-white hover:bg-gold-500 hover:text-black transition-colors flex items-center justify-center disabled:opacity-30 cursor-pointer disabled:hover:bg-luxury-800 disabled:hover:text-white"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-bold text-sm text-white font-mono">
                      {currentCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUpdateExtra(extra.id, 1, extra.maxAllowed)}
                      disabled={currentCount >= extra.maxAllowed}
                      className="w-7 h-7 rounded-lg bg-luxury-800 text-white hover:bg-gold-500 hover:text-black transition-colors flex items-center justify-center disabled:opacity-30 cursor-pointer disabled:hover:bg-luxury-800 disabled:hover:text-white"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                )}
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
          <span>Back to Fleet Selection</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 hover:from-gold-500 hover:to-gold-700 text-luxury-950 font-extrabold text-sm transition-all duration-200 shadow-lg shadow-gold-500/20 flex items-center gap-2 cursor-pointer hover:scale-[1.01]"
        >
          <span>Continue to Passenger Details</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

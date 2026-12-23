import React from 'react';
import { MapPin, Car, Sparkles, UserCheck, Receipt, Check } from 'lucide-react';

interface StepProgressBarProps {
  currentStep: number;
  onStepClick: (stepNumber: number) => void;
  furthestStep: number;
}

const STEPS = [
  { step: 1, title: 'Ride Details', subtitle: 'Type & Route', icon: MapPin },
  { step: 2, title: 'Select Fleet', subtitle: 'Luxury Class', icon: Car },
  { step: 3, title: 'VIP Extras', subtitle: 'Amenities & Service', icon: Sparkles },
  { step: 4, title: 'Passenger Info', subtitle: 'Contact & Billing', icon: UserCheck },
  { step: 5, title: 'Review & Pay', subtitle: 'Price Breakdown', icon: Receipt },
];

export const StepProgressBar: React.FC<StepProgressBarProps> = ({
  currentStep,
  onStepClick,
  furthestStep
}) => {
  return (
    <nav aria-label="Booking Progress" className="mb-8 no-print">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {STEPS.map((item) => {
          const isActive = item.step === currentStep;
          const isCompleted = item.step < currentStep;
          const isClickable = item.step <= furthestStep;
          const Icon = item.icon;

          return (
            <button
              key={item.step}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepClick(item.step)}
              className={`text-left p-3 rounded-xl border transition-all duration-200 relative flex items-center gap-3 ${
                isActive
                  ? 'bg-luxury-900 border-gold-500/80 shadow-lg shadow-gold-500/10 ring-1 ring-gold-500/50'
                  : isCompleted
                  ? 'bg-luxury-900/70 border-luxury-700 hover:border-gold-500/40 cursor-pointer'
                  : 'bg-luxury-950/40 border-luxury-800 opacity-60 cursor-not-allowed'
              }`}
            >
              {/* Badge Number / Check */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                  isActive
                    ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-luxury-950 shadow-md shadow-gold-500/30'
                    : isCompleted
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-luxury-800 text-slate-400'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4 stroke-[2.5]" /> : item.step}
              </div>

              {/* Title & Subtitle */}
              <div className="min-w-0">
                <span
                  className={`text-[10px] uppercase font-bold tracking-wider block leading-tight ${
                    isActive ? 'text-gold-400' : isCompleted ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Step {item.step}
                </span>
                <span
                  className={`text-xs font-semibold truncate block leading-tight ${
                    isActive ? 'text-white' : isCompleted ? 'text-slate-200' : 'text-slate-400'
                  }`}
                >
                  {item.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

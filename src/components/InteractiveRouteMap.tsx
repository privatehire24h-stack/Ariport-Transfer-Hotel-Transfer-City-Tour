import React from 'react';
import { Navigation, Clock, ShieldCheck, MapPin, Sparkles, AlertCircle } from 'lucide-react';
import { BookingState } from '../types';
import { calculateEstimatedMiles } from '../utils/pricing';

interface InteractiveRouteMapProps {
  state: BookingState;
}

export const InteractiveRouteMap: React.FC<InteractiveRouteMapProps> = ({ state }) => {
  const miles = calculateEstimatedMiles(state);
  // Estimate minutes roughly ~1.7 min per mile + buffer
  const minutes = Math.max(25, Math.round(miles * 1.6 + 5));

  return (
    <div className="bg-luxury-950/90 border border-luxury-800 rounded-2xl p-4 sm:p-5 relative overflow-hidden">
      {/* Background ambient pattern */}
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#c59b27_1px,transparent_1px)] [background-size:16px_16px]"></div>

      {/* Top Header Information Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-luxury-800/80">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Live Route Matrix & Chauffeur Corridor
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-gold-400 font-mono font-medium bg-gold-500/10 px-2.5 py-1 rounded-lg border border-gold-500/20">
            <Navigation className="w-3.5 h-3.5" />
            {miles} miles
          </span>
          <span className="flex items-center gap-1.5 text-slate-300 font-mono bg-luxury-800 px-2.5 py-1 rounded-lg border border-luxury-700">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            ~{minutes} mins
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-emerald-400 text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            <ShieldCheck className="w-3 h-3" />
            VIP Fast-Track
          </span>
        </div>
      </div>

      {/* Graphic Simulated Route Path */}
      <div className="relative z-10 my-4 py-2">
        <div className="relative h-28 sm:h-32 w-full rounded-xl bg-luxury-900/90 border border-luxury-800 overflow-hidden flex items-center px-4 sm:px-8">
          {/* Subtle grid lines */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#171d2b_1px,transparent_1px),linear-gradient(to_bottom,#171d2b_1px,transparent_1px)] bg-[size:24px_24px] opacity-40"></div>

          {/* SVG Route Curve */}
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 600 120">
            <defs>
              <linearGradient id="goldRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e5be65" />
                <stop offset="50%" stopColor="#c59b27" />
                <stop offset="100%" stopColor="#f5dc99" />
              </linearGradient>
              <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Background track line */}
            <path
              d="M 50 60 Q 200 20, 320 65 T 550 60"
              fill="none"
              stroke="#242c3e"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Active gold pulsing road line */}
            <path
              d="M 50 60 Q 200 20, 320 65 T 550 60"
              fill="none"
              stroke="url(#goldRouteGrad)"
              strokeWidth="3.5"
              strokeDasharray="8 6"
              strokeLinecap="round"
              className="animate-[pulse_3s_ease-in-out_infinite]"
              filter="url(#goldGlow)"
            />

            {/* Chauffeur Vehicle Marker traversing */}
            <circle cx="280" cy="52" r="5" fill="#e5be65">
              <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>

          {/* Origin Marker */}
          <div className="relative z-10 flex items-center gap-3 max-w-[42%]">
            <div className="w-9 h-9 rounded-xl bg-gold-500/20 border border-gold-500/60 flex items-center justify-center text-gold-400 shadow-lg shadow-gold-500/20 shrink-0">
              <MapPin className="w-4 h-4 fill-gold-500/30" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold text-gold-400 tracking-wider block">Pickup</span>
              <p className="text-xs font-semibold text-white truncate max-w-[170px]" title={state.pickup}>
                {state.pickup || 'Select Pickup Location'}
              </p>
            </div>
          </div>

          {/* Intermediate Stops pill if any */}
          {state.intermediateStops && state.intermediateStops.length > 0 && (
            <div className="relative z-10 mx-auto hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-luxury-950 border border-gold-500/30 text-[11px] text-gold-400 font-medium">
              <Sparkles className="w-3 h-3" />
              <span>+{state.intermediateStops.length} VIP Waypoint</span>
            </div>
          )}

          {/* Destination Marker */}
          <div className="relative z-10 ml-auto flex items-center gap-3 text-right max-w-[42%]">
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                {state.rideType === 'hourly' ? 'Directed Charter' : 'Destination'}
              </span>
              <p className="text-xs font-semibold text-white truncate max-w-[170px]" title={state.dropoff}>
                {state.rideType === 'hourly'
                  ? `As Directed (${state.hours} Hours)`
                  : state.dropoff || 'Select Destination'}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/60 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20 shrink-0">
              <Navigation className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Route Amenities notice */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-gold-400"></div>
          <span>Complimentary 60-min airport wait</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-gold-400"></div>
          <span>Live flight & traffic telemetry tracking</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-gold-400"></div>
          <span>Guaranteed fixed rate (no surge pricing)</span>
        </div>
      </div>
    </div>
  );
};

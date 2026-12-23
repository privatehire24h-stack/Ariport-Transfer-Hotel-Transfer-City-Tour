import React from 'react';
import { Shield, Phone, Bookmark, Car, User, Smartphone, Monitor, MessageSquare } from 'lucide-react';
import { AppViewMode, DeviceViewMode } from '../types';

interface NavbarProps {
  viewMode: AppViewMode;
  onToggleViewMode: (mode: AppViewMode) => void;
  deviceMode: DeviceViewMode;
  onToggleDeviceMode: (mode: DeviceViewMode) => void;
  savedBookingsCount: number;
  onOpenSavedBookings: () => void;
  onNewBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  onToggleViewMode,
  deviceMode,
  onToggleDeviceMode,
  savedBookingsCount,
  onOpenSavedBookings,
  onNewBooking
}) => {
  return (
    <header className="border-b border-luxury-800 bg-luxury-950/90 backdrop-blur-md sticky top-0 z-40 transition-colors no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo with MR DRIVER Mercedes Emblem */}
        <div 
          onClick={onNewBooking}
          className="flex items-center space-x-2.5 sm:space-x-3.5 cursor-pointer group shrink-0"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl overflow-hidden border-2 border-gold-500/80 shadow-lg shadow-gold-500/20 group-hover:scale-105 transition-transform bg-black shrink-0">
            <img
              src="/assets/aistudio/mr-driver-logo_25654bc1.jpg"
              alt="MR DRIVER"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-[0.14em] text-white uppercase leading-none font-serif whitespace-nowrap">
                MR DRIVER
              </span>
              <span className="text-[10px] uppercase tracking-widest text-gold-400 font-semibold px-1.5 py-0.5 rounded bg-gold-500/10 border border-gold-500/20">
                Barcelona
              </span>
            </div>
            <span className="text-[10px] tracking-[0.14em] text-slate-400 uppercase font-medium block mt-0.5 whitespace-nowrap">
              Airport Transfer | Hotel Transfer | City Tour
            </span>
          </div>
        </div>

        {/* Center: Portal Switch (Rider vs Driver vs Driver Signup) */}
        <div className="p-1 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleViewMode('rider')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'rider'
                ? 'bg-gold-500 text-luxury-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-luxury-800'
            }`}
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span>Rider</span>
            <span className="hidden md:inline">Portal</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleViewMode('driver')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'driver'
                ? 'bg-gold-500 text-luxury-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-luxury-800'
            }`}
          >
            <Car className="w-3.5 h-3.5 shrink-0" />
            <span>Driver</span>
            <span className="hidden md:inline">Panel</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleViewMode('driver_signup')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'driver_signup'
                ? 'bg-gold-500 text-luxury-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-luxury-800'
            }`}
          >
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span>Join</span>
            <span className="hidden md:inline">Fleet</span>
          </button>
        </div>

        {/* Right side tools */}
        <div className="flex items-center space-x-3 sm:space-x-5">
          {/* Barcelona Hotline: +34662524244 */}
          <div className="hidden lg:flex items-center gap-3 text-sm border-r border-luxury-800 pr-5">
            <div className="w-8 h-8 rounded-full bg-luxury-800 flex items-center justify-center text-gold-400">
              <Phone className="w-4 h-4" />
            </div>
            <div className="leading-tight text-left">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Barcelona VIP Desk</span>
              <a 
                href="tel:+34662524244" 
                className="text-xs font-semibold text-white hover:text-gold-400 transition-colors font-mono"
              >
                +34 662 524 244
              </a>
            </div>
          </div>

          {/* Desktop vs Mobile Device Mockup Viewport Switch */}
          <div className="p-1 rounded-xl bg-luxury-900 border border-luxury-800 hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleDeviceMode('desktop')}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                deviceMode === 'desktop'
                  ? 'bg-luxury-800 text-gold-400 border border-luxury-700'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Desktop Wide View"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleDeviceMode('mobile')}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                deviceMode === 'mobile'
                  ? 'bg-luxury-800 text-gold-400 border border-luxury-700'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Mobile Device Mockup View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* My Reservations Drawer Button */}
          {viewMode === 'rider' && (
            <button
              onClick={onOpenSavedBookings}
              className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-slate-200 text-xs font-medium border border-luxury-700 hover:border-gold-500/50 transition-all cursor-pointer"
              title="View saved reservations"
            >
              <Bookmark className="w-4 h-4 text-gold-400" />
              <span className="hidden md:inline">Reservations</span>
              {savedBookingsCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-gold-500 text-luxury-950 font-bold text-[10px] flex items-center justify-center">
                  {savedBookingsCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

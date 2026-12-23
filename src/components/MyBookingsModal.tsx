import React from 'react';
import { X, Calendar, MapPin, Car, Trash2, ArrowRight, CheckCircle, ExternalLink } from 'lucide-react';
import { SavedBooking } from '../types';

interface MyBookingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: SavedBooking[];
  onSelectBooking: (booking: SavedBooking) => void;
  onDeleteBooking: (id: string) => void;
}

export const MyBookingsModal: React.FC<MyBookingsModalProps> = ({
  isOpen,
  onClose,
  bookings,
  onSelectBooking,
  onDeleteBooking
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-luxury-950 border border-luxury-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-luxury-800 pb-4">
          <div>
            <h3 className="text-xl font-bold text-white font-serif">
              My Reservations & Travel Manifests
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Stored bookings associated with this browser session.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-luxury-900 border border-luxury-700 text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bookings List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {bookings.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-luxury-900 border border-luxury-800 text-slate-500 flex items-center justify-center mx-auto">
                <Car className="w-6 h-6" />
              </div>
              <p className="text-slate-400 text-sm">No reservations found yet.</p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gold-500 text-luxury-950 text-xs font-bold rounded-xl"
              >
                Create a New Booking
              </button>
            </div>
          ) : (
            bookings.map((booking) => {
              const state = booking.bookingState;
              return (
                <div
                  key={booking.id}
                  className="p-5 rounded-2xl bg-luxury-900 border border-luxury-800 hover:border-gold-500/50 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-gold-400">
                          {booking.id}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          {booking.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1">
                        {state.contact.firstName} {state.contact.lastName}
                      </h4>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-extrabold font-mono text-gold-400 block">
                        €{booking.priceBreakdown.total.toFixed(2)}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(booking.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Route & Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 pt-2 border-t border-luxury-800 font-mono">
                    <div className="flex items-center gap-1.5 truncate">
                      <Calendar className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                      <span>{state.date} @ {state.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                      <span className="truncate">{state.pickup}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-luxury-800 text-xs">
                    <button
                      type="button"
                      onClick={() => onDeleteBooking(booking.id)}
                      className="text-slate-500 hover:text-rose-400 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Cancel & Remove</span>
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectBooking(booking);
                          onClose();
                        }}
                        className="text-gold-400 hover:text-gold-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>View Voucher & PDF</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  CheckCircle2, 
  ShieldCheck, 
  FileText, 
  Phone, 
  MapPin, 
  Calendar, 
  Clock, 
  Check
} from 'lucide-react';
import { BookingState, Vehicle, PriceBreakdown } from '../types';
import { downloadVoucherFile, triggerDirectPdfPrint } from '../utils/pdfExport';

interface OfficialPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingState: BookingState;
  vehicle: Vehicle;
  pricing: PriceBreakdown;
}

export const OfficialPdfModal: React.FC<OfficialPdfModalProps> = ({
  isOpen,
  onClose,
  bookingState,
  vehicle,
  pricing
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);
  const ref = bookingState.bookingReference || 'MRD-BCN-8842';

  if (!isOpen) return null;

  const handleDownload = () => {
    downloadVoucherFile(bookingState, vehicle, pricing);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handlePrint = () => {
    triggerDirectPdfPrint();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto no-print">
      <div className="bg-luxury-950 border border-luxury-800 rounded-3xl max-w-4xl w-full my-auto shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Modal Top Control Bar */}
        <div className="px-6 py-4 bg-luxury-900 border-b border-luxury-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-serif">
                  Official PDF Booking Voucher & Manifest
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase">
                  Error-Free Export
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Catalunya VTC accredited voucher · Booking ref: <strong className="text-gold-400 font-mono">{ref}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Direct Print to PDF */}
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-white text-xs font-semibold flex items-center gap-2 border border-luxury-700 hover:border-gold-500/40 transition-colors cursor-pointer"
              title="Print directly or save as PDF"
            >
              <Printer className="w-4 h-4 text-gold-400" />
              <span>Print to PDF</span>
            </button>

            {/* Instant Standalone Download */}
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-500 hover:to-gold-600 text-luxury-950 text-xs font-bold flex items-center gap-2 shadow transition-all cursor-pointer"
              title="Download standalone file"
            >
              {downloadSuccess ? (
                <>
                  <Check className="w-4 h-4 text-luxury-950" />
                  <span>Downloaded!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-luxury-950" />
                  <span>Download File (.html / PDF)</span>
                </>
              )}
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-luxury-900 border border-luxury-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors ml-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable PDF Preview Container */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-slate-900/60 flex-1 flex justify-center">
          {/* Authentic Document Sheet */}
          <div className="w-full max-w-2xl bg-white text-slate-900 rounded-xl shadow-2xl p-6 sm:p-10 border-2 border-gold-500/40 font-sans space-y-6 relative">
            {/* Watermark / Seal */}
            <div className="absolute top-24 right-10 opacity-10 pointer-events-none select-none text-right">
              <div className="text-6xl font-black uppercase text-gold-600">VTC</div>
              <div className="text-sm font-bold uppercase tracking-widest text-slate-900">Catalunya</div>
            </div>

            {/* Document Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-slate-900 pb-5">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/mr-driver-logo_25654bc1.jpg"
                  alt="MR DRIVER"
                  className="w-12 h-12 rounded-lg object-cover border border-amber-600 shrink-0"
                />
                <div>
                  <h1 className="text-2xl font-black tracking-wider text-slate-900 uppercase font-serif leading-none">
                    MR DRIVER
                  </h1>
                  <p className="text-[11px] text-amber-700 uppercase tracking-widest font-bold mt-1">
                    Barcelona Executive Chauffeur Service
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Generalitat de Catalunya VTC License #VTC-CAT-88392-BCN
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-mono">
                  Booking Reference
                </span>
                <span className="text-lg font-black font-mono text-slate-900 tracking-wider">
                  {ref}
                </span>
                <span className="inline-block px-2.5 py-0.5 mt-1 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase border border-emerald-300">
                  Confirmed & Dispatched
                </span>
              </div>
            </div>

            {/* Passenger & Concierge Info */}
            <div>
              <div className="text-[11px] uppercase tracking-wider font-extrabold text-amber-800 border-b border-slate-200 pb-1 mb-2.5">
                1. Passenger & Contact Information
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Lead Passenger:</span>
                  <strong className="text-slate-900 text-sm">
                    {bookingState.contact.title} {bookingState.contact.firstName} {bookingState.contact.lastName}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Mobile Phone:</span>
                  <strong className="text-slate-900 font-mono text-sm">
                    {bookingState.contact.countryCode} {bookingState.contact.phone}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Email Address:</span>
                  <span className="text-slate-800 font-mono">{bookingState.contact.email}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Payment Method:</span>
                  <span className="text-slate-800 font-semibold capitalize">
                    {bookingState.contact.paymentMethod.replace('_', ' ')}
                  </span>
                </div>
                {bookingState.contact.flightNumber && (
                  <div>
                    <span className="text-slate-500 block text-[11px]">Flight Number:</span>
                    <strong className="text-amber-800 font-mono">
                      {bookingState.contact.airline ? `${bookingState.contact.airline} ` : ''}
                      {bookingState.contact.flightNumber}
                    </strong>
                  </div>
                )}
                {bookingState.contact.nameSignText && (
                  <div>
                    <span className="text-slate-500 block text-[11px]">iPad Name Sign:</span>
                    <strong className="text-amber-800 uppercase font-serif">
                      “{bookingState.contact.nameSignText}”
                    </strong>
                  </div>
                )}
              </div>
            </div>

            {/* Journey Itinerary */}
            <div>
              <div className="text-[11px] uppercase tracking-wider font-extrabold text-amber-800 border-b border-slate-200 pb-1 mb-2.5">
                2. Barcelona Itinerary & GPS Coordinates
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase font-bold block">Pick-Up:</span>
                    <strong className="text-slate-900 text-xs">{bookingState.pickup}</strong>
                  </div>
                  {bookingState.pickupCoords && (
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      {bookingState.pickupCoords.lat.toFixed(4)}° N, {bookingState.pickupCoords.lng.toFixed(4)}° E
                    </span>
                  )}
                </div>

                {bookingState.dropoff && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase font-bold block">Destination:</span>
                      <strong className="text-slate-900 text-xs">{bookingState.dropoff}</strong>
                    </div>
                    {bookingState.dropoffCoords && (
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {bookingState.dropoffCoords.lat.toFixed(4)}° N, {bookingState.dropoffCoords.lng.toFixed(4)}° E
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs font-mono text-slate-600 pt-1">
                  <span>Date: <strong>{bookingState.date}</strong></span>
                  <span>·</span>
                  <span>Departure: <strong>{bookingState.time}</strong></span>
                  <span>·</span>
                  <span>Mode: <strong className="capitalize">{bookingState.rideType}</strong></span>
                  {bookingState.isRoundTrip && (
                    <>
                      <span>·</span>
                      <span className="text-emerald-700 font-bold">Round Trip</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Vehicle & Chauffeur */}
            <div>
              <div className="text-[11px] uppercase tracking-wider font-extrabold text-amber-800 border-b border-slate-200 pb-1 mb-2.5">
                3. Vehicle & Chauffeur Details
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {vehicle.name} <span className="text-xs font-normal text-slate-500">({vehicle.category})</span>
                  </div>
                  <div className="text-[11px] text-amber-700 font-mono font-semibold">
                    {vehicle.modelsLabel || vehicle.subtitle}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    Capacity: {vehicle.passengers} Passengers · {vehicle.luggage} Luggage Pieces
                  </div>
                </div>

                <div className="sm:text-right sm:border-l sm:border-slate-300 sm:pl-4">
                  <div className="text-[10px] uppercase text-slate-500 font-bold">Assigned Chauffeur</div>
                  <div className="text-xs font-bold text-slate-900">Jordi Soler</div>
                  <div className="text-[10px] font-mono bg-slate-200 px-2 py-0.5 rounded text-slate-800 inline-block mt-0.5">
                    Plate: 7824 MLX (BCN)
                  </div>
                  <div className="text-xs font-mono text-slate-900 font-semibold mt-1">
                    Tel: +34 662 524 244
                  </div>
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            <div>
              <div className="text-[11px] uppercase tracking-wider font-extrabold text-amber-800 border-b border-slate-200 pb-1 mb-2.5">
                4. Price Breakdown & Fiscal Receipt
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Base Chauffeur Dispatch</span>
                  <span>€{pricing.baseRate.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Distance / Duration Rate</span>
                  <span>€{pricing.tripFare.toFixed(2)}</span>
                </div>
                {(pricing.outsideCitySurcharge ?? 0) > 0 && (
                  <div className="flex justify-between text-amber-800">
                    <span>Outside-City / Other City (+20%)</span>
                    <span>+€{(pricing.outsideCitySurcharge ?? 0).toFixed(2)}</span>
                  </div>
                )}
                {pricing.extrasTotal > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>VIP Amenities & Extras</span>
                    <span>€{pricing.extrasTotal.toFixed(2)}</span>
                  </div>
                )}
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Promotion Discount</span>
                    <span>-€{pricing.discount.toFixed(2)}</span>
                  </div>
                )}
                {pricing.gratuity > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Chauffeur Gratuity ({bookingState.gratuityPercent}%)</span>
                    <span>€{pricing.gratuity.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>Spanish VAT (21% IVA Included)</span>
                  <span>€{pricing.vatTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t-2 border-slate-900">
                  <span>TOTAL GUARANTEED FARE</span>
                  <span className="font-mono text-amber-700">€{pricing.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Bottom Signature & Verification */}
            <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[10px] text-slate-500">
              <div>
                <p className="font-semibold text-slate-700">
                  24/7 Operations Desk: <span className="font-mono text-amber-700">+34 662 524 244</span>
                </p>
                <p>Complimentary 60 mins flight delay wait time included at BCN Airport.</p>
              </div>

              <div className="text-left sm:text-right font-mono">
                <div>BARCODE: *{ref}*</div>
                <div className="text-emerald-700 font-bold">DIGITALLY VERIFIED DISPATCH</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info bar */}
        <div className="px-6 py-3.5 bg-luxury-900 border-t border-luxury-800 flex items-center justify-between text-xs text-slate-400">
          <span>This document complies with Catalunya VTC transport ordinances.</span>
          <button
            type="button"
            onClick={onClose}
            className="text-gold-400 hover:text-white transition-colors cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};

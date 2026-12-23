import React, { useState } from 'react';
import {
  CheckCircle,
  Printer,
  CalendarPlus,
  PlusCircle,
  Copy,
  Check,
  Phone,
  Star,
  MessageSquare,
  Download,
  FileText,
  Mail,
  Loader2,
  AlertCircle,
  RefreshCw,
  Send
} from 'lucide-react';
import { BookingState, DispatchStatus } from '../types';
import { LUXURY_FLEET } from '../data/fleet';
import { computeBookingPrice } from '../utils/pricing';
import {
  buildDispatchPayload,
  buildMailtoDispatchUrl,
  buildWhatsAppDispatchUrl,
  formatDispatchText,
  sendDispatchNotification,
  DISPATCH_EMAIL_ADDRESS,
  DISPATCH_WHATSAPP_DISPLAY
} from '../utils/dispatch';
import { OfficialPdfModal } from './OfficialPdfModal';
import { downloadVoucherFile, triggerDirectPdfPrint } from '../utils/pdfExport';

interface ConfirmationVoucherProps {
  bookingState: BookingState;
  onBookAnother: () => void;
}

export const ConfirmationVoucher: React.FC<ConfirmationVoucherProps> = ({
  bookingState,
  onBookAnother
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedDispatch, setCopiedDispatch] = useState<boolean>(false);
  const [showPdfModal, setShowPdfModal] = useState<boolean>(false);
  const [downloadedPdf, setDownloadedPdf] = useState<boolean>(false);
  const [localDispatch, setLocalDispatch] = useState<DispatchStatus | null>(null);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);

  const vehicle = LUXURY_FLEET.find(v => v.id === bookingState.selectedVehicleId) || LUXURY_FLEET[0];
  const pricing = computeBookingPrice(bookingState, vehicle);
  const bookingRef = bookingState.bookingReference || 'MRD-BCN-8842';
  const dispatchPayload = buildDispatchPayload(bookingState, vehicle, pricing, bookingRef);
  const dispatchText =
    localDispatch?.messageText || bookingState.dispatchStatus?.messageText || formatDispatchText(dispatchPayload);
  const dispatchStatus = localDispatch || bookingState.dispatchStatus;
  const whatsappUrl = buildWhatsAppDispatchUrl(dispatchText);
  const mailtoUrl = buildMailtoDispatchUrl(dispatchPayload, dispatchText);

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(bookingRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyDispatch = async () => {
    try {
      await navigator.clipboard.writeText(dispatchText);
      setCopiedDispatch(true);
      setTimeout(() => setCopiedDispatch(false), 2500);
    } catch {
      setCopiedDispatch(false);
    }
  };

  const handleRetryDispatch = async () => {
    setIsRetrying(true);
    const result = await sendDispatchNotification(dispatchPayload);
    setLocalDispatch(result);
    setIsRetrying(false);
  };

  const handlePrint = () => {
    triggerDirectPdfPrint();
  };

  const handleDirectDownloadPdf = () => {
    downloadVoucherFile(bookingState, vehicle, pricing);
    setDownloadedPdf(true);
    setTimeout(() => setDownloadedPdf(false), 3000);
  };

  // Generate .ics calendar download (escaped against line/field injection)
  const handleDownloadCalendar = () => {
    const escapeIcs = (value: string) =>
      String(value ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/\r?\n/g, '\\n')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,');

    const title = escapeIcs(`MR DRIVER Chauffeur: ${bookingState.pickup} to ${bookingState.dropoff || 'As Directed'}`);
    const description = escapeIcs(
      `Booking Reference: ${bookingRef}\nVehicle: ${vehicle.name}\nLead Passenger: ${bookingState.contact.firstName} ${bookingState.contact.lastName}\nPhone: ${bookingState.contact.phone}\nConcierge: +34 662 524 244`
    );
    const location = escapeIcs(bookingState.pickup);
    const safeRef = bookingRef.replace(/[^a-zA-Z0-9_-]/g, '');

    const d = (bookingState.date || '').replace(/\D/g, '').slice(0, 8) || '20260101';
    const t = ((bookingState.time || '14:00').replace(/\D/g, '').slice(0, 4).padEnd(4, '0')) + '00';
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//MR DRIVER Barcelona//Booking System//EN',
      'BEGIN:VEVENT',
      `UID:${safeRef}@mrdriver.es`,
      `DTSTAMP:${d}T${t}Z`,
      `DTSTART:${d}T${t}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${description}`,
      `LOCATION:${location}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${safeRef || 'mrdriver'}-barcelona.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner (No Print) */}
      <div className="text-center max-w-xl mx-auto space-y-3 no-print">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto text-3xl shadow-lg shadow-emerald-500/15">
          <CheckCircle className="w-9 h-9" />
        </div>
        <span className="text-xs font-bold uppercase tracking-widest text-gold-400 font-mono block">
          Catalunya VTC Dispatch Confirmed
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-serif tracking-tight">
          Barcelona Transfer Confirmed
        </h2>
        <p className="text-slate-400 text-sm">
          Booking saved for <span className="text-white font-semibold">{bookingState.contact.email}</span>. Check the live WhatsApp &amp; Email dispatch status below.
        </p>

        {/* Booking ID Copy badge */}
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-luxury-900 border border-gold-500/40 shadow-md">
          <span className="text-xs text-slate-400 font-mono uppercase">Booking Reference:</span>
          <span className="text-base font-extrabold font-mono text-gold-400 tracking-wider">
            {bookingRef}
          </span>
          <button
            type="button"
            onClick={handleCopyRef}
            className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
            title="Copy Reference"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Chauffeur Assignment Card (No Print) */}
      <div className="max-w-3xl mx-auto p-5 sm:p-6 rounded-2xl bg-luxury-900/90 border border-luxury-800 no-print flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-gold-500/60 shrink-0">
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
              alt="Jordi Soler"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Assigned Barcelona Chauffeur
              </span>
              <div className="flex items-center gap-1 text-gold-400 text-xs font-semibold">
                <Star className="w-3.5 h-3.5 fill-gold-400" />
                <span>4.99 (840 trips)</span>
              </div>
            </div>
            <h4 className="text-base font-bold text-white mt-1">Jordi Soler</h4>
            <p className="text-xs text-slate-400">
              Senior Barcelona Executive Chauffeur · VTC Catalunya #88392-BCN
            </p>
          </div>
        </div>

        <div className="text-right sm:border-l sm:border-luxury-800 sm:pl-6 w-full sm:w-auto space-y-1">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Assigned Vehicle</span>
          <span className="text-xs font-bold text-white block">{vehicle.name}</span>
          <span className="text-xs font-mono text-gold-400 bg-luxury-950 px-2.5 py-0.5 rounded border border-luxury-700 inline-block">
            Plate: 7824 MLX (BCN)
          </span>
          <div className="pt-1">
            <a href="tel:+34662524244" className="text-xs text-slate-300 hover:text-gold-400 flex items-center justify-end gap-1 font-mono">
              <Phone className="w-3 h-3 text-gold-400" />
              <span>+34 662 524 244</span>
            </a>
          </div>
        </div>
      </div>

      {/* Automatic Dispatch Status Panel (No Print) */}
      <div className="max-w-3xl mx-auto p-5 sm:p-6 rounded-2xl bg-luxury-900/90 border border-luxury-800 no-print space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-gold-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Dispatch Notification Status
            </h3>
          </div>
          {dispatchStatus?.state === 'sending' || isRetrying ? (
            <span className="text-xs text-gold-300 flex items-center gap-1.5 font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Sending dispatch...</span>
            </span>
          ) : dispatchStatus?.state === 'sent' ? (
            <span className="text-xs text-emerald-400 font-semibold">
              Delivered to WhatsApp &amp; Email
            </span>
          ) : (
            <button
              type="button"
              onClick={handleRetryDispatch}
              className="text-xs text-gold-400 hover:text-gold-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Auto-Dispatch</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* WhatsApp Row */}
          <div className="p-3.5 rounded-xl bg-luxury-950/80 border border-luxury-800 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-white font-semibold flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                <span>WhatsApp Dispatch</span>
              </span>
              {dispatchStatus?.state === 'sending' || isRetrying ? (
                <Loader2 className="w-3.5 h-3.5 text-gold-400 animate-spin" />
              ) : dispatchStatus?.whatsapp.sent ? (
                <span className="text-emerald-400 font-bold">Sent</span>
              ) : (
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Ready to send</span>
                </span>
              )}
            </div>
            <p className="text-slate-400 font-mono text-[11px]">
              {dispatchStatus?.whatsapp.target || DISPATCH_WHATSAPP_DISPLAY}
            </p>
            {!dispatchStatus?.whatsapp.sent && dispatchStatus?.whatsapp.reason && (
              <p className="text-[11px] text-slate-400 leading-snug">
                {dispatchStatus.whatsapp.reason}
              </p>
            )}
          </div>

          {/* Email Row */}
          <div className="p-3.5 rounded-xl bg-luxury-950/80 border border-luxury-800 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-white font-semibold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-gold-400" />
                <span>Email Dispatch</span>
              </span>
              {dispatchStatus?.state === 'sending' || isRetrying ? (
                <Loader2 className="w-3.5 h-3.5 text-gold-400 animate-spin" />
              ) : dispatchStatus?.email.sent ? (
                <span className="text-emerald-400 font-bold">Sent</span>
              ) : (
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Ready to send</span>
                </span>
              )}
            </div>
            <p className="text-slate-400 font-mono text-[11px] truncate">
              {dispatchStatus?.email.target || DISPATCH_EMAIL_ADDRESS}
            </p>
            {!dispatchStatus?.email.sent && dispatchStatus?.email.reason && (
              <p className="text-[11px] text-slate-400 leading-snug">
                {dispatchStatus.email.reason}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Send Dispatch via WhatsApp</span>
          </a>

          <a
            href={mailtoUrl}
            className="px-4 py-2 rounded-xl bg-gold-500/15 hover:bg-gold-500/25 border border-gold-500/40 text-gold-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Send Dispatch via Email</span>
          </a>

          <button
            type="button"
            onClick={handleCopyDispatch}
            className="px-4 py-2 rounded-xl bg-luxury-800 hover:bg-luxury-700 border border-luxury-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedDispatch ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Manifest Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-gold-400" />
                <span>Copy Manifest</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Printable Official Luxury Voucher */}
      <div className="print-area max-w-3xl mx-auto bg-luxury-950/90 border border-luxury-800 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative gold line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600"></div>

        {/* Voucher Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-luxury-800 pb-6">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/aistudio/mr-driver-logo_25654bc1.jpg"
              alt="MR DRIVER"
              className="w-12 h-12 rounded-xl object-cover border border-gold-500/60 shadow-md shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-[0.16em] text-white uppercase font-serif">
                  MR DRIVER
                </span>
                <span className="text-[10px] text-gold-400 font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-gold-500/10 border border-gold-500/20">
                  Barcelona
                </span>
              </div>
              <span className="text-[10px] tracking-[0.22em] text-gold-400 uppercase font-semibold block mt-0.5">
                Official Executive Voucher & Route Manifest
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-slate-400 block font-mono">
              Voucher #{bookingRef}
            </span>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded inline-block mt-1 border border-emerald-500/20">
              Confirmed & Dispatched
            </span>
          </div>
        </div>

        {/* Grid Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6 text-xs sm:text-sm">
          <div>
            <span className="text-slate-500 block text-xs">Lead Passenger</span>
            <strong className="text-white text-base">
              {bookingState.contact.title} {bookingState.contact.firstName} {bookingState.contact.lastName}
            </strong>
          </div>

          <div>
            <span className="text-slate-500 block text-xs">Passenger Mobile Phone</span>
            <strong className="text-white font-mono text-base">
              {bookingState.contact.countryCode} {bookingState.contact.phone}
            </strong>
          </div>

          <div>
            <span className="text-slate-500 block text-xs">Date & Scheduled Departure Time</span>
            <strong className="text-white font-mono">
              {bookingState.date} @ {bookingState.time} (Barcelona Time)
            </strong>
          </div>

          <div>
            <span className="text-slate-500 block text-xs">Fleet Class & Vehicle</span>
            <strong className="text-white">
              {vehicle.name} ({vehicle.category})
            </strong>
            {vehicle.modelsLabel && (
              <p className="text-[11px] text-gold-400 font-mono mt-0.5">{vehicle.modelsLabel}</p>
            )}
            <div className="flex items-center gap-2.5 mt-2">
              <img
                src={vehicle.image}
                alt={vehicle.name}
                className="w-14 h-9 rounded-lg object-cover object-center border border-luxury-700 shadow"
              />
              <span className="text-[11px] text-slate-300 font-mono">
                {vehicle.passengers} Pax · {vehicle.luggage} Bags
              </span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <span className="text-slate-500 block text-xs">Pick-Up Address & GPS</span>
            <strong className="text-white text-sm">{bookingState.pickup}</strong>
            {bookingState.pickupCoords && (
              <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                Coords: {bookingState.pickupCoords.lat.toFixed(4)}° N, {bookingState.pickupCoords.lng.toFixed(4)}° E
              </span>
            )}
          </div>

          {bookingState.dropoff && (
            <div className="sm:col-span-2">
              <span className="text-slate-500 block text-xs">Destination Address & GPS</span>
              <strong className="text-white text-sm">{bookingState.dropoff}</strong>
              {bookingState.dropoffCoords && (
                <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                  Coords: {bookingState.dropoffCoords.lat.toFixed(4)}° N, {bookingState.dropoffCoords.lng.toFixed(4)}° E
                </span>
              )}
            </div>
          )}

          {bookingState.contact.flightNumber && (
            <div>
              <span className="text-slate-500 block text-xs">Flight Number for Delay Tracking</span>
              <strong className="text-gold-400 font-mono">
                {bookingState.contact.airline ? `${bookingState.contact.airline} ` : ''}
                {bookingState.contact.flightNumber}
              </strong>
            </div>
          )}

          {bookingState.contact.nameSignText && (
            <div>
              <span className="text-slate-500 block text-xs">Arrival iPad Name Board</span>
              <strong className="text-white uppercase font-serif">
                “{bookingState.contact.nameSignText}”
              </strong>
            </div>
          )}

          <div>
            <span className="text-slate-500 block text-xs">Payment Method</span>
            <strong className="text-white capitalize">
              {bookingState.contact.paymentMethod.replace('_', ' ')}
            </strong>
          </div>

          <div>
            <span className="text-slate-500 block text-xs">Guaranteed Total Fare</span>
            <strong className="text-gold-400 font-mono text-xl">
              €{pricing.total.toFixed(2)}
            </strong>
          </div>
        </div>

        {/* Special Instructions */}
        {bookingState.contact.specialInstructions && (
          <div className="p-3.5 rounded-xl bg-luxury-900/60 border border-luxury-800 text-xs">
            <span className="text-slate-500 block mb-0.5">Special Driver Instructions:</span>
            <span className="text-slate-300 italic">“{bookingState.contact.specialInstructions}”</span>
          </div>
        )}

        {/* Voucher Footer Notes */}
        <div className="mt-6 pt-4 border-t border-luxury-800 text-[11px] text-slate-500 leading-relaxed space-y-1">
          <p>
            <strong>Barcelona Airport Arrival Notice:</strong> Chauffeur will be positioned inside BCN Terminal 1 or Terminal 2 arrivals holding an electronic tablet name board immediately after baggage claim. 60 minutes complimentary wait included.
          </p>
          <p>
            <strong>24/7 Operations Desk:</strong> For immediate coordination or flight changes, contact our Barcelona VIP desk directly at <strong>+34 662 524 244</strong> quoting voucher #{bookingRef}.
          </p>
        </div>
      </div>

      {/* Bottom Action Buttons (No Print) */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-4 no-print">
        {/* Direct PDF Download Button */}
        <button
          type="button"
          onClick={handleDirectDownloadPdf}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-500 hover:to-gold-600 text-luxury-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-gold-500/20 transition-all cursor-pointer hover:scale-[1.01]"
        >
          <Download className="w-4 h-4 text-luxury-950" />
          <span>{downloadedPdf ? 'PDF File Downloaded!' : 'Download Official PDF Receipt'}</span>
        </button>

        {/* View PDF Document Modal Preview */}
        <button
          type="button"
          onClick={() => setShowPdfModal(true)}
          className="px-5 py-3 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 border border-luxury-700 hover:border-gold-500/50 transition-all cursor-pointer"
        >
          <FileText className="w-4 h-4 text-gold-400" />
          <span>View Official PDF Manifest</span>
        </button>

        {/* Browser Print / Direct Print to PDF */}
        <button
          type="button"
          onClick={handlePrint}
          className="px-5 py-3 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 border border-luxury-700 hover:border-gold-500/50 transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4 text-gold-400" />
          <span>Print / Save as PDF</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadCalendar}
          className="px-5 py-3 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 border border-luxury-700 hover:border-gold-500/50 transition-all cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4 text-gold-400" />
          <span>Add to Calendar (.ics)</span>
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-semibold text-xs sm:text-sm flex items-center gap-2 border border-emerald-500/30 transition-all"
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>WhatsApp Dispatch ({DISPATCH_WHATSAPP_DISPLAY})</span>
        </a>

        <button
          type="button"
          onClick={onBookAnother}
          className="px-6 py-3 rounded-xl bg-luxury-900 hover:bg-luxury-800 text-slate-200 font-semibold text-xs sm:text-sm flex items-center gap-2 border border-luxury-700 transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-gold-400" />
          <span>Book Another Transfer</span>
        </button>
      </div>

      {/* Official PDF Document Modal */}
      <OfficialPdfModal
        isOpen={showPdfModal}
        onClose={() => setShowPdfModal(false)}
        bookingState={bookingState}
        vehicle={vehicle}
        pricing={pricing}
      />
    </div>
  );
};

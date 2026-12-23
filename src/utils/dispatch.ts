import { BookingState, DispatchStatus, PriceBreakdown, Vehicle } from '../types';
import { LUXURY_EXTRAS } from '../data/extras';
import {
  calculateEstimatedKilometers,
  detectRouteCorridor,
  estimateDriveMinutes,
  formatDuration
} from './pricing';

export const DISPATCH_WHATSAPP_NUMBER = '34662524244';
export const DISPATCH_WHATSAPP_DISPLAY = '+34 662 524 244';
export const DISPATCH_EMAIL_ADDRESS = 'mrdriverbarcelona@gmail.com';

export interface DispatchPayload {
  bookingReference: string;
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  date: string;
  time: string;
  pickup: string;
  dropoff: string;
  rideType: string;
  hours: number;
  isRoundTrip: boolean;
  returnDate: string;
  returnTime: string;
  vehicleName: string;
  vehicleCategory: string;
  passengers: number;
  luggage: number;
  flightNumber: string;
  nameSignText: string;
  specialInstructions: string;
  paymentMethod: string;
  extras: string[];
  estimatedKm: number;
  estimatedDuration: string;
  corridor: string;
  tollsEur: number;
  totalEur: number;
}

export function buildDispatchPayload(
  state: BookingState,
  vehicle: Vehicle,
  pricing: PriceBreakdown,
  bookingRef: string
): DispatchPayload {
  const km = calculateEstimatedKilometers(state);
  const minutes = estimateDriveMinutes(state, km);
  const corridor = detectRouteCorridor(state);

  const selectedExtrasLabels = Object.entries(state.selectedExtras || {})
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const found = LUXURY_EXTRAS.find((e) => e.id === id);
      if (!found) return null;
      return found.price === 0
        ? `${found.title} (Complimentary)`
        : qty > 1
        ? `${found.title} x${qty} (€${found.price * qty})`
        : `${found.title} (€${found.price})`;
    })
    .filter((x): x is string => Boolean(x));

  if (!selectedExtrasLabels.some((label) => label.toLowerCase().includes('water'))) {
    selectedExtrasLabels.push('Chilled Bottled Water (Complimentary)');
  }

  return {
    bookingReference: bookingRef,
    passengerName: `${state.contact.title ? state.contact.title + ' ' : ''}${state.contact.firstName} ${state.contact.lastName}`.trim(),
    passengerPhone: `${state.contact.countryCode || ''} ${state.contact.phone || ''}`.trim(),
    passengerEmail: state.contact.email || '',
    date: state.date,
    time: state.time,
    pickup: state.pickup,
    dropoff: state.dropoff || 'As Directed',
    rideType: state.rideType,
    hours: state.hours,
    isRoundTrip: state.isRoundTrip,
    returnDate: state.returnDate || '',
    returnTime: state.returnTime || '',
    vehicleName: vehicle.name,
    vehicleCategory: vehicle.category,
    passengers: state.passengers,
    luggage: state.luggage,
    flightNumber: `${state.contact.airline ? state.contact.airline + ' ' : ''}${state.contact.flightNumber || ''}`.trim(),
    nameSignText: state.contact.nameSignText || '',
    specialInstructions: state.contact.specialInstructions || '',
    paymentMethod: state.contact.paymentMethod || 'card',
    extras: selectedExtrasLabels,
    estimatedKm: km,
    estimatedDuration: formatDuration(minutes),
    corridor: corridor.region,
    tollsEur: pricing.tollsAndPermits,
    totalEur: pricing.total
  };
}

export function formatDispatchText(d: DispatchPayload): string {
  const lines = [
    `MR DRIVER — NEW DISPATCH`,
    `Ref: ${d.bookingReference}`,
    ``,
    `Passenger: ${d.passengerName}`,
    d.passengerPhone ? `Phone: ${d.passengerPhone}` : '',
    d.passengerEmail ? `Email: ${d.passengerEmail}` : '',
    ``,
    `Date & Time: ${d.date} @ ${d.time}`,
    d.isRoundTrip ? `Return: ${d.returnDate || d.date} @ ${d.returnTime || 'TBD'} (Round Trip)` : '',
    `Pick-Up: ${d.pickup}`,
    `Drop-Off: ${d.dropoff}`,
    `Corridor: ${d.corridor}`,
    d.estimatedKm > 0 ? `Est. Distance: ${d.estimatedKm} km (${d.estimatedDuration})` : '',
    d.rideType === 'hourly' ? `Charter: ${d.hours} hours` : '',
    ``,
    `Vehicle: ${d.vehicleName} (${d.vehicleCategory})`,
    `Pax: ${d.passengers} | Luggage: ${d.luggage}`,
    d.flightNumber ? `Flight: ${d.flightNumber}` : '',
    d.nameSignText ? `Welcome Sign: "${d.nameSignText}"` : '',
    `Extras: ${d.extras.join(', ')}`,
    d.specialInstructions ? `Notes: ${d.specialInstructions}` : '',
    ``,
    `Payment: ${d.paymentMethod.replace(/_/g, ' ').toUpperCase()}`,
    d.tollsEur > 0 ? `Tolls / Permits: €${d.tollsEur.toFixed(2)}` : '',
    `TOTAL FARE: €${d.totalEur.toFixed(2)}`
  ];
  return lines.filter(Boolean).join('\n');
}

export function buildWhatsAppDispatchUrl(text: string): string {
  return `https://wa.me/${DISPATCH_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function buildMailtoDispatchUrl(d: DispatchPayload, text: string): string {
  const subject = `MR DRIVER Dispatch — ${d.bookingReference} (${d.date} ${d.time})`;
  return `mailto:${DISPATCH_EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}

export async function sendDispatchNotification(payload: DispatchPayload): Promise<DispatchStatus> {
  const fallbackText = formatDispatchText(payload);

  try {
    const response = await fetch('/api/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data) {
      const errorMsg = (data && typeof data.error === 'string' && data.error) || `Server returned HTTP ${response.status}`;
      return {
        state: 'partial',
        dispatchedAt: new Date().toISOString(),
        messageText: fallbackText,
        whatsapp: {
          sent: false,
          target: DISPATCH_WHATSAPP_DISPLAY,
          reason: errorMsg
        },
        email: {
          sent: false,
          target: DISPATCH_EMAIL_ADDRESS,
          reason: errorMsg
        }
      };
    }

    const emailSent = Boolean(data.email?.sent);
    const whatsappSent = Boolean(data.whatsapp?.sent);

    return {
      state: emailSent && whatsappSent ? 'sent' : emailSent || whatsappSent ? 'partial' : 'manual_required',
      dispatchedAt: data.dispatchedAt || new Date().toISOString(),
      messageText: fallbackText,
      email: {
        sent: emailSent,
        target: data.email?.target || DISPATCH_EMAIL_ADDRESS,
        reason: data.email?.reason
      },
      whatsapp: {
        sent: whatsappSent,
        target: data.whatsapp?.target || DISPATCH_WHATSAPP_DISPLAY,
        reason: data.whatsapp?.reason
      }
    };
  } catch {
    return {
      state: 'manual_required',
      dispatchedAt: new Date().toISOString(),
      messageText: fallbackText,
      email: {
        sent: false,
        target: DISPATCH_EMAIL_ADDRESS,
        reason: 'Could not reach the dispatch server. Use the button below to send directly.'
      },
      whatsapp: {
        sent: false,
        target: DISPATCH_WHATSAPP_DISPLAY,
        reason: 'Could not reach the dispatch server. Use the button below to send directly.'
      }
    };
  }
}

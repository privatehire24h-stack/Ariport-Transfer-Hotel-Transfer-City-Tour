import { DriverApplication, DispatchStatus } from '../types';
import { DISPATCH_EMAIL_ADDRESS, DISPATCH_WHATSAPP_DISPLAY, DISPATCH_WHATSAPP_NUMBER } from './dispatch';

export interface DriverSignupPayload {
  applicationRef: string;
  fullName: string;
  email: string;
  phone: string;
  baseCity: string;
  serviceRegions: string[];
  languages: string[];
  yearsExperience: number;
  vehicleClass: string;
  vehicleMakeModel: string;
  vehicleYear: number;
  vehicleColor: string;
  licensePlate: string;
  vtcLicenseNumber: string;
  licenseRegion: string;
  availability: string;
  notes: string;
}

export function buildDriverSignupPayload(app: DriverApplication): DriverSignupPayload {
  return {
    applicationRef: app.id,
    fullName: app.fullName.trim(),
    email: app.email.trim(),
    phone: `${app.countryCode} ${app.phone.trim()}`.trim(),
    baseCity: app.baseCity.trim(),
    serviceRegions: app.serviceRegions,
    languages: app.languages,
    yearsExperience: app.yearsExperience,
    vehicleClass: app.vehicleClass,
    vehicleMakeModel: app.vehicleMakeModel.trim(),
    vehicleYear: app.vehicleYear,
    vehicleColor: app.vehicleColor.trim(),
    licensePlate: app.licensePlate.trim().toUpperCase(),
    vtcLicenseNumber: app.vtcLicenseNumber.trim().toUpperCase(),
    licenseRegion: app.licenseRegion,
    availability: app.availability,
    notes: app.notes.trim()
  };
}

export function formatDriverApplicationText(p: DriverSignupPayload): string {
  const lines: Array<string | null> = [
    `MR DRIVER — NEW DRIVER APPLICATION`,
    `Ref: ${p.applicationRef}`,
    ``,
    `Applicant: ${p.fullName}`,
    `Phone: ${p.phone}`,
    `Email: ${p.email}`,
    `Base City: ${p.baseCity}`,
    `Service Regions: ${p.serviceRegions.join(', ') || 'Spain'}`,
    `Languages: ${p.languages.join(', ') || 'English'}`,
    `Experience: ${p.yearsExperience} years`,
    ``,
    `Vehicle Class: ${p.vehicleClass}`,
    `Vehicle: ${p.vehicleYear} ${p.vehicleMakeModel}${p.vehicleColor ? ` (${p.vehicleColor})` : ''}`,
    `License Plate: ${p.licensePlate}`,
    `VTC / Chauffeur License: ${p.vtcLicenseNumber} (${p.licenseRegion})`,
    `Availability: ${p.availability}`,
    p.notes ? `Notes: ${p.notes}` : null
  ];
  return lines.filter((line): line is string => line !== null).join('\n').trim();
}

export function buildDriverWhatsAppUrl(text: string): string {
  return `https://wa.me/${DISPATCH_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function buildDriverMailtoUrl(appRef: string, fullName: string, text: string): string {
  const subject = `MR DRIVER Driver Application — ${appRef} (${fullName})`;
  return `mailto:${DISPATCH_EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}

export async function submitDriverApplication(payload: DriverSignupPayload): Promise<DispatchStatus> {
  const messageText = formatDriverApplicationText(payload);

  try {
    const response = await fetch('/api/driver-signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const reason =
        typeof errorData.error === 'string'
          ? errorData.error
          : `Server responded with HTTP ${response.status}`;
      return {
        state: 'manual_required',
        messageText,
        whatsapp: { sent: false, target: DISPATCH_WHATSAPP_DISPLAY, reason },
        email: { sent: false, target: DISPATCH_EMAIL_ADDRESS, reason }
      };
    }

    const data = await response.json();
    const waSent = Boolean(data?.whatsapp?.sent);
    const emailSent = Boolean(data?.email?.sent);

    let state: DispatchStatus['state'] = 'manual_required';
    if (waSent && emailSent) state = 'sent';
    else if (waSent || emailSent) state = 'partial';

    return {
      state,
      dispatchedAt: data.dispatchedAt,
      messageText,
      whatsapp: {
        sent: waSent,
        target: data?.whatsapp?.target || DISPATCH_WHATSAPP_DISPLAY,
        reason: data?.whatsapp?.reason
      },
      email: {
        sent: emailSent,
        target: data?.email?.target || DISPATCH_EMAIL_ADDRESS,
        reason: data?.email?.reason
      }
    };
  } catch {
    const reason = 'Could not reach the application server. Use the quick buttons below to send directly.';
    return {
      state: 'manual_required',
      messageText,
      whatsapp: { sent: false, target: DISPATCH_WHATSAPP_DISPLAY, reason },
      email: { sent: false, target: DISPATCH_EMAIL_ADDRESS, reason }
    };
  }
}

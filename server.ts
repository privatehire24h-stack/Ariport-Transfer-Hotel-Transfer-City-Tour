import express from 'express';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Fixed operator dispatch destinations (server-controlled to prevent open relay abuse)
const DEFAULT_WHATSAPP_TO = (process.env.DISPATCH_WHATSAPP_TO || '34662524244').replace(/\D/g, '');
const DEFAULT_EMAIL_TO = (process.env.DISPATCH_EMAIL_TO || 'mrdriverbarcelona@gmail.com').trim();

// Bounded in-memory rate limit maps (pruned automatically to prevent memory growth)
interface RateEntry {
  count: number;
  resetAt: number;
}
const rateLimitMap = new Map<string, RateEntry>();
const locationRateLimitMap = new Map<string, RateEntry>();
const authRateLimitMap = new Map<string, RateEntry>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 12;
const LOC_RATE_WINDOW_MS = 60 * 1000;
const LOC_RATE_MAX_REQUESTS = 60;
const AUTH_RATE_WINDOW_MS = 10 * 60 * 1000;
const AUTH_RATE_MAX_ATTEMPTS = 10;
const MAX_RATE_MAP_SIZE = 5000;

function checkRateLimit(store: Map<string, RateEntry>, key: string, windowMs: number, maxRequests: number): boolean {
  const now = Date.now();
  if (store.size > MAX_RATE_MAP_SIZE) {
    for (const [k, v] of store.entries()) {
      if (now > v.resetAt) store.delete(k);
    }
    if (store.size > MAX_RATE_MAP_SIZE) store.clear();
  }
  const entry = store.get(key);
  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (entry.count >= maxRequests) return true;
  entry.count += 1;
  return false;
}

// Admin authentication (server-verified scrypt hash + in-memory bearer tokens)
let claimedAdminHash: { salt: string; hashHex: string } | null = null;
const adminSessions = new Map<string, number>(); // token -> expiresAt
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function hashPasscode(passcode: string, salt?: string): { salt: string; hashHex: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hashHex = crypto.scryptSync(passcode, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hashHex };
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function isAdminConfigured(): boolean {
  return Boolean(getEnvAdminPasscode() || claimedAdminHash);
}

function verifyAdminPasscode(input: string): boolean {
  const envCode = getEnvAdminPasscode();
  if (envCode) {
    return timingSafeEqualStr(input, envCode);
  }
  if (claimedAdminHash) {
    const derived = hashPasscode(input, claimedAdminHash.salt);
    return timingSafeEqualStr(derived.hashHex, claimedAdminHash.hashHex);
  }
  return false;
}

function issueAdminToken(): string {
  const now = Date.now();
  for (const [tok, exp] of adminSessions.entries()) {
    if (now > exp) adminSessions.delete(tok);
  }
  const token = crypto.randomBytes(32).toString('base64url');
  adminSessions.set(token, now + ADMIN_SESSION_TTL_MS);
  return token;
}

function isValidAdminBearer(req: express.Request): boolean {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return false;
  const token = auth.slice(7).trim();
  if (!token) return false;
  const expiresAt = adminSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    adminSessions.delete(token);
    return false;
  }
  return true;
}

// Per-driver session token ownership for live GPS updates/deletes
const driverLocationTokens = new Map<string, string>();
const MAX_LIVE_DRIVERS = 200;
const MAX_SSE_CLIENTS = 100;

// Authoritative server-side live driver GPS store + SSE subscribers
interface LiveDriverLocation {
  driverId: string;
  name: string;
  phone: string;
  plate: string;
  vehicleLabel: string;
  lat: number;
  lng: number;
  accuracy?: number;
  heading?: number | null;
  speed?: number | null;
  status: string;
  updatedAt: string;
}

const liveDriverLocations = new Map<string, LiveDriverLocation>();
const sseClients = new Set<express.Response>();
const LOCATION_TTL_MS = 30 * 60 * 1000; // Expire stale locations after 30 minutes

function pruneStaleLocations() {
  const cutoff = Date.now() - LOCATION_TTL_MS;
  for (const [id, loc] of liveDriverLocations.entries()) {
    if (Date.parse(loc.updatedAt) < cutoff) {
      liveDriverLocations.delete(id);
      driverLocationTokens.delete(id);
    }
  }
}

function getActiveLocations(): LiveDriverLocation[] {
  pruneStaleLocations();
  return Array.from(liveDriverLocations.values()).sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
  );
}

function broadcastLocations() {
  const redacted = getActiveLocations().map((loc) => ({ ...loc, phone: '' }));
  const payload = `data: ${JSON.stringify({ locations: redacted })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

function isRateLimited(ip: string): boolean {
  return checkRateLimit(rateLimitMap, ip, RATE_WINDOW_MS, RATE_MAX_REQUESTS);
}

function stripHeaderCtl(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function isSafeEmail(value: string): boolean {
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value) && value.length <= 160;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanText(value: unknown, maxLen = 240): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

interface SanitizedDispatch {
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

function sanitizePayload(body: unknown): SanitizedDispatch | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

  const bookingReference = cleanText(raw.bookingReference, 40);
  const passengerName = cleanText(raw.passengerName, 120);
  const pickup = cleanText(raw.pickup, 260);
  const date = cleanText(raw.date, 30);
  const time = cleanText(raw.time, 20);

  if (!bookingReference || !passengerName || !pickup || !date) {
    return null;
  }

  const extrasRaw = Array.isArray(raw.extras) ? raw.extras : [];
  const extras = extrasRaw
    .slice(0, 8)
    .map((item) => cleanText(item, 80))
    .filter(Boolean);

  return {
    bookingReference,
    passengerName,
    passengerPhone: cleanText(raw.passengerPhone, 40),
    passengerEmail: cleanText(raw.passengerEmail, 120),
    date,
    time,
    pickup,
    dropoff: cleanText(raw.dropoff, 260) || 'As Directed',
    rideType: cleanText(raw.rideType, 20) || 'distance',
    hours: cleanNumber(raw.hours, 0),
    isRoundTrip: Boolean(raw.isRoundTrip),
    returnDate: cleanText(raw.returnDate, 30),
    returnTime: cleanText(raw.returnTime, 20),
    vehicleName: cleanText(raw.vehicleName, 80) || 'Economy',
    vehicleCategory: cleanText(raw.vehicleCategory, 40) || 'Economy',
    passengers: Math.min(20, Math.max(1, Math.round(cleanNumber(raw.passengers, 1)))),
    luggage: Math.min(30, Math.round(cleanNumber(raw.luggage, 0))),
    flightNumber: cleanText(raw.flightNumber, 60),
    nameSignText: cleanText(raw.nameSignText, 120),
    specialInstructions: cleanText(raw.specialInstructions, 400),
    paymentMethod: cleanText(raw.paymentMethod, 40) || 'card',
    extras,
    estimatedKm: Math.round(cleanNumber(raw.estimatedKm, 0) * 10) / 10,
    estimatedDuration: cleanText(raw.estimatedDuration, 40),
    corridor: cleanText(raw.corridor, 60),
    tollsEur: Math.round(cleanNumber(raw.tollsEur, 0) * 100) / 100,
    totalEur: Math.round(cleanNumber(raw.totalEur, 0) * 100) / 100
  };
}

function formatPlainText(d: SanitizedDispatch): string {
  const lines: Array<string | null> = [
    `MR DRIVER — NEW DISPATCH`,
    `Ref: ${d.bookingReference}`,
    ``,
    `Passenger: ${d.passengerName}`,
    d.passengerPhone ? `Phone: ${d.passengerPhone}` : null,
    d.passengerEmail ? `Email: ${d.passengerEmail}` : null,
    ``,
    `Date & Time: ${d.date} @ ${d.time || 'TBD'}`,
    d.isRoundTrip ? `Return: ${d.returnDate || d.date} @ ${d.returnTime || 'TBD'} (Round Trip)` : null,
    `Pick-Up: ${d.pickup}`,
    `Drop-Off: ${d.dropoff}`,
    d.corridor ? `Corridor: ${d.corridor}` : null,
    d.estimatedKm > 0 ? `Est. Distance: ${d.estimatedKm} km${d.estimatedDuration ? ` (${d.estimatedDuration})` : ''}` : null,
    d.rideType === 'hourly' && d.hours > 0 ? `Charter Duration: ${d.hours} hours` : null,
    ``,
    `Vehicle: ${d.vehicleName} (${d.vehicleCategory})`,
    `Passengers: ${d.passengers} | Luggage: ${d.luggage}`,
    d.flightNumber ? `Flight: ${d.flightNumber}` : null,
    d.nameSignText ? `Welcome Sign: "${d.nameSignText}"` : null,
    `Extras: ${d.extras.length > 0 ? d.extras.join(', ') : 'Chilled Bottled Water (Complimentary)'}`,
    d.specialInstructions ? `Notes: ${d.specialInstructions}` : null,
    ``,
    `Payment: ${d.paymentMethod.replace(/_/g, ' ').toUpperCase()}`,
    d.tollsEur > 0 ? `Tolls / Permits: €${d.tollsEur.toFixed(2)}` : null,
    `TOTAL FARE: €${d.totalEur.toFixed(2)}`
  ];
  return lines.filter((line): line is string => line !== null).join('\n').trim();
}

function formatHtmlEmail(d: SanitizedDispatch): string {
  const row = (label: string, val: string) =>
    `<tr><td style="padding:6px 10px;color:#64748b;font-size:13px;border-bottom:1px solid #e2e8f0;width:170px;"><strong>${escapeHtml(label)}</strong></td><td style="padding:6px 10px;color:#0f172a;font-size:13px;border-bottom:1px solid #e2e8f0;">${escapeHtml(val)}</td></tr>`;

  return `<!DOCTYPE html>
<html>
  <body style="font-family:Arial,sans-serif;background:#f8fafc;padding:24px;color:#0f172a;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-top:4px solid #c59b27;border-radius:10px;overflow:hidden;">
      <div style="padding:20px 24px;background:#0e121b;color:#ffffff;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#e5be65;font-weight:bold;">MR DRIVER · Automated Dispatch</div>
        <h2 style="margin:6px 0 0;font-size:20px;">Booking Confirmed: ${escapeHtml(d.bookingReference)}</h2>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;">
          ${row('Passenger', d.passengerName)}
          ${d.passengerPhone ? row('Passenger Phone', d.passengerPhone) : ''}
          ${d.passengerEmail ? row('Passenger Email', d.passengerEmail) : ''}
          ${row('Date & Time', `${d.date} @ ${d.time || 'TBD'}`)}
          ${d.isRoundTrip ? row('Return Trip', `${d.returnDate || d.date} @ ${d.returnTime || 'TBD'}`) : ''}
          ${row('Pick-Up', d.pickup)}
          ${row('Drop-Off', d.dropoff)}
          ${d.corridor ? row('Corridor', d.corridor) : ''}
          ${d.estimatedKm > 0 ? row('Distance / Time', `${d.estimatedKm} km${d.estimatedDuration ? ` (${d.estimatedDuration})` : ''}`) : ''}
          ${row('Vehicle Class', `${d.vehicleName} (${d.vehicleCategory})`)}
          ${row('Passengers / Luggage', `${d.passengers} Pax · ${d.luggage} Bags`)}
          ${d.flightNumber ? row('Flight Number', d.flightNumber) : ''}
          ${d.nameSignText ? row('Digital Name Sign', d.nameSignText) : ''}
          ${row('Extras', d.extras.length > 0 ? d.extras.join(', ') : 'Chilled Bottled Water (Complimentary)')}
          ${d.specialInstructions ? row('Notes', d.specialInstructions) : ''}
          ${row('Payment Method', d.paymentMethod.replace(/_/g, ' ').toUpperCase())}
          ${d.tollsEur > 0 ? row('Tolls / Permits', `€${d.tollsEur.toFixed(2)}`) : ''}
          <tr>
            <td style="padding:12px 10px;font-size:14px;font-weight:bold;color:#0f172a;">TOTAL FARE</td>
            <td style="padding:12px 10px;font-size:18px;font-weight:bold;color:#a67d16;">€${d.totalEur.toFixed(2)}</td>
          </tr>
        </table>
      </div>
    </div>
  </body>
</html>`;
}

async function sendEmailViaResend(params: {
  subject: string;
  replyTo?: string;
  textBody: string;
  htmlBody: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.DISPATCH_FROM_EMAIL?.trim() || 'MR DRIVER Dispatch <onboarding@resend.dev>';

  if (!apiKey) {
    return {
      sent: false,
      provider: 'resend',
      target: DEFAULT_EMAIL_TO,
      reason: 'RESEND_API_KEY is not configured in server secrets yet.'
    };
  }

  const safeSubject = stripHeaderCtl(params.subject).slice(0, 180);
  const safeReplyTo = params.replyTo ? stripHeaderCtl(params.replyTo) : '';

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [DEFAULT_EMAIL_TO],
      ...(safeReplyTo && isSafeEmail(safeReplyTo) ? { reply_to: safeReplyTo } : {}),
      subject: safeSubject,
      text: params.textBody,
      html: params.htmlBody
    })
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    return {
      sent: false,
      provider: 'resend',
      target: DEFAULT_EMAIL_TO,
      reason: `Email provider returned HTTP ${response.status}${errText ? `: ${errText.slice(0, 140)}` : ''}`
    };
  }

  return {
    sent: true,
    provider: 'resend',
    target: DEFAULT_EMAIL_TO
  };
}

interface SanitizedDriverSignup {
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

function sanitizeDriverSignup(body: unknown): SanitizedDriverSignup | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

  const applicationRef = cleanText(raw.applicationRef, 40);
  const fullName = cleanText(raw.fullName, 120);
  const email = cleanText(raw.email, 140);
  const phone = cleanText(raw.phone, 40);
  const vehicleMakeModel = cleanText(raw.vehicleMakeModel, 100);
  const licensePlate = cleanText(raw.licensePlate, 30);
  const vtcLicenseNumber = cleanText(raw.vtcLicenseNumber, 60);

  if (!applicationRef || !fullName || !email.includes('@') || !phone || !vehicleMakeModel || !licensePlate || !vtcLicenseNumber) {
    return null;
  }

  const regionsRaw = Array.isArray(raw.serviceRegions) ? raw.serviceRegions : [];
  const serviceRegions = regionsRaw
    .slice(0, 6)
    .map((item) => cleanText(item, 40))
    .filter(Boolean);

  const langsRaw = Array.isArray(raw.languages) ? raw.languages : [];
  const languages = langsRaw
    .slice(0, 10)
    .map((item) => cleanText(item, 40))
    .filter(Boolean);

  return {
    applicationRef,
    fullName,
    email,
    phone,
    baseCity: cleanText(raw.baseCity, 80) || 'Barcelona',
    serviceRegions: serviceRegions.length > 0 ? serviceRegions : ['Spain'],
    languages: languages.length > 0 ? languages : ['English'],
    yearsExperience: Math.min(50, Math.round(cleanNumber(raw.yearsExperience, 0))),
    vehicleClass: cleanText(raw.vehicleClass, 60) || 'Economy (Tesla / Lexus)',
    vehicleMakeModel,
    vehicleYear: Math.min(2027, Math.max(2015, Math.round(cleanNumber(raw.vehicleYear, 2023)))),
    vehicleColor: cleanText(raw.vehicleColor, 40),
    licensePlate: licensePlate.toUpperCase(),
    vtcLicenseNumber: vtcLicenseNumber.toUpperCase(),
    licenseRegion: cleanText(raw.licenseRegion, 40) || 'Spain',
    availability: cleanText(raw.availability, 60) || 'Full-time',
    notes: cleanText(raw.notes, 600)
  };
}

function formatDriverSignupText(d: SanitizedDriverSignup): string {
  const lines: Array<string | null> = [
    `MR DRIVER — NEW DRIVER APPLICATION`,
    `Ref: ${d.applicationRef}`,
    ``,
    `Applicant: ${d.fullName}`,
    `Phone: ${d.phone}`,
    `Email: ${d.email}`,
    `Base City: ${d.baseCity}`,
    `Service Regions: ${d.serviceRegions.join(', ')}`,
    `Languages: ${d.languages.join(', ')}`,
    `Experience: ${d.yearsExperience} years`,
    ``,
    `Vehicle Class: ${d.vehicleClass}`,
    `Vehicle: ${d.vehicleYear} ${d.vehicleMakeModel}${d.vehicleColor ? ` (${d.vehicleColor})` : ''}`,
    `License Plate: ${d.licensePlate}`,
    `VTC / Chauffeur License: ${d.vtcLicenseNumber} (${d.licenseRegion})`,
    `Availability: ${d.availability}`,
    d.notes ? `Notes: ${d.notes}` : null
  ];
  return lines.filter((line): line is string => line !== null).join('\n').trim();
}

function formatDriverSignupHtml(d: SanitizedDriverSignup): string {
  const row = (label: string, val: string) =>
    `<tr><td style="padding:6px 10px;color:#64748b;font-size:13px;border-bottom:1px solid #e2e8f0;width:180px;"><strong>${escapeHtml(label)}</strong></td><td style="padding:6px 10px;color:#0f172a;font-size:13px;border-bottom:1px solid #e2e8f0;">${escapeHtml(val)}</td></tr>`;

  return `<!DOCTYPE html>
<html>
  <body style="font-family:Arial,sans-serif;background:#f8fafc;padding:24px;color:#0f172a;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-top:4px solid #c59b27;border-radius:10px;overflow:hidden;">
      <div style="padding:20px 24px;background:#0e121b;color:#ffffff;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#e5be65;font-weight:bold;">MR DRIVER · Partner Recruitment</div>
        <h2 style="margin:6px 0 0;font-size:20px;">New Driver Application: ${escapeHtml(d.applicationRef)}</h2>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;">
          ${row('Applicant Name', d.fullName)}
          ${row('Phone', d.phone)}
          ${row('Email', d.email)}
          ${row('Base City', d.baseCity)}
          ${row('Service Regions', d.serviceRegions.join(', '))}
          ${row('Languages', d.languages.join(', '))}
          ${row('Experience', `${d.yearsExperience} years`)}
          ${row('Vehicle Class', d.vehicleClass)}
          ${row('Vehicle', `${d.vehicleYear} ${d.vehicleMakeModel}${d.vehicleColor ? ` (${d.vehicleColor})` : ''}`)}
          ${row('License Plate', d.licensePlate)}
          ${row('VTC / License #', `${d.vtcLicenseNumber} (${d.licenseRegion})`)}
          ${row('Availability', d.availability)}
          ${d.notes ? row('Notes', d.notes) : ''}
        </table>
      </div>
    </div>
  </body>
</html>`;
}

async function sendWhatsAppMessage(textBody: string) {
  // Provider A: Meta WhatsApp Cloud API
  const metaToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const metaPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (metaToken && metaPhoneId) {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(metaPhoneId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${metaToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: DEFAULT_WHATSAPP_TO,
          type: 'text',
          text: { body: textBody }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return {
        sent: false,
        provider: 'meta-whatsapp',
        target: `+${DEFAULT_WHATSAPP_TO}`,
        reason: `WhatsApp Cloud API returned HTTP ${response.status}${errText ? `: ${errText.slice(0, 140)}` : ''}`
      };
    }

    return {
      sent: true,
      provider: 'meta-whatsapp',
      target: `+${DEFAULT_WHATSAPP_TO}`
    };
  }

  // Provider B: Twilio WhatsApp API
  const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twilioFrom = process.env.TWILIO_WHATSAPP_FROM?.trim();

  if (twilioSid && twilioToken && twilioFrom) {
    const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
    const params = new URLSearchParams({
      From: twilioFrom.startsWith('whatsapp:') ? twilioFrom : `whatsapp:${twilioFrom}`,
      To: `whatsapp:+${DEFAULT_WHATSAPP_TO}`,
      Body: textBody
    });

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return {
        sent: false,
        provider: 'twilio-whatsapp',
        target: `+${DEFAULT_WHATSAPP_TO}`,
        reason: `Twilio WhatsApp returned HTTP ${response.status}${errText ? `: ${errText.slice(0, 140)}` : ''}`
      };
    }

    return {
      sent: true,
      provider: 'twilio-whatsapp',
      target: `+${DEFAULT_WHATSAPP_TO}`
    };
  }

  return {
    sent: false,
    provider: 'unconfigured',
    target: `+${DEFAULT_WHATSAPP_TO}`,
    reason: 'WhatsApp API credentials (Meta Cloud API or Twilio) are not configured in server secrets yet.'
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (IS_PROD) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    }
    next();
  });
  app.use(express.json({ limit: '64kb' }));

  // Admin auth routes (server-side scrypt hash + in-memory bearer token)
  app.get('/api/admin/status', (req, res) => {
    res.json({
      configured: isAdminConfigured(),
      authenticated: isValidAdminBearer(req)
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (checkRateLimit(authRateLimitMap, clientIp, AUTH_RATE_WINDOW_MS, AUTH_RATE_MAX_ATTEMPTS)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    if (isAdminConfigured()) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Choose an admin password between 6 and 128 characters.' });
      return;
    }
    claimedAdminHash = hashPasscode(passcode);
    const token = issueAdminToken();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (checkRateLimit(authRateLimitMap, clientIp, AUTH_RATE_WINDOW_MS, AUTH_RATE_MAX_ATTEMPTS)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }
    if (!isAdminConfigured()) {
      res.status(400).json({ error: 'Admin password not set yet. Complete first-run setup.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const auth = req.headers.authorization || '';
    if (auth.startsWith('Bearer ')) {
      adminSessions.delete(auth.slice(7).trim());
    }
    res.json({ ok: true });
  });

  app.post('/api/dispatch', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many dispatch requests. Please wait a few minutes.' });
      return;
    }

    const sanitized = sanitizePayload(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Invalid or incomplete booking dispatch payload.' });
      return;
    }

    const textBody = formatPlainText(sanitized);
    const htmlBody = formatHtmlEmail(sanitized);

    try {
      const [emailResult, whatsappResult] = await Promise.all([
        sendEmailViaResend({
          subject: `MR DRIVER Dispatch — ${sanitized.bookingReference} (${sanitized.date} ${sanitized.time})`,
          replyTo: sanitized.passengerEmail,
          textBody,
          htmlBody
        }),
        sendWhatsAppMessage(textBody)
      ]);

      res.json({
        bookingReference: sanitized.bookingReference,
        dispatchedAt: new Date().toISOString(),
        email: emailResult,
        whatsapp: whatsappResult
      });
    } catch (error) {
      console.error('Dispatch error:', error instanceof Error ? error.message : 'unknown');
      res.status(502).json({ error: 'Failed to communicate with dispatch provider.' });
    }
  });

  app.post('/api/driver-signup', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
      return;
    }

    const sanitized = sanitizeDriverSignup(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Please complete all required driver application fields.' });
      return;
    }

    const textBody = formatDriverSignupText(sanitized);
    const htmlBody = formatDriverSignupHtml(sanitized);

    try {
      const [emailResult, whatsappResult] = await Promise.all([
        sendEmailViaResend({
          subject: `MR DRIVER Driver Application — ${sanitized.applicationRef} (${sanitized.fullName})`,
          replyTo: sanitized.email,
          textBody,
          htmlBody
        }),
        sendWhatsAppMessage(textBody)
      ]);

      res.json({
        applicationRef: sanitized.applicationRef,
        dispatchedAt: new Date().toISOString(),
        email: emailResult,
        whatsapp: whatsappResult
      });
    } catch (error) {
      console.error('Driver signup error:', error instanceof Error ? error.message : 'unknown');
      res.status(502).json({ error: 'Failed to submit driver application.' });
    }
  });

  // Live driver GPS endpoints (server-authoritative, rate-limited, bounded, owner-token guarded)
  app.get('/api/drivers/locations', (_req, res) => {
    // Strip phone numbers from unauthenticated live map reads; show full phone only to verified Admin
    const isAdmin = isValidAdminBearer(_req);
    const locations = getActiveLocations().map((loc) =>
      isAdmin ? loc : { ...loc, phone: '' }
    );
    res.json({ locations });
  });

  app.get('/api/drivers/locations/stream', (req, res) => {
    if (sseClients.size >= MAX_SSE_CLIENTS) {
      res.status(503).json({ error: 'Live stream busy. Please retry shortly.' });
      return;
    }
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    sseClients.add(res);
    // Broadcast redacted phone numbers on shared public SSE stream to protect driver privacy
    const sanitizedList = getActiveLocations().map((loc) => ({ ...loc, phone: '' }));
    res.write(`data: ${JSON.stringify({ locations: sanitizedList })}\n\n`);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.post('/api/drivers/location', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (checkRateLimit(locationRateLimitMap, clientIp, LOC_RATE_WINDOW_MS, LOC_RATE_MAX_REQUESTS)) {
      res.status(429).json({ error: 'Too many GPS updates. Please slow down.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid location payload.' });
      return;
    }

    const driverId = cleanText(body.driverId, 60).replace(/[^a-zA-Z0-9_-]/g, '');
    const name = cleanText(body.name, 100);
    const lat = Number(body.lat);
    const lng = Number(body.lng);

    if (!driverId || !name || !Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Valid driverId, name, lat, and lng are required.' });
      return;
    }

    pruneStaleLocations();
    if (!liveDriverLocations.has(driverId) && liveDriverLocations.size >= MAX_LIVE_DRIVERS) {
      res.status(503).json({ error: 'Active driver capacity reached.' });
      return;
    }

    // Verify ownership token when updating an already-active driver pin
    const providedToken = typeof body.sessionToken === 'string' ? body.sessionToken.trim() : '';
    const existingToken = driverLocationTokens.get(driverId);
    let sessionToken = existingToken || '';

    if (liveDriverLocations.has(driverId) && existingToken) {
      if (!providedToken || !timingSafeEqualStr(providedToken, existingToken)) {
        res.status(403).json({ error: 'This driver is already sharing live location from another session.' });
        return;
      }
    } else {
      sessionToken = crypto.randomBytes(24).toString('base64url');
      driverLocationTokens.set(driverId, sessionToken);
    }

    const accuracyNum = Number(body.accuracy);
    const headingNum = Number(body.heading);
    const speedNum = Number(body.speed);

    const record: LiveDriverLocation = {
      driverId,
      name,
      phone: cleanText(body.phone, 40),
      plate: cleanText(body.plate, 60),
      vehicleLabel: cleanText(body.vehicleLabel, 80),
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      ...(Number.isFinite(accuracyNum) && accuracyNum >= 0 ? { accuracy: Math.round(accuracyNum) } : {}),
      heading: Number.isFinite(headingNum) ? Math.round(headingNum) : null,
      speed: Number.isFinite(speedNum) && speedNum >= 0 ? Number(speedNum.toFixed(1)) : null,
      status: cleanText(body.status, 40) || 'Available',
      updatedAt: new Date().toISOString()
    };

    liveDriverLocations.set(driverId, record);
    broadcastLocations();

    res.json({ ok: true, sessionToken, location: { ...record, phone: '' } });
  });

  app.delete('/api/drivers/location/:driverId', (req, res) => {
    const driverId = cleanText(req.params.driverId, 60).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!driverId) {
      res.status(400).json({ error: 'Invalid driver ID.' });
      return;
    }

    const existingToken = driverLocationTokens.get(driverId);
    const providedToken = String(req.headers['x-driver-token'] || req.query.token || '').trim();
    const isAdmin = isValidAdminBearer(req);

    if (liveDriverLocations.has(driverId) && existingToken && !isAdmin) {
      if (!providedToken || !timingSafeEqualStr(providedToken, existingToken)) {
        res.status(403).json({ error: 'Not authorized to stop another driver session.' });
        return;
      }
    }

    liveDriverLocations.delete(driverId);
    driverLocationTokens.delete(driverId);
    broadcastLocations();
    res.json({ ok: true });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      emailConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
      whatsappConfigured: Boolean(
        (process.env.WHATSAPP_ACCESS_TOKEN?.trim() && process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()) ||
          (process.env.TWILIO_ACCOUNT_SID?.trim() &&
            process.env.TWILIO_AUTH_TOKEN?.trim() &&
            process.env.TWILIO_WHATSAPP_FROM?.trim())
      )
    });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    const publicUrl = (process.env.APP_URL || `http://localhost:${PORT}`).trim();
    console.log(`MR DRIVER server listening on port ${PORT} (${publicUrl})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

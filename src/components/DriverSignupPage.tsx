import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Mail,
  MessageSquare,
  Copy,
  Check,
  AlertCircle,
  ArrowLeft,
  ChevronRight
} from 'lucide-react';
import { DriverApplication } from '../types';
import {
  buildDriverMailtoUrl,
  buildDriverSignupPayload,
  buildDriverWhatsAppUrl,
  submitDriverApplication
} from '../utils/driverSignup';
import { DISPATCH_EMAIL_ADDRESS, DISPATCH_WHATSAPP_DISPLAY } from '../utils/dispatch';

export const DRIVER_APPS_STORAGE_KEY = 'mrdriver_driver_applications_v1';

const VEHICLE_CLASSES: DriverApplication['vehicleClass'][] = [
  'Economy (Tesla / Lexus)',
  'Business (Mercedes-Benz E-Class)',
  'Group (Mercedes-Benz V-Class)'
];

const BASE_CITIES = [
  'Barcelona',
  'Madrid',
  'Andorra la Vella',
  'Girona',
  'Tarragona',
  'Valencia',
  'Málaga / Marbella',
  'France (Perpignan / Nice)',
  'Other'
];

interface DriverSignupPageProps {
  onBackToBooking: () => void;
}

export const DriverSignupPage: React.FC<DriverSignupPageProps> = ({ onBackToBooking }) => {
  const [fullName, setFullName] = useState('');
  const [countryCode, setCountryCode] = useState('+34');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [baseCity, setBaseCity] = useState('Barcelona');
  const [vehicleClass, setVehicleClass] = useState<DriverApplication['vehicleClass']>(
    'Business (Mercedes-Benz E-Class)'
  );
  const [vehicleMakeModel, setVehicleMakeModel] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [vtcLicenseNumber, setVtcLicenseNumber] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<DriverApplication | null>(null);
  const [pastApplications, setPastApplications] = useState<DriverApplication[]>([]);
  const [copiedText, setCopiedText] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRIVER_APPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPastApplications(parsed);
      }
    } catch {
      // Ignore storage read issues
    }
  }, []);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) nextErrors.fullName = 'Enter your full name.';
    if (phone.replace(/\D/g, '').length < 7) nextErrors.phone = 'Enter a valid phone / WhatsApp number.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (vehicleMakeModel.trim().length < 2) nextErrors.vehicleMakeModel = 'Enter your car make and model.';
    if (licensePlate.trim().length < 4) nextErrors.licensePlate = 'Enter your plate number.';
    if (vtcLicenseNumber.trim().length < 3) nextErrors.vtcLicenseNumber = 'Enter your VTC or driver license number.';
    if (!confirmed) nextErrors.confirmed = 'Please confirm your license and insurance are active.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const application: DriverApplication = {
      id: `MRD-DRV-${Math.floor(1000 + Math.random() * 9000)}`,
      submittedAt: new Date().toISOString(),
      fullName: fullName.trim(),
      email: email.trim(),
      countryCode,
      phone: phone.trim(),
      baseCity,
      serviceRegions: baseCity.includes('Andorra')
        ? ['Andorra', 'Spain']
        : baseCity.includes('France')
        ? ['France', 'Spain']
        : ['Spain'],
      languages: ['English', 'Spanish'],
      yearsExperience: 3,
      vehicleClass,
      vehicleMakeModel: vehicleMakeModel.trim(),
      vehicleYear: 2023,
      vehicleColor: 'Black',
      licensePlate: licensePlate.trim().toUpperCase(),
      vtcLicenseNumber: vtcLicenseNumber.trim().toUpperCase(),
      licenseRegion: baseCity.includes('Andorra') ? 'Andorra' : baseCity.includes('France') ? 'France' : 'Spain',
      availability: 'Full-time',
      notes: '',
      insuranceConfirmed: confirmed,
      termsAccepted: confirmed,
      status: 'Pending'
    };

    const payload = buildDriverSignupPayload(application);
    const dispatchStatus = await submitDriverApplication(payload);
    const finalApp: DriverApplication = { ...application, dispatchStatus };

    const updatedHistory = [finalApp, ...pastApplications].slice(0, 25);
    setPastApplications(updatedHistory);
    try {
      localStorage.setItem(DRIVER_APPS_STORAGE_KEY, JSON.stringify(updatedHistory));
    } catch {
      // Ignore storage write issues
    }

    setSubmittedApp(finalApp);
    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    setSubmittedApp(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setVehicleMakeModel('');
    setLicensePlate('');
    setVtcLicenseNumber('');
    setConfirmed(false);
    setErrors({});
  };

  const handleCopySummary = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch {
      setCopiedText(false);
    }
  };

  if (submittedApp) {
    const dispatch = submittedApp.dispatchStatus;
    const summaryText = dispatch?.messageText || '';
    const waUrl = buildDriverWhatsAppUrl(summaryText);
    const mailUrl = buildDriverMailtoUrl(submittedApp.id, submittedApp.fullName, summaryText);

    return (
      <div className="max-w-xl mx-auto">
        <div className="bg-luxury-900 border border-luxury-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="space-y-2 border-b border-luxury-800 pb-5">
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Driver signup submitted</span>
            </div>
            <h1 className="text-3xl font-serif font-bold text-white">Welcome, {submittedApp.fullName}</h1>
            <p className="text-sm text-slate-300">
              Reference <span className="font-mono text-gold-400 font-semibold">{submittedApp.id}</span> is now visible
              to Admin Dispatch for approval and ride assignment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="p-3.5 rounded-xl bg-luxury-950 border border-luxury-800">
              <span className="text-xs text-slate-400 block">Vehicle</span>
              <span className="text-white font-medium">{submittedApp.vehicleMakeModel}</span>
              <span className="block font-mono text-xs text-gold-400 mt-0.5">{submittedApp.licensePlate}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-luxury-950 border border-luxury-800">
              <span className="text-xs text-slate-400 block">License / VTC</span>
              <span className="font-mono text-white">{submittedApp.vtcLicenseNumber}</span>
              <span className="block text-xs text-slate-400 mt-0.5">{submittedApp.baseCity}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-slate-400">
              {dispatch?.state === 'sent'
                ? 'Notification sent to dispatch email and WhatsApp.'
                : `Send directly to ${DISPATCH_WHATSAPP_DISPLAY} or ${DISPATCH_EMAIL_ADDRESS}:`}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send WhatsApp</span>
              </a>
              <a
                href={mailUrl}
                className="px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-luxury-950 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" />
                <span>Send Email</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopySummary(summaryText)}
                className="px-4 py-2.5 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-slate-200 text-xs font-medium border border-luxury-700 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedText ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedText ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-luxury-800 text-xs">
            <button
              type="button"
              onClick={handleResetForm}
              className="text-slate-300 hover:text-gold-400 cursor-pointer"
            >
              Register another driver
            </button>
            <button
              type="button"
              onClick={onBackToBooking}
              className="text-gold-400 hover:text-gold-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Booking</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <p className="text-xs text-gold-400 tracking-wide">MR DRIVER · Spain, Andorra &amp; France</p>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">Basic Driver Signup</h1>
        <p className="text-sm text-slate-400">
          Quick registration to join the dispatch list and receive assigned rides from Admin.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-luxury-900 border border-luxury-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl"
      >
        <div>
          <label htmlFor="drv-fullname" className="block text-xs font-medium text-slate-300 mb-1.5">
            Full Name <span className="text-gold-400">*</span>
          </label>
          <input
            id="drv-fullname"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
            }}
            placeholder="e.g., Jordi Soler"
            className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-gold-500"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="drv-phone" className="block text-xs font-medium text-slate-300 mb-1.5">
              Phone / WhatsApp <span className="text-gold-400">*</span>
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Country code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-20 px-2 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white text-xs font-mono focus:outline-none focus:border-gold-500"
              >
                <option value="+34">+34</option>
                <option value="+376">+376</option>
                <option value="+33">+33</option>
                <option value="+44">+44</option>
              </select>
              <input
                id="drv-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                placeholder="600 000 000"
                className="flex-1 min-w-0 px-3 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white placeholder-slate-500 text-sm font-mono focus:outline-none focus:border-gold-500"
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.phone}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="drv-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              Email <span className="text-gold-400">*</span>
            </label>
            <input
              id="drv-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="driver@email.com"
              className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-gold-500"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="drv-city" className="block text-xs font-medium text-slate-300 mb-1.5">
              Base City
            </label>
            <select
              id="drv-city"
              value={baseCity}
              onChange={(e) => setBaseCity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white text-sm focus:outline-none focus:border-gold-500"
            >
              {BASE_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="drv-class" className="block text-xs font-medium text-slate-300 mb-1.5">
              Vehicle Class
            </label>
            <select
              id="drv-class"
              value={vehicleClass}
              onChange={(e) => setVehicleClass(e.target.value as DriverApplication['vehicleClass'])}
              className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white text-sm focus:outline-none focus:border-gold-500"
            >
              {VEHICLE_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="drv-vehicle" className="block text-xs font-medium text-slate-300 mb-1.5">
              Car Model <span className="text-gold-400">*</span>
            </label>
            <input
              id="drv-vehicle"
              type="text"
              value={vehicleMakeModel}
              onChange={(e) => {
                setVehicleMakeModel(e.target.value);
                if (errors.vehicleMakeModel) setErrors((prev) => ({ ...prev, vehicleMakeModel: '' }));
              }}
              placeholder="e.g., Mercedes E-Class"
              className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-gold-500"
            />
            {errors.vehicleMakeModel && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.vehicleMakeModel}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="drv-plate" className="block text-xs font-medium text-slate-300 mb-1.5">
              Plate Number <span className="text-gold-400">*</span>
            </label>
            <input
              id="drv-plate"
              type="text"
              value={licensePlate}
              onChange={(e) => {
                setLicensePlate(e.target.value.toUpperCase());
                if (errors.licensePlate) setErrors((prev) => ({ ...prev, licensePlate: '' }));
              }}
              placeholder="e.g., 7824 MLX"
              className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white placeholder-slate-500 text-sm font-mono uppercase focus:outline-none focus:border-gold-500"
            />
            {errors.licensePlate && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.licensePlate}</span>
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="drv-vtc" className="block text-xs font-medium text-slate-300 mb-1.5">
            VTC / Chauffeur License Number <span className="text-gold-400">*</span>
          </label>
          <input
            id="drv-vtc"
            type="text"
            value={vtcLicenseNumber}
            onChange={(e) => {
              setVtcLicenseNumber(e.target.value.toUpperCase());
              if (errors.vtcLicenseNumber) setErrors((prev) => ({ ...prev, vtcLicenseNumber: '' }));
            }}
            placeholder="e.g., VTC-CAT-88392"
            className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white placeholder-slate-500 text-sm font-mono uppercase focus:outline-none focus:border-gold-500"
          />
          {errors.vtcLicenseNumber && (
            <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.vtcLicenseNumber}</span>
            </p>
          )}
        </div>

        <div>
          <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-300 leading-relaxed">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => {
                setConfirmed(e.target.checked);
                if (errors.confirmed) setErrors((prev) => ({ ...prev, confirmed: '' }));
              }}
              className="mt-0.5 w-4 h-4 rounded accent-gold-500 shrink-0"
            />
            <span>I confirm my chauffeur license and commercial vehicle insurance are valid and active.</span>
          </label>
          {errors.confirmed && (
            <p className="mt-1 text-xs text-red-400 flex items-center gap-1 pl-7">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.confirmed}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-luxury-950 font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isSubmitting ? 'Submitting…' : 'Submit Driver Signup'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

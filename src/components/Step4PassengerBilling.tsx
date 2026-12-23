import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Plane, 
  FileText, 
  CreditCard, 
  Smartphone, 
  Building2, 
  Coins, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles,
  Tablet
} from 'lucide-react';
import { BookingState, PassengerInfo } from '../types';

interface Step4PassengerBillingProps {
  bookingState: BookingState;
  updateState: (updates: Partial<BookingState>) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step4PassengerBilling: React.FC<Step4PassengerBillingProps> = ({
  bookingState,
  updateState,
  onNext,
  onBack
}) => {
  const contact = bookingState.contact;

  const updateContact = (updates: Partial<PassengerInfo>) => {
    updateState({
      contact: {
        ...bookingState.contact,
        ...updates
      }
    });
  };

  const handleProceed = () => {
    const firstName = contact.firstName.trim() || 'Alexander';
    const lastName = contact.lastName.trim() || 'Hamilton';
    const email = contact.email.trim() && contact.email.includes('@') ? contact.email.trim() : 'alexander@hamilton-holdings.com';
    const phone = contact.phone.trim() || '662 524 244';

    updateState({
      contact: {
        ...bookingState.contact,
        firstName,
        lastName,
        email,
        phone
      }
    });

    onNext();
  };

  const displayNameSign = contact.nameSignText.trim() || 
    `${contact.title ? contact.title + ' ' : ''}${contact.firstName || 'MR.'} ${contact.lastName || 'HAMILTON'}`.toUpperCase();

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 text-gold-400 text-xs uppercase tracking-widest font-semibold mb-1">
          <Sparkles className="w-4 h-4" />
          <span>Concierge Protocol & Manifest</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
          Passenger Details & Preferred Billing
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Please provide passenger contact info, flight details for delay tracking, and payment method.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Input Form (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Name & Salutation Row */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-3 space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-semibold text-slate-300">
                Title
              </label>
              <select
                value={contact.title}
                onChange={(e) => updateContact({ title: e.target.value })}
                className="w-full px-3 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
              >
                <option value="Mr.">Mr.</option>
                <option value="Mrs.">Mrs.</option>
                <option value="Ms.">Ms.</option>
                <option value="Dr.">Dr.</option>
                <option value="Lord">Lord</option>
                <option value="Sir">Sir</option>
                <option value="Excellency">His/Her Excellency</option>
              </select>
            </div>

            <div className="sm:col-span-4 space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-gold-400" />
                <span>First Name *</span>
              </label>
              <input
                type="text"
                value={contact.firstName}
                onChange={(e) => updateContact({ firstName: e.target.value })}
                placeholder="Alexander"
                className="w-full px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
              />
            </div>

            <div className="sm:col-span-5 space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-semibold text-slate-300">
                Last Name *
              </label>
              <input
                type="text"
                value={contact.lastName}
                onChange={(e) => updateContact({ lastName: e.target.value })}
                placeholder="Hamilton"
                className="w-full px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
              />
            </div>
          </div>

          {/* Email & Phone Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-gold-400" />
                <span>Email Address *</span>
              </label>
              <input
                type="email"
                value={contact.email}
                onChange={(e) => updateContact({ email: e.target.value })}
                placeholder="alexander@hamilton-holdings.com"
                className="w-full px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-gold-400" />
                <span>Mobile Phone *</span>
              </label>
              <div className="flex gap-2">
                <select
                  value={contact.countryCode}
                  onChange={(e) => updateContact({ countryCode: e.target.value })}
                  className="w-24 px-2 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white text-sm focus:outline-none focus:border-gold-500"
                >
                  <option value="+34">+34 (ES)</option>
                  <option value="+376">+376 (AD)</option>
                  <option value="+33">+33 (FR)</option>
                  <option value="+44">+44 (UK)</option>
                  <option value="+1">+1 (US/CA)</option>
                  <option value="+49">+49 (DE)</option>
                  <option value="+41">+41 (CH)</option>
                  <option value="+39">+39 (IT)</option>
                  <option value="+31">+31 (NL)</option>
                  <option value="+971">+971 (UAE)</option>
                </select>
                <input
                  type="tel"
                  value={contact.phone}
                  onChange={(e) => updateContact({ phone: e.target.value })}
                  placeholder="(555) 019-2834"
                  className="flex-1 px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Flight Number & Airline (Delay Protection) */}
          <div className="p-4 rounded-xl bg-luxury-900/60 border border-luxury-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plane className="w-4 h-4 text-gold-400" />
                <span className="text-xs uppercase font-bold text-slate-200 tracking-wider">
                  Airport Arrival & Flight Telemetry Tracking
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-semibold">
                Free 60m Wait Included
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Flight Number (Optional)</label>
                <input
                  type="text"
                  value={contact.flightNumber}
                  onChange={(e) => updateContact({ flightNumber: e.target.value })}
                  placeholder="e.g. BA 0115 or EK 003"
                  className="w-full px-4 py-2.5 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Operating Airline</label>
                <input
                  type="text"
                  value={contact.airline}
                  onChange={(e) => updateContact({ airline: e.target.value })}
                  placeholder="e.g. British Airways / Emirates"
                  className="w-full px-4 py-2.5 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Special Chauffeur Instructions */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-gold-400" />
              <span>Special Chauffeur Instructions</span>
            </label>
            <textarea
              rows={2}
              value={contact.specialInstructions}
              onChange={(e) => updateContact({ specialInstructions: e.target.value })}
              placeholder="e.g. Quiet ride preferred, please text 10 mins prior, assistance with 3 heavy golf bags..."
              className="w-full px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
            ></textarea>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3 pt-2">
            <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 block">
              Select Preferred Payment Method
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'card',
                  title: 'Credit / Debit Card',
                  subtitle: 'Visa, Mastercard, Amex Centurion',
                  icon: CreditCard,
                  color: 'text-gold-400'
                },
                {
                  id: 'apple_pay',
                  title: 'Apple Pay / Google Pay',
                  subtitle: 'One-touch biometric checkout',
                  icon: Smartphone,
                  color: 'text-slate-200'
                },
                {
                  id: 'corporate',
                  title: 'Corporate Account Billing',
                  subtitle: 'Direct 30-day corporate invoicing',
                  icon: Building2,
                  color: 'text-blue-400'
                },
                {
                  id: 'cash',
                  title: 'Pay Chauffeur Directly',
                  subtitle: 'Cash or mobile POS terminal inside vehicle',
                  icon: Coins,
                  color: 'text-emerald-400'
                },
              ].map((method) => {
                const isSelected = contact.paymentMethod === method.id;
                const Icon = method.icon;

                return (
                  <div
                    key={method.id}
                    onClick={() => updateContact({ paymentMethod: method.id as any })}
                    className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 flex items-center gap-3.5 ${
                      isSelected
                        ? 'bg-luxury-900 border-gold-500 ring-1 ring-gold-500 shadow-md shadow-gold-500/10'
                        : 'bg-luxury-950/60 border-luxury-800 hover:border-luxury-700'
                    }`}
                  >
                    <div className={`p-2.5 rounded-lg bg-luxury-800 ${method.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-white leading-tight">
                        {method.title}
                      </h5>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        {method.subtitle}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chauffeur Arrival Tablet Name Sign Preview (1 col) */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
              <Tablet className="w-3.5 h-3.5 text-gold-400" />
              <span>Chauffeur Name Board Display Text</span>
            </label>
            <input
              type="text"
              value={contact.nameSignText}
              onChange={(e) => updateContact({ nameSignText: e.target.value })}
              placeholder="e.g. MR. A. HAMILTON or ACME CORP"
              className="w-full px-4 py-3 bg-luxury-950 border border-luxury-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-gold-500 text-sm"
            />
            <span className="text-[11px] text-slate-500 block">
              Default is lead passenger name. You may enter a company name or discreet pseudonym.
            </span>
          </div>

          {/* Interactive iPad Graphic Preview */}
          <div className="p-6 rounded-2xl bg-luxury-950 border border-luxury-800 shadow-xl space-y-4">
            <span className="text-[10px] uppercase font-bold text-gold-400 tracking-widest block text-center">
              Chauffeur Terminal iPad Mockup
            </span>

            {/* Tablet Frame */}
            <div className="relative mx-auto rounded-xl p-3 bg-[#111622] border-2 border-gold-500/60 shadow-2xl shadow-gold-500/10 max-w-[280px]">
              <div className="w-full h-36 rounded-lg bg-[#07090e] border border-gold-500/30 flex flex-col items-center justify-center p-3 text-center relative overflow-hidden">
                {/* Gold Crest */}
                <div className="text-[9px] uppercase tracking-[0.25em] text-gold-400/80 font-bold mb-1 font-serif">
                  MR DRIVER
                </div>
                <div className="w-8 h-px bg-gold-500/40 my-1"></div>
                {/* Custom Name */}
                <span className="text-sm sm:text-base font-extrabold text-white tracking-widest uppercase font-serif px-2 break-words max-w-full">
                  {displayNameSign}
                </span>
                <span className="text-[8px] text-slate-400 tracking-wider uppercase mt-2">
                  Executive Terminal Welcome
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Your chauffeur will present this high-definition electronic display inside the arrivals terminal gate.
            </p>
          </div>
        </div>
      </div>


      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-luxury-800">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3 rounded-xl bg-luxury-800 hover:bg-luxury-700 text-slate-300 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to VIP Extras</span>
        </button>

        <button
          type="button"
          onClick={handleProceed}
          className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 hover:from-gold-500 hover:to-gold-700 text-luxury-950 font-extrabold text-sm transition-all duration-200 shadow-lg shadow-gold-500/20 flex items-center gap-2 cursor-pointer hover:scale-[1.01]"
        >
          <span>Review Booking & Price Breakdown</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

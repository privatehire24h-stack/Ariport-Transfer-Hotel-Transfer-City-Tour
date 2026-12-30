import React from 'react';
import { Shield, Clock, Award, PhoneCall, Lock, MessageSquare, MapPin } from 'lucide-react';

interface FooterProps {
  onOpenDriverSignup?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenDriverSignup }) => {
  return (
    <footer className="border-t border-luxury-800 bg-luxury-950 text-slate-400 text-xs py-12 mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Prestige Guarantees */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-8 border-b border-luxury-800/80">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center justify-center text-gold-400 shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-white font-bold text-xs">VTC Catalunya Licensed</h5>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Full official regulatory compliance with Generalitat de Catalunya Gran Turismo authorization.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center justify-center text-gold-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-white font-bold text-xs">60-Min BCN Airport Grace</h5>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Complimentary waiting time and live Aena flight radar tracking for BCN Terminals 1 & 2.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center justify-center text-gold-400 shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-white font-bold text-xs">Guaranteed Fixed Euro Rates</h5>
              <p className="text-[11px] text-slate-500 mt-0.5">
                All-inclusive quotes with no surge pricing, highway toll fees, or airport parking surcharges.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-luxury-900 border border-luxury-800 flex items-center justify-center text-gold-400 shrink-0">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-white font-bold text-xs">24/7 Barcelona Hotline</h5>
              <a href="tel:+34662524244" className="text-[11px] text-gold-400 font-mono hover:underline block mt-0.5">
                +34 662 524 244
              </a>
              <p className="text-[10px] text-slate-500">English, Spanish, and Catalan speaking VIP dispatch.</p>
            </div>
          </div>
        </div>

        {/* Bottom copyright & contact banner */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>
            © 2026{' '}
            <a
              href="https://mrdriver.taxi"
              className="text-slate-300 hover:text-gold-400 transition-colors"
            >
              MR DRIVER Barcelona (mrdriver.taxi)
            </a>
            . Operating across Spain, Andorra &amp; France.
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <a href="tel:+34662524244" className="text-slate-400 hover:text-gold-400 font-mono">
              Tel: +34 662 524 244
            </a>
            <span>·</span>
            <a href="mailto:mrdriverbarcelona@gmail.com" className="text-slate-400 hover:text-gold-400">
              mrdriverbarcelona@gmail.com
            </a>
            <span>·</span>
            <a
              href="https://wa.me/34662524244"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              <MessageSquare className="w-3 h-3" />
              <span>WhatsApp Concierge</span>
            </a>
            <span>·</span>
            {onOpenDriverSignup && (
              <>
                <button
                  type="button"
                  onClick={onOpenDriverSignup}
                  className="text-gold-400 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Driver Signup
                </button>
                <span>·</span>
              </>
            )}
            <span>VTC Generalitat de Catalunya</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

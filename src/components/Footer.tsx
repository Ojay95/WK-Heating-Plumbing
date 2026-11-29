import React from 'react';
import { Mail, MapPin, MessageCircle, Phone, Shield } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../data/wkData.ts';
import { GasSafeEmblem, WKLogo } from './BrandMark.tsx';
import type { AppRoute } from './Header.tsx';

interface FooterProps {
  onNavigate: (route: AppRoute, query?: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAdmin }) => {
  const handleLink = (e: React.MouseEvent, route: AppRoute, query?: string) => {
    e.preventDefault();
    onNavigate(route, query);
  };

  return (
    <footer className="bg-[#090B0F] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & Official Logo Column */}
          <div className="lg:col-span-5 space-y-5 min-w-0">
            <WKLogo />
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Trusted Gas Safe registered heating engineers and plumbers covering Luton,
              Dunstable, Milton Keynes, Leighton Buzzard, Hemel Hempstead, Redbourn, Harpenden &amp;
              Hitchin. 2-hour emergency boiler response and transparent upfront pricing.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-5">
              <GasSafeEmblem showNumber regNumber={BRAND.gasSafeNumber} />
              <div className="h-9 w-px bg-white/10 hidden sm:block" />
              <div className="text-xs text-slate-400 leading-relaxed">
                <p className="text-white font-semibold">24/7 Emergency Callouts</p>
                <p>No hidden fees · Insured up to £5M</p>
              </div>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2 space-y-3 min-w-0">
            <h3 className="text-sm font-semibold text-white">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  onClick={(e) => handleLink(e, '/services')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Services &amp; Pricing
                </a>
              </li>
              <li>
                <a
                  href="/work"
                  onClick={(e) => handleLink(e, '/work')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Recent Luton Work
                </a>
              </li>
              <li>
                <a
                  href="/coverage"
                  onClick={(e) => handleLink(e, '/coverage')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Coverage &amp; FAQs
                </a>
              </li>
              <li>
                <a
                  href="/booking"
                  onClick={(e) => handleLink(e, '/booking')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Book Online 24/7
                </a>
              </li>
            </ul>
          </div>

          {/* Core Services Column */}
          <div className="lg:col-span-2 space-y-3 min-w-0">
            <h3 className="text-sm font-semibold text-white">Key Services</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/booking?service=emergency-boiler-repair"
                  onClick={(e) => handleLink(e, '/booking', 'service=emergency-boiler-repair')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  2-Hour Boiler Repair
                </a>
              </li>
              <li>
                <a
                  href="/booking?service=new-boiler-installation"
                  onClick={(e) => handleLink(e, '/booking', 'service=new-boiler-installation')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  New Boiler Installs
                </a>
              </li>
              <li>
                <a
                  href="/booking?service=boiler-service-cp12"
                  onClick={(e) => handleLink(e, '/booking', 'service=boiler-service-cp12')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Boiler Service &amp; CP12
                </a>
              </li>
              <li>
                <a
                  href="/booking?service=heating-powerflush-controls"
                  onClick={(e) => handleLink(e, '/booking', 'service=heating-powerflush-controls')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Powerflushing
                </a>
              </li>
              <li>
                <a
                  href="/booking?service=general-plumbing-cylinders"
                  onClick={(e) => handleLink(e, '/booking', 'service=general-plumbing-cylinders')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Unvented Cylinders
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Contact Column */}
          <div className="lg:col-span-3 space-y-4 min-w-0">
            <h3 className="text-sm font-semibold text-white">Direct Dispatch Desk</h3>
            <div className="space-y-3 text-sm">
              <a
                href={BRAND.phoneHref}
                className="flex items-center gap-2.5 text-white font-semibold hover:text-[#FACC15] transition-colors tabular-nums"
              >
                <Phone className="h-4 w-4 text-[#DC2626] shrink-0" />
                {BRAND.phoneDisplay}
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hi Waseem, I visited the WK Heating & Plumbing website and would like help with a heating or plumbing enquiry.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-emerald-400 font-semibold hover:text-emerald-300 transition-colors"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                WhatsApp Instant Chat
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors break-all"
              >
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                {BRAND.email}
              </a>
              <div className="flex items-start gap-2.5 text-slate-400">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <span>Luton (LU1–LU4), Dunstable, Bedfordshire &amp; Hertfordshire</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              Engineer Dispatch Portal
            </button>
          </div>
        </div>

        {/* Bottom Legal & Maps Notice */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved. Gas Safe Registered
            Heating &amp; Plumbing Engineers, Luton.
          </p>
          <p>
            Interactive coverage maps &amp; live dispatch ETAs incorporate Google Maps Platform
            services subject to Google&apos;s{' '}
            <a
              href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-300"
            >
              Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-300"
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
};

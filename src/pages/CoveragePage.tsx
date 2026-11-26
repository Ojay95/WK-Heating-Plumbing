import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Clock, MapPin, Phone } from 'lucide-react';
import {
  BRAND,
  COVERAGE_AREAS,
  FAQS,
  type CoverageArea,
} from '../data/wkData.ts';
import { CoverageMap } from '../components/CoverageMap.tsx';
import type { AppRoute } from '../components/Header.tsx';

interface CoveragePageProps {
  onNavigate: (route: AppRoute, query?: string) => void;
  quotaExceeded?: boolean;
}

export const CoveragePage: React.FC<CoveragePageProps> = ({
  onNavigate,
  quotaExceeded = false,
}) => {
  const [selectedArea, setSelectedArea] = useState<CoverageArea>(COVERAGE_AREAS[0]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleBookPostcode = (postcode: string) => {
    onNavigate('/booking', `postcode=${encodeURIComponent(postcode)}`);
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[#090B0F] text-white py-14 lg:py-20 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] mb-2">
            Bedfordshire, Hertfordshire &amp; Milton Keynes
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl">
            Luton &amp; Bedfordshire Service Coverage &amp; FAQs
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Dispatched daily from Luton (LU1) across Dunstable, Leighton Buzzard, Houghton Regis,
            Harpenden, St Albans, Redbourn, Hitchin, Milton Keynes, Hemel Hempstead, Barton-le-Clay,
            Flitwick, Ampthill, and Toddington.
          </p>
        </div>
      </section>

      {/* Interactive Coverage Map + Area Directory */}
      <section className="bg-[#F8FAFC] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 min-w-0">
              <CoverageMap
                selectedArea={selectedArea}
                onSelectArea={setSelectedArea}
                onBookPostcode={handleBookPostcode}
                quotaExceeded={quotaExceeded}
              />
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 min-w-0">
              <h2 className="text-lg font-bold text-slate-950">Select Your Town or Postcode</h2>
              <p className="mt-1 text-xs text-slate-500">
                Tap a location to inspect arrival times and pre-fill your booking postcode.
              </p>

              <div className="mt-4 divide-y divide-slate-100 max-h-[400px] overflow-y-auto pr-1">
                {COVERAGE_AREAS.map((area) => {
                  const active = selectedArea.id === area.id;
                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`w-full py-3 px-3 text-left rounded-lg transition-colors flex items-center justify-between gap-3 ${
                        active ? 'bg-slate-950 text-white' : 'hover:bg-slate-50 text-slate-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{area.name}</p>
                        <p
                          className={`text-xs mt-0.5 tabular-nums flex items-center gap-1.5 ${
                            active ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          <Clock className="h-3 w-3 text-[#DC2626]" />
                          {area.typicalResponse}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold shrink-0 ${
                          active ? 'text-[#FACC15]' : 'text-slate-600'
                        }`}
                      >
                        {area.postcodes}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleBookPostcode(selectedArea.postcodes.split(',')[0].trim())}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
                >
                  <MapPin className="h-4 w-4" />
                  Book in {selectedArea.name}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={BRAND.phoneHref}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#DC2626]" />
                  Call {BRAND.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section className="bg-white py-16 lg:py-24 border-t border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] mb-2">
              Frequently Asked Questions
            </p>
            <h2 className="text-3xl font-bold text-slate-950">
              Everything You Need to Know Before Booking
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left min-h-[44px]"
                  >
                    <span className="text-base sm:text-lg font-semibold text-slate-950">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#DC2626]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed pr-8">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

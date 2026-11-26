import React from 'react';
import { ArrowRight, Check, Phone, ShieldCheck } from 'lucide-react';
import {
  BRAND,
  SERVICES,
  type EstimateInput,
  type ServiceId,
} from '../data/wkData.ts';
import { QuoteEstimator } from '../components/QuoteEstimator.tsx';
import type { AppRoute } from '../components/Header.tsx';

interface ServicesPageProps {
  onNavigate: (route: AppRoute, query?: string) => void;
  onBookWithEstimate: (params: {
    serviceId: ServiceId;
    urgency: EstimateInput['urgency'];
    estimatedMin: number;
    estimatedMax: number;
    propertySummary: string;
  }) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  onNavigate,
  onBookWithEstimate,
}) => {
  return (
    <div>
      {/* Page Hero */}
      <section className="bg-[#090B0F] text-white py-14 lg:py-20 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] mb-2">
            Gas Safe Registered · Luton &amp; Bedfordshire
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl">
            Plumbing, Boiler &amp; Central Heating Services
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            From urgent 2-hour boiler breakdowns in LU1–LU4 to new Worcester Bosch, Vaillant, and
            Viessmann installations with up to 12-year warranties. Upfront fixed quotes on every job.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/booking')}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
            >
              Book an Engineer Online
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={BRAND.phoneHref}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/5 transition-colors tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#DC2626]" />
              Emergency Line: {BRAND.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      {/* Detailed Service Blocks */}
      <section className="bg-[#F8FAFC] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {SERVICES.map((service, index) => {
            const reversed = index % 2 === 1;
            return (
              <article
                key={service.id}
                id={service.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div
                  className={`lg:col-span-5 bg-slate-900 min-h-[260px] ${
                    reversed ? 'lg:order-2' : ''
                  }`}
                >
                  <img
                    src={service.image}
                    alt={service.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div
                  className={`lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between min-w-0 ${
                    reversed ? 'lg:order-1' : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-[#DC2626]">
                        {service.number}. {service.responseTag}
                      </span>
                      <span className="font-mono font-bold text-slate-950 text-sm tabular-nums">
                        Guide: £{service.priceFrom.toLocaleString('en-GB')} – £
                        {service.priceTypicalMax.toLocaleString('en-GB')}
                      </span>
                    </div>

                    <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-950">
                      {service.title}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                      {service.description}
                    </p>

                    <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="h-4 w-4 text-[#DC2626] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {service.brands && (
                      <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">Supported Manufacturers: </span>
                        {service.brands.join(' · ')}
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <ShieldCheck className="h-4 w-4 text-amber-500" />
                      {service.warranty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('/booking', `service=${service.id}`)}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
                    >
                      Book {service.shortTitle}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Instant Quote Estimator */}
      <QuoteEstimator onBookWithEstimate={onBookWithEstimate} />
    </div>
  );
};

import React from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  BRAND,
  COVERAGE_AREAS,
  CUSTOMER_REVIEWS,
  RECENT_WORK,
  SERVICES,
  type EstimateInput,
  type ServiceId,
} from '../data/wkData.ts';
import { GasSafeEmblem } from '../components/BrandMark.tsx';
import type { AppRoute } from '../components/Header.tsx';
import { QuoteEstimator } from '../components/QuoteEstimator.tsx';

interface HomePageProps {
  onNavigate: (route: AppRoute, query?: string) => void;
  onBookWithEstimate: (params: {
    serviceId: ServiceId;
    urgency: EstimateInput['urgency'];
    estimatedMin: number;
    estimatedMax: number;
    propertySummary: string;
  }) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onBookWithEstimate }) => {
  return (
    <div>
      {/* 1. HERO SECTION — Obsidian Black #090B0F + Crisp Engineering Photography */}
      <section className="bg-[#090B0F] text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Proposition Column */}
            <div className="lg:col-span-6 flex flex-col justify-center min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-slate-300 mb-5">
                <span className="text-[#FACC15] font-semibold">Gas Safe Registered Engineers</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>Luton &amp; Bedfordshire</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-white font-semibold">2-Hour Emergency Callout</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-white leading-[1.08]">
                Rapid Boiler Repair &amp; Heating Engineers in Luton
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                24/7 emergency boiler breakdowns, A-rated combi &amp; system installations, annual
                servicing, and landlord CP12 certificates across Luton, Dunstable, Milton Keynes,
                and Hertfordshire—backed by live engineer ETA tracking.
              </p>

              {/* Primary + Secondary CTAs */}
              <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/booking')}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
                >
                  <CalendarCheck className="h-4 w-4 shrink-0" />
                  Book Engineer Online
                </button>

                <a
                  href={BRAND.phoneHref}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#DC2626] shrink-0" />
                  Call {BRAND.phoneDisplay}
                </a>
              </div>

              {/* Verified Gas Safe Trust Strip + Quick Estimator Anchor */}
              <div className="mt-8 pt-7 border-t border-white/10 flex flex-wrap items-center justify-between gap-5">
                <GasSafeEmblem showNumber regNumber={BRAND.gasSafeNumber} />
                <a
                  href="#quote-estimator"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200 hover:text-white underline underline-offset-4 decoration-[#DC2626]"
                >
                  Get an instant GBP guide quote
                  <ArrowRight className="h-4 w-4 text-[#DC2626]" />
                </a>
              </div>
            </div>

            {/* Right Dominant Focal Visual */}
            <div className="lg:col-span-6 min-w-0 flex">
              <div className="relative w-full rounded-xl overflow-hidden border border-white/15 bg-[#11141B] min-h-[300px] sm:min-h-[380px] lg:min-h-[460px]">
                <img
                  src={BRAND.heroImage}
                  alt="Precision copper heating pipework and condensing boiler installation by WK Heating & Plumbing in Bedfordshire"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B0F]/90 via-[#090B0F]/25 to-transparent" />

                {/* Official WK Logo Touchpoint inside Hero */}
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-[#FACC15] tracking-wider uppercase">
                      LU1 · LU2 · LU3 · LU4 · LU5 · LU6 · LU7 · AL5 · SG4
                    </p>
                    <p className="mt-1 text-sm sm:text-base font-semibold text-white">
                      Local Luton Vans Stocked With OEM Boiler Parts
                    </p>
                  </div>
                  <img
                    src={BRAND.logoImage}
                    alt="Official WK Heating & Plumbing Logo — Tel 07930 000505 — Gas Safe Registered"
                    referrerPolicy="no-referrer"
                    className="h-14 sm:h-16 w-auto rounded border border-white/20 bg-black object-contain shrink-0"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Quantitative Proof Strip Below Hero Split */}
          <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="min-w-0">
              <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                &lt; 2 hrs
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Emergency boiler callout target across Luton LU1–LU4
              </p>
            </div>
            <div className="min-w-0">
              <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                10–12 yrs
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Manufacturer warranties on Worcester, Vaillant &amp; Viessmann
              </p>
            </div>
            <div className="min-w-0">
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#FACC15] tabular-nums">
                5.0 / 5.0
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                5-star rated on Google by local homeowners
              </p>
            </div>
            <div className="min-w-0">
              <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                24 / 7
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Online booking with live Firestore slots &amp; engineer ETA
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICES OVERVIEW — Crisp Off-White #F8FAFC Asymmetric Editorial Grid */}
      <section className="bg-[#F8FAFC] text-slate-900 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] mb-2">
                Heating, Gas &amp; Plumbing Specialists
              </p>
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-950">
                Engineered for Reliability Across Every Luton Home
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-[#DC2626] transition-colors shrink-0 self-start md:self-auto"
            >
              View full services &amp; specs
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
            {SERVICES.map((service, idx) => {
              const spanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
              return (
                <article
                  key={service.id}
                  className={`${spanClass} bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between min-w-0 hover:border-slate-300 transition-colors`}
                >
                  <div>
                    <div className="aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                      <img
                        src={service.image}
                        alt={service.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-[#DC2626]">
                          {service.number}. {service.responseTag}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          From £{service.priceFrom.toLocaleString('en-GB')}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-xl font-bold text-slate-950 leading-snug">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        {service.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500">{service.warranty}</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('/booking', `service=${service.id}`)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DC2626] hover:text-[#B91C1C] whitespace-nowrap shrink-0"
                    >
                      Book Now
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE INSTANT QUOTE ESTIMATOR */}
      <QuoteEstimator onBookWithEstimate={onBookWithEstimate} />

      {/* 4. AUTHENTIC LUTON WORK SHOWCASE + CLAIM-ADJACENT REVIEWS */}
      <section className="bg-white text-slate-900 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] mb-2">
                Recent Local Engineering
              </p>
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-950">
                Real Boiler &amp; Cylinder Work Across Luton &amp; Beds
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-[#DC2626] transition-colors shrink-0 self-start md:self-auto"
            >
              Browse all recent jobs
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {RECENT_WORK.slice(0, 3).map((job) => (
              <article
                key={job.id}
                className="border border-slate-200 rounded-xl overflow-hidden bg-[#F8FAFC] flex flex-col min-w-0"
              >
                <div className="aspect-[4/3] bg-slate-900 overflow-hidden">
                  <img
                    src={job.image}
                    alt={job.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">{job.location}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono">{job.postcode}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{job.duration}</span>
                    </p>
                    <h3 className="mt-2 text-lg font-bold text-slate-950 leading-snug">
                      {job.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{job.summary}</p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-slate-200 text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#DC2626] shrink-0" />
                    {job.outcome}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Verified Luton Homeowner Reviews */}
          <div className="mt-16 pt-14 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h3 className="text-2xl font-bold text-slate-950">
                  Verified 5.0-Star Local Homeowner Reviews
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Consistent punctuality, transparent pricing, and spotless boiler installations.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="ml-1.5 text-sm font-bold text-slate-900 tabular-nums">
                  5.0 on Google
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CUSTOMER_REVIEWS.map((rev) => (
                <blockquote
                  key={rev.id}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 flex flex-col justify-between min-w-0"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="text-[11px] text-slate-400">{rev.date}</span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{rev.quote}&rdquo;</p>
                  </div>
                  <footer className="mt-5 pt-3 border-t border-slate-200">
                    <p className="text-sm font-bold text-slate-950">{rev.author}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {rev.area} · {rev.service}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. LUTON & BEDFORDSHIRE COVERAGE CORRIDOR + FINAL CONVERSION BAND */}
      <section className="bg-[#F8FAFC] border-t border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="bg-[#090B0F] text-white rounded-2xl p-8 sm:p-10 lg:p-12 border border-slate-800">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15] mb-2">
                  Local Coverage Across LU, AL, SG, HP &amp; MK Postcodes
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  Need a Gas Safe Engineer in Luton or Bedfordshire Today?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {BRAND.primaryCorridor}. Check live available engineer windows across the next 10
                  days or request urgent 2-hour emergency dispatch.
                </p>

                <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400 font-mono">
                  {COVERAGE_AREAS.slice(0, 8).map((area) => (
                    <span key={area.id} className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#DC2626]" />
                      {area.name} ({area.postcodes})
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/booking')}
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
                >
                  <Clock className="h-4 w-4" />
                  Check Live Slots &amp; Book Online
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={BRAND.phoneHref}
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 transition-colors tabular-nums"
                  >
                    <Phone className="h-4 w-4 text-[#DC2626]" />
                    Call Now
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('/coverage')}
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#FACC15]" />
                    Coverage Map
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

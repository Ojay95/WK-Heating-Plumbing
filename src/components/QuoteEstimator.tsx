import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Check, ShieldCheck } from 'lucide-react';
import {
  calculateEstimate,
  SERVICES,
  type EstimateInput,
  type ServiceId,
} from '../data/wkData.ts';

interface QuoteEstimatorProps {
  initialServiceId?: ServiceId;
  onBookWithEstimate: (params: {
    serviceId: ServiceId;
    urgency: EstimateInput['urgency'];
    estimatedMin: number;
    estimatedMax: number;
    propertySummary: string;
  }) => void;
}

export const QuoteEstimator: React.FC<QuoteEstimatorProps> = ({
  initialServiceId = 'emergency-boiler-repair',
  onBookWithEstimate,
}) => {
  const [serviceId, setServiceId] = useState<ServiceId>(initialServiceId);
  const [boilerType, setBoilerType] = useState<EstimateInput['boilerType']>('combi');
  const [bedrooms, setBedrooms] = useState<EstimateInput['bedrooms']>('3');
  const [urgency, setUrgency] = useState<EstimateInput['urgency']>('standard');

  const estimate = useMemo(
    () => calculateEstimate({ serviceId, boilerType, bedrooms, urgency }),
    [serviceId, boilerType, bedrooms, urgency]
  );

  const selectedService = SERVICES.find((s) => s.id === serviceId) || SERVICES[0];

  const handleBookClick = () => {
    onBookWithEstimate({
      serviceId,
      urgency,
      estimatedMin: estimate.min,
      estimatedMax: estimate.max,
      propertySummary: estimate.summary,
    });
  };

  return (
    <section
      id="quote-estimator"
      className="bg-[#090B0F] text-white py-16 lg:py-24 border-y border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold tracking-wider text-[#DC2626] uppercase mb-2">
            Transparent Luton Pricing
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Instant Guide Price Estimator
          </h2>
          <p className="mt-3 text-base text-slate-300 leading-relaxed">
            Configure your service, boiler setup, and response speed below for an upfront GBP guide
            range—then carry your estimate straight into our 24/7 booking calendar.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Controls */}
          <div className="lg:col-span-7 bg-[#11141B] border border-white/10 rounded-xl p-6 sm:p-8 space-y-6 min-w-0">
            {/* Step 1: Service */}
            <div>
              <label
                htmlFor="est-service"
                className="block text-sm font-semibold text-white mb-2.5"
              >
                1. What do you need help with?
              </label>
              <select
                id="est-service"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value as ServiceId)}
                className="w-full min-h-[46px] rounded-lg bg-[#090B0F] border border-white/15 px-4 py-3 text-sm text-white focus:border-[#DC2626] focus:outline-none"
              >
                {SERVICES.map((svc) => (
                  <option key={svc.id} value={svc.id} className="bg-[#090B0F] text-white">
                    {svc.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Boiler / System Type */}
            <div>
              <span className="block text-sm font-semibold text-white mb-2.5">
                2. Property Heating / Boiler Type
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(
                  [
                    { id: 'combi', label: 'Combi Boiler' },
                    { id: 'system', label: 'System / Cylinder' },
                    { id: 'regular', label: 'Regular Boiler' },
                    { id: 'unsure', label: 'Not Sure' },
                  ] as const
                ).map((opt) => {
                  const active = boilerType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBoilerType(opt.id)}
                      className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors text-center ${
                        active
                          ? 'bg-[#DC2626] border-[#DC2626] text-white'
                          : 'bg-[#090B0F] border-white/15 text-slate-300 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Property Size & Urgency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <span className="block text-sm font-semibold text-white mb-2.5">
                  3. Bedrooms / Property Size
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: '1-2', label: '1–2 Bed' },
                      { id: '3', label: '3 Bed' },
                      { id: '4+', label: '4+ Bed' },
                    ] as const
                  ).map((opt) => {
                    const active = bedrooms === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBedrooms(opt.id)}
                        className={`min-h-[44px] rounded-lg border px-2.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
                          active
                            ? 'bg-white text-[#090B0F] border-white font-semibold'
                            : 'bg-[#090B0F] border-white/15 text-slate-300 hover:border-white/35'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-white mb-2.5">
                  4. Arrival Priority
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'standard', label: 'Standard' },
                      { id: 'next-day', label: 'Next Day' },
                      { id: 'urgent-2hr', label: '2-Hr Urgent' },
                    ] as const
                  ).map((opt) => {
                    const active = urgency === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setUrgency(opt.id)}
                        className={`min-h-[44px] rounded-lg border px-2 py-2 text-xs sm:text-sm font-medium transition-colors ${
                          active
                            ? opt.id === 'urgent-2hr'
                              ? 'bg-[#DC2626] border-[#DC2626] text-white font-semibold'
                              : 'bg-white text-[#090B0F] border-white font-semibold'
                            : 'bg-[#090B0F] border-white/15 text-slate-300 hover:border-white/35'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Price Output */}
          <div className="lg:col-span-5 bg-[#11141B] border border-white/10 rounded-xl p-6 sm:p-8 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  <Calculator className="h-4 w-4 text-[#DC2626]" />
                  Guide Price Range
                </span>
                <span className="text-xs text-[#FACC15] font-medium">VAT &amp; Safety Checks</span>
              </div>

              <div className="mt-6">
                <p className="text-sm text-slate-400">{selectedService.shortTitle}</p>
                <div className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white tabular-nums">
                  £{estimate.min.toLocaleString('en-GB')}
                  <span className="mx-2 text-slate-500 font-normal">–</span>£
                  {estimate.max.toLocaleString('en-GB')}
                </div>
                <p className="mt-2 text-xs text-slate-400">{estimate.summary}</p>
              </div>

              <p className="mt-5 text-sm text-slate-300 leading-relaxed">{estimate.note}</p>

              <ul className="mt-5 space-y-2 text-xs sm:text-sm text-slate-300">
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#DC2626] shrink-0 mt-0.5" />
                  <span>Written fixed quote confirmed before any parts are fitted</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#DC2626] shrink-0 mt-0.5" />
                  <span>{selectedService.warranty}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#FACC15] shrink-0 mt-0.5" />
                  <span>Completed by Gas Safe Registered Luton engineers</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-5 border-t border-white/10">
              <button
                type="button"
                onClick={handleBookClick}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
              >
                Book with This Estimate
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

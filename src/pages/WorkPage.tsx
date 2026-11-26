import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Star, X } from 'lucide-react';
import {
  CUSTOMER_REVIEWS,
  RECENT_WORK,
  type WorkProject,
} from '../data/wkData.ts';
import type { AppRoute } from '../components/Header.tsx';

interface WorkPageProps {
  onNavigate: (route: AppRoute, query?: string) => void;
}

const CATEGORIES = [
  'All Work',
  'Boiler Repair',
  'New Installation',
  'Cylinders & Plumbing',
  'Servicing & Gas Safe',
] as const;

export const WorkPage: React.FC<WorkPageProps> = ({ onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All Work');
  const [lightboxJob, setLightboxJob] = useState<WorkProject | null>(null);

  const filteredJobs = useMemo(() => {
    if (activeCategory === 'All Work') return RECENT_WORK;
    return RECENT_WORK.filter((j) => j.category === activeCategory);
  }, [activeCategory]);

  return (
    <div>
      {/* Header */}
      <section className="bg-[#090B0F] text-white py-14 lg:py-20 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] mb-2">
            Verified Craftsmanship · Luton &amp; Bedfordshire
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl">
            Recent Installations, Diagnostics &amp; Homeowner Reviews
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Every photograph below is real WK Heating &amp; Plumbing engineering work—from
            calibrated U-gauge commissioning tests and Baxi PCB repairs to Range Tribune HE
            unvented cylinders.
          </p>
        </div>
      </section>

      {/* Filterable Work Gallery */}
      <section className="bg-[#F8FAFC] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-2 mb-10">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#090B0F] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between min-w-0"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setLightboxJob(job)}
                    className="block w-full aspect-[4/3] bg-slate-900 overflow-hidden text-left group focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                    aria-label={`Inspect photo for ${job.title}`}
                  >
                    <img
                      src={job.image}
                      alt={job.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </button>
                  <div className="p-6">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">{job.category}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{job.location}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono">{job.postcode}</span>
                    </p>
                    <h2 className="mt-2 text-lg font-bold text-slate-950 leading-snug">
                      {job.title}
                    </h2>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{job.summary}</p>
                  </div>
                </div>

                <div className="px-6 pb-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 min-w-0">
                    <CheckCircle2 className="h-4 w-4 text-[#DC2626] shrink-0" />
                    <span className="truncate">{job.outcome}</span>
                  </span>
                  <span className="font-mono text-xs text-slate-500 shrink-0">{job.duration}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Verified 5.0-Star Reviews Section */}
      <section className="bg-white py-16 lg:py-24 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] mb-2">
                5.0-Star Track Record
              </p>
              <h2 className="text-3xl font-bold text-slate-950">
                What Luton &amp; Bedfordshire Homeowners Say
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/booking')}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors self-start md:self-auto"
            >
              Book Your Appointment
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CUSTOMER_REVIEWS.map((rev) => (
              <blockquote
                key={rev.id}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">{rev.date}</span>
                  </div>
                  <p className="text-base text-slate-800 leading-relaxed">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-3 text-sm">
                  <span className="font-bold text-slate-950">{rev.author}</span>
                  <span className="text-xs text-slate-500">
                    {rev.area} · {rev.service}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Lightbox Modal */}
      {lightboxJob && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxJob.title}
          onClick={() => setLightboxJob(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#11141B] border border-white/15 rounded-xl overflow-hidden text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#FACC15]">
                  {lightboxJob.location} · {lightboxJob.postcode}
                </p>
                <h3 className="text-base font-bold text-white truncate">{lightboxJob.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxJob(null)}
                aria-label="Close photo preview"
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white hover:bg-white/10 shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-black max-h-[65vh] flex items-center justify-center overflow-hidden">
              <img
                src={lightboxJob.image}
                alt={lightboxJob.imageAlt}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-slate-300 leading-relaxed">{lightboxJob.summary}</p>
              <button
                type="button"
                onClick={() => {
                  const postcode = lightboxJob.postcode;
                  setLightboxJob(null);
                  onNavigate('/booking', `postcode=${encodeURIComponent(postcode)}`);
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white hover:bg-[#B91C1C] shrink-0"
              >
                Book Similar Job
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

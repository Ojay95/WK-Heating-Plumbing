import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MessageCircle,
  Phone,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BRAND,
  buildWhatsAppUrl,
  downloadBookingIcs,
  generateBookingReference,
  getNextTenDays,
  SERVICES,
  TIME_SLOTS,
  type ServiceId,
  type SlotId,
  type SlotLockRecord,
} from '../data/wkData.ts';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';

export interface BookingPrefill {
  serviceId?: ServiceId;
  postcode?: string;
  urgency?: 'standard' | 'next-day' | 'urgent-2hr';
  estimatedMin?: number;
  estimatedMax?: number;
  propertySummary?: string;
}

interface BookingPageProps {
  prefill?: BookingPrefill;
}

interface ConfirmedBookingSummary {
  reference: string;
  serviceId: ServiceId;
  serviceName: string;
  date: string;
  slotId: SlotId;
  slotLabel: string;
  isUrgent: boolean;
  customerName: string;
  phone: string;
  email: string;
  postcode: string;
  notes: string;
  emailStatus: string;
}

export const BookingPage: React.FC<BookingPageProps> = ({ prefill }) => {
  const days = useMemo(() => getNextTenDays(), []);

  // Read URL query parameters + optional state prefill
  const initialFromQuery = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const svcParam = params.get('service') as ServiceId | null;
    const validService = SERVICES.some((s) => s.id === svcParam) ? svcParam! : undefined;
    const urgencyParam = params.get('urgency');
    return {
      serviceId: prefill?.serviceId || validService || 'emergency-boiler-repair',
      postcode: prefill?.postcode || params.get('postcode') || '',
      urgency:
        prefill?.urgency ||
        (urgencyParam === 'urgent-2hr' || urgencyParam === 'next-day' ? urgencyParam : undefined),
      propertySummary: prefill?.propertySummary || params.get('summary') || '',
    };
  }, [prefill]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [serviceId, setServiceId] = useState<ServiceId>(initialFromQuery.serviceId);
  const [selectedDate, setSelectedDate] = useState<string>(days[0].iso);
  const [selectedSlotId, setSelectedSlotId] = useState<SlotId>(
    initialFromQuery.urgency === 'urgent-2hr' ? 'urgent' : 'morning'
  );

  // Customer details (Step 2)
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [postcode, setPostcode] = useState(initialFromQuery.postcode);
  const [addressLine, setAddressLine] = useState('');
  const [notes, setNotes] = useState(
    initialFromQuery.propertySummary ? `${initialFromQuery.propertySummary}. ` : ''
  );

  // Live Firestore slotLocks stream (zero PII)
  const [slotLocks, setSlotLocks] = useState<SlotLockRecord[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBookingSummary | null>(null);

  useEffect(() => {
    const todayIso = days[0].iso;
    const q = query(collection(db, 'slotLocks'), where('date', '>=', todayIso), limit(250));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items: SlotLockRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SlotLockRecord, 'id'>),
        }));
        setSlotLocks(items);
        setSlotsLoading(false);
      },
      (err) => {
        setSlotsLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'slotLocks');
      }
    );
    return () => unsubscribe();
  }, [days]);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === serviceId) || SERVICES[0],
    [serviceId]
  );

  const bookedSlotsForSelectedDate = useMemo(() => {
    const taken: Record<string, number> = {};
    for (const lock of slotLocks) {
      if (lock.date === selectedDate && lock.status === 'booked') {
        taken[lock.slotId] = (taken[lock.slotId] || 0) + 1;
      }
    }
    return taken;
  }, [slotLocks, selectedDate]);

  // If the user switches to a date where their chosen standard slot is already taken, switch to first available
  useEffect(() => {
    if (selectedSlotId !== 'urgent' && bookedSlotsForSelectedDate[selectedSlotId]) {
      const nextOpen = TIME_SLOTS.find(
        (s) => s.isUrgent || !bookedSlotsForSelectedDate[s.id]
      );
      if (nextOpen) setSelectedSlotId(nextOpen.id);
    }
  }, [selectedDate, bookedSlotsForSelectedDate, selectedSlotId]);

  const handleContinueToStep2 = () => {
    setErrorMsg(null);
    if (selectedSlotId !== 'urgent' && bookedSlotsForSelectedDate[selectedSlotId]) {
      setErrorMsg('That time slot was just reserved. Please select another available window.');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = customerName.trim().slice(0, 100);
    const cleanPhone = phone.trim().slice(0, 30);
    const cleanEmail = email.trim().slice(0, 140);
    const cleanPostcode = postcode.trim().toUpperCase().slice(0, 16);
    const cleanAddress = addressLine.trim().slice(0, 180);
    const cleanNotes = notes.trim().slice(0, 1200);

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 9) {
      setErrorMsg('Please enter a valid UK mobile or landline number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address for your booking confirmation.');
      return;
    }
    if (cleanPostcode.length < 2) {
      setErrorMsg('Please enter your Luton or Bedfordshire postcode (e.g. LU1 2AA).');
      return;
    }
    if (selectedSlotId !== 'urgent' && bookedSlotsForSelectedDate[selectedSlotId]) {
      setErrorMsg('Sorry, that slot was just taken. Please go back and select another window.');
      return;
    }

    setSubmitting(true);

    const slotMeta = TIME_SLOTS.find((s) => s.id === selectedSlotId) || TIME_SLOTS[0];
    const reference = generateBookingReference();
    const randomSuffix = Math.random().toString(36).slice(2, 8);
    const bookingId = `bk_${Date.now()}_${randomSuffix}`;
    const slotLockId =
      selectedSlotId === 'urgent'
        ? `${selectedDate}__urgent__${bookingId}`
        : `${selectedDate}__${selectedSlotId}`;

    const bookingPayload: Record<string, unknown> = {
      reference,
      serviceId: selectedService.id,
      serviceName: selectedService.title.slice(0, 120),
      date: selectedDate,
      slotId: slotMeta.id,
      slotLabel: slotMeta.label.slice(0, 64),
      isUrgent: slotMeta.isUrgent || selectedService.id === 'emergency-boiler-repair',
      customerName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      postcode: cleanPostcode,
      notes: cleanNotes,
      estimatedMin: 0,
      estimatedMax: 0,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (cleanAddress) {
      bookingPayload.addressLine = cleanAddress;
    }
    if (initialFromQuery.propertySummary) {
      bookingPayload.propertySummary = initialFromQuery.propertySummary.slice(0, 180);
    }

    const slotLockPayload = {
      date: selectedDate,
      slotId: slotMeta.id,
      bookingId,
      isUrgent: slotMeta.isUrgent,
      status: 'booked',
      createdAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'bookings', bookingId), bookingPayload);
      batch.set(doc(db, 'slotLocks', slotLockId), slotLockPayload);
      await batch.commit();
    } catch (err) {
      setSubmitting(false);
      if (err instanceof Error && err.message.toLowerCase().includes('permission')) {
        setErrorMsg(
          'That arrival slot has just been booked or a field failed validation. Please pick an open slot or call 07930 000505.'
        );
        return;
      }
      handleFirestoreError(err, OperationType.WRITE, `bookings/${bookingId}`);
    }

    // Trigger automated branded HTML email notifications (engineer alert + customer receipt)
    let emailStatus = 'Confirmation logged for dispatch desk';
    try {
      const res = await fetch('/api/bookings/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference,
          serviceId: selectedService.id,
          serviceName: selectedService.title,
          date: selectedDate,
          slotId: slotMeta.id,
          slotLabel: slotMeta.label,
          isUrgent: slotMeta.isUrgent || selectedService.id === 'emergency-boiler-repair',
          customerName: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          postcode: cleanPostcode,
          addressLine: cleanAddress,
          propertySummary: initialFromQuery.propertySummary || '',
          notes: cleanNotes,
          estimatedMin: 0,
          estimatedMax: 0,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.customerReceipt?.sent && json?.engineerNotification?.sent) {
        emailStatus = `Receipt sent to ${cleanEmail} & alert dispatched to engineer`;
      } else if (res.ok && (json?.customerReceipt?.sent || json?.engineerNotification?.sent)) {
        emailStatus = 'Booking saved live and notification dispatched';
      } else if (json?.error) {
        console.warn('[booking-notify] Email delivery issue:', json.error);
        emailStatus =
          'Booking saved live in Engineer Dispatch Portal (email alert failed — please verify Gmail SMTP App Password or call 07930 000505)';
      } else {
        emailStatus =
          'Booking saved live in Engineer Dispatch Portal (configure SMTP secrets to deliver email receipts)';
      }
    } catch {
      emailStatus = 'Booking saved live in Engineer Dispatch Portal';
    }

    setConfirmed({
      reference,
      serviceId: selectedService.id,
      serviceName: selectedService.title,
      date: selectedDate,
      slotId: slotMeta.id,
      slotLabel: slotMeta.label,
      isUrgent: slotMeta.isUrgent || selectedService.id === 'emergency-boiler-repair',
      customerName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      postcode: cleanPostcode,
      notes: cleanNotes,
      emailStatus,
    });
    setSubmitting(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[82vh]">
      {/* Dark Header Strip */}
      <section className="bg-[#090B0F] text-white py-10 lg:py-14 border-b border-white/10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] mb-2">
                24/7 Online Appointment Booking · Luton &amp; Bedfordshire
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Book a Gas Safe Heating Engineer
              </h1>
            </div>
            <a
              href={BRAND.phoneHref}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#FACC15] transition-colors tabular-nums shrink-0"
            >
              <Phone className="h-4 w-4 text-[#DC2626]" />
              Urgent? Call {BRAND.phoneDisplay}
            </a>
          </div>

          {/* 3-Step Progress Bar */}
          <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-5">
            {[
              { num: 1, title: 'Service & Live Slot' },
              { num: 2, title: 'Your Details' },
              { num: 3, title: 'Confirmed' },
            ].map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <div
                  key={s.num}
                  className={`border-t-2 pt-3 transition-colors ${
                    active || done ? 'border-[#DC2626]' : 'border-white/15'
                  }`}
                >
                  <p className="font-mono text-xs text-slate-400">
                    Step 0{s.num}
                    {done ? ' · Complete' : ''}
                  </p>
                  <p
                    className={`mt-0.5 text-xs sm:text-sm font-semibold ${
                      active || done ? 'text-white' : 'text-slate-500'
                    }`}
                  >
                    {s.title}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Booking Container */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {errorMsg && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-sm text-red-900"
          >
            <AlertCircle className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: Service + Next-10-Day Strip + Live Firestore Slots */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-8 min-w-0">
              {/* 1A: Choose Service */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-slate-950 mb-4">1. Select Service</h2>
                <div className="space-y-2.5">
                  {SERVICES.map((svc) => {
                    const active = svc.id === serviceId;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setServiceId(svc.id)}
                        className={`w-full text-left rounded-lg border p-4 transition-colors flex items-center justify-between gap-3 ${
                          active
                            ? 'border-[#DC2626] bg-red-50/40'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-950">{svc.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{svc.responseTag}</p>
                        </div>
                        {active && (
                          <CheckCircle2 className="h-5 w-5 text-[#DC2626] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1B: Next-10-Day Date Strip */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h2 className="text-lg font-bold text-slate-950">2. Choose Date (Next 10 Days)</h2>
                  <span className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#DC2626]" />
                    Live Availability
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {days.map((day) => {
                    const active = selectedDate === day.iso;
                    const bookedCount = slotLocks.filter(
                      (l) => l.date === day.iso && !l.isUrgent && l.status === 'booked'
                    ).length;
                    const standardOpen = Math.max(0, 3 - bookedCount);

                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => setSelectedDate(day.iso)}
                        className={`min-h-[76px] rounded-lg border p-3 text-left transition-colors flex flex-col justify-between ${
                          active
                            ? 'bg-[#090B0F] border-[#090B0F] text-white'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-xs font-semibold ${
                              active ? 'text-[#FACC15]' : 'text-slate-500'
                            }`}
                          >
                            {day.dayName}
                          </span>
                          <span className="text-[11px] font-mono opacity-75">{day.monthShort}</span>
                        </div>
                        <div className="mt-1 flex items-baseline justify-between">
                          <span className="font-mono text-lg font-bold tabular-nums">
                            {day.dayNum}
                          </span>
                          <span
                            className={`text-[11px] tabular-nums ${
                              active ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {standardOpen} open
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1C: Live Arrival Time Window */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h2 className="text-lg font-bold text-slate-950">3. Select Arrival Window</h2>
                  {slotsLoading && (
                    <span className="text-xs text-slate-500">Syncing live calendar…</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = !slot.isUrgent && Boolean(bookedSlotsForSelectedDate[slot.id]);
                    const active = selectedSlotId === slot.id && !isBooked;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`min-h-[82px] rounded-lg border p-4 text-left transition-colors flex flex-col justify-between ${
                          isBooked
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                            : active
                              ? slot.isUrgent
                                ? 'bg-[#DC2626] border-[#DC2626] text-white'
                                : 'bg-[#090B0F] border-[#090B0F] text-white'
                              : 'bg-white border-slate-200 text-slate-900 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold flex items-center gap-1.5">
                            {slot.isUrgent ? (
                              <Zap
                                className={`h-4 w-4 ${active ? 'text-[#FACC15]' : 'text-[#DC2626]'}`}
                              />
                            ) : (
                              <Clock className="h-4 w-4 opacity-70" />
                            )}
                            {slot.label}
                          </span>
                        </div>
                        <p
                          className={`mt-1.5 text-xs ${
                            isBooked
                              ? 'text-slate-500 font-semibold'
                              : active
                                ? 'text-white/85'
                                : 'text-slate-500'
                          }`}
                        >
                          {isBooked ? 'Reserved — choose another slot' : slot.note}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Sticky Summary */}
            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 lg:sticky lg:top-24 min-w-0">
              <h3 className="text-base font-bold text-slate-950 pb-3 border-b border-slate-200">
                Booking Summary
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Service</dt>
                  <dd className="font-semibold text-slate-950 mt-0.5">{selectedService.title}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Date &amp; Window</dt>
                  <dd className="font-semibold text-slate-950 mt-0.5 font-mono text-xs">
                    {selectedDate} ·{' '}
                    {TIME_SLOTS.find((s) => s.id === selectedSlotId)?.label || ''}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handleContinueToStep2}
                className="mt-6 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
              >
                Continue to Details
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0" />
                <span>Gas Safe Registered · Live ETA sent on dispatch</span>
              </div>
            </aside>
          </div>
        )}

        {/* STEP 2: Customer Details Form */}
        {step === 2 && (
          <form onSubmit={handleSubmitBooking} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 min-w-0">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-950">Your Contact &amp; Property Details</h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Change slot
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Sarah Patel"
                    className="w-full min-h-[46px] rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-[#DC2626] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="bk-phone" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    UK Mobile / Phone *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 07700 900123"
                    className="w-full min-h-[46px] rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-[#DC2626] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-email" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    required
                    maxLength={140}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.co.uk"
                    className="w-full min-h-[46px] rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-[#DC2626] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="bk-postcode" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Luton / Beds Postcode *
                  </label>
                  <input
                    id="bk-postcode"
                    type="text"
                    required
                    maxLength={16}
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                    placeholder="e.g. LU2 7AB"
                    className="w-full min-h-[46px] rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase text-slate-950 focus:border-[#DC2626] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bk-address" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  House Number &amp; Street (Optional)
                </label>
                <input
                  id="bk-address"
                  type="text"
                  maxLength={180}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="e.g. 42 Old Bedford Road, Luton"
                  className="w-full min-h-[46px] rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-[#DC2626] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="bk-notes" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Boiler Make / Fault Code / Job Notes
                </label>
                <textarea
                  id="bk-notes"
                  rows={4}
                  maxLength={1200}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us your boiler brand (e.g. Worcester Bosch, Baxi, Vaillant), any error code on the display, parking notes, or landlord CP12 details..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-[#DC2626] focus:outline-none"
                />
              </div>
            </div>

            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5 min-w-0">
              <h3 className="text-base font-bold text-slate-950 pb-3 border-b border-slate-200">
                Review &amp; Confirm
              </h3>
              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Service</dt>
                  <dd className="font-semibold text-slate-950">{selectedService.shortTitle}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Selected Slot</dt>
                  <dd className="font-mono text-xs font-semibold text-slate-900">
                    {selectedDate} · {TIME_SLOTS.find((s) => s.id === selectedSlotId)?.label}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Confirming Booking…' : 'Confirm Appointment'}
              </button>

              <p className="text-xs text-slate-500 leading-relaxed">
                By confirming, your job is sent directly to our Gas Safe Luton dispatch portal. You
                can cancel or reschedule free of charge by calling {BRAND.phoneDisplay}.
              </p>
            </aside>
          </form>
        )}

        {/* STEP 3: Confirmed Reference + .ics Calendar + 1-Tap WhatsApp */}
        {step === 3 && confirmed && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden max-w-3xl mx-auto">
            <div className="bg-[#090B0F] text-white p-6 sm:p-8 border-b-4 border-[#DC2626]">
              <div className="flex items-center gap-3 text-[#FACC15] text-sm font-semibold mb-2">
                <CheckCircle2 className="h-5 w-5" />
                Appointment Logged With WK Heating &amp; Plumbing
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Booking Reference:{' '}
                <span className="font-mono text-[#FACC15] tabular-nums">{confirmed.reference}</span>
              </h2>
              <p className="mt-2 text-sm text-slate-300">{confirmed.emailStatus}</p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Customer</dt>
                  <dd className="font-semibold text-slate-950">{confirmed.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Postcode</dt>
                  <dd className="font-mono font-bold text-slate-950">{confirmed.postcode}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Service</dt>
                  <dd className="font-semibold text-slate-950">{confirmed.serviceName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Date &amp; Arrival Window</dt>
                  <dd className="font-mono text-xs font-semibold text-slate-950 mt-0.5">
                    {confirmed.date} · {confirmed.slotLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Direct Engineer Line</dt>
                  <dd className="font-semibold text-slate-950 tabular-nums">
                    {BRAND.phoneDisplay}
                  </dd>
                </div>
              </dl>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => downloadBookingIcs(confirmed)}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#090B0F] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  <CalendarPlus className="h-4 w-4 text-[#FACC15]" />
                  Download .ics Calendar Event
                </button>

                <a
                  href={buildWhatsAppUrl(
                    `Hi WK Heating & Plumbing, I have just booked online.\nRef: ${confirmed.reference}\nService: ${confirmed.serviceName}\nDate/Slot: ${confirmed.date} (${confirmed.slotLabel})\nPostcode: ${confirmed.postcode}\nName: ${confirmed.customerName}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  1-Tap WhatsApp Summary
                </a>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <span>You will receive a Live-ETA notification as soon as our engineer sets off.</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmed(null);
                    setStep(1);
                  }}
                  className="font-semibold text-slate-900 underline underline-offset-4 hover:text-[#DC2626]"
                >
                  Make another booking
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

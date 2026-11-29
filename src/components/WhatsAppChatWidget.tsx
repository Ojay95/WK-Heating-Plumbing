import React, { useEffect, useRef, useState } from 'react';
import { Phone, Send, X } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../data/wkData.ts';

interface WhatsAppChatWidgetProps {
  hidden?: boolean;
}

const QUICK_TOPICS = [
  {
    label: 'Emergency Boiler Repair',
    message:
      'Hi Waseem, I have an urgent boiler issue and need a Gas Safe engineer as soon as possible.',
  },
  {
    label: 'New Boiler Quote',
    message: 'Hi Waseem, I would like a quote for a new boiler installation.',
  },
  {
    label: 'Boiler Service / CP12',
    message: 'Hi Waseem, I would like to book an annual boiler service / Landlord CP12 certificate.',
  },
  {
    label: 'Leak or Plumbing Issue',
    message: 'Hi Waseem, I need help with a plumbing / radiator / cylinder issue.',
  },
] as const;

const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.353.615 4.651 1.784 6.676L2.55 29.45l6.942-1.82A13.27 13.27 0 0 0 16.004 29.333C23.368 29.333 29.333 23.36 29.333 16S23.368 2.667 16.004 2.667Zm0 24.444a11.08 11.08 0 0 1-5.654-1.55l-.405-.24-4.12 1.08 1.1-4.017-.264-.42a11.066 11.066 0 0 1-1.7-5.964c0-6.122 4.982-11.104 11.104-11.104 2.966 0 5.754 1.155 7.85 3.252a11.032 11.032 0 0 1 3.253 7.852c0 6.122-4.982 11.111-11.164 11.111Zm6.091-8.323c-.334-.167-1.976-.975-2.282-1.086-.306-.111-.528-.167-.751.167-.222.334-.862 1.086-1.057 1.309-.195.222-.39.25-.723.083-.334-.167-1.41-.52-2.685-1.656-.993-.886-1.663-1.98-1.858-2.314-.195-.334-.021-.514.146-.681.15-.15.334-.39.501-.584.167-.195.222-.334.334-.557.111-.222.055-.417-.028-.584-.083-.167-.751-1.81-.03-2.478-.25-.606-.515-.524-.751-.534l-.64-.011c-.222 0-.584.083-.89.417-.306.334-1.168 1.142-1.168 2.784s1.196 3.23 1.363 3.452c.167.222 2.354 3.595 5.702 5.041.797.344 1.419.55 1.904.703.8.254 1.528.218 2.104.132.642-.096 1.976-.808 2.254-1.587.278-.78.278-1.448.195-1.587-.083-.139-.306-.222-.64-.39Z" />
  </svg>
);

export const WhatsAppChatWidget: React.FC<WhatsAppChatWidgetProps> = ({ hidden = false }) => {
  const [open, setOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>(QUICK_TOPICS[0].label);
  const [postcode, setPostcode] = useState('');
  const [message, setMessage] = useState<string>(QUICK_TOPICS[0].message);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  if (hidden) return null;

  const trimmedMessage = message.trim() || 'Hi Waseem, I need help with a heating or plumbing job.';
  const cleanPostcode = postcode.trim().toUpperCase();
  const fullWhatsAppText = cleanPostcode
    ? `${trimmedMessage}\nPostcode: ${cleanPostcode}`
    : trimmedMessage;
  const whatsappHref = buildWhatsAppUrl(fullWhatsAppText);

  const handleSelectTopic = (label: string, presetMessage: string) => {
    setSelectedTopic(label);
    setMessage(presetMessage);
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3"
    >
      {/* Expandable Instant WhatsApp Chat Card */}
      {open && (
        <section
          aria-label="WhatsApp Instant Chat"
          className="w-[calc(100vw-2rem)] sm:w-[360px] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        >
          {/* Dark Obsidian Header matching WK Brand */}
          <div className="bg-[#090B0F] px-4 py-3.5 text-white flex items-center justify-between gap-3 border-b-2 border-[#25D366]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-lg border border-white/25 bg-[#11141B] flex items-center justify-center shrink-0">
                <span className="font-serif text-base font-extrabold tracking-tight text-[#DC2626]">
                  WK
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{BRAND.name}</p>
                <p className="text-[11px] text-slate-300 truncate flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#25D366] shrink-0" />
                  Instant WhatsApp · {BRAND.phoneDisplay}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp chat"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-[#F8FAFC] space-y-3.5">
            {/* Greeting Message */}
            <div className="rounded-xl rounded-tl-sm bg-white border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed shadow-xs">
              <p className="font-semibold text-slate-900 mb-0.5">Chat directly with Waseem</p>
              Need an urgent boiler repair, quote, or plumbing check in Luton &amp; Bedfordshire?
              Pick a topic below or write your message to chat straight on WhatsApp.
            </div>

            {/* Quick Topic Starters */}
            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_TOPICS.map((topic) => {
                const active = selectedTopic === topic.label;
                return (
                  <button
                    key={topic.label}
                    type="button"
                    onClick={() => handleSelectTopic(topic.label, topic.message)}
                    className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-semibold leading-snug transition-colors ${
                      active
                        ? 'bg-[#090B0F] border-[#090B0F] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {topic.label}
                  </button>
                );
              })}
            </div>

            {/* Optional Postcode + Editable Message */}
            <div className="space-y-2">
              <input
                type="text"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
                maxLength={16}
                placeholder="Your postcode (optional, e.g. LU1 2AA)"
                aria-label="Your postcode"
                className="w-full min-h-[38px] rounded-lg bg-white border border-slate-300 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#090B0F] focus:outline-none font-mono uppercase"
              />
              <textarea
                rows={3}
                maxLength={500}
                value={message}
                onChange={(e) => {
                  setSelectedTopic('');
                  setMessage(e.target.value);
                }}
                placeholder="Tell us your boiler fault, postcode, or question..."
                aria-label="WhatsApp message"
                className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#090B0F] focus:outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Direct Launch Button */}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white transition-colors shadow-sm"
            >
              <WhatsAppGlyph className="h-4 w-4 shrink-0" />
              Start WhatsApp Chat
              <Send className="h-3.5 w-3.5 shrink-0 opacity-90" />
            </a>

            {/* Emergency Phone Alternative */}
            <div className="pt-1 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
              <span>Gas leak or urgent breakdown?</span>
              <a
                href={BRAND.phoneHref}
                className="inline-flex items-center gap-1 font-semibold text-[#DC2626] hover:underline tabular-nums"
              >
                <Phone className="h-3 w-3" />
                {BRAND.phoneDisplay}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close WhatsApp instant chat' : 'Open WhatsApp instant chat'}
        className="group min-h-[52px] inline-flex items-center gap-2.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white px-4 sm:px-5 py-3 shadow-lg shadow-black/25 border border-white/15 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
      >
        {open ? (
          <X className="h-5 w-5 shrink-0" />
        ) : (
          <WhatsAppGlyph className="h-5 w-5 shrink-0" />
        )}
        <span className="hidden sm:inline text-sm font-semibold tracking-tight whitespace-nowrap">
          {open ? 'Close Chat' : 'WhatsApp Chat'}
        </span>
      </button>
    </div>
  );
};

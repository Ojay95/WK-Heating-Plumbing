import React, { useEffect, useState } from 'react';
import { CalendarCheck, Menu, Phone, Shield, X } from 'lucide-react';
import { BRAND } from '../data/wkData.ts';
import { WKLogo } from './BrandMark.tsx';

export type AppRoute = '/' | '/services' | '/work' | '/coverage' | '/booking';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, query?: string) => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'Home', route: '/' },
  { label: 'Services', route: '/services' },
  { label: 'Our Work', route: '/work' },
  { label: 'Coverage & FAQs', route: '/coverage' },
];

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate, onOpenAdmin }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [currentRoute]);

  const handleLinkClick = (e: React.MouseEvent, route: AppRoute) => {
    e.preventDefault();
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#090B0F]/95 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-6">
        {/* Left: Official WK Heating & Plumbing Logo */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DC2626] rounded shrink-0"
          aria-label="WK Heating & Plumbing Home"
        >
          <WKLogo compact />
        </a>

        {/* Center: Desktop Navigation Links (lg+) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => handleLinkClick(e, item.route)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-[#DC2626]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Desktop Actions (lg+) */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <a
            href={BRAND.phoneHref}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#FACC15] transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="h-4 w-4 text-[#DC2626]" />
            {BRAND.phoneDisplay}
          </a>

          <a
            href="/booking"
            onClick={(e) => handleLinkClick(e, '/booking')}
            className="inline-flex items-center justify-center rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0"
          >
            Book Online
          </a>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:border-white/30 transition-colors whitespace-nowrap shrink-0"
            title="Engineer Dispatch Portal"
          >
            <Shield className="h-3.5 w-3.5 text-slate-400" />
            Engineer Portal
          </button>
        </div>

        {/* Mobile (< 1024px): Strictly ONLY the clean menu icon on the right */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10 transition-colors shrink-0"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Slide-Down Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#090B0F]">
          <div className="mx-auto max-w-7xl px-4 py-5 space-y-2">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = currentRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={item.route}
                    onClick={(e) => handleLinkClick(e, item.route)}
                    className={`min-h-[44px] flex items-center rounded-lg px-3.5 text-base font-medium transition-colors ${
                      active
                        ? 'bg-white/10 text-white'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="pt-4 mt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={BRAND.phoneHref}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 transition-colors tabular-nums"
              >
                <Phone className="h-4 w-4 text-[#DC2626]" />
                Call {BRAND.phoneDisplay}
              </a>

              <a
                href="/booking"
                onClick={(e) => handleLinkClick(e, '/booking')}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
              >
                <CalendarCheck className="h-4 w-4" />
                Book Online
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#11141B] px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              <Shield className="h-4 w-4 text-slate-400" />
              Engineer Portal (Staff Dispatch)
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

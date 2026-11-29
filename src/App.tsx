import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Header, type AppRoute } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { EngineerPortalModal } from './components/EngineerPortalModal.tsx';
import { WhatsAppChatWidget } from './components/WhatsAppChatWidget.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { WorkPage } from './pages/WorkPage.tsx';
import { CoveragePage } from './pages/CoveragePage.tsx';
import { BookingPage, type BookingPrefill } from './pages/BookingPage.tsx';
import type { EstimateInput, ServiceId } from './data/wkData.ts';

function parseRouteFromPath(pathname: string): { route: AppRoute; openAdmin: boolean } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin') return { route: '/', openAdmin: true };
  if (clean === '/services') return { route: '/services', openAdmin: false };
  if (clean === '/work') return { route: '/work', openAdmin: false };
  if (clean === '/coverage') return { route: '/coverage', openAdmin: false };
  if (clean === '/booking') return { route: '/booking', openAdmin: false };
  return { route: '/', openAdmin: false };
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'WK Heating & Plumbing | Rapid Boiler Repair & Gas Safe Engineers in Luton',
  '/services': 'Boiler Repairs, Installations & CP12 Services | WK Heating & Plumbing Luton',
  '/work': 'Recent Luton Boiler Work & 5.0-Star Reviews | WK Heating & Plumbing',
  '/coverage': 'Luton & Bedfordshire Coverage Map & FAQs | WK Heating & Plumbing',
  '/booking': 'Book a Gas Safe Engineer Online 24/7 | WK Heating & Plumbing Luton',
};

export default function App() {
  const initial = parseRouteFromPath(window.location.pathname);
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(initial.route);
  const [adminOpen, setAdminOpen] = useState<boolean>(initial.openAdmin);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | undefined>(undefined);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname);
      setCurrentRoute(parsed.route);
      if (parsed.openAdmin) {
        setAdminOpen(true);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Listen to Demo Key Google Maps quota events
  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Sync document title per SPA route
  useEffect(() => {
    document.title = ROUTE_TITLES[currentRoute];
  }, [currentRoute]);

  const navigate = useCallback((route: AppRoute, query?: string) => {
    const targetUrl = query ? `${route}?${query}` : route;
    window.history.pushState({}, '', targetUrl);
    setCurrentRoute(route);
    if (route !== '/booking') {
      setBookingPrefill(undefined);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBookWithEstimate = useCallback(
    (params: {
      serviceId: ServiceId;
      urgency: EstimateInput['urgency'];
      estimatedMin: number;
      estimatedMax: number;
      propertySummary: string;
    }) => {
      setBookingPrefill(params);
      const search = new URLSearchParams({
        service: params.serviceId,
        urgency: params.urgency,
        min: String(params.estimatedMin),
        max: String(params.estimatedMax),
        summary: params.propertySummary,
      }).toString();
      navigate('/booking', search);
    },
    [navigate]
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Header
          currentRoute={currentRoute}
          onNavigate={navigate}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <main className="flex-1">
          {currentRoute === '/' && (
            <HomePage onNavigate={navigate} onBookWithEstimate={handleBookWithEstimate} />
          )}
          {currentRoute === '/services' && (
            <ServicesPage onNavigate={navigate} onBookWithEstimate={handleBookWithEstimate} />
          )}
          {currentRoute === '/work' && <WorkPage onNavigate={navigate} />}
          {currentRoute === '/coverage' && (
            <CoveragePage onNavigate={navigate} quotaExceeded={mapsQuotaExceeded} />
          )}
          {currentRoute === '/booking' && <BookingPage prefill={bookingPrefill} />}
        </main>

        <Footer onNavigate={navigate} onOpenAdmin={() => setAdminOpen(true)} />

        <EngineerPortalModal
          open={adminOpen}
          onClose={() => {
            setAdminOpen(false);
            if (window.location.pathname === '/admin') {
              window.history.replaceState({}, '', '/');
            }
          }}
        />

        <WhatsAppChatWidget hidden={adminOpen} />
      </div>
    </ErrorBoundary>
  );
}

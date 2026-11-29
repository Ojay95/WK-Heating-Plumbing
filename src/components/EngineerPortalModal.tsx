import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  Phone,
  Plus,
  Search,
  Send,
  Shield,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  isAuthorisedEngineerUser,
  OperationType,
} from '../lib/firebase.ts';
import {
  BRAND,
  buildWhatsAppUrl,
  type BookingRecord,
  type BookingStatus,
} from '../data/wkData.ts';
import {
  exportBookingsToCsv,
  exportBookingsToExcel,
  formatBookingStatusLabel,
} from '../lib/exportBookings.ts';

interface EngineerPortalModalProps {
  open: boolean;
  onClose: () => void;
}

type QueueTab = 'all' | 'emergency' | 'pending' | 'confirmed' | 'dispatched' | 'completed';
type OriginMode = 'base' | 'gps' | 'postcode';

interface EtaCalculationResult {
  etaMinutes: number;
  distanceText: string;
  durationText: string;
  originLabel: string;
  destinationLabel: string;
  source: string;
}

function formatArrivalClock(minutesFromNow: number): string {
  const arrival = new Date(Date.now() + minutesFromNow * 60 * 1000);
  return arrival.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function buildCustomerWhatsAppHref(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length >= 10) {
    return `https://wa.me/44${digits.slice(1)}?text=${encodeURIComponent(text)}`;
  }
  if (digits.startsWith('44') && digits.length >= 11) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  return buildWhatsAppUrl(text);
}

function getBookingSortMs(booking: BookingRecord): number {
  const ts = booking.createdAt as
    | { toMillis?: () => number; seconds?: number; nanoseconds?: number }
    | string
    | number
    | null
    | undefined;
  if (ts && typeof ts === 'object') {
    if (typeof ts.toMillis === 'function') return ts.toMillis();
    if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  }
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  if (typeof ts === 'string') {
    const parsed = Date.parse(ts);
    if (!Number.isNaN(parsed)) return parsed;
  }
  // Fallback to timestamp embedded in booking id (bk_<epochMs>_...) or booking date
  const idMatch = /^bk_(\d{10,15})_/.exec(booking.id);
  if (idMatch) return Number(idMatch[1]);
  const dateParsed = Date.parse(booking.date);
  return Number.isNaN(dateParsed) ? 0 : dateParsed;
}

function logPortalFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string
): string {
  const rawMessage = error instanceof Error ? error.message : String(error);
  console.error(
    'Firestore Error: ',
    JSON.stringify({
      error: rawMessage,
      operationType,
      path,
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
      },
    })
  );
  if (rawMessage.toLowerCase().includes('permission')) {
    return 'Firestore permission denied. Please make sure you are signed in with an authorised engineer Google account and refresh the page.';
  }
  return `Could not sync with Firestore (${rawMessage}). Please try again.`;
}

export const EngineerPortalModal: React.FC<EngineerPortalModalProps> = ({ open, onClose }) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Live Firestore bookings queue
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [activeTab, setActiveTab] = useState<QueueTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);
  const [exportingExcel, setExportingExcel] = useState(false);

  // Delete Booking Confirmation Modal state
  const [deleteTarget, setDeleteTarget] = useState<BookingRecord | null>(null);
  const [deletingBooking, setDeletingBooking] = useState(false);

  // Live-ETA Dispatch Modal state
  const [dispatchBooking, setDispatchBooking] = useState<BookingRecord | null>(null);
  const [originMode, setOriginMode] = useState<OriginMode>('base');
  const [vanPostcode, setVanPostcode] = useState('');
  const [vanCoords, setVanCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'requesting' | 'locked' | 'error'>('idle');
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const gpsCancelRef = useRef(false);

  const [etaMinutes, setEtaMinutes] = useState<number>(30);
  const [etaCalc, setEtaCalc] = useState<EtaCalculationResult | null>(null);
  const [etaCalculating, setEtaCalculating] = useState(false);
  const [etaError, setEtaError] = useState<string | null>(null);
  const [engineerNote, setEngineerNote] = useState('');
  const [dispatchActionMode, setDispatchActionMode] = useState<'dispatched' | 'confirmed'>(
    'dispatched'
  );
  const [dispatchSending, setDispatchSending] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAuthorised = useMemo(() => isAuthorisedEngineerUser(user), [user]);

  // Subscribe to all Firestore bookings when modal is open AND user is verified authorised engineer
  useEffect(() => {
    if (!open || !authReady || !isAuthorised) {
      setBookings([]);
      setPortalError(null);
      return;
    }
    setLoadingQueue(true);
    setPortalError(null);
    const unsub = onSnapshot(
      collection(db, 'bookings'),
      (snap) => {
        const list: BookingRecord[] = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<BookingRecord, 'id'>),
          }))
          .sort((a, b) => getBookingSortMs(b) - getBookingSortMs(a));
        setBookings(list);
        setLoadingQueue(false);
        setPortalError(null);
      },
      (err) => {
        setLoadingQueue(false);
        setPortalError(logPortalFirestoreError(err, OperationType.LIST, 'bookings'));
      }
    );
    return () => unsub();
  }, [open, authReady, isAuthorised]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setDispatchBooking(null);
    setDeleteTarget(null);
    setStatusFeedback(null);
  };

  // Filtered bookings by tab & search
  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (activeTab === 'emergency' && !b.isUrgent) return false;
      if (
        activeTab !== 'all' &&
        activeTab !== 'emergency' &&
        b.status !== activeTab
      ) {
        return false;
      }
      if (!q) return true;
      return (
        b.reference.toLowerCase().includes(q) ||
        b.postcode.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q)
      );
    });
  }, [bookings, activeTab, searchQuery]);

  const counts = useMemo(
    () => ({
      all: bookings.length,
      emergency: bookings.filter((b) => b.isUrgent && b.status !== 'completed').length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      dispatched: bookings.filter((b) => b.status === 'dispatched').length,
      completed: bookings.filter((b) => b.status === 'completed').length,
    }),
    [bookings]
  );

  // Sync slotLock status when booking moves to/from completed or cancelled
  const syncSlotLockStatus = async (
    booking: BookingRecord,
    nextStatus: 'booked' | 'completed' | 'cancelled'
  ) => {
    const slotLockId =
      booking.slotId === 'urgent'
        ? `${booking.date}__urgent__${booking.id}`
        : `${booking.date}__${booking.slotId}`;
    try {
      await updateDoc(doc(db, 'slotLocks', slotLockId), { status: nextStatus });
    } catch {
      // Non-fatal if slotLock was already removed or uses a different key
    }
  };

  const handleQuickStatusUpdate = async (booking: BookingRecord, nextStatus: BookingStatus) => {
    if (booking.status === nextStatus || updatingBookingId === booking.id) return;
    const previousStatus = booking.status;
    setPortalError(null);
    setUpdatingBookingId(booking.id);

    // Immediate live optimistic update so status, dropdown, and filter counts react instantly
    setBookings((prev) =>
      prev.map((item) => (item.id === booking.id ? { ...item, status: nextStatus } : item))
    );

    try {
      await updateDoc(doc(db, 'bookings', booking.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      if (nextStatus === 'completed' || nextStatus === 'cancelled') {
        await syncSlotLockStatus(booking, nextStatus);
      } else if (previousStatus === 'completed' || previousStatus === 'cancelled') {
        await syncSlotLockStatus(booking, 'booked');
      }
      setStatusFeedback(
        `Saved ${booking.reference} as ${formatBookingStatusLabel(nextStatus)}.`
      );
    } catch (err) {
      // Revert optimistic state if Firestore rejected the update
      setBookings((prev) =>
        prev.map((item) => (item.id === booking.id ? { ...item, status: previousStatus } : item))
      );
      setPortalError(
        logPortalFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`)
      );
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const handleConfirmDeleteBooking = async () => {
    if (!deleteTarget || deletingBooking) return;
    const target = deleteTarget;
    setDeletingBooking(true);
    setPortalError(null);

    try {
      await deleteDoc(doc(db, 'bookings', target.id));

      // Also remove the associated slotLock so the arrival window opens back up
      const slotLockId =
        target.slotId === 'urgent'
          ? `${target.date}__urgent__${target.id}`
          : `${target.date}__${target.slotId}`;
      try {
        await deleteDoc(doc(db, 'slotLocks', slotLockId));
      } catch {
        // Non-fatal if the slotLock was already removed or does not exist
      }

      setBookings((prev) => prev.filter((item) => item.id !== target.id));
      if (dispatchBooking?.id === target.id) {
        setDispatchBooking(null);
      }
      setDeleteTarget(null);
      setStatusFeedback(`Deleted booking ${target.reference} (${target.customerName}).`);
    } catch (err) {
      setPortalError(
        logPortalFirestoreError(err, OperationType.DELETE, `bookings/${target.id}`)
      );
      setDeleteTarget(null);
    } finally {
      setDeletingBooking(false);
    }
  };

  const handleExportCsv = () => {
    if (bookings.length === 0) return;
    exportBookingsToCsv(bookings);
    setStatusFeedback(`Exported all ${bookings.length} bookings to CSV.`);
  };

  const handleExportExcel = async () => {
    if (bookings.length === 0 || exportingExcel) return;
    setExportingExcel(true);
    try {
      await exportBookingsToExcel(bookings);
      setStatusFeedback(`Exported all ${bookings.length} bookings to Excel (.xlsx).`);
    } catch {
      setStatusFeedback('Could not generate Excel file. Please try Export CSV instead.');
    } finally {
      setExportingExcel(false);
    }
  };

  // Open Live-ETA Dispatch Modal
  const openDispatchModal = (booking: BookingRecord) => {
    setDispatchBooking(booking);
    setOriginMode('base');
    setVanPostcode('');
    setVanCoords(null);
    setGpsStatus('idle');
    setGpsMessage(null);
    gpsCancelRef.current = false;
    setEtaMinutes(booking.etaMinutes || 30);
    setEtaCalc(null);
    setEtaError(null);
    setEngineerNote(booking.engineerNote || '');
    setDispatchActionMode('dispatched');
    void runEtaCalculation(booking, 'base');
  };

  const runEtaCalculation = async (
    targetBooking: BookingRecord,
    mode: OriginMode,
    overrideCoords?: { lat: number; lng: number } | null,
    overridePostcode?: string
  ) => {
    if (!auth.currentUser) return;
    setEtaError(null);

    if (mode === 'postcode') {
      const cleaned = (overridePostcode ?? vanPostcode).trim();
      if (cleaned.length < 2) {
        setEtaError('Please enter at least 2 characters for your van postcode or town (e.g. LU2 or Dunstable).');
        return;
      }
    }

    if (mode === 'gps') {
      const coords = overrideCoords ?? vanCoords;
      if (!coords) {
        setEtaError('Waiting for Van GPS lock before calculating route.');
        return;
      }
    }

    setEtaCalculating(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const coords = overrideCoords ?? vanCoords;
      const res = await fetch('/api/bookings/dispatch-notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'calculate-eta',
          originType: mode,
          originLat: mode === 'gps' ? coords?.lat : undefined,
          originLng: mode === 'gps' ? coords?.lng : undefined,
          originPostcode: mode === 'postcode' ? (overridePostcode ?? vanPostcode).trim() : undefined,
          destinationPostcode: targetBooking.postcode,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setEtaError(json?.error || 'Could not compute route ETA. You can still set ETA manually below.');
        return;
      }
      setEtaCalc({
        etaMinutes: json.etaMinutes,
        distanceText: json.distanceText,
        durationText: json.durationText,
        originLabel: json.originLabel,
        destinationLabel: json.destinationLabel,
        source: json.source,
      });
      setEtaMinutes(json.etaMinutes);
    } catch {
      setEtaError('Network error calculating route ETA. Use quick ETA buttons below.');
    } finally {
      setEtaCalculating(false);
    }
  };

  // My Van GPS handler: checks navigator.permissions upfront + cancelable status banner
  const handleSelectGpsOrigin = async () => {
    if (!dispatchBooking) return;
    setOriginMode('gps');
    setEtaError(null);
    setGpsMessage(null);
    gpsCancelRef.current = false;

    if (!('geolocation' in navigator)) {
      setGpsStatus('error');
      setGpsMessage('GPS geolocation is not supported by this browser. Use Van Postcode instead.');
      return;
    }

    // Check navigator.permissions upfront so blocked access responds immediately
    if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
      try {
        const perm = await navigator.permissions.query({
          name: 'geolocation' as PermissionName,
        });
        if (perm.state === 'denied') {
          setGpsStatus('error');
          setGpsMessage(
            'Location permission is blocked in your browser settings. Switch to Van Postcode / Town or allow location access.'
          );
          return;
        }
      } catch {
        // Proceed to getCurrentPosition if permissions API is unsupported for geolocation
      }
    }

    setGpsStatus('requesting');
    setGpsMessage('Requesting GPS location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (gpsCancelRef.current) return;
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setVanCoords(coords);
        setGpsStatus('locked');
        setGpsMessage(null);
        void runEtaCalculation(dispatchBooking, 'gps', coords);
      },
      (geoErr) => {
        if (gpsCancelRef.current) return;
        setGpsStatus('error');
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setGpsMessage('GPS access was denied. Use Van Postcode / Town instead.');
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setGpsMessage('GPS timed out indoors. Switch to Van Postcode / Town for instant ETA.');
        } else {
          setGpsMessage('Unable to acquire GPS fix. Switch to Van Postcode / Town.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleCancelGpsToPostcode = () => {
    gpsCancelRef.current = true;
    setGpsStatus('idle');
    setGpsMessage(null);
    setOriginMode('postcode');
  };

  const handleDispatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchBooking || !auth.currentUser) return;
    setDispatchSending(true);
    setEtaError(null);

    const safeEta = Math.min(360, Math.max(5, Math.round(etaMinutes)));
    const arrivalClock = formatArrivalClock(safeEta);
    const etaWindow = `Approx. ${arrivalClock} (~${safeEta} mins)`;
    const originSummary =
      etaCalc?.originLabel ||
      (originMode === 'base'
        ? 'Luton Base (LU1)'
        : originMode === 'gps' && vanCoords
          ? `Van GPS (${vanCoords.lat.toFixed(4)}, ${vanCoords.lng.toFixed(4)})`
          : vanPostcode.trim() || 'Luton Base (LU1)');

    const updatePayload: Record<string, unknown> = {
      status: dispatchActionMode,
      etaMinutes: safeEta,
      etaWindow: etaWindow.slice(0, 64),
      etaOrigin: originSummary.slice(0, 140),
      etaDistanceText: (etaCalc?.distanceText || 'Local Luton route').slice(0, 64),
      engineerNote: engineerNote.trim().slice(0, 600),
      dispatchedAt: new Date().toISOString().slice(0, 40),
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(doc(db, 'bookings', dispatchBooking.id), updatePayload);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === dispatchBooking.id
            ? {
                ...item,
                status: dispatchActionMode,
                etaMinutes: safeEta,
                etaWindow: etaWindow.slice(0, 64),
                etaOrigin: originSummary.slice(0, 140),
                etaDistanceText: (etaCalc?.distanceText || 'Local Luton route').slice(0, 64),
                engineerNote: engineerNote.trim().slice(0, 600),
                dispatchedAt: String(updatePayload.dispatchedAt),
              }
            : item
        )
      );
    } catch (err) {
      setDispatchSending(false);
      setEtaError(
        logPortalFirestoreError(err, OperationType.UPDATE, `bookings/${dispatchBooking.id}`)
      );
      return;
    }

    // Call authenticated /api/bookings/dispatch-notify to send Live-ETA HTML email
    let mailNote = 'Live ETA saved to Firestore';
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/bookings/dispatch-notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'dispatch',
          reference: dispatchBooking.reference,
          serviceName: dispatchBooking.serviceName,
          customerName: dispatchBooking.customerName,
          email: dispatchBooking.email,
          postcode: dispatchBooking.postcode,
          status: dispatchActionMode,
          etaMinutes: safeEta,
          etaWindow,
          etaDistanceText: etaCalc?.distanceText || '',
          engineerNote: engineerNote.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json?.notification?.sent) {
        mailNote = `Live-ETA email sent to ${dispatchBooking.email} (~${safeEta} mins)`;
      } else if (res.ok) {
        mailNote = `Dispatch updated (~${safeEta} mins). Ready for 1-tap WhatsApp ETA.`;
      }
    } catch {
      mailNote = `Dispatch saved (~${safeEta} mins).`;
    }

    setStatusFeedback(`${dispatchBooking.reference}: ${mailNote}`);
    setDispatchSending(false);
    setDispatchBooking(null);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="WK Engineer Dispatch Portal"
    >
      <div className="w-full max-w-5xl bg-[#090B0F] text-white border border-white/15 rounded-2xl overflow-hidden my-4 shadow-2xl">
        {/* Top Portal Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#11141B] border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-[#DC2626] flex items-center justify-center shrink-0">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                WK Engineer Dispatch Portal
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {user?.email ? `Signed in: ${user.email}` : 'Protected Firebase Engineer Console'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Engineer Portal"
              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate: Not Signed In */}
        {!authReady ? (
          <div className="p-12 text-center text-slate-400 text-sm">Checking engineer session…</div>
        ) : !user ? (
          <div className="p-8 sm:p-12 text-center max-w-md mx-auto">
            <div className="mx-auto mb-5 h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#DC2626]">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Authorised Engineer Sign-In</h3>
            <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
              Sign in with your authorised Google account to view live Luton bookings, calculate
              route ETAs, and dispatch customer arrival alerts.
            </p>
            {authError && (
              <p className="mt-4 rounded-lg bg-red-500/15 border border-red-500/30 p-3 text-xs text-red-200">
                {authError}
              </p>
            )}
            <button
              type="button"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
              className="mt-6 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60 transition-colors"
            >
              {signingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Opening Google Sign-In…
                </>
              ) : (
                'Sign in with Google'
              )}
            </button>
          </div>
        ) : !isAuthorised ? (
          /* Auth Gate: Signed In, Not Allowlisted */
          <div className="p-8 sm:p-12 text-center max-w-lg mx-auto">
            <div className="mx-auto mb-5 h-12 w-12 rounded-xl bg-red-500/15 text-[#DC2626] flex items-center justify-center">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Account Not Authorised</h3>
            <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
              <span className="font-mono text-white">{user.email}</span> is not on the WK Heating
              &amp; Plumbing engineer allowlist. Customer booking PII is strictly protected by
              Firestore Security Rules.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-6 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" />
              Sign Out &amp; Switch Account
            </button>
          </div>
        ) : (
          /* Authorised Engineer Dispatch Queue */
          <div className="p-4 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            {portalError && (
              <div
                role="alert"
                className="rounded-lg bg-red-500/15 border border-red-500/40 px-4 py-3 text-xs sm:text-sm text-red-200 flex items-center justify-between gap-3"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                  {portalError}
                </span>
                <button
                  type="button"
                  onClick={() => setPortalError(null)}
                  className="text-xs underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {statusFeedback && (
              <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-4 py-3 text-xs sm:text-sm text-emerald-200 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {statusFeedback}
                </span>
                <button
                  type="button"
                  onClick={() => setStatusFeedback(null)}
                  className="text-xs underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Tabs, Search & Export Controls */}
            <div className="space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'All', count: counts.all },
                      { id: 'pending', label: 'New', count: counts.pending },
                      { id: 'confirmed', label: 'Confirmed', count: counts.confirmed },
                      { id: 'dispatched', label: 'Dispatched', count: counts.dispatched },
                      { id: 'completed', label: 'Completed', count: counts.completed },
                      { id: 'emergency', label: 'Emergency', count: counts.emergency },
                    ] as const
                  ).map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                          active
                            ? tab.id === 'emergency'
                              ? 'bg-[#DC2626] text-white'
                              : 'bg-white text-[#090B0F]'
                            : 'bg-[#11141B] border border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {tab.label} ({tab.count})
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={bookings.length === 0}
                    onClick={handleExportCsv}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#11141B] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5 text-[#FACC15]" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    disabled={bookings.length === 0 || exportingExcel}
                    onClick={() => void handleExportExcel()}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    {exportingExcel ? 'Exporting…' : 'Export Excel'}
                  </button>
                </div>
              </div>

              <div className="relative w-full sm:max-w-sm">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ref, postcode, name, phone…"
                  className="w-full min-h-[40px] rounded-lg bg-[#11141B] border border-white/15 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#DC2626] focus:outline-none"
                />
              </div>
            </div>

            {/* Bookings List */}
            {loadingQueue ? (
              <div className="py-16 text-center text-sm text-slate-400">
                Loading live Firestore job queue…
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="py-14 text-center rounded-xl border border-white/10 bg-[#11141B] px-6">
                <p className="text-base font-semibold text-white">No bookings match this filter</p>
                <p className="mt-1.5 text-xs text-slate-400">
                  New customer appointments from /booking appear here in real time.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBookings.map((booking) => {
                  const cleanTel = booking.phone.replace(/[^+\d]/g, '');
                  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${booking.postcode}, UK`
                  )}`;
                  const waEtaText = `Hi ${booking.customerName}, this is WK Heating & Plumbing (${booking.reference}). Your Gas Safe engineer is on the way to ${booking.postcode}${
                    booking.etaMinutes ? ` — ETA approx. ${booking.etaMinutes} mins` : ''
                  }. Call ${BRAND.phoneDisplay} if needed.`;

                  return (
                    <article
                      key={booking.id}
                      className="rounded-xl bg-[#11141B] border border-white/10 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                            <span className="font-mono font-bold text-[#FACC15] tabular-nums">
                              {booking.reference}
                            </span>
                            <span className="text-slate-500">·</span>
                            <span
                              className={`font-semibold uppercase tracking-wide ${
                                booking.status === 'completed'
                                  ? 'text-emerald-400'
                                  : booking.status === 'dispatched'
                                    ? 'text-[#DC2626]'
                                    : booking.status === 'confirmed'
                                      ? 'text-sky-400'
                                      : 'text-[#FACC15]'
                              }`}
                            >
                              {formatBookingStatusLabel(booking.status)}
                            </span>
                            {booking.isUrgent && (
                              <>
                                <span className="text-slate-500">·</span>
                                <span className="inline-flex items-center gap-1 font-bold text-[#DC2626]">
                                  <Zap className="h-3.5 w-3.5" />
                                  URGENT 2HR
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-1.5 text-base font-bold text-white">
                            {booking.customerName} —{' '}
                            <span className="font-mono text-slate-200">{booking.postcode}</span>
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                            {booking.serviceName} ·{' '}
                            <span className="font-mono text-xs text-slate-400">
                              {booking.date} ({booking.slotLabel})
                            </span>
                          </p>
                          {booking.notes && (
                            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                              Notes: {booking.notes}
                            </p>
                          )}
                          {booking.etaMinutes && (
                            <p className="mt-2 text-xs text-emerald-300 font-medium">
                              Live ETA set: ~{booking.etaMinutes} mins ({booking.etaWindow}) from{' '}
                              {booking.etaOrigin}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                          {/* Compact Click-to-Open Job Status Dropdown Box */}
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`status-select-${booking.id}`}
                              className="text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                            >
                              Status
                            </label>
                            <div className="relative">
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full ${
                                  booking.status === 'completed'
                                    ? 'bg-emerald-400'
                                    : booking.status === 'dispatched'
                                      ? 'bg-[#DC2626]'
                                      : booking.status === 'confirmed'
                                        ? 'bg-sky-400'
                                        : 'bg-[#FACC15]'
                                }`}
                              />
                              <select
                                id={`status-select-${booking.id}`}
                                aria-label={`Job status for ${booking.reference}`}
                                value={booking.status}
                                disabled={updatingBookingId === booking.id}
                                onChange={(e) =>
                                  void handleQuickStatusUpdate(
                                    booking,
                                    e.target.value as BookingStatus
                                  )
                                }
                                className={`min-h-[36px] appearance-none cursor-pointer rounded-lg border pl-6 pr-8 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#DC2626]/60 ${
                                  booking.status === 'completed'
                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                                    : booking.status === 'dispatched'
                                      ? 'bg-[#DC2626]/15 border-[#DC2626]/50 text-red-100'
                                      : booking.status === 'confirmed'
                                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-200'
                                        : 'bg-[#FACC15]/15 border-[#FACC15]/45 text-[#FACC15]'
                                } ${updatingBookingId === booking.id ? 'opacity-65 cursor-wait' : 'hover:brightness-110'}`}
                              >
                                <option value="pending" className="bg-[#090B0F] text-white">
                                  New
                                </option>
                                <option value="confirmed" className="bg-[#090B0F] text-white">
                                  Confirmed
                                </option>
                                <option value="dispatched" className="bg-[#090B0F] text-white">
                                  Dispatched
                                </option>
                                <option value="completed" className="bg-[#090B0F] text-white">
                                  Completed
                                </option>
                              </select>
                              {updatingBookingId === booking.id ? (
                                <Loader2 className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 animate-spin text-slate-300" />
                              ) : (
                                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-current opacity-80" />
                              )}
                            </div>
                          </div>

                          {booking.estimatedMax > 0 && (
                            <p className="font-mono text-sm font-bold text-white tabular-nums">
                              £{booking.estimatedMin.toLocaleString('en-GB')} – £
                              {booking.estimatedMax.toLocaleString('en-GB')}
                            </p>
                          )}
                          <p className="text-xs text-slate-400">{booking.email}</p>
                        </div>
                      </div>

                      {/* Engineer Action Row */}
                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                        <a
                          href={`tel:${cleanTel}`}
                          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10 tabular-nums"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#DC2626]" />
                          Call {booking.phone}
                        </a>

                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                        >
                          <MapPin className="h-3.5 w-3.5 text-[#FACC15]" />
                          Maps
                          <ExternalLink className="h-3 w-3 opacity-70" />
                        </a>

                        <button
                          type="button"
                          onClick={() => openDispatchModal(booking)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          Confirm &amp; Live ETA
                        </button>

                        <a
                          href={buildCustomerWhatsAppHref(booking.phone, waEtaText)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp ETA
                        </a>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(booking)}
                          aria-label={`Delete booking ${booking.reference}`}
                          className="min-h-[40px] sm:ml-auto inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20 hover:text-red-100 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* CONFIRM ARRIVAL & LIVE-ETA DISPATCH SUB-MODAL */}
      {dispatchBooking && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Arrival & Live-ETA Dispatch"
        >
          <form
            onSubmit={handleDispatchSubmit}
            className="w-full max-w-xl bg-[#11141B] text-white border border-white/15 rounded-2xl overflow-hidden shadow-2xl my-4"
          >
            <div className="px-5 py-4 bg-[#090B0F] border-b border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-xs text-[#FACC15]">{dispatchBooking.reference}</p>
                <h3 className="text-base font-bold text-white truncate">
                  Confirm Arrival &amp; Live-ETA Dispatch
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDispatchBooking(null)}
                aria-label="Close Live-ETA Modal"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Destination Recap */}
              <div className="rounded-lg bg-[#090B0F] border border-white/10 p-3.5 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{dispatchBooking.customerName}</p>
                  <p className="text-xs text-slate-400 truncate">{dispatchBooking.serviceName}</p>
                </div>
                <span className="font-mono text-sm font-bold text-[#FACC15] shrink-0">
                  {dispatchBooking.postcode}
                </span>
              </div>

              {/* Starting Point Selector */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Engineer Starting Point
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      gpsCancelRef.current = true;
                      setGpsStatus('idle');
                      setGpsMessage(null);
                      setOriginMode('base');
                      void runEtaCalculation(dispatchBooking, 'base');
                    }}
                    className={`min-h-[44px] rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      originMode === 'base'
                        ? 'bg-white text-[#090B0F] border-white'
                        : 'bg-[#090B0F] border-white/15 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    Luton Base (LU1)
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleSelectGpsOrigin()}
                    className={`min-h-[44px] rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                      originMode === 'gps'
                        ? 'bg-white text-[#090B0F] border-white'
                        : 'bg-[#090B0F] border-white/15 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5 shrink-0" />
                    My Van GPS
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      gpsCancelRef.current = true;
                      setGpsStatus('idle');
                      setGpsMessage(null);
                      setOriginMode('postcode');
                    }}
                    className={`min-h-[44px] rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      originMode === 'postcode'
                        ? 'bg-white text-[#090B0F] border-white'
                        : 'bg-[#090B0F] border-white/15 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    Van Postcode / Town
                  </button>
                </div>

                {/* My Van GPS Status Banner with "Use Postcode" Cancel Link */}
                {originMode === 'gps' && gpsStatus === 'requesting' && (
                  <div className="mt-3 rounded-lg bg-amber-500/15 border border-amber-400/30 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs text-amber-200">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                      Requesting GPS location...
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelGpsToPostcode}
                      className="font-semibold text-white underline underline-offset-2 shrink-0"
                    >
                      Use Postcode
                    </button>
                  </div>
                )}

                {originMode === 'gps' && gpsStatus === 'locked' && vanCoords && (
                  <div className="mt-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-emerald-200 font-mono tabular-nums">
                    <span>
                      GPS Locked: {vanCoords.lat.toFixed(4)}, {vanCoords.lng.toFixed(4)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleSelectGpsOrigin()}
                      className="font-sans font-semibold underline"
                    >
                      Refresh
                    </button>
                  </div>
                )}

                {originMode === 'gps' && gpsStatus === 'error' && gpsMessage && (
                  <div className="mt-3 rounded-lg bg-red-500/15 border border-red-500/30 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs text-red-200">
                    <span>{gpsMessage}</span>
                    <button
                      type="button"
                      onClick={handleCancelGpsToPostcode}
                      className="font-semibold text-white underline shrink-0"
                    >
                      Use Postcode
                    </button>
                  </div>
                )}

                {/* Van Postcode / Town Input: Enter runs ETA calculation instead of submitting form */}
                {originMode === 'postcode' && (
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={vanPostcode}
                      onChange={(e) => setVanPostcode(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void runEtaCalculation(dispatchBooking, 'postcode', null, vanPostcode);
                        }
                      }}
                      placeholder="Enter van postcode or town (e.g. LU2, Dunstable, AL5)"
                      className="flex-1 min-w-0 min-h-[44px] rounded-lg bg-[#090B0F] border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#DC2626] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={etaCalculating}
                      onClick={() =>
                        void runEtaCalculation(dispatchBooking, 'postcode', null, vanPostcode)
                      }
                      className="min-h-[44px] rounded-lg bg-white/10 border border-white/15 px-4 text-xs font-semibold text-white hover:bg-white/20 shrink-0"
                    >
                      {etaCalculating ? 'Calculating…' : 'Calculate ETA'}
                    </button>
                  </div>
                )}

                {etaError && (
                  <p className="mt-2.5 text-xs text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg px-3 py-2">
                    {etaError}
                  </p>
                )}

                {etaCalc && !etaCalculating && (
                  <div className="mt-3 rounded-lg bg-[#090B0F] border border-white/10 px-3.5 py-2.5 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong className="text-white">{etaCalc.originLabel}</strong> →{' '}
                      <strong className="text-white">{etaCalc.destinationLabel}</strong> (
                      {etaCalc.distanceText})
                    </span>
                    <span className="font-mono text-[11px] text-[#FACC15]">
                      {etaCalc.source === 'google-routes-api'
                        ? 'Google Live Traffic'
                        : 'UK Postcode Estimate'}
                    </span>
                  </div>
                )}
              </div>

              {/* ETA Minutes & Quick Overrides */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Arrival ETA Override
                  </span>
                  <span className="font-mono text-sm font-bold text-[#FACC15] tabular-nums flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />~{etaMinutes} mins (Est.{' '}
                    {formatArrivalClock(etaMinutes)})
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[15, 25, 35, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setEtaMinutes(mins)}
                      className={`min-h-[38px] rounded-lg px-3 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                        etaMinutes === mins
                          ? 'bg-[#DC2626] text-white'
                          : 'bg-[#090B0F] border border-white/15 text-slate-300 hover:border-white/35'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}

                  <div className="inline-flex items-center gap-1 ml-auto">
                    <button
                      type="button"
                      onClick={() => setEtaMinutes((m) => Math.max(5, m - 5))}
                      aria-label="Subtract 5 minutes"
                      className="h-[38px] px-2.5 rounded-lg bg-[#090B0F] border border-white/15 text-slate-200 hover:bg-white/10 inline-flex items-center gap-1 text-xs font-mono"
                    >
                      <Minus className="h-3.5 w-3.5" />5
                    </button>
                    <button
                      type="button"
                      onClick={() => setEtaMinutes((m) => Math.min(360, m + 5))}
                      aria-label="Add 5 minutes"
                      className="h-[38px] px-2.5 rounded-lg bg-[#090B0F] border border-white/15 text-slate-200 hover:bg-white/10 inline-flex items-center gap-1 text-xs font-mono"
                    >
                      <Plus className="h-3.5 w-3.5" />5
                    </button>
                  </div>
                </div>
              </div>

              {/* Dispatch Mode */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDispatchActionMode('dispatched')}
                  className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold ${
                    dispatchActionMode === 'dispatched'
                      ? 'bg-[#DC2626] border-[#DC2626] text-white'
                      : 'bg-[#090B0F] border-white/15 text-slate-300'
                  }`}
                >
                  Engineer On The Way
                </button>
                <button
                  type="button"
                  onClick={() => setDispatchActionMode('confirmed')}
                  className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold ${
                    dispatchActionMode === 'confirmed'
                      ? 'bg-white border-white text-[#090B0F]'
                      : 'bg-[#090B0F] border-white/15 text-slate-300'
                  }`}
                >
                  Confirm Appointment Only
                </button>
              </div>

              {/* Optional Customer Note */}
              <div>
                <label
                  htmlFor="eng-note"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Optional Note to Customer
                </label>
                <textarea
                  id="eng-note"
                  rows={2}
                  maxLength={600}
                  value={engineerNote}
                  onChange={(e) => setEngineerNote(e.target.value)}
                  placeholder="e.g. Carrying spare Baxi PCB & diverter cartridge on board. Please keep boiler cupboard clear."
                  className="w-full rounded-lg bg-[#090B0F] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#DC2626] focus:outline-none"
                />
              </div>
            </div>

            <div className="px-5 py-4 bg-[#090B0F] border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <a
                href={buildCustomerWhatsAppHref(
                  dispatchBooking.phone,
                  `Hi ${dispatchBooking.customerName}, this is WK Heating & Plumbing (${dispatchBooking.reference}). Our Gas Safe engineer is on the way to ${dispatchBooking.postcode} — ETA approx. ${etaMinutes} mins (around ${formatArrivalClock(etaMinutes)}).${
                    engineerNote.trim() ? ` Note: ${engineerNote.trim()}` : ''
                  } Call ${BRAND.phoneDisplay} if needed.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <MessageCircle className="h-4 w-4" />
                1-Tap WhatsApp ETA
              </a>

              <button
                type="submit"
                disabled={dispatchSending}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {dispatchSending ? 'Sending Dispatch…' : 'Send Live-ETA & Update Job'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE BOOKING CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm booking deletion"
        >
          <div className="w-full max-w-md bg-[#11141B] text-white border border-red-500/30 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-5 py-4 bg-[#090B0F] border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-8 w-8 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center justify-center shrink-0">
                  <Trash2 className="h-4 w-4 text-[#DC2626]" />
                </div>
                <h3 className="text-base font-bold text-white truncate">Delete Booking?</h3>
              </div>
              <button
                type="button"
                disabled={deletingBooking}
                onClick={() => setDeleteTarget(null)}
                aria-label="Cancel deletion"
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                Are you sure you want to permanently delete this booking? This action cannot be
                undone and will release the reserved time slot.
              </p>

              <div className="rounded-lg bg-[#090B0F] border border-white/10 p-3.5 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#FACC15]">
                    {deleteTarget.reference}
                  </span>
                  <span className="font-mono text-slate-300">{deleteTarget.postcode}</span>
                </div>
                <p className="text-sm font-semibold text-white">{deleteTarget.customerName}</p>
                <p className="text-slate-400">
                  {deleteTarget.serviceName} · {deleteTarget.date} ({deleteTarget.slotLabel})
                </p>
              </div>
            </div>

            <div className="px-5 py-4 bg-[#090B0F] border-t border-white/10 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingBooking}
                onClick={() => setDeleteTarget(null)}
                className="min-h-[40px] rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingBooking}
                onClick={() => void handleConfirmDeleteBooking()}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {deletingBooking ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Deleting…
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Permanently
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

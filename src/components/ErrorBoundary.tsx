import React from 'react';
import { AlertTriangle, Phone, RefreshCw } from 'lucide-react';
import { BRAND } from '../data/wkData.ts';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('WK App ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendlyDetail = 'Please refresh the page or call our Luton desk directly.';
    try {
      const parsed = JSON.parse(this.state.message);
      if (parsed?.error) {
        friendlyDetail = parsed.error.includes('permission')
          ? 'You do not have permission to view this restricted section. Authorised engineers can sign in via the Engineer Portal.'
          : parsed.error;
      }
    } catch {
      if (this.state.message) {
        friendlyDetail = this.state.message;
      }
    }

    return (
      <div className="min-h-screen bg-[#090B0F] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#11141B] border border-white/10 rounded-xl p-8 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#DC2626]/15 text-[#DC2626]">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-white mb-2">Something went wrong</h1>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">{friendlyDetail}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" />
              Reload Page
            </button>
            <a
              href={BRAND.phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              <Phone className="h-4 w-4" />
              Call {BRAND.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    );
  }
}

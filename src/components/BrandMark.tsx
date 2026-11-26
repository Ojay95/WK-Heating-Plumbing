import React from 'react';

interface WKLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Sharp inline SVG brand mark faithfully matching WK Heating & Plumbing's official logo:
 * Bold crimson #DC2626 serif "WK" monogram enclosed inside a crisp white rectangular border
 * paired with wide-tracked uppercase "HEATING & PLUMBING" typography.
 */
export const WKLogo: React.FC<WKLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-3 shrink-0 select-none ${className}`}>
      <svg
        viewBox="0 0 112 72"
        className={compact ? 'h-9 w-auto shrink-0' : 'h-11 w-auto shrink-0'}
        role="img"
        aria-label="WK Monogram"
      >
        <rect
          x="2"
          y="2"
          width="108"
          height="68"
          fill="#090B0F"
          stroke="#FFFFFF"
          strokeWidth="3.5"
        />
        <text
          x="56"
          y="53"
          textAnchor="middle"
          fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
          fontWeight="800"
          fontSize="45"
          letterSpacing="-1.5"
          fill="#DC2626"
        >
          WK
        </text>
      </svg>
      <span className="flex flex-col leading-none text-white">
        <span
          className={`font-display font-semibold uppercase tracking-[0.26em] whitespace-nowrap ${
            compact ? 'text-[11px]' : 'text-[13px]'
          }`}
        >
          HEATING &amp;
        </span>
        <span
          className={`mt-1.5 font-display font-semibold uppercase tracking-[0.26em] whitespace-nowrap text-slate-200 ${
            compact ? 'text-[11px]' : 'text-[13px]'
          }`}
        >
          PLUMBING
        </span>
      </span>
    </span>
  );
};

interface GasSafeEmblemProps {
  className?: string;
  showNumber?: boolean;
  regNumber?: string;
}

/**
 * Clean Gas Safe Register accreditation triangle highlight in official Gas Safe Amber #FACC15.
 */
export const GasSafeEmblem: React.FC<GasSafeEmblemProps> = ({
  className = '',
  showNumber = false,
  regNumber = '954821',
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        viewBox="0 0 80 76"
        className="h-9 w-auto shrink-0"
        role="img"
        aria-label="Gas Safe Register"
      >
        <polygon points="76,4 4,62 76,62" fill="#FACC15" />
        <text
          x="50"
          y="40"
          textAnchor="middle"
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontWeight="800"
          fontSize="10"
          fill="#090B0F"
        >
          GAS
        </text>
        <text
          x="50"
          y="56"
          textAnchor="middle"
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontWeight="800"
          fontSize="19"
          letterSpacing="-0.5"
          fill="#090B0F"
        >
          safe
        </text>
        <text
          x="51"
          y="73"
          textAnchor="middle"
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontWeight="700"
          fontSize="9"
          letterSpacing="0.8"
          fill="#FACC15"
        >
          REGISTER
        </text>
      </svg>
      {showNumber && (
        <span className="flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-white">Gas Safe Registered</span>
          <span className="font-mono text-[11px] tabular-nums text-amber-300">
            Reg. No. {regNumber}
          </span>
        </span>
      )}
    </span>
  );
};

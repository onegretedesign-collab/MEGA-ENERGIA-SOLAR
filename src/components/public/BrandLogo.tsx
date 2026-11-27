import React from 'react';

interface BrandLogoProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandLogo({ tone = 'light', compact = false }: BrandLogoProps) {
  const textColor = tone === 'light' ? 'text-white' : 'text-[#0B1622]';
  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${textColor}`}
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="16" cy="16" r="8" stroke="#FFB703" strokeWidth="2.1" />
        <path
          d="M17 10.8L12.8 16.6H16L15 21.2L19.2 15.4H16L17 10.8Z"
          fill="#FFB703"
        />
        <path
          d="M16 2.5V5.5M16 26.5V29.5M2.5 16H5.5M26.5 16H29.5M6.45 6.45L8.6 8.6M23.4 23.4L25.55 25.55M25.55 6.45L23.4 8.6M8.6 23.4L6.45 25.55"
          stroke="#FFB703"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display font-bold tracking-wide ${
          compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
        }`}
      >
        MEGA ENERGIA SOLAR
      </span>
    </span>
  );
}

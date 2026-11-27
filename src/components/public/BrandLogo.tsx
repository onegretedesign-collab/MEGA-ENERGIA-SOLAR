import React from 'react';
import { Sun } from 'lucide-react';

interface BrandLogoProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandLogo({ tone = 'light', compact = false }: BrandLogoProps) {
  const textColor = tone === 'light' ? 'text-white' : 'text-[#0B192C]';
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${textColor}`}>
      <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FFB703] to-[#FB8500] flex items-center justify-center text-[#0B192C] shrink-0">
        <Sun className="w-5 h-5 stroke-[2.25]" aria-hidden="true" />
      </span>
      <span className={`font-display font-bold tracking-tight ${compact ? 'text-base' : 'text-lg'}`}>
        Mega Energia Solar
      </span>
    </span>
  );
}

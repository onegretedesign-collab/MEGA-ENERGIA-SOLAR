import React, { useState } from 'react';
import { Lock, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface PublicNavbarProps {
  onOpenOwnerArea: () => void;
}

const NAV_LINKS = [
  { href: '#inicio', label: 'Início' },
  { href: '#quem-somos', label: 'Quem Somos' },
  { href: '#simulador', label: 'Simulador' },
  { href: '#sistemas', label: 'Sistemas' },
  { href: '#projetos', label: 'Projetos' },
  { href: '#contato', label: 'Contato' },
];

export function PublicNavbar({ onOpenOwnerArea }: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0B192C]/95 backdrop-blur-md border-b border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#inicio"
          aria-label="Mega Energia Solar — Início"
          className="focus-visible:outline-2 focus-visible:outline-[#FFB703] rounded-md"
        >
          <BrandLogo tone="light" />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-200 hover:text-[#FFB703] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#FFB703]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary CTA + discreet Owner Login */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenOwnerArea}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-[#FFB703]"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Área do Proprietário</span>
          </button>
          <a
            href="#contato"
            className="px-4 py-2 rounded-lg bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
          >
            Solicitar Orçamento
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu de navegação'}
          aria-expanded={mobileOpen}
          className="md:hidden p-2.5 rounded-lg text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0B192C] border-t border-white/10 px-4 py-4 space-y-3">
          <nav aria-label="Navegação móvel" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-[#FFB703]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            <a
              href="#contato"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center px-4 py-2.5 rounded-lg bg-[#FFB703] text-[#0B192C] font-semibold text-sm"
            >
              Solicitar Orçamento
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenOwnerArea();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/15 text-slate-200 text-sm font-medium cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Área do Proprietário (Login)</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

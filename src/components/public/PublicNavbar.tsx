import React, { useState } from 'react';
import { ArrowUpRight, Lock, Menu, X } from 'lucide-react';

interface PublicNavbarProps {
  onOpenOwnerArea: () => void;
}

const NAV_LINKS = [
  { href: '#beneficios', label: 'Benefícios' },
  { href: '#solucoes', label: 'Soluções' },
  { href: '#simulador', label: 'Simulador' },
  { href: '#processo', label: 'Como funciona' },
  { href: '#quem-somos', label: 'Quem Somos' },
  { href: '#projetos', label: 'Projetos' },
];

export function PublicNavbar({ onOpenOwnerArea }: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-[#0B1622]/85 backdrop-blur-md border-b border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-6">
        {/* Zone 1: Official Mega Energia Solar Transparent Logo */}
        <a
          href="#inicio"
          aria-label="Mega Energia Solar — Início"
          className="inline-flex items-center h-16 overflow-hidden shrink-0 focus-visible:outline-2 focus-visible:outline-[#FFB703] rounded-md"
        >
          <img
            src="https://i.postimg.cc/4NywBmM2/MEGA-ENERGIA-SOLAR-ESCRITA-BRANCA.png"
            alt="Mega Energia Solar"
            referrerPolicy="no-referrer"
            className="h-[108px] sm:h-[118px] w-auto max-w-none object-contain select-none"
          />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Navegação principal" className="hidden xl:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-200/90 hover:text-[#FFB703] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Discreet Owner Login + Solara Pill Amber CTA */}
        <div className="hidden md:flex items-center gap-3.5 shrink-0">
          <button
            type="button"
            onClick={onOpenOwnerArea}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-3 rounded-full border border-white/15 hover:border-white/30 bg-white/5 focus-visible:outline-2 focus-visible:outline-[#FFB703]"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Área do Proprietário</span>
          </button>
          <a
            href="#contato"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 text-[#0B1622] font-bold text-sm transition-all whitespace-nowrap shrink-0 shadow-[0_6px_20px_rgba(255,183,3,0.25)]"
          >
            <span>Solicitar orçamento</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile / Tablet Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu de navegação'}
          aria-expanded={mobileOpen}
          className="xl:hidden p-2.5 rounded-full text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#0B1622]/98 backdrop-blur-xl border-t border-white/10 px-4 py-5 space-y-3">
          <nav aria-label="Navegação móvel" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-[#FFB703]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contato"
              onClick={() => setMobileOpen(false)}
              className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-[#FFB703]"
            >
              Contato
            </a>
          </nav>
          <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
            <a
              href="#contato"
              onClick={() => setMobileOpen(false)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] text-[#0B1622] font-bold text-sm"
            >
              <span>Solicitar orçamento</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenOwnerArea();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-white/15 text-slate-200 text-sm font-medium cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Área do Proprietário</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

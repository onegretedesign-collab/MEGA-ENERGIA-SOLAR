import React, { useState } from 'react';
import {
  BarChart3,
  ExternalLink,
  FileSignature,
  FileSpreadsheet,
  HardHat,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import type { ErpSection } from '../../types/solar';
import { ClientsCrm } from './ClientsCrm';
import { ContractsManager } from './ContractsManager';
import { ErpDashboard } from './ErpDashboard';
import { FinancialReports } from './FinancialReports';
import { InstallationsKanban } from './InstallationsKanban';
import { PortfolioManager } from './PortfolioManager';
import { QuotesManager } from './QuotesManager';
import { SuppliesExpenses } from './SuppliesExpenses';

interface ErpShellProps {
  onBackToSite: () => void;
}

const MENU_ITEMS: {
  id: ErpSection;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard Geral',
    subtitle: 'KPIs em tempo real e gráficos de geração e faturamento',
    icon: LayoutDashboard,
  },
  {
    id: 'orcamentos',
    label: 'Orçamentos',
    subtitle: 'Propostas comerciais, margem e conversão automática em contrato',
    icon: FileSpreadsheet,
  },
  {
    id: 'instalacoes',
    label: 'Instalações',
    subtitle: 'Quadro Kanban em 7 etapas e progresso técnico das obras',
    icon: HardHat,
  },
  {
    id: 'contratos',
    label: 'Contratos',
    subtitle: 'Parcelas pagas, prazos de entrega e garantias ativas',
    icon: FileSignature,
  },
  {
    id: 'gastos',
    label: 'Gastos e Fornecimentos',
    subtitle: 'Fornecedores, kits comprados vs. entregues e despesas fixas',
    icon: Package,
  },
  {
    id: 'relatorios',
    label: 'Relatórios Financeiros',
    subtitle: 'Demonstrativo por período, margem por projeto e exportação CSV/PDF',
    icon: BarChart3,
  },
  {
    id: 'clientes',
    label: 'Clientes e Manutenções',
    subtitle: 'CRM, múltiplos locais de venda e alertas de manutenção preventiva',
    icon: Users,
  },
  {
    id: 'projetos',
    label: 'Projetos do Site',
    subtitle: 'Adicione, edite ou remova projetos e galerias de fotos da página Projetos',
    icon: Images,
  },
];

export function ErpShell({ onBackToSite }: ErpShellProps) {
  const { user, isDemoMode, loadingData, logoutOwner, resetDemoData } = useErp();
  const [activeSection, setActiveSection] = useState<ErpSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentMeta = MENU_ITEMS.find((m) => m.id === activeSection) ?? MENU_ITEMS[0];

  function renderSection() {
    switch (activeSection) {
      case 'dashboard':
        return <ErpDashboard onNavigate={setActiveSection} />;
      case 'orcamentos':
        return <QuotesManager />;
      case 'instalacoes':
        return <InstallationsKanban />;
      case 'contratos':
        return <ContractsManager />;
      case 'gastos':
        return <SuppliesExpenses />;
      case 'relatorios':
        return <FinancialReports />;
      case 'clientes':
        return <ClientsCrm />;
      case 'projetos':
        return <PortfolioManager />;
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B192C] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#0B192C] text-white border-r border-white/10 no-print">
        <div className="h-24 px-4 flex items-center justify-center border-b border-white/10 overflow-hidden shrink-0">
          <img
            src="https://i.postimg.cc/4NywBmM2/MEGA-ENERGIA-SOLAR-ESCRITA-BRANCA.png"
            alt="Mega Energia Solar"
            referrerPolicy="no-referrer"
            className="w-[220px] h-auto max-w-none object-contain select-none"
          />
        </div>

        <nav aria-label="Menu administrativo" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeSection;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#FFB703] text-[#0B192C] font-bold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5 text-xs">
          <div className="px-2">
            <p className="font-semibold text-white truncate">
              {user?.displayName || 'Proprietário (Demo)'}
            </p>
            <p className="text-slate-400 truncate">
              {user?.email || 'Modo Demonstração Local'}
            </p>
          </div>
          {isDemoMode && (
            <button
              type="button"
              onClick={resetDemoData}
              className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-white/5 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restaurar Dados Seed</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-white/5 hover:text-[#FFB703] cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ver Site Institucional</span>
          </button>
          <button
            type="button"
            onClick={() => void logoutOwner()}
            className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B192C] text-white flex flex-col z-10">
            <div className="h-24 px-4 flex items-center justify-between gap-2 border-b border-white/10 overflow-hidden shrink-0">
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                <img
                  src="https://i.postimg.cc/4NywBmM2/MEGA-ENERGIA-SOLAR-ESCRITA-BRANCA.png"
                  alt="Mega Energia Solar"
                  referrerPolicy="no-referrer"
                  className="w-[196px] h-auto max-w-none object-contain select-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu administrativo"
                className="p-2 text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeSection;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                      isActive ? 'bg-[#FFB703] text-[#0B192C] font-bold' : 'text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2 text-xs">
              <button
                type="button"
                onClick={onBackToSite}
                className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ver Site Institucional</span>
              </button>
              <button
                type="button"
                onClick={() => void logoutOwner()}
                className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg text-red-300 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sair do Painel</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu administrativo"
              className="lg:hidden p-2 rounded-lg text-[#0B192C] hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-lg text-[#0B192C] truncate">
                {currentMeta.label}
              </h1>
              <p className="text-xs text-slate-500 truncate hidden sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-slate-500 hidden md:inline">
              {user ? 'Firestore Conectado' : 'Modo Demonstração'}
            </span>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-3.5 py-2 rounded-lg border border-slate-200 hover:border-slate-300 text-xs font-semibold text-[#0B192C] whitespace-nowrap cursor-pointer"
            >
              Site Público
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {loadingData ? (
            <div className="space-y-4">
              <div className="h-24 rounded-xl bg-slate-200/70 animate-pulse" />
              <div className="h-64 rounded-xl bg-slate-200/70 animate-pulse" />
            </div>
          ) : (
            renderSection()
          )}
        </main>
      </div>
    </div>
  );
}

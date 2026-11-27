import React from 'react';
import { ArrowLeft, Database, Lock, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO } from '../../constants/company';
import { useErp } from '../../context/ErpContext';
import { BrandLogo } from '../public/BrandLogo';

interface OwnerLoginProps {
  onBackToSite: () => void;
}

export function OwnerLogin({ onBackToSite }: OwnerLoginProps) {
  const { loginWithGoogle, enterDemoMode, authError } = useErp();

  return (
    <div className="min-h-screen bg-[#0B192C] text-white flex flex-col justify-between p-6">
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <BrandLogo tone="light" />
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-[#FFB703] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar ao Site Público</span>
        </button>
      </div>

      <main className="max-w-md w-full mx-auto my-12">
        <div className="bg-[#102A43] border border-white/10 rounded-2xl p-8">
          <div className="w-12 h-12 rounded-xl bg-[#FFB703]/15 text-[#FFB703] flex items-center justify-center mb-5">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>

          <h1 className="font-display font-bold text-2xl text-white tracking-tight mb-2">
            Área do Proprietário — ERP & CRM Solar
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            Acesso administrativo restrito para gestão de orçamentos, obras em andamento, contratos, fornecedores, financeiro e manutenções da {COMPANY_INFO.name}.
          </p>

          {authError && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-amber-500/15 border border-amber-400/30 p-3.5 text-xs text-amber-200 leading-relaxed"
            >
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              className="w-full py-3.5 px-5 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Entrar com Conta Google (Firebase)</span>
            </button>

            <button
              type="button"
              onClick={enterDemoMode}
              className="w-full py-3.5 px-5 rounded-xl bg-[#0B192C] hover:bg-[#07111F] border border-white/15 text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Database className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
              <span>Acessar Demonstração (Dados Seed)</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 mt-6 leading-relaxed">
            No login Google, seus registros são sincronizados em tempo real no Firestore com regras de segurança isoladas. No modo demonstração, os dados de Quirinópolis ficam disponíveis imediatamente para testes locais.
          </p>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto text-center text-xs text-slate-400">
        {COMPANY_INFO.name} · {COMPANY_INFO.addressShort} · {COMPANY_INFO.phoneDisplay}
      </footer>
    </div>
  );
}

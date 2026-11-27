import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Factory,
  Handshake,
  Home,
  Leaf,
  ShieldCheck,
  Sprout,
  Sun,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  COMPANY_ABOUT,
  COMPANY_INFO,
  COMPANY_MVV,
  COMPANY_PILLARS,
  GENERATED_IMAGES,
  RURAL_SOLAR_BENEFITS,
  SOLAR_ADVANTAGES,
} from '../../constants/company';

const PILLAR_ICONS = {
  fidelidade: Handshake,
  qualidade: Award,
  seguranca: ShieldCheck,
  prazos: Clock,
} as const;

const MVV_ICONS = {
  missao: Target,
  visao: Compass,
  valores: Handshake,
} as const;

const ADVANTAGE_ICONS = {
  economia: TrendingUp,
  'vida-util': Sun,
  valorizacao: Home,
  sustentavel: Leaf,
} as const;

const SERVICE_SEGMENTS = [
  {
    id: 'residencial',
    kicker: 'RESIDENCIAL',
    title: 'Para sua casa',
    subtitle: 'Casas e condomínios',
    description:
      'Conforto térmico com climatização liberada, economia mensal imediata e valorização do imóvel em até 20%.',
    icon: Home,
    image: GENERATED_IMAGES.residential,
  },
  {
    id: 'comercial',
    kicker: 'COMERCIAL',
    title: 'Para sua empresa',
    subtitle: 'Lojas, mercados e clínicas',
    description:
      'Redução direta do custo fixo de operação com retorno rápido e previsibilidade para empresas de todo porte.',
    icon: Building2,
    image: GENERATED_IMAGES.commercial,
  },
  {
    id: 'agronegocio',
    kicker: 'AGRONEGÓCIO',
    title: 'Para o campo',
    subtitle: 'Fazendas, pivôs e retiros',
    description:
      'Sistemas ON-GRID e OFF-GRID para irrigação, ordenhas, silos e sedes rurais com autonomia e alta produtividade.',
    icon: Sprout,
    image: GENERATED_IMAGES.rural,
  },
  {
    id: 'industria',
    kicker: 'INDÚSTRIA',
    title: 'Para indústrias e usinas',
    subtitle: 'Galpões e grande porte',
    description:
      'Engenharia elétrica e fotovoltaica de alta potência para operações industriais e usinas de investimento.',
    icon: Factory,
    image: GENERATED_IMAGES.hero,
  },
] as const;

export function BenefitsAndServicesSection() {
  return (
    <>
      {/* SOLARA-STYLE WHITE BENEFITS SECTION (#beneficios) */}
      <section id="beneficios" className="py-24 bg-white scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">
                INTELIGENTE EM TODOS OS SENTIDOS
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-display font-bold text-[#0B1622] leading-[1.12] tracking-tight text-balance">
                Conheça as vantagens de ter energia solar.
              </h2>
            </div>
            <p className="text-base text-slate-500 max-w-md leading-relaxed">
              Uma nova forma de consumir energia em todo o estado de Goiás. Mais economia hoje, mais valorização amanhã.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SOLAR_ADVANTAGES.map((adv, index) => {
              const Icon = ADVANTAGE_ICONS[adv.id];
              return (
                <article
                  key={adv.id}
                  className="rounded-3xl bg-[#F7F9FB] border border-slate-200/70 p-7 flex flex-col justify-between hover:border-[#FFB703]/60 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between mb-6">
                      <div className="w-11 h-11 rounded-2xl bg-[#FFF6DF] text-[#F59E0B] flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-300 tabular-nums">
                        0{index + 1}
                      </span>
                    </div>
                    <p className="font-mono text-2xl font-bold text-[#F59E0B] tabular-nums mb-1.5">
                      {adv.metric}
                    </p>
                    <h3 className="font-display font-bold text-lg text-[#0B1622] mb-2">
                      {adv.title}
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{adv.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SOLARA-STYLE PORCELAIN SOLUTIONS & SEGMENTS SECTION (#solucoes) */}
      <section id="solucoes" className="py-24 bg-[#F4F6F9] scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">
              NOSSOS SERVIÇOS · CADA PROJETO, UMA NOVA POSSIBILIDADE
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-display font-bold text-[#0B1622] leading-[1.12] tracking-tight text-balance mb-3">
              Existe uma solução solar para você.
            </h2>
            <p className="text-base text-slate-500 leading-relaxed">
              Da sua casa ao agronegócio e indústria, dimensionamos o projeto ideal para o seu perfil de consumo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICE_SEGMENTS.map((seg) => {
              const Icon = seg.icon;
              return (
                <article
                  key={seg.id}
                  className="rounded-3xl bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(11,22,34,0.04)] overflow-hidden flex flex-col justify-between group hover:shadow-[0_14px_36px_rgba(11,22,34,0.08)] transition-shadow"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#0B1622] overflow-hidden">
                      <img
                        src={seg.image}
                        alt={`Energia solar para o segmento ${seg.kicker} — Mega Energia Solar`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF6DF] text-[#F59E0B] flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400 mb-1">
                        {seg.kicker}
                      </p>
                      <h3 className="font-display font-bold text-xl text-[#0B1622] mb-2">
                        {seg.title}
                      </h3>
                      <p className="text-sm text-slate-500 leading-relaxed">{seg.description}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <a
                      href="#contato"
                      className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0B1622] hover:text-[#F59E0B] transition-colors"
                    >
                      <span>Conhecer minha solução</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Energia Solar no Campo Banner (Solara dark glass card inside light band) */}
          <div className="rounded-[28px] overflow-hidden bg-[#0B1622] text-white grid grid-cols-1 lg:grid-cols-12 shadow-[0_20px_50px_rgba(11,22,34,0.16)]">
            <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#14C38E] mb-2">
                  AGRONEGÓCIO EM GOIÁS
                </p>
                <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                  Energia Solar no Campo: mais produtividade e lucro na sua propriedade.
                </h3>
              </div>
              <ul className="space-y-2.5 text-sm sm:text-base text-slate-200">
                {RURAL_SOLAR_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-5 h-5 text-[#14C38E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <a
                  href={buildWhatsAppUrl(
                    'Olá Mega Energia Solar! Quero um orçamento de Energia Solar no Campo para minha propriedade rural.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 text-[#0B1622] font-bold text-sm transition-all"
                >
                  <span>Solicitar projeto para o Agronegócio</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="lg:col-span-5 relative min-h-[260px] bg-[#122234]">
              <img
                src={GENERATED_IMAGES.rural}
                alt="Instalação de energia solar fotovoltaica no campo em propriedade rural de Goiás"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function AboutInstitutionalSection() {
  return (
    <section id="quem-somos" className="py-24 bg-[#F4F6F9] scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Quem Somos Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              QUEM SOMOS · DESDE {COMPANY_INFO.foundedYear} EM GOIÁS
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B1622] leading-[1.12] tracking-tight text-balance">
              Soluções elétricas e energia solar fotovoltaica em todo o estado de Goiás.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">{COMPANY_ABOUT.intro}</p>
            <p className="text-base text-slate-600 leading-relaxed">{COMPANY_ABOUT.solutions}</p>

            {/* O que nos move (4 Pillars) */}
            <div className="pt-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-4">
                O QUE NOS MOVE
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {COMPANY_PILLARS.map((pillar) => {
                  const Icon = PILLAR_ICONS[pillar.id];
                  return (
                    <div
                      key={pillar.id}
                      className="rounded-2xl bg-white border border-slate-200/80 p-5 flex items-start gap-3.5 shadow-[0_4px_18px_rgba(11,22,34,0.03)]"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#FFF6DF] text-[#F59E0B] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-display font-bold text-sm text-[#0B1622]">
                          {pillar.title}
                        </p>
                        <p className="text-xs text-slate-500 leading-relaxed mt-1">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Usinas de Investimentos Highlight */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[28px] bg-[#0B1622] text-white p-7 sm:p-8 space-y-5 shadow-[0_20px_50px_rgba(11,22,34,0.16)]">
              <div className="flex items-center justify-between gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FFB703]/15 text-[#FFB703] flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="font-mono text-xs font-bold text-[#14C38E] tabular-nums">
                  Contrato de 10 anos
                </span>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFB703] mb-1.5">
                  Usinas de Investimentos
                </p>
                <h3 className="font-display font-bold text-2xl leading-tight">
                  Montagem completa até a locação da usina solar
                </h3>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {COMPANY_ABOUT.investmentPlants}
              </p>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div>
                  <p className="font-mono text-xl font-bold text-[#FFB703] tabular-nums">
                    Desde 2019
                  </p>
                  <p className="text-xs text-slate-400">Experiência comprovada</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-bold text-white">Todo Goiás</p>
                  <p className="text-xs text-slate-400">Sede em Quirinópolis</p>
                </div>
              </div>
              <a
                href={buildWhatsAppUrl(
                  'Olá Mega Energia Solar! Tenho interesse em saber mais sobre Usinas de Investimento e locação com contrato de 10 anos.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 text-[#0B1622] font-bold text-sm transition-all"
              >
                <span>Consultar Usina de Investimento</span>
                <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 px-5 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                <strong className="text-[#0B1622]">CNPJ:</strong>{' '}
                <span className="font-mono tabular-nums">{COMPANY_INFO.cnpj}</span>
              </span>
              <span>
                <strong className="text-[#0B1622]">CEP:</strong>{' '}
                <span className="font-mono tabular-nums">{COMPANY_INFO.cep}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Missão, Visão e Valores */}
        <div className="pt-10 border-t border-slate-200">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">
              PROPÓSITO INSTITUCIONAL
            </p>
            <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#0B1622] tracking-tight">
              Missão, Visão e Valores
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMPANY_MVV.map((item, idx) => {
              const Icon = MVV_ICONS[item.id];
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="rounded-3xl bg-white border border-slate-200/80 p-7 space-y-3 shadow-[0_6px_22px_rgba(11,22,34,0.03)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF6DF] text-[#F59E0B] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-300 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-lg text-[#0B1622]">
                    {item.label}
                  </h4>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.text}</p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Política de Responsabilidade Socioambiental */}
        <div className="rounded-[28px] bg-[#0B1622] text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#14C38E]/15 text-[#14C38E] flex items-center justify-center shrink-0">
              <Leaf className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#14C38E]">
                Compromisso Sustentável
              </p>
              <h3 className="font-display font-bold text-xl leading-snug">
                Política de Responsabilidade Socioambiental
              </h3>
            </div>
          </div>
          <p className="lg:col-span-8 text-sm sm:text-base text-slate-200 leading-relaxed">
            {COMPANY_ABOUT.socioenvironmentalPolicy}
          </p>
        </div>
      </div>
    </section>
  );
}

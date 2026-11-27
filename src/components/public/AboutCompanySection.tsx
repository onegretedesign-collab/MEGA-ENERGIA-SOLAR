import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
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

const SERVICE_SEGMENTS = [
  {
    id: 'residencial',
    title: 'Residencial',
    subtitle: 'Casas e condomínios',
    description:
      'Conforto térmico com climatização liberada, economia mensal imediata e valorização do imóvel em até 20%.',
    icon: Home,
    image: GENERATED_IMAGES.residential,
  },
  {
    id: 'comercial',
    title: 'Comercial',
    subtitle: 'Lojas, mercados e clínicas',
    description:
      'Redução direta do custo fixo de operação com retorno rápido e previsibilidade para empresas de todo porte.',
    icon: Building2,
    image: GENERATED_IMAGES.commercial,
  },
  {
    id: 'agronegocio',
    title: 'Agronegócio',
    subtitle: 'Fazendas, pivôs e retiros',
    description:
      'Sistemas ON-GRID e OFF-GRID para irrigação, ordenhas, silos e sedes rurais com autonomia e alta produtividade.',
    icon: Sprout,
    image: GENERATED_IMAGES.rural,
  },
  {
    id: 'industria',
    title: 'Indústria',
    subtitle: 'Galpões e usinas de grande porte',
    description:
      'Engenharia elétrica e fotovoltaica de alta potência para operações industriais e usinas de investimento.',
    icon: Factory,
    image: GENERATED_IMAGES.hero,
  },
] as const;

export function AboutCompanySection() {
  return (
    <>
      {/* QUEM SOMOS + USINAS DE INVESTIMENTO + PILARES + MISSÃO, VISÃO E VALORES */}
      <section id="quem-somos" className="py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Quem Somos Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-sm font-semibold text-[#FB8500]">
                Quem Somos · Desde {COMPANY_INFO.foundedYear} em Goiás
              </p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B192C] tracking-tight text-balance">
                Soluções elétricas e energia solar fotovoltaica em todo o estado de Goiás
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                {COMPANY_ABOUT.intro}
              </p>
              <p className="text-base text-slate-600 leading-relaxed">
                {COMPANY_ABOUT.solutions}
              </p>

              {/* O que nos move (4 Pillars) */}
              <div className="pt-4">
                <h3 className="text-sm font-display font-bold text-[#0B192C] uppercase tracking-wider mb-4">
                  O que nos move
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {COMPANY_PILLARS.map((pillar) => {
                    const Icon = PILLAR_ICONS[pillar.id];
                    return (
                      <div
                        key={pillar.id}
                        className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 flex items-start gap-3.5"
                      >
                        <div className="w-9 h-9 rounded-lg bg-[#0B192C] text-[#FFB703] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-display font-bold text-sm text-[#0B192C]">
                            {pillar.title}
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed mt-1">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Usinas de Investimentos Highlight + Corporate Credentials */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl bg-[#0B192C] text-white p-7 sm:p-8 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#FFB703]/15 text-[#FFB703] flex items-center justify-center">
                    <TrendingUp className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#10B981] tabular-nums">
                    Contrato de 10 anos
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#FFB703] mb-1">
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
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-sm transition-colors"
                >
                  <span>Consultar Usina de Investimento</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  <strong className="text-[#0B192C]">CNPJ:</strong>{' '}
                  <span className="font-mono tabular-nums">{COMPANY_INFO.cnpj}</span>
                </span>
                <span>
                  <strong className="text-[#0B192C]">CEP:</strong>{' '}
                  <span className="font-mono tabular-nums">{COMPANY_INFO.cep}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Missão, Visão e Valores */}
          <div className="pt-14 border-t border-slate-200">
            <div className="max-w-2xl mb-8">
              <p className="text-sm font-semibold text-[#FB8500] mb-1.5">
                Propósito Institucional
              </p>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#0B192C] tracking-tight">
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
                    className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 space-y-3"
                  >
                    <div className="inline-flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#0B192C] text-[#FFB703] flex items-center justify-center">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <h4 className="font-display font-bold text-lg text-[#0B192C]">
                        {item.label}
                      </h4>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Política de Responsabilidade Socioambiental */}
          <div className="rounded-2xl bg-[#102A43] text-white p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#10B981]/20 text-[#10B981] flex items-center justify-center shrink-0">
                <Leaf className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#10B981] uppercase tracking-wider">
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

      {/* VANTAGENS + NOSSOS SERVIÇOS (4 SEGMENTOS) + ENERGIA SOLAR NO CAMPO */}
      <section className="py-24 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Vantagens de Ter Energia Solar */}
          <div>
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-semibold text-[#FB8500] mb-2">
                Vantagens da Energia Solar
              </p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B192C] tracking-tight text-balance">
                Conheça as vantagens de investir em energia solar fotovoltaica
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {SOLAR_ADVANTAGES.map((adv) => (
                <div
                  key={adv.id}
                  className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-2xl sm:text-3xl font-bold text-[#0B192C] tabular-nums mb-3">
                      <span className="text-[#FB8500]">{adv.metric}</span>
                    </p>
                    <h3 className="font-display font-bold text-base text-[#0B192C] mb-2">
                      {adv.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{adv.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Nossos Serviços (Residencial, Comercial, Agronegócio, Indústria) */}
          <div>
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-semibold text-[#FB8500] mb-2">Nossos Serviços</p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B192C] tracking-tight text-balance">
                Projetos sob medida para cada segmento
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {SERVICE_SEGMENTS.map((seg) => {
                const Icon = seg.icon;
                return (
                  <article
                    key={seg.id}
                    className="rounded-2xl overflow-hidden bg-white border border-slate-200 flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-[#102A43] overflow-hidden">
                      <img
                        src={seg.image}
                        alt={`Energia solar para o segmento ${seg.title} — Mega Energia Solar`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/80 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 flex items-center gap-2 text-white">
                        <Icon className="w-4 h-4 text-[#FFB703]" aria-hidden="true" />
                        <span className="font-display font-bold text-base">{seg.title}</span>
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <p className="text-xs font-medium text-[#FB8500] mb-1.5">{seg.subtitle}</p>
                      <p className="text-sm text-slate-600 leading-relaxed">{seg.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Energia Solar no Campo */}
          <div className="rounded-2xl overflow-hidden bg-[#0B192C] text-white grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center space-y-5">
              <div>
                <p className="text-sm font-semibold text-[#10B981] mb-2">
                  Agronegócio em Goiás
                </p>
                <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                  Energia Solar no Campo: mais produtividade e lucro na sua propriedade
                </h3>
              </div>
              <ul className="space-y-3 text-sm sm:text-base text-slate-200">
                {RURAL_SOLAR_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5"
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
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-sm transition-colors"
                >
                  <span>Solicitar projeto para o Agronegócio</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="lg:col-span-5 relative min-h-[260px] bg-[#102A43]">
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

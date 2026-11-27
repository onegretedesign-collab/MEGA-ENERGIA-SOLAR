import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sun,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  CLIENT_TESTIMONIALS,
  COMPANY_INFO,
  GENERATED_IMAGES,
  PORTFOLIO_PROJECTS,
} from '../../constants/company';
import { useErp } from '../../context/ErpContext';
import { formatBRL } from '../../utils/solarCalculations';
import type { PropertyType, SystemType } from '../../types/solar';
import { AboutCompanySection } from './AboutCompanySection';
import { BrandLogo } from './BrandLogo';
import { PublicNavbar } from './PublicNavbar';
import { SavingsSimulator } from './SavingsSimulator';
import { SolarFlowDiagram } from './SolarFlowDiagram';

interface PublicSiteProps {
  onOpenOwnerArea: () => void;
}

function AnimatedCounter({
  target,
  prefix = '',
  suffix = '',
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!inView) return;
    let frameId = 0;
    const duration = 900;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target]);

  return (
    <span ref={ref} className="font-mono tabular-nums">
      {prefix}
      {display.toLocaleString('pt-BR')}
      {suffix}
    </span>
  );
}

const TIMELINE_STEPS = [
  {
    number: '01',
    title: 'Orçamento',
    desc: 'Análise do histórico de consumo e dimensionamento financeiro sem compromisso.',
    icon: ClipboardCheck,
  },
  {
    number: '02',
    title: 'Vistoria Técnica',
    desc: 'Engenharia no local avaliando telhado ou solo, sombreamento e padrão elétrico.',
    icon: MapPin,
  },
  {
    number: '03',
    title: 'Projeto e Homologação',
    desc: 'Emissão de ART e protocolo completo junto à concessionária Equatorial Goiás.',
    icon: FileCheck2,
  },
  {
    number: '04',
    title: 'Instalação',
    desc: 'Equipe própria certificada NR-10 e NR-35 com acabamento limpo e monitoramento.',
    icon: Wrench,
  },
  {
    number: '05',
    title: 'Economia Garantida',
    desc: 'Troca do medidor concluída, energia limpa ativa e acompanhamento preventivo.',
    icon: ShieldCheck,
  },
];

export function PublicSite({ onOpenOwnerArea }: PublicSiteProps) {
  const { addLeadFromSite } = useErp();
  const [selectedSystem, setSelectedSystem] = useState<SystemType>('ON-GRID');
  const [portfolioFilter, setPortfolioFilter] = useState<'Todos' | PropertyType>('Todos');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [showLiveMap, setShowLiveMap] = useState(false);

  // Lead form state
  const [leadNome, setLeadNome] = useState('');
  const [leadTelefone, setLeadTelefone] = useState('');
  const [leadCidade, setLeadCidade] = useState('Quirinópolis - GO');
  const [leadTipo, setLeadTipo] = useState<PropertyType>('Residencial');
  const [leadConta, setLeadConta] = useState('850');
  const [leadMensagem, setLeadMensagem] = useState('');
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSuccess, setLeadSuccess] = useState(false);
  const [submittingLead, setSubmittingLead] = useState(false);

  const visibleProjects =
    portfolioFilter === 'Todos'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === portfolioFilter);

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLeadError(null);

    if (leadNome.trim().length < 2) {
      setLeadError('Informe seu nome completo.');
      return;
    }
    if (leadTelefone.replace(/\D/g, '').length < 8) {
      setLeadError('Informe um telefone ou WhatsApp válido com DDD.');
      return;
    }
    const parsedConta = Number(leadConta);
    if (Number.isNaN(parsedConta) || parsedConta < 100) {
      setLeadError('Informe o valor médio da sua conta de energia (mínimo R$ 100).');
      return;
    }

    setSubmittingLead(true);
    try {
      await addLeadFromSite({
        nome: leadNome.trim(),
        telefone: leadTelefone.trim(),
        cidade: leadCidade.trim() || 'Quirinópolis - GO',
        tipoImovel: leadTipo,
        contaMensal: parsedConta,
        mensagem: leadMensagem.trim() || undefined,
      });
      setLeadSuccess(true);
      setLeadNome('');
      setLeadTelefone('');
      setLeadMensagem('');
    } finally {
      setSubmittingLead(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B192C]">
      <PublicNavbar onOpenOwnerArea={onOpenOwnerArea} />

      <main>
        {/* HERO SECTION */}
        <section
          id="inicio"
          className="relative bg-[#0B192C] text-white overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-20"
        >
          {/* Subtle Solar Energy Circuit Background */}
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
            viewBox="0 0 1440 720"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="sunGlowHero" cx="85%" cy="15%" r="55%">
                <stop offset="0%" stopColor="#FFB703" stopOpacity="0.45" />
                <stop offset="60%" stopColor="#FB8500" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#0B192C" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1440" height="720" fill="url(#sunGlowHero)" />
            <path
              d="M0 540 H420 L480 480 H920 L980 420 H1440"
              stroke="#FFB703"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              className="animate-solar-dash"
            />
            <path
              d="M0 620 H560 L620 560 H1120 L1180 500 H1440"
              stroke="#10B981"
              strokeOpacity="0.3"
              strokeWidth="1.5"
              className="animate-solar-dash"
            />
          </svg>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Hero Left Copy */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <p className="text-sm font-medium text-[#FFB703] mb-4">
                  Desde 2019 · Quirinópolis e todo o estado de Goiás · ON-GRID e OFF-GRID
                </p>
                <h1 className="font-display font-extrabold tracking-tight text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] text-balance mb-6">
                  Reduza sua conta de energia em até{' '}
                  <span className="text-[#FFB703]">90%</span>
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                  Soluções elétricas e energia solar fotovoltaica para projetos residenciais, comerciais, agronegócio, indústria e usinas de investimentos com locação de 10 anos em todo o estado de Goiás.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="#simulador"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-sm sm:text-base transition-colors whitespace-nowrap"
                  >
                    <span>Simular minha economia</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href={COMPANY_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 hover:border-[#10B981] hover:bg-[#10B981]/10 text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                    <span>Falar no WhatsApp</span>
                  </a>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-300">
                  <span>Av. Dom Pedro I, nº 165 - Centro · CEP {COMPANY_INFO.cep}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <a
                    href={COMPANY_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#10B981] transition-colors font-mono tabular-nums"
                  >
                    {COMPANY_INFO.whatsappDisplay}
                  </a>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <a
                    href={COMPANY_INFO.whatsappSecondaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#10B981] transition-colors font-mono tabular-nums"
                  >
                    {COMPANY_INFO.whatsappSecondaryDisplay}
                  </a>
                </div>
              </motion.div>

              {/* Hero Right Visual */}
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-white/10 bg-[#102A43] min-h-[300px] lg:min-h-[430px]"
              >
                {!heroImgFailed ? (
                  <img
                    src={GENERATED_IMAGES.hero}
                    alt="Residência moderna em Goiás equipada com painéis solares fotovoltaicos instalados pela Mega Energia Solar ao pôr do sol"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center bg-gradient-to-br from-[#102A43] to-[#0B192C] p-8 text-center">
                    <Sun className="w-12 h-12 text-[#FFB703] mb-3" />
                    <p className="font-display font-bold text-lg">Mega Energia Solar</p>
                    <p className="text-sm text-slate-300">Sistemas ON-GRID e OFF-GRID em Goiás</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B192C]/90 via-[#0B192C]/45 to-transparent p-6">
                  <p className="text-xs font-mono text-[#FFB703] mb-1">
                    Engenharia Fotovoltaica em Goiás
                  </p>
                  <p className="text-sm text-white/95 font-medium">
                    Sistemas dimensionados sob medida para residências, indústrias e agronegócio
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Full-Width Quantified Impact Strip Below Hero Split */}
            <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-[#FFB703]">
                  <AnimatedCounter target={90} suffix="%" />
                </p>
                <p className="text-sm text-slate-300 mt-1">Redução máxima na conta de luz</p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-white">
                  <AnimatedCounter target={1850} prefix="+" suffix=" MWh" />
                </p>
                <p className="text-sm text-slate-300 mt-1">Energia limpa gerada anualmente</p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-white">
                  <AnimatedCounter target={240} prefix="+" />
                </p>
                <p className="text-sm text-slate-300 mt-1">Clientes ativos em Quirinópolis e região</p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-bold text-[#10B981]">
                  <AnimatedCounter target={830} prefix="+" suffix=" t" />
                </p>
                <p className="text-sm text-slate-300 mt-1">Toneladas de CO₂ evitadas</p>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE ENERGY FLOW DIAGRAM */}
        <SolarFlowDiagram />

        {/* INTERACTIVE SAVINGS SIMULATOR */}
        <SavingsSimulator />

        {/* INSTITUTIONAL: QUEM SOMOS, PILARES, MVV, RESPONSABILIDADE SOCIOAMBIENTAL, VANTAGENS, SERVIÇOS & CAMPO */}
        <AboutCompanySection />

        {/* ON-GRID vs OFF-GRID SOLUTIONS */}
        <section id="sistemas" className="py-24 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#FB8500] mb-2">
                  Soluções Fotovoltaicas
                </p>
                <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B192C] tracking-tight text-balance">
                  ON-GRID ou OFF-GRID: escolha a arquitetura ideal para o seu imóvel
                </h2>
              </div>
              <div className="inline-flex p-1 bg-slate-100 rounded-xl self-start">
                {(['ON-GRID', 'OFF-GRID'] as const).map((sys) => (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => setSelectedSystem(sys)}
                    aria-pressed={selectedSystem === sys}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      selectedSystem === sys
                        ? 'bg-[#0B192C] text-white'
                        : 'text-slate-600 hover:text-[#0B192C]'
                    }`}
                  >
                    Destacar {sys}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* ON-GRID Card */}
              <div
                onClick={() => setSelectedSystem('ON-GRID')}
                className={`rounded-2xl p-8 border transition-colors ${
                  selectedSystem === 'ON-GRID'
                    ? 'bg-[#0B192C] text-white border-[#0B192C]'
                    : 'bg-[#F8FAFC] text-[#0B192C] border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="inline-flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#FFB703]/15 text-[#FFB703] flex items-center justify-center">
                      <Zap className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-2xl">Sistema ON-GRID</h3>
                      <p
                        className={`text-xs ${
                          selectedSystem === 'ON-GRID' ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        Conectado à rede elétrica · Créditos de energia
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#10B981] tabular-nums">
                    Retorno ~3 anos
                  </span>
                </div>

                <p
                  className={`text-sm sm:text-base leading-relaxed mb-6 ${
                    selectedSystem === 'ON-GRID' ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Indicado quando há proximidade da unidade consumidora com a rede pública de energia e a concessionária oferece conexão. Ideal para residências, comércios, indústrias e propriedades conectadas à Equatorial Goiás, transformando excedentes em créditos válidos por 60 meses.
                </p>

                <ul className="space-y-3 text-sm mb-8">
                  {[
                    'Menor investimento inicial por kWp instalado',
                    'Dispensa banco de baterias e reduz manutenção',
                    'Compensação automática na fatura mensal (Lei 14.300)',
                    'Monitoramento de geração diária em tempo real pelo aplicativo',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={buildWhatsAppUrl(
                    'Olá Mega Energia Solar! Gostaria de um orçamento para sistema fotovoltaico ON-GRID.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-semibold text-sm transition-colors"
                >
                  <span>Solicitar projeto ON-GRID</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              {/* OFF-GRID Card */}
              <div
                onClick={() => setSelectedSystem('OFF-GRID')}
                className={`rounded-2xl p-8 border transition-colors ${
                  selectedSystem === 'OFF-GRID'
                    ? 'bg-[#0B192C] text-white border-[#0B192C]'
                    : 'bg-[#F8FAFC] text-[#0B192C] border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="inline-flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center">
                      <BatteryCharging className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-2xl">Sistema OFF-GRID</h3>
                      <p
                        className={`text-xs ${
                          selectedSystem === 'OFF-GRID' ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        Isolado ou híbrido com baterias · Autonomia total
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#FFB703] tabular-nums">
                    Energia 24h/dia
                  </span>
                </div>

                <p
                  className={`text-sm sm:text-base leading-relaxed mb-6 ${
                    selectedSystem === 'OFF-GRID' ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Mais utilizado em locais onde não há ligação com distribuidoras de energia, sendo recomendado para áreas rurais longe dos centros urbanos, fazendas, irrigação, bombeamento e operações que precisam de energia 24h com banco de baterias.
                </p>

                <ul className="space-y-3 text-sm mb-8">
                  {[
                    'Independência total da concessionária em áreas rurais remotas',
                    'Banco de baterias LiFePO4 de longa vida útil (+6.000 ciclos)',
                    'Proteção contra apagões para câmaras frias, ordenhas e servidores',
                    'Opção híbrida com backup automático em milissegundos',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#FFB703] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={buildWhatsAppUrl(
                    'Olá Mega Energia Solar! Gostaria de um orçamento para sistema OFF-GRID com baterias.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-semibold text-sm transition-colors"
                >
                  <span>Solicitar projeto OFF-GRID</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ANIMATED PROJECT TIMELINE */}
        <section className="py-24 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-14">
              <p className="text-sm font-semibold text-[#FB8500] mb-2">
                Do Orçamento à Economia Real
              </p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B192C] tracking-tight text-balance">
                5 etapas transparentes e acompanhadas de perto pela nossa engenharia
              </h2>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-5 gap-6">
              {TIMELINE_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.35, delay: index * 0.06 }}
                    className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-10 h-10 rounded-xl bg-[#0B192C] text-[#FFB703] flex items-center justify-center">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <span className="font-mono text-sm font-bold text-slate-400 tabular-nums">
                          {step.number}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#0B192C] mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* PORTFOLIO & SOCIAL PROOF */}
        <section id="projetos" className="py-24 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#FB8500] mb-2">
                  Portfólio e Resultados Reais
                </p>
                <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B192C] tracking-tight text-balance">
                  Usinas entregues em Quirinópolis e Sudoeste Goiano
                </h2>
              </div>

              <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl self-start">
                {(['Todos', 'Residencial', 'Comercial', 'Rural'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPortfolioFilter(cat)}
                    aria-pressed={portfolioFilter === cat}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      portfolioFilter === cat
                        ? 'bg-[#0B192C] text-white'
                        : 'text-slate-600 hover:text-[#0B192C]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {visibleProjects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl overflow-hidden border border-slate-200 bg-[#F8FAFC] flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-[#102A43] overflow-hidden">
                    <img
                      src={project.image}
                      alt={`${project.title} — instalação solar de ${project.powerKwp} kWp em ${project.city}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B192C]/85 via-[#0B192C]/35 to-transparent p-4 flex items-end justify-between text-white">
                      <span className="font-mono text-lg font-bold text-[#FFB703] tabular-nums">
                        {project.powerKwp.toFixed(1).replace('.', ',')} kWp
                      </span>
                      <span className="text-xs font-medium text-slate-200">
                        {project.systemType} · {project.modules} placas
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-slate-500 mb-1.5">
                        {project.category} · {project.city}
                      </p>
                      <h3 className="font-display font-bold text-lg text-[#0B192C] mb-2">
                        {project.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        {project.summary}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Economia anual estimada</span>
                      <span className="font-mono font-bold text-[#10B981] text-sm tabular-nums">
                        {formatBRL(project.annualSavings)}/ano
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Client Testimonials adjacent to Portfolio */}
            <div className="mt-16 pt-14 border-t border-slate-200">
              <h3 className="font-display font-bold text-2xl text-[#0B192C] mb-8">
                O que dizem os clientes atendidos pela Mega Energia Solar
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CLIENT_TESTIMONIALS.map((dep) => (
                  <blockquote
                    key={dep.id}
                    className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 flex flex-col justify-between"
                  >
                    <div className="space-y-3 mb-6">
                      <p className="text-xs font-medium text-slate-500">
                        Antes: {dep.before}
                      </p>
                      <p className="text-sm text-[#0B192C] leading-relaxed font-medium">
                        “{dep.outcome}”
                      </p>
                    </div>
                    <footer className="pt-4 border-t border-slate-200">
                      <p className="font-display font-bold text-sm text-[#0B192C]">
                        {dep.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {dep.role} · {dep.company}
                      </p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT & QUOTE REQUEST */}
        <section id="contato" className="py-24 bg-[#F8FAFC] border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Contact Form */}
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
                <p className="text-sm font-semibold text-[#FB8500] mb-2">
                  Proposta Gratuita
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#0B192C] tracking-tight mb-2">
                  Solicite seu orçamento personalizado
                </h2>
                <p className="text-sm text-slate-600 mb-6">
                  Nossa equipe técnica em Quirinópolis analisa seu consumo e envia a proposta completa em até 24 horas úteis.
                </p>

                {leadSuccess ? (
                  <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 p-6 text-center space-y-4">
                    <CheckCircle2 className="w-10 h-10 text-[#10B981] mx-auto" />
                    <div>
                      <h3 className="font-display font-bold text-lg text-[#0B192C]">
                        Solicitação recebida com sucesso
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        Sua solicitação já foi registrada na Mega Energia Solar. Se preferir atendimento imediato, clique abaixo para falar no WhatsApp.
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a
                        href={COMPANY_INFO.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2.5 rounded-lg bg-[#10B981] text-white font-semibold text-sm hover:bg-emerald-600 transition-colors"
                      >
                        Abrir WhatsApp agora
                      </a>
                      <button
                        type="button"
                        onClick={() => setLeadSuccess(false)}
                        className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                      >
                        Enviar outra solicitação
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleLeadSubmit} noValidate className="space-y-4">
                    {leadError && (
                      <div
                        role="alert"
                        className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
                      >
                        {leadError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="lead-nome"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          Nome completo *
                        </label>
                        <input
                          id="lead-nome"
                          type="text"
                          value={leadNome}
                          onChange={(e) => setLeadNome(e.target.value)}
                          placeholder="Seu nome ou empresa"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="lead-telefone"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          WhatsApp / Telefone *
                        </label>
                        <input
                          id="lead-telefone"
                          type="tel"
                          value={leadTelefone}
                          onChange={(e) => setLeadTelefone(e.target.value)}
                          placeholder="(64) 99999-0000"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="lead-cidade"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          Cidade
                        </label>
                        <input
                          id="lead-cidade"
                          type="text"
                          value={leadCidade}
                          onChange={(e) => setLeadCidade(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="lead-tipo"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          Tipo de imóvel
                        </label>
                        <select
                          id="lead-tipo"
                          value={leadTipo}
                          onChange={(e) => setLeadTipo(e.target.value as PropertyType)}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B192C] bg-white focus:border-[#0B192C] focus:outline-none"
                        >
                          <option value="Residencial">Residencial</option>
                          <option value="Comercial">Comercial</option>
                          <option value="Rural">Rural</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="lead-conta"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          Conta média (R$)
                        </label>
                        <input
                          id="lead-conta"
                          type="number"
                          min={100}
                          value={leadConta}
                          onChange={(e) => setLeadConta(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="lead-msg"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Observações do projeto (opcional)
                      </label>
                      <textarea
                        id="lead-msg"
                        rows={3}
                        value={leadMensagem}
                        onChange={(e) => setLeadMensagem(e.target.value)}
                        placeholder="Ex: Telhado cerâmico, interesse em sistema OFF-GRID para fazenda, ampliação..."
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingLead}
                      className="w-full py-3.5 px-6 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] disabled:opacity-60 text-[#0B192C] font-bold text-sm transition-colors cursor-pointer"
                    >
                      {submittingLead ? 'Enviando solicitação...' : 'Receber Orçamento Gratuito'}
                    </button>
                  </form>
                )}
              </div>

              {/* Headquarters & Embedded Map */}
              <div className="lg:col-span-6 space-y-6">
                <div className="bg-[#0B192C] text-white rounded-2xl p-6 sm:p-8 space-y-5">
                  <h3 className="font-display font-bold text-2xl">
                    Visite nossa sede em Quirinópolis
                  </h3>
                  <div className="space-y-3.5 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-[#FFB703] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-white">Endereço Oficial · Todo o estado de Goiás</p>
                        <p className="text-slate-300">{COMPANY_INFO.address}</p>
                        <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                          CNPJ: {COMPANY_INFO.cnpj}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MessageCircle className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-white">WhatsApp / Celular</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
                          <a
                            href={COMPANY_INFO.whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-300 hover:text-[#10B981]"
                          >
                            {COMPANY_INFO.whatsappDisplay}
                          </a>
                          <span className="text-slate-500">/</span>
                          <a
                            href={COMPANY_INFO.whatsappSecondaryHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-300 hover:text-[#10B981]"
                          >
                            {COMPANY_INFO.whatsappSecondaryDisplay}
                          </a>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-[#FFB703] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-white">Telefone Fixo</p>
                        <a
                          href={COMPANY_INFO.phoneHref}
                          className="text-slate-300 hover:text-[#FFB703] font-mono tabular-nums"
                        >
                          {COMPANY_INFO.phoneDisplay}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-[#FFB703] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-white">E-mail Comercial</p>
                        <a
                          href={COMPANY_INFO.emailHref}
                          className="text-slate-300 hover:text-[#FFB703]"
                        >
                          {COMPANY_INFO.email}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Instagram className="w-5 h-5 text-[#FB8500] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-white">Instagram</p>
                        <a
                          href={COMPANY_INFO.instagramHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-300 hover:text-[#FFB703]"
                        >
                          {COMPANY_INFO.instagramHandle}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Embedded Map Container */}
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-[#0B192C] h-64 relative">
                  {showLiveMap ? (
                    <iframe
                      title="Mapa da Mega Energia Solar — Av. Dom Pedro I, nº 165 - Centro, Quirinópolis - GO"
                      src={COMPANY_INFO.mapEmbedUrl}
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <div className="w-full h-full relative bg-[#102A43] text-white flex flex-col justify-between p-5 overflow-hidden">
                      {/* Crisp street grid visual for Centro, Quirinópolis - GO */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 600 260"
                        className="absolute inset-0 w-full h-full opacity-30 pointer-events-none"
                        preserveAspectRatio="xMidYMid slice"
                      >
                        <path d="M0 70 H600 M0 135 H600 M0 205 H600" stroke="#94A3B8" strokeWidth="1.5" />
                        <path d="M110 0 V260 M250 0 V260 M390 0 V260 M510 0 V260" stroke="#94A3B8" strokeWidth="1.5" />
                        <path d="M0 135 H600" stroke="#FFB703" strokeWidth="3.5" />
                        <path d="M250 0 V260" stroke="#CBD5E1" strokeWidth="2.5" />
                      </svg>
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-[#FFB703]">
                          Centro · Quirinópolis - GO
                        </span>
                        <span className="text-xs font-mono text-slate-300 tabular-nums">
                          -18.4484, -50.4517
                        </span>
                      </div>
                      <div className="relative z-10 flex items-center gap-3 my-auto">
                        <div className="w-10 h-10 rounded-full bg-[#FFB703] text-[#0B192C] flex items-center justify-center shadow-lg shrink-0">
                          <MapPin className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-display font-bold text-sm text-white">
                            Mega Energia Solar — Sede Oficial
                          </p>
                          <p className="text-xs text-slate-200">
                            Av. Dom Pedro I, nº 165 - Centro, Quirinópolis, GO
                          </p>
                        </div>
                      </div>
                      <div className="relative z-10 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setShowLiveMap(true)}
                          className="px-3.5 py-2 rounded-lg bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-semibold text-xs transition-colors cursor-pointer"
                        >
                          Carregar mapa embutido
                        </button>
                        <a
                          href="https://www.google.com/maps/search/?api=1&query=Av.+Dom+Pedro+I,+165,+Centro,+Quirin%C3%B3polis,+GO"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 rounded-lg border border-white/20 hover:bg-white/10 text-white font-medium text-xs transition-colors"
                        >
                          Traçar rota no Google Maps
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#0B192C] text-slate-300 border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-white/10">
            <div className="space-y-3">
              <BrandLogo tone="light" />
              <p className="text-sm text-slate-400 max-w-sm">
                Atuando desde {COMPANY_INFO.foundedYear} com soluções elétricas, sistemas ON-GRID, OFF-GRID e usinas de investimentos em todo o estado de Goiás.
              </p>
              <p className="text-xs font-mono text-slate-400 tabular-nums">
                CNPJ: {COMPANY_INFO.cnpj}
              </p>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-display font-semibold text-white">Contato Direto</p>
              <p>{COMPANY_INFO.address}</p>
              <p className="font-mono tabular-nums">
                WhatsApp:{' '}
                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFB703]"
                >
                  {COMPANY_INFO.whatsappDisplay}
                </a>{' '}
                /{' '}
                <a
                  href={COMPANY_INFO.whatsappSecondaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFB703]"
                >
                  {COMPANY_INFO.whatsappSecondaryDisplay}
                </a>
              </p>
              <p className="font-mono tabular-nums">
                Fixo:{' '}
                <a href={COMPANY_INFO.phoneHref} className="hover:text-[#FFB703]">
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                E-mail:{' '}
                <a href={COMPANY_INFO.emailHref} className="hover:text-[#FFB703]">
                  {COMPANY_INFO.email}
                </a>
              </p>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-display font-semibold text-white">Acesso Rápido</p>
              <div className="flex flex-col space-y-1.5">
                <a href="#quem-somos" className="hover:text-[#FFB703]">
                  Quem Somos & Usinas de Investimento
                </a>
                <a href="#simulador" className="hover:text-[#FFB703]">
                  Simulador de Economia
                </a>
                <a href="#sistemas" className="hover:text-[#FFB703]">
                  Sistemas ON-GRID e OFF-GRID
                </a>
                <a
                  href={COMPANY_INFO.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFB703]"
                >
                  Instagram ({COMPANY_INFO.instagramHandle})
                </a>
                <button
                  type="button"
                  onClick={onOpenOwnerArea}
                  className="text-left text-slate-400 hover:text-white cursor-pointer"
                >
                  Área do Proprietário (ERP & CRM)
                </button>
              </div>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} Mega Energia Solar · CNPJ {COMPANY_INFO.cnpj} · Quirinópolis - GO. Todos os direitos reservados.
            </p>
            <p>Atendimento em todo o estado de Goiás</p>
          </div>
        </div>
      </footer>

      {/* FLOATING PULSING WHATSAPP BUTTON */}
      <a
        href={COMPANY_INFO.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar com a Mega Energia Solar pelo WhatsApp"
        className="fixed bottom-5 right-5 z-50 group no-print"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#10B981] animate-whatsapp-ring"
        />
        <span className="relative flex items-center gap-2.5 bg-[#10B981] hover:bg-emerald-600 text-white font-semibold text-sm px-4 py-3.5 rounded-full shadow-lg transition-transform group-hover:scale-105">
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
          <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
        </span>
      </a>
    </div>
  );
}

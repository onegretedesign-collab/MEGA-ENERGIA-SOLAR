import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  BatteryCharging,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Images,
  Instagram,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Pause,
  Phone,
  Play,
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
} from '../../constants/company';
import { useErp } from '../../context/ErpContext';
import { formatBRL } from '../../utils/solarCalculations';
import type { PortfolioProject, PropertyType, SystemType } from '../../types/solar';
import {
  AboutInstitutionalSection,
  BenefitsAndServicesSection,
} from './AboutCompanySection';
import { BrandLogo } from './BrandLogo';
import { ProjectDetailModal } from './ProjectDetailModal';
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

const HERO_SLIDES = [
  {
    src: GENERATED_IMAGES.hero,
    alt: 'Residência moderna em Goiás equipada com painéis solares fotovoltaicos instalados pela Mega Energia Solar ao pôr do sol',
  },
  {
    src: GENERATED_IMAGES.residential,
    alt: 'Casa contemporânea com sistema solar fotovoltaico ON-GRID instalado pela Mega Energia Solar',
  },
  {
    src: GENERATED_IMAGES.rural,
    alt: 'Propriedade rural em Goiás com usina fotovoltaica OFF-GRID e baterias da Mega Energia Solar',
  },
];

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
  const { addLeadFromSite, projetosPortfolio } = useErp();
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState<SystemType>('ON-GRID');
  const [portfolioFilter, setPortfolioFilter] = useState<'Todos' | PropertyType>('Todos');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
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

  useEffect(() => {
    if (heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  const visibleProjects =
    portfolioFilter === 'Todos'
      ? projetosPortfolio
      : projetosPortfolio.filter((p) => p.category === portfolioFilter);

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
    <div className="min-h-screen bg-white text-[#0B1622]">
      <PublicNavbar onOpenOwnerArea={onOpenOwnerArea} />

      <main>
        {/* SOLARA-MODEL FULL-BLEED PHOTOGRAPHIC HERO */}
        <section
          id="inicio"
          className="relative min-h-[860px] lg:min-h-[88vh] bg-[#0B1622] text-white overflow-hidden flex flex-col justify-between pt-28 pb-10"
        >
          {/* Full-bleed photographic background with crossfade */}
          <div className="absolute inset-0 pointer-events-none select-none">
            {HERO_SLIDES.map((slide, idx) => (
              <img
                key={slide.src}
                src={slide.src}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                  idx === heroSlide ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}
            {/* Solara directional midnight gradient scrim for razor-sharp contrast */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0B1622]/94 via-[#0B1622]/72 to-[#0B1622]/28"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B1622] via-transparent to-[#0B1622]/45"
            />
          </div>

          {/* Subtle animated solar energy line overlay */}
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
            viewBox="0 0 1440 720"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M0 560 H420 L480 500 H920 L980 440 H1440"
              stroke="#FFB703"
              strokeOpacity="0.4"
              strokeWidth="1.5"
              className="animate-solar-dash"
            />
          </svg>

          {/* Main Hero Content */}
          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-center py-8 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Editorial Copy */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 space-y-6"
              >
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/6 border border-white/15 backdrop-blur-md text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#14C38E]" aria-hidden="true" />
                  <span>DESDE 2019 · QUIRINÓPOLIS E TODO O ESTADO DE GOIÁS</span>
                </div>

                <h1 className="font-display font-extrabold tracking-tight text-4xl sm:text-5xl lg:text-[4rem] leading-[1.04] text-balance max-w-2xl">
                  Reduza sua conta de energia em até{' '}
                  <span className="text-[#FFB703]">90%.</span>
                </h1>

                <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed max-w-xl">
                  Soluções elétricas e energia solar fotovoltaica{' '}
                  <strong className="text-white font-semibold">ON-GRID, OFF-GRID</strong> e{' '}
                  <strong className="text-white font-semibold">Usinas de Investimentos</strong> com locação de 10 anos para residências, comércios, agronegócio e indústria.
                </p>

                {/* Solara Dual Pill Buttons */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <a
                    href="#simulador"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 text-[#0B1622] font-bold text-sm sm:text-base transition-all shadow-[0_10px_28px_rgba(255,183,3,0.3)] whitespace-nowrap"
                  >
                    <span>Simular minha economia</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                  </a>
                  <a
                    href={COMPANY_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/8 hover:bg-white/15 border border-white/20 backdrop-blur-md text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#14C38E]" aria-hidden="true" />
                    <span>Falar no WhatsApp</span>
                  </a>
                </div>

                {/* Inline Solara Checkmarks */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-200 pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#FFB703]" aria-hidden="true" />
                    <span>Projeto personalizado</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#FFB703]" aria-hidden="true" />
                    <span>Energia limpa</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#FFB703]" aria-hidden="true" />
                    <span>Mais independência</span>
                  </span>
                </div>

                {/* Official Headquarters Strip */}
                <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300/90">
                  <span>Av. Dom Pedro I, nº 165 - Centro · CEP {COMPANY_INFO.cep}</span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <a
                    href={COMPANY_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FFB703] font-mono tabular-nums"
                  >
                    {COMPANY_INFO.whatsappDisplay}
                  </a>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <a
                    href={COMPANY_INFO.whatsappSecondaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FFB703] font-mono tabular-nums"
                  >
                    {COMPANY_INFO.whatsappSecondaryDisplay}
                  </a>
                </div>
              </motion.div>

              {/* Right Column: Official Mega Energia Solar Logo + Frosted Glass Cards */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 flex flex-col justify-center gap-5"
              >
                {/* Official Logo Featured Directly with Transparent Background */}
                <div className="flex items-center justify-center px-2 py-2">
                  <img
                    src="https://i.postimg.cc/4NywBmM2/MEGA-ENERGIA-SOLAR-ESCRITA-BRANCA.png"
                    alt="Mega Energia Solar"
                    referrerPolicy="no-referrer"
                    className="w-full max-w-[460px] lg:max-w-[500px] h-auto object-contain -my-12 sm:-my-16"
                  />
                </div>

                {/* Right Bottom Frosted Glass Cards (Solara Signature) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-[#112132]/72 backdrop-blur-xl border border-white/15 p-5 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[#FFB703]/15 text-[#FFB703] flex items-center justify-center shrink-0">
                      <Zap className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-300">Geração comprovada</p>
                      <p className="font-display font-bold text-sm text-white leading-snug">
                        +1.850 MWh/ano · +240 clientes
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#112132]/72 backdrop-blur-xl border border-white/15 p-5 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[#14C38E]/15 text-[#14C38E] flex items-center justify-center shrink-0">
                      <Sun className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-300">Usinas de Investimento</p>
                      <p className="font-display font-bold text-sm text-white leading-snug">
                        Locação com contrato de 10 anos
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Bottom Hero Bar with Solara Carousel Controls */}
          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <a
              href="#beneficios"
              className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300 hover:text-[#FFB703] transition-colors"
            >
              <span className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center">
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>EXPLORE UMA NOVA ENERGIA</span>
            </a>

            {/* Solara Slide Counter & Controls */}
            <div
              role="group"
              aria-label="Galeria de projetos em destaque"
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[#0B1622]/75 backdrop-blur-md border border-white/15"
            >
              <span className="font-mono text-xs text-slate-300 tabular-nums">
                0{heroSlide + 1} / 0{HERO_SLIDES.length}
              </span>
              <div className="flex items-center gap-1.5">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setHeroSlide(idx)}
                    aria-label={`Mostrar imagem ${idx + 1} de ${HERO_SLIDES.length}`}
                    aria-pressed={heroSlide === idx}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      heroSlide === idx
                        ? 'w-6 bg-[#FFB703]'
                        : 'w-1.5 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setHeroPaused((p) => !p)}
                aria-label={heroPaused ? 'Retomar troca automática de imagens' : 'Pausar troca automática de imagens'}
                className="p-1 rounded-full text-slate-300 hover:text-white cursor-pointer"
              >
                {heroPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            </div>

            <span className="hidden sm:inline text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400">
              MEGA ENERGIA SOLAR / GOIÁS
            </span>
          </div>
        </section>

        {/* SOLARA WHITE TRUST & QUANTIFIED IMPACT STRIP */}
        <section className="bg-white border-b border-slate-100 py-7">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 items-center">
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[#F59E0B] whitespace-nowrap shrink-0">
                  <AnimatedCounter target={90} suffix="%" />
                </span>
                <span className="text-xs sm:text-sm text-slate-600 leading-tight">
                  Redução na conta de luz
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[#0B1622] whitespace-nowrap shrink-0">
                  <AnimatedCounter target={1850} prefix="+" suffix=" MWh" />
                </span>
                <span className="text-xs sm:text-sm text-slate-600 leading-tight">
                  Energia limpa gerada/ano
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[#0B1622] whitespace-nowrap shrink-0">
                  <AnimatedCounter target={240} prefix="+" />
                </span>
                <span className="text-xs sm:text-sm text-slate-600 leading-tight">
                  Clientes ativos em Goiás
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-[#10B981] whitespace-nowrap shrink-0">
                  <AnimatedCounter target={830} prefix="+" suffix=" t" />
                </span>
                <span className="text-xs sm:text-sm text-slate-600 leading-tight">
                  Toneladas de CO₂ evitadas
                </span>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="mt-6 h-[2px] w-full bg-gradient-to-r from-[#FFB703]/70 via-[#FFB703]/20 to-transparent"
            />
          </div>
        </section>

        {/* BENEFITS (#beneficios) + SERVICES & RURAL (#solucoes) */}
        <BenefitsAndServicesSection />

        {/* ON-GRID vs OFF-GRID SOLUTIONS (#sistemas) */}
        <section id="sistemas" className="py-24 bg-white scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">
                  ARQUITETURA FOTOVOLTAICA
                </p>
                <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B1622] leading-[1.12] tracking-tight text-balance">
                  ON-GRID ou OFF-GRID: a escolha certa para cada imóvel.
                </h2>
              </div>
              <div className="inline-flex p-1 bg-[#F4F6F9] rounded-full border border-slate-200/80 self-start">
                {(['ON-GRID', 'OFF-GRID'] as const).map((sys) => (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => setSelectedSystem(sys)}
                    aria-pressed={selectedSystem === sys}
                    className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      selectedSystem === sys
                        ? 'bg-[#0B1622] text-white'
                        : 'text-slate-600 hover:text-[#0B1622]'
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
                className={`rounded-[28px] p-8 sm:p-9 border transition-all ${
                  selectedSystem === 'ON-GRID'
                    ? 'bg-[#0B1622] text-white border-[#0B1622] shadow-[0_20px_50px_rgba(11,22,34,0.16)]'
                    : 'bg-[#F7F9FB] text-[#0B1622] border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="inline-flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        selectedSystem === 'ON-GRID'
                          ? 'bg-[#FFB703]/15 text-[#FFB703]'
                          : 'bg-[#FFF6DF] text-[#F59E0B]'
                      }`}
                    >
                      <Zap className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-2xl">Sistema ON-GRID</h3>
                      <p
                        className={`text-xs ${
                          selectedSystem === 'ON-GRID' ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Conectado à rede elétrica · Créditos de energia
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#14C38E] tabular-nums">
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
                      <CheckCircle2
                        className="w-4 h-4 text-[#14C38E] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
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
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 text-[#0B1622] font-bold text-sm transition-all"
                >
                  <span>Solicitar projeto ON-GRID</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                </a>
              </div>

              {/* OFF-GRID Card */}
              <div
                onClick={() => setSelectedSystem('OFF-GRID')}
                className={`rounded-[28px] p-8 sm:p-9 border transition-all ${
                  selectedSystem === 'OFF-GRID'
                    ? 'bg-[#0B1622] text-white border-[#0B1622] shadow-[0_20px_50px_rgba(11,22,34,0.16)]'
                    : 'bg-[#F7F9FB] text-[#0B1622] border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="inline-flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        selectedSystem === 'OFF-GRID'
                          ? 'bg-[#14C38E]/15 text-[#14C38E]'
                          : 'bg-emerald-50 text-[#10B981]'
                      }`}
                    >
                      <BatteryCharging className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-2xl">Sistema OFF-GRID</h3>
                      <p
                        className={`text-xs ${
                          selectedSystem === 'OFF-GRID' ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Isolado ou híbrido com baterias · Autonomia total
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#FFB703] tabular-nums">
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
                      <CheckCircle2
                        className="w-4 h-4 text-[#FFB703] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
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
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 text-[#0B1622] font-bold text-sm transition-all"
                >
                  <span>Solicitar projeto OFF-GRID</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SOLARA-MODEL FULL-BLEED DARK PHOTOGRAPHIC SIMULATOR (#simulador) */}
        <SavingsSimulator />

        {/* SOLARA-STYLE HORIZONTAL CONNECTED PROCESS TIMELINE (#processo) */}
        <section id="processo" className="py-24 bg-white scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">
                DA PRIMEIRA CONVERSA AO PRIMEIRO RAIO DE SOL
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-display font-bold text-[#0B1622] leading-[1.12] tracking-tight text-balance mb-3">
                Simples para você. Completo em cada etapa.
              </h2>
              <p className="text-base text-slate-500">
                5 etapas transparentes acompanhadas de perto pela nossa engenharia própria.
              </p>
            </div>

            <div className="relative">
              {/* Thin horizontal connecting line (desktop) matching Solara */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-7 left-[8%] right-[8%] h-px bg-slate-200"
              />
              <ol
                aria-label="Etapas do projeto solar"
                className="relative z-10 grid grid-cols-1 md:grid-cols-5 gap-8"
              >
                {TIMELINE_STEPS.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <motion.li
                      key={step.number}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.35, delay: index * 0.06 }}
                      className="flex flex-col items-start"
                    >
                      <div className="relative mb-6">
                        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-[#0B1622]">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#0B1622] text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                          {step.number}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#0B1622] mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                    </motion.li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* INTERACTIVE ENERGY FLOW DIAGRAM */}
        <SolarFlowDiagram />

        {/* QUEM SOMOS, O QUE NOS MOVE, USINAS DE INVESTIMENTOS, MVV & POLÍTICA SOCIOAMBIENTAL (#quem-somos) */}
        <AboutInstitutionalSection />

        {/* PORTFOLIO & SOCIAL PROOF (#projetos) */}
        <section id="projetos" className="py-24 bg-white scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">
                  PORTFÓLIO E RESULTADOS REAIS
                </p>
                <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B1622] leading-[1.12] tracking-tight text-balance">
                  Usinas entregues em Quirinópolis e em todo o estado de Goiás.
                </h2>
              </div>

              <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F4F6F9] rounded-full border border-slate-200/80 self-start">
                {(['Todos', 'Residencial', 'Comercial', 'Rural'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPortfolioFilter(cat)}
                    aria-pressed={portfolioFilter === cat}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      portfolioFilter === cat
                        ? 'bg-[#0B1622] text-white'
                        : 'text-slate-600 hover:text-[#0B1622]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {visibleProjects.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-[#F7F9FB] p-12 text-center">
                <p className="font-display font-bold text-base text-[#0B1622]">
                  Nenhum projeto cadastrado nesta categoria no momento.
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Selecione outra categoria acima para ver outras usinas entregues pela Mega Energia Solar.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {visibleProjects.map((project) => {
                  const coverImage = project.images[0] ?? GENERATED_IMAGES.residential;
                  const photoCount = project.images.length;
                  return (
                    <article
                      key={project.id}
                      className="rounded-3xl overflow-hidden border border-slate-200/80 bg-[#F7F9FB] flex flex-col group hover:border-[#FFB703]/70 hover:shadow-[0_16px_38px_rgba(11,22,34,0.08)] transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        aria-label={`Ampliar fotos e detalhes de ${project.title}`}
                        className="relative aspect-[4/3] bg-[#0B1622] overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB703]"
                      >
                        <img
                          src={coverImage}
                          alt={`${project.title} — instalação solar de ${project.powerKwp} kWp em ${project.city}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
                          {photoCount > 1 && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B1622]/85 text-white text-[11px] font-semibold backdrop-blur-sm">
                              <Images className="w-3 h-3 text-[#FFB703]" aria-hidden="true" />
                              <span>{photoCount} fotos</span>
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-[#0B1622] text-[11px] font-bold shadow-sm group-hover:bg-[#FFB703] transition-colors">
                            <Maximize2 className="w-3 h-3" aria-hidden="true" />
                            <span>Ampliar</span>
                          </span>
                        </div>
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1622]/90 via-[#0B1622]/35 to-transparent p-5 flex items-end justify-between text-white">
                          <span className="font-mono text-lg font-bold text-[#FFB703] tabular-nums">
                            {project.powerKwp.toFixed(1).replace('.', ',')} kWp
                          </span>
                          <span className="text-xs font-medium text-slate-200">
                            {project.systemType} · {project.modules} placas
                          </span>
                        </div>
                      </button>
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                            {project.category} · {project.city}
                          </p>
                          <h3 className="font-display font-bold text-lg text-[#0B1622] mb-2">
                            {project.title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed mb-4">
                            {project.summary}
                          </p>
                        </div>
                        <div className="pt-4 border-t border-slate-200/80 space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">Economia anual estimada</span>
                            <span className="font-mono font-bold text-[#10B981] text-sm tabular-nums">
                              {formatBRL(project.annualSavings)}/ano
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200/90 bg-white hover:border-[#0B1622] hover:bg-[#0B1622] hover:text-white text-xs font-semibold text-[#0B1622] transition-colors cursor-pointer"
                          >
                            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {photoCount > 1
                                ? `Ver detalhes e galeria (${photoCount} fotos)`
                                : 'Ampliar foto e detalhes'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <ProjectDetailModal
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
            />

            {/* Client Testimonials */}
            <div className="mt-16 pt-14 border-t border-slate-200">
              <h3 className="font-display font-bold text-2xl text-[#0B1622] mb-8">
                O que dizem os clientes atendidos pela Mega Energia Solar
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CLIENT_TESTIMONIALS.map((dep) => (
                  <blockquote
                    key={dep.id}
                    className="rounded-3xl bg-[#F7F9FB] border border-slate-200/80 p-7 flex flex-col justify-between"
                  >
                    <div className="space-y-3 mb-6">
                      <p className="text-xs font-medium text-slate-500">
                        Antes: {dep.before}
                      </p>
                      <p className="text-sm text-[#0B1622] leading-relaxed font-medium">
                        “{dep.outcome}”
                      </p>
                    </div>
                    <footer className="pt-4 border-t border-slate-200/80">
                      <p className="font-display font-bold text-sm text-[#0B1622]">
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

        {/* SOLARA-MODEL CONTACT & QUOTE REQUEST (#contato) */}
        <section id="contato" className="py-24 bg-[#F4F6F9] scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Column: Solara Editorial Copy + Official Headquarters & Map */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">
                    SEU NOVO COMEÇO É SOLAR
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B1622] leading-[1.12] tracking-tight text-balance mb-3">
                    A próxima conta de luz pode ser o início de uma mudança.
                  </h2>
                  <p className="text-base text-slate-500 leading-relaxed">
                    Conte um pouco sobre seu imóvel ou empresa. Nossa engenharia em Quirinópolis analisa seu consumo e envia a proposta completa em até 24 horas úteis.
                  </p>
                </div>

                {/* Official Headquarters Card */}
                <div className="rounded-[28px] bg-[#0B1622] text-white p-7 space-y-4 shadow-[0_18px_40px_rgba(11,22,34,0.14)]">
                  <h3 className="font-display font-bold text-xl">
                    Visite nossa sede em Quirinópolis
                  </h3>
                  <div className="space-y-3.5 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-[#FFB703] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-white">
                          Endereço Oficial · Todo o estado de Goiás
                        </p>
                        <p className="text-slate-300">{COMPANY_INFO.address}</p>
                        <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                          CNPJ: {COMPANY_INFO.cnpj}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MessageCircle
                        className="w-5 h-5 text-[#14C38E] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold text-white">WhatsApp / Celular</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
                          <a
                            href={COMPANY_INFO.whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-300 hover:text-[#14C38E]"
                          >
                            {COMPANY_INFO.whatsappDisplay}
                          </a>
                          <span className="text-slate-500">/</span>
                          <a
                            href={COMPANY_INFO.whatsappSecondaryHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-300 hover:text-[#14C38E]"
                          >
                            {COMPANY_INFO.whatsappSecondaryDisplay}
                          </a>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                        <Instagram
                          className="w-5 h-5 text-[#FF9500] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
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
                  </div>
                </div>

                {/* Embedded Map Container */}
                <div className="rounded-3xl overflow-hidden border border-slate-200 bg-[#0B1622] h-56 relative">
                  {showLiveMap ? (
                    <iframe
                      title="Mapa da Mega Energia Solar — Av. Dom Pedro I, nº 165 - Centro, Quirinópolis - GO"
                      src={COMPANY_INFO.mapEmbedUrl}
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <div className="w-full h-full relative bg-[#112132] text-white flex flex-col justify-between p-5 overflow-hidden">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 600 260"
                        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
                        preserveAspectRatio="xMidYMid slice"
                      >
                        <path
                          d="M0 70 H600 M0 135 H600 M0 205 H600"
                          stroke="#94A3B8"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M110 0 V260 M250 0 V260 M390 0 V260 M510 0 V260"
                          stroke="#94A3B8"
                          strokeWidth="1.5"
                        />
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
                        <div className="w-10 h-10 rounded-full bg-[#FFB703] text-[#0B1622] flex items-center justify-center shadow-lg shrink-0">
                          <MapPin className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-display font-bold text-sm text-white">
                            Mega Energia Solar — Sede Oficial
                          </p>
                          <p className="text-xs text-slate-200">
                            Av. Dom Pedro I, nº 165 - Centro, Quirinópolis, GO · CEP 75860-000
                          </p>
                        </div>
                      </div>
                      <div className="relative z-10 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setShowLiveMap(true)}
                          className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] text-[#0B1622] font-bold text-xs transition-all cursor-pointer"
                        >
                          Carregar mapa embutido
                        </button>
                        <a
                          href="https://www.google.com/maps/search/?api=1&query=Av.+Dom+Pedro+I,+165,+Centro,+Quirin%C3%B3polis,+GO"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-full border border-white/20 hover:bg-white/10 text-white font-medium text-xs transition-colors"
                        >
                          Traçar rota no Google Maps
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Solara Elevated Pure-White Form Card */}
              <div className="lg:col-span-6 bg-white border border-slate-200/80 rounded-[28px] p-7 sm:p-9 shadow-[0_18px_50px_rgba(11,22,34,0.06)]">
                <h3 className="text-2xl font-display font-bold text-[#0B1622] tracking-tight mb-1.5">
                  Vamos transformar sua energia?
                </h3>
                <p className="text-sm text-slate-500 mb-6">
                  Preencha os dados abaixo para solicitar seu orçamento gratuito.
                </p>

                {leadSuccess ? (
                  <div className="rounded-2xl bg-[#10B981]/10 border border-[#10B981]/30 p-7 text-center space-y-4">
                    <CheckCircle2 className="w-10 h-10 text-[#10B981] mx-auto" />
                    <div>
                      <h4 className="font-display font-bold text-lg text-[#0B1622]">
                        Solicitação recebida com sucesso
                      </h4>
                      <p className="text-sm text-slate-600 mt-1">
                        Sua solicitação já foi registrada na Mega Energia Solar. Se preferir atendimento imediato, fale conosco pelo WhatsApp.
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a
                        href={COMPANY_INFO.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-2.5 rounded-full bg-[#10B981] text-white font-semibold text-sm hover:bg-emerald-600 transition-colors"
                      >
                        Abrir WhatsApp agora
                      </a>
                      <button
                        type="button"
                        onClick={() => setLeadSuccess(false)}
                        className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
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
                        className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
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
                          placeholder="Como podemos chamar você?"
                          className="w-full rounded-xl bg-[#F4F6F9] border border-slate-200/90 px-4 py-3 text-sm text-[#0B1622] focus:bg-white focus:border-[#FFB703] focus:outline-none transition-colors"
                          required
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="lead-telefone"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          Telefone / WhatsApp *
                        </label>
                        <input
                          id="lead-telefone"
                          type="tel"
                          value={leadTelefone}
                          onChange={(e) => setLeadTelefone(e.target.value)}
                          placeholder="(64) 99999-0000"
                          className="w-full rounded-xl bg-[#F4F6F9] border border-slate-200/90 px-4 py-3 text-sm text-[#0B1622] focus:bg-white focus:border-[#FFB703] focus:outline-none transition-colors"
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
                          className="w-full rounded-xl bg-[#F4F6F9] border border-slate-200/90 px-4 py-3 text-sm text-[#0B1622] focus:bg-white focus:border-[#FFB703] focus:outline-none transition-colors"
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
                          className="w-full rounded-xl bg-[#F4F6F9] border border-slate-200/90 px-4 py-3 text-sm text-[#0B1622] focus:bg-white focus:border-[#FFB703] focus:outline-none transition-colors"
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
                          className="w-full rounded-xl bg-[#F4F6F9] border border-slate-200/90 px-4 py-3 text-sm font-mono tabular-nums text-[#0B1622] focus:bg-white focus:border-[#FFB703] focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="lead-msg"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Sobre o seu projeto (opcional)
                      </label>
                      <textarea
                        id="lead-msg"
                        rows={4}
                        value={leadMensagem}
                        onChange={(e) => setLeadMensagem(e.target.value)}
                        placeholder="Conte o que você está planejando: residência, comércio, fazenda, usina de investimento..."
                        className="w-full rounded-xl bg-[#F4F6F9] border border-slate-200/90 px-4 py-3 text-sm text-[#0B1622] focus:bg-white focus:border-[#FFB703] focus:outline-none transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingLead}
                      className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 disabled:opacity-60 text-[#0B1622] font-bold text-sm sm:text-base transition-all shadow-[0_10px_28px_rgba(255,183,3,0.28)] cursor-pointer"
                    >
                      <span>
                        {submittingLead ? 'Enviando solicitação...' : 'Solicitar meu orçamento'}
                      </span>
                      <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                    </button>

                    <ul className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <li className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#14C38E]" aria-hidden="true" />
                        <span>Análise do seu perfil de consumo</span>
                      </li>
                      <li className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#14C38E]" aria-hidden="true" />
                        <span>Solicitação sem compromisso</span>
                      </li>
                    </ul>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* SOLARA-STYLE SLEEK MIDNIGHT FOOTER */}
      <footer className="bg-[#0B1622] text-slate-300 border-t border-white/10 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-white/10">
            <div className="space-y-3">
              <BrandLogo tone="light" compact />
              <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
                Atuando desde {COMPANY_INFO.foundedYear} com soluções elétricas, sistemas ON-GRID, OFF-GRID e usinas de investimentos em todo o estado de Goiás.
              </p>
              <p className="text-xs font-mono text-slate-400 tabular-nums">
                CNPJ: {COMPANY_INFO.cnpj}
              </p>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-display font-semibold text-white">Contato Direto</p>
              <p className="text-slate-400">{COMPANY_INFO.address}</p>
              <p className="font-mono tabular-nums text-slate-300">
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
              <p className="font-mono tabular-nums text-slate-300">
                Fixo:{' '}
                <a href={COMPANY_INFO.phoneHref} className="hover:text-[#FFB703]">
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p className="text-slate-300">
                E-mail:{' '}
                <a href={COMPANY_INFO.emailHref} className="hover:text-[#FFB703]">
                  {COMPANY_INFO.email}
                </a>
              </p>
            </div>
            <div className="space-y-2.5 text-sm">
              <p className="font-display font-semibold text-white">Acesso Rápido</p>
              <div className="flex flex-col space-y-2">
                <a href="#simulador" className="inline-flex items-center gap-1.5 hover:text-[#FFB703]">
                  <span>Simular economia</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a href="#quem-somos" className="inline-flex items-center gap-1.5 hover:text-[#FFB703]">
                  <span>Quem Somos & Usinas de Investimento</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a href="#sistemas" className="inline-flex items-center gap-1.5 hover:text-[#FFB703]">
                  <span>Sistemas ON-GRID e OFF-GRID</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href={COMPANY_INFO.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#FFB703]"
                >
                  <span>Instagram ({COMPANY_INFO.instagramHandle})</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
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
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} Mega Energia Solar · CNPJ {COMPANY_INFO.cnpj} · Quirinópolis - GO. Todos os direitos reservados.
            </p>
            <p>O próximo passo é sustentável · Todo o estado de Goiás.</p>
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

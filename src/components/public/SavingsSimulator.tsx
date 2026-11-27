import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Info, Leaf, TrendingUp } from 'lucide-react';
import { buildWhatsAppUrl, GENERATED_IMAGES } from '../../constants/company';
import { calculateSolarSimulation, formatBRL } from '../../utils/solarCalculations';
import type { PropertyType, SystemType } from '../../types/solar';

const PROPERTY_TYPES: PropertyType[] = ['Residencial', 'Comercial', 'Rural'];

export function SavingsSimulator() {
  const [monthlyBill, setMonthlyBill] = useState<number>(850);
  const [propertyType, setPropertyType] = useState<PropertyType>('Residencial');
  const [systemType, setSystemType] = useState<SystemType>('ON-GRID');

  const sim = useMemo(
    () => calculateSolarSimulation(monthlyBill, propertyType, systemType),
    [monthlyBill, propertyType, systemType]
  );

  const sliderProgress = ((monthlyBill - 250) / (15000 - 250)) * 100;

  const whatsappResultHref = buildWhatsAppUrl(
    `Olá Mega Energia Solar! Fiz uma simulação no site:\n` +
      `• Imóvel: ${sim.propertyType} (${sim.systemType})\n` +
      `• Conta média mensal: ${formatBRL(sim.monthlyBill)}\n` +
      `• Sistema sugerido: ${sim.recommendedKwp} kWp (${sim.estimatedModules} placas)\n` +
      `• Economia anual estimada: ${formatBRL(sim.annualSavings)}\n` +
      `• Economia estimada em 25 anos: ${formatBRL(sim.savings25Years)}\n` +
      `Gostaria de receber um estudo técnico personalizado.`
  );

  return (
    <section
      id="simulador"
      className="relative py-24 lg:py-28 bg-[#0B1622] text-white overflow-hidden scroll-mt-16"
    >
      {/* Full-bleed dark architectural solar roof background (Solara signature model) */}
      <img
        src={GENERATED_IMAGES.hero}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-30 scale-105 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0B1622]/92 via-[#0B1622]/82 to-[#0B1622]/88 pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Solara Editorial Copy + Compact 25-year Curve */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFB703] mb-3">
                MENOS CUSTO. MAIS POSSIBILIDADES.
              </p>
              <h2 className="font-display font-bold text-4xl sm:text-5xl leading-[1.08] tracking-tight text-balance">
                Seu telhado pode render{' '}
                <span className="text-[#FFB703]">muito mais.</span>
              </h2>
            </div>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Descubra o potencial da energia solar com base na irradiação real de Quirinópolis e de todo o estado de Goiás. Ajuste o valor da sua fatura e veja o retorno em 1 ano e em 25 anos.
            </p>

            <div className="inline-flex items-center gap-2.5 text-sm text-slate-200">
              <TrendingUp className="w-4 h-4 text-[#14C38E] shrink-0" aria-hidden="true" />
              <span>Um investimento no seu futuro e no planeta — garantia de geração de 25 anos.</span>
            </div>

            {/* Frosted Compact 25-Year Projection Chart Card */}
            <div className="rounded-3xl bg-[#112132]/75 backdrop-blur-xl border border-white/12 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="text-xs font-semibold text-slate-200">
                  Economia acumulada em 25 anos vs. investimento ({sim.systemType})
                </p>
                <p className="text-xs font-mono text-[#FFB703] tabular-nums">
                  Ref. {formatBRL(sim.estimatedInvestment)}
                </p>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={sim.yearlyProjection}
                    margin={{ top: 6, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="simEcoGradSolara" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14C38E" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#14C38E" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis
                      dataKey="year"
                      tickFormatter={(v) => `Ano ${v}`}
                      stroke="#94A3B8"
                      fontSize={11}
                    />
                    <YAxis
                      tickFormatter={(v) =>
                        v >= 1000000
                          ? `R$ ${(v / 1000000).toFixed(1).replace('.', ',')}M`
                          : v >= 1000
                            ? `R$ ${Math.round(v / 1000)}k`
                            : `R$ ${v}`
                      }
                      stroke="#94A3B8"
                      fontSize={11}
                      width={68}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0E1D2D',
                        borderColor: 'rgba(255,255,255,0.16)',
                        borderRadius: '12px',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => [
                        formatBRL(Number(value)),
                        name === 'acumulado' ? 'Economia acumulada' : 'Investimento inicial',
                      ]}
                      labelFormatter={(label) => `Ano ${label}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="acumulado"
                      stroke="#14C38E"
                      strokeWidth={2.5}
                      fill="url(#simEcoGradSolara)"
                      animationDuration={500}
                    />
                    <Area
                      type="monotone"
                      dataKey="investimento"
                      stroke="#FFB703"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      fill="transparent"
                      animationDuration={500}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-[#14C38E]" aria-hidden="true" />
                  <strong className="font-mono text-white tabular-nums">
                    {sim.co2AvoidedTonsPerYear.toFixed(1).replace('.', ',')} t
                  </strong>{' '}
                  CO₂ evitadas/ano
                </span>
                <span className="font-mono tabular-nums text-slate-300">
                  {sim.recommendedKwp.toFixed(2).replace('.', ',')} kWp · {sim.estimatedModules} placas 550W · {sim.monthlyGenerationKwh.toLocaleString('pt-BR')} kWh/mês
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Iconic Solara Frosted Dark Glass Simulator Card */}
          <div className="lg:col-span-6">
            <div className="rounded-[28px] bg-[#122234]/82 backdrop-blur-xl border border-white/15 p-7 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.45)] space-y-6">
              {/* Top Row */}
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="sim-monthly-bill"
                  className="text-sm font-medium text-slate-300"
                >
                  Sua conta de luz mensal
                </label>
                <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-300 px-3 py-1 rounded-md border border-white/15 bg-white/5">
                  SIMULADOR
                </span>
              </div>

              {/* Giant Bill Display + Slider */}
              <div>
                <div className="flex items-baseline gap-1.5 mb-5">
                  <strong
                    data-testid="sim-bill-display"
                    className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight tabular-nums"
                  >
                    {formatBRL(monthlyBill)}
                  </strong>
                  <span className="text-base text-slate-400 font-medium">/mês</span>
                </div>

                <input
                  id="sim-monthly-bill"
                  type="range"
                  min={250}
                  max={15000}
                  step={50}
                  value={monthlyBill}
                  onChange={(e) => setMonthlyBill(Number(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #FFB703 0%, #FF9500 ${sliderProgress}%, rgba(255,255,255,0.16) ${sliderProgress}%, rgba(255,255,255,0.16) 100%)`,
                  }}
                  className="w-full solar-slider rounded-full"
                />

                <div className="flex justify-between text-xs font-mono text-slate-400 mt-2.5 tabular-nums">
                  <span>R$ 250</span>
                  <span>R$ 5.000</span>
                  <span>R$ 10.000</span>
                  <span>R$ 15.000</span>
                </div>
              </div>

              {/* Compact Property & System Selectors inside Glass Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/6 border border-white/10">
                  {PROPERTY_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPropertyType(type)}
                      aria-pressed={propertyType === type}
                      className={`py-1.5 px-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        propertyType === type
                          ? 'bg-white text-[#0B1622]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-white/6 border border-white/10">
                  {(['ON-GRID', 'OFF-GRID'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSystemType(mode)}
                      aria-pressed={systemType === mode}
                      className={`py-1.5 px-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        systemType === mode
                          ? 'bg-[#FFB703] text-[#0B1622]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Signature Solara Emerald Highlight Result */}
              <div className="pt-5 border-t border-white/12 space-y-4">
                <div>
                  <p className="text-sm text-slate-300 mb-1">Economia estimada em 1 ano*</p>
                  <strong
                    data-testid="sim-annual-savings"
                    className="block font-display text-4xl sm:text-5xl font-extrabold text-[#14C38E] tracking-tight tabular-nums"
                  >
                    {formatBRL(sim.annualSavings)}
                  </strong>
                  <p className="text-xs text-slate-400 mt-1.5">
                    Simulação considerando redução de até {sim.savingsPercent}% ({sim.propertyType} · {sim.systemType})
                  </p>
                </div>

                {/* Secondary Quantified Metrics (Zero Overlap Grid) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                    <p className="text-[11px] text-slate-400">Economia mensal</p>
                    <p
                      data-testid="sim-monthly-savings"
                      className="font-mono text-base font-bold text-white tabular-nums mt-0.5 whitespace-nowrap"
                    >
                      {formatBRL(sim.monthlySavings)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                    <p className="text-[11px] text-slate-400">Em 25 anos</p>
                    <p
                      data-testid="sim-25y-savings"
                      className="font-mono text-base font-bold text-[#FFB703] tabular-nums mt-0.5 whitespace-nowrap"
                    >
                      {formatBRL(sim.savings25Years)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                    <p className="text-[11px] text-slate-400">Payback estimado</p>
                    <p
                      data-testid="sim-payback"
                      className="font-mono text-base font-bold text-white tabular-nums mt-0.5 whitespace-nowrap"
                    >
                      {sim.paybackYears.toFixed(1).replace('.', ',')} anos
                    </p>
                  </div>
                </div>
              </div>

              {/* Signature Solara Full-Width Pill Amber CTA */}
              <a
                href={whatsappResultHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-gradient-to-r from-[#FFB703] to-[#FF9500] hover:brightness-105 text-[#0B1622] font-bold text-sm sm:text-base transition-all shadow-[0_10px_28px_rgba(255,183,3,0.28)]"
              >
                <span>Quero um estudo personalizado no WhatsApp</span>
                <ArrowUpRight className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              </a>

              <p className="flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  *Estimativa ilustrativa baseada na irradiação solar de Quirinópolis e Goiás. Tarifas, consumo, telhado e regras da Equatorial Goiás podem ajustar o projeto final. Atendimento direto: (64) 98422-5107.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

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
import { ArrowRight, Leaf, Sun, Zap } from 'lucide-react';
import { buildWhatsAppUrl } from '../../constants/company';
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
      `Gostaria de receber uma proposta técnica personalizada.`
  );

  return (
    <section id="simulador" className="py-24 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-[#FB8500] mb-2">
            Simulador de Economia Solar
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0B192C] tracking-tight text-balance mb-3">
            Calcule quanto você pode economizar nos próximos 25 anos
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Dimensionamento baseado na irradiação solar real de Quirinópolis e do Sudoeste Goiano. Ajuste o valor da sua conta de energia para ver o retorno instantaneamente.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Panel: Controls */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-7">
              {/* Property Type */}
              <div>
                <span className="block text-sm font-semibold text-[#0B192C] mb-3">
                  1. Tipo de imóvel
                </span>
                <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
                  {PROPERTY_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPropertyType(type)}
                      aria-pressed={propertyType === type}
                      className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        propertyType === type
                          ? 'bg-[#0B192C] text-white'
                          : 'text-slate-600 hover:text-[#0B192C]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* System Mode */}
              <div>
                <span className="block text-sm font-semibold text-[#0B192C] mb-3">
                  2. Modalidade do sistema
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                  {(['ON-GRID', 'OFF-GRID'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSystemType(mode)}
                      aria-pressed={systemType === mode}
                      className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        systemType === mode
                          ? 'bg-[#FFB703] text-[#0B192C]'
                          : 'text-slate-600 hover:text-[#0B192C]'
                      }`}
                    >
                      {mode === 'ON-GRID' ? 'ON-GRID (Rede)' : 'OFF-GRID (Baterias)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Monthly Bill Slider */}
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <label
                    htmlFor="sim-monthly-bill"
                    className="text-sm font-semibold text-[#0B192C]"
                  >
                    3. Valor médio da conta de luz
                  </label>
                  <span
                    data-testid="sim-bill-display"
                    className="font-mono text-2xl font-bold text-[#0B192C] tabular-nums"
                  >
                    {formatBRL(monthlyBill)}
                  </span>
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
                    background: `linear-gradient(to right, #FB8500 0%, #FFB703 ${sliderProgress}%, #E2E8F0 ${sliderProgress}%, #E2E8F0 100%)`,
                  }}
                  className="w-full solar-slider rounded-full"
                />
                <div className="flex justify-between text-xs font-mono text-slate-500 mt-2 tabular-nums">
                  <span>R$ 250</span>
                  <span>R$ 5.000</span>
                  <span>R$ 10.000</span>
                  <span>R$ 15.000</span>
                </div>
              </div>

              {/* Technical Sizing Summary */}
              <div className="pt-5 border-t border-slate-200 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Potência ideal</p>
                  <p className="font-mono text-base font-bold text-[#0B192C] tabular-nums">
                    {sim.recommendedKwp.toFixed(2).replace('.', ',')} kWp
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Módulos 550W</p>
                  <p className="font-mono text-base font-bold text-[#0B192C] tabular-nums">
                    {sim.estimatedModules} un.
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Geração média</p>
                  <p className="font-mono text-base font-bold text-[#10B981] tabular-nums">
                    {sim.monthlyGenerationKwh.toLocaleString('pt-BR')} kWh
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200">
              <a
                href={whatsappResultHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-sm transition-colors"
              >
                <span>Enviar simulação pelo WhatsApp</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <p className="text-xs text-slate-500 text-center mt-2.5">
                Atendimento direto em Quirinópolis · (64) 98422-5107
              </p>
            </div>
          </div>

          {/* Right Panel: Real-time Results & Animated Chart */}
          <div className="lg:col-span-7 bg-[#0B192C] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pb-6 border-b border-white/10">
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 mb-1">Economia mensal</p>
                  <p
                    data-testid="sim-monthly-savings"
                    className="font-mono text-2xl sm:text-[26px] font-bold text-[#10B981] tabular-nums whitespace-nowrap"
                  >
                    {formatBRL(sim.monthlySavings)}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Até {sim.savingsPercent}% de redução
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 mb-1">Economia anual</p>
                  <p
                    data-testid="sim-annual-savings"
                    className="font-mono text-2xl sm:text-[26px] font-bold text-white tabular-nums whitespace-nowrap"
                  >
                    {formatBRL(sim.annualSavings)}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">1º ano estimado</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 mb-1">Economia em 25 anos</p>
                  <p
                    data-testid="sim-25y-savings"
                    className="font-mono text-2xl sm:text-[26px] font-bold text-[#FFB703] tabular-nums whitespace-nowrap"
                  >
                    {formatBRL(sim.savings25Years)}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Com reajuste tarifário</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 mb-1">Payback estimado</p>
                  <p
                    data-testid="sim-payback"
                    className="font-mono text-2xl sm:text-[26px] font-bold text-white tabular-nums whitespace-nowrap"
                  >
                    {sim.paybackYears.toFixed(1).replace('.', ',')} anos
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    ~{sim.paybackMonths} meses
                  </p>
                </div>
              </div>

              {/* Animated Recharts Projection */}
              <div className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <p className="text-sm font-medium text-slate-200">
                    Curva de economia acumulada vs. investimento ({sim.systemType})
                  </p>
                  <p className="text-xs font-mono text-slate-400 tabular-nums">
                    Investimento ref.: {formatBRL(sim.estimatedInvestment)}
                  </p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={sim.yearlyProjection}
                      margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="simEcoGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis
                        dataKey="year"
                        tickFormatter={(v) => `Ano ${v}`}
                        stroke="#94A3B8"
                        fontSize={12}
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
                        fontSize={12}
                        width={72}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#102A43',
                          borderColor: 'rgba(255,255,255,0.15)',
                          borderRadius: '10px',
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
                        stroke="#10B981"
                        strokeWidth={2.5}
                        fill="url(#simEcoGrad)"
                        animationDuration={550}
                      />
                      <Area
                        type="monotone"
                        dataKey="investimento"
                        stroke="#FFB703"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        fill="transparent"
                        animationDuration={550}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                <span>
                  <strong className="font-mono text-white tabular-nums">
                    {sim.co2AvoidedTonsPerYear.toFixed(1).replace('.', ',')} t
                  </strong>{' '}
                  de CO₂ evitadas por ano
                </span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Sun className="w-4 h-4 text-[#FFB703]" aria-hidden="true" />
                <span>Garantia de geração de 25 anos</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#FB8500]" aria-hidden="true" />
                <span>Homologação completa na Equatorial Goiás</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

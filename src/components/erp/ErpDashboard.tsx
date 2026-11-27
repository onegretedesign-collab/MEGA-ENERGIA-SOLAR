import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  FileSpreadsheet,
  HardHat,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import {
  computeErpKpis,
  formatBRL,
  formatDateBR,
  getMaintenanceAlerts,
} from '../../utils/solarCalculations';
import type { ErpSection } from '../../types/solar';

interface ErpDashboardProps {
  onNavigate: (section: ErpSection) => void;
}

const DONUT_COLORS = ['#FFB703', '#10B981', '#0B192C', '#FB8500', '#38BDF8', '#6366F1'];

export function ErpDashboard({ onNavigate }: ErpDashboardProps) {
  const {
    orcamentos,
    contratos,
    instalacoes,
    gastos,
    manutencoes,
    locais,
    consumoGeracao,
    leads,
  } = useErp();

  const [donutMode, setDonutMode] = useState<'sistema' | 'cidade'>('sistema');

  const kpis = useMemo(
    () => computeErpKpis(orcamentos, contratos, instalacoes, gastos, manutencoes, locais),
    [orcamentos, contratos, instalacoes, gastos, manutencoes, locais]
  );

  const maintenanceAlerts = useMemo(
    () => getMaintenanceAlerts(manutencoes).slice(0, 4),
    [manutencoes]
  );

  const systemDistribution = useMemo(() => {
    const onGrid = contratos
      .filter((c) => c.tipoSistema === 'ON-GRID')
      .reduce((acc, c) => acc + c.valorTotal, 0);
    const offGrid = contratos
      .filter((c) => c.tipoSistema === 'OFF-GRID')
      .reduce((acc, c) => acc + c.valorTotal, 0);
    return [
      { name: 'ON-GRID', value: onGrid },
      { name: 'OFF-GRID', value: offGrid },
    ].filter((d) => d.value > 0);
  }, [contratos]);

  const cityDistribution = useMemo(() => {
    const byCity = new Map<string, number>();
    contratos.forEach((c) => {
      byCity.set(c.cidade, (byCity.get(c.cidade) || 0) + c.valorTotal);
    });
    return Array.from(byCity.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [contratos]);

  const activeDonutData = donutMode === 'sistema' ? systemDistribution : cityDistribution;

  const kpiCards = [
    {
      label: 'Faturamento do mês',
      value: formatBRL(kpis.faturamentoMes),
      sub: 'Contratos fechados em Nov/26',
      icon: Wallet,
      color: 'text-[#0B192C]',
      target: 'relatorios' as ErpSection,
    },
    {
      label: 'Lucro líquido',
      value: formatBRL(kpis.lucroLiquidoMes),
      sub: 'Após kits e despesas fixas',
      icon: TrendingUp,
      color: 'text-[#10B981]',
      target: 'relatorios' as ErpSection,
    },
    {
      label: 'Orçamentos em aberto',
      value: String(kpis.orcamentosEmAberto),
      sub: 'Em análise ou enviados',
      icon: FileSpreadsheet,
      color: 'text-[#FB8500]',
      target: 'orcamentos' as ErpSection,
    },
    {
      label: 'Instalações em andamento',
      value: String(kpis.instalacoesEmAndamento),
      sub: 'Obras ativas no Kanban',
      icon: HardHat,
      color: 'text-[#0B192C]',
      target: 'instalacoes' as ErpSection,
    },
    {
      label: 'Total instalado',
      value: `${kpis.totalKwpInstalados.toFixed(1).replace('.', ',')} kWp`,
      sub: `${locais.length} unidades consumidoras`,
      icon: Zap,
      color: 'text-[#FFB703]',
      target: 'clientes' as ErpSection,
    },
    {
      label: 'Manutenções agendadas',
      value: String(kpis.manutencoesAgendadas),
      sub: 'Preventivas e limpezas',
      icon: CalendarClock,
      color: 'text-[#0B192C]',
      target: 'clientes' as ErpSection,
    },
  ];

  return (
    <div className="space-y-8">
      {/* 6 KPI Grid */}
      <section aria-label="Indicadores principais">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => onNavigate(card.target)}
                className="text-left bg-white border border-slate-200 hover:border-[#0B192C]/40 rounded-xl p-5 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-slate-500">{card.label}</span>
                  <Icon className="w-4 h-4 text-slate-400 group-hover:text-[#FB8500] transition-colors" aria-hidden="true" />
                </div>
                <p className={`font-mono text-2xl font-bold tabular-nums ${card.color}`}>
                  {card.value}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>{card.sub}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Chart 1: Consumo vs. Geração Solar (kWh) */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display font-bold text-base text-[#0B192C]">
                Consumo vs. Geração Solar da Carteira (kWh)
              </h2>
              <p className="text-xs text-slate-500">
                Comparativo mensal entre consumo médio dos clientes e fornecimento fotovoltaico
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#10B981] tabular-nums whitespace-nowrap shrink-0">
              Superávit médio +14,2%
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={consumoGeracao} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashGenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="dashConsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B192C" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0B192C" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="mes" stroke="#64748B" fontSize={12} />
                <YAxis
                  stroke="#64748B"
                  fontSize={12}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                  width={48}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192C',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [
                    `${Number(value).toLocaleString('pt-BR')} kWh`,
                    name === 'geracaoKwh' ? 'Geração Solar' : 'Consumo Clientes',
                  ]}
                />
                <Legend
                  formatter={(value) =>
                    value === 'geracaoKwh' ? 'Geração Solar (kWh)' : 'Consumo (kWh)'
                  }
                />
                <Area
                  type="monotone"
                  dataKey="geracaoKwh"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#dashGenGrad)"
                  animationDuration={700}
                />
                <Area
                  type="monotone"
                  dataKey="consumoKwh"
                  stroke="#0B192C"
                  strokeWidth={2}
                  fill="url(#dashConsGrad)"
                  animationDuration={700}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Donut ON-GRID vs OFF-GRID / Cidade */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display font-bold text-base text-[#0B192C]">
                Distribuição de Vendas
              </h2>
              <p className="text-xs text-slate-500">Volume contratado (R$)</p>
            </div>
            <div className="inline-flex p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setDonutMode('sistema')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  donutMode === 'sistema'
                    ? 'bg-[#0B192C] text-white'
                    : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                Sistema
              </button>
              <button
                type="button"
                onClick={() => setDonutMode('cidade')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  donutMode === 'cidade'
                    ? 'bg-[#0B192C] text-white'
                    : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                Cidade
              </button>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeDonutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={3}
                  animationDuration={650}
                >
                  {activeDonutData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192C',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  formatter={(value) => formatBRL(Number(value))}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-slate-100 text-xs">
            {activeDonutData.map((entry, idx) => (
              <div key={entry.name} className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 truncate text-slate-600">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                  />
                  <span className="truncate">{entry.name}</span>
                </span>
                <span className="font-mono font-semibold text-[#0B192C] tabular-nums shrink-0">
                  {formatBRL(entry.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Secondary Row: Receitas vs Gastos BarChart + Preventive Maintenance & Site Leads */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Chart 2: Receitas vs Gastos */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="mb-5">
            <h2 className="font-display font-bold text-base text-[#0B192C]">
              Receitas vs. Gastos e Fornecimentos (R$)
            </h2>
            <p className="text-xs text-slate-500">
              Evolução mensal do fluxo de caixa operacional da Mega Energia Solar
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={consumoGeracao} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="mes" stroke="#64748B" fontSize={12} />
                <YAxis
                  stroke="#64748B"
                  fontSize={12}
                  tickFormatter={(v) => `R$ ${Math.round(v / 1000)}k`}
                  width={62}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192C',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [
                    formatBRL(Number(value)),
                    name === 'receita' ? 'Receita Bruta' : 'Gastos e Fornecimentos',
                  ]}
                />
                <Legend
                  formatter={(value) =>
                    value === 'receita' ? 'Receitas (R$)' : 'Gastos e Kits (R$)'
                  }
                />
                <Bar
                  dataKey="receita"
                  fill="#FFB703"
                  radius={[5, 5, 0, 0]}
                  animationDuration={700}
                />
                <Bar
                  dataKey="gastos"
                  fill="#102A43"
                  radius={[5, 5, 0, 0]}
                  animationDuration={700}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts & Site Leads */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-base text-[#0B192C]">
                Alertas de Manutenção Preventiva
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('clientes')}
                className="text-xs font-semibold text-[#FB8500] hover:underline cursor-pointer"
              >
                Ver agenda
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {maintenanceAlerts.map(({ manutencao, daysUntil, severity }) => (
                <div key={manutencao.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B192C] truncate">
                      {manutencao.clienteNome}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {manutencao.localRotulo} · {manutencao.tipo}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-mono font-semibold inline-flex items-center gap-1 ${
                        severity === 'atrasada'
                          ? 'text-red-600'
                          : severity === 'proxima'
                          ? 'text-amber-600'
                          : 'text-[#10B981]'
                      }`}
                    >
                      {severity !== 'em-dia' && <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>
                        {daysUntil < 0
                          ? `Vencida há ${Math.abs(daysUntil)}d`
                          : daysUntil <= 30
                          ? `Em ${daysUntil} dias`
                          : formatDateBR(manutencao.proximaPreventiva)}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-sm text-[#0B192C]">
                Últimos Leads do Site ({leads.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('orcamentos')}
                className="text-xs font-semibold text-[#0B192C] hover:text-[#FB8500] cursor-pointer"
              >
                Criar orçamento
              </button>
            </div>
            {leads.length === 0 ? (
              <p className="text-xs text-slate-500">Nenhuma solicitação recebida pelo site ainda.</p>
            ) : (
              <div className="space-y-2.5">
                {leads.slice(0, 2).map((lead) => (
                  <div key={lead.id} className="rounded-lg bg-slate-50 p-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0B192C] truncate">{lead.nome}</p>
                      <p className="text-slate-500 truncate">
                        {lead.tipoImovel} · {lead.cidade} · {lead.telefone}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#10B981] tabular-nums shrink-0">
                      {formatBRL(lead.contaMensal)}/mês
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

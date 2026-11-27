import type {
  Contrato,
  FinancialPeriod,
  FornecimentoGasto,
  Instalacao,
  LocalInstalacao,
  Manutencao,
  Orcamento,
  PropertyType,
  SystemType,
} from '../types/solar';

export interface SolarSimulationResult {
  monthlyBill: number;
  propertyType: PropertyType;
  systemType: SystemType;
  savingsPercent: number;
  monthlySavings: number;
  annualSavings: number;
  savings25Years: number;
  estimatedInvestment: number;
  paybackYears: number;
  paybackMonths: number;
  recommendedKwp: number;
  estimatedModules: number;
  monthlyGenerationKwh: number;
  co2AvoidedTonsPerYear: number;
  yearlyProjection: { year: number; acumulado: number; investimento: number }[];
}

const TARIFF_BRL_PER_KWH = 0.96; // Média Equatorial Goiás
const GENERATION_PER_KWP_MONTH = 132; // Quirinópolis-GO alta irradiação (~5.5 HSP)
const MODULE_WATTS = 550;

export function calculateSolarSimulation(
  monthlyBill: number,
  propertyType: PropertyType,
  systemType: SystemType = 'ON-GRID'
): SolarSimulationResult {
  const safeBill = Math.max(150, Math.min(50000, Number(monthlyBill) || 150));

  // Savings % reflects real Brazilian Lei 14.300 + Quirinópolis irradiation
  const baseSavingsPercent =
    propertyType === 'Rural' ? 0.9 : propertyType === 'Comercial' ? 0.89 : 0.88;
  const savingsPercent =
    systemType === 'OFF-GRID' ? Math.min(0.95, baseSavingsPercent + 0.05) : baseSavingsPercent;

  const monthlySavings = Math.round(safeBill * savingsPercent);
  const annualSavings = monthlySavings * 12;

  const estimatedConsumptionKwh = safeBill / TARIFF_BRL_PER_KWH;
  const rawKwp = Math.max(2.2, estimatedConsumptionKwh / GENERATION_PER_KWP_MONTH);
  const estimatedModules = Math.max(4, Math.ceil((rawKwp * 1000) / MODULE_WATTS));
  const recommendedKwp = Number(((estimatedModules * MODULE_WATTS) / 1000).toFixed(2));
  const monthlyGenerationKwh = Math.round(recommendedKwp * GENERATION_PER_KWP_MONTH);

  // Price per kWp scales down slightly with larger systems; OFF-GRID adds LiFePO4 battery bank
  const baseCostPerKwp =
    recommendedKwp > 30 ? 3150 : recommendedKwp > 12 ? 3450 : 3850;
  const systemMultiplier = systemType === 'OFF-GRID' ? 1.48 : 1.0;
  const propertyMultiplier = propertyType === 'Rural' ? 1.05 : 1.0;
  const estimatedInvestment = Math.round(
    recommendedKwp * baseCostPerKwp * systemMultiplier * propertyMultiplier
  );

  // 25-year savings with 5.5% annual energy tariff inflation & 0.5% annual panel degradation
  let savings25Years = 0;
  const yearlyProjection: { year: number; acumulado: number; investimento: number }[] = [];
  for (let year = 1; year <= 25; year++) {
    const inflationFactor = Math.pow(1.055, year - 1);
    const degradationFactor = Math.pow(0.995, year - 1);
    const yearSaving = annualSavings * inflationFactor * degradationFactor;
    savings25Years += yearSaving;
    if (year === 1 || year === 3 || year === 5 || year === 10 || year === 15 || year === 20 || year === 25) {
      yearlyProjection.push({
        year,
        acumulado: Math.round(savings25Years),
        investimento: estimatedInvestment,
      });
    }
  }

  const paybackMonths = Math.max(18, Math.round(estimatedInvestment / Math.max(1, monthlySavings)));
  const paybackYears = Number((paybackMonths / 12).toFixed(1));
  // ~0.084 kg CO2 per kWh avoided in Brazilian grid mix (industrial/thermal offset factor)
  const co2AvoidedTonsPerYear = Number(((monthlyGenerationKwh * 12 * 0.00045)).toFixed(2));

  return {
    monthlyBill: safeBill,
    propertyType,
    systemType,
    savingsPercent: Math.round(savingsPercent * 100),
    monthlySavings,
    annualSavings,
    savings25Years: Math.round(savings25Years),
    estimatedInvestment,
    paybackYears,
    paybackMonths,
    recommendedKwp,
    estimatedModules,
    monthlyGenerationKwh,
    co2AvoidedTonsPerYear,
    yearlyProjection,
  };
}

export function suggestSystemFromConsumption(
  consumoMedioKwh: number,
  tipoSistema: SystemType
): {
  quantidadePlacas: number;
  potenciaKwp: number;
  inversor: string;
  custoEstimado: number;
  valorSugerido: number;
} {
  const safeKwh = Math.max(150, Number(consumoMedioKwh) || 150);
  const rawKwp = safeKwh / GENERATION_PER_KWP_MONTH;
  const quantidadePlacas = Math.max(4, Math.ceil((rawKwp * 1000) / MODULE_WATTS));
  const potenciaKwp = Number(((quantidadePlacas * MODULE_WATTS) / 1000).toFixed(2));

  let inversor = 'WEG SIW200G M050 (5 kW)';
  if (tipoSistema === 'OFF-GRID') {
    inversor =
      potenciaKwp > 12
        ? 'Deye Híbrido 15 kW + Banco LiFePO4 30 kWh'
        : 'Deye Híbrido 8 kW + Banco LiFePO4 15 kWh';
  } else if (potenciaKwp > 40) {
    inversor = 'Sungrow SG75CX-P2 Trifásico (75 kW)';
  } else if (potenciaKwp > 15) {
    inversor = 'Growatt MAC 25KTL3-XL (25 kW)';
  } else if (potenciaKwp > 7) {
    inversor = 'Growatt MIN 10KTL-X (10 kW)';
  }

  const baseCostPerKwp = tipoSistema === 'OFF-GRID' ? 3700 : potenciaKwp > 25 ? 2150 : 2450;
  const custoEstimado = Math.round(potenciaKwp * baseCostPerKwp);
  const valorSugerido = Math.round(custoEstimado / 0.72); // ~28% gross margin

  return {
    quantidadePlacas,
    potenciaKwp,
    inversor,
    custoEstimado,
    valorSugerido,
  };
}

export function calculateMarginPercent(valorTotal: number, custoEstimado: number): number {
  if (!valorTotal || valorTotal <= 0) return 0;
  return Number((((valorTotal - custoEstimado) / valorTotal) * 100).toFixed(1));
}

export interface ProjectMarginRow {
  contratoId: string;
  codigo: string;
  clienteNome: string;
  cidade: string;
  tipoSistema: SystemType;
  potenciaKwp: number;
  receita: number;
  custosVinculados: number;
  lucro: number;
  margemPercent: number;
}

export interface FinancialReportSummary {
  receitaBruta: number;
  custosFornecimento: number;
  despesasOperacionais: number;
  lucroLiquido: number;
  margemLiquidaPercent: number;
  contratosNoPeriodo: number;
  margemPorProjeto: ProjectMarginRow[];
}

export function isDateInPeriod(
  isoDate: string,
  period: FinancialPeriod,
  referenceDate: Date,
  customStart?: string,
  customEnd?: string
): boolean {
  if (!isoDate) return false;
  const date = new Date(`${isoDate.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return false;

  if (period === 'personalizado') {
    const start = customStart ? new Date(`${customStart}T00:00:00`) : new Date('2020-01-01');
    const end = customEnd ? new Date(`${customEnd}T23:59:59`) : new Date('2035-12-31');
    return date >= start && date <= end;
  }

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth();

  if (period === 'mensal') {
    return date.getFullYear() === refYear && date.getMonth() === refMonth;
  }

  if (period === 'trimestral') {
    const threeMonthsAgo = new Date(refYear, refMonth - 2, 1);
    const endOfRefMonth = new Date(refYear, refMonth + 1, 0, 23, 59, 59);
    return date >= threeMonthsAgo && date <= endOfRefMonth;
  }

  // anual: last 12 months
  const twelveMonthsAgo = new Date(refYear, refMonth - 11, 1);
  const endOfRefMonth = new Date(refYear, refMonth + 1, 0, 23, 59, 59);
  return date >= twelveMonthsAgo && date <= endOfRefMonth;
}

export function computeFinancialReport(
  contratos: Contrato[],
  gastos: FornecimentoGasto[],
  instalacoes: Instalacao[],
  period: FinancialPeriod,
  referenceDate: Date = new Date('2026-11-27T12:00:00'),
  customStart?: string,
  customEnd?: string
): FinancialReportSummary {
  const filteredContratos = contratos.filter((c) =>
    isDateInPeriod(c.dataAssinatura, period, referenceDate, customStart, customEnd)
  );
  const filteredGastos = gastos.filter((g) =>
    isDateInPeriod(g.data, period, referenceDate, customStart, customEnd)
  );

  const receitaBruta = filteredContratos.reduce((sum, c) => sum + c.valorTotal, 0);
  const despesasOperacionais = filteredGastos
    .filter((g) => g.categoria === 'Despesa Fixa')
    .reduce((sum, g) => sum + g.valor, 0);
  const custosFornecimento = filteredGastos
    .filter((g) => g.categoria !== 'Despesa Fixa')
    .reduce((sum, g) => sum + g.valor, 0);

  const lucroLiquido = receitaBruta - custosFornecimento - despesasOperacionais;
  const margemLiquidaPercent =
    receitaBruta > 0 ? Number(((lucroLiquido / receitaBruta) * 100).toFixed(1)) : 0;

  const instByContrato = new Map<string, string>();
  instalacoes.forEach((inst) => instByContrato.set(inst.contratoId, inst.id));

  const margemPorProjeto: ProjectMarginRow[] = filteredContratos.map((c) => {
    const linkedInstId = instByContrato.get(c.id);
    const linkedExpenses = gastos
      .filter(
        (g) =>
          g.categoria !== 'Despesa Fixa' &&
          ((linkedInstId && g.instalacaoId === linkedInstId) ||
            (g.obraNome && g.obraNome.toLowerCase().includes(c.clienteNome.toLowerCase().split(' ')[0])))
      )
      .reduce((sum, g) => sum + g.valor, 0);

    // Fallback proportional kit estimate if no individual expense rows linked yet
    const custosVinculados = linkedExpenses > 0 ? linkedExpenses : Math.round(c.valorTotal * 0.64);
    const lucro = c.valorTotal - custosVinculados;
    const margemPercent = calculateMarginPercent(c.valorTotal, custosVinculados);

    return {
      contratoId: c.id,
      codigo: c.codigo,
      clienteNome: c.clienteNome,
      cidade: c.cidade,
      tipoSistema: c.tipoSistema,
      potenciaKwp: c.potenciaKwp,
      receita: c.valorTotal,
      custosVinculados,
      lucro,
      margemPercent,
    };
  });

  return {
    receitaBruta,
    custosFornecimento,
    despesasOperacionais,
    lucroLiquido,
    margemLiquidaPercent,
    contratosNoPeriodo: filteredContratos.length,
    margemPorProjeto,
  };
}

export interface ErpKpis {
  faturamentoMes: number;
  lucroLiquidoMes: number;
  orcamentosEmAberto: number;
  instalacoesEmAndamento: number;
  totalKwpInstalados: number;
  manutencoesAgendadas: number;
}

export function computeErpKpis(
  orcamentos: Orcamento[],
  contratos: Contrato[],
  instalacoes: Instalacao[],
  gastos: FornecimentoGasto[],
  manutencoes: Manutencao[],
  locais: LocalInstalacao[],
  referenceDate: Date = new Date('2026-11-27T12:00:00')
): ErpKpis {
  const monthReport = computeFinancialReport(contratos, gastos, instalacoes, 'mensal', referenceDate);

  const orcamentosEmAberto = orcamentos.filter(
    (o) => o.status === 'Em Análise' || o.status === 'Enviado'
  ).length;

  const instalacoesEmAndamento = instalacoes.filter((i) => i.etapaIndex < 6).length;

  const totalKwpInstalados = Number(
    locais.reduce((sum, l) => sum + l.potenciaKwp, 0).toFixed(1)
  );

  const manutencoesAgendadas = manutencoes.filter((m) => m.status === 'Agendada').length;

  return {
    faturamentoMes: monthReport.receitaBruta,
    lucroLiquidoMes: monthReport.lucroLiquido,
    orcamentosEmAberto,
    instalacoesEmAndamento,
    totalKwpInstalados,
    manutencoesAgendadas,
  };
}

export interface MaintenanceAlert {
  manutencao: Manutencao;
  daysUntil: number;
  severity: 'atrasada' | 'proxima' | 'em-dia';
}

export function getMaintenanceAlerts(
  manutencoes: Manutencao[],
  referenceDate: Date = new Date('2026-11-27T12:00:00')
): MaintenanceAlert[] {
  return manutencoes
    .map((m) => {
      const target = new Date(`${m.proximaPreventiva.slice(0, 10)}T12:00:00`);
      const diffMs = target.getTime() - referenceDate.getTime();
      const daysUntil = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      const severity: MaintenanceAlert['severity'] =
        daysUntil < 0 ? 'atrasada' : daysUntil <= 30 ? 'proxima' : 'em-dia';
      return { manutencao: m, daysUntil, severity };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function buildCsvContent(headers: string[], rows: (string | number)[][]): string {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(';') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [headers.map(escapeCell).join(';')];
  for (const row of rows) {
    lines.push(row.map(escapeCell).join(';'));
  }
  return '\uFEFF' + lines.join('\n');
}

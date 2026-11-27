import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsvContent,
  calculateMarginPercent,
  calculateSolarSimulation,
  computeErpKpis,
  computeFinancialReport,
  getMaintenanceAlerts,
  suggestSystemFromConsumption,
} from './solarCalculations';
import type {
  Contrato,
  FornecimentoGasto,
  Instalacao,
  LocalInstalacao,
  Manutencao,
  Orcamento,
} from '../types/solar';

test('calculateSolarSimulation computes realistic savings and payback for Residencial ON-GRID', () => {
  const res = calculateSolarSimulation(1000, 'Residencial', 'ON-GRID');
  assert.equal(res.monthlyBill, 1000);
  assert.equal(res.savingsPercent, 88);
  assert.equal(res.monthlySavings, 880);
  assert.equal(res.annualSavings, 10560);
  assert.ok(res.savings25Years > res.annualSavings * 25, '25-year savings should reflect tariff inflation');
  assert.ok(res.paybackYears >= 2 && res.paybackYears <= 6, 'Payback should be realistic (2-6 years)');
  assert.ok(res.recommendedKwp >= 6 && res.recommendedKwp <= 12);
  assert.equal(res.yearlyProjection.length, 7);
});

test('calculateSolarSimulation scales investment up for Rural OFF-GRID battery systems', () => {
  const onGrid = calculateSolarSimulation(1500, 'Rural', 'ON-GRID');
  const offGrid = calculateSolarSimulation(1500, 'Rural', 'OFF-GRID');
  assert.ok(offGrid.estimatedInvestment > onGrid.estimatedInvestment);
  assert.ok(offGrid.savingsPercent >= onGrid.savingsPercent);
});

test('suggestSystemFromConsumption sizes modules, power, and positive margin', () => {
  const sized = suggestSystemFromConsumption(950, 'ON-GRID');
  assert.ok(sized.quantidadePlacas >= 12);
  assert.ok(sized.potenciaKwp > 6);
  assert.ok(sized.valorSugerido > sized.custoEstimado);
  const margin = calculateMarginPercent(sized.valorSugerido, sized.custoEstimado);
  assert.ok(margin >= 25 && margin <= 32);
});

test('computeFinancialReport filters by period and computes net profit accurately', () => {
  const contratos: Contrato[] = [
    {
      id: 'c1',
      ownerId: 'u1',
      codigo: 'MES-2026-01',
      clienteId: 'cli1',
      clienteNome: 'João Silva',
      cidade: 'Quirinópolis',
      tipoSistema: 'ON-GRID',
      potenciaKwp: 11,
      valorTotal: 40000,
      formaPagamento: 'Financiado',
      parcelasTotal: 48,
      parcelasPagas: 2,
      dataAssinatura: '2026-11-10',
      prazoEntrega: '2026-12-10',
      garantiaPlacasAnos: 25,
      garantiaInversorAnos: 10,
      garantiaMaoObraAnos: 5,
      createdAt: '2026-11-10',
    },
    {
      id: 'c2',
      ownerId: 'u1',
      codigo: 'MES-2026-02',
      clienteId: 'cli2',
      clienteNome: 'Maria Souza',
      cidade: 'Rio Verde',
      tipoSistema: 'OFF-GRID',
      potenciaKwp: 8.8,
      valorTotal: 55000,
      formaPagamento: 'À Vista',
      parcelasTotal: 1,
      parcelasPagas: 1,
      dataAssinatura: '2026-05-15',
      prazoEntrega: '2026-06-20',
      garantiaPlacasAnos: 25,
      garantiaInversorAnos: 10,
      garantiaMaoObraAnos: 5,
      createdAt: '2026-05-15',
    },
  ];
  const gastos: FornecimentoGasto[] = [
    {
      id: 'g1',
      ownerId: 'u1',
      fornecedor: 'Aldo Solar',
      descricao: 'Kit 11 kWp',
      categoria: 'Kit Fotovoltaico',
      instalacaoId: 'inst1',
      obraNome: 'João Silva',
      valor: 22000,
      data: '2026-11-12',
      statusEntrega: 'Entregue na Obra',
      createdAt: '2026-11-12',
    },
    {
      id: 'g2',
      ownerId: 'u1',
      fornecedor: 'Aluguel Escritório',
      descricao: 'Sede Av. Dom Pedro I',
      categoria: 'Despesa Fixa',
      valor: 4000,
      data: '2026-11-05',
      statusEntrega: 'Pago',
      createdAt: '2026-11-05',
    },
  ];
  const instalacoes: Instalacao[] = [
    {
      id: 'inst1',
      ownerId: 'u1',
      contratoId: 'c1',
      clienteNome: 'João Silva',
      cidade: 'Quirinópolis',
      tipoSistema: 'ON-GRID',
      potenciaKwp: 11,
      etapaIndex: 4,
      equipeTecnica: 'Equipe Alpha',
      dataPrevista: '2026-12-08',
      createdAt: '2026-11-11',
    },
  ];

  const refDate = new Date('2026-11-27T12:00:00');
  const monthly = computeFinancialReport(contratos, gastos, instalacoes, 'mensal', refDate);
  assert.equal(monthly.receitaBruta, 40000);
  assert.equal(monthly.custosFornecimento, 22000);
  assert.equal(monthly.despesasOperacionais, 4000);
  assert.equal(monthly.lucroLiquido, 14000);
  assert.equal(monthly.margemLiquidaPercent, 35);
  assert.equal(monthly.margemPorProjeto.length, 1);

  const annual = computeFinancialReport(contratos, gastos, instalacoes, 'anual', refDate);
  assert.equal(annual.receitaBruta, 95000);
});

test('getMaintenanceAlerts sorts overdue and upcoming preventive alerts', () => {
  const manutencoes: Manutencao[] = [
    {
      id: 'm1',
      ownerId: 'u1',
      clienteId: 'cli1',
      clienteNome: 'Cliente A',
      localId: 'loc1',
      localRotulo: 'Fazenda A',
      tipo: 'Preventiva',
      dataRealizacao: '2026-05-01',
      proximaPreventiva: '2026-11-15',
      tecnico: 'Carlos',
      custo: 450,
      status: 'Concluída',
      createdAt: '2026-05-01',
    },
    {
      id: 'm2',
      ownerId: 'u1',
      clienteId: 'cli2',
      clienteNome: 'Cliente B',
      localId: 'loc2',
      localRotulo: 'Loja B',
      tipo: 'Limpeza de Módulos',
      dataRealizacao: '2026-06-10',
      proximaPreventiva: '2026-12-10',
      tecnico: 'Carlos',
      custo: 350,
      status: 'Agendada',
      createdAt: '2026-06-10',
    },
  ];

  const alerts = getMaintenanceAlerts(manutencoes, new Date('2026-11-27T12:00:00'));
  assert.equal(alerts[0].severity, 'atrasada');
  assert.equal(alerts[1].severity, 'proxima');
});

test('computeErpKpis and buildCsvContent work deterministically', () => {
  const orcamentos: Orcamento[] = [
    {
      id: 'o1',
      ownerId: 'u1',
      clienteNome: 'Ana',
      clienteTelefone: '64999990000',
      cidade: 'Quirinópolis',
      consumoMedioKwh: 800,
      valorContaMensal: 760,
      tipoSistema: 'ON-GRID',
      quantidadePlacas: 12,
      potenciaKwp: 6.6,
      inversor: 'WEG 6kW',
      valorTotal: 25000,
      margemLucroPercent: 28,
      status: 'Enviado',
      createdAt: '2026-11-20',
    },
  ];
  const locais: LocalInstalacao[] = [
    {
      id: 'l1',
      ownerId: 'u1',
      clienteId: 'cli1',
      rotulo: 'Casa',
      endereco: 'Av. Brasil, 100',
      cidade: 'Quirinópolis',
      regiao: 'Centro',
      potenciaKwp: 12.5,
      tipoSistema: 'ON-GRID',
      createdAt: '2026-01-01',
    },
  ];
  const kpis = computeErpKpis(orcamentos, [], [], [], [], locais);
  assert.equal(kpis.orcamentosEmAberto, 1);
  assert.equal(kpis.totalKwpInstalados, 12.5);

  const csv = buildCsvContent(['Col A', 'Col B'], [['Valor;1', 120]]);
  assert.ok(csv.includes('"Valor;1";120'));
});

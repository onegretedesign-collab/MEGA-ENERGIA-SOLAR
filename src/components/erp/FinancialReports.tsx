import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Printer } from 'lucide-react';
import { COMPANY_INFO } from '../../constants/company';
import { useErp } from '../../context/ErpContext';
import {
  buildCsvContent,
  computeFinancialReport,
  formatBRL,
} from '../../utils/solarCalculations';
import type { FinancialPeriod } from '../../types/solar';

const PERIODS: { key: FinancialPeriod; label: string }[] = [
  { key: 'mensal', label: 'Mensal (Nov/26)' },
  { key: 'trimestral', label: 'Trimestral' },
  { key: 'anual', label: 'Anual (12 meses)' },
  { key: 'personalizado', label: 'Personalizado' },
];

export function FinancialReports() {
  const { contratos, gastos, instalacoes } = useErp();
  const [period, setPeriod] = useState<FinancialPeriod>('anual');
  const [customStart, setCustomStart] = useState('2026-08-01');
  const [customEnd, setCustomEnd] = useState('2026-11-30');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const report = useMemo(
    () =>
      computeFinancialReport(
        contratos,
        gastos,
        instalacoes,
        period,
        new Date('2026-11-27T12:00:00'),
        customStart,
        customEnd
      ),
    [contratos, gastos, instalacoes, period, customStart, customEnd]
  );

  function handleExportCsv() {
    const headers = [
      'Código Contrato',
      'Cliente',
      'Cidade',
      'Sistema',
      'Potência (kWp)',
      'Receita Bruta (R$)',
      'Custos Vinculados (R$)',
      'Lucro Projeto (R$)',
      'Margem (%)',
    ];
    const rows = report.margemPorProjeto.map((p) => [
      p.codigo,
      p.clienteNome,
      p.cidade,
      p.tipoSistema,
      p.potenciaKwp,
      p.receita,
      p.custosVinculados,
      p.lucro,
      `${p.margemPercent}%`,
    ]);
    rows.push([
      'RESUMO PERÍODO',
      `Contratos: ${report.contratosNoPeriodo}`,
      '-',
      '-',
      '-',
      report.receitaBruta,
      report.custosFornecimento + report.despesasOperacionais,
      report.lucroLiquido,
      `${report.margemLiquidaPercent}%`,
    ]);

    const csv = buildCsvContent(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mega-energia-solar-financeiro-${period}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportNotice('Relatório CSV (Excel) gerado e baixado com sucesso.');
  }

  function handleExportPdf() {
    window.print();
  }

  return (
    <div className="space-y-6">
      {/* Print-only Executive Header */}
      <div className="hidden print-only border-b border-slate-300 pb-4 mb-6">
        <h1 className="font-display font-bold text-2xl text-[#0B192C]">
          {COMPANY_INFO.name} — Demonstrativo Financeiro ({period.toUpperCase()})
        </h1>
        <p className="text-xs text-slate-600">
          {COMPANY_INFO.address} · WhatsApp {COMPANY_INFO.whatsappDisplay} · Fixo {COMPANY_INFO.phoneDisplay}
        </p>
      </div>

      {/* Controls & Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPeriod(p.key)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  period === p.key
                    ? 'bg-[#0B192C] text-white'
                    : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {period === 'personalizado' && (
            <div className="flex items-center gap-2 text-xs">
              <input
                type="date"
                aria-label="Data inicial"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono bg-white"
              />
              <span className="text-slate-400">até</span>
              <input
                type="date"
                aria-label="Data final"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono bg-white"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0B192C] font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
            <span>Exportar CSV / Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#102A43] text-white font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#FFB703]" aria-hidden="true" />
            <span>Exportar PDF / Imprimir</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div role="status" className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 px-4 py-2.5 text-xs text-[#0B192C] no-print">
          {exportNotice}
        </div>
      )}

      {/* DRE Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Receita Bruta</p>
          <p className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
            {formatBRL(report.receitaBruta)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {report.contratosNoPeriodo} contrato(s) no período
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Custos de Fornecimento</p>
          <p className="font-mono text-2xl font-bold text-[#FB8500] mt-1 tabular-nums">
            {formatBRL(report.custosFornecimento)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Kits, estruturas, fretes e obra</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Despesas Operacionais</p>
          <p className="font-mono text-2xl font-bold text-slate-700 mt-1 tabular-nums">
            {formatBRL(report.despesasOperacionais)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Sede, frota e custos fixos</p>
        </div>
        <div className="bg-[#0B192C] text-white rounded-xl p-5">
          <p className="text-xs text-slate-300">Lucro Líquido</p>
          <p className="font-mono text-2xl font-bold text-[#10B981] mt-1 tabular-nums">
            {formatBRL(report.lucroLiquido)}
          </p>
          <p className="text-xs text-[#FFB703] mt-1 font-mono tabular-nums">
            Margem líquida: {report.margemLiquidaPercent}%
          </p>
        </div>
      </div>

      {/* Margin per Project Chart */}
      {report.margemPorProjeto.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display font-bold text-base text-[#0B192C] mb-1">
            Receita vs. Lucro por Projeto
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Análise comparativa de rentabilidade por contrato no período selecionado
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={report.margemPorProjeto}
                margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="codigo" stroke="#64748B" fontSize={12} />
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
                    name === 'receita' ? 'Receita Bruta' : 'Lucro Estimado',
                  ]}
                />
                <Bar dataKey="receita" fill="#102A43" radius={[4, 4, 0, 0]} animationDuration={600} />
                <Bar dataKey="lucro" fill="#10B981" radius={[4, 4, 0, 0]} animationDuration={600} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Margin Per Project Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-display font-bold text-base text-[#0B192C]">
            Demonstrativo de Margem por Projeto
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Contrato / Cliente</th>
                <th className="py-3 px-4">Cidade / Sistema</th>
                <th className="py-3 px-4 text-right">Receita Bruta</th>
                <th className="py-3 px-4 text-right">Custos</th>
                <th className="py-3 px-4 text-right">Lucro Projeto</th>
                <th className="py-3 px-4 text-right">Margem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.margemPorProjeto.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 text-sm">
                    Nenhum contrato encontrado neste intervalo de datas.
                  </td>
                </tr>
              ) : (
                report.margemPorProjeto.map((row) => (
                  <tr key={row.contratoId} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#0B192C]">{row.clienteNome}</p>
                      <p className="font-mono text-xs text-slate-500">{row.codigo}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {row.cidade} · {row.tipoSistema} · {row.potenciaKwp} kWp
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      {formatBRL(row.receita)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-600 tabular-nums">
                      {formatBRL(row.custosVinculados)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-[#10B981] tabular-nums">
                      {formatBRL(row.lucro)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0B192C] tabular-nums">
                      {row.margemPercent}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

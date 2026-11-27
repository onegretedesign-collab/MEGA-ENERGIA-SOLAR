import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  MessageCircle,
  Plus,
  Printer,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, COMPANY_INFO } from '../../constants/company';
import { useErp } from '../../context/ErpContext';
import {
  calculateMarginPercent,
  formatBRL,
  formatDateBR,
  suggestSystemFromConsumption,
} from '../../utils/solarCalculations';
import type { Orcamento, QuoteStatus, SystemType } from '../../types/solar';

const STATUS_OPTIONS: QuoteStatus[] = ['Em Análise', 'Enviado', 'Aprovado', 'Recusado'];

export function QuotesManager() {
  const { orcamentos, addOrcamento, updateOrcamentoStatus, convertOrcamentoToContrato } = useErp();

  const [filterStatus, setFilterStatus] = useState<'Todos' | QuoteStatus>('Todos');
  const [showForm, setShowForm] = useState(false);
  const [pdfQuote, setPdfQuote] = useState<Orcamento | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Form states
  const [clienteNome, setClienteNome] = useState('');
  const [clienteTelefone, setClienteTelefone] = useState('');
  const [cidade, setCidade] = useState('Quirinópolis');
  const [consumoMedioKwh, setConsumoMedioKwh] = useState('900');
  const [valorContaMensal, setValorContaMensal] = useState('864');
  const [tipoSistema, setTipoSistema] = useState<SystemType>('ON-GRID');
  const [quantidadePlacas, setQuantidadePlacas] = useState('14');
  const [potenciaKwp, setPotenciaKwp] = useState('7.7');
  const [inversor, setInversor] = useState('Growatt MIN 8000TL-X (8 kW)');
  const [custoEstimado, setCustoEstimado] = useState('18900');
  const [valorTotal, setValorTotal] = useState('27200');
  const [formError, setFormError] = useState<string | null>(null);

  const visibleQuotes =
    filterStatus === 'Todos'
      ? orcamentos
      : orcamentos.filter((o) => o.status === filterStatus);

  function handleAutoDimension(kwhValue: string, sysType: SystemType) {
    const kwh = Number(kwhValue);
    if (!Number.isNaN(kwh) && kwh >= 150) {
      const sized = suggestSystemFromConsumption(kwh, sysType);
      setQuantidadePlacas(String(sized.quantidadePlacas));
      setPotenciaKwp(String(sized.potenciaKwp));
      setInversor(sized.inversor);
      setCustoEstimado(String(sized.custoEstimado));
      setValorTotal(String(sized.valorSugerido));
      setValorContaMensal(String(Math.round(kwh * 0.96)));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (clienteNome.trim().length < 2) {
      setFormError('Informe o nome do cliente.');
      return;
    }
    if (clienteTelefone.trim().length < 8) {
      setFormError('Informe um telefone válido.');
      return;
    }
    const totalNum = Number(valorTotal);
    const costNum = Number(custoEstimado);
    const placasNum = Number(quantidadePlacas);
    const kwpNum = Number(potenciaKwp);
    const kwhNum = Number(consumoMedioKwh);
    const billNum = Number(valorContaMensal);

    if (totalNum <= 0 || placasNum <= 0 || kwpNum <= 0) {
      setFormError('Preencha valores numéricos positivos para placas, potência e valor total.');
      return;
    }

    const margemLucroPercent = calculateMarginPercent(totalNum, costNum);

    await addOrcamento({
      clienteNome: clienteNome.trim(),
      clienteTelefone: clienteTelefone.trim(),
      cidade: cidade.trim() || 'Quirinópolis',
      consumoMedioKwh: kwhNum,
      valorContaMensal: billNum,
      tipoSistema,
      quantidadePlacas: placasNum,
      potenciaKwp: kwpNum,
      inversor: inversor.trim(),
      valorTotal: totalNum,
      custoEstimado: costNum,
      margemLucroPercent,
      status: 'Em Análise',
    });

    setClienteNome('');
    setClienteTelefone('');
    setShowForm(false);
    setFeedback('Orçamento cadastrado com sucesso.');
  }

  async function handleConvert(quote: Orcamento) {
    const created = await convertOrcamentoToContrato(quote.id);
    if (created) {
      setFeedback(
        `Orçamento de ${quote.clienteNome} convertido no contrato ${created.codigo} e enviado para o Kanban de Instalações.`
      );
    }
  }

  const liveMargin = calculateMarginPercent(Number(valorTotal) || 0, Number(custoEstimado) || 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(['Todos', ...STATUS_OPTIONS] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterStatus === status
                  ? 'bg-[#0B192C] text-white'
                  : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-sm transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showForm ? 'Fechar Formulário' : 'Novo Orçamento'}</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 px-4 py-3 text-sm text-[#0B192C] flex items-center justify-between gap-4"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Fechar aviso"
            className="text-slate-500 hover:text-[#0B192C] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* New Quote Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display font-bold text-base text-[#0B192C]">
                Cadastrar Novo Orçamento Fotovoltaico
              </h2>
              <p className="text-xs text-slate-500">
                Ao preencher o consumo (kWh) e o tipo de sistema, placas e inversor são dimensionados automaticamente.
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-[#10B981] tabular-nums">
              Margem: {liveMargin}%
            </span>
          </div>

          {formError && (
            <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="orc-nome" className="block text-xs font-semibold text-slate-700 mb-1">
                Nome do cliente *
              </label>
              <input
                id="orc-nome"
                type="text"
                value={clienteNome}
                onChange={(e) => setClienteNome(e.target.value)}
                placeholder="Ex: Fazenda Boa Vista"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="orc-tel" className="block text-xs font-semibold text-slate-700 mb-1">
                Telefone / WhatsApp *
              </label>
              <input
                id="orc-tel"
                type="text"
                value={clienteTelefone}
                onChange={(e) => setClienteTelefone(e.target.value)}
                placeholder="(64) 99999-0000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="orc-cidade" className="block text-xs font-semibold text-slate-700 mb-1">
                Cidade
              </label>
              <input
                id="orc-cidade"
                type="text"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="orc-kwh" className="block text-xs font-semibold text-slate-700 mb-1">
                Consumo médio (kWh/mês)
              </label>
              <input
                id="orc-kwh"
                type="number"
                min={100}
                value={consumoMedioKwh}
                onChange={(e) => {
                  setConsumoMedioKwh(e.target.value);
                  handleAutoDimension(e.target.value, tipoSistema);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="orc-conta" className="block text-xs font-semibold text-slate-700 mb-1">
                Valor médio conta (R$)
              </label>
              <input
                id="orc-conta"
                type="number"
                min={100}
                value={valorContaMensal}
                onChange={(e) => setValorContaMensal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="orc-sys" className="block text-xs font-semibold text-slate-700 mb-1">
                Sistema
              </label>
              <select
                id="orc-sys"
                value={tipoSistema}
                onChange={(e) => {
                  const next = e.target.value as SystemType;
                  setTipoSistema(next);
                  handleAutoDimension(consumoMedioKwh, next);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="ON-GRID">ON-GRID</option>
                <option value="OFF-GRID">OFF-GRID</option>
              </select>
            </div>
            <div>
              <label htmlFor="orc-placas" className="block text-xs font-semibold text-slate-700 mb-1">
                Qtd. placas (550W)
              </label>
              <input
                id="orc-placas"
                type="number"
                min={2}
                value={quantidadePlacas}
                onChange={(e) => {
                  setQuantidadePlacas(e.target.value);
                  const n = Number(e.target.value);
                  if (n > 0) setPotenciaKwp(((n * 550) / 1000).toFixed(2));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="orc-inversor" className="block text-xs font-semibold text-slate-700 mb-1">
                Inversor / Kit especificado
              </label>
              <input
                id="orc-inversor"
                type="text"
                value={inversor}
                onChange={(e) => setInversor(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="orc-custo" className="block text-xs font-semibold text-slate-700 mb-1">
                Custo estimado (R$)
              </label>
              <input
                id="orc-custo"
                type="number"
                min={0}
                value={custoEstimado}
                onChange={(e) => setCustoEstimado(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="orc-total" className="block text-xs font-semibold text-slate-700 mb-1">
                Valor da proposta (R$)
              </label>
              <input
                id="orc-total"
                type="number"
                min={1000}
                value={valorTotal}
                onChange={(e) => setValorTotal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono font-bold tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#0B192C] hover:bg-[#102A43] text-white text-sm font-semibold cursor-pointer"
            >
              Salvar Orçamento
            </button>
          </div>
        </form>
      )}

      {/* Quotes Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Cliente / Cidade</th>
                <th className="py-3 px-4">Sistema & Kit</th>
                <th className="py-3 px-4 text-right">Consumo</th>
                <th className="py-3 px-4 text-right">Valor / Margem</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleQuotes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 text-sm">
                    Nenhum orçamento encontrado neste filtro.
                  </td>
                </tr>
              ) : (
                visibleQuotes.map((quote) => {
                  const whatsappSummary = buildWhatsAppUrl(
                    `Olá ${quote.clienteNome}! Segue resumo da sua proposta Mega Energia Solar:\n` +
                      `• Sistema: ${quote.tipoSistema} (${quote.potenciaKwp} kWp)\n` +
                      `• Equipamentos: ${quote.quantidadePlacas} placas 550W + ${quote.inversor}\n` +
                      `• Investimento total: ${formatBRL(quote.valorTotal)}\n` +
                      `Mega Energia Solar — ${COMPANY_INFO.addressShort}`
                  );
                  return (
                    <tr key={quote.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#0B192C]">{quote.clienteNome}</p>
                        <p className="text-xs text-slate-500">
                          {quote.cidade} · {quote.clienteTelefone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#0B192C]">
                          {quote.tipoSistema} · {quote.potenciaKwp} kWp ({quote.quantidadePlacas} placas)
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[230px]">
                          {quote.inversor}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        <p className="font-medium text-[#0B192C]">
                          {quote.consumoMedioKwh.toLocaleString('pt-BR')} kWh
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatBRL(quote.valorContaMensal)}/mês
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        <p className="font-bold text-[#0B192C]">{formatBRL(quote.valorTotal)}</p>
                        <p className="text-xs text-[#10B981]">
                          Margem {quote.margemLucroPercent}%
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Status do orçamento de ${quote.clienteNome}`}
                          value={quote.status}
                          onChange={(e) =>
                            void updateOrcamentoStatus(quote.id, e.target.value as QuoteStatus)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B192C]"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {quote.status === 'Aprovado' && !quote.contratoId && (
                            <button
                              type="button"
                              onClick={() => void handleConvert(quote)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                            >
                              Converter em Contrato
                            </button>
                          )}
                          {quote.contratoId && (
                            <span className="text-xs font-medium text-[#10B981] whitespace-nowrap">
                              Contratado
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setPdfQuote(quote)}
                            aria-label={`Visualizar proposta PDF de ${quote.clienteNome}`}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#0B192C] hover:border-slate-300 cursor-pointer"
                            title="Resumo PDF / Imprimir"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <a
                            href={whatsappSummary}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Enviar orçamento de ${quote.clienteNome} via WhatsApp`}
                            className="p-2 rounded-lg border border-slate-200 text-[#10B981] hover:bg-emerald-50"
                            title="Enviar via WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Proposal PDF Modal */}
      {pdfQuote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resumo da Proposta Comercial"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#FB8500]">Proposta Técnica Comercial</p>
                <h3 className="font-display font-bold text-xl text-[#0B192C]">
                  {COMPANY_INFO.name}
                </h3>
                <p className="text-xs text-slate-500">
                  CNPJ: {COMPANY_INFO.cnpj} · {COMPANY_INFO.address}
                </p>
                <p className="text-xs text-slate-500">
                  WhatsApp {COMPANY_INFO.whatsappDisplay} / {COMPANY_INFO.whatsappSecondaryDisplay} · Fixo{' '}
                  {COMPANY_INFO.phoneDisplay} · {COMPANY_INFO.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPdfQuote(null)}
                aria-label="Fechar prévia da proposta"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 no-print cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Cliente</p>
                <p className="font-semibold text-[#0B192C]">{pdfQuote.clienteNome}</p>
                <p className="text-xs text-slate-600">{pdfQuote.cidade} · {pdfQuote.clienteTelefone}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Emissão</p>
                <p className="font-mono font-semibold text-[#0B192C]">{formatDateBR(pdfQuote.createdAt)}</p>
                <p className="text-xs text-slate-600">Status: {pdfQuote.status}</p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-500">Sistema</p>
                <p className="font-bold text-[#0B192C]">{pdfQuote.tipoSistema}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Potência</p>
                <p className="font-mono font-bold text-[#0B192C] tabular-nums">{pdfQuote.potenciaKwp} kWp</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Módulos</p>
                <p className="font-mono font-bold text-[#0B192C] tabular-nums">{pdfQuote.quantidadePlacas} un.</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Investimento</p>
                <p className="font-mono font-bold text-[#10B981] tabular-nums">{formatBRL(pdfQuote.valorTotal)}</p>
              </div>
            </div>

            <div className="text-sm text-slate-700 space-y-1.5">
              <p>
                <strong>Inversor especificado:</strong> {pdfQuote.inversor}
              </p>
              <p>
                <strong>Consumo base:</strong> {pdfQuote.consumoMedioKwh.toLocaleString('pt-BR')} kWh/mês (fatura média {formatBRL(pdfQuote.valorContaMensal)})
              </p>
              <p>
                <strong>Garantias inclusas:</strong> 25 anos eficiência dos módulos · 10 anos inversor · 5 anos mão de obra e homologação completa.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B192C] text-white text-sm font-semibold hover:bg-[#102A43] cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Imprimir / Salvar PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setPdfQuote(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

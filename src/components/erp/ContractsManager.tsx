import React, { useState } from 'react';
import { Check, Plus, ShieldCheck } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { formatBRL, formatDateBR } from '../../utils/solarCalculations';
import type { PaymentMethod, SystemType } from '../../types/solar';

export function ContractsManager() {
  const { contratos, clientes, addContrato, updateContratoParcelas } = useErp();
  const [showForm, setShowForm] = useState(false);

  const [clienteId, setClienteId] = useState(clientes[0]?.id ?? '');
  const [tipoSistema, setTipoSistema] = useState<SystemType>('ON-GRID');
  const [potenciaKwp, setPotenciaKwp] = useState('11.0');
  const [valorTotal, setValorTotal] = useState('39500');
  const [formaPagamento, setFormaPagamento] = useState<PaymentMethod>('Financiado');
  const [parcelasTotal, setParcelasTotal] = useState('48');
  const [dataAssinatura, setDataAssinatura] = useState('2026-11-27');
  const [prazoEntrega, setPrazoEntrega] = useState('2027-01-05');
  const [formError, setFormError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const cliente = clientes.find((c) => c.id === clienteId);
    if (!cliente) {
      setFormError('Selecione um cliente cadastrado.');
      return;
    }
    const valorNum = Number(valorTotal);
    const kwpNum = Number(potenciaKwp);
    const totalParc = formaPagamento === 'À Vista' ? 1 : Math.max(1, Number(parcelasTotal) || 1);
    if (valorNum <= 0 || kwpNum <= 0) {
      setFormError('Informe valores positivos para potência e valor total.');
      return;
    }

    await addContrato({
      codigo: `MES-2026-${String(contratos.length + 31).padStart(3, '0')}`,
      clienteId: cliente.id,
      clienteNome: cliente.nome,
      cidade: cliente.cidadePrincipal,
      tipoSistema,
      potenciaKwp: kwpNum,
      valorTotal: valorNum,
      formaPagamento,
      parcelasTotal: totalParc,
      parcelasPagas: formaPagamento === 'À Vista' ? 1 : 0,
      dataAssinatura,
      prazoEntrega,
      garantiaPlacasAnos: 25,
      garantiaInversorAnos: 10,
      garantiaMaoObraAnos: 5,
    });
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Controle formal de contratos, condições de pagamento, parcelas quitadas e prazos de garantia.
        </p>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showForm ? 'Fechar Formulário' : 'Novo Contrato'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display font-bold text-base text-[#0B192C]">
            Registrar Novo Contrato Solar
          </h2>
          {formError && (
            <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ctr-cli" className="block text-xs font-semibold text-slate-700 mb-1">
                Cliente vinculado
              </label>
              <select
                id="ctr-cli"
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} ({c.cidadePrincipal})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ctr-sys" className="block text-xs font-semibold text-slate-700 mb-1">
                Sistema
              </label>
              <select
                id="ctr-sys"
                value={tipoSistema}
                onChange={(e) => setTipoSistema(e.target.value as SystemType)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="ON-GRID">ON-GRID</option>
                <option value="OFF-GRID">OFF-GRID</option>
              </select>
            </div>
            <div>
              <label htmlFor="ctr-kwp" className="block text-xs font-semibold text-slate-700 mb-1">
                Potência (kWp)
              </label>
              <input
                id="ctr-kwp"
                type="number"
                step="0.1"
                value={potenciaKwp}
                onChange={(e) => setPotenciaKwp(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="ctr-valor" className="block text-xs font-semibold text-slate-700 mb-1">
                Valor total (R$)
              </label>
              <input
                id="ctr-valor"
                type="number"
                value={valorTotal}
                onChange={(e) => setValorTotal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="ctr-pag" className="block text-xs font-semibold text-slate-700 mb-1">
                Forma de pagamento
              </label>
              <select
                id="ctr-pag"
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value as PaymentMethod)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="À Vista">À Vista</option>
                <option value="Financiado">Financiado</option>
                <option value="Parcelado">Parcelado</option>
              </select>
            </div>
            <div>
              <label htmlFor="ctr-parc" className="block text-xs font-semibold text-slate-700 mb-1">
                Nº de parcelas
              </label>
              <input
                id="ctr-parc"
                type="number"
                min={1}
                value={formaPagamento === 'À Vista' ? '1' : parcelasTotal}
                disabled={formaPagamento === 'À Vista'}
                onChange={(e) => setParcelasTotal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums disabled:bg-slate-100"
              />
            </div>
            <div>
              <label htmlFor="ctr-prazo" className="block text-xs font-semibold text-slate-700 mb-1">
                Prazo de entrega
              </label>
              <input
                id="ctr-prazo"
                type="date"
                value={prazoEntrega}
                onChange={(e) => setPrazoEntrega(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
            >
              Salvar Contrato
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {contratos.map((ctr) => {
          const quitado = ctr.parcelasPagas >= ctr.parcelasTotal;
          const pct = Math.min(100, Math.round((ctr.parcelasPagas / Math.max(1, ctr.parcelasTotal)) * 100));
          return (
            <article
              key={ctr.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-slate-500">
                    {ctr.codigo} · Assinado em {formatDateBR(ctr.dataAssinatura)}
                  </p>
                  <h3 className="font-display font-bold text-base text-[#0B192C] mt-0.5">
                    {ctr.clienteNome}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {ctr.cidade} · {ctr.tipoSistema} · {ctr.potenciaKwp} kWp
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-lg font-bold text-[#0B192C] tabular-nums">
                    {formatBRL(ctr.valorTotal)}
                  </p>
                  <p className="text-xs text-slate-500">{ctr.formaPagamento}</p>
                </div>
              </div>

              {/* Installments Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">
                    Parcelas pagas:{' '}
                    <strong className="font-mono text-[#0B192C] tabular-nums">
                      {ctr.parcelasPagas}/{ctr.parcelasTotal}
                    </strong>
                  </span>
                  <span className={`font-semibold ${quitado ? 'text-[#10B981]' : 'text-[#FB8500]'}`}>
                    {quitado ? 'Quitado' : `${ctr.parcelasTotal - ctr.parcelasPagas} pendentes`}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      quitado ? 'bg-[#10B981]' : 'bg-[#FFB703]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                  <span>
                    Garantias: {ctr.garantiaPlacasAnos}a placas · {ctr.garantiaInversorAnos}a inversor ·{' '}
                    {ctr.garantiaMaoObraAnos}a obra
                  </span>
                </span>

                {!quitado && (
                  <button
                    type="button"
                    onClick={() =>
                      void updateContratoParcelas(
                        ctr.id,
                        Math.min(ctr.parcelasTotal, ctr.parcelasPagas + 1)
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#0B192C] hover:text-white text-[#0B192C] font-semibold transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Baixar +1 Parcela</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

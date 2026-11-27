import React, { useMemo, useState } from 'react';
import { PackageCheck, Plus, Trash2, Truck } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { formatBRL, formatDateBR } from '../../utils/solarCalculations';
import type { DeliveryStatus, ExpenseCategory } from '../../types/solar';

const CATEGORIES: ExpenseCategory[] = [
  'Kit Fotovoltaico',
  'Estruturas e Cabos',
  'Inversor / Bateria',
  'Mão de Obra',
  'Frete e Taxas',
  'Despesa Fixa',
];

const DELIVERY_STATUSES: DeliveryStatus[] = [
  'Comprado',
  'Em Trânsito',
  'Entregue na Obra',
  'Pago',
];

export function SuppliesExpenses() {
  const { gastos, instalacoes, addGasto, updateGastoStatus, deleteGasto } = useErp();

  const [showForm, setShowForm] = useState(false);
  const [catFilter, setCatFilter] = useState<'Todas' | ExpenseCategory>('Todas');

  const [fornecedor, setFornecedor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState<ExpenseCategory>('Kit Fotovoltaico');
  const [instalacaoId, setInstalacaoId] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState('2026-11-27');
  const [statusEntrega, setStatusEntrega] = useState<DeliveryStatus>('Comprado');
  const [formError, setFormError] = useState<string | null>(null);

  const visibleGastos =
    catFilter === 'Todas' ? gastos : gastos.filter((g) => g.categoria === catFilter);

  const supplySummary = useMemo(() => {
    const kits = gastos.filter(
      (g) =>
        g.categoria === 'Kit Fotovoltaico' ||
        g.categoria === 'Estruturas e Cabos' ||
        g.categoria === 'Inversor / Bateria'
    );
    const comprados = kits.filter((k) => k.statusEntrega === 'Comprado').length;
    const transito = kits.filter((k) => k.statusEntrega === 'Em Trânsito').length;
    const entregues = kits.filter((k) => k.statusEntrega === 'Entregue na Obra').length;
    const totalValor = visibleGastos.reduce((acc, g) => acc + g.valor, 0);
    return { totalKits: kits.length, comprados, transito, entregues, totalValor };
  }, [gastos, visibleGastos]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (fornecedor.trim().length < 2 || descricao.trim().length < 2) {
      setFormError('Informe o fornecedor e a descrição do gasto ou insumo.');
      return;
    }
    const valorNum = Number(valor);
    if (Number.isNaN(valorNum) || valorNum <= 0) {
      setFormError('Informe um valor positivo.');
      return;
    }

    const obra = instalacoes.find((i) => i.id === instalacaoId);
    await addGasto({
      fornecedor: fornecedor.trim(),
      descricao: descricao.trim(),
      categoria,
      instalacaoId: obra?.id,
      obraNome: obra?.clienteNome,
      valor: valorNum,
      data,
      statusEntrega,
    });

    setFornecedor('');
    setDescricao('');
    setValor('');
    setInstalacaoId('');
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      {/* Visual Supply Pipeline Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total no filtro atual</p>
          <p className="font-mono text-xl font-bold text-[#0B192C] mt-1 tabular-nums">
            {formatBRL(supplySummary.totalValor)}
          </p>
          <p className="text-xs text-slate-500 mt-1">{visibleGastos.length} lançamentos</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Insumos Comprados</p>
          <p className="font-mono text-xl font-bold text-[#FB8500] mt-1 tabular-nums">
            {supplySummary.comprados}
          </p>
          <p className="text-xs text-slate-500 mt-1">Aguardando despacho do distribuidor</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">Em Trânsito</p>
            <Truck className="w-4 h-4 text-sky-600" aria-hidden="true" />
          </div>
          <p className="font-mono text-xl font-bold text-sky-700 mt-1 tabular-nums">
            {supplySummary.transito}
          </p>
          <p className="text-xs text-slate-500 mt-1">Em rota para Quirinópolis / região</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">Entregues na Obra</p>
            <PackageCheck className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
          </div>
          <p className="font-mono text-xl font-bold text-[#10B981] mt-1 tabular-nums">
            {supplySummary.entregues} / {supplySummary.totalKits}
          </p>
          <p className="text-xs text-slate-500 mt-1">Kits conferidos pela engenharia</p>
        </div>
      </div>

      {/* Filter & Add Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(['Todas', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                catFilter === cat
                  ? 'bg-[#0B192C] text-white'
                  : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-sm transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showForm ? 'Fechar Formulário' : 'Lançar Gasto / Compra'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display font-bold text-base text-[#0B192C]">
            Novo Lançamento de Fornecimento ou Despesa
          </h2>
          {formError && (
            <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="gas-forn" className="block text-xs font-semibold text-slate-700 mb-1">
                Fornecedor / Distribuidor *
              </label>
              <input
                id="gas-forn"
                type="text"
                value={fornecedor}
                onChange={(e) => setFornecedor(e.target.value)}
                placeholder="Ex: Aldo Solar, WEG, Edeltec..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="gas-cat" className="block text-xs font-semibold text-slate-700 mb-1">
                Categoria
              </label>
              <select
                id="gas-cat"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as ExpenseCategory)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="gas-obra" className="block text-xs font-semibold text-slate-700 mb-1">
                Vincular a uma instalação (opcional)
              </label>
              <select
                id="gas-obra"
                value={instalacaoId}
                onChange={(e) => setInstalacaoId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Despesa geral / Sem obra específica</option>
                {instalacoes.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.clienteNome} ({inst.potenciaKwp} kWp)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="gas-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                Descrição do insumo ou despesa *
              </label>
              <input
                id="gas-desc"
                type="text"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Kit 12 placas 550W + Inversor 6kW + Estruturas"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="gas-valor" className="block text-xs font-semibold text-slate-700 mb-1">
                Valor (R$) *
              </label>
              <input
                id="gas-valor"
                type="number"
                min={1}
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
                required
              />
            </div>
            <div>
              <label htmlFor="gas-status" className="block text-xs font-semibold text-slate-700 mb-1">
                Status de entrega
              </label>
              <select
                id="gas-status"
                value={statusEntrega}
                onChange={(e) => setStatusEntrega(e.target.value as DeliveryStatus)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {DELIVERY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <label htmlFor="gas-data" className="text-xs font-semibold text-slate-700 mr-2">
                Data:
              </label>
              <input
                id="gas-data"
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
              />
            </div>
            <div className="flex gap-3">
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
                Registrar Lançamento
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Expenses Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Fornecedor & Item</th>
                <th className="py-3 px-4">Categoria / Obra</th>
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-4 text-right">Valor</th>
                <th className="py-3 px-4">Entrega / Pagamento</th>
                <th className="py-3 px-4 text-right">Remover</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleGastos.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#0B192C]">{item.fornecedor}</p>
                    <p className="text-xs text-slate-500">{item.descricao}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-xs font-semibold text-[#0B192C]">{item.categoria}</p>
                    <p className="text-xs text-slate-500">
                      {item.obraNome ? `Obra: ${item.obraNome}` : 'Estrutura / Sede'}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums">
                    {formatDateBR(item.data)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0B192C] tabular-nums">
                    {formatBRL(item.valor)}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Status de entrega de ${item.descricao}`}
                      value={item.statusEntrega}
                      onChange={(e) =>
                        void updateGastoStatus(item.id, e.target.value as DeliveryStatus)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B192C]"
                    >
                      {DELIVERY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => void deleteGasto(item.id)}
                      aria-label={`Excluir lançamento ${item.descricao}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

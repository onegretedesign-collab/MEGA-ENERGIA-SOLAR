import React, { useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Kanban,
  List,
  Pencil,
  Users,
  X,
} from 'lucide-react';
import { ETAPAS_INSTALACAO } from '../../constants/company';
import { useErp } from '../../context/ErpContext';
import { formatDateBR } from '../../utils/solarCalculations';
import type { Instalacao } from '../../types/solar';

export function InstallationsKanban() {
  const { instalacoes, updateInstalacao } = useErp();
  const [viewMode, setViewMode] = useState<'kanban' | 'lista'>('kanban');
  const [editing, setEditing] = useState<Instalacao | null>(null);

  // Edit modal fields
  const [equipe, setEquipe] = useState('');
  const [dataPrevista, setDataPrevista] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [fotosResumo, setFotosResumo] = useState('');

  function openEdit(inst: Instalacao) {
    setEditing(inst);
    setEquipe(inst.equipeTecnica);
    setDataPrevista(inst.dataPrevista);
    setObservacoes(inst.observacoes || '');
    setFotosResumo(inst.fotosResumo || '');
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await updateInstalacao(editing.id, {
      equipeTecnica: equipe.trim() || editing.equipeTecnica,
      dataPrevista: dataPrevista || editing.dataPrevista,
      observacoes: observacoes.trim(),
      fotosResumo: fotosResumo.trim(),
    });
    setEditing(null);
  }

  async function moveStage(inst: Instalacao, delta: number) {
    const next = Math.max(0, Math.min(ETAPAS_INSTALACAO.length - 1, inst.etapaIndex + delta));
    if (next !== inst.etapaIndex) {
      await updateInstalacao(inst.id, { etapaIndex: next });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-600">
            Acompanhe cada obra em tempo real nas 7 etapas da engenharia até a troca do medidor.
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            aria-pressed={viewMode === 'kanban'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'kanban'
                ? 'bg-[#0B192C] text-white'
                : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Quadro Kanban</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('lista')}
            aria-pressed={viewMode === 'lista'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'lista'
                ? 'bg-[#0B192C] text-white'
                : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lista com Progresso</span>
          </button>
        </div>
      </div>

      {viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-4">
          <div className="grid grid-flow-col auto-cols-[290px] gap-4">
            {ETAPAS_INSTALACAO.map((stageLabel, stageIdx) => {
              const items = instalacoes.filter((i) => i.etapaIndex === stageIdx);
              const isFinal = stageIdx === ETAPAS_INSTALACAO.length - 1;
              return (
                <div
                  key={stageLabel}
                  data-testid={`kanban-col-${stageIdx}`}
                  className="bg-slate-100/80 border border-slate-200 rounded-xl p-3.5 flex flex-col min-h-[420px]"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200">
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] font-bold text-slate-400">
                        Etapa {stageIdx + 1}/7
                      </span>
                      <h3 className="font-display font-bold text-xs text-[#0B192C] truncate">
                        {stageLabel}
                      </h3>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold tabular-nums px-2 py-0.5 rounded-md ${
                        isFinal ? 'bg-[#10B981]/15 text-[#10B981]' : 'bg-white text-[#0B192C]'
                      }`}
                    >
                      {items.length}
                    </span>
                  </div>

                  <div className="space-y-3 flex-1">
                    {items.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">
                        Nenhuma obra nesta etapa
                      </p>
                    ) : (
                      items.map((inst) => (
                        <article
                          key={inst.id}
                          className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="font-display font-bold text-sm text-[#0B192C] leading-snug">
                                {inst.clienteNome}
                              </h4>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {inst.cidade} · {inst.tipoSistema} ·{' '}
                                <span className="font-mono font-semibold text-[#0B192C]">
                                  {inst.potenciaKwp} kWp
                                </span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => openEdit(inst)}
                              aria-label={`Editar obra de ${inst.clienteNome}`}
                              className="p-1.5 rounded-md text-slate-400 hover:text-[#0B192C] hover:bg-slate-100 cursor-pointer shrink-0"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-xs text-slate-600 space-y-1">
                            <p className="inline-flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                              <span className="truncate">{inst.equipeTecnica}</span>
                            </p>
                            <p className="text-slate-500">
                              Previsão: <span className="font-mono">{formatDateBR(inst.dataPrevista)}</span>
                            </p>
                            {inst.observacoes && (
                              <p className="text-slate-500 line-clamp-2 pt-1">{inst.observacoes}</p>
                            )}
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              disabled={stageIdx === 0}
                              onClick={() => void moveStage(inst, -1)}
                              aria-label={`Voltar etapa da obra ${inst.clienteNome}`}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                              <span>Voltar</span>
                            </button>
                            <button
                              type="button"
                              disabled={isFinal}
                              onClick={() => void moveStage(inst, 1)}
                              aria-label={`Avançar etapa da obra ${inst.clienteNome}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0B192C] hover:bg-[#102A43] text-white text-xs font-semibold disabled:opacity-35 cursor-pointer"
                            >
                              <span>{isFinal ? 'Ativo' : 'Avançar'}</span>
                              {!isFinal && <ChevronRight className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {instalacoes.map((inst) => {
            const pct = Math.round(((inst.etapaIndex + 1) / ETAPAS_INSTALACAO.length) * 100);
            return (
              <div key={inst.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0 lg:w-1/3">
                  <h3 className="font-display font-bold text-sm text-[#0B192C]">{inst.clienteNome}</h3>
                  <p className="text-xs text-slate-500">
                    {inst.cidade} · {inst.tipoSistema} · {inst.potenciaKwp} kWp · {inst.equipeTecnica}
                  </p>
                  {inst.fotosResumo && (
                    <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <Camera className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{inst.fotosResumo}</span>
                    </p>
                  )}
                </div>

                <div className="flex-1 max-w-md space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B192C]">
                      {inst.etapaIndex + 1}. {ETAPAS_INSTALACAO[inst.etapaIndex]}
                    </span>
                    <span className="font-mono font-bold text-[#10B981] tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FFB703] to-[#10B981] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    Previsão: <span className="font-mono">{formatDateBR(inst.dataPrevista)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Etapa da instalação de ${inst.clienteNome}`}
                    value={inst.etapaIndex}
                    onChange={(e) =>
                      void updateInstalacao(inst.id, { etapaIndex: Number(e.target.value) })
                    }
                    className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium bg-white"
                  >
                    {ETAPAS_INSTALACAO.map((label, idx) => (
                      <option key={label} value={idx}>
                        {idx + 1}. {label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openEdit(inst)}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Detalhes
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Installation Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Atualizar dados da instalação"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={saveEdit}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-[#0B192C]">
                  {editing.clienteNome}
                </h3>
                <p className="text-xs text-slate-500">
                  Etapa atual: {ETAPAS_INSTALACAO[editing.etapaIndex]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Fechar modal"
                className="p-1 text-slate-400 hover:text-[#0B192C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="inst-equipe" className="block text-xs font-semibold text-slate-700 mb-1">
                Equipe técnica responsável
              </label>
              <input
                id="inst-equipe"
                type="text"
                value={equipe}
                onChange={(e) => setEquipe(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="inst-data" className="block text-xs font-semibold text-slate-700 mb-1">
                Data prevista de conclusão
              </label>
              <input
                id="inst-data"
                type="date"
                value={dataPrevista}
                onChange={(e) => setDataPrevista(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="inst-fotos" className="block text-xs font-semibold text-slate-700 mb-1">
                Registro fotográfico da obra
              </label>
              <input
                id="inst-fotos"
                type="text"
                value={fotosResumo}
                onChange={(e) => setFotosResumo(e.target.value)}
                placeholder="Ex: 12 fotos do inversor, stringbox e telhado"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="inst-obs" className="block text-xs font-semibold text-slate-700 mb-1">
                Observações técnicas
              </label>
              <textarea
                id="inst-obs"
                rows={3}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#0B192C] text-white text-sm font-semibold hover:bg-[#102A43] cursor-pointer"
              >
                Salvar Alterações
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

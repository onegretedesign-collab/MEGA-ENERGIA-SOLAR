import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Plus,
  Search,
  Wrench,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { formatBRL, formatDateBR, getMaintenanceAlerts } from '../../utils/solarCalculations';
import type { MaintenanceType, PropertyType, SystemType } from '../../types/solar';

const MAINTENANCE_TYPES: MaintenanceType[] = [
  'Preventiva',
  'Corretiva',
  'Limpeza de Módulos',
  'Troca de Inversor',
  'Atualização de Monitoramento',
];

export function ClientsCrm() {
  const {
    clientes,
    locais,
    manutencoes,
    addCliente,
    addLocal,
    addManutencao,
    toggleManutencaoStatus,
  } = useErp();

  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState<string>('Todas');
  const [selectedClientId, setSelectedClientId] = useState<string>(clientes[0]?.id ?? '');

  // Modals / Inline Forms
  const [showNewClient, setShowNewClient] = useState(false);
  const [showNewLocal, setShowNewLocal] = useState(false);
  const [showNewMaint, setShowNewMaint] = useState(false);

  // New Client State
  const [cliNome, setCliNome] = useState('');
  const [cliDoc, setCliDoc] = useState('');
  const [cliTipo, setCliTipo] = useState<PropertyType>('Residencial');
  const [cliTel, setCliTel] = useState('');
  const [cliEmail, setCliEmail] = useState('');
  const [cliCidade, setCliCidade] = useState('Quirinópolis');
  const [cliObs, setCliObs] = useState('');

  // New Location State
  const [locRotulo, setLocRotulo] = useState('');
  const [locEndereco, setLocEndereco] = useState('');
  const [locCidade, setLocCidade] = useState('Quirinópolis');
  const [locRegiao, setLocRegiao] = useState('Centro Quirinópolis');
  const [locUc, setLocUc] = useState('');
  const [locKwp, setLocKwp] = useState('8.8');
  const [locSys, setLocSys] = useState<SystemType>('ON-GRID');

  // New Maintenance State
  const [maintLocalId, setMaintLocalId] = useState('');
  const [maintTipo, setMaintTipo] = useState<MaintenanceType>('Preventiva');
  const [maintData, setMaintData] = useState('2026-11-27');
  const [maintProxima, setMaintProxima] = useState('2027-05-27');
  const [maintTecnico, setMaintTecnico] = useState('Téc. Ricardo Almeida');
  const [maintPecas, setMaintPecas] = useState('');
  const [maintCusto, setMaintCusto] = useState('350');
  const [maintObs, setMaintObs] = useState('');

  // Regional Sales Analytics
  const cityStats = useMemo(() => {
    const map = new Map<string, { locaisCount: number; totalKwp: number }>();
    locais.forEach((loc) => {
      const current = map.get(loc.cidade) ?? { locaisCount: 0, totalKwp: 0 };
      map.set(loc.cidade, {
        locaisCount: current.locaisCount + 1,
        totalKwp: Number((current.totalKwp + loc.potenciaKwp).toFixed(1)),
      });
    });
    return Array.from(map.entries())
      .map(([cidade, data]) => ({ cidade, ...data }))
      .sort((a, b) => b.totalKwp - a.totalKwp);
  }, [locais]);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clientes.filter((c) => {
      const clientLocais = locais.filter((l) => l.clienteId === c.id);
      const matchesCity =
        cityFilter === 'Todas' ||
        c.cidadePrincipal === cityFilter ||
        clientLocais.some((l) => l.cidade === cityFilter);
      const matchesSearch =
        !q ||
        c.nome.toLowerCase().includes(q) ||
        c.documento.toLowerCase().includes(q) ||
        c.cidadePrincipal.toLowerCase().includes(q);
      return matchesCity && matchesSearch;
    });
  }, [clientes, locais, search, cityFilter]);

  const activeClient =
    filteredClients.find((c) => c.id === selectedClientId) ?? filteredClients[0] ?? null;

  const activeClientLocais = useMemo(
    () => (activeClient ? locais.filter((l) => l.clienteId === activeClient.id) : []),
    [activeClient, locais]
  );

  const activeClientMaint = useMemo(() => {
    if (!activeClient) return [];
    const list = manutencoes.filter((m) => m.clienteId === activeClient.id);
    return getMaintenanceAlerts(list);
  }, [activeClient, manutencoes]);

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    if (cliNome.trim().length < 2 || cliDoc.trim().length < 11) return;
    const created = await addCliente({
      nome: cliNome.trim(),
      documento: cliDoc.trim(),
      tipo: cliTipo,
      telefone: cliTel.trim() || '(64) 99999-0000',
      email: cliEmail.trim() || 'contato@cliente.com.br',
      cidadePrincipal: cliCidade.trim() || 'Quirinópolis',
      documentosObs: cliObs.trim() || undefined,
    });
    setSelectedClientId(created.id);
    setCliNome('');
    setCliDoc('');
    setCliTel('');
    setCliEmail('');
    setCliObs('');
    setShowNewClient(false);
  }

  async function handleCreateLocal(e: React.FormEvent) {
    e.preventDefault();
    if (!activeClient || locRotulo.trim().length < 2 || locEndereco.trim().length < 4) return;
    await addLocal({
      clienteId: activeClient.id,
      rotulo: locRotulo.trim(),
      endereco: locEndereco.trim(),
      cidade: locCidade.trim() || activeClient.cidadePrincipal,
      regiao: locRegiao.trim() || 'Sudoeste Goiano',
      unidadeConsumidora: locUc.trim() || undefined,
      potenciaKwp: Math.max(1, Number(locKwp) || 5.5),
      tipoSistema: locSys,
    });
    setLocRotulo('');
    setLocEndereco('');
    setLocUc('');
    setShowNewLocal(false);
  }

  async function handleCreateMaint(e: React.FormEvent) {
    e.preventDefault();
    if (!activeClient) return;
    const chosenLocal =
      activeClientLocais.find((l) => l.id === maintLocalId) ?? activeClientLocais[0];
    if (!chosenLocal) return;

    await addManutencao({
      clienteId: activeClient.id,
      clienteNome: activeClient.nome,
      localId: chosenLocal.id,
      localRotulo: chosenLocal.rotulo,
      tipo: maintTipo,
      dataRealizacao: maintData,
      proximaPreventiva: maintProxima,
      tecnico: maintTecnico.trim() || 'Equipe Mega Solar',
      pecasTrocadas: maintPecas.trim() || undefined,
      custo: Math.max(0, Number(maintCusto) || 0),
      observacoes: maintObs.trim() || undefined,
      status: 'Concluída',
    });
    setMaintPecas('');
    setMaintObs('');
    setShowNewMaint(false);
  }

  return (
    <div className="space-y-6">
      {/* Regional Sales Distribution Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display font-bold text-sm text-[#0B192C]">
              Mapa de Vendas por Cidade / Região
            </h2>
            <p className="text-xs text-slate-500">
              Clique em uma cidade para filtrar os clientes e unidades consumidoras instaladas
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewClient((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFB703] hover:bg-[#FB8500] text-[#0B192C] font-bold text-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{showNewClient ? 'Fechar Cadastro' : 'Novo Cliente'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCityFilter('Todas')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              cityFilter === 'Todas'
                ? 'bg-[#0B192C] text-white border-[#0B192C]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            Todas ({locais.length} locais)
          </button>
          {cityStats.map((stat) => (
            <button
              key={stat.cidade}
              type="button"
              onClick={() => setCityFilter(stat.cidade)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                cityFilter === stat.cidade
                  ? 'bg-[#0B192C] text-white border-[#0B192C]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {stat.cidade} ·{' '}
              <span className="font-mono tabular-nums">{stat.totalKwp} kWp</span> ({stat.locaisCount})
            </button>
          ))}
        </div>
      </div>

      {/* New Client Form */}
      {showNewClient && (
        <form
          onSubmit={handleCreateClient}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h3 className="font-display font-bold text-base text-[#0B192C]">
            Cadastrar Novo Cliente no CRM
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="cli-nome" className="block text-xs font-semibold text-slate-700 mb-1">
                Nome / Razão Social *
              </label>
              <input
                id="cli-nome"
                type="text"
                value={cliNome}
                onChange={(e) => setCliNome(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cli-doc" className="block text-xs font-semibold text-slate-700 mb-1">
                CPF / CNPJ *
              </label>
              <input
                id="cli-doc"
                type="text"
                value={cliDoc}
                onChange={(e) => setCliDoc(e.target.value)}
                placeholder="000.000.000-00"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label htmlFor="cli-tipo" className="block text-xs font-semibold text-slate-700 mb-1">
                Perfil
              </label>
              <select
                id="cli-tipo"
                value={cliTipo}
                onChange={(e) => setCliTipo(e.target.value as PropertyType)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="Residencial">Residencial</option>
                <option value="Comercial">Comercial</option>
                <option value="Rural">Rural</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="cli-tel" className="block text-xs font-semibold text-slate-700 mb-1">
                Telefone / WhatsApp
              </label>
              <input
                id="cli-tel"
                type="text"
                value={cliTel}
                onChange={(e) => setCliTel(e.target.value)}
                placeholder="(64) 99999-0000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cli-email" className="block text-xs font-semibold text-slate-700 mb-1">
                E-mail
              </label>
              <input
                id="cli-email"
                type="email"
                value={cliEmail}
                onChange={(e) => setCliEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cli-cid" className="block text-xs font-semibold text-slate-700 mb-1">
                Cidade principal
              </label>
              <input
                id="cli-cid"
                type="text"
                value={cliCidade}
                onChange={(e) => setCliCidade(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="cli-obs" className="block text-xs font-semibold text-slate-700 mb-1">
              Documentos e observações
            </label>
            <input
              id="cli-obs"
              type="text"
              value={cliObs}
              onChange={(e) => setCliObs(e.target.value)}
              placeholder="Ex: CPF, fatura Equatorial, procuração e ART"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowNewClient(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
            >
              Salvar Cliente
            </button>
          </div>
        </form>
      )}

      {/* Master-Detail CRM Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-3.5 border-b border-slate-200">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                aria-label="Buscar cliente por nome, documento ou cidade"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cliente, CPF/CNPJ ou cidade..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-[#0B192C] focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {filteredClients.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">Nenhum cliente encontrado.</p>
            ) : (
              filteredClients.map((client) => {
                const countLocais = locais.filter((l) => l.clienteId === client.id).length;
                const isActive = activeClient?.id === client.id;
                return (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => setSelectedClientId(client.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isActive ? 'bg-[#0B192C] text-white' : 'hover:bg-slate-50 text-[#0B192C]'
                    }`}
                  >
                    <p className="font-display font-bold text-sm truncate">{client.nome}</p>
                    <p className={`text-xs mt-0.5 ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                      {client.tipo} · {client.cidadePrincipal} · {countLocais}{' '}
                      {countLocais === 1 ? 'local' : 'locais'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail: Client Info + Multi-Locations + Maintenance Timeline */}
        <div className="lg:col-span-8 space-y-6">
          {!activeClient ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              Selecione um cliente à esquerda para visualizar locais de instalação e histórico de manutenções.
            </div>
          ) : (
            <>
              {/* Client Profile Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-medium text-[#FB8500]">
                      {activeClient.tipo} · {activeClient.cidadePrincipal}
                    </p>
                    <h3 className="font-display font-bold text-xl text-[#0B192C]">
                      {activeClient.nome}
                    </h3>
                  </div>
                  <p className="font-mono text-xs text-slate-600 tabular-nums">
                    CPF/CNPJ: {activeClient.documento}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
                  <div>
                    <p className="text-slate-500">Telefone / WhatsApp</p>
                    <p className="font-mono font-semibold text-[#0B192C] mt-0.5">
                      {activeClient.telefone}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">E-mail</p>
                    <p className="font-medium text-[#0B192C] mt-0.5 truncate">
                      {activeClient.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Documentação</p>
                    <p className="text-slate-700 mt-0.5">
                      {activeClient.documentosObs || 'Documentação padrão registrada.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Multi-Location Consumer Units */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display font-bold text-base text-[#0B192C]">
                      Locais de Venda / Unidades Consumidoras ({activeClientLocais.length})
                    </h4>
                    <p className="text-xs text-slate-500">
                      Um cliente pode possuir múltiplas instalações (residência, fazenda, comércio)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewLocal((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0B192C] hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adicionar Local</span>
                  </button>
                </div>

                {showNewLocal && (
                  <form
                    onSubmit={handleCreateLocal}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Identificação (ex: Fazenda Retiro Sul) *"
                        value={locRotulo}
                        onChange={(e) => setLocRotulo(e.target.value)}
                        required
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Endereço completo *"
                        value={locEndereco}
                        onChange={(e) => setLocEndereco(e.target.value)}
                        required
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        placeholder="Cidade"
                        value={locCidade}
                        onChange={(e) => setLocCidade(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Unidade Consumidora"
                        value={locUc}
                        onChange={(e) => setLocUc(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
                      />
                      <input
                        type="number"
                        step="0.1"
                        placeholder="Potência kWp"
                        value={locKwp}
                        onChange={(e) => setLocKwp(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
                      />
                      <select
                        value={locSys}
                        onChange={(e) => setLocSys(e.target.value as SystemType)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      >
                        <option value="ON-GRID">ON-GRID</option>
                        <option value="OFF-GRID">OFF-GRID</option>
                      </select>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowNewLocal(false)}
                        className="px-3 py-1.5 text-xs text-slate-600 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                      >
                        Salvar Local
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeClientLocais.map((loc) => (
                    <div
                      key={loc.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-1.5 bg-[#F8FAFC]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display font-bold text-sm text-[#0B192C] inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#FB8500] shrink-0" aria-hidden="true" />
                          <span>{loc.rotulo}</span>
                        </p>
                        <span className="font-mono text-xs font-bold text-[#10B981] tabular-nums shrink-0">
                          {loc.potenciaKwp} kWp
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{loc.endereco}</p>
                      <p className="text-xs text-slate-500">
                        {loc.cidade} · {loc.regiao} · {loc.tipoSistema}
                        {loc.unidadeConsumidora ? ` · ${loc.unidadeConsumidora}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Maintenance Timeline */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display font-bold text-base text-[#0B192C]">
                      Histórico Completo de Manutenções ({activeClientMaint.length})
                    </h4>
                    <p className="text-xs text-slate-500">
                      Linha do tempo técnica com alerta automático da próxima preventiva
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={activeClientLocais.length === 0}
                    onClick={() => {
                      setMaintLocalId(activeClientLocais[0]?.id ?? '');
                      setShowNewMaint((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B192C] hover:bg-[#102A43] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5 text-[#FFB703]" aria-hidden="true" />
                    <span>Registrar Manutenção</span>
                  </button>
                </div>

                {showNewMaint && (
                  <form
                    onSubmit={handleCreateMaint}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        aria-label="Local da manutenção"
                        value={maintLocalId}
                        onChange={(e) => setMaintLocalId(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      >
                        {activeClientLocais.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.rotulo}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Tipo de manutenção"
                        value={maintTipo}
                        onChange={(e) => setMaintTipo(e.target.value as MaintenanceType)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      >
                        {MAINTENANCE_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Técnico responsável"
                        value={maintTecnico}
                        onChange={(e) => setMaintTecnico(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">
                          Data realização
                        </label>
                        <input
                          type="date"
                          value={maintData}
                          onChange={(e) => setMaintData(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">
                          Próxima preventiva
                        </label>
                        <input
                          type="date"
                          value={maintProxima}
                          onChange={(e) => setMaintProxima(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">Custo (R$)</label>
                        <input
                          type="number"
                          value={maintCusto}
                          onChange={(e) => setMaintCusto(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Peças trocadas / serviços"
                        value={maintPecas}
                        onChange={(e) => setMaintPecas(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Observações técnicas"
                        value={maintObs}
                        onChange={(e) => setMaintObs(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowNewMaint(false)}
                        className="px-3 py-1.5 text-xs text-slate-600 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                      >
                        Salvar Manutenção
                      </button>
                    </div>
                  </form>
                )}

                {activeClientMaint.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">
                    Nenhuma manutenção registrada para este cliente ainda.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {activeClientMaint.map(({ manutencao, daysUntil, severity }) => (
                      <div key={manutencao.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-display font-bold text-sm text-[#0B192C]">
                              {manutencao.tipo} · {manutencao.localRotulo}
                            </p>
                            <p className="text-xs text-slate-500">
                              Realizada em {formatDateBR(manutencao.dataRealizacao)} ·{' '}
                              {manutencao.tecnico} · Custo{' '}
                              <span className="font-mono font-semibold text-[#0B192C]">
                                {formatBRL(manutencao.custo)}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => void toggleManutencaoStatus(manutencao.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                              manutencao.status === 'Concluída'
                                ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{manutencao.status}</span>
                          </button>
                        </div>

                        {manutencao.pecasTrocadas && (
                          <p className="text-xs text-slate-700">
                            <strong>Peças / Ações:</strong> {manutencao.pecasTrocadas}
                          </p>
                        )}
                        {manutencao.observacoes && (
                          <p className="text-xs text-slate-600">{manutencao.observacoes}</p>
                        )}

                        <p
                          className={`text-xs font-mono font-semibold inline-flex items-center gap-1.5 ${
                            severity === 'atrasada'
                              ? 'text-red-600'
                              : severity === 'proxima'
                              ? 'text-amber-600'
                              : 'text-[#10B981]'
                          }`}
                        >
                          {severity !== 'em-dia' && <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />}
                          <span>
                            Próxima preventiva: {formatDateBR(manutencao.proximaPreventiva)}
                            {daysUntil < 0
                              ? ` (Atrasada há ${Math.abs(daysUntil)} dias)`
                              : daysUntil <= 30
                              ? ` (Vence em ${daysUntil} dias)`
                              : ' (Em dia)'}
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

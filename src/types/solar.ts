export type PropertyType = 'Residencial' | 'Comercial' | 'Rural';
export type SystemType = 'ON-GRID' | 'OFF-GRID';
export type QuoteStatus = 'Em Análise' | 'Enviado' | 'Aprovado' | 'Recusado';
export type PaymentMethod = 'À Vista' | 'Financiado' | 'Parcelado';
export type ExpenseCategory =
  | 'Kit Fotovoltaico'
  | 'Estruturas e Cabos'
  | 'Inversor / Bateria'
  | 'Mão de Obra'
  | 'Frete e Taxas'
  | 'Despesa Fixa';
export type DeliveryStatus = 'Comprado' | 'Em Trânsito' | 'Entregue na Obra' | 'Pago';
export type MaintenanceType =
  | 'Preventiva'
  | 'Corretiva'
  | 'Limpeza de Módulos'
  | 'Troca de Inversor'
  | 'Atualização de Monitoramento';
export type MaintenanceStatus = 'Concluída' | 'Agendada';
export type FinancialPeriod = 'mensal' | 'trimestral' | 'anual' | 'personalizado';

export interface Cliente {
  id: string;
  ownerId: string;
  nome: string;
  documento: string;
  tipo: PropertyType;
  telefone: string;
  email: string;
  cidadePrincipal: string;
  documentosObs?: string;
  createdAt: string;
}

export interface LocalInstalacao {
  id: string;
  ownerId: string;
  clienteId: string;
  rotulo: string;
  endereco: string;
  cidade: string;
  regiao: string;
  unidadeConsumidora?: string;
  coordenadas?: string;
  potenciaKwp: number;
  tipoSistema: SystemType;
  createdAt: string;
}

export interface Orcamento {
  id: string;
  ownerId: string;
  clienteId?: string;
  clienteNome: string;
  clienteTelefone: string;
  cidade: string;
  consumoMedioKwh: number;
  valorContaMensal: number;
  tipoSistema: SystemType;
  quantidadePlacas: number;
  potenciaKwp: number;
  inversor: string;
  valorTotal: number;
  custoEstimado?: number;
  margemLucroPercent: number;
  status: QuoteStatus;
  contratoId?: string;
  createdAt: string;
}

export interface Contrato {
  id: string;
  ownerId: string;
  codigo: string;
  clienteId: string;
  clienteNome: string;
  orcamentoId?: string;
  cidade: string;
  tipoSistema: SystemType;
  potenciaKwp: number;
  valorTotal: number;
  formaPagamento: PaymentMethod;
  parcelasTotal: number;
  parcelasPagas: number;
  dataAssinatura: string;
  prazoEntrega: string;
  garantiaPlacasAnos: number;
  garantiaInversorAnos: number;
  garantiaMaoObraAnos: number;
  createdAt: string;
}

export interface Instalacao {
  id: string;
  ownerId: string;
  contratoId: string;
  clienteNome: string;
  cidade: string;
  tipoSistema: SystemType;
  potenciaKwp: number;
  etapaIndex: number; // 0..6 matching ETAPAS_INSTALACAO
  equipeTecnica: string;
  dataPrevista: string;
  observacoes?: string;
  fotosResumo?: string;
  createdAt: string;
}

export interface FornecimentoGasto {
  id: string;
  ownerId: string;
  fornecedor: string;
  descricao: string;
  categoria: ExpenseCategory;
  instalacaoId?: string;
  obraNome?: string;
  valor: number;
  data: string;
  statusEntrega: DeliveryStatus;
  createdAt: string;
}

export interface Manutencao {
  id: string;
  ownerId: string;
  clienteId: string;
  clienteNome: string;
  localId: string;
  localRotulo: string;
  tipo: MaintenanceType;
  dataRealizacao: string;
  proximaPreventiva: string;
  tecnico: string;
  pecasTrocadas?: string;
  custo: number;
  observacoes?: string;
  status: MaintenanceStatus;
  createdAt: string;
}

export interface ConsumoGeracao {
  id: string;
  ownerId: string;
  mes: string;
  ordem: number;
  consumoKwh: number;
  geracaoKwh: number;
  receita: number;
  gastos: number;
  createdAt: string;
}

export interface LeadSite {
  id: string;
  nome: string;
  telefone: string;
  cidade: string;
  tipoImovel: PropertyType;
  contaMensal: number;
  mensagem?: string;
  createdAt: string;
}

export interface PortfolioProject {
  id: string;
  ownerId: string;
  title: string;
  city: string;
  category: PropertyType;
  systemType: SystemType;
  powerKwp: number;
  modules: number;
  annualSavings: number;
  summary: string;
  images: string[];
  createdAt: string;
}

export type ErpSection =
  | 'dashboard'
  | 'orcamentos'
  | 'instalacoes'
  | 'contratos'
  | 'gastos'
  | 'relatorios'
  | 'clientes'
  | 'projetos';

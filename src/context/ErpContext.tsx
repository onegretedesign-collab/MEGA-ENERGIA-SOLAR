import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { createInitialPortfolioProjects, createSeedData } from '../data/seedData';
import type {
  Cliente,
  ConsumoGeracao,
  Contrato,
  FornecimentoGasto,
  Instalacao,
  LeadSite,
  LocalInstalacao,
  Manutencao,
  Orcamento,
  PortfolioProject,
  QuoteStatus,
} from '../types/solar';

const DEMO_STORAGE_KEY = 'mega_energia_solar_erp_demo_v1';

interface ErpState {
  clientes: Cliente[];
  locais: LocalInstalacao[];
  orcamentos: Orcamento[];
  contratos: Contrato[];
  instalacoes: Instalacao[];
  gastos: FornecimentoGasto[];
  manutencoes: Manutencao[];
  consumoGeracao: ConsumoGeracao[];
  leads: LeadSite[];
  projetosPortfolio: PortfolioProject[];
}

interface ErpContextValue extends ErpState {
  user: User | null;
  authReady: boolean;
  isDemoMode: boolean;
  isAuthorizedOwner: boolean;
  loadingData: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  enterDemoMode: () => void;
  logoutOwner: () => Promise<void>;
  resetDemoData: () => void;

  // CRUD actions
  addLeadFromSite: (lead: Omit<LeadSite, 'id' | 'createdAt'>) => Promise<void>;
  addOrcamento: (data: Omit<Orcamento, 'id' | 'ownerId' | 'createdAt'>) => Promise<Orcamento>;
  updateOrcamentoStatus: (id: string, status: QuoteStatus) => Promise<void>;
  convertOrcamentoToContrato: (orcamentoId: string) => Promise<Contrato | null>;
  updateInstalacao: (
    id: string,
    patch: Partial<Pick<Instalacao, 'etapaIndex' | 'equipeTecnica' | 'dataPrevista' | 'observacoes' | 'fotosResumo'>>
  ) => Promise<void>;
  addContrato: (data: Omit<Contrato, 'id' | 'ownerId' | 'createdAt'>) => Promise<Contrato>;
  updateContratoParcelas: (id: string, parcelasPagas: number) => Promise<void>;
  addGasto: (data: Omit<FornecimentoGasto, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  updateGastoStatus: (id: string, statusEntrega: FornecimentoGasto['statusEntrega']) => Promise<void>;
  deleteGasto: (id: string) => Promise<void>;
  addCliente: (data: Omit<Cliente, 'id' | 'ownerId' | 'createdAt'>) => Promise<Cliente>;
  addLocal: (data: Omit<LocalInstalacao, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  addManutencao: (data: Omit<Manutencao, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  toggleManutencaoStatus: (id: string) => Promise<void>;
  addProjetoPortfolio: (
    data: Omit<PortfolioProject, 'id' | 'ownerId' | 'createdAt'>
  ) => Promise<PortfolioProject>;
  updateProjetoPortfolio: (
    id: string,
    patch: Omit<PortfolioProject, 'id' | 'ownerId' | 'createdAt'>
  ) => Promise<void>;
  deleteProjetoPortfolio: (id: string) => Promise<void>;
}

const ErpContext = createContext<ErpContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadDemoState(): ErpState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ErpState>;
      if (parsed && Array.isArray(parsed.clientes) && Array.isArray(parsed.orcamentos)) {
        const seed = createSeedData('demo-owner');
        return {
          ...seed,
          ...parsed,
          projetosPortfolio: Array.isArray(parsed.projetosPortfolio)
            ? parsed.projetosPortfolio
            : createInitialPortfolioProjects('demo-owner'),
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return createSeedData('demo-owner');
}

function saveDemoState(state: ErpState): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [state, setState] = useState<ErpState>(() => loadDemoState());

  const isAuthorizedOwner = Boolean(user || isDemoMode);
  const activeOwnerId = user?.uid ?? 'demo-owner';

  // Sync demo state to localStorage when in demo mode
  useEffect(() => {
    if (isDemoMode && !user) {
      saveDemoState(state);
    }
  }, [state, isDemoMode, user]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setIsDemoMode(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Public real-time subscription to portfolio projects (when not in local demo mode)
  useEffect(() => {
    if (isDemoMode) return;
    const unsub = onSnapshot(
      collection(db, 'projetos_portfolio'),
      (snap) => {
        if (snap.empty && !user) {
          // Keep local/default portfolio visible on public site before owner seeds Firestore
          return;
        }
        const items = snap.docs
          .map((d) => ({ ...(d.data() as PortfolioProject), id: d.id }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setState((prev) => ({ ...prev, projetosPortfolio: items }));
      },
      () => {
        // Fallback silently to local/seed portfolio if offline
      }
    );
    return () => unsub();
  }, [isDemoMode, user]);

  // Seed Firestore on first owner login if empty, then attach real-time listeners
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const unsubscribers: (() => void)[] = [];

    async function initFirestoreForOwner(uid: string) {
      setLoadingData(true);
      try {
        const clientesQuery = query(collection(db, 'clientes'), where('ownerId', '==', uid));
        const existingSnap = await getDocs(clientesQuery);

        if (existingSnap.empty) {
          const seed = createSeedData(uid);
          const batch = writeBatch(db);
          seed.clientes.forEach((item) => batch.set(doc(db, 'clientes', item.id), item));
          seed.locais.forEach((item) => batch.set(doc(db, 'locais_instalacao', item.id), item));
          seed.orcamentos.forEach((item) => batch.set(doc(db, 'orcamentos', item.id), item));
          seed.contratos.forEach((item) => batch.set(doc(db, 'contratos', item.id), item));
          seed.instalacoes.forEach((item) => batch.set(doc(db, 'instalacoes', item.id), item));
          seed.gastos.forEach((item) => batch.set(doc(db, 'fornecimentos_gastos', item.id), item));
          seed.manutencoes.forEach((item) => batch.set(doc(db, 'manutencoes', item.id), item));
          seed.consumoGeracao.forEach((item) => batch.set(doc(db, 'consumo_geracao', item.id), item));
          await batch.commit();
        }

        // Seed initial portfolio projects separately if collection is empty
        const portfolioSnap = await getDocs(collection(db, 'projetos_portfolio'));
        if (portfolioSnap.empty) {
          const initialPortfolio = createInitialPortfolioProjects(uid);
          const batch = writeBatch(db);
          initialPortfolio.forEach((item) => {
            const { id: docId, ...docData } = item;
            batch.set(doc(db, 'projetos_portfolio', docId), docData);
          });
          await batch.commit();
        }

        if (!active) return;

        const subscribeCol = <T extends { id: string }>(
          colName: string,
          setterKey: keyof ErpState,
          sortFn?: (a: T, b: T) => number
        ) => {
          const q = query(collection(db, colName), where('ownerId', '==', uid));
          const unsub = onSnapshot(
            q,
            (snap) => {
              const items = snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
              if (sortFn) items.sort(sortFn);
              setState((prev) => ({ ...prev, [setterKey]: items }));
            },
            (err) => {
              handleFirestoreError(err, OperationType.LIST, colName);
            }
          );
          unsubscribers.push(unsub);
        };

        subscribeCol<Cliente>('clientes', 'clientes');
        subscribeCol<LocalInstalacao>('locais_instalacao', 'locais');
        subscribeCol<Orcamento>('orcamentos', 'orcamentos', (a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        subscribeCol<Contrato>('contratos', 'contratos', (a, b) =>
          b.dataAssinatura.localeCompare(a.dataAssinatura)
        );
        subscribeCol<Instalacao>('instalacoes', 'instalacoes');
        subscribeCol<FornecimentoGasto>('fornecimentos_gastos', 'gastos', (a, b) =>
          b.data.localeCompare(a.data)
        );
        subscribeCol<Manutencao>('manutencoes', 'manutencoes');
        subscribeCol<ConsumoGeracao>('consumo_geracao', 'consumoGeracao', (a, b) => a.ordem - b.ordem);
      } catch (err) {
        console.error('Erro ao carregar dados do Firestore:', err);
        setAuthError('Não foi possível sincronizar com o banco em nuvem. Você pode usar o Modo Demonstração.');
      } finally {
        if (active) setLoadingData(false);
      }
    }

    void initFirestoreForOwner(user.uid);
    return () => {
      active = false;
      unsubscribers.forEach((u) => u());
    };
  }, [authReady, user]);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha na autenticação Google.';
      setAuthError(
        message.includes('popup-closed')
          ? 'Janela de login fechada antes da conclusão.'
          : 'Não foi possível concluir o login Google neste navegador. Utilize o Modo Demonstração ou permita pop-ups.'
      );
    }
  }, []);

  const enterDemoMode = useCallback(() => {
    setAuthError(null);
    setState(loadDemoState());
    setIsDemoMode(true);
  }, []);

  const logoutOwner = useCallback(async () => {
    setIsDemoMode(false);
    if (user) {
      await signOut(auth);
    }
  }, [user]);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedData('demo-owner');
    setState(fresh);
    saveDemoState(fresh);
  }, []);

  const addLeadFromSite = useCallback(
    async (leadData: Omit<LeadSite, 'id' | 'createdAt'>) => {
      const id = makeId('lead');
      const payload: LeadSite = {
        ...leadData,
        id,
        createdAt: new Date().toISOString(),
      };
      // Store in local state immediately
      setState((prev) => ({ ...prev, leads: [payload, ...prev.leads] }));
      // Persist to public leads_site collection in Firestore (best effort)
      try {
        const { id: _ignored, ...firestoreData } = payload;
        const cleanData = Object.fromEntries(
          Object.entries(firestoreData).filter(([, v]) => v !== undefined && v !== '')
        );
        await setDoc(doc(db, 'leads_site', id), cleanData);
      } catch {
        // Public lead remains stored locally even if network is offline
      }
    },
    []
  );

  const addOrcamento = useCallback(
    async (data: Omit<Orcamento, 'id' | 'ownerId' | 'createdAt'>): Promise<Orcamento> => {
      const id = makeId('orc');
      const record: Orcamento = {
        ...data,
        id,
        ownerId: activeOwnerId,
        createdAt: new Date().toISOString(),
      };
      if (user) {
        try {
          const { id: _id, ...docData } = record;
          const clean = Object.fromEntries(
            Object.entries(docData).filter(([, v]) => v !== undefined && v !== '')
          );
          await setDoc(doc(db, 'orcamentos', id), clean);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `orcamentos/${id}`);
        }
      } else {
        setState((prev) => ({ ...prev, orcamentos: [record, ...prev.orcamentos] }));
      }
      return record;
    },
    [activeOwnerId, user]
  );

  const updateOrcamentoStatus = useCallback(
    async (id: string, status: QuoteStatus) => {
      if (user) {
        try {
          await updateDoc(doc(db, 'orcamentos', id), { status });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orcamentos/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          orcamentos: prev.orcamentos.map((o) => (o.id === id ? { ...o, status } : o)),
        }));
      }
    },
    [user]
  );

  const convertOrcamentoToContrato = useCallback(
    async (orcamentoId: string): Promise<Contrato | null> => {
      const quote = state.orcamentos.find((o) => o.id === orcamentoId);
      if (!quote) return null;

      const todayIso = new Date().toISOString().slice(0, 10);
      const deliveryDate = new Date(Date.now() + 35 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      let clienteId = quote.clienteId || '';
      if (!clienteId) {
        const existingCli = state.clientes.find(
          (c) => c.nome.toLowerCase() === quote.clienteNome.toLowerCase()
        );
        if (existingCli) {
          clienteId = existingCli.id;
        } else {
          const newCliId = makeId('cli');
          const newCli: Cliente = {
            id: newCliId,
            ownerId: activeOwnerId,
            nome: quote.clienteNome,
            documento: '000.000.000-00',
            tipo: quote.tipoSistema === 'OFF-GRID' ? 'Rural' : 'Residencial',
            telefone: quote.clienteTelefone,
            email: 'contato@cliente.com.br',
            cidadePrincipal: quote.cidade,
            documentosObs: 'Criado automaticamente a partir da conversão do orçamento.',
            createdAt: new Date().toISOString(),
          };
          clienteId = newCliId;
          if (user) {
            const { id: _cId, ...cliDoc } = newCli;
            await setDoc(doc(db, 'clientes', newCliId), cliDoc);
          } else {
            setState((prev) => ({ ...prev, clientes: [newCli, ...prev.clientes] }));
          }
        }
      }

      const contratoId = makeId('ctr');
      const codigo = `MES-2026-${String(state.contratos.length + 30).padStart(3, '0')}`;
      const newContrato: Contrato = {
        id: contratoId,
        ownerId: activeOwnerId,
        codigo,
        clienteId,
        clienteNome: quote.clienteNome,
        orcamentoId: quote.id,
        cidade: quote.cidade,
        tipoSistema: quote.tipoSistema,
        potenciaKwp: quote.potenciaKwp,
        valorTotal: quote.valorTotal,
        formaPagamento: 'Financiado',
        parcelasTotal: 48,
        parcelasPagas: 1,
        dataAssinatura: todayIso,
        prazoEntrega: deliveryDate,
        garantiaPlacasAnos: 25,
        garantiaInversorAnos: 10,
        garantiaMaoObraAnos: 5,
        createdAt: new Date().toISOString(),
      };

      const instId = makeId('inst');
      const newInstalacao: Instalacao = {
        id: instId,
        ownerId: activeOwnerId,
        contratoId,
        clienteNome: quote.clienteNome,
        cidade: quote.cidade,
        tipoSistema: quote.tipoSistema,
        potenciaKwp: quote.potenciaKwp,
        etapaIndex: 0,
        equipeTecnica: 'Equipe Alpha · Eng. Lucas',
        dataPrevista: deliveryDate,
        observacoes: `Obra gerada automaticamente do orçamento ${quote.id} (${quote.quantidadePlacas} placas, ${quote.inversor}).`,
        fotosResumo: 'Aguardando vistoria técnica inicial',
        createdAt: new Date().toISOString(),
      };

      const localId = makeId('loc');
      const newLocal: LocalInstalacao = {
        id: localId,
        ownerId: activeOwnerId,
        clienteId,
        rotulo: `Unidade ${quote.cidade}`,
        endereco: `Endereço a confirmar — ${quote.cidade} - GO`,
        cidade: quote.cidade,
        regiao: quote.cidade === 'Quirinópolis' ? 'Centro Quirinópolis' : 'Sudoeste Goiano',
        potenciaKwp: quote.potenciaKwp,
        tipoSistema: quote.tipoSistema,
        createdAt: new Date().toISOString(),
      };

      if (user) {
        try {
          const batch = writeBatch(db);
          const { id: _ctrId, ...ctrDoc } = newContrato;
          const { id: _instId, ...instDoc } = newInstalacao;
          const { id: _locId, ...locDoc } = newLocal;
          batch.set(doc(db, 'contratos', contratoId), ctrDoc);
          batch.set(doc(db, 'instalacoes', instId), instDoc);
          batch.set(doc(db, 'locais_instalacao', localId), locDoc);
          batch.update(doc(db, 'orcamentos', quote.id), {
            status: 'Aprovado',
            contratoId,
            clienteId,
          });
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `contratos/${contratoId}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          contratos: [newContrato, ...prev.contratos],
          instalacoes: [newInstalacao, ...prev.instalacoes],
          locais: [newLocal, ...prev.locais],
          orcamentos: prev.orcamentos.map((o) =>
            o.id === quote.id ? { ...o, status: 'Aprovado', contratoId, clienteId } : o
          ),
        }));
      }

      return newContrato;
    },
    [activeOwnerId, state.clientes, state.contratos.length, state.orcamentos, user]
  );

  const updateInstalacao = useCallback(
    async (
      id: string,
      patch: Partial<
        Pick<Instalacao, 'etapaIndex' | 'equipeTecnica' | 'dataPrevista' | 'observacoes' | 'fotosResumo'>
      >
    ) => {
      if (user) {
        try {
          await updateDoc(doc(db, 'instalacoes', id), patch);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `instalacoes/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          instalacoes: prev.instalacoes.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          ),
        }));
      }
    },
    [user]
  );

  const addContrato = useCallback(
    async (data: Omit<Contrato, 'id' | 'ownerId' | 'createdAt'>): Promise<Contrato> => {
      const id = makeId('ctr');
      const record: Contrato = {
        ...data,
        id,
        ownerId: activeOwnerId,
        createdAt: new Date().toISOString(),
      };
      if (user) {
        try {
          const { id: _id, ...docData } = record;
          const clean = Object.fromEntries(
            Object.entries(docData).filter(([, v]) => v !== undefined && v !== '')
          );
          await setDoc(doc(db, 'contratos', id), clean);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `contratos/${id}`);
        }
      } else {
        setState((prev) => ({ ...prev, contratos: [record, ...prev.contratos] }));
      }
      return record;
    },
    [activeOwnerId, user]
  );

  const updateContratoParcelas = useCallback(
    async (id: string, parcelasPagas: number) => {
      if (user) {
        try {
          await updateDoc(doc(db, 'contratos', id), { parcelasPagas });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `contratos/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          contratos: prev.contratos.map((c) => (c.id === id ? { ...c, parcelasPagas } : c)),
        }));
      }
    },
    [user]
  );

  const addGasto = useCallback(
    async (data: Omit<FornecimentoGasto, 'id' | 'ownerId' | 'createdAt'>) => {
      const id = makeId('gas');
      const record: FornecimentoGasto = {
        ...data,
        id,
        ownerId: activeOwnerId,
        createdAt: new Date().toISOString(),
      };
      if (user) {
        try {
          const { id: _id, ...docData } = record;
          const clean = Object.fromEntries(
            Object.entries(docData).filter(([, v]) => v !== undefined && v !== '')
          );
          await setDoc(doc(db, 'fornecimentos_gastos', id), clean);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `fornecimentos_gastos/${id}`);
        }
      } else {
        setState((prev) => ({ ...prev, gastos: [record, ...prev.gastos] }));
      }
    },
    [activeOwnerId, user]
  );

  const updateGastoStatus = useCallback(
    async (id: string, statusEntrega: FornecimentoGasto['statusEntrega']) => {
      if (user) {
        try {
          await updateDoc(doc(db, 'fornecimentos_gastos', id), { statusEntrega });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `fornecimentos_gastos/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          gastos: prev.gastos.map((g) => (g.id === id ? { ...g, statusEntrega } : g)),
        }));
      }
    },
    [user]
  );

  const deleteGasto = useCallback(
    async (id: string) => {
      if (user) {
        try {
          await deleteDoc(doc(db, 'fornecimentos_gastos', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `fornecimentos_gastos/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          gastos: prev.gastos.filter((g) => g.id !== id),
        }));
      }
    },
    [user]
  );

  const addCliente = useCallback(
    async (data: Omit<Cliente, 'id' | 'ownerId' | 'createdAt'>): Promise<Cliente> => {
      const id = makeId('cli');
      const record: Cliente = {
        ...data,
        id,
        ownerId: activeOwnerId,
        createdAt: new Date().toISOString(),
      };
      if (user) {
        try {
          const { id: _id, ...docData } = record;
          const clean = Object.fromEntries(
            Object.entries(docData).filter(([, v]) => v !== undefined && v !== '')
          );
          await setDoc(doc(db, 'clientes', id), clean);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `clientes/${id}`);
        }
      } else {
        setState((prev) => ({ ...prev, clientes: [record, ...prev.clientes] }));
      }
      return record;
    },
    [activeOwnerId, user]
  );

  const addLocal = useCallback(
    async (data: Omit<LocalInstalacao, 'id' | 'ownerId' | 'createdAt'>) => {
      const id = makeId('loc');
      const record: LocalInstalacao = {
        ...data,
        id,
        ownerId: activeOwnerId,
        createdAt: new Date().toISOString(),
      };
      if (user) {
        try {
          const { id: _id, ...docData } = record;
          const clean = Object.fromEntries(
            Object.entries(docData).filter(([, v]) => v !== undefined && v !== '')
          );
          await setDoc(doc(db, 'locais_instalacao', id), clean);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `locais_instalacao/${id}`);
        }
      } else {
        setState((prev) => ({ ...prev, locais: [record, ...prev.locais] }));
      }
    },
    [activeOwnerId, user]
  );

  const addManutencao = useCallback(
    async (data: Omit<Manutencao, 'id' | 'ownerId' | 'createdAt'>) => {
      const id = makeId('man');
      const record: Manutencao = {
        ...data,
        id,
        ownerId: activeOwnerId,
        createdAt: new Date().toISOString(),
      };
      if (user) {
        try {
          const { id: _id, ...docData } = record;
          const clean = Object.fromEntries(
            Object.entries(docData).filter(([, v]) => v !== undefined && v !== '')
          );
          await setDoc(doc(db, 'manutencoes', id), clean);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `manutencoes/${id}`);
        }
      } else {
        setState((prev) => ({ ...prev, manutencoes: [record, ...prev.manutencoes] }));
      }
    },
    [activeOwnerId, user]
  );

  const toggleManutencaoStatus = useCallback(
    async (id: string) => {
      const target = state.manutencoes.find((m) => m.id === id);
      if (!target) return;
      const nextStatus: Manutencao['status'] =
        target.status === 'Concluída' ? 'Agendada' : 'Concluída';
      if (user) {
        try {
          await updateDoc(doc(db, 'manutencoes', id), { status: nextStatus });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `manutencoes/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          manutencoes: prev.manutencoes.map((m) =>
            m.id === id ? { ...m, status: nextStatus } : m
          ),
        }));
      }
    },
    [state.manutencoes, user]
  );

  const addProjetoPortfolio = useCallback(
    async (
      data: Omit<PortfolioProject, 'id' | 'ownerId' | 'createdAt'>
    ): Promise<PortfolioProject> => {
      const id = makeId('proj');
      const record: PortfolioProject = {
        ...data,
        id,
        ownerId: activeOwnerId,
        createdAt: new Date().toISOString(),
      };
      if (user) {
        try {
          const { id: _id, ...docData } = record;
          await setDoc(doc(db, 'projetos_portfolio', id), docData);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `projetos_portfolio/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          projetosPortfolio: [record, ...prev.projetosPortfolio],
        }));
      }
      return record;
    },
    [activeOwnerId, user]
  );

  const updateProjetoPortfolio = useCallback(
    async (
      id: string,
      patch: Omit<PortfolioProject, 'id' | 'ownerId' | 'createdAt'>
    ) => {
      if (user) {
        try {
          await updateDoc(doc(db, 'projetos_portfolio', id), {
            title: patch.title,
            city: patch.city,
            category: patch.category,
            systemType: patch.systemType,
            powerKwp: patch.powerKwp,
            modules: patch.modules,
            annualSavings: patch.annualSavings,
            summary: patch.summary,
            images: patch.images,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `projetos_portfolio/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          projetosPortfolio: prev.projetosPortfolio.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          ),
        }));
      }
    },
    [user]
  );

  const deleteProjetoPortfolio = useCallback(
    async (id: string) => {
      if (user) {
        try {
          await deleteDoc(doc(db, 'projetos_portfolio', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `projetos_portfolio/${id}`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          projetosPortfolio: prev.projetosPortfolio.filter((item) => item.id !== id),
        }));
      }
    },
    [user]
  );

  const value = useMemo<ErpContextValue>(
    () => ({
      ...state,
      user,
      authReady,
      isDemoMode,
      isAuthorizedOwner,
      loadingData,
      authError,
      loginWithGoogle,
      enterDemoMode,
      logoutOwner,
      resetDemoData,
      addLeadFromSite,
      addOrcamento,
      updateOrcamentoStatus,
      convertOrcamentoToContrato,
      updateInstalacao,
      addContrato,
      updateContratoParcelas,
      addGasto,
      updateGastoStatus,
      deleteGasto,
      addCliente,
      addLocal,
      addManutencao,
      toggleManutencaoStatus,
      addProjetoPortfolio,
      updateProjetoPortfolio,
      deleteProjetoPortfolio,
    }),
    [
      state,
      user,
      authReady,
      isDemoMode,
      isAuthorizedOwner,
      loadingData,
      authError,
      loginWithGoogle,
      enterDemoMode,
      logoutOwner,
      resetDemoData,
      addLeadFromSite,
      addOrcamento,
      updateOrcamentoStatus,
      convertOrcamentoToContrato,
      updateInstalacao,
      addContrato,
      updateContratoParcelas,
      addGasto,
      updateGastoStatus,
      deleteGasto,
      addCliente,
      addLocal,
      addManutencao,
      toggleManutencaoStatus,
      addProjetoPortfolio,
      updateProjetoPortfolio,
      deleteProjetoPortfolio,
    ]
  );

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>;
}

export function useErp(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}

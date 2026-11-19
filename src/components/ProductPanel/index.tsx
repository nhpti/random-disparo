import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  ClipboardList,
  Link2,
  RefreshCw,
  Search,
  ShieldAlert,
  Smartphone,
  X,
} from 'lucide-react';
import { PRODUTOS } from '../../config/produtos';
import { getProductTheme } from '../../config/productTheme';
import { getStatusMeta, STATUS_TELEFONE } from '../../config/status';
import {
  addNumeroByProduto,
  deleteNumeroByProduto,
  getActivityLog,
  getHealthStatus,
  getNumerosByProduto,
  getRealtimeChart,
  getStatsByProduto,
  updateNumeroByProduto,
} from '../../services/api';
import {
  exportRelatorioCSV,
  formatarNumero,
  getDiasAtrasIso,
  getHojeIso,
} from '../../utils/formatters';
import { ConfirmModal } from '../ui/ConfirmModal';
import { FilterDropdown } from '../ui/FilterDropdown';
import { ProductIcon } from '../ui/ProductIcon';
import { ActivityLogDrawer } from './ActivityLogDrawer';
import { LinksTab } from './LinksTab';
import { MonitoringTab } from './MonitoringTab';
import { NumeroForm } from './NumeroForm';
import { NumeroItem } from './NumeroItem';
import { StatsSection } from './StatsSection';
import { StatusFilterBar } from './StatusFilterBar';
import { VendedoresResumo } from './VendedoresResumo';
import type {
  Numero,
  OrdenacaoTipo,
  ProdutoKey,
  StatusTelefone,
  TabTipo,
  VendedorResumo,
} from '../../types';

interface ProductPanelProps {
  produto: ProdutoKey;
  token: string;
  canEdit: boolean;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const SORT_OPTIONS = [
  { value: 'padrao', label: 'Ordem Padrão' },
  { value: 'leads_desc', label: 'Mais Leads' },
  { value: 'vendedor', label: 'Vendedor (A-Z)' },
];

function getPollingInterval(): number {
  const hora = new Date().getHours();
  return hora >= 8 && hora < 20 ? 120000 : 300000;
}

export function ProductPanel({ produto, token, canEdit, showToast }: ProductPanelProps) {
  const queryClient = useQueryClient();
  const config = PRODUTOS[produto];
  const theme = getProductTheme(produto);
  const hoje = getHojeIso();

  const [logOpen, setLogOpen] = useState(false);
  const [agoText, setAgoText] = useState('');

  const [activeTab, setActiveTab] = useState<TabTipo>('painel');
  const [filtroInicio, setFiltroInicio] = useState(() => getDiasAtrasIso(6));
  const [filtroFim, setFiltroFim] = useState(hoje);

  const [searchTerm, setSearchTerm] = useState('');
  const [vendedorFiltro, setVendedorFiltro] = useState<string | null>(null);
  const [statusFiltro, setStatusFiltro] = useState<StatusTelefone | null>(null);
  const [ordenacao, setOrdenacao] = useState<OrdenacaoTipo>('padrao');

  const [copiedNumero, setCopiedNumero] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: number; numero: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingToggleIds, setPendingToggleIds] = useState<Set<number>>(new Set());
  const [healthDismissed, setHealthDismissed] = useState(false);

  const nivelTimeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    const timeouts = nivelTimeoutsRef.current;
    return () => {
      Object.values(timeouts).forEach(clearTimeout);
    };
  }, []);

  // ── Queries (React Query com cache para evitar requisições desnecessárias) ──
  const numerosQuery = useQuery({
    queryKey: ['numeros', produto],
    queryFn: () => getNumerosByProduto(produto, token),
    staleTime: 2 * 60 * 1000,
  });

  const statsQuery = useQuery({
    queryKey: ['stats', produto, filtroInicio, filtroFim],
    queryFn: () => getStatsByProduto(produto, token, filtroInicio, filtroFim),
    staleTime: 60 * 1000,
    refetchInterval: () => getPollingInterval(),
  });

  const activityQuery = useQuery({
    queryKey: ['activity-log', produto],
    queryFn: () => getActivityLog(token, produto),
    staleTime: 2 * 60 * 1000,
  });

  const healthQuery = useQuery({
    queryKey: ['health-status'],
    queryFn: () => getHealthStatus(token),
    staleTime: 5 * 60 * 1000,
  });

  const realtimeQuery = useQuery({
    queryKey: ['realtime-chart'],
    queryFn: () => getRealtimeChart(token),
    enabled: activeTab === 'monitoramento',
    staleTime: 30 * 1000,
    refetchInterval: activeTab === 'monitoramento' ? 60000 : false,
  });

  const numeros = useMemo(() => numerosQuery.data ?? [], [numerosQuery.data]);
  const stats = statsQuery.data ?? null;
  const activityLog = activityQuery.data ?? [];
  const healthAlerts = healthQuery.data ?? null;
  const realtimeData = realtimeQuery.data ?? null;

  const lastUpdatedTs = Math.max(numerosQuery.dataUpdatedAt, statsQuery.dataUpdatedAt);
  const isRefreshing = numerosQuery.isFetching || statsQuery.isFetching;

  useEffect(() => {
    if (!lastUpdatedTs) return;
    const tick = () => {
      const diff = Math.floor((Date.now() - lastUpdatedTs) / 1000);
      if (diff < 5) setAgoText('agora');
      else if (diff < 60) setAgoText(`há ${diff}s`);
      else setAgoText(`há ${Math.floor(diff / 60)}min`);
    };
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, [lastUpdatedTs]);

  const handleManualRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['numeros', produto] });
    queryClient.invalidateQueries({ queryKey: ['stats', produto, filtroInicio, filtroFim] });
    queryClient.invalidateQueries({ queryKey: ['activity-log', produto] });
    if (activeTab === 'monitoramento') {
      queryClient.invalidateQueries({ queryKey: ['health-status'] });
      queryClient.invalidateQueries({ queryKey: ['realtime-chart'] });
    }
  };

  // ── Handlers CRUD (com atualização otimista no cache do React Query) ──
  const handleAdd = async (payload: {
    numero: string;
    colaborador: string | null;
    nivel_fluxo: number;
    status: StatusTelefone;
  }) => {
    try {
      await addNumeroByProduto(produto, payload, token);
      showToast(`Número ${formatarNumero(payload.numero)} adicionado (${payload.status})!`);
      queryClient.invalidateQueries({ queryKey: ['numeros', produto] });
      queryClient.invalidateQueries({ queryKey: ['activity-log', produto] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    } catch (err) {
      showToast('Erro ao adicionar número.', 'error');
      console.error(err);
    }
  };

  const handleUpdateStatus = async (id: number, novoStatus: StatusTelefone) => {
    const queryKey = ['numeros', produto] as const;
    queryClient.setQueryData<Numero[]>(queryKey, (prev) =>
      prev ? prev.map((n) => (n.id === id ? { ...n, status: novoStatus } : n)) : prev
    );
    try {
      await updateNumeroByProduto(produto, id, { status: novoStatus }, token);
      showToast(`Status atualizado para ${novoStatus}!`, 'success');
      queryClient.invalidateQueries({ queryKey: ['activity-log', produto] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao atualizar status.', 'error');
      console.error(err);
      queryClient.invalidateQueries({ queryKey });
    }
  };

  const commitNivelFluxo = async (targetProduto: ProdutoKey, id: number, nivel: number) => {
    try {
      await updateNumeroByProduto(targetProduto, id, { nivel_fluxo: nivel }, token);
    } catch (err) {
      showToast('Erro ao sincronizar nível de fluxo.', 'error');
      console.error(err);
      queryClient.invalidateQueries({ queryKey: ['numeros', targetProduto] });
    }
  };

  const handleNivelLocalChange = (id: number, nivel: number) => {
    if (isNaN(nivel) || nivel < 1 || nivel > 10) return;
    const targetProduto = produto;
    queryClient.setQueryData<Numero[]>(['numeros', targetProduto], (prev) =>
      prev ? prev.map((n) => (n.id === id ? { ...n, nivel_fluxo: nivel } : n)) : prev
    );

    const timeoutKey = `${targetProduto}-${id}`;
    if (nivelTimeoutsRef.current[timeoutKey]) clearTimeout(nivelTimeoutsRef.current[timeoutKey]);
    nivelTimeoutsRef.current[timeoutKey] = setTimeout(() => {
      commitNivelFluxo(targetProduto, id, nivel);
      delete nivelTimeoutsRef.current[timeoutKey];
    }, 400);
  };

  const handleNivelPointerUp = (id: number, nivel: number) => {
    const targetProduto = produto;
    const timeoutKey = `${targetProduto}-${id}`;
    if (nivelTimeoutsRef.current[timeoutKey]) {
      clearTimeout(nivelTimeoutsRef.current[timeoutKey]);
      delete nivelTimeoutsRef.current[timeoutKey];
      commitNivelFluxo(targetProduto, id, nivel);
    }
  };

  const handleSaveColaborador = async (id: number, novoColaborador: string | null) => {
    const queryKey = ['numeros', produto] as const;
    queryClient.setQueryData<Numero[]>(queryKey, (prev) =>
      prev ? prev.map((n) => (n.id === id ? { ...n, colaborador: novoColaborador } : n)) : prev
    );
    try {
      await updateNumeroByProduto(produto, id, { colaborador: novoColaborador }, token);
      showToast(
        novoColaborador
          ? `Vendedor alterado para ${novoColaborador}!`
          : 'Vendedor desvinculado do número.',
        'success'
      );
      queryClient.invalidateQueries({ queryKey: ['activity-log', produto] });
    } catch (err) {
      showToast('Erro ao atualizar colaborador.', 'error');
      console.error(err);
      queryClient.invalidateQueries({ queryKey });
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteNumeroByProduto(produto, confirmDelete.id, token);
      showToast(`Número ${formatarNumero(confirmDelete.numero)} removido.`, 'error');
      queryClient.setQueryData<Numero[]>(['numeros', produto], (prev) =>
        prev ? prev.filter((n) => n.id !== confirmDelete.id) : prev
      );
      setConfirmDelete(null);
      queryClient.invalidateQueries({ queryKey: ['activity-log', produto] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    } catch (err) {
      showToast('Erro ao remover número.', 'error');
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const handleToggle = async (id: number, numero: string, ativoAtual: boolean) => {
    const novoStatus = !ativoAtual;
    const queryKey = ['numeros', produto] as const;
    setPendingToggleIds((prev) => new Set(prev).add(id));
    queryClient.setQueryData<Numero[]>(queryKey, (prev) =>
      prev ? prev.map((n) => (n.id === id ? { ...n, ativo: novoStatus } : n)) : prev
    );

    try {
      const atualizado = await updateNumeroByProduto(produto, id, { ativo: novoStatus }, token);
      if (atualizado) {
        queryClient.setQueryData<Numero[]>(queryKey, (prev) =>
          prev ? prev.map((n) => (n.id === id ? { ...n, ...atualizado } : n)) : prev
        );
      }
      showToast(
        novoStatus
          ? `Número ${formatarNumero(numero)} ativado!`
          : `Número ${formatarNumero(numero)} pausado.`,
        novoStatus ? 'success' : 'error'
      );
      queryClient.invalidateQueries({ queryKey: ['activity-log', produto] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    } catch (err) {
      queryClient.setQueryData<Numero[]>(queryKey, (prev) =>
        prev ? prev.map((n) => (n.id === id ? { ...n, ativo: ativoAtual } : n)) : prev
      );
      showToast('Erro ao alterar status.', 'error');
      console.error(err);
    } finally {
      setPendingToggleIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleCopyNumero = (numero: string) => {
    navigator.clipboard.writeText(numero).then(() => {
      setCopiedNumero(numero);
      showToast(`Número ${formatarNumero(numero)} copiado!`);
      setTimeout(() => setCopiedNumero(null), 2000);
    });
  };

  // ── Derivados / Memos ──
  const getNumeroStats = useCallback(
    (numero: string) => {
      if (!stats?.porNumero) return { total: 0, uniqueIps: 0 };
      const found = stats.porNumero.find((s) => s.numero === numero);
      return found ? { total: found.total, uniqueIps: found.uniqueIps || 0 } : { total: 0, uniqueIps: 0 };
    },
    [stats]
  );

  const maxCliques = useMemo(() => {
    if (!stats?.porNumero || stats.porNumero.length === 0) return 1;
    return Math.max(...stats.porNumero.map((s) => s.total), 1);
  }, [stats]);

  const numerosAtivos = useMemo(() => numeros.filter((n) => n.ativo !== false).length, [numeros]);

  const colaboradoresExistentes = useMemo(
    () =>
      Array.from(
        new Set(
          numeros
            .map((n) => n.colaborador)
            .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
        )
      ).sort((a, b) => a.localeCompare(b)),
    [numeros]
  );

  const totalFichasAtivas = useMemo(
    () =>
      numeros
        .filter((n) => n.ativo !== false)
        .reduce((acc, cur) => acc + (parseInt(String(cur.nivel_fluxo ?? 5), 10) || 5), 0),
    [numeros]
  );

  const resumoVendedores = useMemo<VendedorResumo[]>(() => {
    const mapa: Record<string, VendedorResumo> = {};
    numeros.forEach((n) => {
      const nome = n.colaborador && n.colaborador.trim() ? n.colaborador.trim() : 'Sem colaborador';
      if (!mapa[nome]) {
        mapa[nome] = {
          nome,
          isSemColaborador: !n.colaborador || !n.colaborador.trim(),
          total: 0,
          ativos: 0,
          pausados: 0,
          leads: 0,
          uniqueIps: 0,
        };
      }
      mapa[nome].total += 1;
      if (n.ativo !== false) mapa[nome].ativos += 1;
      else mapa[nome].pausados += 1;
      const st = getNumeroStats(n.numero);
      mapa[nome].leads += st.total || 0;
      mapa[nome].uniqueIps += st.uniqueIps || 0;
    });

    return Object.values(mapa).sort((a, b) => {
      if (a.isSemColaborador) return 1;
      if (b.isSemColaborador) return -1;
      return b.leads - a.leads || a.nome.localeCompare(b.nome);
    });
  }, [numeros, getNumeroStats]);

  const resumoStatus = useMemo(() => {
    const counts: Record<string, number> = {};
    STATUS_TELEFONE.forEach((st) => {
      counts[st.value] = 0;
    });
    numeros.forEach((n) => {
      const meta = getStatusMeta(n.status);
      counts[meta.value] = (counts[meta.value] || 0) + 1;
    });
    return counts;
  }, [numeros]);

  const numerosFiltrados = useMemo(() => {
    return numeros
      .filter((n) => {
        if (vendedorFiltro) {
          if (vendedorFiltro === 'Sem colaborador') {
            if (n.colaborador && n.colaborador.trim()) return false;
          } else if (
            !n.colaborador ||
            n.colaborador.trim().toLowerCase() !== vendedorFiltro.toLowerCase()
          ) {
            return false;
          }
        }
        if (statusFiltro && getStatusMeta(n.status).value !== statusFiltro) {
          return false;
        }
        if (!searchTerm.trim()) return true;
        const termo = searchTerm.toLowerCase();
        const termoLimpo = termo.replace(/\D/g, '');
        const numLimpo = n.numero.replace(/\D/g, '');
        const bateuNum =
          (Boolean(termoLimpo) && numLimpo.includes(termoLimpo)) ||
          formatarNumero(n.numero).toLowerCase().includes(termo);
        const bateuColab = Boolean(n.colaborador && n.colaborador.toLowerCase().includes(termo));
        return bateuNum || bateuColab;
      })
      .sort((a, b) => {
        if (ordenacao === 'leads_desc') {
          return (getNumeroStats(b.numero).total || 0) - (getNumeroStats(a.numero).total || 0);
        }
        if (ordenacao === 'vendedor') {
          return (a.colaborador || 'zzz').localeCompare(b.colaborador || 'zzz');
        }
        return a.id - b.id;
      });
  }, [numeros, vendedorFiltro, statusFiltro, searchTerm, ordenacao, getNumeroStats]);

  const { semCliquesCount, medianaCliques } = useMemo(() => {
    const ativos = numeros.filter((n) => n.ativo !== false);
    const comCliques = ativos.filter((n) => getNumeroStats(n.numero).total > 0);
    const semCliques = ativos.filter((n) => getNumeroStats(n.numero).total === 0);
    const cliquesOrd = comCliques
      .map((n) => getNumeroStats(n.numero).total)
      .sort((a, b) => a - b);
    const med =
      cliquesOrd.length > 0
        ? cliquesOrd.length % 2 === 0
          ? (cliquesOrd[cliquesOrd.length / 2 - 1] + cliquesOrd[cliquesOrd.length / 2]) / 2
          : cliquesOrd[Math.floor(cliquesOrd.length / 2)]
        : 0;
    return { semCliquesCount: semCliques.length, medianaCliques: med };
  }, [numeros, getNumeroStats]);

  const tabClass = (tab: TabTipo) =>
    `px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
      activeTab === tab ? theme.tabActive : `text-slate-600 ${theme.sidebarHover}`
    }`;

  return (
    <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
      <ActivityLogDrawer open={logOpen} logs={activityLog} onClose={() => setLogOpen(false)} />

      <ConfirmModal
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleting}
        title="Remover número?"
        description={
          <>
            Tem certeza que deseja remover o número{' '}
            <strong>{confirmDelete ? formatarNumero(confirmDelete.numero) : ''}</strong>?
          </>
        }
        confirmText="Remover Número"
      />

      {/* Cabeçalho da Página */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-xl shrink-0 ${theme.iconBg}`}>
            <ProductIcon produto={produto} className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className={`text-2xl font-bold ${theme.titleText}`}>{config.nome}</h1>
            {lastUpdatedTs > 0 && (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                title={`Última atualização: ${new Date(lastUpdatedTs).toLocaleTimeString('pt-BR')}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Atualizado {agoText}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shadow-2xs">
            <button type="button" onClick={() => setActiveTab('painel')} className={tabClass('painel')}>
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Painel</span>
            </button>
            <button type="button" onClick={() => setActiveTab('links')} className={tabClass('links')}>
              <Link2 className="w-3.5 h-3.5" />
              <span>Links</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('monitoramento')}
              className={tabClass('monitoramento')}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Monitoramento</span>
              {healthAlerts && !healthAlerts.ok && (
                <span className="w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer transition-colors shadow-2xs disabled:opacity-50"
            title="Atualizar dados agora"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setLogOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
            title="Abrir Log de Atividades"
          >
            <ClipboardList className="w-4 h-4" />
            <span className="hidden sm:inline">Atividades</span>
          </button>
        </div>
      </div>

      {/* Banners de Saúde */}
      {activeTab === 'painel' && healthAlerts && !healthAlerts.ok && !healthDismissed && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
            <div className="min-w-0">
              <strong className="text-xs font-bold text-rose-800 block">
                {healthAlerts.problemas.length} problema
                {healthAlerts.problemas.length > 1 ? 's' : ''} detectado
                {healthAlerts.problemas.length > 1 ? 's' : ''}
              </strong>
              <span className="text-xs text-rose-700 truncate block">
                {healthAlerts.problemas
                  .slice(0, 2)
                  .map((p) => p.mensagem)
                  .join(' · ')}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('monitoramento')}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
            >
              Ver detalhes
            </button>
            <button
              type="button"
              onClick={() => setHealthDismissed(true)}
              className="p-1 text-rose-400 hover:text-rose-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {activeTab === 'painel' &&
        healthAlerts &&
        healthAlerts.ok &&
        healthAlerts.avisos?.length > 0 &&
        !healthDismissed && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <div className="min-w-0">
                <strong className="text-xs font-bold text-amber-800 block">
                  {healthAlerts.avisos.length} aviso{healthAlerts.avisos.length > 1 ? 's' : ''}
                </strong>
                <span className="text-xs text-amber-700 truncate block">
                  {healthAlerts.avisos
                    .slice(0, 2)
                    .map((a) => a.mensagem)
                    .join(' · ')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('monitoramento')}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
              >
                Ver
              </button>
              <button
                type="button"
                onClick={() => setHealthDismissed(true)}
                className="p-1 text-amber-400 hover:text-amber-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      {/* ABA PAINEL */}
      {activeTab === 'painel' && (
        <div className="space-y-6 animate-page">
          <StatsSection
            produto={produto}
            stats={stats}
            numerosAtivos={numerosAtivos}
            hoje={hoje}
            filtroInicio={filtroInicio}
            filtroFim={filtroFim}
            onChangeInicio={setFiltroInicio}
            onChangeFim={setFiltroFim}
            onExportCSV={() =>
              exportRelatorioCSV(config, stats, numeros, filtroInicio, filtroFim, getNumeroStats)
            }
          />

          {/* Card Principal de Números */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5" style={{ color: theme.hex }} />
                <h2 className="text-base font-bold text-slate-800">Números em Rotação</h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {numerosAtivos} / {numeros.length} ativos
              </span>
            </div>

            {numeros.length > 0 && (
              <VendedoresResumo
                resumoVendedores={resumoVendedores}
                vendedorFiltro={vendedorFiltro}
                onSelectVendedor={setVendedorFiltro}
              />
            )}

            {/* Busca + Ordenação */}
            {numeros.length > 0 && (
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center pt-2 border-t border-slate-100">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar por telefone ou colaborador..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-20 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 transition-all"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {(searchTerm || vendedorFiltro || statusFiltro) && (
                  <span className="text-xs font-bold whitespace-nowrap" style={{ color: theme.hex }}>
                    {numerosFiltrados.length} de {numeros.length}
                  </span>
                )}

                {numeros.length > 2 && (
                  <FilterDropdown
                    icon={<ArrowUpDown className="w-3.5 h-3.5" />}
                    value={ordenacao}
                    onChange={(v) => setOrdenacao(v as OrdenacaoTipo)}
                    options={SORT_OPTIONS}
                    minWidth="min-w-[175px]"
                    align="right"
                  />
                )}
              </div>
            )}

            {/* Chips de Filtro por Status */}
            {numeros.length > 0 && (
              <StatusFilterBar
                total={numeros.length}
                resumoStatus={resumoStatus}
                statusFiltro={statusFiltro}
                onSelectStatus={setStatusFiltro}
              />
            )}

            {/* Alerta sem cliques */}
            {semCliquesCount > 0 && medianaCliques >= 5 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {semCliquesCount} número{semCliquesCount > 1 ? 's' : ''} ativo
                  {semCliquesCount > 1 ? 's' : ''} sem cliques no período selecionado.
                </span>
              </div>
            )}

            {/* Formulário de Inclusão */}
            {canEdit && (
              <NumeroForm
                colaboradoresExistentes={colaboradoresExistentes}
                onAdd={handleAdd}
              />
            )}

            {/* Lista de Números */}
            <div className="space-y-2.5">
              {numerosQuery.isLoading && (
                <div className="py-12 flex items-center justify-center text-xs text-slate-400">
                  <span
                    className="w-4 h-4 border-2 border-slate-200 rounded-full animate-spin mr-2"
                    style={{ borderTopColor: theme.hex }}
                  />
                  Carregando números...
                </div>
              )}
              {!numerosQuery.isLoading &&
                numerosFiltrados.length === 0 &&
                !searchTerm &&
                !vendedorFiltro &&
                !statusFiltro && (
                  <div className="py-12 text-center text-xs text-slate-400">
                    Nenhum número cadastrado. Adicione um telefone acima.
                  </div>
                )}
              {!numerosQuery.isLoading &&
                numerosFiltrados.length === 0 &&
                (searchTerm || vendedorFiltro || statusFiltro) && (
                  <div className="py-12 text-center text-xs text-slate-500">
                    Nenhum número encontrado
                    {searchTerm && ` para "${searchTerm}"`}
                    {vendedorFiltro && ` para o vendedor "${vendedorFiltro}"`}
                    {statusFiltro && ` com status "${statusFiltro}"`}.
                  </div>
                )}
              {numerosFiltrados.map((n, idx) => {
                const st = getNumeroStats(n.numero);
                const percentBar = maxCliques > 0 ? (st.total / maxCliques) * 100 : 0;
                const mostrarWarn = n.ativo !== false && st.total === 0 && medianaCliques >= 5;
                return (
                  <NumeroItem
                    key={n.id}
                    produto={produto}
                    item={n}
                    index={idx}
                    stats={st}
                    percentBar={percentBar}
                    mostrarWarn={mostrarWarn}
                    totalFichasAtivas={totalFichasAtivas}
                    canEdit={canEdit}
                    copiedNumero={copiedNumero}
                    pendingToggle={pendingToggleIds.has(n.id)}
                    onCopyNumero={handleCopyNumero}
                    onSaveColaborador={handleSaveColaborador}
                    onUpdateStatus={handleUpdateStatus}
                    onNivelLocalChange={handleNivelLocalChange}
                    onNivelPointerUp={handleNivelPointerUp}
                    onToggle={handleToggle}
                    onRequestDelete={setConfirmDelete}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ABA LINKS */}
      {activeTab === 'links' && (
        <div className="animate-page">
          <LinksTab produto={produto} showToast={showToast} />
        </div>
      )}

      {/* ABA MONITORAMENTO */}
      {activeTab === 'monitoramento' && (
        <div className="animate-page">
          <MonitoringTab
            produto={produto}
            healthAlerts={healthAlerts}
            realtimeData={realtimeData}
            activityLog={activityLog}
          />
        </div>
      )}
    </div>
  );
}

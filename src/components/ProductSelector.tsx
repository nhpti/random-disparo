import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Link2,
  MousePointerClick,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import { PRODUTOS } from '../config/produtos';
import { getProductTheme } from '../config/productTheme';
import { getDashboardStats } from '../services/api';
import { ProductIcon } from './ui/ProductIcon';
import type { ProdutoKey } from '../types';

interface ProductSelectorProps {
  token: string;
  isAdmin: boolean;
  onSelectProduto: (key: ProdutoKey) => void;
  onOpenRotas: () => void;
  onOpenUsuarios: () => void;
}

export function ProductSelector({
  token,
  isAdmin,
  onSelectProduto,
  onOpenRotas,
  onOpenUsuarios,
}: ProductSelectorProps) {
  const { data: dashboardStats = {} } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => getDashboardStats(token),
    enabled: Boolean(token),
    refetchInterval: 120000,
  });

  const totals = (Object.keys(PRODUTOS) as ProdutoKey[]).reduce(
    (acc, key) => {
      const ds = dashboardStats[key];
      if (!ds) return acc;
      return {
        cliques: acc.cliques + (ds.redirectsHoje || 0),
        unicos: acc.unicos + (ds.uniqueHoje || 0),
        ativos: acc.ativos + (ds.ativos || 0),
        total: acc.total + (ds.totalNumeros || 0),
      };
    },
    { cliques: 0, unicos: 0, ativos: 0, total: 0 }
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
      {/* Cabeçalho limpo sem descrição inútil */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-800">Visão Geral</h1>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onOpenRotas}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#004BD4] hover:border-blue-200 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
          >
            <Link2 className="w-4 h-4 text-[#004BD4]" />
            <span>Rotas de Parceiros</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenUsuarios}
              className="px-4 py-2.5 rounded-xl bg-[#004BD4] hover:bg-[#0B3787] text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-blue-500/20 active:scale-[0.98]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Gerenciar Usuários</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 KPIs consolidados */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Cliques Hoje (Geral)
            </span>
            <div className="p-2 bg-blue-50 text-[#004BD4] rounded-lg">
              <MousePointerClick className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-[#004BD4] mt-3">{totals.cliques}</div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              IPs Únicos Hoje
            </span>
            <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-800 mt-3">{totals.unicos}</div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Telefones Ativos
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 mt-3">
            {totals.ativos}
            <span className="text-base font-semibold text-slate-400 ml-1">/ {totals.total}</span>
          </div>
        </div>
      </div>

      {/* Grid de Randomizadores — cores pastel bem diferenciadas, mais altura e sem indicadores */}
      <div>
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
          Randomizadores
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.entries(PRODUTOS) as [ProdutoKey, (typeof PRODUTOS)[ProdutoKey]][]).map(
            ([key, p]) => {
              const theme = getProductTheme(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectProduto(key)}
                  className={`text-left bg-white border border-slate-200 border-l-[6px] ${theme.borderLeft} ${theme.cardHover} rounded-xl px-6 py-8 min-h-[132px] shadow-xs hover:shadow-md transition-all cursor-pointer group flex items-center justify-between gap-4`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${theme.iconBg}`}
                    >
                      <ProductIcon produto={key} className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 truncate">{p.nome}</h3>
                  </div>

                  <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-1 transition-all shrink-0" />
                </button>
              );
            }
          )}
        </div>
      </div>
    </div>
  );
}

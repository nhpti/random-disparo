import {
  BarChart3,
  Calendar,
  Download,
  MousePointerClick,
  Repeat,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { getProductTheme } from '../../config/productTheme';
import { getComparativo, getDiasAtrasIso } from '../../utils/formatters';
import type { ProdutoKey, ProdutoStats } from '../../types';

interface StatsSectionProps {
  produto: ProdutoKey;
  stats: ProdutoStats | null;
  numerosAtivos: number;
  hoje: string;
  filtroInicio: string;
  filtroFim: string;
  onChangeInicio: (val: string) => void;
  onChangeFim: (val: string) => void;
  onExportCSV: () => void;
}

export function StatsSection({
  produto,
  stats,
  numerosAtivos,
  hoje,
  filtroInicio,
  filtroFim,
  onChangeInicio,
  onChangeFim,
  onExportCSV,
}: StatsSectionProps) {
  const theme = getProductTheme(produto);

  const hojeH = stats?.historico?.find((h) => h.isHoje);
  const ontemH =
    stats?.historico && stats.historico.length >= 2
      ? stats.historico[stats.historico.length - 2]
      : undefined;

  const cmpCliques =
    hojeH && ontemH && ontemH.cliques > 0 ? getComparativo(hojeH.cliques, ontemH.cliques) : null;
  const cmpIps =
    hojeH && ontemH && ontemH.uniqueIps > 0
      ? getComparativo(hojeH.uniqueIps, ontemH.uniqueIps)
      : null;

  const maxHist =
    stats?.historico && stats.historico.length > 0
      ? Math.max(...stats.historico.map((x) => x.cliques), 1)
      : 1;

  return (
    <div className="space-y-4">
      {/* 4 Cards KPI sem descrições inúteis */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Redirects Total
            </span>
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
              <Repeat className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-800 mt-3">
            {stats?.totalRedirects ?? '—'}
          </div>
        </div>

        <div
          className={`p-5 bg-white border border-slate-200 border-l-4 ${theme.kpiHighlightBorder} rounded-xl shadow-xs`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Cliques Período
            </span>
            <div className={`p-2 rounded-lg ${theme.iconBg}`}>
              <MousePointerClick className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-3xl font-extrabold mt-3 ${theme.kpiHighlightText}`}>
            {stats?.redirectsHoje ?? '—'}
          </div>
          {cmpCliques && ontemH && (
            <p
              className={`text-xs mt-1 font-semibold inline-flex items-center gap-1 ${
                cmpCliques.up ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {cmpCliques.up ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {Math.abs(cmpCliques.diff)}% vs {ontemH.dia}
            </p>
          )}
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              IPs Únicos Período
            </span>
            <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-800 mt-3">
            {stats?.uniqueHoje ?? '—'}
          </div>
          {cmpIps && ontemH && (
            <p
              className={`text-xs mt-1 font-semibold inline-flex items-center gap-1 ${
                cmpIps.up ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {cmpIps.up ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {Math.abs(cmpIps.diff)}% vs {ontemH.dia}
            </p>
          )}
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Números Ativos
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 mt-3">{numerosAtivos}</div>
        </div>
      </div>

      {/* Barra de Período + Exportação */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mr-1">
            <Calendar className="w-4 h-4 text-[#004BD4]" />
            <span>Período:</span>
          </div>
          <input
            type="date"
            value={filtroInicio}
            onChange={(e) => onChangeInicio(e.target.value)}
            max={filtroFim}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-[#004BD4] focus:bg-white"
          />
          <span className="text-xs text-slate-400 font-medium">até</span>
          <input
            type="date"
            value={filtroFim}
            onChange={(e) => onChangeFim(e.target.value)}
            min={filtroInicio}
            max={hoje}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-[#004BD4] focus:bg-white"
          />

          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => {
                onChangeInicio(hoje);
                onChangeFim(hoje);
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-[#004BD4] transition-colors cursor-pointer"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeInicio(getDiasAtrasIso(6));
                onChangeFim(hoje);
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-[#004BD4] transition-colors cursor-pointer"
            >
              7 dias
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeInicio(getDiasAtrasIso(29));
                onChangeFim(hoje);
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-[#004BD4] transition-colors cursor-pointer"
            >
              30 dias
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onExportCSV}
          className="px-3.5 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-slate-700 hover:text-[#004BD4] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          title="Exportar relatório como CSV"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exportar CSV</span>
        </button>
      </div>

      {/* Gráfico Histórico com cores distintas entre Cliques e IPs Únicos (por produto) */}
      {stats?.historico && stats.historico.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" style={{ color: theme.chartPrimary }} />
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Histórico do Período
              </h3>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: theme.chartPrimary }}
                />
                Cliques
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: theme.chartSecondary }}
                />
                IPs únicos
              </span>
            </div>
          </div>

          <div className="flex items-end gap-2 h-36 pt-4 overflow-x-auto no-scrollbar">
            {stats.historico.map((h, i) => {
              const barCliques = (h.cliques / maxHist) * 100;
              const barIps = (h.uniqueIps / maxHist) * 100;
              return (
                <div
                  key={i}
                  className="flex-1 min-w-[44px] flex flex-col items-center gap-1.5 h-full justify-end group"
                  title={`${h.dia}: ${h.cliques} cliques (${h.uniqueIps} IPs únicos)`}
                >
                  <span className="text-[10px] font-bold text-slate-500">{h.cliques}</span>
                  <div className="w-full flex items-end justify-center gap-1 h-24">
                    <div className="w-3.5 sm:w-4 h-full bg-slate-100 rounded-t-md flex items-end overflow-hidden">
                      <div
                        className="w-full rounded-t-md transition-all duration-300"
                        style={{
                          height: `${Math.max(barCliques, h.cliques > 0 ? 4 : 0)}%`,
                          backgroundColor: theme.chartPrimary,
                        }}
                      />
                    </div>
                    <div className="w-3.5 sm:w-4 h-full bg-slate-100 rounded-t-md flex items-end overflow-hidden">
                      <div
                        className="w-full rounded-t-md transition-all duration-300"
                        style={{
                          height: `${Math.max(barIps, h.uniqueIps > 0 ? 4 : 0)}%`,
                          backgroundColor: theme.chartSecondary,
                        }}
                      />
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-semibold truncate ${
                      h.isHoje ? 'font-bold text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {h.isHoje ? 'Hoje' : h.dia}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

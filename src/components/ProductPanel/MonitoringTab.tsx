import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Pause,
  Play,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { getProductTheme } from '../../config/productTheme';
import { formatarNumero } from '../../utils/formatters';
import type { ActivityLogItem, HealthStatus, ProdutoKey, RealtimeData } from '../../types';

interface MonitoringTabProps {
  produto: ProdutoKey;
  healthAlerts: HealthStatus | null;
  realtimeData: RealtimeData | null;
  activityLog: ActivityLogItem[];
}

export function MonitoringTab({
  produto,
  healthAlerts,
  realtimeData,
  activityLog,
}: MonitoringTabProps) {
  const theme = getProductTheme(produto);
  const [hoveredBar, setHoveredBar] = useState<{ i: number; val: number; label: string } | null>(
    null
  );

  const totalNumerosAtivos = healthAlerts?.numeros_ativos
    ? Object.values(healthAlerts.numeros_ativos).reduce((t, v) => t + Number(v || 0), 0)
    : '—';

  const isOk = healthAlerts?.ok ?? true;

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <div
        className={`p-5 bg-white border rounded-xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 ${
          isOk ? 'border-slate-200 border-l-emerald-500' : 'border-rose-200 border-l-rose-500'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              isOk ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}
          >
            {isOk ? <CheckCircle2 className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
          </div>
          <div>
            <div className="text-base font-bold text-slate-800">
              {isOk ? 'Todos os sistemas operacionais' : 'Problemas detectados'}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Verificado às {healthAlerts?.hora_brasilia || '--:--'} · Horário de Brasília
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5 sm:gap-7">
          <div>
            <span className="block text-xl font-extrabold text-slate-800">
              {healthAlerts?.total_cliques_hoje ?? '—'}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Cliques Hoje
            </span>
          </div>
          <div className="w-[1px] h-8 bg-slate-200" />
          <div>
            <span
              className="block text-xl font-extrabold"
              style={{ color: theme.hex }}
            >
              {healthAlerts?.total_cliques_1h ?? '—'}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Última Hora
            </span>
          </div>
          <div className="w-[1px] h-8 bg-slate-200" />
          <div>
            <span className="block text-xl font-extrabold text-emerald-600">
              {totalNumerosAtivos}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Números Ativos
            </span>
          </div>
        </div>
      </div>

      {/* Gráfico em Tempo Real (60 min) com cores distintas */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              AO VIVO
            </span>
            <h3 className="text-sm font-bold text-slate-800">Cliques em Tempo Real</h3>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: theme.realtimeBase }}
                />
                6–60 min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: theme.realtimeRecent }}
                />
                Últimos 5 min
              </span>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              <strong style={{ color: theme.hex }}>{realtimeData?.total ?? 0}</strong> cliques
            </span>
          </div>
        </div>

        <div className="relative h-40 pt-6">
          {realtimeData?.minutos ? (
            <div className="flex items-end gap-[3px] h-full border-b border-slate-200 pb-1">
              {realtimeData.minutos.map((val, i) => {
                const heightPct = realtimeData.pico > 0 ? (val / realtimeData.pico) * 100 : 0;
                const isRecent = i >= 55;
                const minutesAgo = 60 - i - 1;
                const label = minutesAgo === 0 ? 'agora' : `${minutesAgo} min atrás`;
                return (
                  <div
                    key={i}
                    className="flex-1 h-full flex items-end relative group cursor-pointer"
                    onMouseEnter={() => setHoveredBar({ i, val, label })}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    {hoveredBar?.i === i && val > 0 && (
                      <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap shadow-lg z-20 pointer-events-none">
                        {val} · {label}
                      </div>
                    )}
                    <div
                      className={`w-full rounded-t-xs transition-all duration-200 ${
                        val === 0 ? 'bg-slate-100 h-[2px]' : 'group-hover:opacity-80'
                      }`}
                      style={
                        val > 0
                          ? {
                              height: `${Math.max(heightPct, 6)}%`,
                              backgroundColor: isRecent
                                ? theme.realtimeRecent
                                : theme.realtimeBase,
                            }
                          : undefined
                      }
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              <span
                className="w-4 h-4 border-2 border-slate-200 rounded-full animate-spin mr-2"
                style={{ borderTopColor: theme.hex }}
              />
              Carregando dados em tempo real...
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
          <span>-60 min</span>
          <span>-45 min</span>
          <span>-30 min</span>
          <span>-15 min</span>
          <span className="font-bold" style={{ color: theme.realtimeRecent }}>
            agora
          </span>
        </div>
      </div>

      {/* Alertas e Avisos (full width — Workflows n8n removido) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4" style={{ color: theme.hex }} />
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Alertas e Avisos
          </h3>
        </div>

        {healthAlerts &&
        (healthAlerts.problemas.length > 0 || healthAlerts.avisos.length > 0) ? (
          <div className="space-y-3">
            {healthAlerts.problemas.map((p, i) => (
              <div
                key={`p-${i}`}
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-start gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{p.mensagem}</span>
              </div>
            ))}
            {healthAlerts.avisos.map((a, i) => (
              <div
                key={`a-${i}`}
                className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{a.mensagem}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5 rounded-xl bg-emerald-50/50 border border-emerald-200/80 flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="text-xs font-semibold">
              Nenhum alerta ativo. Sistema operando normalmente!
            </span>
          </div>
        )}
      </div>

      {/* Atividade Recente */}
      {activityLog.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4" style={{ color: theme.hex }} />
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Atividade Recente
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {activityLog.slice(0, 10).map((log) => {
              const dt = new Date(log.created_at);
              const timeStr = dt.toLocaleString('pt-BR', {
                timeZone: 'America/Sao_Paulo',
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              });
              const icon = log.acao.startsWith('adicionou') ? (
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
              ) : log.acao.startsWith('removeu') ? (
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              ) : log.acao.startsWith('pausou') ? (
                <Pause className="w-3.5 h-3.5 text-amber-600" />
              ) : log.acao.startsWith('ativou') ? (
                <Play className="w-3.5 h-3.5" style={{ color: theme.hex }} />
              ) : (
                <Activity className="w-3.5 h-3.5 text-slate-500" />
              );

              return (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="p-1.5 rounded-lg bg-slate-100 shrink-0">{icon}</span>
                    <span className="text-xs text-slate-600 truncate">
                      <strong className="text-slate-800">{log.usuario}</strong> {log.acao}{' '}
                      <strong style={{ color: theme.hex }}>{formatarNumero(log.numero)}</strong>
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">{timeStr}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

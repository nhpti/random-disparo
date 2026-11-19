import { createPortal } from 'react-dom';
import { Activity, ClipboardList, Pause, Play, Plus, Trash2, X } from 'lucide-react';
import { formatarNumero } from '../../utils/formatters';
import type { ActivityLogItem } from '../../types';

interface ActivityLogDrawerProps {
  open: boolean;
  logs: ActivityLogItem[];
  onClose: () => void;
}

function getActionBadge(acao: string) {
  if (acao.startsWith('adicionou')) {
    return {
      icon: <Plus className="w-3.5 h-3.5" />,
      classes: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    };
  }
  if (acao.startsWith('removeu')) {
    return {
      icon: <Trash2 className="w-3.5 h-3.5" />,
      classes: 'bg-rose-50 text-rose-600 border-rose-200',
    };
  }
  if (acao.startsWith('pausou')) {
    return {
      icon: <Pause className="w-3.5 h-3.5" />,
      classes: 'bg-amber-50 text-amber-600 border-amber-200',
    };
  }
  if (acao.startsWith('ativou')) {
    return {
      icon: <Play className="w-3.5 h-3.5" />,
      classes: 'bg-blue-50 text-[#004BD4] border-blue-200',
    };
  }
  return {
    icon: <Activity className="w-3.5 h-3.5" />,
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
  };
}

export function ActivityLogDrawer({ open, logs, onClose }: ActivityLogDrawerProps) {
  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9990] flex justify-end bg-slate-900/40 backdrop-blur-xs animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-drawer-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-[#004BD4] rounded-lg">
              <ClipboardList className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Log de Atividades</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
          {logs.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Nenhuma atividade registrada neste produto.
            </div>
          ) : (
            logs.map((log) => {
              const badge = getActionBadge(log.acao);
              const dt = new Date(log.created_at);
              const timeStr = dt.toLocaleString('pt-BR', {
                timeZone: 'America/Sao_Paulo',
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/70 flex items-start gap-3"
                >
                  <div
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${badge.classes}`}
                  >
                    {badge.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-700 leading-relaxed break-words">
                      <strong className="text-slate-900">{log.usuario}</strong> {log.acao}{' '}
                      <strong className="text-[#004BD4]">{formatarNumero(log.numero)}</strong>
                    </p>
                    <span className="text-[10px] font-medium text-slate-400 mt-1 block">
                      {timeStr}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

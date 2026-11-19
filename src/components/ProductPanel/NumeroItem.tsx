import { useState } from 'react';
import { AlertTriangle, Check, Copy, Trash2, X } from 'lucide-react';
import { getProductTheme } from '../../config/productTheme';
import { getStatusMeta } from '../../config/status';
import { formatarNumero } from '../../utils/formatters';
import { StatusDropdown } from '../ui/StatusDropdown';
import type { Numero, ProdutoKey, StatusTelefone } from '../../types';

interface NumeroItemProps {
  produto: ProdutoKey;
  item: Numero;
  index: number;
  stats: { total: number; uniqueIps: number };
  percentBar: number;
  mostrarWarn: boolean;
  totalFichasAtivas: number;
  canEdit: boolean;
  copiedNumero: string | null;
  pendingToggle: boolean;
  onCopyNumero: (numero: string) => void;
  onSaveColaborador: (id: number, novoColaborador: string | null) => void;
  onUpdateStatus: (id: number, novoStatus: StatusTelefone) => void;
  onNivelLocalChange: (id: number, novoNivel: number) => void;
  onNivelPointerUp: (id: number, nivel: number) => void;
  onToggle: (id: number, numero: string, ativoAtual: boolean) => void;
  onRequestDelete: (item: { id: number; numero: string }) => void;
}

const NIVEL_BADGE_CLASS: Record<number, string> = {
  1: 'bg-rose-50 text-rose-700 border-rose-200',
  2: 'bg-orange-50 text-orange-700 border-orange-200',
  3: 'bg-amber-50 text-amber-700 border-amber-200',
  4: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  5: 'bg-blue-50 text-[#004BD4] border-blue-200',
};

export function NumeroItem({
  produto,
  item,
  index,
  stats,
  percentBar,
  mostrarWarn,
  totalFichasAtivas,
  canEdit,
  copiedNumero,
  pendingToggle,
  onCopyNumero,
  onSaveColaborador,
  onUpdateStatus,
  onNivelLocalChange,
  onNivelPointerUp,
  onToggle,
  onRequestDelete,
}: NumeroItemProps) {
  const [editingColab, setEditingColab] = useState(false);
  const [colabValue, setColabValue] = useState(item.colaborador || '');

  const theme = getProductTheme(produto);
  const isAtivo = item.ativo !== false;
  const statusMeta = getStatusMeta(item.status);
  const isBanned = statusMeta.value === 'BANIDO';
  const nivelAtual = item.nivel_fluxo || 5;
  const sharePercent =
    isAtivo && totalFichasAtivas > 0
      ? ((nivelAtual / totalFichasAtivas) * 100).toFixed(1)
      : '0';

  const startEditColab = () => {
    setColabValue(item.colaborador || '');
    setEditingColab(true);
  };

  const commitColab = () => {
    setEditingColab(false);
    onSaveColaborador(item.id, colabValue.trim() || null);
  };

  return (
    <div
      className={`p-3.5 sm:px-4 rounded-xl border transition-all ${
        isBanned
          ? 'bg-rose-50/30 border-rose-200 border-l-4 border-l-rose-500'
          : !isAtivo
          ? 'bg-slate-50/70 border-slate-200 opacity-75'
          : mostrarWarn
          ? 'bg-amber-50/30 border-amber-200 border-l-4 border-l-amber-400'
          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
      }`}
    >
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Esquerda: índice + telefone + vendedor + status + barra fluxo */}
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="text-xs font-bold text-slate-400 w-6 text-right shrink-0">
            {index + 1}.
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-slate-800 font-mono tracking-tight">
              {formatarNumero(item.numero)}
            </span>
            <button
              type="button"
              onClick={() => onCopyNumero(item.numero)}
              title="Copiar número"
              className="p-1 rounded-md text-slate-400 hover:text-[#004BD4] hover:bg-blue-50 transition-colors cursor-pointer"
            >
              {copiedNumero === item.numero ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Badge de Colaborador limpa (sem ícones inúteis) */}
          {editingColab ? (
            <div className="inline-flex items-center gap-1">
              <input
                type="text"
                autoFocus
                placeholder="Nome do vendedor"
                list="colaboradores-datalist"
                value={colabValue}
                onChange={(e) => setColabValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitColab();
                  if (e.key === 'Escape') setEditingColab(false);
                }}
                className="w-32 px-2 py-1 text-xs bg-white border border-[#004BD4] rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#004BD4]/15"
              />
              <button
                type="button"
                onClick={commitColab}
                className="p-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                title="Salvar"
              >
                <Check className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setEditingColab(false)}
                className="p-1 rounded-md bg-slate-200 hover:bg-slate-300 text-slate-600 cursor-pointer"
                title="Cancelar"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => canEdit && startEditColab()}
              disabled={!canEdit}
              title={canEdit ? 'Clique para alterar vendedor' : 'Vendedor responsável'}
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                item.colaborador
                  ? theme.badge
                  : 'bg-slate-50 text-slate-500 border-dashed border-slate-300 hover:border-slate-400'
              } ${canEdit ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <span className="max-w-[120px] truncate">
                {item.colaborador || 'Atribuir vendedor'}
              </span>
            </button>
          )}

          {/* Status Custom Dropdown */}
          <StatusDropdown
            value={item.status}
            onChange={(val) => onUpdateStatus(item.id, val)}
            disabled={!canEdit}
            size="sm"
          />

          {/* Barra Slider de Fluxo */}
          <div
            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/90"
            title={`Nível ${nivelAtual}/5: recebe cerca de ${sharePercent}% do tráfego ativo`}
          >
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                NIVEL_BADGE_CLASS[nivelAtual] || NIVEL_BADGE_CLASS[5]
              }`}
            >
              {nivelAtual === 5 ? 'Maduro' : `Nv ${nivelAtual}`}
            </span>

            {canEdit && (
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={nivelAtual}
                onChange={(e) => onNivelLocalChange(item.id, Number(e.target.value))}
                onPointerUp={(e) =>
                  onNivelPointerUp(item.id, Number((e.target as HTMLInputElement).value))
                }
                className={`w-20 range-fluxo range-fluxo-${nivelAtual}`}
                title="Deslize para ajustar o fluxo manualmente"
              />
            )}

            {isAtivo && (
              <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                {sharePercent}%
              </span>
            )}
          </div>
        </div>

        {/* Direita: leads limpo (sem ícone) + aviso + toggle + excluir */}
        <div className="flex items-center justify-between xl:justify-end gap-2.5 pl-8 xl:pl-0 shrink-0">
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
            title={`${stats.total} cliques totais e ${stats.uniqueIps} pessoas únicas no período`}
          >
            <span className="font-extrabold text-slate-800">{stats.total}</span>
            <span className="text-slate-500 font-medium">leads</span>
            <span className="text-[11px] text-slate-400">({stats.uniqueIps} únicos)</span>
          </div>

          {mostrarWarn && (
            <span
              className="p-1.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-200"
              title="Número ativo sem cliques no período"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
            </span>
          )}

          {canEdit && (
            <button
              type="button"
              onClick={() => onToggle(item.id, item.numero, isAtivo)}
              disabled={pendingToggle}
              title={isAtivo ? 'Pausar número' : 'Ativar número'}
              className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer disabled:opacity-50 ${
                isAtivo
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70'
                  : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200/70'
              }`}
            >
              <span
                className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                  isAtivo ? 'bg-emerald-500 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
              </span>
              <span>{isAtivo ? 'Ativo' : 'Pausado'}</span>
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              onClick={() => onRequestDelete({ id: item.id, numero: item.numero })}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Remover número"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Barra de proporção de cliques na cor global do produto */}
      <div className="mt-2.5 ml-8 h-1.5 w-auto bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${theme.progressBar} rounded-full transition-all duration-300`}
          style={{ width: `${percentBar}%` }}
        />
      </div>
    </div>
  );
}

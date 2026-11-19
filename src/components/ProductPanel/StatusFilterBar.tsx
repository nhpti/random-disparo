import { STATUS_TELEFONE } from '../../config/status';
import type { StatusTelefone } from '../../types';

interface StatusFilterBarProps {
  total: number;
  resumoStatus: Record<string, number>;
  statusFiltro: StatusTelefone | null;
  onSelectStatus: (status: StatusTelefone | null) => void;
}

export function StatusFilterBar({
  total,
  resumoStatus,
  statusFiltro,
  onSelectStatus,
}: StatusFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => onSelectStatus(null)}
        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
          !statusFiltro
            ? 'bg-[#004BD4] text-white border-[#004BD4] shadow-2xs'
            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
        }`}
      >
        Todos ({total})
      </button>

      {STATUS_TELEFONE.map((st) => {
        const count = resumoStatus[st.value] || 0;
        const isSelected = statusFiltro === st.value;
        return (
          <button
            key={st.value}
            type="button"
            onClick={() => onSelectStatus(isSelected ? null : st.value)}
            title={`Filtrar por status ${st.label}`}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
              st.badgeClasses
            } ${isSelected ? 'ring-2 ring-offset-1 ring-[#004BD4]/50 shadow-xs' : 'opacity-90 hover:opacity-100'}`}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: st.dotColor }}
            />
            <span>{st.label}</span>
            <span className="opacity-70">{count}</span>
          </button>
        );
      })}
    </div>
  );
}

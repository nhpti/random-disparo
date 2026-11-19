import { Users, X } from 'lucide-react';
import type { VendedorResumo } from '../../types';

interface VendedoresResumoProps {
  resumoVendedores: VendedorResumo[];
  vendedorFiltro: string | null;
  onSelectVendedor: (nome: string | null) => void;
}

export function VendedoresResumo({
  resumoVendedores,
  vendedorFiltro,
  onSelectVendedor,
}: VendedoresResumoProps) {
  const cadastrados = resumoVendedores.filter((v) => !v.isSemColaborador).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#004BD4]" />
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Resumo por Vendedor
          </h3>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#004BD4] border border-blue-200">
            {cadastrados} cadastrado{cadastrados !== 1 ? 's' : ''}
          </span>
        </div>

        {vendedorFiltro && (
          <button
            type="button"
            onClick={() => onSelectVendedor(null)}
            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>Limpar ({vendedorFiltro})</span>
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {resumoVendedores.map((v) => {
          const isSelected = vendedorFiltro === v.nome;
          return (
            <button
              key={v.nome}
              type="button"
              onClick={() => onSelectVendedor(isSelected ? null : v.nome)}
              title={`Clique para filtrar números de ${v.nome}`}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/60 border-[#004BD4] ring-2 ring-[#004BD4]/15 shadow-xs'
                  : v.isSemColaborador
                  ? 'bg-slate-50/70 border-dashed border-slate-300 hover:border-[#004BD4]/60'
                  : 'bg-slate-50/40 hover:bg-white border-slate-200 hover:border-blue-300 hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="text-xs font-bold text-slate-800 truncate">{v.nome}</strong>
                <span className="text-[10px] font-bold text-slate-400 shrink-0">
                  {v.total} tel{v.total > 1 ? 's' : ''}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-2.5 text-[11px] font-semibold">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-emerald-700 bg-emerald-50 border border-emerald-200/80">
                  {v.ativos} ativo{v.ativos !== 1 ? 's' : ''}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-slate-500 bg-slate-100 border border-slate-200/80">
                  {v.pausados} pausado{v.pausados !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs">
                <span className="font-bold text-slate-800">{v.leads} leads</span>
                <span className="text-[11px] text-slate-400">({v.uniqueIps} únicos)</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

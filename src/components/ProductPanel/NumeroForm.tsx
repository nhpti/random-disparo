import { useRef, useState, type KeyboardEvent } from 'react';
import { Phone, Plus, User } from 'lucide-react';
import { StatusDropdown } from '../ui/StatusDropdown';
import type { StatusTelefone } from '../../types';

interface NumeroFormProps {
  colaboradoresExistentes: string[];
  onAdd: (payload: {
    numero: string;
    colaborador: string | null;
    nivel_fluxo: number;
    status: StatusTelefone;
  }) => Promise<void>;
}

const NIVEL_BADGE_CLASS: Record<number, string> = {
  1: 'bg-rose-50 text-rose-700 border-rose-200',
  2: 'bg-orange-50 text-orange-700 border-orange-200',
  3: 'bg-amber-50 text-amber-700 border-amber-200',
  4: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  5: 'bg-blue-50 text-[#004BD4] border-blue-200',
};

export function NumeroForm({ colaboradoresExistentes, onAdd }: NumeroFormProps) {
  const [numero, setNumero] = useState('');
  const [colaborador, setColaborador] = useState('');
  const [nivelFluxo, setNivelFluxo] = useState(5);
  const [status, setStatus] = useState<StatusTelefone>('OPERANTE');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async () => {
    const value = numero.trim();
    if (!value) return;
    await onAdd({
      numero: value,
      colaborador: colaborador.trim() || null,
      nivel_fluxo: nivelFluxo,
      status,
    });
    setNumero('');
    setColaborador('');
    setNivelFluxo(5);
    setStatus('OPERANTE');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-3 relative">
          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Telefone (Ex: 48999998888)"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full h-[42px] pl-9 pr-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 transition-all"
          />
        </div>

        <div className="md:col-span-3 relative">
          <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Colaborador (Ex: Cindy)"
            list="colaboradores-datalist"
            value={colaborador}
            onChange={(e) => setColaborador(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full h-[42px] pl-9 pr-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 transition-all"
          />
          <datalist id="colaboradores-datalist">
            {colaboradoresExistentes.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div className="md:col-span-2">
          <StatusDropdown value={status} onChange={setStatus} size="md" />
        </div>

        <div
          className="md:col-span-2 h-[42px] px-3 rounded-xl bg-white border border-slate-200 flex flex-col justify-center"
          title="Ajuste a barra para definir a cadência do fluxo de leads"
        >
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Fluxo</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                NIVEL_BADGE_CLASS[nivelFluxo] || NIVEL_BADGE_CLASS[5]
              }`}
            >
              Nv {nivelFluxo} ({nivelFluxo * 20}%)
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={nivelFluxo}
            onChange={(e) => setNivelFluxo(Number(e.target.value))}
            className={`w-full range-fluxo range-fluxo-${nivelFluxo}`}
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full h-[42px] px-4 rounded-xl bg-[#004BD4] hover:bg-[#0B3787] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar</span>
          </button>
        </div>
      </div>
    </div>
  );
}

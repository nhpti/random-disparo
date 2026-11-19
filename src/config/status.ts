import type { StatusTelefone } from '../types';

export interface StatusMeta {
  value: StatusTelefone;
  label: string;
  dotColor: string;
  badgeClasses: string;
}

export const STATUS_TELEFONE: StatusMeta[] = [
  {
    value: 'OPERANTE',
    label: 'OPERANTE',
    dotColor: '#10b981',
    badgeClasses: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70',
  },
  {
    value: 'STAND BY',
    label: 'STAND BY',
    dotColor: '#64748b',
    badgeClasses: 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70',
  },
  {
    value: 'AQUECENDO',
    label: 'AQUECENDO',
    dotColor: '#f97316',
    badgeClasses: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100/70',
  },
  {
    value: 'ALTA',
    label: 'ALTA',
    dotColor: '#004BD4',
    badgeClasses: 'bg-blue-50 text-[#004BD4] border-blue-200 hover:bg-blue-100/70',
  },
  {
    value: 'MÉDIA',
    label: 'MÉDIA',
    dotColor: '#9333ea',
    badgeClasses: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100/70',
  },
  {
    value: 'BAIXA',
    label: 'BAIXA',
    dotColor: '#eab308',
    badgeClasses: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100/70',
  },
  {
    value: 'BANIDO',
    label: 'BANIDO',
    dotColor: '#e11d48',
    badgeClasses: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70',
  },
];

export function getStatusMeta(status?: string | null): StatusMeta {
  const s = (status || 'OPERANTE').trim().toUpperCase();
  const normalized = s === 'MEDIA' ? 'MÉDIA' : s;
  return STATUS_TELEFONE.find((st) => st.value === normalized) || STATUS_TELEFONE[0];
}

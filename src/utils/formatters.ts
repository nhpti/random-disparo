import type { Numero, ProdutoConfig, ProdutoStats } from '../types';
import { getStatusMeta } from '../config/status';

export function traduzirErro(msg: string): string {
  const map: Record<string, string> = {
    'Invalid login credentials': 'Email ou senha incorretos.',
    'Email not confirmed': 'Email não confirmado. Verifique sua caixa de entrada.',
    'User not found': 'Usuário não encontrado.',
    'Invalid email or password': 'Email ou senha inválidos.',
    'Too many requests': 'Muitas tentativas. Aguarde um momento.',
    'Network request failed': 'Erro de conexão. Verifique sua internet.',
  };
  return map[msg] || msg;
}

export function formatarNumero(num: string): string {
  const d = (num || '').replace(/\D/g, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  if (d.length === 13 && d.startsWith('55')) {
    return `(${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}`;
  }
  return num;
}

export function getComparativo(atual?: number, anterior?: number): { diff: number; up: boolean } | null {
  if (!anterior || anterior === 0 || atual === undefined) return null;
  const diff = ((atual - anterior) / anterior) * 100;
  return { diff: Math.round(diff), up: diff >= 0 };
}

export function getHojeIso(): string {
  return new Date().toISOString().split('T')[0];
}

export function getDiasAtrasIso(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return d.toISOString().split('T')[0];
}

export function exportRelatorioCSV(
  config: ProdutoConfig,
  stats: ProdutoStats | null,
  numeros: Numero[],
  filtroInicio: string,
  filtroFim: string,
  getNumeroStats: (numero: string) => { total: number; uniqueIps: number }
): void {
  if (!stats || numeros.length === 0) return;
  const sep = ';';
  const linhas: string[] = [
    `Relatório ${config.nome}`,
    `Período: ${filtroInicio} até ${filtroFim}`,
    `Total cliques/leads: ${stats.redirectsHoje ?? 0}`,
    `IPs únicos: ${stats.uniqueHoje ?? 0}`,
    '',
    ['Número', 'Colaborador / Vendedor', 'Leads Recebidos', 'IPs Únicos', 'Status Operacional', 'Roteamento'].join(sep),
  ];

  numeros.forEach((n) => {
    const st = getNumeroStats(n.numero);
    linhas.push(
      [
        formatarNumero(n.numero),
        n.colaborador || 'Sem colaborador',
        st.total,
        st.uniqueIps,
        getStatusMeta(n.status).label,
        n.ativo !== false ? 'Ativo' : 'Pausado',
      ].join(sep)
    );
  });

  const bom = '\uFEFF';
  const blob = new Blob([bom + linhas.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = config.nome.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.href = url;
  a.download = `relatorio-${slug}-${filtroInicio}-a-${filtroFim}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

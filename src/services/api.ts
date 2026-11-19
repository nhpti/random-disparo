import { supabase } from './supabaseClient';
import { PRODUTOS } from '../config/produtos';
import type {
  ActivityLogItem,
  DashboardStatsMap,
  HealthStatus,
  Numero,
  NumeroUpdatePayload,
  ProdutoKey,
  ProdutoStats,
  RealtimeData,
  RotaParceiro,
  RotaParceiroPayload,
  StatusTelefone,
  UserRole,
  Usuario,
} from '../types';

async function apiFetch<T>(
  url: string,
  token: string,
  options: RequestInit = {},
  fallbackError = 'Erro na requisição'
): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || fallbackError);
  }
  return res.json();
}

// ── NÚMEROS (unificado por produto) ──
export function getNumerosByProduto(produto: ProdutoKey, token: string): Promise<Numero[]> {
  return apiFetch<Numero[]>(PRODUTOS[produto].apiEndpoint, token, {}, 'Erro ao buscar números');
}

export function addNumeroByProduto(
  produto: ProdutoKey,
  payload: {
    numero: string;
    colaborador?: string | null;
    nivel_fluxo?: number;
    status?: StatusTelefone;
  },
  token: string
): Promise<Numero> {
  return apiFetch<Numero>(
    PRODUTOS[produto].apiEndpoint,
    token,
    { method: 'POST', body: JSON.stringify(payload) },
    'Erro ao adicionar número'
  );
}

export function updateNumeroByProduto(
  produto: ProdutoKey,
  id: number,
  payload: NumeroUpdatePayload,
  token: string
): Promise<Numero> {
  return apiFetch<Numero>(
    `${PRODUTOS[produto].apiEndpoint}/${id}`,
    token,
    { method: 'PATCH', body: JSON.stringify(payload) },
    'Erro ao atualizar número'
  );
}

export function deleteNumeroByProduto(
  produto: ProdutoKey,
  id: number,
  token: string
): Promise<{ ok: boolean }> {
  return apiFetch<{ ok: boolean }>(
    `${PRODUTOS[produto].apiEndpoint}/${id}`,
    token,
    { method: 'DELETE' },
    'Erro ao remover número'
  );
}

export function getStatsByProduto(
  produto: ProdutoKey,
  token: string,
  de?: string,
  ate?: string
): Promise<ProdutoStats> {
  const params: string[] = [];
  if (de) params.push(`de=${de}`);
  if (ate) params.push(`ate=${ate}`);
  const query = params.length ? `?${params.join('&')}` : '';
  return apiFetch<ProdutoStats>(
    `${PRODUTOS[produto].statsEndpoint}${query}`,
    token,
    {},
    'Erro ao buscar estatísticas'
  );
}

// ── LOG DE ATIVIDADES ──
export function getActivityLog(token: string, produto?: ProdutoKey): Promise<ActivityLogItem[]> {
  const query = produto ? `?produto=${produto}` : '';
  return apiFetch<ActivityLogItem[]>(
    `/api/activity-log${query}`,
    token,
    {},
    'Erro ao buscar atividades'
  );
}

// ── DASHBOARD STATS ──
export function getDashboardStats(token: string): Promise<DashboardStatsMap> {
  return apiFetch<DashboardStatsMap>(
    '/api/dashboard-stats',
    token,
    {},
    'Erro ao buscar dashboard stats'
  );
}

// ── USUÁRIOS / ROLES ──
export function getMe(token: string): Promise<{ role: UserRole }> {
  return apiFetch<{ role: UserRole }>('/api/me', token, {}, 'Erro ao buscar perfil');
}

export function getUsuarios(token: string): Promise<Usuario[]> {
  return apiFetch<Usuario[]>('/api/usuarios', token, {}, 'Erro ao buscar usuários');
}

export function addUsuario(
  email: string,
  role: UserRole,
  senha: string | undefined,
  token: string
): Promise<Usuario & { senhaTemporaria?: string }> {
  return apiFetch(
    '/api/usuarios',
    token,
    { method: 'POST', body: JSON.stringify({ email, role, senha }) },
    'Erro ao adicionar usuário'
  );
}

export function updateUsuarioRole(
  id: number,
  role: UserRole,
  token: string
): Promise<Usuario> {
  return apiFetch<Usuario>(
    `/api/usuarios/${id}`,
    token,
    { method: 'PATCH', body: JSON.stringify({ role }) },
    'Erro ao alterar role'
  );
}

export function deleteUsuario(id: number, token: string): Promise<{ ok: boolean }> {
  return apiFetch<{ ok: boolean }>(
    `/api/usuarios/${id}`,
    token,
    { method: 'DELETE' },
    'Erro ao remover usuário'
  );
}

// ── MONITORAMENTO ──
export function getHealthStatus(token: string): Promise<HealthStatus> {
  return apiFetch<HealthStatus>('/api/health-status', token, {}, 'Erro ao buscar health status');
}

export function getRealtimeChart(token: string): Promise<RealtimeData> {
  return apiFetch<RealtimeData>(
    '/api/realtime-chart',
    token,
    {},
    'Erro ao buscar dados em tempo real'
  );
}

// ── ROTAS PARCEIROS (Supabase direto) ──
export async function getRotasParceiros(): Promise<RotaParceiro[]> {
  const { data, error } = await supabase
    .from('rotas_parceiros')
    .select('*')
    .order('criado_em', { ascending: false });

  if (error) throw error;
  return (data as RotaParceiro[]) || [];
}

export async function addRotaParceiro(dados: RotaParceiroPayload): Promise<RotaParceiro> {
  const { nome_parceiro, codigo_origem, produto, mensagem_template } = dados;
  if (!nome_parceiro || !codigo_origem || !produto || !mensagem_template) {
    throw new Error('Preencha todos os campos obrigatórios.');
  }

  const { data, error } = await supabase
    .from('rotas_parceiros')
    .insert({
      nome_parceiro: nome_parceiro.trim(),
      codigo_origem: codigo_origem.trim().toLowerCase(),
      produto: produto.trim().toLowerCase(),
      mensagem_template: mensagem_template.trim(),
      ativo: true,
    })
    .select()
    .single();

  if (error) throw error;
  return data as RotaParceiro;
}

export async function updateRotaParceiro(
  id: number,
  dados: RotaParceiroPayload
): Promise<RotaParceiro> {
  const updates: Record<string, unknown> = { atualizado_em: new Date().toISOString() };
  if (dados.nome_parceiro !== undefined) updates.nome_parceiro = dados.nome_parceiro.trim();
  if (dados.codigo_origem !== undefined) updates.codigo_origem = dados.codigo_origem.trim().toLowerCase();
  if (dados.produto !== undefined) updates.produto = dados.produto.trim().toLowerCase();
  if (dados.mensagem_template !== undefined) updates.mensagem_template = dados.mensagem_template.trim();
  if (dados.ativo !== undefined) updates.ativo = dados.ativo;

  const { data, error } = await supabase
    .from('rotas_parceiros')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as RotaParceiro;
}

export async function deleteRotaParceiro(id: number): Promise<{ success: boolean }> {
  const { error } = await supabase.from('rotas_parceiros').delete().eq('id', id);
  if (error) throw error;
  return { success: true };
}

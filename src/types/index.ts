export type ProdutoKey = 'fgts' | 'inss' | 'bolsa' | 'bolsa-familia';

export type StatusTelefone =
  | 'OPERANTE'
  | 'STAND BY'
  | 'AQUECENDO'
  | 'ALTA'
  | 'MÉDIA'
  | 'BAIXA'
  | 'BANIDO';

export type UserRole = 'admin' | 'operador' | 'viewer';

export type OrdenacaoTipo = 'padrao' | 'leads_desc' | 'vendedor';

export type TabTipo = 'painel' | 'links' | 'monitoramento';

export type PaginaAtual = 'produtos' | 'rotas';

export interface Numero {
  id: number;
  numero: string;
  ativo: boolean;
  colaborador?: string | null;
  nivel_fluxo?: number | null;
  status?: StatusTelefone | string | null;
  apenas_rotas_especificas?: boolean;
  limite_cliques_diario?: number | null;
  created_at?: string;
}

export interface NumeroUpdatePayload {
  ativo?: boolean;
  colaborador?: string | null;
  nivel_fluxo?: number;
  status?: StatusTelefone;
}

export interface NumeroStat {
  numero: string;
  total: number;
  uniqueIps?: number;
}

export interface HistoricoDia {
  dia: string;
  cliques: number;
  uniqueIps: number;
  isHoje?: boolean;
}

export interface ProdutoStats {
  totalRedirects?: number;
  redirectsHoje?: number;
  uniqueHoje?: number;
  porNumero?: NumeroStat[];
  historico?: HistoricoDia[];
}

export interface DashboardProdutoStat {
  redirectsHoje: number;
  redirectsOntem: number;
  uniqueHoje: number;
  totalNumeros: number;
  ativos: number;
}

export type DashboardStatsMap = Partial<Record<ProdutoKey, DashboardProdutoStat>>;

export interface ActivityLogItem {
  id: number;
  produto: string;
  acao: string;
  numero: string;
  usuario: string;
  created_at: string;
}

export interface Usuario {
  id: number;
  email: string;
  role: UserRole;
  created_at?: string;
}

export interface HealthIssue {
  tipo?: string;
  produto?: string;
  numero?: string;
  mensagem: string;
}

export interface HealthStatus {
  ok: boolean;
  hora_brasilia?: string;
  total_cliques_hoje?: number;
  total_cliques_1h?: number;
  numeros_ativos?: Record<string, number>;
  problemas: HealthIssue[];
  avisos: HealthIssue[];
}

export interface RealtimeData {
  minutos: number[];
  total: number;
  pico: number;
}

export interface RotaParceiro {
  id: number;
  nome_parceiro: string;
  codigo_origem: string;
  produto: string;
  mensagem_template?: string;
  slug?: string;
  ativo: boolean;
  criado_em?: string;
  atualizado_em?: string;
}

export interface RotaParceiroPayload {
  nome_parceiro?: string;
  codigo_origem?: string;
  produto?: string;
  mensagem_template?: string;
  ativo?: boolean;
}

export interface LinkDisparo {
  key: string;
  label: string;
  tipo: string;
  codigo: string;
  path: string;
  domain?: string;
}

export interface ProdutoConfig {
  key: ProdutoKey;
  nome: string;
  path: string;
  emoji: string;
  desc: string;
  apiEndpoint: string;
  statsEndpoint: string;
  testPath: string;
}

export interface ProdutoRotaInfo {
  nome: string;
  labelMensagem: string;
  randomizadorKey: ProdutoKey;
  randomizadorNome: string;
  randomizadorEmoji: string;
}

export interface ToastState {
  message: string;
  type: 'success' | 'error';
}

export interface VendedorResumo {
  nome: string;
  isSemColaborador: boolean;
  total: number;
  ativos: number;
  pausados: number;
  leads: number;
  uniqueIps: number;
}

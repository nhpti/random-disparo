import type { LinkDisparo, ProdutoConfig, ProdutoKey, ProdutoRotaInfo } from '../types';

export const PRODUTOS: Record<ProdutoKey, ProdutoConfig> = {
  fgts: {
    key: 'fgts',
    nome: 'CLT & FGTS',
    path: '/fgts',
    emoji: '💼',
    desc: 'Gerenciador de números ativos — CLT & FGTS',
    apiEndpoint: '/api/numeros',
    statsEndpoint: '/api/stats',
    testPath: '/api/fgts',
  },
  inss: {
    key: 'inss',
    nome: 'INSS',
    path: '/inss',
    emoji: '🏛️',
    desc: 'Gerenciador de números ativos — INSS',
    apiEndpoint: '/api/numeros-inss',
    statsEndpoint: '/api/stats-inss',
    testPath: '/api/inss',
  },
  bolsa: {
    key: 'bolsa',
    nome: 'SIAPE',
    path: '/bolsa',
    emoji: '🏢',
    desc: 'Gerenciador de números ativos — SIAPE',
    apiEndpoint: '/api/numeros-bolsa',
    statsEndpoint: '/api/stats-bolsa',
    testPath: '/api/bolsa',
  },
  'bolsa-familia': {
    key: 'bolsa-familia',
    nome: 'Bolsa Família',
    path: '/bolsa-familia',
    emoji: '👨‍👩‍👧‍👦',
    desc: 'Gerenciador de números ativos — Bolsa Família',
    apiEndpoint: '/api/numeros-bolsa-familia',
    statsEndpoint: '/api/stats-bolsa-familia',
    testPath: '/api/bolsa-familia',
  },
};

export const PRODUTOS_ROTAS: Record<string, ProdutoRotaInfo> = {
  fgts: {
    nome: 'FGTS',
    labelMensagem: 'o Crédito FGTS',
    randomizadorKey: 'fgts',
    randomizadorNome: 'CLT & FGTS',
    randomizadorEmoji: '💼',
  },
  clt: {
    nome: 'CLT',
    labelMensagem: 'o Crédito do Trabalhador',
    randomizadorKey: 'fgts',
    randomizadorNome: 'CLT & FGTS',
    randomizadorEmoji: '💼',
  },
  'garantia-veicular': {
    nome: 'Garantia Veicular',
    labelMensagem: 'o Empréstimo com Garantia de Veículo',
    randomizadorKey: 'fgts',
    randomizadorNome: 'CLT & FGTS',
    randomizadorEmoji: '💼',
  },
  inss: {
    nome: 'INSS',
    labelMensagem: 'o Empréstimo Consignado INSS',
    randomizadorKey: 'inss',
    randomizadorNome: 'INSS',
    randomizadorEmoji: '🏛️',
  },
  'bolsa-familia': {
    nome: 'Bolsa Família',
    labelMensagem: 'o Crédito Bolsa Família',
    randomizadorKey: 'bolsa-familia',
    randomizadorNome: 'Bolsa Família',
    randomizadorEmoji: '👨‍👩‍👧‍👦',
  },
  bolsa: {
    nome: 'SIAPE',
    labelMensagem: 'o Crédito SIAPE',
    randomizadorKey: 'bolsa',
    randomizadorNome: 'SIAPE',
    randomizadorEmoji: '🏢',
  },
};

export const LINKS_POR_PRODUTO: Record<ProdutoKey, LinkDisparo[]> = {
  fgts: [
    { key: 'b05', label: 'FGTS principal', tipo: 'Principal', codigo: 'b05', path: '/fgts' },
    { key: 'di1', label: 'Disparo interno FGTS', tipo: 'Interno', codigo: 'di1', path: '', domain: 'https://disparo.nhpfgts.com' },
    { key: 'bc06', label: 'WhatsApp CLT', tipo: 'WhatsApp', codigo: 'bc06', path: '/clt', domain: 'https://clt.nhcred.com' },
    { key: 's9', label: 'Simular CLT', tipo: 'WhatsApp', codigo: 's9', path: '/simular-clt' },
    { key: 'f02', label: 'WhatsApp FGTS F02 Janela 24H', tipo: 'WhatsApp', codigo: 'f02', path: '/f02' },
    { key: 'b01', label: 'Disparo Sergio (b01)', tipo: 'Disparo Sergio', codigo: 'b01', path: '/b01' },
    { key: 'sf1', label: 'SMS FGTS', tipo: 'SMS', codigo: 'sf1', path: '/sms-fgts', domain: 'https://sms.nhpfgts.com' },
    { key: 'sc1', label: 'SMS CLT', tipo: 'SMS', codigo: 'sc1', path: '/sms-clt', domain: 'https://sms.nhpfgts.com' },
  ],
  bolsa: [
    { key: 'cj1', label: 'SIAPE', tipo: 'Principal', codigo: 'cj1', path: '/bolsa' },
    { key: 'cj3', label: 'Jeffinho CLT', tipo: 'Canal do Jefinho', codigo: 'cj3', path: '', domain: 'https://clt.canaldojefinho.com' },
    { key: 'cj2', label: 'Jeffinho TikTok', tipo: 'Canal do Jefinho', codigo: 'cj2', path: '', domain: 'https://canaldojefinhot.com' },
  ],
  'bolsa-familia': [
    { key: 'bf1', label: 'Bolsa Familia principal', tipo: 'Principal', codigo: 'bf1', path: '/bolsa-familia' },
    { key: 'parceiros-bf', label: 'Parceiros Bolsa Família', tipo: 'Parceiros LP', codigo: 'LP', path: '/bolsa-familia' },
    { key: 'b07', label: 'WhatsApp Bolsa Familia', tipo: 'WhatsApp', codigo: 'b07', path: '', domain: 'https://whats.nhpbolsa.com' },
    { key: 'b09', label: 'WhatsApp Bolsa CP', tipo: 'WhatsApp', codigo: 'b09', path: '', domain: 'https://cp.nhpbolsa.com' },
    { key: 'b10', label: 'WhatsApp Refinanciamento', tipo: 'WhatsApp', codigo: 'b10', path: '', domain: 'https://refin.nhpbolsa.com' },
    { key: 'b02', label: 'WhatsApp Bolsa B02 Janela 24H', tipo: 'WhatsApp', codigo: 'b02', path: '/b02' },
    { key: 'b03', label: 'Disparo Sergio (b03)', tipo: 'Disparo Sergio', codigo: 'b03', path: '/b03' },
    { key: 'sb1', label: 'SMS Bolsa', tipo: 'SMS', codigo: 'sb1', path: '/sms-bolsa', domain: 'https://sms.nhpbolsa.com' },
  ],
  inss: [
    { key: 'inss1', label: 'INSS Principal', tipo: 'Principal', codigo: 'inss1', path: '/inss' },
  ],
};

export function gerarMensagemPadrao(
  parceiro: string,
  prodKey: string,
  origem: string,
  semOrigem = false
): string {
  const nomeParceiro = parceiro?.trim() ? parceiro.trim() : '{parceiro}';
  const prodInfo = PRODUTOS_ROTAS[prodKey];
  const produtoTexto = prodInfo ? prodInfo.labelMensagem : 'o produto';
  if (semOrigem) {
    return `Olá, vim através do ${nomeParceiro} e quero saber mais sobre ${produtoTexto}.`;
  }
  const codigoOrigem = origem?.trim() ? `(${origem.trim()})` : '({origem})';
  return `${codigoOrigem} Olá, vim através do ${nomeParceiro} e quero saber mais sobre ${produtoTexto}.`;
}

export function formatarUrlRota(rota: {
  produto: string;
  nome_parceiro: string;
  codigo_origem?: string | null;
}): string {
  const slugParceiro = encodeURIComponent(
    rota.nome_parceiro.trim().toLowerCase().replace(/\s+/g, '-')
  );
  const origemLimpa = (rota.codigo_origem || '').trim();
  if (origemLimpa) {
    return `${window.location.origin}/r/${rota.produto}/${slugParceiro}/${origemLimpa}`;
  }
  return `${window.location.origin}/r/${rota.produto}/${slugParceiro}`;
}

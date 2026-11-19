import type { ProdutoKey } from '../types';

export interface ProductTheme {
  hex: string;
  pastelHex: string;
  chartPrimary: string;
  chartSecondary: string;
  realtimeBase: string;
  realtimeRecent: string;
  iconBg: string;
  borderLeft: string;
  cardHover: string;
  sidebarActive: string;
  sidebarHover: string;
  titleText: string;
  tabActive: string;
  badge: string;
  rowBg: string;
  kpiHighlightBorder: string;
  kpiHighlightText: string;
  progressBar: string;
}

export const PRODUCT_THEMES: Record<ProdutoKey, ProductTheme> = {
  fgts: {
    hex: '#2563EB',
    pastelHex: '#60A5FA',
    chartPrimary: '#2563EB',
    chartSecondary: '#14B8A6',
    realtimeBase: '#60A5FA',
    realtimeRecent: '#F97316',
    iconBg: 'bg-blue-100 text-blue-700',
    borderLeft: 'border-l-blue-400',
    cardHover: 'hover:border-blue-300',
    sidebarActive: 'bg-blue-600 text-white shadow-xs',
    sidebarHover: 'hover:text-blue-600 hover:bg-blue-50',
    titleText: 'text-blue-700',
    tabActive: 'bg-blue-600 text-white shadow-xs',
    badge: 'bg-blue-100/80 text-blue-800 border-blue-200',
    rowBg: 'bg-blue-50/45 hover:bg-blue-50/85 border-l-4 border-l-blue-400',
    kpiHighlightBorder: 'border-l-blue-500',
    kpiHighlightText: 'text-blue-600',
    progressBar: 'from-blue-500 to-sky-400',
  },
  inss: {
    hex: '#7C3AED',
    pastelHex: '#A78BFA',
    chartPrimary: '#7C3AED',
    chartSecondary: '#F59E0B',
    realtimeBase: '#A78BFA',
    realtimeRecent: '#EC4899',
    iconBg: 'bg-violet-100 text-violet-700',
    borderLeft: 'border-l-violet-400',
    cardHover: 'hover:border-violet-300',
    sidebarActive: 'bg-violet-600 text-white shadow-xs',
    sidebarHover: 'hover:text-violet-600 hover:bg-violet-50',
    titleText: 'text-violet-700',
    tabActive: 'bg-violet-600 text-white shadow-xs',
    badge: 'bg-violet-100/80 text-violet-800 border-violet-200',
    rowBg: 'bg-violet-50/45 hover:bg-violet-50/85 border-l-4 border-l-violet-400',
    kpiHighlightBorder: 'border-l-violet-500',
    kpiHighlightText: 'text-violet-600',
    progressBar: 'from-violet-500 to-purple-400',
  },
  bolsa: {
    hex: '#EA580C',
    pastelHex: '#FB923C',
    chartPrimary: '#EA580C',
    chartSecondary: '#0EA5E9',
    realtimeBase: '#FB923C',
    realtimeRecent: '#0EA5E9',
    iconBg: 'bg-orange-100 text-orange-700',
    borderLeft: 'border-l-orange-400',
    cardHover: 'hover:border-orange-300',
    sidebarActive: 'bg-orange-500 text-white shadow-xs',
    sidebarHover: 'hover:text-orange-600 hover:bg-orange-50',
    titleText: 'text-orange-700',
    tabActive: 'bg-orange-500 text-white shadow-xs',
    badge: 'bg-orange-100/80 text-orange-800 border-orange-200',
    rowBg: 'bg-orange-50/45 hover:bg-orange-50/85 border-l-4 border-l-orange-400',
    kpiHighlightBorder: 'border-l-orange-500',
    kpiHighlightText: 'text-orange-600',
    progressBar: 'from-orange-500 to-amber-400',
  },
  'bolsa-familia': {
    hex: '#059669',
    pastelHex: '#34D399',
    chartPrimary: '#059669',
    chartSecondary: '#8B5CF6',
    realtimeBase: '#34D399',
    realtimeRecent: '#8B5CF6',
    iconBg: 'bg-emerald-100 text-emerald-700',
    borderLeft: 'border-l-emerald-400',
    cardHover: 'hover:border-emerald-300',
    sidebarActive: 'bg-emerald-600 text-white shadow-xs',
    sidebarHover: 'hover:text-emerald-600 hover:bg-emerald-50',
    titleText: 'text-emerald-700',
    tabActive: 'bg-emerald-600 text-white shadow-xs',
    badge: 'bg-emerald-100/80 text-emerald-800 border-emerald-200',
    rowBg: 'bg-emerald-50/45 hover:bg-emerald-50/85 border-l-4 border-l-emerald-400',
    kpiHighlightBorder: 'border-l-emerald-500',
    kpiHighlightText: 'text-emerald-600',
    progressBar: 'from-emerald-500 to-teal-400',
  },
};

export function resolveRandomizadorKey(produto: string): ProdutoKey {
  if (produto === 'clt' || produto === 'garantia-veicular' || produto === 'fgts') return 'fgts';
  if (produto === 'inss') return 'inss';
  if (produto === 'bolsa') return 'bolsa';
  if (produto === 'bolsa-familia') return 'bolsa-familia';
  return 'fgts';
}

export function getProductTheme(produto: ProdutoKey | string): ProductTheme {
  return PRODUCT_THEMES[resolveRandomizadorKey(produto)];
}

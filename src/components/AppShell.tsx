import React from 'react';
import {
  LayoutDashboard,
  Link2,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { PRODUTOS } from '../config/produtos';
import { getProductTheme } from '../config/productTheme';
import { ProductIcon } from './ui/ProductIcon';
import { Toast } from './Toast';
import type { ProdutoKey, ToastState, UserRole } from '../types';

export type NavSection = 'home' | 'rotas' | 'usuarios' | ProdutoKey;

interface AppShellProps {
  activeSection: NavSection;
  sectionTitle: string;
  userEmail: string;
  userRole: UserRole | null;
  isAdmin: boolean;
  toast: ToastState | null;
  onNavigate: (section: NavSection) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

function isProdutoKey(section: NavSection): section is ProdutoKey {
  return section in PRODUTOS;
}

export function AppShell({
  activeSection,
  sectionTitle,
  userEmail,
  userRole,
  isAdmin,
  toast,
  onNavigate,
  onLogout,
  children,
}: AppShellProps) {
  const defaultNavBtn = (isActive: boolean) =>
    `w-11 h-11 rounded-lg flex items-center justify-center transition-all duration-150 cursor-pointer relative group ${
      isActive
        ? 'bg-[#004BD4] text-white shadow-xs'
        : 'text-slate-400 hover:text-[#004BD4] hover:bg-slate-100'
    }`;

  const tooltipClass =
    'absolute left-[4rem] top-1/2 -translate-y-1/2 bg-slate-900 text-white text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-150 whitespace-nowrap shadow-xl border border-slate-800 z-50';

  const roleBadgeClass =
    userRole === 'admin'
      ? 'bg-blue-50 text-[#004BD4] border-blue-200'
      : userRole === 'operador'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-slate-100 text-slate-600 border-slate-200';

  const headerTitleColor = isProdutoKey(activeSection)
    ? getProductTheme(activeSection).titleText
    : 'text-[#004BD4]';

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f4f6fa]">
      <Toast toast={toast} />

      {/* Topbar Oficial NHP */}
      <header className="h-16 bg-white border-b border-slate-200/90 px-5 sm:px-8 flex items-center justify-between shrink-0 relative z-30 shadow-xs">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer focus:outline-none hover:opacity-85 transition-opacity"
            title="Ir para o Dashboard (tela principal)"
          >
            <img
              src="/logo-nhp.png"
              alt="Novo Horizonte Promotora"
              className="h-9 w-auto object-contain cursor-pointer"
            />
          </button>
          <span className="text-slate-300 font-light text-xl hidden sm:inline">|</span>
          <span
            className={`text-sm font-bold uppercase tracking-wider truncate hidden sm:inline ${headerTitleColor}`}
          >
            {sectionTitle}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600 font-medium">
            <UserIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="max-w-[200px] truncate">{userEmail}</span>
            {userRole && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${roleBadgeClass}`}
              >
                {userRole}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Sair da Conta"
            className="px-3.5 py-2 rounded-lg bg-slate-50 hover:bg-rose-50 border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </header>

      {/* Corpo: Sidebar Branca + Workspace */}
      <div className="flex-1 flex overflow-hidden w-full h-full">
        <aside className="w-16 md:w-[72px] bg-white border-r border-slate-200/90 flex flex-col justify-center items-center shrink-0 z-20 select-none py-6 h-full">
          <nav className="flex flex-col items-center gap-3 w-full px-2.5 my-auto">
            <div className="flex flex-col items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className={defaultNavBtn(activeSection === 'home')}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className={tooltipClass}>Visão Geral</span>
              </button>

              {(Object.entries(PRODUTOS) as [ProdutoKey, (typeof PRODUTOS)[ProdutoKey]][]).map(
                ([key, p]) => {
                  const theme = getProductTheme(key);
                  const isActive = activeSection === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onNavigate(key)}
                      className={`w-11 h-11 rounded-lg flex items-center justify-center transition-all duration-150 cursor-pointer relative group ${
                        isActive ? theme.sidebarActive : `text-slate-400 ${theme.sidebarHover}`
                      }`}
                    >
                      <ProductIcon produto={key} className="w-5 h-5" />
                      <span className={tooltipClass}>{p.nome}</span>
                    </button>
                  );
                }
              )}
            </div>

            <div className="w-8 h-[1px] bg-slate-200 my-1" />

            <div className="flex flex-col items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => onNavigate('rotas')}
                className={defaultNavBtn(activeSection === 'rotas')}
              >
                <Link2 className="w-5 h-5" />
                <span className={tooltipClass}>Rotas de Parceiros</span>
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('usuarios')}
                  className={defaultNavBtn(activeSection === 'usuarios')}
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span className={tooltipClass}>Usuários</span>
                </button>
              )}
            </div>
          </nav>
        </aside>

        <main className="flex-1 flex overflow-hidden bg-[#f4f6fa]">
          <div key={activeSection} className="flex-1 overflow-y-auto no-scrollbar animate-page">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

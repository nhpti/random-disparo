import { useState } from 'react';
import { AppShell, type NavSection } from './components/AppShell';
import { LoginScreen } from './components/LoginScreen';
import { ProductPanel } from './components/ProductPanel';
import { ProductSelector } from './components/ProductSelector';
import { RotasParceirosPage } from './components/RotasParceirosPage';
import { UsersPanel } from './components/UsersPanel';
import { PRODUTOS } from './config/produtos';
import { useAuth } from './hooks/useAuth';
import { useToast } from './hooks/useToast';
import type { ProdutoKey } from './types';

function getSectionTitle(section: NavSection): string {
  if (section === 'home') return 'Randomizador';
  if (section === 'rotas') return 'Rotas de Parceiros';
  if (section === 'usuarios') return 'Usuários';
  return PRODUTOS[section].nome;
}

export function App() {
  const { session, authLoading, userRole, accessToken, canEdit, isAdmin, logout } = useAuth();
  const { toast, showToast } = useToast();
  const [section, setSection] = useState<NavSection>('home');

  const handleLogout = async () => {
    await logout();
    setSection('home');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6fa] text-slate-600 text-xs font-semibold">
        <span className="w-5 h-5 border-2 border-[#004BD4] border-t-transparent rounded-full animate-spin mr-2.5" />
        Carregando Central NHP...
      </div>
    );
  }

  if (!session) {
    return <LoginScreen />;
  }

  const userEmail = session.user.email || '';

  return (
    <AppShell
      activeSection={section}
      sectionTitle={getSectionTitle(section)}
      userEmail={userEmail}
      userRole={userRole}
      isAdmin={isAdmin}
      toast={toast}
      onNavigate={setSection}
      onLogout={handleLogout}
    >
      {section === 'home' ? (
        <ProductSelector
          token={accessToken}
          isAdmin={isAdmin}
          onSelectProduto={(key) => setSection(key)}
          onOpenRotas={() => setSection('rotas')}
          onOpenUsuarios={() => setSection('usuarios')}
        />
      ) : section === 'rotas' ? (
        <RotasParceirosPage showToast={showToast} />
      ) : section === 'usuarios' && isAdmin ? (
        <UsersPanel token={accessToken} showToast={showToast} />
      ) : (
        <ProductPanel
          key={section}
          produto={section as ProdutoKey}
          token={accessToken}
          canEdit={canEdit}
          showToast={showToast}
        />
      )}
    </AppShell>
  );
}

export default App;

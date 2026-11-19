import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Mail, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { addUsuario, deleteUsuario, getUsuarios, updateUsuarioRole } from '../services/api';
import { ConfirmModal } from './ui/ConfirmModal';
import { FilterDropdown } from './ui/FilterDropdown';
import type { UserRole, Usuario } from '../types';

interface UsersPanelProps {
  token: string;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin', color: '#004BD4' },
  { value: 'operador', label: 'Operador', color: '#10b981' },
  { value: 'viewer', label: 'Viewer', color: '#64748b' },
];

export function UsersPanel({ token, showToast }: UsersPanelProps) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [role, setRole] = useState<UserRole>('operador');
  const [toDelete, setToDelete] = useState<Usuario | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data: usuarios = [] } = useQuery({
    queryKey: ['usuarios'],
    queryFn: () => getUsuarios(token),
    enabled: Boolean(token),
  });

  const handleAdd = async () => {
    if (!email.trim()) return;
    try {
      const result = await addUsuario(email.trim(), role, senha.trim() || undefined, token);
      setEmail('');
      setSenha('');
      setRole('operador');
      if (result.senhaTemporaria) {
        showToast(`Usuário criado! Senha: ${result.senhaTemporaria}`);
      } else {
        showToast('Usuário adicionado!');
      }
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao adicionar usuário', 'error');
    }
  };

  const handleChangeRole = async (id: number, newRole: UserRole) => {
    try {
      await updateUsuarioRole(id, newRole, token);
      showToast('Permissão atualizada!');
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao alterar role', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteUsuario(toDelete.id, token);
      showToast('Usuário removido.');
      setToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao remover usuário', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl w-full mx-auto space-y-6">
      <div className="pb-5 border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-[#004BD4]" />
          <h1 className="text-2xl font-bold text-slate-800">Gestão de Usuários</h1>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#004BD4] border border-blue-200">
          {usuarios.length} cadastrado{usuarios.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Card Novo Usuário */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
          <UserPlus className="w-4 h-4 text-[#004BD4]" />
          <span>Adicionar Novo Usuário</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              E-mail
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="email@nhp.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 transition-all"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Senha (opcional)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Automática se vazio"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 transition-all"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <FilterDropdown
              label="Permissão"
              value={role}
              onChange={(val) => setRole(val as UserRole)}
              options={ROLE_OPTIONS}
              minWidth="w-full"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleAdd}
              className="w-full py-2 px-4 rounded-lg bg-[#004BD4] hover:bg-[#0B3787] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-[0.98]"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabela de Usuários */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-visible">
        <div className="overflow-x-auto overflow-y-visible">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[11px]">
              <tr>
                <th className="px-6 py-3.5">Usuário</th>
                <th className="px-6 py-3.5">Nível de Acesso</th>
                <th className="px-6 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usuarios.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-3.5">
                    <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                      {u.email}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="w-40">
                      <FilterDropdown
                        value={u.role}
                        onChange={(val) => handleChangeRole(u.id, val as UserRole)}
                        options={ROLE_OPTIONS}
                        minWidth="w-full"
                      />
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setToDelete(u)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remover usuário"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {usuarios.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-xs text-slate-400">
                    Nenhum usuário cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleting}
        title="Remover usuário?"
        description={
          <>
            Deseja remover o acesso de <strong>{toDelete?.email}</strong>?
          </>
        }
        confirmText="Remover Usuário"
      />
    </div>
  );
}

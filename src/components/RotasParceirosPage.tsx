import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Copy,
  ExternalLink,
  Filter,
  Link2,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { formatarUrlRota, gerarMensagemPadrao, PRODUTOS_ROTAS } from '../config/produtos';
import { getProductTheme, PRODUCT_THEMES } from '../config/productTheme';
import {
  addRotaParceiro,
  deleteRotaParceiro,
  getRotasParceiros,
  updateRotaParceiro,
} from '../services/api';
import { ConfirmModal } from './ui/ConfirmModal';
import { FilterDropdown } from './ui/FilterDropdown';
import { Modal } from './ui/Modal';
import type { RotaParceiro } from '../types';

interface RotasParceirosPageProps {
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const PRODUTO_FILTER_OPTIONS = [
  { value: 'todos', label: 'Todos os Produtos' },
  { value: 'fgts', label: 'FGTS', color: PRODUCT_THEMES.fgts.hex },
  { value: 'clt', label: 'CLT', color: PRODUCT_THEMES.fgts.hex },
  { value: 'garantia-veicular', label: 'Garantia Veicular', color: PRODUCT_THEMES.fgts.hex },
  { value: 'inss', label: 'INSS', color: PRODUCT_THEMES.inss.hex },
  { value: 'bolsa', label: 'SIAPE', color: PRODUCT_THEMES.bolsa.hex },
  { value: 'bolsa-familia', label: 'Bolsa Família', color: PRODUCT_THEMES['bolsa-familia'].hex },
];

const PRODUTO_MODAL_OPTIONS = PRODUTO_FILTER_OPTIONS.filter((o) => o.value !== 'todos');

export function RotasParceirosPage({ showToast }: RotasParceirosPageProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filtroProduto, setFiltroProduto] = useState('todos');

  const [showModal, setShowModal] = useState(false);
  const [edicaoId, setEdicaoId] = useState<number | null>(null);
  const [parceiro, setParceiro] = useState('');
  const [origem, setOrigem] = useState('');
  const [semOrigem, setSemOrigem] = useState(false);
  const [produto, setProduto] = useState('fgts');
  const [template, setTemplate] = useState('');
  const [templateManual, setTemplateManual] = useState(false);
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<RotaParceiro | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data: rotas = [] } = useQuery({
    queryKey: ['rotas-parceiros'],
    queryFn: getRotasParceiros,
  });

  const handleAbrirNova = () => {
    setEdicaoId(null);
    setParceiro('');
    setOrigem('');
    setSemOrigem(false);
    setProduto('fgts');
    setTemplateManual(false);
    setTemplate(gerarMensagemPadrao('', 'fgts', '', false));
    setShowModal(true);
  };

  const handleEditar = (r: RotaParceiro) => {
    const isSemOrigem = !r.codigo_origem || !r.codigo_origem.trim();
    setEdicaoId(r.id);
    setParceiro(r.nome_parceiro);
    setOrigem(r.codigo_origem || '');
    setSemOrigem(isSemOrigem);
    setProduto(r.produto);
    setTemplateManual(true);
    setTemplate(
      r.mensagem_template ||
        gerarMensagemPadrao(r.nome_parceiro, r.produto, r.codigo_origem || '', isSemOrigem)
    );
    setShowModal(true);
  };

  const handleMudarParceiro = (val: string) => {
    setParceiro(val);
    if (!templateManual) setTemplate(gerarMensagemPadrao(val, produto, origem, semOrigem));
  };

  const handleMudarOrigem = (val: string) => {
    setOrigem(val);
    if (!templateManual) setTemplate(gerarMensagemPadrao(parceiro, produto, val, semOrigem));
  };

  const handleToggleSemOrigem = (checked: boolean) => {
    setSemOrigem(checked);
    const novaOrigem = checked ? '' : origem;
    if (checked) setOrigem('');
    if (!templateManual) {
      setTemplate(gerarMensagemPadrao(parceiro, produto, novaOrigem, checked));
    }
  };

  const handleMudarProduto = (prodKey: string) => {
    setProduto(prodKey);
    if (!templateManual) setTemplate(gerarMensagemPadrao(parceiro, prodKey, origem, semOrigem));
  };

  const handleSave = async () => {
    if (!parceiro.trim()) {
      showToast('Nome do parceiro é obrigatório.', 'error');
      return;
    }
    if (!semOrigem && !origem.trim()) {
      showToast('Informe o código de origem ou marque a opção "Sem código de origem".', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        nome_parceiro: parceiro,
        codigo_origem: semOrigem ? '' : origem,
        produto,
        mensagem_template: template,
      };
      if (edicaoId) {
        await updateRotaParceiro(edicaoId, payload);
        showToast('Rota atualizada com sucesso!');
      } else {
        await addRotaParceiro(payload);
        showToast('Rota de parceiro criada com sucesso!');
      }
      setShowModal(false);
      queryClient.invalidateQueries({ queryKey: ['rotas-parceiros'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao salvar rota', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: number, ativoAtual: boolean) => {
    try {
      await updateRotaParceiro(id, { ativo: !ativoAtual });
      showToast(!ativoAtual ? 'Rota ativada!' : 'Rota pausada.');
      queryClient.invalidateQueries({ queryKey: ['rotas-parceiros'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao alterar rota', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteRotaParceiro(toDelete.id);
      showToast('Rota removida.');
      setToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['rotas-parceiros'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao remover rota', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const termo = search.toLowerCase().trim();
  const rotasFiltradas = rotas.filter((r) => {
    const matchesSearch =
      !termo ||
      r.nome_parceiro.toLowerCase().includes(termo) ||
      (r.codigo_origem || '').toLowerCase().includes(termo);
    const matchesFiltro = filtroProduto === 'todos' || r.produto === filtroProduto;
    return matchesSearch && matchesFiltro;
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <Link2 className="w-6 h-6 text-[#004BD4]" />
          <h1 className="text-2xl font-bold text-slate-800">Rotas de Parceiros</h1>
        </div>

        <button
          type="button"
          onClick={handleAbrirNova}
          className="px-4 py-2.5 rounded-xl bg-[#004BD4] hover:bg-[#0B3787] text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-blue-500/20 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Criar Rota de Parceiro</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por parceiro ou código de origem..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 transition-all"
          />
        </div>
        <FilterDropdown
          icon={<Filter className="w-3.5 h-3.5" />}
          value={filtroProduto}
          onChange={setFiltroProduto}
          options={PRODUTO_FILTER_OPTIONS}
          minWidth="min-w-[210px]"
          align="right"
        />
      </div>

      {/* Tabela com cor individual de cada randomizador por linha */}
      {rotasFiltradas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
          <Link2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            {rotas.length === 0
              ? 'Nenhuma rota cadastrada ainda.'
              : 'Nenhuma rota encontrada para os filtros selecionados.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">Parceiro</th>
                  <th className="px-5 py-3.5">Origem</th>
                  <th className="px-5 py-3.5">Produto / Randomizador</th>
                  <th className="px-5 py-3.5">Caminho</th>
                  <th className="px-5 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {rotasFiltradas.map((r) => {
                  const linkFormatado = formatarUrlRota(r);
                  const slugParceiro = r.nome_parceiro.trim().toLowerCase().replace(/\s+/g, '-');
                  const caminhoCurto = r.codigo_origem?.trim()
                    ? `/r/${r.produto}/${r.codigo_origem}`
                    : `/r/${r.produto}/${slugParceiro}`;
                  const prodInfo = PRODUTOS_ROTAS[r.produto] || {
                    nome: r.produto.toUpperCase(),
                    randomizadorKey: 'fgts' as const,
                    randomizadorNome: r.produto,
                    randomizadorEmoji: '',
                  };
                  const theme = getProductTheme(prodInfo.randomizadorKey);

                  return (
                    <tr
                      key={r.id}
                      className={`transition-colors ${theme.rowBg} ${
                        !r.ativo ? 'opacity-55' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800 text-xs sm:text-sm">
                            {r.nome_parceiro}
                          </span>
                          {!r.ativo && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                              PAUSADA
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {r.codigo_origem?.trim() ? (
                          <span
                            className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md border ${theme.badge}`}
                          >
                            {r.codigo_origem}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${theme.badge}`}
                          >
                            {prodInfo.nome}
                          </span>
                          <span className={`text-[11px] font-semibold ${theme.titleText}`}>
                            {prodInfo.randomizadorNome}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-xs text-slate-500">
                          {caminhoCurto}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(linkFormatado);
                              showToast('Link da rota copiado!');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white/80 hover:bg-white border border-slate-200/80 text-slate-600 hover:text-[#004BD4] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Copiar link"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span className="hidden lg:inline">Copiar</span>
                          </button>
                          <a
                            href={linkFormatado}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#004BD4] hover:bg-white/80 transition-colors"
                            title="Abrir rota"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleEditar(r)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#004BD4] hover:bg-white/80 transition-colors cursor-pointer"
                            title="Editar rota"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(r.id, r.ativo)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              r.ativo
                                ? 'text-amber-600 hover:bg-amber-50'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={r.ativo ? 'Pausar rota' : 'Ativar rota'}
                          >
                            {r.ativo ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setToDelete(r)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Remover rota"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Criar / Editar Rota */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={edicaoId ? 'Editar Rota de Parceiro' : 'Nova Rota de Parceiro'}
        icon={
          <div className="p-2.5 bg-blue-50 text-[#004BD4] rounded-xl">
            <Link2 className="w-5 h-5" />
          </div>
        }
        maxWidth="2xl"
        className="sm:min-h-[580px] overflow-visible"
        bodyClassName="overflow-visible p-6 sm:p-7 space-y-5"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="px-6 py-2.5 bg-[#004BD4] hover:bg-[#0B3787] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 active:scale-[0.98] cursor-pointer transition-all"
            >
              {saving ? 'Salvando...' : edicaoId ? 'Salvar Alterações' : 'Criar Rota'}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          {/* Campo 1: Parceiro */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Nome do Parceiro
            </label>
            <input
              type="text"
              placeholder="Ex: João Silva"
              value={parceiro}
              onChange={(e) => handleMudarParceiro(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 transition-all"
            />
          </div>

          {/* Campo 2: Origem */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Código de Origem
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={semOrigem}
                  onChange={(e) => handleToggleSemOrigem(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-[#004BD4] focus:ring-[#004BD4]/25 cursor-pointer"
                />
                <span>Não informar código de origem</span>
              </label>
            </div>
            {!semOrigem && (
              <input
                type="text"
                placeholder="Ex: i8"
                value={origem}
                onChange={(e) => handleMudarOrigem(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 transition-all"
              />
            )}
          </div>

          {/* Campo 3: Produto / Randomizador */}
          <div className="relative z-30">
            <FilterDropdown
              label="Produto / Randomizador"
              value={produto}
              onChange={handleMudarProduto}
              options={PRODUTO_MODAL_OPTIONS}
              minWidth="w-full"
            />
          </div>

          {/* Campo 4: Template de Mensagem WhatsApp */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Template de Mensagem WhatsApp
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {semOrigem ? '{parceiro}' : '{origem} · {parceiro}'}
              </span>
            </div>
            <textarea
              rows={4}
              value={template}
              onChange={(e) => {
                setTemplateManual(true);
                setTemplate(e.target.value);
              }}
              placeholder={
                semOrigem
                  ? 'Olá, vim através do site da Novo Horizonte e quero saber mais sobre as modalidades de crédito.'
                  : '({origem}) Olá, vim através do {parceiro} e quero saber mais sobre o produto...'
              }
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#004BD4] focus:ring-2 focus:ring-[#004BD4]/15 font-sans transition-all leading-relaxed"
            />
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleting}
        title="Remover rota de parceiro?"
        description={
          <>
            Deseja excluir a rota de <strong>{toDelete?.nome_parceiro}</strong> (origem{' '}
            <code className="font-mono text-[#004BD4]">{toDelete?.codigo_origem}</code>)?
          </>
        }
        confirmText="Remover Rota"
      />
    </div>
  );
}

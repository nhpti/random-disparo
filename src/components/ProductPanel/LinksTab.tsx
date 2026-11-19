import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Copy, ExternalLink, Link2 } from 'lucide-react';
import { LINKS_POR_PRODUTO, PRODUTOS_ROTAS } from '../../config/produtos';
import { getProductTheme, resolveRandomizadorKey } from '../../config/productTheme';
import { getRotasParceiros } from '../../services/api';
import type { ProdutoKey } from '../../types';

interface LinksTabProps {
  produto: ProdutoKey;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export function LinksTab({ produto, showToast }: LinksTabProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const theme = getProductTheme(produto);
  const linksFixos = LINKS_POR_PRODUTO[produto] || [];

  const { data: todasRotas = [], isLoading: loadingRotas } = useQuery({
    queryKey: ['rotas-parceiros'],
    queryFn: getRotasParceiros,
  });

  const rotasDoProduto = todasRotas.filter(
    (r) => resolveRandomizadorKey(r.produto) === produto
  );

  const totalLinks = linksFixos.length + rotasDoProduto.length;

  const handleCopy = (key: string, url: string) => {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedKey(key);
      showToast('Link copiado!');
      setTimeout(() => setCopiedKey(null), 2000);
    });
  };

  return (
    <div className="space-y-5">
      {/* Links Padrão */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5" style={{ color: theme.hex }} />
            <h2 className="text-base font-bold text-slate-800">Links de Randomização</h2>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${theme.badge}`}
          >
            {totalLinks} link{totalLinks !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {linksFixos.map((link) => {
            const url = (link.domain || window.location.origin) + link.path;
            const copyKey = `${produto}-${link.key}`;
            const isCopied = copiedKey === copyKey;
            return (
              <div
                key={copyKey}
                className={`p-4 rounded-xl bg-slate-50/60 hover:bg-white border border-slate-200 border-l-4 ${theme.borderLeft} ${theme.cardHover} hover:shadow-xs transition-all flex flex-col justify-between gap-3`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${theme.badge}`}
                    >
                      {link.tipo}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {link.codigo}
                    </span>
                  </div>
                  <strong className="block text-sm font-bold text-slate-800">{link.label}</strong>
                  <span className="block font-mono text-[11px] text-slate-500 break-all bg-white px-2.5 py-1.5 rounded-lg border border-slate-200/80">
                    {url}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopy(copyKey, url)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer text-white ${
                      isCopied ? 'bg-emerald-600' : 'hover:opacity-90 shadow-2xs'
                    }`}
                    style={isCopied ? undefined : { backgroundColor: theme.hex }}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Link</span>
                      </>
                    )}
                  </button>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
                    title="Testar link em nova aba"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rotas de Parceiros vinculadas a este randomizador */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5" style={{ color: theme.hex }} />
            <h2 className="text-base font-bold text-slate-800">Rotas de Parceiros</h2>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${theme.badge}`}
          >
            {rotasDoProduto.length} rota{rotasDoProduto.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loadingRotas ? (
          <div className="py-10 flex items-center justify-center text-xs text-slate-400">
            <span
              className="w-4 h-4 border-2 border-slate-200 rounded-full animate-spin mr-2"
              style={{ borderTopColor: theme.hex }}
            />
            Carregando rotas de parceiros...
          </div>
        ) : rotasDoProduto.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Nenhuma rota de parceiro cadastrada para este randomizador.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rotasDoProduto.map((rota) => {
              const url = `${window.location.origin}/r/${rota.produto}/${encodeURIComponent(
                rota.nome_parceiro.toLowerCase().replace(/\s+/g, '-')
              )}/${rota.codigo_origem}`;
              const copyKey = `rota-${rota.id}`;
              const isCopied = copiedKey === copyKey;
              const prodNome =
                PRODUTOS_ROTAS[rota.produto]?.nome || rota.produto.toUpperCase();

              return (
                <div
                  key={rota.id}
                  className={`p-4 rounded-xl bg-slate-50/60 hover:bg-white border border-slate-200 border-l-4 ${theme.borderLeft} ${theme.cardHover} hover:shadow-xs transition-all flex flex-col justify-between gap-3 ${
                    !rota.ativo ? 'opacity-60' : ''
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${theme.badge}`}
                        >
                          {prodNome}
                        </span>
                        {!rota.ativo && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-200 text-slate-600">
                            Pausada
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {rota.codigo_origem}
                      </span>
                    </div>
                    <strong className="block text-sm font-bold text-slate-800">
                      {rota.nome_parceiro}
                    </strong>
                    <span className="block font-mono text-[11px] text-slate-500 break-all bg-white px-2.5 py-1.5 rounded-lg border border-slate-200/80">
                      {url}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(copyKey, url)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer text-white ${
                        isCopied ? 'bg-emerald-600' : 'hover:opacity-90 shadow-2xs'
                      }`}
                      style={isCopied ? undefined : { backgroundColor: theme.hex }}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar Link</span>
                        </>
                      )}
                    </button>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
                      title="Testar link em nova aba"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

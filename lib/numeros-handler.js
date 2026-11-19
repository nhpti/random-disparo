const { supabase } = require('./supabase');
const { verifyAuth, verifyAuthWithRole } = require('./auth');

const VALID_STATUSES = ['OPERANTE', 'STAND BY', 'AQUECENDO', 'ALTA', 'MÉDIA', 'BAIXA', 'BANIDO'];

/**
 * Normaliza e valida o status operacional de um número.
 */
function normalizeStatus(val) {
  if (typeof val !== 'string') return null;
  const upper = val.trim().toUpperCase();
  const normalized = upper === 'MEDIA' ? 'MÉDIA' : upper;
  return VALID_STATUSES.includes(normalized) ? normalized : null;
}

/**
 * Valida o nível de fluxo (1 a 10).
 */
function parseNivelFluxo(val) {
  if (val === undefined || val === null) return null;
  const parsed = parseInt(val, 10);
  return (!isNaN(parsed) && parsed >= 1 && parsed <= 10) ? parsed : null;
}

/**
 * Gera handler Vercel para GET/POST de listagem e criação de números.
 */
function createNumerosIndexHandler(tabela, produto) {
  return async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.method === 'POST') {
      const { user, role } = await verifyAuthWithRole(req);
      if (!user) return res.status(401).json({ error: 'Não autorizado. Faça login.' });
      if (role !== 'admin' && role !== 'operador') {
        return res.status(403).json({ error: 'Sem permissão para esta ação.' });
      }

      try {
        const { numero, colaborador, nivel_fluxo, status } = req.body;
        if (!numero || !numero.trim()) {
          return res.status(400).json({ error: 'Número é obrigatório' });
        }

        const insertData = { numero: numero.trim() };
        if (colaborador !== undefined && colaborador !== null && String(colaborador).trim()) {
          insertData.colaborador = String(colaborador).trim();
        }
        const parsedNivel = parseNivelFluxo(nivel_fluxo);
        if (parsedNivel !== null) {
          insertData.nivel_fluxo = parsedNivel;
        }
        const parsedStatus = normalizeStatus(status);
        if (parsedStatus !== null) {
          insertData.status = parsedStatus;
        }

        let { data, error } = await supabase
          .from(tabela)
          .insert(insertData)
          .select()
          .single();

        // Fallback progressivo caso alguma coluna nova ainda não exista no banco
        if (error && error.message && (
          error.message.includes('colaborador') ||
          error.message.includes('nivel_fluxo') ||
          error.message.includes('status')
        )) {
          const safeData = { ...insertData };
          if (error.message.includes('status')) delete safeData.status;
          if (error.message.includes('nivel_fluxo')) delete safeData.nivel_fluxo;
          if (error.message.includes('colaborador')) delete safeData.colaborador;

          let fallbackRes = await supabase
            .from(tabela)
            .insert(safeData)
            .select()
            .single();

          if (fallbackRes.error) {
            fallbackRes = await supabase
              .from(tabela)
              .insert({ numero: numero.trim() })
              .select()
              .single();
          }

          if (fallbackRes.error) throw fallbackRes.error;
          data = fallbackRes.data;
        } else if (error) {
          throw error;
        }

        await supabase.from('activity_log').insert({
          produto,
          acao: insertData.colaborador ? `adicionou (colaborador: ${insertData.colaborador})` : 'adicionou',
          numero: numero.trim(),
          usuario: user.email || 'desconhecido',
        });

        return res.status(201).json(data);
      } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Erro interno' });
      }
    }

    if (req.method === 'GET') {
      const user = await verifyAuth(req);
      if (!user) return res.status(401).json({ error: 'Não autorizado. Faça login.' });

      res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');

      try {
        const { data, error } = await supabase
          .from(tabela)
          .select('*')
          .order('id', { ascending: true });

        if (error) throw error;
        return res.status(200).json(data);
      } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Erro interno' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  };
}

/**
 * Gera handler Vercel para DELETE/PATCH de um número por ID.
 */
function createNumerosIdHandler(tabela, produto) {
  return async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'DELETE, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.status(200).end();

    const { user, role } = await verifyAuthWithRole(req);
    if (!user) return res.status(401).json({ error: 'Não autorizado. Faça login.' });
    if (role !== 'admin' && role !== 'operador') {
      return res.status(403).json({ error: 'Sem permissão para esta ação.' });
    }

    try {
      const { id } = req.query;

      if (req.method === 'DELETE') {
        const { data: numData } = await supabase
          .from(tabela)
          .select('numero')
          .eq('id', id)
          .single();

        const { error } = await supabase
          .from(tabela)
          .delete()
          .eq('id', id);
        if (error) throw error;

        if (numData) {
          await supabase.from('activity_log').insert({
            produto,
            acao: 'removeu',
            numero: numData.numero,
            usuario: user.email || 'desconhecido',
          });
        }

        return res.status(200).json({ ok: true });
      }

      if (req.method === 'PATCH') {
        const { ativo, colaborador, nivel_fluxo, status } = req.body;
        const updates = {};

        if (ativo !== undefined) updates.ativo = ativo;
        if (colaborador !== undefined) {
          updates.colaborador = (colaborador && typeof colaborador === 'string' && colaborador.trim())
            ? colaborador.trim()
            : null;
        }
        if (nivel_fluxo !== undefined) {
          const parsedNivel = parseNivelFluxo(nivel_fluxo);
          if (parsedNivel !== null) updates.nivel_fluxo = parsedNivel;
        }
        if (status !== undefined) {
          const parsedStatus = normalizeStatus(status);
          if (parsedStatus !== null) updates.status = parsedStatus;
        }

        if (Object.keys(updates).length === 0) {
          return res.status(400).json({ error: 'Nenhum campo para atualizar' });
        }

        let { data, error } = await supabase
          .from(tabela)
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error && error.message && error.message.includes('colaborador') && updates.ativo !== undefined) {
          const fallbackRes = await supabase
            .from(tabela)
            .update({ ativo: updates.ativo })
            .eq('id', id)
            .select()
            .single();
          if (fallbackRes.error) throw fallbackRes.error;
          data = fallbackRes.data;
          error = null;
        } else if (error && error.message && error.message.includes('status')) {
          return res.status(400).json({ error: 'Coluna status ausente no banco. Execute a migração SQL no Supabase.' });
        } else if (error) {
          throw error;
        }

        const acoes = [];
        if (updates.ativo !== undefined) acoes.push(updates.ativo ? 'ativou' : 'pausou');
        if (updates.colaborador !== undefined) {
          acoes.push(updates.colaborador ? `atribuiu a ${updates.colaborador}` : 'removeu colaborador de');
        }
        if (updates.nivel_fluxo !== undefined) acoes.push(`alterou nível de fluxo para ${updates.nivel_fluxo}`);
        if (updates.status !== undefined) acoes.push(`alterou status para ${updates.status}`);

        await supabase.from('activity_log').insert({
          produto,
          acao: acoes.join(', ') || 'atualizou',
          numero: data.numero,
          usuario: user.email || 'desconhecido',
        });

        return res.status(200).json(data);
      }

      return res.status(405).json({ error: 'Method not allowed' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao processar número' });
    }
  };
}

module.exports = {
  VALID_STATUSES,
  normalizeStatus,
  createNumerosIndexHandler,
  createNumerosIdHandler,
};

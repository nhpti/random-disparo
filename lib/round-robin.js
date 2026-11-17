const { supabase } = require('./supabase');

// Cache em memória para evitar duplo-incremento por requests duplicados
// Chave: "tabela:ip" → valor: { numero, timestamp }
const recentCache = new Map();
const DEDUP_WINDOW = 5000; // 5 segundos

// Limpa cache antigo a cada 30s
const timer = setInterval(() => {
  const now = Date.now();
  for (const [key, val] of recentCache) {
    if (now - val.timestamp > DEDUP_WINDOW) recentCache.delete(key);
  }
}, 30000);
if (timer && timer.unref) timer.unref();

/**
 * Intercalação Suave Ponderada (Smooth Weighted Round-Robin)
 * Espalha uniformemente os números de acordo com seu nivel_fluxo (peso),
 * garantindo que chips com menor fluxo recebam leads de forma espaçada,
 * sem rajadas e sem agrupar os números de maior fluxo.
 */
function buildSmoothDistribution(numeros) {
  if (!numeros || numeros.length <= 1) return numeros;

  const items = numeros.map(n => ({
    original: n,
    weight: Math.max(1, parseInt(n.nivel_fluxo, 10) || 5),
    currentWeight: 0
  }));

  // Se todos tiverem exatamente o mesmo peso, mantém a lista original
  const primeiroPeso = items[0].weight;
  const todosIguais = items.every(it => it.weight === primeiroPeso);
  if (todosIguais) {
    return numeros;
  }

  const totalWeight = items.reduce((acc, it) => acc + it.weight, 0);
  const result = [];

  for (let i = 0; i < totalWeight; i++) {
    let best = null;
    for (const item of items) {
      item.currentWeight += item.weight;
      if (!best || item.currentWeight > best.currentWeight) {
        best = item;
      }
    }
    best.currentWeight -= totalWeight;
    result.push(best.original);
  }

  return result;
}

/**
 * Round-robin: retorna o próximo número da lista em ordem sequencial e ponderada.
 * Usa RPC atômico no Supabase para evitar race conditions.
 * Deduplica requests do mesmo IP em janela de 5s.
 * Fallback para random ponderado se houver qualquer erro.
 */
async function getNextNumero(tabela, numeros, clientIp) {
  if (!numeros || numeros.length === 0) return null;

  // Ordena por id (mesma ordem do painel)
  const sorted = [...numeros].sort((a, b) => a.id - b.id);
  const distributed = buildSmoothDistribution(sorted);

  // Dedup: mesmo IP + mesma tabela em 5s → retorna o mesmo número
  if (clientIp) {
    const cacheKey = `${tabela}:${clientIp}`;
    const cached = recentCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < DEDUP_WINDOW) {
      return cached.resultado;
    }
  }

  try {
    // RPC atômico: incrementa e retorna o valor anterior numa única operação
    const { data, error } = await supabase.rpc('increment_round_robin', {
      p_tabela: tabela,
    });

    if (error) throw error;

    const counter = data ?? 0;
    const index = counter % distributed.length;
    const resultado = distributed[index];

    // Salva no cache de dedup
    if (clientIp) {
      recentCache.set(`${tabela}:${clientIp}`, { resultado, timestamp: Date.now() });
    }

    return resultado;
  } catch (err) {
    console.error(`[ROUND-ROBIN ERROR] tabela=${tabela}:`, err.message);
    // Fallback: random ponderado se round-robin falhar
    return distributed[Math.floor(Math.random() * distributed.length)];
  }
}

module.exports = { getNextNumero };

/**
 * Acceso a la API pública de CoinGecko.
 * - Caché en memoria + localStorage para no repetir peticiones y tener datos aunque la API falle.
 * - Une peticiones iguales que están en curso.
 * - Si la API falla o limita (429; en el navegador suele llegar como error de red por CORS),
 *   devuelve el último dato guardado marcado como `stale`.
 */
const BASE = "https://api.coingecko.com/api/v3";
const memory = new Map();
const inflight = new Map();

export class ApiError extends Error {}

function readCache(key, ttl) {
  const hit = memory.get(key) ?? (() => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  })();
  if (!hit) return { fresh: null, stale: null };
  return Date.now() - hit.t < ttl ? { fresh: hit.d, stale: hit.d } : { fresh: null, stale: hit.d };
}

function cacheTime(key) {
  return memory.get(key)?.t ?? (() => {
    try { return JSON.parse(localStorage.getItem(key))?.t; } catch { return undefined; }
  })();
}

function writeCache(key, data) {
  const entry = { t: Date.now(), d: data };
  memory.set(key, entry);
  try { localStorage.setItem(key, JSON.stringify(entry)); } catch { /* sin espacio: solo memoria */ }
}

/**
 * Devuelve { data, stale, savedAt }.
 * stale = true cuando la API falló y se usan datos guardados.
 */
export async function cg(path, { ttl = 60_000, force = false } = {}) {
  const key = `cg:${path}`;
  const { fresh } = readCache(key, ttl);
  if (fresh && !force) return { data: fresh, stale: false, savedAt: memory.get(key)?.t ?? cacheTime(key) };
  if (inflight.has(key)) return inflight.get(key);

  const req = (async () => {
    try {
      const res = await fetch(BASE + path);
      if (!res.ok) throw new ApiError(`Error ${res.status}`);
      const data = await res.json();
      writeCache(key, data);
      return { data, stale: false, savedAt: Date.now() };
    } catch {
      const { stale } = readCache(key, Infinity);
      if (stale) return { data: stale, stale: true, savedAt: cacheTime(key) };
      throw new ApiError("CoinGecko no respondió");
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, req);
  return req;
}

export const getMarkets = (vs, opts) =>
  cg(`/coins/markets?vs_currency=${vs}&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=1h,24h,7d,30d,1y`, { ttl: 90_000, ...opts });

export const getChart = (id, vs, days, opts) =>
  cg(`/coins/${id}/market_chart?vs_currency=${vs}&days=${days}`, { ttl: days <= 1 ? 120_000 : 600_000, ...opts });

export const getGlobal = (opts) => cg(`/global`, { ttl: 300_000, ...opts });

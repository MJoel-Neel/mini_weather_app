/**
 * Cache à trois niveaux, du plus rapide au plus durable :
 *  1. mémoire de l'isolat (borné, perdu au redémarrage) ;
 *  2. Cache API de Cloudflare (par centre de données ; garanti seulement sur un
 *     domaine personnalisé, pas sur *.workers.dev) ;
 *  3. repli sur la dernière valeur connue (« stale ») si le fournisseur échoue.
 * Les appels simultanés pour une même clé sont regroupés en un seul appel amont.
 */

interface Entry<T> {
  value: T;
  fetchedAt: number;
}

export interface CacheResult<T> {
  value: T;
  fetchedAt: number;
  stale: boolean;
}

export interface CachePolicy {
  /** Durée pendant laquelle la valeur est servie sans rappeler le fournisseur (s). */
  ttl: number;
  /** Durée maximale pendant laquelle une valeur périmée peut servir de secours (s). */
  staleTtl: number;
}

const MAX_MEMORY_ENTRIES = 300;
const memory = new Map<string, Entry<unknown>>();
const inflight = new Map<string, Promise<Entry<unknown>>>();

const EDGE_ORIGIN = 'https://cache.mini-weather.internal/';

function remember(key: string, entry: Entry<unknown>): void {
  memory.delete(key);
  memory.set(key, entry);
  if (memory.size > MAX_MEMORY_ENTRIES) {
    const oldest = memory.keys().next().value;
    if (oldest !== undefined) memory.delete(oldest);
  }
}

function edgeCache(): Cache | null {
  try {
    if (typeof caches !== 'undefined' && 'default' in caches) {
      return (caches as unknown as { default: Cache }).default;
    }
  } catch {
    /* indisponible */
  }
  return null;
}

async function readEdge<T>(key: string): Promise<Entry<T> | null> {
  const cache = edgeCache();
  if (!cache) return null;
  try {
    const hit = await cache.match(new Request(EDGE_ORIGIN + encodeURIComponent(key)));
    if (!hit) return null;
    const entry = (await hit.json()) as Entry<T>;
    return typeof entry?.fetchedAt === 'number' ? entry : null;
  } catch {
    return null;
  }
}

async function writeEdge<T>(key: string, entry: Entry<T>, staleTtl: number): Promise<void> {
  const cache = edgeCache();
  if (!cache) return;
  try {
    await cache.put(
      new Request(EDGE_ORIGIN + encodeURIComponent(key)),
      new Response(JSON.stringify(entry), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${staleTtl}`,
        },
      }),
    );
  } catch {
    /* le cache est une optimisation : on n'échoue jamais pour lui */
  }
}

export async function cachedFetch<T>(
  key: string,
  policy: CachePolicy,
  ctx: Pick<ExecutionContext, 'waitUntil'> | undefined,
  fetcher: () => Promise<T>,
): Promise<CacheResult<T>> {
  const now = Date.now();
  const known = ((memory.get(key) as Entry<T> | undefined) ?? (await readEdge<T>(key))) ?? null;

  if (known && now - known.fetchedAt < policy.ttl * 1000) {
    remember(key, known);
    return { value: known.value, fetchedAt: known.fetchedAt, stale: false };
  }

  let pending = inflight.get(key) as Promise<Entry<T>> | undefined;
  if (!pending) {
    pending = (async () => {
      const value = await fetcher();
      const entry: Entry<T> = { value, fetchedAt: Date.now() };
      remember(key, entry);
      const write = writeEdge(key, entry, policy.staleTtl);
      if (ctx) ctx.waitUntil(write);
      else await write;
      return entry;
    })().finally(() => inflight.delete(key));
    inflight.set(key, pending as Promise<Entry<unknown>>);
  }

  try {
    const entry = await pending;
    return { value: entry.value, fetchedAt: entry.fetchedAt, stale: false };
  } catch (error) {
    if (known && now - known.fetchedAt < policy.staleTtl * 1000) {
      return { value: known.value, fetchedAt: known.fetchedAt, stale: true };
    }
    throw error;
  }
}

/** Réservé aux tests. */
export function clearCaches(): void {
  memory.clear();
  inflight.clear();
}

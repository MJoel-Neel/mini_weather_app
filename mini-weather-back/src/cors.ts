/** Normalise une origine : minuscules, sans « / » final. */
export function normalizeOrigin(value: string): string {
  return value.trim().toLowerCase().replace(/\/+$/, '');
}

export function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map(normalizeOrigin)
    .filter((entry) => entry.length > 0);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Une entrée peut contenir * dans l'hôte uniquement (ex. https://mini-*.vercel.app).
 * Le joker ne traverse pas les points : `*` = `[a-z0-9-]*`.
 */
function matches(entry: string, origin: string): boolean {
  if (!entry.includes('*')) return entry === origin;
  const pattern = escapeRegExp(entry).replace(/\\\*|\*/g, '[a-z0-9-]*');
  return new RegExp(`^${pattern}$`).test(origin);
}

export function isOriginAllowed(origin: string | null, allowed: string[]): boolean {
  if (!origin) return false;
  const normalized = normalizeOrigin(origin);
  return allowed.some((entry) => matches(entry, normalized));
}

export function corsHeaders(origin: string | null, allowed: string[]): Record<string, string> {
  const headers: Record<string, string> = { Vary: 'Origin' };
  if (origin && isOriginAllowed(origin, allowed)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Max-Age'] = '86400';
  }
  return headers;
}

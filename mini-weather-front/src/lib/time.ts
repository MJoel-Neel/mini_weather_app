/**
 * Gestion du temps « dans la ville ».
 * Open-Meteo renvoie des dates locales sans fuseau (ex. "2026-12-15T08:45") dans le
 * fuseau du lieu. On ne doit donc jamais les comparer à `new Date()` du navigateur.
 */

const LOCAL_RE = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/;

export interface LocalParts {
  y: number;
  m: number;
  d: number;
  hh: number;
  mm: number;
}

export function parseLocal(value: string): LocalParts {
  const match = LOCAL_RE.exec(value);
  if (!match) throw new Error(`Date locale invalide : ${value}`);
  return {
    y: Number(match[1]),
    m: Number(match[2]),
    d: Number(match[3]),
    hh: Number(match[4] ?? 0),
    mm: Number(match[5] ?? 0),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Heure actuelle dans `timeZone`, au format "YYYY-MM-DDTHH:mm". */
export function nowInZone(timeZone: string, date: Date = new Date()): string {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(date);
  } catch {
    // Fuseau inconnu : on retombe sur l'heure de l'appareil.
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}`;
}

export const dateOf = (local: string): string => local.slice(0, 10);

/** Minutes écoulées depuis minuit pour une date locale. */
export function minutesOfDay(local: string): number {
  const { hh, mm } = parseLocal(local);
  return hh * 60 + mm;
}

/** Différence en minutes (b - a) entre deux dates locales du même fuseau. */
export function diffMinutes(a: string, b: string): number {
  const pa = parseLocal(a);
  const pb = parseLocal(b);
  const ta = Date.UTC(pa.y, pa.m - 1, pa.d, pa.hh, pa.mm);
  const tb = Date.UTC(pb.y, pb.m - 1, pb.d, pb.hh, pb.mm);
  return Math.round((tb - ta) / 60000);
}

/**
 * Indice de la première heure de `times` qui n'est pas antérieure à l'heure courante
 * (arrondie à l'heure inférieure). Renvoie -1 si toutes les heures sont passées.
 */
export function currentHourIndex(times: string[], nowLocal: string): number {
  const hourStart = `${nowLocal.slice(0, 13)}:00`;
  return times.findIndex((t) => t >= hourStart);
}

/** Les `count` prochaines heures à partir de maintenant (indices dans `times`). */
export function nextHoursIndices(times: string[], nowLocal: string, count = 24): number[] {
  const start = currentHourIndex(times, nowLocal);
  if (start < 0) return [];
  const end = Math.min(times.length, start + count);
  return Array.from({ length: end - start }, (_, i) => start + i);
}

/** Indices des heures d'un jour donné ("YYYY-MM-DD"). */
export function hoursOfDayIndices(times: string[], day: string): number[] {
  const out: number[] = [];
  times.forEach((t, i) => {
    if (t.startsWith(day)) out.push(i);
  });
  return out;
}

/** "08:00" ou "8 AM" selon le format. Pas de décalage de fuseau : texte local. */
export function formatClock(local: string, hour12: boolean): string {
  const { hh, mm } = parseLocal(local);
  if (!hour12) return `${pad(hh)}:${pad(mm)}`;
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h = hh % 12 === 0 ? 12 : hh % 12;
  return mm === 0 ? `${h} ${suffix}` : `${h}:${pad(mm)} ${suffix}`;
}

/** Nom de jour (« lun. », « Mon ») pour une date "YYYY-MM-DD". */
export function formatWeekday(day: string, lang: string, style: 'short' | 'long' = 'short'): string {
  const { y, m, d } = parseLocal(day);
  return new Intl.DateTimeFormat(lang, { weekday: style, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** Date lisible (« 15 décembre ») pour "YYYY-MM-DD". */
export function formatDayMonth(day: string, lang: string): string {
  const { y, m, d } = parseLocal(day);
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatFullDate(day: string, lang: string): string {
  const { y, m, d } = parseLocal(day);
  return new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** Durée "9 h 05" à partir de minutes. */
export function formatDuration(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = Math.abs(totalMinutes % 60);
  return `${h} h ${pad(m)}`;
}

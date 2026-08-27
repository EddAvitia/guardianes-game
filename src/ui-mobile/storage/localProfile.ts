// Persistencia 100% local (localStorage) — sin backend, sin autenticación. Todo con try/catch:
// en modo privado o con el almacenamiento deshabilitado, la app sigue funcionando con los
// valores por defecto en vez de romperse.

export interface Profile {
  nickname: string;
  avatar: string;
}

export type MatchOutcome = "win" | "loss";

export interface MatchResult {
  date: string;
  result: MatchOutcome;
}

const KEYS = {
  profile: "guardianes:profile",
  deckIds: "guardianes:deckIds",
  history: "guardianes:matchHistory",
};

export const DEFAULT_PROFILE: Profile = { nickname: "Jugador", avatar: "🛡️" };
export const AVATAR_OPTIONS = ["🛡️", "🐺", "🐉", "🦉", "🦊", "🐻", "⚔️", "🔮", "🐐", "🐢"];

const MAX_HISTORY = 50;

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Almacenamiento no disponible (modo privado, cuota llena, etc.) — se ignora silenciosamente.
  }
}

export function getProfile(): Profile {
  return safeGet(KEYS.profile, DEFAULT_PROFILE);
}

export function saveProfile(profile: Profile): void {
  safeSet(KEYS.profile, profile);
}

/** Mazo Principal custom del jugador (30 ids del pool de 100), o null si nunca se configuró. */
export function getDeckIds(): string[] | null {
  return safeGet<string[] | null>(KEYS.deckIds, null);
}

export function saveDeckIds(ids: string[]): void {
  safeSet(KEYS.deckIds, ids);
}

export function getMatchHistory(): MatchResult[] {
  return safeGet<MatchResult[]>(KEYS.history, []);
}

export function recordMatchResult(result: MatchOutcome): void {
  const history = getMatchHistory();
  history.push({ date: new Date().toISOString(), result });
  safeSet(KEYS.history, history.slice(-MAX_HISTORY));
}

export function getMatchStats(): { wins: number; losses: number; total: number } {
  const history = getMatchHistory();
  const wins = history.filter((h) => h.result === "win").length;
  return { wins, losses: history.length - wins, total: history.length };
}

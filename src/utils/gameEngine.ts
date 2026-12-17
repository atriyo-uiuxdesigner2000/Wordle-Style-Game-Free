import { ANSWER_POOLS, VALID_WORD_SETS, type WordEntry, type WordLength } from '../data/words';

export type TileStatus = 'correct' | 'present' | 'absent' | 'empty' | 'tbd';
export type GameMode = 'daily' | 'unlimited' | 'archive';

export interface PuzzleStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  distribution: [number, number, number, number, number, number];
  lastCompletedDailyDate?: string;
}

export interface PersistedBoardState {
  puzzleKey: string;
  guesses: string[];
  status: 'playing' | 'won' | 'lost';
  targetWord: string;
  wordLength: WordLength;
}

export interface UserPreferences {
  hardMode: boolean;
  colorblindMode: boolean;
  relaxedDictionary: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

export interface LexiGridBackupPayload {
  v: 1;
  statsByLength: Record<WordLength, PuzzleStats>;
  completedArchive: Record<string, { guesses: number; won: boolean }>;
  prefs?: Partial<UserPreferences>;
}

export const MAX_GUESSES = 6;
export const EPOCH_DATE_STR = '2026-01-01';
const EPOCH_UTC_MS = Date.UTC(2026, 0, 1);
const MS_PER_DAY = 86_400_000;

export function getLocalDateStr(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateStrToUtcMs(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

export function getDaysSinceEpoch(dateStr: string): number {
  const utcMs = parseDateStrToUtcMs(dateStr);
  return Math.floor((utcMs - EPOCH_UTC_MS) / MS_PER_DAY);
}

export function getPuzzleNumberForDate(dateStr: string): number {
  return Math.max(1, getDaysSinceEpoch(dateStr) + 1);
}

export function getDailyEntryForDate(dateStr: string, length: WordLength): WordEntry {
  const pool = ANSWER_POOLS[length];
  const daysSinceEpoch = getDaysSinceEpoch(dateStr);
  // Deterministic modulo index; handles dates prior to epoch safely
  const idx = ((daysSinceEpoch % pool.length) + pool.length) % pool.length;
  return pool[idx];
}

export function getRandomUnlimitedEntry(length: WordLength, excludeWord?: string): WordEntry {
  const pool = ANSWER_POOLS[length];
  if (pool.length <= 1) return pool[0];
  let candidate = pool[Math.floor(Math.random() * pool.length)];
  let guard = 0;
  while (candidate.word === excludeWord && guard < 12) {
    candidate = pool[Math.floor(Math.random() * pool.length)];
    guard++;
  }
  return candidate;
}

export function isValidGuessWord(
  guess: string,
  length: WordLength,
  mode: GameMode,
  relaxedDictionary: boolean
): boolean {
  const upper = guess.toUpperCase();
  if (upper.length !== length || !/^[A-Z]+$/.test(upper)) {
    return false;
  }
  if (mode === 'unlimited' && relaxedDictionary) {
    return true;
  }
  return VALID_WORD_SETS[length].has(upper);
}

/**
 * Exact Two-Pass Duplicate-Letter Scoring:
 * Pass 1: Mark exact position matches as 'correct' and decrement target letter counts.
 * Pass 2: Mark remaining tiles as 'present' only if remaining target count > 0, else 'absent'.
 * Verified case: evaluateGuess("EERIE", "CRANE") => ['absent', 'absent', 'present', 'absent', 'correct'].
 */
export function evaluateGuess(guess: string, target: string): TileStatus[] {
  const g = guess.toUpperCase();
  const t = target.toUpperCase();
  const len = t.length;
  const result: TileStatus[] = new Array(len).fill('absent');
  const remainingCounts: Record<string, number> = {};

  for (let i = 0; i < len; i++) {
    const ch = t[i];
    remainingCounts[ch] = (remainingCounts[ch] || 0) + 1;
  }

  // Pass 1: Exact position matches
  for (let i = 0; i < len; i++) {
    if (g[i] === t[i]) {
      result[i] = 'correct';
      remainingCounts[g[i]] -= 1;
    }
  }

  // Pass 2: Present elsewhere without over-counting duplicates
  for (let i = 0; i < len; i++) {
    if (result[i] === 'correct') continue;
    const ch = g[i];
    if ((remainingCounts[ch] || 0) > 0) {
      result[i] = 'present';
      remainingCounts[ch] -= 1;
    }
  }

  return result;
}

const STATUS_PRIORITY: Record<TileStatus, number> = {
  empty: 0,
  tbd: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

export function getKeyboardStatuses(
  guesses: string[],
  target: string
): Record<string, TileStatus> {
  const map: Record<string, TileStatus> = {};
  for (const guess of guesses) {
    const evalRow = evaluateGuess(guess, target);
    for (let i = 0; i < guess.length; i++) {
      const letter = guess[i].toUpperCase();
      const status = evalRow[i];
      const current = map[letter];
      if (!current || STATUS_PRIORITY[status] > STATUS_PRIORITY[current]) {
        map[letter] = status;
      }
    }
  }
  return map;
}

function getOrdinalSuffix(pos: number): string {
  if (pos === 1) return '1st';
  if (pos === 2) return '2nd';
  if (pos === 3) return '3rd';
  return `${pos}th`;
}

/**
 * Validates Hard Mode rules against all previously submitted guesses:
 * - Every 'correct' letter must stay in its exact column.
 * - Every revealed 'correct' or 'present' letter multiplicity per prior row must be included.
 */
export function validateHardModeGuess(
  candidateGuess: string,
  previousGuesses: string[],
  target: string
): string | null {
  const guess = candidateGuess.toUpperCase();
  const requiredPositions: Record<number, string> = {};
  const minLetterCounts: Record<string, number> = {};

  for (const prev of previousGuesses) {
    const rowEval = evaluateGuess(prev, target);
    const rowCounts: Record<string, number> = {};
    for (let i = 0; i < prev.length; i++) {
      const letter = prev[i].toUpperCase();
      if (rowEval[i] === 'correct') {
        requiredPositions[i] = letter;
        rowCounts[letter] = (rowCounts[letter] || 0) + 1;
      } else if (rowEval[i] === 'present') {
        rowCounts[letter] = (rowCounts[letter] || 0) + 1;
      }
    }
    for (const [letter, count] of Object.entries(rowCounts)) {
      minLetterCounts[letter] = Math.max(minLetterCounts[letter] || 0, count);
    }
  }

  for (const [idxStr, letter] of Object.entries(requiredPositions)) {
    const idx = Number(idxStr);
    if (guess[idx] !== letter) {
      return `${getOrdinalSuffix(idx + 1)} letter must be ${letter}`;
    }
  }

  const guessCounts: Record<string, number> = {};
  for (const ch of guess) {
    guessCounts[ch] = (guessCounts[ch] || 0) + 1;
  }

  for (const [letter, minCount] of Object.entries(minLetterCounts)) {
    if ((guessCounts[letter] || 0) < minCount) {
      return minCount > 1
        ? `Guess must contain at least ${minCount} ${letter}s`
        : `Guess must contain ${letter}`;
    }
  }

  return null;
}

export function buildShareGrid(params: {
  guesses: string[];
  target: string;
  won: boolean;
  mode: GameMode;
  puzzleNumber?: number;
  wordLength: WordLength;
  colorblindMode: boolean;
  hardMode: boolean;
}): string {
  const { guesses, target, won, mode, puzzleNumber, wordLength, colorblindMode, hardMode } = params;
  const score = won ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
  const modeLabel =
    mode === 'daily'
      ? `#${puzzleNumber ?? 1}`
      : mode === 'archive'
      ? `Archive #${puzzleNumber ?? 1}`
      : `Unlimited (${wordLength}L)`;

  const header = `LexiGrid ${modeLabel} ${score}${hardMode ? '*' : ''}`;
  const correctSquare = colorblindMode ? '🟧' : '🟩';
  const presentSquare = colorblindMode ? '🟦' : '🟨';
  const absentSquare = '⬛';

  const rows = guesses.map((guess) =>
    evaluateGuess(guess, target)
      .map((s) => (s === 'correct' ? correctSquare : s === 'present' ? presentSquare : absentSquare))
      .join('')
  );

  return `${header}\n\n${rows.join('\n')}`;
}

export function getSecondsUntilLocalMidnight(now: Date = new Date()): number {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, Math.floor((tomorrow.getTime() - now.getTime()) / 1000));
}

export function formatCountdown(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function createEmptyStats(): PuzzleStats {
  return {
    played: 0,
    won: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: [0, 0, 0, 0, 0, 0],
  };
}

export function areDatesConsecutive(prevDateStr: string | undefined, currentDateStr: string): boolean {
  if (!prevDateStr) return false;
  return getDaysSinceEpoch(currentDateStr) - getDaysSinceEpoch(prevDateStr) === 1;
}

export function encodeBackupCode(payload: LexiGridBackupPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBackupCode(code: string): LexiGridBackupPayload | null {
  try {
    const cleaned = code.trim();
    if (!cleaned) return null;
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as LexiGridBackupPayload;
    if (!parsed || parsed.v !== 1 || !parsed.statsByLength) {
      return null;
    }
    for (const len of [4, 5, 6] as WordLength[]) {
      const s = parsed.statsByLength[len];
      if (
        !s ||
        typeof s.played !== 'number' ||
        typeof s.won !== 'number' ||
        typeof s.currentStreak !== 'number' ||
        typeof s.maxStreak !== 'number' ||
        !Array.isArray(s.distribution) ||
        s.distribution.length !== 6
      ) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Info, Settings } from 'lucide-react';
import { ArchivePicker } from './components/ArchivePicker';
import { GameBoard } from './components/GameBoard';
import { Keyboard } from './components/Keyboard';
import { PostGameCard } from './components/PostGameCard';
import { SeoContentSection } from './components/SeoContentSection';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { DEFAULT_SEO_PAGE, matchSeoRoute, type SeoPageConfig } from './data/seoPages';
import type { WordLength } from './data/words';
import {
  areDatesConsecutive,
  createEmptyStats,
  formatCountdown,
  getDailyEntryForDate,
  getKeyboardStatuses,
  getLocalDateStr,
  getPuzzleNumberForDate,
  getRandomUnlimitedEntry,
  getSecondsUntilLocalMidnight,
  isValidGuessWord,
  MAX_GUESSES,
  validateHardModeGuess,
  type GameMode,
  type LexiGridBackupPayload,
  type PersistedBoardState,
  type PuzzleStats,
  type UserPreferences,
} from './utils/gameEngine';
import { triggerHaptic } from './utils/haptics';
import { playTone } from './utils/sound';

const STORAGE_KEYS = {
  PREFS: 'lexigrid_prefs_v1',
  STATS: 'lexigrid_stats_v1',
  BOARDS: 'lexigrid_boards_v1',
  ARCHIVE: 'lexigrid_archive_completed_v1',
} as const;

const DEFAULT_PREFS: UserPreferences = {
  hardMode: false,
  colorblindMode: false,
  relaxedDictionary: false,
  soundEnabled: false,
  hapticsEnabled: true,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function updateMetaTag(selector: string, content: string): void {
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

export default function App() {
  const initialSeoPage = useMemo<SeoPageConfig>(() => {
    if (typeof window === 'undefined') return DEFAULT_SEO_PAGE;
    return matchSeoRoute(
      window.location.pathname,
      window.location.hash,
      window.location.search
    );
  }, []);

  const [currentSeoPage, setCurrentSeoPage] = useState<SeoPageConfig>(initialSeoPage);
  const [mode, setMode] = useState<GameMode>(initialSeoPage.presetMode);
  const [wordLength, setWordLength] = useState<WordLength>(initialSeoPage.presetLength);

  const [todayDateStr, setTodayDateStr] = useState<string>(() => getLocalDateStr());
  const [archiveDateStr, setArchiveDateStr] = useState<string>(() => getLocalDateStr());
  const [countdownSeconds, setCountdownSeconds] = useState<number>(() =>
    getSecondsUntilLocalMidnight()
  );

  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    const stored = loadJson<Partial<UserPreferences>>(STORAGE_KEYS.PREFS, {});
    return {
      ...DEFAULT_PREFS,
      ...stored,
      ...(initialSeoPage.presetHardMode !== undefined
        ? { hardMode: initialSeoPage.presetHardMode }
        : {}),
    };
  });

  const [statsByLength, setStatsByLength] = useState<Record<WordLength, PuzzleStats>>(() => {
    const stored = loadJson<Partial<Record<WordLength, PuzzleStats>>>(STORAGE_KEYS.STATS, {});
    return {
      4: stored[4] || createEmptyStats(),
      5: stored[5] || createEmptyStats(),
      6: stored[6] || createEmptyStats(),
    };
  });

  const [boards, setBoards] = useState<Record<string, PersistedBoardState>>(() =>
    loadJson<Record<string, PersistedBoardState>>(STORAGE_KEYS.BOARDS, {})
  );

  const [completedArchive, setCompletedArchive] = useState<
    Record<string, { guesses: number; won: boolean }>
  >(() => loadJson<Record<string, { guesses: number; won: boolean }>>(STORAGE_KEYS.ARCHIVE, {}));

  const [currentGuess, setCurrentGuess] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [shakeRowIndex, setShakeRowIndex] = useState<number | null>(null);
  const [revealingRowIndex, setRevealingRowIndex] = useState<number | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [showTipPopover, setShowTipPopover] = useState(false);

  // Persist preferences, stats, boards, and archive completions
  useEffect(() => {
    saveJson(STORAGE_KEYS.PREFS, prefs);
  }, [prefs]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.STATS, statsByLength);
  }, [statsByLength]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.BOARDS, boards);
  }, [boards]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.ARCHIVE, completedArchive);
  }, [completedArchive]);

  // Update SEO document title & meta tags on route change
  useEffect(() => {
    document.title = currentSeoPage.title;
    updateMetaTag('meta[name="description"]', currentSeoPage.metaDescription);
    updateMetaTag('meta[property="og:title"]', currentSeoPage.title);
    updateMetaTag('meta[property="og:description"]', currentSeoPage.metaDescription);
    updateMetaTag('meta[name="twitter:title"]', currentSeoPage.title);
    updateMetaTag('meta[name="twitter:description"]', currentSeoPage.metaDescription);
  }, [currentSeoPage]);

  // Sync browser history navigation (Back/Forward & hash fallback)
  useEffect(() => {
    const handlePop = () => {
      const matched = matchSeoRoute(
        window.location.pathname,
        window.location.hash,
        window.location.search
      );
      setCurrentSeoPage(matched);
      setMode(matched.presetMode);
      setWordLength(matched.presetLength);
      if (matched.presetHardMode !== undefined) {
        setPrefs((prev) => ({ ...prev, hardMode: matched.presetHardMode as boolean }));
      }
      setCurrentGuess('');
      setStatusMessage(null);
    };
    window.addEventListener('popstate', handlePop);
    window.addEventListener('hashchange', handlePop);
    return () => {
      window.removeEventListener('popstate', handlePop);
      window.removeEventListener('hashchange', handlePop);
    };
  }, []);

  // Live midnight countdown and local date rollover
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date();
      const latestDate = getLocalDateStr(now);
      setTodayDateStr((prev) => (prev === latestDate ? prev : latestDate));
      setCountdownSeconds(getSecondsUntilLocalMidnight(now));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const activeDateStr = mode === 'archive' ? archiveDateStr : todayDateStr;
  const activePuzzleKey =
    mode === 'unlimited'
      ? `unlimited:${wordLength}`
      : `daily:${activeDateStr}:${wordLength}`;

  const activeBoard: PersistedBoardState = useMemo(() => {
    const existing = boards[activePuzzleKey];
    if (existing && existing.wordLength === wordLength) {
      return existing;
    }
    const targetEntry =
      mode === 'unlimited'
        ? getRandomUnlimitedEntry(wordLength)
        : getDailyEntryForDate(activeDateStr, wordLength);
    return {
      puzzleKey: activePuzzleKey,
      guesses: [],
      status: 'playing',
      targetWord: targetEntry.word,
      wordLength,
    };
  }, [boards, activePuzzleKey, mode, activeDateStr, wordLength]);

  // Ensure new unlimited board initializes cleanly in storage if missing
  useEffect(() => {
    if (!boards[activePuzzleKey]) {
      setBoards((prev) => {
        if (prev[activePuzzleKey]) return prev;
        return { ...prev, [activePuzzleKey]: activeBoard };
      });
    }
  }, [activePuzzleKey, activeBoard, boards]);

  const showToast = useCallback((msg: string, duration = 1800) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, duration);
  }, []);

  const triggerRowShake = useCallback((rowIdx: number) => {
    setShakeRowIndex(rowIdx);
    window.setTimeout(() => {
      setShakeRowIndex((curr) => (curr === rowIdx ? null : curr));
    }, 300);
  }, []);

  const handleNavigateRoute = useCallback((path: string) => {
    const matched = matchSeoRoute(path, '', '');
    try {
      window.history.pushState({ path: matched.path }, '', matched.path);
    } catch {
      window.location.hash = `#${matched.path}`;
    }
    setCurrentSeoPage(matched);
    setMode(matched.presetMode);
    setWordLength(matched.presetLength);
    if (matched.presetHardMode !== undefined) {
      setPrefs((prev) => ({ ...prev, hardMode: matched.presetHardMode as boolean }));
    }
    setCurrentGuess('');
    setStatusMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSwitchMode = useCallback(
    (nextMode: GameMode) => {
      triggerHaptic('tap', prefs.hapticsEnabled);
      setMode(nextMode);
      setCurrentGuess('');
      setStatusMessage(null);
      if (nextMode === 'archive') {
        setArchiveDateStr(todayDateStr);
      }
    },
    [todayDateStr, prefs.hapticsEnabled]
  );

  const handleChangeWordLength = useCallback(
    (nextLength: WordLength) => {
      triggerHaptic('tap', prefs.hapticsEnabled);
      setWordLength(nextLength);
      setCurrentGuess('');
      setStatusMessage(null);
    },
    [prefs.hapticsEnabled]
  );

  const handleStartNewUnlimited = useCallback(() => {
    triggerHaptic('tap', prefs.hapticsEnabled);
    const nextEntry = getRandomUnlimitedEntry(wordLength, activeBoard.targetWord);
    const key = `unlimited:${wordLength}`;
    setBoards((prev) => ({
      ...prev,
      [key]: {
        puzzleKey: key,
        guesses: [],
        status: 'playing',
        targetWord: nextEntry.word,
        wordLength,
      },
    }));
    setMode('unlimited');
    setCurrentGuess('');
    setStatusMessage(null);
  }, [wordLength, activeBoard.targetWord, prefs.hapticsEnabled]);

  const handleChar = useCallback(
    (char: string) => {
      if (activeBoard.status !== 'playing') return;
      if (currentGuess.length >= wordLength) return;
      playTone('tap', prefs.soundEnabled);
      triggerHaptic('tap', prefs.hapticsEnabled);
      setCurrentGuess((prev) => (prev + char.toUpperCase()).slice(0, wordLength));
    },
    [activeBoard.status, currentGuess.length, wordLength, prefs.soundEnabled, prefs.hapticsEnabled]
  );

  const handleBackspace = useCallback(() => {
    if (activeBoard.status !== 'playing') return;
    if (currentGuess.length === 0) return;
    playTone('delete', prefs.soundEnabled);
    triggerHaptic('delete', prefs.hapticsEnabled);
    setCurrentGuess((prev) => prev.slice(0, -1));
  }, [activeBoard.status, currentGuess.length, prefs.soundEnabled, prefs.hapticsEnabled]);

  const handleEnter = useCallback(() => {
    if (activeBoard.status !== 'playing') return;
    const rowIdx = activeBoard.guesses.length;

    if (currentGuess.length < wordLength) {
      playTone('error', prefs.soundEnabled);
      triggerHaptic('error', prefs.hapticsEnabled);
      triggerRowShake(rowIdx);
      showToast(`Enter ${wordLength} letters`);
      return;
    }

    if (
      !isValidGuessWord(
        currentGuess,
        wordLength,
        mode,
        prefs.relaxedDictionary
      )
    ) {
      playTone('error', prefs.soundEnabled);
      triggerHaptic('error', prefs.hapticsEnabled);
      triggerRowShake(rowIdx);
      showToast(
        mode === 'unlimited'
          ? 'Not in word list (try Relaxed Dictionary in Settings)'
          : 'Not in word list'
      );
      return;
    }

    if (prefs.hardMode) {
      const hardError = validateHardModeGuess(
        currentGuess,
        activeBoard.guesses,
        activeBoard.targetWord
      );
      if (hardError) {
        playTone('error', prefs.soundEnabled);
        triggerHaptic('error', prefs.hapticsEnabled);
        triggerRowShake(rowIdx);
        showToast(hardError, 2200);
        return;
      }
    }

    const nextGuesses = [...activeBoard.guesses, currentGuess];
    const won = currentGuess === activeBoard.targetWord;
    const lost = !won && nextGuesses.length >= MAX_GUESSES;
    const nextStatus: 'playing' | 'won' | 'lost' = won
      ? 'won'
      : lost
      ? 'lost'
      : 'playing';

    setRevealingRowIndex(rowIdx);
    window.setTimeout(() => {
      setRevealingRowIndex((curr) => (curr === rowIdx ? null : curr));
    }, 450);

    setBoards((prev) => ({
      ...prev,
      [activePuzzleKey]: {
        ...activeBoard,
        guesses: nextGuesses,
        status: nextStatus,
      },
    }));

    setCurrentGuess('');

    if (won) {
      playTone('win', prefs.soundEnabled);
      triggerHaptic('win', prefs.hapticsEnabled);
    } else {
      playTone('submit', prefs.soundEnabled);
      triggerHaptic('submit', prefs.hapticsEnabled);
    }

    if (won || lost) {
      const archiveRecordKey = `${activeDateStr}:${wordLength}`;
      const isDailyOrArchive = mode === 'daily' || mode === 'archive';
      const alreadyRecordedArchive = Boolean(completedArchive[archiveRecordKey]);

      if (isDailyOrArchive && !alreadyRecordedArchive) {
        setCompletedArchive((prev) => ({
          ...prev,
          [archiveRecordKey]: { guesses: nextGuesses.length, won },
        }));
      }

      if (mode === 'unlimited' || !alreadyRecordedArchive) {
        setStatsByLength((prev) => {
          const curr = prev[wordLength];
          const nextDist = [...curr.distribution] as [
            number,
            number,
            number,
            number,
            number,
            number
          ];
          if (won) {
            nextDist[nextGuesses.length - 1] += 1;
          }

          let nextCurrentStreak = curr.currentStreak;
          let nextMaxStreak = curr.maxStreak;
          let nextLastDaily = curr.lastCompletedDailyDate;

          if (mode === 'daily') {
            if (won) {
              nextCurrentStreak = areDatesConsecutive(
                curr.lastCompletedDailyDate,
                todayDateStr
              )
                ? curr.currentStreak + 1
                : 1;
              nextMaxStreak = Math.max(curr.maxStreak, nextCurrentStreak);
            } else {
              nextCurrentStreak = 0;
            }
            nextLastDaily = todayDateStr;
          }

          return {
            ...prev,
            [wordLength]: {
              played: curr.played + 1,
              won: curr.won + (won ? 1 : 0),
              currentStreak: nextCurrentStreak,
              maxStreak: nextMaxStreak,
              distribution: nextDist,
              lastCompletedDailyDate: nextLastDaily,
            },
          };
        });
      }
    }
  }, [
    activeBoard,
    activeDateStr,
    activePuzzleKey,
    completedArchive,
    currentGuess,
    mode,
    prefs.hardMode,
    prefs.hapticsEnabled,
    prefs.relaxedDictionary,
    prefs.soundEnabled,
    showToast,
    todayDateStr,
    triggerRowShake,
    wordLength,
  ]);

  // Physical keyboard listener (no hidden mobile input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isSettingsOpen || isStatsOpen) {
        if (e.key === 'Escape') {
          setIsSettingsOpen(false);
          setIsStatsOpen(false);
        }
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleEnter();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleChar(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleChar, handleEnter, isSettingsOpen, isStatsOpen]);

  const keyStatuses = useMemo(
    () => getKeyboardStatuses(activeBoard.guesses, activeBoard.targetWord),
    [activeBoard.guesses, activeBoard.targetWord]
  );

  const puzzleNumber = getPuzzleNumberForDate(activeDateStr);
  const countdownText = formatCountdown(countdownSeconds);
  const isGameFinished = activeBoard.status === 'won' || activeBoard.status === 'lost';

  const handleImportBackup = (payload: LexiGridBackupPayload) => {
    setStatsByLength(payload.statsByLength);
    if (payload.completedArchive) {
      setCompletedArchive(payload.completedArchive);
    }
    if (payload.prefs) {
      setPrefs((prev) => ({ ...prev, ...payload.prefs }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1E293B]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="w-full bg-white border-b border-[#CBD5E1]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavigateRoute('/');
            }}
            className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] rounded"
          >
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#1E293B] leading-none">
              Wordle Style Game Free
            </span>
          </a>

          {/* Zone 2: Interactive mode segmented pills (Daily | Unlimited | Archive) */}
          <nav
            aria-label="Game modes"
            className="flex items-center gap-1 p-1 bg-[#FAF9F6] border border-[#CBD5E1] rounded-lg"
          >
            {(
              [
                { id: 'daily', label: 'Daily' },
                { id: 'unlimited', label: 'Unlimited' },
                { id: 'archive', label: 'Archive' },
              ] as const
            ).map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handleSwitchMode(item.id);
                  }}
                  aria-pressed={active}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                    active
                      ? 'bg-[#5B5CE6] text-white'
                      : 'text-[#475569] hover:text-[#1E293B] hover:bg-[#EEF2FF]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Stats & Settings controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                setIsStatsOpen(true);
              }}
              aria-label="Open statistics and streak backup"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs sm:text-sm font-medium text-[#1E293B] hover:bg-[#EEF2FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
            >
              <BarChart3 className="w-4 h-4 text-[#475569]" aria-hidden="true" />
              <span className="hidden sm:inline">Stats</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                setIsSettingsOpen(true);
              }}
              aria-label="Open puzzle settings"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs sm:text-sm font-medium text-[#1E293B] hover:bg-[#EEF2FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
            >
              <Settings className="w-4 h-4 text-[#475569]" aria-hidden="true" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Game Workspace (100% ad-free and unobscured) */}
        <section
          aria-label="Word puzzle workspace"
          className="w-full max-w-[960px] mx-auto px-4 sm:px-6 pt-3 sm:pt-4"
        >
          {/* Dynamic SEO H1, Compact Subtitle & Info Tip Toggle */}
          <div className="text-center max-w-2xl mx-auto">
            <div className="relative inline-flex items-center justify-center gap-1.5">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1E293B] [text-wrap:balance]">
                {currentSeoPage.h1}
              </h1>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setShowTipPopover((prev) => !prev);
                }}
                aria-expanded={showTipPopover}
                aria-label="Toggle strategy tip for this mode"
                className={`p-1 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  showTipPopover
                    ? 'bg-[#EEF2FF] text-[#5B5CE6]'
                    : 'text-[#475569] hover:text-[#5B5CE6] hover:bg-[#EEF2FF]'
                }`}
              >
                <Info className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-0.5 text-xs sm:text-sm text-[#475569]">
              {currentSeoPage.subtitle}
            </p>

            {showTipPopover && (
              <p className="mt-1.5 text-xs text-[#1E293B] bg-[#EEF2FF] border border-[#CBD5E1] rounded-lg px-3 py-1.5 inline-block">
                <span className="font-semibold text-[#5B5CE6]">Tip: </span>
                {currentSeoPage.tip}
              </p>
            )}

            {/* Unboxed Clean Metadata Line */}
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs text-[#475569]">
              <span>{wordLength}-Letter Grid</span>
              <span aria-hidden="true">·</span>
              {mode === 'daily' && (
                <>
                  <span className="font-mono-tabular">
                    Daily #{puzzleNumber} ({todayDateStr})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">Next in {countdownText}</span>
                </>
              )}
              {mode === 'unlimited' && (
                <>
                  <span>Unlimited Practice</span>
                  {prefs.relaxedDictionary && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Relaxed Dictionary On</span>
                    </>
                  )}
                </>
              )}
              {mode === 'archive' && (
                <span className="font-mono-tabular">
                  Archive #{puzzleNumber} ({archiveDateStr})
                </span>
              )}
              {prefs.hardMode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#5B5CE6]">Hard Mode On</span>
                </>
              )}
              {prefs.colorblindMode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>High-Contrast Colors</span>
                </>
              )}
            </div>
          </div>

          {/* Archive Calendar Picker when Archive Mode is active */}
          {mode === 'archive' && (
            <div className="mt-3">
              <ArchivePicker
                selectedDate={archiveDateStr}
                wordLength={wordLength}
                completedArchive={completedArchive}
                onSelectDate={(dateStr) => {
                  setArchiveDateStr(dateStr);
                  setCurrentGuess('');
                  setStatusMessage(null);
                }}
              />
            </div>
          )}

          {/* Fixed-height status toast slot (zero layout shift) */}
          <div className="h-6 flex items-center justify-center mt-1.5" aria-live="polite">
            {statusMessage && (
              <div className="px-3 py-0.5 rounded-md bg-[#1E293B] text-white text-xs font-medium">
                {statusMessage}
              </div>
            )}
          </div>

          {/* Game Grid */}
          <div className="mt-0.5">
            <GameBoard
              guesses={activeBoard.guesses}
              currentGuess={currentGuess}
              targetWord={activeBoard.targetWord}
              wordLength={wordLength}
              colorblindMode={prefs.colorblindMode}
              shakeRowIndex={shakeRowIndex}
              revealingRowIndex={revealingRowIndex}
            />
          </div>

          {/* Post-Game Card OR On-Screen Keyboard */}
          <div className="mt-3">
            {isGameFinished ? (
              <PostGameCard
                won={activeBoard.status === 'won'}
                targetWord={activeBoard.targetWord}
                guesses={activeBoard.guesses}
                mode={mode}
                wordLength={wordLength}
                puzzleNumber={puzzleNumber}
                colorblindMode={prefs.colorblindMode}
                hardMode={prefs.hardMode}
                countdownText={countdownText}
                onPlayUnlimited={handleStartNewUnlimited}
                onOpenArchive={() => handleSwitchMode('archive')}
              />
            ) : (
              <Keyboard
                keyStatuses={keyStatuses}
                colorblindMode={prefs.colorblindMode}
                disabled={isGameFinished}
                isReadyToSubmit={currentGuess.length === wordLength && activeBoard.status === 'playing'}
                onChar={handleChar}
                onBackspace={handleBackspace}
                onEnter={handleEnter}
              />
            )}
          </div>

          {/* Compact single-line Grid Size controls directly under keyboard */}
          {!isGameFinished && (
            <div className="mt-2.5 flex items-center justify-center gap-2.5 text-xs text-[#475569]">
              <span>Grid size:</span>
              {([4, 5, 6] as WordLength[]).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handleChangeWordLength(len);
                  }}
                  className={`font-semibold transition-colors cursor-pointer ${
                    wordLength === len
                      ? 'text-[#5B5CE6] underline underline-offset-4'
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  {len} Letters
                </button>
              ))}
              {mode === 'unlimited' && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      handleStartNewUnlimited();
                    }}
                    className="font-semibold text-[#1E293B] hover:text-[#5B5CE6] transition-colors cursor-pointer"
                  >
                    New Word
                  </button>
                </>
              )}
            </div>
          )}
        </section>

        {/* Anti-Thin-Content SEO Guides, Duplicate Rule, FAQ Accordion, 2x3 Mode Grid & Static AdSense Banner */}
        <SeoContentSection
          currentPage={currentSeoPage}
          colorblindMode={prefs.colorblindMode}
          onNavigateRoute={handleNavigateRoute}
        />
      </main>

      {/* Quiet Copyright Footer */}
      <footer className="w-full max-w-[960px] mx-auto px-4 sm:px-6 pt-6 pb-8 text-center text-xs text-[#475569]">
        <p>
          © {new Date().getFullYear()} LexiGrid · Daily &amp; Unlimited Word Puzzle · Played
          locally in your browser with zero tracking or logins.
        </p>
      </footer>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        wordLength={wordLength}
        onChangeWordLength={handleChangeWordLength}
        prefs={prefs}
        onUpdatePrefs={(patch) => setPrefs((prev) => ({ ...prev, ...patch }))}
        mode={mode}
      />

      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        activeLength={wordLength}
        statsByLength={statsByLength}
        completedArchive={completedArchive}
        prefs={prefs}
        onImportBackup={handleImportBackup}
      />
    </div>
  );
}

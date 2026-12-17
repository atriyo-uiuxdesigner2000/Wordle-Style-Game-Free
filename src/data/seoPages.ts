import type { WordLength } from './words';
import type { GameMode } from '../utils/gameEngine';

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoPageConfig {
  path: string;
  title: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  tip: string;
  cardTitle: string;
  cardDescription: string;
  presetMode: GameMode;
  presetLength: WordLength;
  presetHardMode?: boolean;
  routeFaq: SeoFaqItem;
}

export const DEFAULT_SEO_PAGE: SeoPageConfig = {
  path: '/',
  title: 'LexiGrid — Daily & Unlimited Word Puzzle',
  metaDescription:
    'Play LexiGrid, a calm 4, 5, and 6-letter daily and unlimited word puzzle with a free past-day archive, high-contrast colorblind mode, and zero-login streak backup.',
  h1: 'Daily & Unlimited Word Puzzle',
  subtitle: 'Guess the hidden word in six tries with clean feedback and zero distractions.',
  tip: 'Start with common vowels and high-frequency consonants like R, S, T, L, and N.',
  cardTitle: 'LexiGrid Home',
  cardDescription: 'Play today’s daily puzzle or switch smoothly between 4, 5, and 6-letter modes.',
  presetMode: 'daily',
  presetLength: 5,
  routeFaq: {
    question: 'How does LexiGrid keep daily puzzles fair without an account?',
    answer:
      'Every daily word is generated deterministically from your local calendar date against a curated everyday dictionary, and your progress saves locally in your browser with optional one-click Streak Code export.',
  },
};

export const SEO_PAGES: SeoPageConfig[] = [
  {
    path: '/daily-5-letter-word-puzzle',
    title: 'Daily 5-Letter Word Puzzle — LexiGrid',
    metaDescription:
      'Solve today’s curated 5-letter daily word puzzle on LexiGrid. Enjoy duplicate-letter accuracy, colorblind support, and zero-login streak tracking.',
    h1: 'Daily 5-Letter Word Puzzle',
    subtitle: 'One fresh, familiar five-letter word every day for everyone.',
    tip: 'Start with 2–3 distinct vowels and common consonants (R, S, T, L, N).',
    cardTitle: 'Daily 5-Letter Puzzle',
    cardDescription: 'Today’s shared five-letter challenge with a clean midnight countdown.',
    presetMode: 'daily',
    presetLength: 5,
    routeFaq: {
      question: 'When does the Daily 5-Letter Word Puzzle reset?',
      answer:
        'A new five-letter puzzle unlocks automatically at midnight in your local time zone. You can watch the live countdown timer right above the game board.',
    },
  },
  {
    path: '/unlimited-word-puzzle',
    title: 'Unlimited Word Puzzle Practice — LexiGrid',
    metaDescription:
      'Play unlimited 5-letter word puzzles anytime with no daily wait timer, no account required, and an optional Relaxed Dictionary toggle.',
    h1: 'Unlimited Word Puzzle',
    subtitle: 'Keep playing round after round whenever you want extra practice.',
    tip: 'Practice freely with no wait timer or login required.',
    cardTitle: 'Unlimited Practice Mode',
    cardDescription: 'Play continuous rounds with no wait timer and optional Relaxed Dictionary.',
    presetMode: 'unlimited',
    presetLength: 5,
    routeFaq: {
      question: 'What is the Relaxed Dictionary option in Unlimited mode?',
      answer:
        'If you enter a valid word not yet in our starter list, turning on Relaxed Dictionary in Settings lets Unlimited mode accept any alphabetic guess of the right length.',
    },
  },
  {
    path: '/4-letter-word-puzzle',
    title: '4-Letter Word Puzzle (Daily & Unlimited) — LexiGrid',
    metaDescription:
      'Play quick 4-letter word puzzles in Daily or Unlimited mode on LexiGrid. Ideal for brisk warmups, sharp deduction, and relaxed play.',
    h1: '4-Letter Word Puzzle',
    subtitle: 'Fast, crisp four-letter boards built for quick deduction.',
    tip: 'Shorter boards reward quick consonant swaps.',
    cardTitle: '4-Letter Word Puzzle',
    cardDescription: 'Compact four-letter grids designed for brisk, satisfying warmups.',
    presetMode: 'daily',
    presetLength: 4,
    routeFaq: {
      question: 'How is a 4-letter board different from 5-letter play?',
      answer:
        'With fewer letters per guess, common patterns like -ARE, -OAT, or -IND can leave several close matches. Testing fresh consonants early helps rule out rhyming traps.',
    },
  },
  {
    path: '/6-letter-word-puzzle',
    title: '6-Letter Word Puzzle (Daily & Unlimited) — LexiGrid',
    metaDescription:
      'Challenge yourself with 6-letter daily and unlimited word puzzles on LexiGrid. Spot prefixes, suffixes, and duplicate letters in six guesses.',
    h1: '6-Letter Word Puzzle',
    subtitle: 'Longer six-letter words with deeper pattern and suffix clues.',
    tip: 'Watch for common suffixes like -ER, -ED, -LY, or -ING.',
    cardTitle: '6-Letter Word Puzzle',
    cardDescription: 'Longer six-letter words that reward prefix and suffix recognition.',
    presetMode: 'daily',
    presetLength: 6,
    routeFaq: {
      question: 'What strategy works best for 6-letter word puzzles?',
      answer:
        'Look early for common endings (-ER, -EN, -LY, -LE) and pairs like CH, SH, or TH. Checking two vowels in your opening word narrows down six-letter answers quickly.',
    },
  },
  {
    path: '/hard-mode-word-game',
    title: 'Hard Mode 5-Letter Word Game — LexiGrid',
    metaDescription:
      'Test your deduction in Hard Mode on LexiGrid. Every revealed correct or present letter must be reused in all subsequent guesses.',
    h1: 'Hard Mode Word Game',
    subtitle: 'Every revealed clue stays locked in play on every guess.',
    tip: 'Every green and yellow letter revealed must appear in later guesses.',
    cardTitle: 'Hard Mode Challenge',
    cardDescription: 'Every revealed green and yellow hint must be reused in later guesses.',
    presetMode: 'daily',
    presetLength: 5,
    presetHardMode: true,
    routeFaq: {
      question: 'What rules apply when Hard Mode is enabled?',
      answer:
        'Any letter confirmed in the exact spot must remain in that column, and any letter shown as present elsewhere must be included in every guess that follows.',
    },
  },
  {
    path: '/word-puzzle-archive',
    title: 'Free Word Puzzle Archive — LexiGrid',
    metaDescription:
      'Browse and play past daily 4, 5, and 6-letter word puzzles for free in the LexiGrid Archive. No subscription, no paywall, no sign-in.',
    h1: 'Word Puzzle Archive',
    subtitle: 'Revisit any past daily puzzle from the calendar at your own pace.',
    tip: 'Catch up on past daily puzzles anytime—zero subscription needed.',
    cardTitle: 'Free Puzzle Archive',
    cardDescription: 'Pick any past daily puzzle from the calendar with zero subscription.',
    presetMode: 'archive',
    presetLength: 5,
    routeFaq: {
      question: 'Do archive puzzles affect my active daily streak?',
      answer:
        'Playing past days in the Archive is completely free and tracks your solved calendar badges, while your current Daily Streak counts consecutive calendar days played on time.',
    },
  },
];

export const GENERAL_FAQS: SeoFaqItem[] = [
  {
    question: 'How does duplicate-letter scoring work?',
    answer:
      'LexiGrid checks exact column matches first, then awards present clues only up to the remaining count of that letter in the target word. For example, guessing EERIE against CRANE marks the final E as correct and the first two Es as absent.',
  },
  {
    question: 'How do I turn on Colorblind High-Contrast Mode?',
    answer:
      'Open Settings in the top bar and switch on High-Contrast Colorblind Mode. Correct letters switch to bright orange and present letters switch to clear blue for effortless visual distinction.',
  },
  {
    question: 'How can I move my streak to another phone or browser without logging in?',
    answer:
      'Open Stats and select Export Streak Code to copy a compact text backup. On your other device, open Stats, paste that code into Import Streak Code, and click Restore Streak.',
  },
  {
    question: 'Are LexiGrid puzzles available in 4, 5, and 6 letters?',
    answer:
      'Yes. You can switch between 4, 5, and 6-letter grids anytime in Settings or jump straight to a dedicated mode from the Explore Word Puzzle Modes section below.',
  },
];

export function matchSeoRoute(pathname: string, hash: string, search: string): SeoPageConfig {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const exact = SEO_PAGES.find((p) => p.path === cleanPath);
  if (exact) return exact;

  // Hash fallback: e.g., #/unlimited-word-puzzle
  if (hash && hash.startsWith('#/')) {
    const hashPath = hash.slice(1).replace(/\/+$/, '');
    const fromHash = SEO_PAGES.find((p) => p.path === hashPath);
    if (fromHash) return fromHash;
  }

  // Query fallback: e.g., ?route=/unlimited-word-puzzle
  const params = new URLSearchParams(search);
  const queryRoute = params.get('route')?.replace(/\/+$/, '');
  if (queryRoute) {
    const fromQuery = SEO_PAGES.find((p) => p.path === queryRoute);
    if (fromQuery) return fromQuery;
  }

  return DEFAULT_SEO_PAGE;
}

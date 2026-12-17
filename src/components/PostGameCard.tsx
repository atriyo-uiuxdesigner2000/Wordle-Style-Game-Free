import React, { useState } from 'react';
import { Calendar, Check, Copy, RefreshCw } from 'lucide-react';
import { getAnswerMeaning, type WordLength } from '../data/words';
import { buildShareGrid, MAX_GUESSES, type GameMode } from '../utils/gameEngine';

interface PostGameCardProps {
  won: boolean;
  targetWord: string;
  guesses: string[];
  mode: GameMode;
  wordLength: WordLength;
  puzzleNumber?: number;
  colorblindMode: boolean;
  hardMode: boolean;
  countdownText: string;
  onPlayUnlimited: () => void;
  onOpenArchive: () => void;
}

export const PostGameCard: React.FC<PostGameCardProps> = ({
  won,
  targetWord,
  guesses,
  mode,
  wordLength,
  puzzleNumber,
  colorblindMode,
  hardMode,
  countdownText,
  onPlayUnlimited,
  onOpenArchive,
}) => {
  const [copied, setCopied] = useState(false);
  const meaning = getAnswerMeaning(targetWord, wordLength);

  const handleCopyShare = async () => {
    const shareText = buildShareGrid({
      guesses,
      target: targetWord,
      won,
      mode,
      puzzleNumber,
      wordLength,
      colorblindMode,
      hardMode,
    });
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      className="w-full max-w-[500px] mx-auto bg-white border border-[#CBD5E1] rounded-xl p-5 sm:p-6 shadow-sm"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#CBD5E1]">
        <div>
          <p className="text-xs font-medium text-[#475569]">
            {won
              ? `Solved in ${guesses.length} of ${MAX_GUESSES} guesses`
              : `Out of guesses · ${MAX_GUESSES} of ${MAX_GUESSES}`}
          </p>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-sm font-medium text-[#475569]">Answer:</span>
            <span className="font-display text-2xl font-bold tracking-wider text-[#1E293B]">
              {targetWord}
            </span>
          </div>
        </div>
        {mode === 'daily' && (
          <div className="text-right">
            <span className="block text-xs text-[#475569]">Next daily puzzle</span>
            <span className="font-mono-tabular text-sm font-semibold text-[#1E293B]">
              {countdownText}
            </span>
          </div>
        )}
      </div>

      <div className="py-4">
        <p className="text-xs font-semibold text-[#475569] mb-1">What this word means</p>
        <p className="text-sm sm:text-base text-[#1E293B] leading-relaxed">{meaning}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={handleCopyShare}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#5B5CE6] text-white text-sm font-semibold hover:bg-[#4A4BD4] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              Share Result
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onPlayUnlimited}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#CBD5E1] text-[#1E293B] text-sm font-semibold hover:bg-[#EEF2FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          {mode === 'unlimited' ? 'Next Unlimited Word' : 'Play Unlimited'}
        </button>

        <button
          type="button"
          onClick={onOpenArchive}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-[#CBD5E1] text-[#1E293B] text-sm font-medium hover:bg-[#EEF2FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2"
        >
          <Calendar className="w-4 h-4" aria-hidden="true" />
          Open Archive
        </button>
      </div>
    </div>
  );
};

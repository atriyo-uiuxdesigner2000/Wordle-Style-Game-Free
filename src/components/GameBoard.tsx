import React from 'react';
import type { WordLength } from '../data/words';
import { evaluateGuess, MAX_GUESSES, type TileStatus } from '../utils/gameEngine';

interface GameBoardProps {
  guesses: string[];
  currentGuess: string;
  targetWord: string;
  wordLength: WordLength;
  colorblindMode: boolean;
  shakeRowIndex: number | null;
  revealingRowIndex: number | null;
}

function getTileClasses(status: TileStatus, colorblindMode: boolean): string {
  if (status === 'correct') {
    return colorblindMode
      ? 'bg-[#EA580C] border-[#EA580C] text-white'
      : 'bg-[#2E9E6B] border-[#2E9E6B] text-white';
  }
  if (status === 'present') {
    return colorblindMode
      ? 'bg-[#0284C7] border-[#0284C7] text-white'
      : 'bg-[#E09F3E] border-[#E09F3E] text-white';
  }
  if (status === 'absent') {
    return 'bg-[#64748B] border-[#64748B] text-white';
  }
  if (status === 'tbd') {
    return 'bg-white border-[#64748B] text-[#1E293B]';
  }
  return 'bg-white border-[#CBD5E1] text-[#1E293B]';
}

function getStatusLabel(status: TileStatus): string {
  if (status === 'correct') return 'correct';
  if (status === 'present') return 'present in another spot';
  if (status === 'absent') return 'not in word';
  if (status === 'tbd') return 'entered';
  return 'empty';
}

export const GameBoard: React.FC<GameBoardProps> = ({
  guesses,
  currentGuess,
  targetWord,
  wordLength,
  colorblindMode,
  shakeRowIndex,
  revealingRowIndex,
}) => {
  const rows = Array.from({ length: MAX_GUESSES }, (_, rowIndex) => {
    const isSubmitted = rowIndex < guesses.length;
    const isCurrent = rowIndex === guesses.length;
    const rowWord = isSubmitted
      ? guesses[rowIndex]
      : isCurrent
      ? currentGuess
      : '';
    const statuses: TileStatus[] = isSubmitted
      ? evaluateGuess(rowWord, targetWord)
      : Array.from({ length: wordLength }, (_, colIdx) =>
          colIdx < rowWord.length ? 'tbd' : 'empty'
        );

    return { rowIndex, rowWord, statuses, isSubmitted, isCurrent };
  });

  const tileSizing =
    wordLength === 4
      ? 'w-12 h-12 sm:w-[54px] sm:h-[54px] text-xl sm:text-2xl'
      : wordLength === 5
      ? 'w-11 h-11 sm:w-12 sm:h-12 text-xl sm:text-2xl'
      : 'w-10 h-10 sm:w-11 sm:h-11 text-lg sm:text-xl';

  return (
    <div
      className="flex flex-col items-center gap-1.5 select-none"
      role="grid"
      aria-label={`${wordLength}-letter word puzzle grid`}
    >
      {rows.map(({ rowIndex, rowWord, statuses, isSubmitted }) => {
        const shouldShake = shakeRowIndex === rowIndex;
        const isRevealing = revealingRowIndex === rowIndex;

        return (
          <div
            key={rowIndex}
            role="row"
            className={`flex gap-1.5 ${shouldShake ? 'animate-row-shake' : ''}`}
          >
            {Array.from({ length: wordLength }, (_, colIndex) => {
              const letter = rowWord[colIndex] || '';
              const status = statuses[colIndex];
              const isPopping = !isSubmitted && letter !== '';

              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  role="gridcell"
                  aria-label={
                    letter
                      ? `Row ${rowIndex + 1} Column ${colIndex + 1}: ${letter}, ${getStatusLabel(status)}`
                      : `Row ${rowIndex + 1} Column ${colIndex + 1}: empty`
                  }
                  style={
                    isRevealing
                      ? { animationDelay: `${colIndex * 55}ms` }
                      : undefined
                  }
                  className={`${tileSizing} flex items-center justify-center rounded-lg border-2 font-display font-bold uppercase tracking-wide transition-colors duration-150 ${getTileClasses(
                    status,
                    colorblindMode
                  )} ${isPopping ? 'animate-tile-pop' : ''} ${
                    isRevealing ? 'animate-tile-reveal' : ''
                  }`}
                >
                  {letter}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

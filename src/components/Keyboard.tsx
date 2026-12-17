import React from 'react';
import { Delete } from 'lucide-react';
import type { TileStatus } from '../utils/gameEngine';

interface KeyboardProps {
  keyStatuses: Record<string, TileStatus>;
  colorblindMode: boolean;
  disabled: boolean;
  isReadyToSubmit: boolean;
  onChar: (char: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
}

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
];

function getKeyClass(status: TileStatus | undefined, colorblindMode: boolean): string {
  if (status === 'correct') {
    return colorblindMode
      ? 'bg-[#EA580C] text-white border-[#EA580C] hover:bg-[#DC4E07]'
      : 'bg-[#2E9E6B] text-white border-[#2E9E6B] hover:bg-[#26885B]';
  }
  if (status === 'present') {
    return colorblindMode
      ? 'bg-[#0284C7] text-white border-[#0284C7] hover:bg-[#0369A1]'
      : 'bg-[#E09F3E] text-white border-[#E09F3E] hover:bg-[#C98D32]';
  }
  if (status === 'absent') {
    return 'bg-[#64748B] text-white border-[#64748B] hover:bg-[#475569]';
  }
  return 'bg-[#EEF2F6] text-[#1E293B] border-[#CBD5E1] hover:bg-[#E2E8F0] active:bg-[#CBD5E1]';
}

export const Keyboard: React.FC<KeyboardProps> = ({
  keyStatuses,
  colorblindMode,
  disabled,
  isReadyToSubmit,
  onChar,
  onBackspace,
  onEnter,
}) => {
  return (
    <div
      className="w-full max-w-[500px] mx-auto flex flex-col gap-1.5 select-none"
      role="group"
      aria-label="On-screen keyboard"
    >
      {KEY_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
          {row.map((key) => {
            const isAction = key === 'ENTER' || key === 'BACKSPACE';
            const status = keyStatuses[key];
            const enterStyle =
              key === 'ENTER'
                ? isReadyToSubmit
                  ? 'bg-[#5B5CE6] text-white border-[#5B5CE6] hover:bg-[#4A4BD4]'
                  : 'bg-[#EEF2F6] text-[#1E293B] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                : getKeyClass(status, colorblindMode);

            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (key === 'ENTER') onEnter();
                  else if (key === 'BACKSPACE') onBackspace();
                  else onChar(key);
                }}
                aria-label={
                  key === 'ENTER'
                    ? 'Submit guess'
                    : key === 'BACKSPACE'
                    ? 'Delete letter'
                    : `Letter ${key}${status ? `, ${status}` : ''}`
                }
                className={`h-11 sm:h-11 rounded-lg border font-semibold transition-colors duration-150 flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-1 ${
                  isAction
                    ? 'px-2.5 sm:px-3.5 text-xs sm:text-sm min-w-[52px] sm:min-w-[64px]'
                    : 'flex-1 max-w-[43px] text-sm sm:text-base'
                } ${enterStyle} ${
                  disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                {key === 'BACKSPACE' ? (
                  <Delete className="w-5 h-5" aria-hidden="true" />
                ) : key === 'ENTER' ? (
                  'Enter'
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};

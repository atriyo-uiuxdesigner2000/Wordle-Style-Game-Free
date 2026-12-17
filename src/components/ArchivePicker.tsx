import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { WordLength } from '../data/words';
import {
  EPOCH_DATE_STR,
  getLocalDateStr,
  getPuzzleNumberForDate,
} from '../utils/gameEngine';

interface ArchivePickerProps {
  selectedDate: string;
  wordLength: WordLength;
  completedArchive: Record<string, { guesses: number; won: boolean }>;
  onSelectDate: (dateStr: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const ArchivePicker: React.FC<ArchivePickerProps> = ({
  selectedDate,
  wordLength,
  completedArchive,
  onSelectDate,
}) => {
  const todayStr = getLocalDateStr();
  const [todayY, todayM] = todayStr.split('-').map(Number);
  const [selY, selM] = selectedDate.split('-').map(Number);

  const [viewYear, setViewYear] = useState(selY || todayY);
  const [viewMonth, setViewMonth] = useState((selM || todayM) - 1);

  const canGoPrev = viewYear > 2026 || (viewYear === 2026 && viewMonth > 0);
  const canGoNext = viewYear < todayY || (viewYear === todayY && viewMonth < todayM - 1);

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ dateStr: string; dayNum: number } | null> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(viewMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      cells.push({
        dateStr: `${viewYear}-${mStr}-${dStr}`,
        dayNum: d,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  return (
    <div className="w-full max-w-[500px] mx-auto bg-white border border-[#CBD5E1] rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#CBD5E1]/70">
        <div>
          <h2 className="font-display text-sm sm:text-base font-bold text-[#1E293B]">
            Past Daily Archive ({wordLength}-Letter)
          </h2>
          <p className="text-xs text-[#475569]">
            Playing Puzzle #{getPuzzleNumberForDate(selectedDate)} · {selectedDate}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={!canGoPrev}
            aria-label="Previous month"
            className="p-1.5 rounded-lg border border-[#CBD5E1] text-[#1E293B] hover:bg-[#EEF2FF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="px-2 text-xs font-semibold text-[#1E293B] whitespace-nowrap min-w-[104px] text-center">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            disabled={!canGoNext}
            aria-label="Next month"
            className="p-1.5 rounded-lg border border-[#CBD5E1] text-[#1E293B] hover:bg-[#EEF2FF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mt-3 text-center">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-[11px] font-semibold text-[#475569] py-1">
            {day}
          </div>
        ))}
        {calendarCells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }
          const isFuture = cell.dateStr > todayStr;
          const isBeforeEpoch = cell.dateStr < EPOCH_DATE_STR;
          const disabled = isFuture || isBeforeEpoch;
          const isSelected = cell.dateStr === selectedDate;
          const archiveKey = `${cell.dateStr}:${wordLength}`;
          const record = completedArchive[archiveKey];

          return (
            <button
              key={cell.dateStr}
              type="button"
              disabled={disabled}
              onClick={() => onSelectDate(cell.dateStr)}
              aria-label={`Puzzle for ${cell.dateStr}${
                record ? (record.won ? ', solved' : ', attempted') : ''
              }`}
              className={`relative h-9 rounded-lg font-mono-tabular text-xs font-semibold flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                disabled
                  ? 'text-[#CBD5E1] cursor-not-allowed'
                  : isSelected
                  ? 'bg-[#5B5CE6] text-white cursor-pointer'
                  : record?.won
                  ? 'bg-[#ECFDF5] text-[#2E9E6B] border border-[#A7F3D0] hover:bg-[#D1FAE5] cursor-pointer'
                  : record && !record.won
                  ? 'bg-[#EEF2F6] text-[#475569] border border-[#CBD5E1] hover:bg-[#E2E8F0] cursor-pointer'
                  : 'text-[#1E293B] hover:bg-[#EEF2FF] cursor-pointer'
              }`}
            >
              <span>{cell.dayNum}</span>
              {record?.won && !isSelected && (
                <Check className="w-2.5 h-2.5 absolute top-0.5 right-0.5" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

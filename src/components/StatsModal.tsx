import React, { useState } from 'react';
import { Check, Copy, Download, Upload, X } from 'lucide-react';
import type { WordLength } from '../data/words';
import {
  decodeBackupCode,
  encodeBackupCode,
  type LexiGridBackupPayload,
  type PuzzleStats,
  type UserPreferences,
} from '../utils/gameEngine';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeLength: WordLength;
  statsByLength: Record<WordLength, PuzzleStats>;
  completedArchive: Record<string, { guesses: number; won: boolean }>;
  prefs: UserPreferences;
  onImportBackup: (payload: LexiGridBackupPayload) => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  activeLength,
  statsByLength,
  completedArchive,
  prefs,
  onImportBackup,
}) => {
  const [selectedLength, setSelectedLength] = useState<WordLength>(activeLength);
  const [exportedCode, setExportedCode] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const stats = statsByLength[selectedLength];
  const winPct = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const maxDist = Math.max(1, ...stats.distribution);

  const handleExport = async () => {
    const payload: LexiGridBackupPayload = {
      v: 1,
      statsByLength,
      completedArchive,
      prefs,
    };
    const code = encodeBackupCode(payload);
    setExportedCode(code);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2400);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleImport = () => {
    const decoded = decodeBackupCode(importInput);
    if (!decoded) {
      setImportFeedback({
        type: 'error',
        message: 'That code does not match a valid LexiGrid Streak Backup.',
      });
      return;
    }
    onImportBackup(decoded);
    setImportInput('');
    setImportFeedback({
      type: 'success',
      message: 'Streak and puzzle history restored cleanly.',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/35 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-[#CBD5E1] rounded-xl p-6 shadow-lg my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#CBD5E1]/70">
          <h2 id="stats-modal-title" className="font-display text-lg font-bold text-[#1E293B]">
            Statistics &amp; Streak Backup
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close statistics"
            className="p-2 -mr-2 rounded-lg text-[#475569] hover:text-[#1E293B] hover:bg-[#EEF2FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1.5 p-1 bg-[#FAF9F6] border border-[#CBD5E1] rounded-lg">
          {([4, 5, 6] as WordLength[]).map((len) => (
            <button
              key={len}
              type="button"
              onClick={() => setSelectedLength(len)}
              className={`py-1.5 px-3 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedLength === len
                  ? 'bg-[#EEF2FF] text-[#5B5CE6] border border-[#CBD5E1]'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              {len}-Letter
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-3 py-5 border-b border-[#CBD5E1]/70 text-center">
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#1E293B]">{stats.played}</p>
            <p className="text-xs text-[#475569] mt-0.5">Played</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#1E293B]">{winPct}%</p>
            <p className="text-xs text-[#475569] mt-0.5">Win %</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#1E293B]">
              {stats.currentStreak}
            </p>
            <p className="text-xs text-[#475569] mt-0.5">Streak</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#1E293B]">
              {stats.maxStreak}
            </p>
            <p className="text-xs text-[#475569] mt-0.5">Best Streak</p>
          </div>
        </div>

        <div className="py-5 border-b border-[#CBD5E1]/70">
          <h3 className="text-sm font-semibold text-[#1E293B] mb-3">Guess Distribution</h3>
          <div className="flex flex-col gap-2">
            {stats.distribution.map((count, idx) => {
              const widthPct = stats.won > 0 ? Math.max(8, Math.round((count / maxDist) * 100)) : 8;
              return (
                <div key={idx} className="flex items-center gap-2.5 text-xs">
                  <span className="font-mono-tabular w-3 text-[#475569] font-semibold">
                    {idx + 1}
                  </span>
                  <div className="flex-1 bg-[#FAF9F6] rounded overflow-hidden h-6 flex items-center">
                    <div
                      style={{ width: count > 0 ? `${widthPct}%` : '28px' }}
                      className={`h-full flex items-center justify-end px-2 font-mono-tabular font-semibold rounded transition-all ${
                        count > 0
                          ? 'bg-[#5B5CE6] text-white'
                          : 'bg-[#EEF2F6] text-[#475569]'
                      }`}
                    >
                      {count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-5">
          <h3 className="text-sm font-semibold text-[#1E293B]">Zero-Login Streak Backup</h3>
          <p className="text-xs text-[#475569] mt-1 leading-relaxed">
            Copy your Streak Code to move stats to another browser or device without an account.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#5B5CE6] text-white text-xs font-semibold hover:bg-[#4A4BD4] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Copied Backup!
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Export Streak Code
                </>
              )}
            </button>
          </div>

          {exportedCode && (
            <div className="mt-2.5 flex items-center gap-2 bg-[#FAF9F6] border border-[#CBD5E1] rounded-lg p-2">
              <code className="flex-1 text-[11px] font-mono-tabular text-[#1E293B] truncate select-all">
                {exportedCode}
              </code>
              <button
                type="button"
                onClick={handleExport}
                aria-label="Copy streak code again"
                className="p-1.5 rounded text-[#475569] hover:text-[#1E293B] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="mt-4">
            <label htmlFor="import-streak-input" className="block text-xs font-medium text-[#1E293B] mb-1.5">
              Import Streak Code
            </label>
            <div className="flex gap-2">
              <input
                id="import-streak-input"
                type="text"
                value={importInput}
                onChange={(e) => {
                  setImportInput(e.target.value);
                  setImportFeedback(null);
                }}
                placeholder="Paste exported streak code here..."
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono-tabular bg-[#FAF9F6] border border-[#CBD5E1] rounded-lg text-[#1E293B] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#5B5CE6]"
              />
              <button
                type="button"
                onClick={handleImport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CBD5E1] text-xs font-semibold text-[#1E293B] hover:bg-[#EEF2FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                Restore Streak
              </button>
            </div>
            {importFeedback && (
              <p
                className={`mt-2 text-xs font-medium ${
                  importFeedback.type === 'success' ? 'text-[#2E9E6B]' : 'text-[#DC2626]'
                }`}
              >
                {importFeedback.message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

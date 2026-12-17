import React from 'react';
import { X } from 'lucide-react';
import type { WordLength } from '../data/words';
import type { GameMode, UserPreferences } from '../utils/gameEngine';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  wordLength: WordLength;
  onChangeWordLength: (length: WordLength) => void;
  prefs: UserPreferences;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  mode: GameMode;
}

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  id,
  label,
  description,
  checked,
  disabled,
  onToggle,
}) => (
  <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[#CBD5E1]/70 last:border-b-0">
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-semibold text-[#1E293B]">
        {label}
      </label>
      <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{description}</p>
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2 ${
        disabled
          ? 'bg-[#E2E8F0] cursor-not-allowed opacity-60'
          : checked
          ? 'bg-[#5B5CE6] cursor-pointer'
          : 'bg-[#CBD5E1] cursor-pointer'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-150 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  wordLength,
  onChangeWordLength,
  prefs,
  onUpdatePrefs,
  mode,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#CBD5E1] rounded-xl p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#CBD5E1]/70">
          <h2 id="settings-modal-title" className="font-display text-lg font-bold text-[#1E293B]">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 -mr-2 rounded-lg text-[#475569] hover:text-[#1E293B] hover:bg-[#EEF2FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-4 pb-2">
          <p className="text-sm font-semibold text-[#1E293B]">Word Length</p>
          <p className="text-xs text-[#475569] mt-0.5 mb-3">
            Choose 4, 5, or 6-letter grids. Each size saves its own progress.
          </p>
          <div
            className="grid grid-cols-3 gap-1.5 p-1 bg-[#FAF9F6] border border-[#CBD5E1] rounded-lg"
            role="group"
            aria-label="Select word length"
          >
            {([4, 5, 6] as WordLength[]).map((len) => {
              const active = wordLength === len;
              return (
                <button
                  key={len}
                  type="button"
                  onClick={() => onChangeWordLength(len)}
                  className={`py-2 px-3 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                    active
                      ? 'bg-[#5B5CE6] text-white'
                      : 'text-[#475569] hover:text-[#1E293B] hover:bg-[#EEF2FF]'
                  }`}
                >
                  {len} Letters
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-2">
          <ToggleRow
            id="toggle-hard-mode"
            label="Hard Mode"
            description="Any revealed correct or present letters must be reused in later guesses."
            checked={prefs.hardMode}
            onToggle={() => onUpdatePrefs({ hardMode: !prefs.hardMode })}
          />
          <ToggleRow
            id="toggle-colorblind"
            label="High-Contrast Colorblind Mode"
            description="Replaces green and yellow tiles with bright orange and clear blue."
            checked={prefs.colorblindMode}
            onToggle={() => onUpdatePrefs({ colorblindMode: !prefs.colorblindMode })}
          />
          <ToggleRow
            id="toggle-relaxed-dict"
            label="Relaxed Dictionary (Unlimited Only)"
            description={
              mode === 'unlimited'
                ? 'Accepts any alphabetic word of the chosen length in Unlimited practice.'
                : 'Available only in Unlimited mode so Daily and Archive scoring remain fair.'
            }
            checked={prefs.relaxedDictionary}
            disabled={mode !== 'unlimited'}
            onToggle={() =>
              onUpdatePrefs({ relaxedDictionary: !prefs.relaxedDictionary })
            }
          />
          <ToggleRow
            id="toggle-sound"
            label="Gentle Sound Feedback"
            description="Plays soft optional chimes for tile presses and solved puzzles."
            checked={prefs.soundEnabled}
            onToggle={() => onUpdatePrefs({ soundEnabled: !prefs.soundEnabled })}
          />
          <ToggleRow
            id="toggle-haptics"
            label="Haptic Feedback"
            description="Gentle tactile vibration on supported mobile devices when tapping keys or solving."
            checked={prefs.hapticsEnabled}
            onToggle={() => onUpdatePrefs({ hapticsEnabled: !prefs.hapticsEnabled })}
          />
        </div>
      </div>
    </div>
  );
};

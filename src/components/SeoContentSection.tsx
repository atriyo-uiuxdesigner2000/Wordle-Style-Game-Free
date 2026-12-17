import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  GENERAL_FAQS,
  SEO_PAGES,
  type SeoPageConfig,
} from '../data/seoPages';

interface SeoContentSectionProps {
  currentPage: SeoPageConfig;
  colorblindMode: boolean;
  onNavigateRoute: (path: string) => void;
}

interface ExampleTileProps {
  letter: string;
  state: 'correct' | 'present' | 'absent' | 'neutral';
  colorblindMode: boolean;
}

const ExampleTile: React.FC<ExampleTileProps> = ({ letter, state, colorblindMode }) => {
  const classes =
    state === 'correct'
      ? colorblindMode
        ? 'bg-[#EA580C] border-[#EA580C] text-white'
        : 'bg-[#2E9E6B] border-[#2E9E6B] text-white'
      : state === 'present'
      ? colorblindMode
        ? 'bg-[#0284C7] border-[#0284C7] text-white'
        : 'bg-[#E09F3E] border-[#E09F3E] text-white'
      : state === 'absent'
      ? 'bg-[#64748B] border-[#64748B] text-white'
      : 'bg-white border-[#CBD5E1] text-[#1E293B]';

  return (
    <span
      className={`w-10 h-10 rounded-lg border-2 font-display font-bold text-base flex items-center justify-center ${classes}`}
    >
      {letter}
    </span>
  );
};

export const SeoContentSection: React.FC<SeoContentSectionProps> = ({
  currentPage,
  colorblindMode,
  onNavigateRoute,
}) => {
  const allFaqs = [currentPage.routeFaq, ...GENERAL_FAQS];
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    setOpenFaqIndex(0);
  }, [currentPage.path]);

  const correctName = colorblindMode ? 'Orange' : 'Emerald Green';
  const presentName = colorblindMode ? 'Blue' : 'Amber Yellow';

  return (
    <div className="w-full max-w-[960px] mx-auto px-4 sm:px-6 mt-12 space-y-10">
      {/* 1. Visual How to Play & Exact Duplicate-Letter Rule */}
      <section
        aria-labelledby="how-to-play-heading"
        className="bg-white border border-[#CBD5E1] rounded-xl p-6 sm:p-8"
      >
        <h2
          id="how-to-play-heading"
          className="font-display text-xl sm:text-2xl font-bold text-[#1E293B]"
        >
          How to Play LexiGrid
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#475569] leading-relaxed max-w-[68ch]">
          Guess the hidden word in six tries. Each guess must be a valid word matching the board
          length. After submitting, tile colors reveal how close your letters are.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-5">
            <div>
              <div className="flex gap-1.5 mb-2">
                <ExampleTile letter="C" state="correct" colorblindMode={colorblindMode} />
                <ExampleTile letter="L" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="O" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="U" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="D" state="neutral" colorblindMode={colorblindMode} />
              </div>
              <p className="text-sm text-[#475569]">
                <span className="font-semibold text-[#1E293B]">{correctName} tile:</span> C is in
                the hidden word and in the exact spot.
              </p>
            </div>

            <div>
              <div className="flex gap-1.5 mb-2">
                <ExampleTile letter="P" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="L" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="A" state="present" colorblindMode={colorblindMode} />
                <ExampleTile letter="N" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="T" state="neutral" colorblindMode={colorblindMode} />
              </div>
              <p className="text-sm text-[#475569]">
                <span className="font-semibold text-[#1E293B]">{presentName} tile:</span> A is in
                the word, but in a different column.
              </p>
            </div>

            <div>
              <div className="flex gap-1.5 mb-2">
                <ExampleTile letter="S" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="T" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="O" state="absent" colorblindMode={colorblindMode} />
                <ExampleTile letter="N" state="neutral" colorblindMode={colorblindMode} />
                <ExampleTile letter="E" state="neutral" colorblindMode={colorblindMode} />
              </div>
              <p className="text-sm text-[#475569]">
                <span className="font-semibold text-[#1E293B]">Slate gray tile:</span> O does not
                appear in the hidden word.
              </p>
            </div>
          </div>

          <div className="bg-[#FAF9F6] border border-[#CBD5E1] rounded-xl p-5 flex flex-col justify-center">
            <h3 className="font-display text-base font-bold text-[#1E293B]">
              Exact Duplicate-Letter Rule
            </h3>
            <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
              Repeated letters never double-count. If the answer is{' '}
              <span className="font-semibold text-[#1E293B]">CRANE</span> (only one E) and you
              guess <span className="font-semibold text-[#1E293B]">EERIE</span>:
            </p>
            <div className="flex gap-1.5 my-3.5" aria-label="Example guess EERIE scored against CRANE">
              <ExampleTile letter="E" state="absent" colorblindMode={colorblindMode} />
              <ExampleTile letter="E" state="absent" colorblindMode={colorblindMode} />
              <ExampleTile letter="R" state="present" colorblindMode={colorblindMode} />
              <ExampleTile letter="I" state="absent" colorblindMode={colorblindMode} />
              <ExampleTile letter="E" state="correct" colorblindMode={colorblindMode} />
            </div>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              The final E matches column 5 ({correctName}), using up the only E in CRANE, so the
              first two Es turn slate gray. R turns {presentName}, and I turns gray.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Smart Strategy Tips + Collapsible FAQ Accordion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-labelledby="strategy-tips-heading"
          className="lg:col-span-5 bg-white border border-[#CBD5E1] rounded-xl p-6"
        >
          <h2
            id="strategy-tips-heading"
            className="font-display text-xl font-bold text-[#1E293B]"
          >
            Smart Strategy Tips
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm text-[#1E293B] bg-[#EEF2FF] border border-[#CBD5E1] rounded-lg px-3.5 py-2.5 leading-relaxed">
            <span className="font-semibold text-[#5B5CE6]">Mode Tip: </span>
            {currentPage.tip}
          </p>
          <ol className="mt-4 space-y-4 text-sm text-[#1E293B]">
            <li>
              <p className="font-semibold">1. Open with five distinct letters</p>
              <p className="text-[#475569] mt-1 leading-relaxed">
                Avoid repeated letters on turn one. Words like CRANE, SLATE, or AUDIO test high-value
                vowels and common consonants together.
              </p>
            </li>
            <li>
              <p className="font-semibold">2. Watch consonant blends early</p>
              <p className="text-[#475569] mt-1 leading-relaxed">
                Pairs such as CH, SH, TH, ST, and TR narrow down remaining vowel placements quickly
                across 4, 5, and 6-letter boards.
              </p>
            </li>
            <li>
              <p className="font-semibold">3. Probe before locking a rhyme trap</p>
              <p className="text-[#475569] mt-1 leading-relaxed">
                When four letters match early (such as _IGHT), use a single standard-mode turn to
                test three unused consonants at once.
              </p>
            </li>
          </ol>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="lg:col-span-7 bg-white border border-[#CBD5E1] rounded-xl p-6"
        >
          <h2 id="faq-heading" className="font-display text-xl font-bold text-[#1E293B]">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 divide-y divide-[#CBD5E1]/70">
            {allFaqs.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={`${item.question}-${idx}`} className="py-3 first:pt-1 last:pb-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1.5 text-sm sm:text-base font-semibold text-[#1E293B] hover:text-[#5B5CE6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] rounded"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#475569] transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#5B5CE6]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-sm text-[#475569] leading-relaxed pr-6">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 3. Explore Word Puzzle Modes (strictly 6 specialized routes in 2x3 desktop grid) */}
      <section aria-labelledby="explore-modes-heading">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2
            id="explore-modes-heading"
            className="font-display text-xl sm:text-2xl font-bold text-[#1E293B]"
          >
            Explore Word Puzzle Modes
          </h2>
          <button
            type="button"
            onClick={() => onNavigateRoute('/')}
            className="text-xs sm:text-sm font-semibold text-[#5B5CE6] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset to Home
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SEO_PAGES.map((page) => {
            const isCurrent = currentPage.path === page.path;
            return (
              <a
                key={page.path}
                href={page.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateRoute(page.path);
                }}
                className={`group flex flex-col justify-between border rounded-xl p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  isCurrent
                    ? 'border-[#5B5CE6] bg-[#EEF2FF]'
                    : 'bg-white border-[#CBD5E1] hover:border-[#5B5CE6] hover:bg-[#EEF2FF]/50'
                }`}
              >
                <div>
                  <h3 className="font-display text-base font-bold text-[#1E293B] group-hover:text-[#5B5CE6] transition-colors">
                    {page.cardTitle}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
                    {page.cardDescription}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#5B5CE6]">
                  Open mode
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* 4. Single Static, Non-Refreshing AdSense Placeholder Banner */}
      <aside
        aria-label="Advertisement"
        className="w-full flex flex-col items-center pt-2"
      >
        <div className="w-full max-w-[728px] min-h-[90px] bg-white border border-dashed border-[#CBD5E1] rounded-xl flex flex-col items-center justify-center px-4 py-4 text-center">
          <span className="text-[11px] font-medium text-[#475569] tracking-wide">
            Advertisement
          </span>
          <p className="text-xs text-[#64748B] mt-1">
            Static responsive banner space (728 × 90 desktop · 320 × 100 mobile)
          </p>
        </div>
      </aside>
    </div>
  );
};

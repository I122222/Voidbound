import React from 'react';
import { DIFFICULTIES } from '../game/biomes';
import type { DifficultyId, MetaProgress, RunState } from '../game/types';

interface TitleScreenProps {
  savedRun: RunState | null;
  selectedDifficulty: DifficultyId;
  meta: MetaProgress;
  onSelectDifficulty: (diff: DifficultyId) => void;
  onNewRun: () => void;
  onContinueRun: () => void;
  onOpenDeck: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
}

const DIFF_ORDER: DifficultyId[] = ['normal', 'hard', 'nightmare', 'endless'];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  savedRun,
  selectedDifficulty,
  meta,
  onSelectDifficulty,
  onNewRun,
  onContinueRun,
  onOpenDeck,
  onOpenSettings,
  onOpenHowToPlay,
}) => {
  const activeDiff = DIFFICULTIES[selectedDifficulty];

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#0b0a10] flex flex-col justify-between">
      {/* Key-Art Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src="/src/assets/images/title_backdrop_1796201413898.jpg"
          alt="Shattered obsidian canyon beneath an eclipsed moon"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-right opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a10] via-[#0b0a10]/88 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a10] via-transparent to-[#0b0a10]/55" />
      </div>

      {/* Left-third negative-space title lockup & menu */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 max-w-2xl">
        <div className="mb-4">
          <svg viewBox="0 0 88 88" className="w-14 h-14" fill="none" aria-hidden="true">
            <circle cx="44" cy="44" r="34" stroke="#c89645" strokeWidth="1.5" strokeOpacity="0.6" />
            <path
              d="M44 10L68 44L44 78L20 44L44 10Z"
              stroke="#ede8df"
              strokeWidth="2"
              fill="#12101a"
              fillOpacity="0.85"
            />
            <circle cx="44" cy="44" r="10" stroke="#c89645" strokeWidth="2.2" />
            <circle cx="48" cy="42" r="7" fill="#12101a" />
            <path d="M44 18V30M44 58V70" stroke="#c94c5a" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-[0.08em] text-[#f4efe6] uppercase text-balance">
          Voidbound
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#b8b0c2] max-w-md leading-relaxed">
          Conquer a 16-chapter dark-fantasy campaign across 4 realms and 320 floors to overthrow the Void Architect.
        </p>

        {/* Difficulty Selector */}
        <div className="mt-6 w-full max-w-sm">
          <div className="flex items-center justify-between text-xs text-[#9c93aa] mb-1.5">
            <span className="font-semibold tracking-wide">Difficulty</span>
            {meta.campaignCleared && (
              <span className="font-mono text-[#d8b16a]">
                Campaign Cleared · Endless Unlocked
              </span>
            )}
          </div>
          <div
            role="group"
            aria-label="Difficulty selection"
            className="grid grid-cols-4 gap-1 p-1 rounded border border-[#2e273c] bg-[#13101b]/95"
          >
            {DIFF_ORDER.map((id) => {
              const cfg = DIFFICULTIES[id];
              const isSelected = selectedDifficulty === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectDifficulty(id)}
                  className={`px-2 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#c89645] text-[#110e16]'
                      : 'text-[#b5adc2] hover:text-[#f2ece1]'
                  }`}
                >
                  {cfg.name}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-[#9c93aa] min-h-[2rem]">{activeDiff.tagline}</p>
        </div>

        {/* Primary Menu Actions */}
        <nav aria-label="Main menu" className="mt-5 flex flex-col items-start gap-2.5 w-full max-w-sm">
          {savedRun && (
            <button
              type="button"
              onClick={onContinueRun}
              className="w-full flex items-center justify-between px-5 py-3 rounded border border-[#c89645] bg-[#1b1724] text-[#f5ebd6] font-semibold tracking-wide hover:bg-[#251f31] transition-colors focus-visible:outline-2 focus-visible:outline-[#c89645]"
            >
              <span>Continue Run</span>
              <span className="font-mono text-xs text-[#c89645] tabular-nums">
                Ch.{savedRun.chapter} F{Math.max(1, savedRun.stats.floorReached)} · {savedRun.playerHp}/{savedRun.playerMaxHp} HP
              </span>
            </button>
          )}

          <button
            type="button"
            data-start="true"
            onClick={onNewRun}
            className={`w-full px-5 py-3.5 rounded font-semibold tracking-wide text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#f5ebd6] ${
              savedRun
                ? 'border border-[#383147] bg-[#15121d] text-[#ede8df] hover:border-[#c89645] hover:bg-[#1e1a29]'
                : 'border border-[#d8a756] bg-[#c89645] text-[#110e16] hover:bg-[#d8a756]'
            }`}
          >
            New Run · {activeDiff.name}
          </button>

          <button
            type="button"
            onClick={onOpenDeck}
            className="w-full px-5 py-2.5 rounded border border-[#2f293c] bg-[#14111c]/90 text-[#dcd4c6] font-medium text-left hover:border-[#6a5c85] hover:text-[#f5efe6] transition-colors focus-visible:outline-2 focus-visible:outline-[#c89645]"
          >
            Card Collection
          </button>

          <div className="grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={onOpenHowToPlay}
              className="px-4 py-2.5 rounded border border-[#2f293c] bg-[#14111c]/90 text-[#dcd4c6] font-medium text-left hover:border-[#6a5c85] hover:text-[#f5efe6] transition-colors focus-visible:outline-2 focus-visible:outline-[#c89645]"
            >
              How to Play
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="px-4 py-2.5 rounded border border-[#2f293c] bg-[#14111c]/90 text-[#dcd4c6] font-medium text-left hover:border-[#6a5c85] hover:text-[#f5efe6] transition-colors focus-visible:outline-2 focus-visible:outline-[#c89645]"
            >
              Settings
            </button>
          </div>
        </nav>
      </div>

      {/* Single flat bottom control hint */}
      <footer className="relative z-10 px-8 sm:px-16 lg:px-24 py-4 text-xs text-[#8f879c] tracking-wide">
        <span>Enter Start</span>
        <span className="mx-2.5" aria-hidden="true">·</span>
        <span>1–5 Play Card</span>
        <span className="mx-2.5" aria-hidden="true">·</span>
        <span>E End Turn</span>
        <span className="mx-2.5" aria-hidden="true">·</span>
        <span>Esc Pause</span>
      </footer>
    </main>
  );
};

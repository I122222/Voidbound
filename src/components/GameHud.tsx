import React from 'react';
import { BookOpen, Coins, Heart, Layers, Pause, Volume2, VolumeX } from 'lucide-react';
import { BIOMES, DIFFICULTIES, TOTAL_CAMPAIGN_CHAPTERS, getChapterConfig } from '../game/biomes';
import { getMapTotalFloors } from '../game/mapGen';
import type { GameSettings, RunState } from '../game/types';

interface GameHudProps {
  run: RunState;
  settings: GameSettings;
  onOpenDeck: () => void;
  onOpenHowToPlay: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  run,
  settings,
  onOpenDeck,
  onOpenHowToPlay,
  onToggleMute,
  onPause,
}) => {
  const hpPercent = Math.max(0, Math.min(100, (run.playerHp / run.playerMaxHp) * 100));
  const chap = getChapterConfig(run.chapter);
  const biome = BIOMES[chap.biome];
  const diff = DIFFICULTIES[run.difficulty];
  const totalFloors = getMapTotalFloors(run.map);

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-4 px-5 py-2.5 border-b border-[#262133] bg-[#100e17]/95">
      <div className="flex flex-wrap items-center gap-4 sm:gap-5">
        <span className="font-display text-sm font-bold tracking-wider uppercase text-[#d8b16a] whitespace-nowrap">
          Voidbound
        </span>

        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-[#d45563]" aria-hidden="true" />
          <span className="font-mono text-sm font-bold text-[#f2ece1] tabular-nums whitespace-nowrap">
            {run.playerHp}/{run.playerMaxHp}
          </span>
          <div className="w-20 h-2 rounded-sm bg-[#211b2a] overflow-hidden border border-[#342c42]">
            <div
              className="h-full bg-[#c94c5a] transition-[width] duration-200"
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-sm text-[#e8bf70] tabular-nums whitespace-nowrap">
          <Coins className="w-4 h-4 text-[#c89645]" aria-hidden="true" />
          <span>{run.gold}</span>
          <span className="font-sans text-xs text-[#9c93aa]">Gold</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#aba3b8] font-mono tabular-nums whitespace-nowrap">
          <span style={{ color: biome.accentColor }} className="font-sans font-semibold">
            {biome.name}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ch.{run.chapter}/{run.chapter > TOTAL_CAMPAIGN_CHAPTERS ? '∞' : TOTAL_CAMPAIGN_CHAPTERS}
          </span>
          <span aria-hidden="true">·</span>
          <span>F{Math.max(1, run.stats.floorReached)}/{totalFloors}</span>
          <span aria-hidden="true">·</span>
          <span className="font-sans text-[#9c93aa]">{diff.name}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenDeck}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#322b40] bg-[#171422] text-xs font-semibold text-[#ebe4d7] hover:border-[#c89645] transition-colors whitespace-nowrap"
        >
          <Layers className="w-3.5 h-3.5 text-[#c89645]" aria-hidden="true" />
          <span className="tabular-nums">Deck ({run.deck.length})</span>
        </button>

        <button
          type="button"
          onClick={onOpenHowToPlay}
          aria-label="How to Play"
          title="How to Play"
          tabIndex={-1}
          onMouseUp={(e) => e.currentTarget.blur()}
          className="p-2 rounded border border-[#2d2739] bg-[#161320] text-[#b7afc4] hover:text-[#f2ece1] hover:border-[#534968] transition-colors"
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={settings.muted ? 'Unmute audio' : 'Mute audio'}
          title={settings.muted ? 'Unmute [M]' : 'Mute [M]'}
          tabIndex={-1}
          onMouseUp={(e) => e.currentTarget.blur()}
          className="p-2 rounded border border-[#2d2739] bg-[#161320] text-[#b7afc4] hover:text-[#f2ece1] hover:border-[#534968] transition-colors"
        >
          {settings.muted ? (
            <VolumeX className="w-4 h-4 text-[#c94c5a]" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onPause}
          aria-label="Pause Menu"
          title="Pause [Esc / P]"
          tabIndex={-1}
          onMouseUp={(e) => e.currentTarget.blur()}
          className="p-2 rounded border border-[#2d2739] bg-[#161320] text-[#b7afc4] hover:text-[#f2ece1] hover:border-[#534968] transition-colors"
        >
          <Pause className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};

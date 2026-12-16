import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, Sparkles, X } from 'lucide-react';
import {
  ALL_CARD_IDS,
  ALL_KEYWORDS,
  CARD_CLASS_LABELS,
  CARD_RARITY_LABELS,
  filterAndSortCardDefs,
  getEffectiveCardDef,
} from '../game/cards';
import type {
  CardClass,
  CardInstance,
  CardKeyword,
  CardRarity,
  CardType,
  GameSettings,
  RunStats,
} from '../game/types';
import { CardVisual } from './CardVisual';

interface DeckViewerModalProps {
  title: string;
  subtitle: string;
  cards: CardInstance[] | null;
  onClose: () => void;
}

export const DeckViewerModal: React.FC<DeckViewerModalProps> = ({
  title,
  subtitle,
  cards,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState<CardClass | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all');
  const [rarityFilter, setRarityFilter] = useState<CardRarity | 'all'>('all');
  const [keywordFilter, setKeywordFilter] = useState<CardKeyword | 'all'>('all');
  const [sortBy, setSortBy] = useState<'cost' | 'rarity' | 'name' | 'type'>('cost');
  const [upgradePreview, setUpgradePreview] = useState(false);
  const [detailDefId, setDetailDefId] = useState<string | null>(null);

  const sourceItems = useMemo(
    () =>
      cards
        ? cards.map((c) => ({ key: c.uid, defId: c.defId, upgraded: Boolean(c.upgraded) }))
        : ALL_CARD_IDS.map((id) => ({ key: id, defId: id, upgraded: false })),
    [cards]
  );

  const filtered = useMemo(
    () =>
      filterAndSortCardDefs(sourceItems, {
        search,
        cardClass: classFilter,
        type: typeFilter,
        rarity: rarityFilter,
        keyword: keywordFilter,
        sortBy,
        upgradedPreview: upgradePreview,
      }),
    [sourceItems, search, classFilter, typeFilter, rarityFilter, keywordFilter, sortBy, upgradePreview]
  );

  const hasNeutral = useMemo(
    () => sourceItems.some((item) => getEffectiveCardDef(item.defId).cardClass === 'neutral'),
    [sourceItems]
  );
  const hasCurseOrStatus = useMemo(
    () =>
      sourceItems.some((item) => {
        const t = getEffectiveCardDef(item.defId).type;
        return t === 'curse' || t === 'status';
      }),
    [sourceItems]
  );

  const classOptions: Array<CardClass | 'all'> = hasNeutral
    ? ['all', 'blade_dancer', 'rune_warden', 'hex_weaver', 'neutral']
    : ['all', 'blade_dancer', 'rune_warden', 'hex_weaver'];

  const typeOptions: Array<CardType | 'all'> = hasCurseOrStatus
    ? ['all', 'attack', 'skill', 'power', 'curse', 'status']
    : ['all', 'attack', 'skill', 'power'];

  const hasActiveFilters =
    search.trim() !== '' ||
    classFilter !== 'all' ||
    typeFilter !== 'all' ||
    rarityFilter !== 'all' ||
    keywordFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setClassFilter('all');
    setTypeFilter('all');
    setRarityFilter('all');
    setKeywordFilter('all');
  };

  const detailBase = detailDefId ? getEffectiveCardDef(detailDefId, false) : null;
  const detailUpgraded = detailDefId ? getEffectiveCardDef(detailDefId, true) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deck-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
    >
      <div className="w-full max-w-6xl max-h-[90vh] flex flex-col rounded-lg border border-[#362f47] bg-[#110f19] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#272133]">
          <div>
            <h2 id="deck-modal-title" className="font-display text-2xl font-bold text-[#f2ece1]">
              {title}
            </h2>
            <p className="text-xs text-[#9d95ac] mt-0.5">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setUpgradePreview((prev) => !prev)}
              aria-pressed={upgradePreview}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-semibold transition-colors ${
                upgradePreview
                  ? 'border-[#5cd69a] bg-[#142a21] text-[#8ef0bf]'
                  : 'border-[#2f293d] bg-[#171422] text-[#b9b0c7] hover:border-[#5cd69a]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upgrade Preview (+)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Deck Viewer"
              className="p-2 rounded border border-[#312a40] text-[#b5adc2] hover:text-[#f2ece1] hover:border-[#c89645] transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Search, Filter & Sort Toolbar (hidden in Detail View) */}
        {!detailBase && (
          <div className="px-6 py-3 border-b border-[#241e30] bg-[#14111d] space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="w-3.5 h-3.5 text-[#8a819b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search cards or effects..."
                  aria-label="Search cards"
                  className="w-full pl-8 pr-3 py-1.5 rounded border border-[#2f293d] bg-[#0e0c14] text-xs text-[#f2ece1] placeholder-[#79708a] focus:outline-none focus:border-[#c89645]"
                />
              </div>

              <select
                aria-label="Filter by rarity"
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value as CardRarity | 'all')}
                className="px-2.5 py-1.5 rounded border border-[#2f293d] bg-[#0e0c14] text-xs text-[#dfd7e8] focus:outline-none focus:border-[#c89645]"
              >
                <option value="all">All Rarities</option>
                {(['starter', 'common', 'uncommon', 'rare', 'legendary'] as CardRarity[]).map((r) => (
                  <option key={r} value={r}>
                    {CARD_RARITY_LABELS[r]}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by keyword"
                value={keywordFilter}
                onChange={(e) => setKeywordFilter(e.target.value as CardKeyword | 'all')}
                className="px-2.5 py-1.5 rounded border border-[#2f293d] bg-[#0e0c14] text-xs text-[#dfd7e8] focus:outline-none focus:border-[#c89645]"
              >
                <option value="all">All Keywords</option>
                {ALL_KEYWORDS.map((kw) => (
                  <option key={kw} value={kw}>
                    {kw}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort cards"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'cost' | 'rarity' | 'name' | 'type')
                }
                className="px-2.5 py-1.5 rounded border border-[#2f293d] bg-[#0e0c14] text-xs text-[#dfd7e8] focus:outline-none focus:border-[#c89645]"
              >
                <option value="cost">Sort: Cost</option>
                <option value="rarity">Sort: Rarity</option>
                <option value="name">Sort: Name</option>
                <option value="type">Sort: Type</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-0.5 rounded border border-[#2b2538] bg-[#0e0c14]">
                  {classOptions.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setClassFilter(cls)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                        classFilter === cls
                          ? 'bg-[#c89645] text-[#110e16]'
                          : 'text-[#b5adc2] hover:text-[#f2ece1]'
                      }`}
                    >
                      {cls === 'all' ? 'All Classes' : CARD_CLASS_LABELS[cls]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 p-0.5 rounded border border-[#2b2538] bg-[#0e0c14]">
                  {typeOptions.map((tp) => (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => setTypeFilter(tp)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold capitalize transition-colors ${
                        typeFilter === tp
                          ? 'bg-[#363d5c] text-[#f4efe6]'
                          : 'text-[#b5adc2] hover:text-[#f2ece1]'
                      }`}
                    >
                      {tp}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-mono text-[#9c93aa]">
                <span>
                  Showing {filtered.length} of {sourceItems.length} · Click any card for upgrade details
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[#e8bf70] underline hover:text-[#f8e4b8]"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Body: Card Detail View or Filtered Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {detailBase && detailUpgraded ? (
            <div className="max-w-3xl mx-auto">
              <button
                type="button"
                onClick={() => setDetailDefId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d4a554] hover:text-[#f5d590] mb-5"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Collection</span>
              </button>

              <div className="rounded-lg border border-[#362f47] bg-[#161321] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#272133] pb-4">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#f4efe6]">
                      {detailBase.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs font-mono">
                      <span className="text-[#c89645] uppercase">
                        {CARD_CLASS_LABELS[detailBase.cardClass]}
                      </span>
                      <span aria-hidden="true" className="text-[#5e5670]">·</span>
                      <span
                        className={`uppercase ${
                          detailBase.rarity === 'legendary'
                            ? 'text-[#ff8f70]'
                            : detailBase.rarity === 'rare'
                              ? 'text-[#eab85b]'
                              : 'text-[#8fc2f2]'
                        }`}
                      >
                        {CARD_RARITY_LABELS[detailBase.rarity]}
                      </span>
                      <span aria-hidden="true" className="text-[#5e5670]">·</span>
                      <span className="text-[#b5adc2] uppercase">{detailBase.type}</span>
                      <span aria-hidden="true" className="text-[#5e5670]">·</span>
                      <span className="text-[#8b829c] uppercase">
                        SFX: {detailBase.soundCategory.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {detailBase.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2 py-0.5 rounded border border-[#322b42] bg-[#110f19] text-[11px] font-mono text-[#d0c7de]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                  <div className="flex flex-col items-center p-4 rounded border border-[#2a2438] bg-[#110f19]">
                    <div className="font-mono text-xs uppercase tracking-wider text-[#9c93aa] mb-3">
                      Base Card ({detailBase.cost} Energy)
                    </div>
                    <CardVisual def={detailBase} playable={true} />
                    <p className="mt-3 text-xs text-center text-[#cbc3d6]">
                      {detailBase.description}
                    </p>
                  </div>

                  <div className="flex flex-col items-center p-4 rounded border border-[#2f5443] bg-[#101a16]">
                    <div className="font-mono text-xs uppercase tracking-wider text-[#7be2ad] mb-3">
                      Upgraded (+) ({detailUpgraded.cost} Energy)
                    </div>
                    <CardVisual def={detailUpgraded} upgraded={true} playable={true} />
                    <p className="mt-3 text-xs text-center text-[#bff2d8]">
                      {detailUpgraded.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-[#8a8299]">No cards match your current filters.</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 px-4 py-1.5 rounded border border-[#c89645] text-xs font-semibold text-[#e8bf70] hover:bg-[#1b1724]"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-4">
              {filtered.map((item) => (
                <CardVisual
                  key={item.key}
                  def={item.def}
                  upgraded={item.isUpgraded}
                  playable={true}
                  compact
                  onClick={() => setDetailDefId(item.def.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const HowToPlayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-lg border border-[#362f47] bg-[#110f19] shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#272133]">
          <h2 id="howto-title" className="font-display text-2xl font-bold text-[#f2ece1]">
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close How to Play"
            className="p-2 rounded border border-[#312a40] text-[#b5adc2] hover:text-[#f2ece1] hover:border-[#c89645]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto text-sm text-[#cdc5d8] leading-relaxed">
          <div>
            <h3 className="font-display text-base font-semibold text-[#e6c27a] mb-1">
              16-Chapter Campaign &amp; Difficulty Modes
            </h3>
            <p>
              Ascend through <strong>16 chapters</strong> across <strong>4 biomes</strong> (Void Caverns,
              Ash Wastes, Frozen Ruins, Blood Temples), each spanning <strong>20 branching floors</strong>{' '}
              culminating in a 3-phase Chapter Boss. Defeating Chapter 16 unlocks{' '}
              <strong>Endless Mode</strong> past Chapter 17.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-[#e6c27a] mb-1">
              Enemy Tactics &amp; Boss Phases
            </h3>
            <p>
              Foes telegraph their next action above their silhouette—watch for{' '}
              <strong>Charging</strong> turns before massive blows, <strong>Summons</strong>,{' '}
              <strong>Healing</strong>, and passive traits like <strong>Echo Spite</strong> (punishes
              repeating the same card name twice in a turn). Chapter Bosses shift into deadlier{' '}
              Phase 2 and Phase 3 patterns at 66% and 33% HP.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-[#e6c27a] mb-1">
              Status Effects
            </h3>
            <ul className="space-y-1 text-xs sm:text-sm">
              <li>
                <strong className="text-[#5cd69a]">Poison:</strong> Deals damage ignoring Block at turn start, decays by 1.
              </li>
              <li>
                <strong className="text-[#f08c4f]">Burn:</strong> Deals fire damage at round end (hits Block first), then halves.
              </li>
              <li>
                <strong className="text-[#9aa8e8]">Weakness:</strong> Reduces Attack damage dealt by 25%.
              </li>
              <li>
                <strong className="text-[#e5737e]">Vulnerable:</strong> Increases Attack damage taken by 50%.
              </li>
              <li>
                <strong className="text-[#9ecae0]">Frail:</strong> Reduces Block gained from cards by 25%.
              </li>
              <li>
                <strong className="text-[#d9a86c]">Thorns &amp; Fury:</strong> Thorns reflects damage on Attack hits; Fury adds flat Attack damage.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  settings: GameSettings;
  hasSavedRun: boolean;
  onUpdate: (next: GameSettings) => void;
  onClearSave: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  hasSavedRun,
  onUpdate,
  onClearSave,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-[#362f47] bg-[#110f19] shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#272133]">
          <h2 id="settings-title" className="font-display text-2xl font-bold text-[#f2ece1]">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="p-2 rounded border border-[#312a40] text-[#b5adc2] hover:text-[#f2ece1] hover:border-[#c89645]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <label htmlFor="mute-toggle" className="text-sm font-medium text-[#e4ddd0]">
              Mute Sound Effects
            </label>
            <input
              id="mute-toggle"
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => onUpdate({ ...settings, muted: e.target.checked })}
              className="w-4 h-4 accent-[#c89645]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="volume-slider" className="font-medium text-[#e4ddd0]">
                Audio Volume
              </label>
              <span className="font-mono text-xs text-[#a99fb8] tabular-nums">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              id="volume-slider"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) => onUpdate({ ...settings, volume: Number(e.target.value) })}
              className="w-full accent-[#c89645]"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label htmlFor="motion-toggle" className="text-sm font-medium text-[#e4ddd0] block">
                Reduced effects
              </label>
              <span className="text-[11px] text-[#8f86a1]">
                Reduces screen shake and combat particle intensity.
              </span>
            </div>
            <input
              id="motion-toggle"
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => onUpdate({ ...settings, reducedMotion: e.target.checked })}
              className="w-4 h-4 accent-[#c89645]"
            />
          </div>

          {hasSavedRun && (
            <div className="pt-3 border-t border-[#262033]">
              <button
                type="button"
                onClick={onClearSave}
                className="w-full px-4 py-2.5 rounded border border-[#6b2a34] bg-[#241216] text-xs font-semibold text-[#f0a5ad] hover:bg-[#32181e] transition-colors"
              >
                Erase Saved Run Progress
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface OutcomeModalProps {
  mode: 'paused' | 'victory' | 'defeat';
  stats: RunStats;
  deckSize: number;
  onResume?: () => void;
  onEnterEndless?: () => void;
  onNewRun: () => void;
  onReturnTitle: () => void;
  onOpenSettings?: () => void;
}

export const OutcomeModal: React.FC<OutcomeModalProps> = ({
  mode,
  stats,
  deckSize,
  onResume,
  onEnterEndless,
  onNewRun,
  onReturnTitle,
  onOpenSettings,
}) => {
  const title =
    mode === 'paused'
      ? 'Run Paused'
      : mode === 'victory'
        ? 'The Void Architect Falls'
        : 'Claimed by the Void';

  const subtitle =
    mode === 'paused'
      ? 'Your campaign progress is saved automatically.'
      : mode === 'victory'
        ? 'You conquered all 16 chapters! Endless Mode and higher Torment scaling are now unlocked.'
        : 'Your vessel failed inside the chasm. Adjust your path and try again.';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-[#3a314a] bg-[#120f1a] p-7 shadow-2xl text-center">
        <h2
          id="outcome-title"
          className={`font-display text-3xl font-bold ${
            mode === 'victory'
              ? 'text-[#e8bf70]'
              : mode === 'defeat'
                ? 'text-[#e06a77]'
                : 'text-[#f2ece1]'
          }`}
        >
          {title}
        </h2>
        <p className="text-sm text-[#aba3b8] mt-2">{subtitle}</p>

        <div className="mt-6 grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded border border-[#2a2338] bg-[#171321]">
            <div className="font-mono text-lg font-bold text-[#f2ece1] tabular-nums">
              Ch.{stats.chapterReached} F{stats.floorReached}
            </div>
            <div className="text-[11px] text-[#8d849c]">Progress</div>
          </div>
          <div className="p-3 rounded border border-[#2a2338] bg-[#171321]">
            <div className="font-mono text-lg font-bold text-[#f2ece1] tabular-nums">
              {stats.combatsWon}
            </div>
            <div className="text-[11px] text-[#8d849c]">Battles Won</div>
          </div>
          <div className="p-3 rounded border border-[#2a2338] bg-[#171321]">
            <div className="font-mono text-lg font-bold text-[#f2ece1] tabular-nums">
              {mode === 'paused' ? deckSize : stats.damageDealt}
            </div>
            <div className="text-[11px] text-[#8d849c]">
              {mode === 'paused' ? 'Deck Cards' : 'Damage Dealt'}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {mode === 'paused' && onResume && (
            <button
              type="button"
              onClick={onResume}
              className="w-full px-5 py-3 rounded border border-[#d8a756] bg-[#c89645] text-[#110e16] font-semibold text-sm hover:bg-[#d8a756] transition-colors"
            >
              Resume Run
            </button>
          )}

          {mode === 'victory' && onEnterEndless && (
            <button
              type="button"
              onClick={onEnterEndless}
              className="w-full px-5 py-3 rounded border border-[#d8a756] bg-[#c89645] text-[#110e16] font-semibold text-sm hover:bg-[#d8a756] transition-colors"
            >
              Continue into Endless Mode (Ch. 17+)
            </button>
          )}

          {mode !== 'paused' && (
            <button
              type="button"
              data-start="true"
              onClick={onNewRun}
              className={`w-full px-5 py-3 rounded font-semibold text-sm transition-colors ${
                mode === 'victory' && onEnterEndless
                  ? 'border border-[#342c44] bg-[#171422] text-[#dfd7c8] hover:border-[#c89645]'
                  : 'border border-[#d8a756] bg-[#c89645] text-[#110e16] hover:bg-[#d8a756]'
              }`}
            >
              {mode === 'victory' ? 'Start New Run' : 'Try Again'}
            </button>
          )}

          {mode === 'paused' && onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full px-5 py-2.5 rounded border border-[#342c44] bg-[#171422] text-[#dfd7c8] text-sm font-medium hover:border-[#c89645] transition-colors"
            >
              Settings
            </button>
          )}

          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full px-5 py-2.5 rounded border border-[#342c44] bg-[#171422] text-[#cfc6d9] text-sm font-medium hover:border-[#6a5c85] hover:text-[#f2ece1] transition-colors"
          >
            Return to Title
          </button>
        </div>
      </div>
    </div>
  );
};

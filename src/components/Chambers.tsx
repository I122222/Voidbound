import React, { useState } from 'react';
import {
  ArrowUpCircle,
  Coins,
  Compass,
  Crown,
  Eye,
  Flame,
  Gem,
  Heart,
  Shield,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Trash2,
} from 'lucide-react';
import { BIOMES, DIFFICULTIES, getChapterConfig } from '../game/biomes';
import { CARD_CLASS_LABELS, getEffectiveCardDef } from '../game/cards';
import { ENEMY_ARCHETYPES } from '../game/enemies';
import { getEventDef } from '../game/events';
import type { ActiveChamber, RunState } from '../game/types';

interface ShopViewProps {
  run: RunState;
  chamber: Extract<ActiveChamber, { kind: 'shop' }>;
  onBuy: (itemId: string, purgeCardUid?: string) => void;
  onLeave: () => void;
}

export const ShopView: React.FC<ShopViewProps> = ({ run, chamber, onBuy, onLeave }) => {
  const [purgingItemId, setPurgingItemId] = useState<string | null>(null);
  const isMerchant = Boolean(chamber.isMerchant);

  return (
    <section
      aria-label={isMerchant ? 'Wandering Merchant' : 'Reliquary Shop'}
      className="flex-1 flex flex-col items-center justify-center px-6 py-6 overflow-y-auto bg-[radial-gradient(ellipse_at_top,_#1e1928_0%,_#0b0a10_72%)]"
    >
      <div className="w-full max-w-4xl rounded-lg border border-[#332c42] bg-[#13101c] p-6 sm:p-7 shadow-2xl">
        {chamber.notice && (
          <div className="mb-4 px-3.5 py-2 rounded border border-[#483566] bg-[#1a1426] text-xs text-[#d6c2f5]">
            {chamber.notice}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262033] pb-4">
          <div className="flex items-center gap-3">
            {isMerchant ? (
              <ShoppingBag className="w-6 h-6 text-[#c99e6b]" aria-hidden="true" />
            ) : (
              <Store className="w-6 h-6 text-[#d4a554]" aria-hidden="true" />
            )}
            <div>
              <h2 className="font-display text-2xl font-bold text-[#f2ece1]">
                {isMerchant ? 'Wandering Merchant' : 'Reliquary Shop'}
              </h2>
              <p className="text-xs text-[#9c93aa]">
                {isMerchant
                  ? 'A traveling broker with curated bargains and quick card removal.'
                  : 'Rare cards, tactical blessings, and memory severance. One item is steeply discounted.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-base font-bold text-[#e8bf70] tabular-nums">
            <Coins className="w-4 h-4 text-[#c89645]" aria-hidden="true" />
            <span>{run.gold} Gold</span>
          </div>
        </div>

        {purgingItemId ? (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold text-[#f0e9dc]">
                Choose a card to permanently remove
              </h3>
              <button
                type="button"
                onClick={() => setPurgingItemId(null)}
                className="text-xs text-[#a99fb8] underline hover:text-[#f2ece1]"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {run.deck.map((inst) => {
                const def = getEffectiveCardDef(inst.defId, Boolean(inst.upgraded));
                return (
                  <button
                    key={inst.uid}
                    type="button"
                    onClick={() => {
                      onBuy(purgingItemId, inst.uid);
                      setPurgingItemId(null);
                    }}
                    className="p-3 rounded border border-[#352e45] bg-[#181422] text-left hover:border-[#c94c5a] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-display text-sm font-semibold ${
                          inst.upgraded ? 'text-[#7bf0b5]' : 'text-[#f2ece1]'
                        }`}
                      >
                        {def.name}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-[#9c93aa]">{def.rarity}</span>
                    </div>
                    <div className="text-xs text-[#9c93aa] mt-0.5">{def.description}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {chamber.items.map((item) => {
              const canAfford = !item.sold && run.gold >= item.cost;
              const purgeBlocked = item.kind === 'purge' && run.deck.length <= 5;
              const disabled = item.sold || !canAfford || purgeBlocked;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (item.kind === 'purge') {
                      setPurgingItemId(item.id);
                    } else {
                      onBuy(item.id);
                    }
                  }}
                  className={`flex items-center justify-between gap-4 p-4 rounded border text-left transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                    item.discounted && !item.sold
                      ? 'border-[#38756c] bg-[#131e21] hover:border-[#59d6cb]'
                      : 'border-[#2f283d] bg-[#171321] hover:border-[#c89645]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-display text-base font-semibold text-[#f2ece1]">
                      {item.kind === 'heal' && <Heart className="w-4 h-4 text-[#d45563]" aria-hidden="true" />}
                      {item.kind === 'purge' && <Trash2 className="w-4 h-4 text-[#a99fb8]" aria-hidden="true" />}
                      {item.kind === 'blessing' && <Sparkles className="w-4 h-4 text-[#73d9a8]" aria-hidden="true" />}
                      <span>{item.label}</span>
                      {item.cardClass && (
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9d94b0]">
                          {CARD_CLASS_LABELS[item.cardClass]}
                        </span>
                      )}
                      {item.rarity && (
                        <span
                          className={`font-mono text-[10px] uppercase tracking-wider ${
                            item.rarity === 'legendary'
                              ? 'text-[#ff8f70]'
                              : item.rarity === 'uncommon' || item.rarity === 'rare'
                                ? 'text-[#75b9f0]'
                                : 'text-[#9c93aa]'
                          }`}
                        >
                          {item.rarity}
                        </span>
                      )}
                      {item.discounted && !item.sold && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#59d6cb]">
                          <Tag className="w-3 h-3" aria-hidden="true" />
                          Bargain
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#aba3b8] mt-1">{item.description}</p>
                    {purgeBlocked && (
                      <p className="text-[11px] text-[#c97a7e] mt-1">Minimum deck size (5) reached.</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    {item.originalCost && !item.sold && (
                      <div className="font-mono text-[11px] text-[#7c748c] line-through tabular-nums">
                        {item.originalCost}g
                      </div>
                    )}
                    <span
                      className={`font-mono text-sm font-bold tabular-nums ${
                        item.discounted && !item.sold ? 'text-[#59d6cb]' : 'text-[#e8bf70]'
                      }`}
                    >
                      {item.sold ? 'Sold' : `${item.cost}g`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onLeave}
            className="px-5 py-2.5 rounded border border-[#c89645] bg-[#c89645] text-[#110e16] text-sm font-semibold hover:bg-[#d8a756] transition-colors"
          >
            Return to Map
          </button>
        </div>
      </div>
    </section>
  );
};

interface RestViewProps {
  run: RunState;
  chamber: Extract<ActiveChamber, { kind: 'rest' }>;
  onRestAction: (action: 'heal' | 'empower' | 'ward' | 'upgrade', cardUid?: string) => void;
  onLeave: () => void;
}

export const RestView: React.FC<RestViewProps> = ({ run, chamber, onRestAction, onLeave }) => {
  const [upgrading, setUpgrading] = useState(false);
  const diff = DIFFICULTIES[run.difficulty];
  const healAmount = Math.max(8, Math.round(run.playerMaxHp * diff.restHealRatio));
  const upgradableCards = run.deck.filter((c) => !c.upgraded);

  return (
    <section
      aria-label="Ember Shrine"
      className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto bg-[radial-gradient(ellipse_at_top,_#241918_0%,_#0b0a10_72%)]"
    >
      <div className="w-full max-w-3xl rounded-lg border border-[#3d2e33] bg-[#14101a] p-6 sm:p-8 shadow-2xl text-center">
        <div className="mx-auto w-12 h-12 rounded-full border border-[#c87d45] bg-[#241612] flex items-center justify-center mb-4">
          <Flame className="w-6 h-6 text-[#f0944d]" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#f2ece1]">Ember Shrine</h2>
        <p className="text-sm text-[#aba3b8] mt-2">
          A sheltered brazier burns faintly in the dark. Recovery is scarce—choose how to prepare for the road ahead.
        </p>

        {!chamber.done ? (
          upgrading ? (
            <div className="mt-6 text-left">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-semibold text-[#f0e9dc]">
                  Select a card to refine (+Upgrade)
                </h3>
                <button
                  type="button"
                  onClick={() => setUpgrading(false)}
                  className="text-xs text-[#a99fb8] underline hover:text-[#f2ece1]"
                >
                  Back
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {upgradableCards.map((inst) => {
                  const base = getEffectiveCardDef(inst.defId, false);
                  const plus = getEffectiveCardDef(inst.defId, true);
                  return (
                    <button
                      key={inst.uid}
                      type="button"
                      onClick={() => {
                        onRestAction('upgrade', inst.uid);
                        setUpgrading(false);
                      }}
                      className="p-3 rounded border border-[#35403a] bg-[#141a18] text-left hover:border-[#6fe0a8] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-[#f2ece1]">
                          {base.name} <span className="text-[#6fe0a8]">→ {plus.name}</span>
                        </span>
                        <span className="font-mono text-[11px] text-[#cbb382]">
                          {base.cost !== plus.cost ? `${base.cost}→${plus.cost}E` : `${base.cost}E`}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#9c93aa] mt-1">{base.description}</div>
                      <div className="text-[11px] text-[#7be2ad] mt-0.5">+ {plus.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => onRestAction('heal')}
                className="p-4 rounded border border-[#3a4a3d] bg-[#131d17] text-left hover:border-[#5cd69a] transition-colors"
              >
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#dff5e8]">
                  <Heart className="w-4 h-4 text-[#5cd69a]" aria-hidden="true" />
                  <span>Rest by the Flame</span>
                </div>
                <p className="text-xs text-[#9dc4ad] mt-1.5">
                  Restore {healAmount} HP (up to {run.playerMaxHp}).
                </p>
              </button>

              <button
                type="button"
                disabled={upgradableCards.length === 0}
                onClick={() => setUpgrading(true)}
                className="p-4 rounded border border-[#344f44] bg-[#121e1a] text-left hover:border-[#7be2ad] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#dff9ec]">
                  <ArrowUpCircle className="w-4 h-4 text-[#7be2ad]" aria-hidden="true" />
                  <span>Refine Card (+)</span>
                </div>
                <p className="text-xs text-[#9dc4b1] mt-1.5">
                  {upgradableCards.length > 0
                    ? `Permanently upgrade 1 of ${upgradableCards.length} deck cards.`
                    : 'All cards in your deck are already upgraded.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onRestAction('empower')}
                className="p-4 rounded border border-[#4a392d] bg-[#1e1713] text-left hover:border-[#e0a253] transition-colors"
              >
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#f7e7cf]">
                  <Sparkles className="w-4 h-4 text-[#e0a253]" aria-hidden="true" />
                  <span>Temper Vessel</span>
                </div>
                <p className="text-xs text-[#cbb08c] mt-1.5">
                  Gain +5 Max HP and restore 5 HP immediately.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onRestAction('ward')}
                className="p-4 rounded border border-[#313e57] bg-[#131824] text-left hover:border-[#7fb0e6] transition-colors"
              >
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#dce8f7]">
                  <Shield className="w-4 h-4 text-[#7fb0e6]" aria-hidden="true" />
                  <span>Forge Ember Ward</span>
                </div>
                <p className="text-xs text-[#9cb4d4] mt-1.5">
                  Begin your next combat with +10 Block and +1 Fury.
                </p>
              </button>
            </div>
          )
        ) : (
          <div className="mt-6">
            <p className="text-sm text-[#e6d7bd] mb-6">{chamber.message}</p>
            <button
              type="button"
              onClick={onLeave}
              className="px-6 py-2.5 rounded border border-[#c89645] bg-[#c89645] text-[#110e16] text-sm font-semibold hover:bg-[#d8a756] transition-colors"
            >
              Continue Descent
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

interface EventViewProps {
  run: RunState;
  chamber: Extract<ActiveChamber, { kind: 'event' }>;
  onChoose: (choiceId: string, purgeCardUid?: string) => void;
  onLeave: () => void;
}

export const EventView: React.FC<EventViewProps> = ({ run, chamber, onChoose, onLeave }) => {
  const ev = getEventDef(chamber.eventId);
  const [removingChoiceId, setRemovingChoiceId] = useState<string | null>(null);

  return (
    <section
      aria-label="Void Anomaly"
      className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto bg-[radial-gradient(ellipse_at_top,_#171b2d_0%,_#0b0a10_72%)]"
    >
      <div className="w-full max-w-xl rounded-lg border border-[#2f354d] bg-[#12121f] p-6 sm:p-8 shadow-2xl">
        {chamber.notice && (
          <div className="mb-4 px-3.5 py-2 rounded border border-[#483566] bg-[#1a1426] text-xs text-[#d6c2f5]">
            {chamber.notice}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <Eye className="w-6 h-6 text-[#8ca0eb]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#f2ece1]">{ev.title}</h2>
          </div>
          {ev.dangerous && (
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#eb6e7f]">
              Perilous
            </span>
          )}
        </div>
        <p className="text-sm text-[#bdb5cc] leading-relaxed">{ev.body}</p>

        {removingChoiceId && !chamber.resolvedText ? (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-semibold text-[#f0e9dc]">
                Choose a card to permanently remove
              </h3>
              <button
                type="button"
                onClick={() => setRemovingChoiceId(null)}
                className="text-xs text-[#a99fb8] underline hover:text-[#f2ece1]"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {run.deck.map((inst) => {
                const def = getEffectiveCardDef(inst.defId, Boolean(inst.upgraded));
                return (
                  <button
                    key={inst.uid}
                    type="button"
                    onClick={() => {
                      onChoose(removingChoiceId, inst.uid);
                      setRemovingChoiceId(null);
                    }}
                    className="p-3 rounded border border-[#352e45] bg-[#181422] text-left hover:border-[#c94c5a] transition-colors"
                  >
                    <div
                      className={`font-display text-sm font-semibold ${
                        inst.upgraded ? 'text-[#7bf0b5]' : 'text-[#f2ece1]'
                      }`}
                    >
                      {def.name}
                    </div>
                    <div className="text-xs text-[#9c93aa] mt-0.5">{def.description}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : !chamber.resolvedText ? (
          <div className="mt-6 flex flex-col gap-3">
            {ev.choices.map((choice) => {
              const cannotPayGold =
                choice.goldDelta && choice.goldDelta < 0 && run.gold < Math.abs(choice.goldDelta);
              const cannotRemove = choice.chooseRemoveCard && run.deck.length <= 5;
              const disabled = Boolean(cannotPayGold || cannotRemove);

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (choice.chooseRemoveCard) {
                      setRemovingChoiceId(choice.id);
                    } else {
                      onChoose(choice.id);
                    }
                  }}
                  className="p-4 rounded border border-[#32364f] bg-[#171828] text-left hover:border-[#8ca0eb] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  <div className="font-semibold text-sm text-[#f2ece1]">{choice.label}</div>
                  <div className="text-xs text-[#9fa8c9] mt-0.5">{choice.detail}</div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-6">
            <p className="text-sm text-[#d4dcf7] p-4 rounded border border-[#2f354d] bg-[#171828] mb-6">
              {chamber.resolvedText}
            </p>
            <button
              type="button"
              onClick={onLeave}
              className="px-6 py-2.5 rounded border border-[#c89645] bg-[#c89645] text-[#110e16] text-sm font-semibold hover:bg-[#d8a756] transition-colors"
            >
              Return to Map
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

interface TreasureViewProps {
  chamber: Extract<ActiveChamber, { kind: 'treasure' }>;
  onClaim: (optionId: string) => void;
  onLeave: () => void;
}

export const TreasureView: React.FC<TreasureViewProps> = ({ chamber, onClaim, onLeave }) => {
  return (
    <section
      aria-label="Vault Chest"
      className="flex-1 flex flex-col items-center justify-center px-6 py-8 bg-[radial-gradient(ellipse_at_top,_#122426_0%,_#0b0a10_72%)]"
    >
      <div className="w-full max-w-2xl rounded-lg border border-[#275252] bg-[#10181b] p-6 sm:p-8 shadow-2xl">
        {chamber.notice && (
          <div className="mb-4 px-3.5 py-2 rounded border border-[#483566] bg-[#1a1426] text-xs text-[#d6c2f5]">
            {chamber.notice}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <Gem className="w-6 h-6 text-[#59d6cb]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#f2ece1]">Vault Chest</h2>
              <p className="text-xs text-[#9cbab8]">
                Ancient seals yield under your hand. Select one deeper relic from the coffer.
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#e8bf70] tabular-nums">
            <Coins className="w-4 h-4 text-[#c89645]" aria-hidden="true" />
            <span>+{chamber.baseGold} Gold Claimed</span>
          </div>
        </div>

        {!chamber.claimedText ? (
          <div className="mt-6 grid grid-cols-1 gap-3">
            {chamber.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onClaim(opt.id)}
                className="p-4 rounded border border-[#284a4c] bg-[#132024] text-left hover:border-[#59d6cb] transition-colors"
              >
                <div className="font-display text-base font-semibold text-[#e6faf8]">
                  {opt.label}
                </div>
                <div className="text-xs text-[#9ec4c2] mt-1">{opt.description}</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <p className="text-sm text-[#d9f7f4] p-4 rounded border border-[#284a4c] bg-[#132024] mb-6">
              {chamber.claimedText}
            </p>
            <button
              type="button"
              onClick={onLeave}
              className="px-6 py-2.5 rounded border border-[#c89645] bg-[#c89645] text-[#110e16] text-sm font-semibold hover:bg-[#d8a756] transition-colors"
            >
              Return to Map
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

interface ChapterClearViewProps {
  clearedChapter: number;
  healedHp: number;
  goldBonus: number;
  maxHpBonus: number;
  onAdvance: () => void;
}

export const ChapterClearView: React.FC<ChapterClearViewProps> = ({
  clearedChapter,
  healedHp,
  goldBonus,
  maxHpBonus,
  onAdvance,
}) => {
  const nextChap = getChapterConfig(clearedChapter + 1);
  const nextBiome = BIOMES[nextChap.biome];
  const nextBoss = ENEMY_ARCHETYPES[nextChap.bossId];
  const prevBiome = BIOMES[getChapterConfig(clearedChapter).biome];
  const enteringNewBiome = prevBiome.id !== nextBiome.id;

  return (
    <section
      aria-label="Chapter Cleared"
      style={{ background: nextBiome.bgGradient }}
      className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-lg border border-[#3a314a] bg-[#120f1a]/95 p-7 sm:p-8 shadow-2xl text-center">
        <div className="mx-auto w-12 h-12 rounded-full border border-[#c89645] bg-[#211b2a] flex items-center justify-center mb-4">
          <Compass className="w-6 h-6 text-[#e8bf70]" aria-hidden="true" />
        </div>
        <div className="font-mono text-xs uppercase tracking-widest text-[#d4a554]">
          Chapter {clearedChapter} Complete
        </div>
        <h2 className="font-display text-3xl font-bold text-[#f2ece1] mt-1">
          Descending to Chapter {nextChap.chapter}
        </h2>

        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded border border-[#2a2338] bg-[#171321]">
            <div className="font-mono text-base font-bold text-[#e8bf70] tabular-nums">
              +{goldBonus}g
            </div>
            <div className="text-[11px] text-[#9c93aa]">Chapter Bounty</div>
          </div>
          <div className="p-3 rounded border border-[#2a2338] bg-[#171321]">
            <div className="font-mono text-base font-bold text-[#75d9a4] tabular-nums">
              +{maxHpBonus}
            </div>
            <div className="text-[11px] text-[#9c93aa]">Max HP Gained</div>
          </div>
          <div className="p-3 rounded border border-[#2a2338] bg-[#171321]">
            <div className="font-mono text-base font-bold text-[#89c4f4] tabular-nums">
              {healedHp > 0 ? `+${healedHp}` : '0'}
            </div>
            <div className="text-[11px] text-[#9c93aa]">HP Recovered</div>
          </div>
        </div>

        <div className="mt-4 p-4 rounded border border-[#2f2840] bg-[#161220] text-left">
          <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase tracking-wider">
            <span style={{ color: nextBiome.accentColor }}>
              {enteringNewBiome ? `New Biome: ${nextBiome.name}` : `Biome: ${nextBiome.name}`}
            </span>
            {enteringNewBiome && (
              <span className="text-[#59d6cb]">New Foes Unlocked</span>
            )}
          </div>
          <div className="font-display text-base font-bold text-[#f2ece1] mt-1">
            {nextChap.title}
          </div>
          <p className="text-xs text-[#aba3b8] mt-1">
            <strong className="text-[#dfd7e8]">{nextBiome.mechanicTitle}:</strong>{' '}
            {nextBiome.mechanicSummary}
          </p>
          {nextBoss && (
            <div className="mt-2 pt-2 border-t border-[#262033] flex items-center gap-2 text-xs text-[#e69ca7]">
              <Crown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                Chapter {nextChap.chapter} Boss: <strong>{nextBoss.name}</strong> ({nextBoss.subtitle})
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onAdvance}
          className="mt-6 px-6 py-3 rounded border border-[#d8a756] bg-[#c89645] text-[#110e16] text-sm font-semibold hover:bg-[#d8a756] transition-colors"
        >
          Enter Chapter {nextChap.chapter}
        </button>
      </div>
    </section>
  );
};

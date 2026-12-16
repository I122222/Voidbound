import { useCallback, useEffect, useRef, useState } from 'react';
import { ChapterClearView, EventView, RestView, ShopView, TreasureView } from './components/Chambers';
import { CombatArena, type CombatFxBatch } from './components/CombatArena';
import { GameHud } from './components/GameHud';
import { MapView } from './components/MapView';
import {
  DeckViewerModal,
  HowToPlayModal,
  OutcomeModal,
  SettingsModal,
} from './components/Modals';
import { TitleScreen } from './components/TitleScreen';
import {
  advanceToNextChapter,
  applyEventChoice,
  applyRestAction,
  applyShopPurchase,
  applyTreasureChoice,
  claimCombatReward,
  createNewRun,
  endPlayerTurn,
  enterEndlessAfterCampaign,
  leaveNonCombatChamber,
  playCardInCombat,
  startNodeChamber,
} from './game/engine';
import { ALL_CARD_IDS } from './game/cards';
import { soundEngine } from './game/sound';
import {
  clearRunState,
  loadMetaProgress,
  loadRunState,
  loadSettings,
  saveMetaProgress,
  saveRunState,
  saveSettings,
} from './game/storage';
import type {
  CardInstance,
  CardSoundCategory,
  CombatVfxEvent,
  DifficultyId,
  FloatingNumber,
  GameSettings,
  MetaProgress,
  RunState,
} from './game/types';

type ScreenMode = 'title' | 'playing' | 'paused' | 'gameover';

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [meta, setMeta] = useState<MetaProgress>(() => loadMetaProgress());
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyId>('normal');
  const [savedRun, setSavedRun] = useState<RunState | null>(() => loadRunState());
  const [run, setRun] = useState<RunState | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return createNewRun('normal');
    }
    return null;
  });
  const [paused, setPaused] = useState(false);

  const [deckModal, setDeckModal] = useState<{
    title: string;
    subtitle: string;
    cards: CardInstance[] | null;
  } | null>(null);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [combatFxBatch, setCombatFxBatch] = useState<CombatFxBatch | null>(null);
  const fxCounterRef = useRef(0);
  const timeoutsRef = useRef<number[]>([]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    soundEngine.setSettings(settings);
    saveSettings(settings);
    document.body.dataset.reducedEffects = String(settings.reducedMotion);
  }, [settings]);

  useEffect(() => {
    saveMetaProgress(meta);
  }, [meta]);

  useEffect(() => {
    if (run) {
      saveRunState(run);
      if (run.outcome === 'active') {
        setSavedRun(run);
      } else {
        setSavedRun(null);
        if (run.outcome === 'victory') {
          setMeta((prev) => ({
            ...prev,
            campaignCleared: true,
            highestChapter: Math.max(prev.highestChapter, run.chapter),
            unlockedTorment: prev.unlockedTorment + 1,
            totalVictories: prev.totalVictories + 1,
          }));
        } else {
          setMeta((prev) => ({
            ...prev,
            highestChapter: Math.max(prev.highestChapter, run.chapter),
          }));
        }
      }
    }
  }, [run]);

  const screenState: ScreenMode = !run
    ? 'title'
    : run.outcome !== 'active'
      ? 'gameover'
      : paused
        ? 'paused'
        : 'playing';

  useEffect(() => {
    document.body.dataset.state = screenState;
  }, [screenState]);

  const triggerCombatFeedback = useCallback(
    (
      popups: FloatingNumber[],
      vfxEvents: CombatVfxEvent[],
      heavyImpact: boolean,
      cue: 'slash' | 'block' | 'spell' | 'heal' | 'victory' | 'defeat' | 'none',
      cardSoundCategory?: CardSoundCategory
    ) => {
      fxCounterRef.current += 1;
      setCombatFxBatch({
        id: `fx_${fxCounterRef.current}_${Date.now()}`,
        events: vfxEvents,
        popups,
        heavyImpact,
      });

      // Contextual Web Audio cues aligned to action visuals
      let playedSpecificAudio = false;
      for (const ev of vfxEvents) {
        if (ev.kind === 'player_card') {
          if (cardSoundCategory) {
            soundEngine.playCardCategory(cardSoundCategory);
            playedSpecificAudio = true;
          } else if (ev.style === 'hex_cinder' || ev.style === 'hex_storm') {
            soundEngine.playFireBurst();
            playedSpecificAudio = true;
          } else if (ev.style === 'hex_venom' || ev.style === 'hex_rupture') {
            soundEngine.playPoison();
            playedSpecificAudio = true;
          } else if (ev.style.startsWith('blade_')) {
            soundEngine.playSlash(ev.heavy);
            playedSpecificAudio = true;
          } else if (ev.style.startsWith('warden_')) {
            soundEngine.playBlock();
            playedSpecificAudio = true;
          }
          if (ev.blockedIds.length > 0) {
            scheduleTimeout(() => soundEngine.playShieldImpact(), 80);
          }
        } else if (ev.kind === 'enemy_action') {
          const delay = ev.delayMs ?? 0;
          scheduleTimeout(() => {
            if (ev.summonedUids.length > 0) soundEngine.playSummon();
            else if (ev.intentKind === 'charge') soundEngine.playCharge();
            else if (ev.intentKind === 'heal') soundEngine.playHeal();
            else if (ev.isBoss || ev.heavy) soundEngine.playBossImpact();
            else if (ev.blockedByPlayer && !ev.hitPlayer) soundEngine.playShieldImpact();
            else if (ev.attackStyle === 'fire_burst') soundEngine.playFireBurst();
            else if (ev.attackStyle === 'venom_bolt') soundEngine.playPoison();
            else if (ev.hitPlayer) soundEngine.playSlash(false);
            else soundEngine.playBlock();
          }, delay + 50);
          playedSpecificAudio = true;
        }
      }

      if (!playedSpecificAudio || cue === 'victory' || cue === 'defeat') {
        if (cue === 'slash') soundEngine.playSlash(heavyImpact);
        else if (cue === 'block') soundEngine.playBlock();
        else if (cue === 'spell') soundEngine.playSpell();
        else if (cue === 'heal') soundEngine.playHeal();
        else if (cue === 'victory') soundEngine.playVictory();
        else if (cue === 'defeat') soundEngine.playDefeat();
      }
    },
    [scheduleTimeout]
  );

  const handleStartNewRun = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    soundEngine.playUiClick();
    const fresh = createNewRun(selectedDifficulty);
    setMeta((prev) => ({ ...prev, totalRuns: prev.totalRuns + 1 }));
    setPaused(false);
    setCombatFxBatch(null);
    setDeckModal(null);
    setShowHowToPlay(false);
    setShowSettings(false);
    setRun(fresh);
  }, [selectedDifficulty]);

  const handleContinueRun = useCallback(() => {
    if (!savedRun) return;
    soundEngine.playUiClick();
    setPaused(false);
    setCombatFxBatch(null);
    setRun(savedRun);
  }, [savedRun]);

  const handleSelectMapNode = useCallback(
    (nodeId: string) => {
      if (!run) return;
      soundEngine.playCardDraw();
      setCombatFxBatch(null);
      setRun(startNodeChamber(run, nodeId));
    },
    [run]
  );

  const handlePlayCard = useCallback(
    (cardUid: string, targetEnemyUid?: string) => {
      if (!run || run.chamber.kind !== 'combat') return;
      const result = playCardInCombat(run, cardUid, targetEnemyUid);
      setRun(result.run);
      triggerCombatFeedback(
        result.popups,
        result.vfxEvents,
        result.heavyImpact,
        result.soundCue,
        result.cardSoundCategory
      );
    },
    [run, triggerCombatFeedback]
  );

  const handleEndTurn = useCallback(() => {
    if (!run || run.chamber.kind !== 'combat') return;
    const result = endPlayerTurn(run);
    setRun(result.run);
    triggerCombatFeedback(result.popups, result.vfxEvents, result.heavyImpact, result.soundCue);
  }, [run, triggerCombatFeedback]);

  const handleClaimReward = useCallback(
    (cardDefId: string | null) => {
      if (!run) return;
      soundEngine.playUiClick();
      setRun(claimCombatReward(run, cardDefId));
    },
    [run]
  );

  const handleAdvanceChapter = useCallback(() => {
    if (!run) return;
    soundEngine.playCardDraw();
    setRun(advanceToNextChapter(run));
  }, [run]);

  const handleEnterEndless = useCallback(() => {
    if (!run) return;
    soundEngine.playUiClick();
    setRun(enterEndlessAfterCampaign(run));
  }, [run]);

  const handleShopBuy = useCallback(
    (itemId: string, purgeCardUid?: string) => {
      if (!run) return;
      soundEngine.playCoin();
      setRun(applyShopPurchase(run, itemId, purgeCardUid));
    },
    [run]
  );

  const handleRestAction = useCallback(
    (action: 'heal' | 'empower' | 'ward' | 'upgrade', cardUid?: string) => {
      if (!run) return;
      if (action === 'upgrade') soundEngine.playCardCategory('buff');
      else soundEngine.playHeal();
      setRun(applyRestAction(run, action, cardUid));
    },
    [run]
  );

  const handleEventChoice = useCallback(
    (choiceId: string, purgeCardUid?: string) => {
      if (!run) return;
      soundEngine.playSpell();
      setRun(applyEventChoice(run, choiceId, undefined, purgeCardUid));
    },
    [run]
  );

  const handleTreasureClaim = useCallback(
    (optionId: string) => {
      if (!run) return;
      soundEngine.playCoin();
      setRun(applyTreasureChoice(run, optionId));
    },
    [run]
  );

  const handleLeaveChamber = useCallback(() => {
    if (!run) return;
    soundEngine.playUiClick();
    setRun(leaveNonCombatChamber(run));
  }, [run]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      const anyModalOpen = Boolean(deckModal || showHowToPlay || showSettings);

      if (e.key === 'Escape') {
        if (anyModalOpen) {
          setDeckModal(null);
          setShowHowToPlay(false);
          setShowSettings(false);
          return;
        }
        if (run && run.outcome === 'active') {
          setPaused((prev) => !prev);
          return;
        }
      }

      if (anyModalOpen) return;

      if (!run) {
        if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) {
          e.preventDefault();
          handleStartNewRun();
        }
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        setSettings((prev) => ({ ...prev, muted: !prev.muted }));
        return;
      }

      if (e.key.toLowerCase() === 'p' && run.outcome === 'active') {
        setPaused((prev) => !prev);
        return;
      }

      if (paused || run.outcome !== 'active') return;

      if (run.chamber.kind === 'combat' && run.chamber.combat.phase === 'player') {
        if (e.key.toLowerCase() === 'e') {
          e.preventDefault();
          handleEndTurn();
          return;
        }
        const num = Number(e.key);
        if (num >= 1 && num <= 9) {
          const card = run.chamber.combat.hand[num - 1];
          if (card) {
            const living = run.chamber.combat.enemies.filter((en) => en.hp > 0);
            handlePlayCard(card.uid, living[0]?.uid);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    deckModal,
    handleEndTurn,
    handlePlayCard,
    handleStartNewRun,
    paused,
    run,
    showHowToPlay,
    showSettings,
  ]);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#0b0a10] text-[#ede8df]">
      {!run ? (
        <TitleScreen
          savedRun={savedRun}
          selectedDifficulty={selectedDifficulty}
          meta={meta}
          onSelectDifficulty={(diff) => {
            soundEngine.playUiClick();
            setSelectedDifficulty(diff);
          }}
          onNewRun={handleStartNewRun}
          onContinueRun={handleContinueRun}
          onOpenDeck={() => {
            soundEngine.playUiClick();
            setDeckModal({
              title: 'Voidbound Card Collection',
              subtitle: `Browse all ${ALL_CARD_IDS.length} collectible cards, archetypes, keywords, and upgrades.`,
              cards: null,
            });
          }}
          onOpenSettings={() => {
            soundEngine.playUiClick();
            setShowSettings(true);
          }}
          onOpenHowToPlay={() => {
            soundEngine.playUiClick();
            setShowHowToPlay(true);
          }}
        />
      ) : (
        <>
          <GameHud
            run={run}
            settings={settings}
            onOpenDeck={() => {
              soundEngine.playUiClick();
              setDeckModal({
                title: `Your Deck (${run.deck.length})`,
                subtitle: 'Cards currently bound to your vessel for this run.',
                cards: run.deck,
              });
            }}
            onOpenHowToPlay={() => {
              soundEngine.playUiClick();
              setShowHowToPlay(true);
            }}
            onToggleMute={() => setSettings((prev) => ({ ...prev, muted: !prev.muted }))}
            onPause={() => {
              soundEngine.playUiClick();
              setPaused(true);
            }}
          />

          {run.chamber.kind === 'map' && (
            <MapView
              chapter={run.chapter}
              difficulty={run.difficulty}
              tormentLevel={run.tormentLevel}
              map={run.map}
              currentNodeId={run.currentNodeId}
              nextCombatBuffs={run.nextCombatBuffs ?? { block: 0, fury: 0, energy: 0 }}
              onSelectNode={handleSelectMapNode}
            />
          )}

          {run.chamber.kind === 'combat' && (
            <CombatArena
              chapter={run.chapter}
              combat={run.chamber.combat}
              notice={run.chamber.notice}
              playerHp={run.playerHp}
              playerMaxHp={run.playerMaxHp}
              reducedEffects={settings.reducedMotion}
              fxBatch={combatFxBatch}
              onPlayCard={handlePlayCard}
              onEndTurn={handleEndTurn}
              onClaimReward={handleClaimReward}
              onInspectPile={(title, cards) => {
                soundEngine.playUiClick();
                setDeckModal({
                  title: `${title} (${cards.length})`,
                  subtitle: 'Cards remaining in this combat pile.',
                  cards,
                });
              }}
            />
          )}

          {run.chamber.kind === 'shop' && (
            <ShopView
              run={run}
              chamber={run.chamber}
              onBuy={handleShopBuy}
              onLeave={handleLeaveChamber}
            />
          )}

          {run.chamber.kind === 'rest' && (
            <RestView
              run={run}
              chamber={run.chamber}
              onRestAction={handleRestAction}
              onLeave={handleLeaveChamber}
            />
          )}

          {run.chamber.kind === 'event' && (
            <EventView
              run={run}
              chamber={run.chamber}
              onChoose={handleEventChoice}
              onLeave={handleLeaveChamber}
            />
          )}

          {run.chamber.kind === 'treasure' && (
            <TreasureView
              chamber={run.chamber}
              onClaim={handleTreasureClaim}
              onLeave={handleLeaveChamber}
            />
          )}

          {run.chamber.kind === 'chapter_clear' && (
            <ChapterClearView
              clearedChapter={run.chamber.clearedChapter}
              healedHp={run.chamber.healedHp}
              goldBonus={run.chamber.goldBonus ?? 0}
              maxHpBonus={run.chamber.maxHpBonus ?? 0}
              onAdvance={handleAdvanceChapter}
            />
          )}

          {paused && run.outcome === 'active' && (
            <OutcomeModal
              mode="paused"
              stats={run.stats}
              deckSize={run.deck.length}
              onResume={() => setPaused(false)}
              onNewRun={handleStartNewRun}
              onReturnTitle={() => {
                setPaused(false);
                setRun(null);
              }}
              onOpenSettings={() => setShowSettings(true)}
            />
          )}

          {run.outcome !== 'active' && (
            <OutcomeModal
              mode={run.outcome}
              stats={run.stats}
              deckSize={run.deck.length}
              onEnterEndless={run.outcome === 'victory' ? handleEnterEndless : undefined}
              onNewRun={handleStartNewRun}
              onReturnTitle={() => {
                clearRunState();
                setSavedRun(null);
                setRun(null);
              }}
            />
          )}
        </>
      )}

      {deckModal && (
        <DeckViewerModal
          title={deckModal.title}
          subtitle={deckModal.subtitle}
          cards={deckModal.cards}
          onClose={() => setDeckModal(null)}
        />
      )}

      {showHowToPlay && <HowToPlayModal onClose={() => setShowHowToPlay(false)} />}

      {showSettings && (
        <SettingsModal
          settings={settings}
          hasSavedRun={Boolean(savedRun)}
          onUpdate={setSettings}
          onClearSave={() => {
            clearRunState();
            setSavedRun(null);
            if (run) setRun(null);
            setShowSettings(false);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

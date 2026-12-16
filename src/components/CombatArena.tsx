import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  HeartPulse,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import { BIOMES, getChapterConfig } from '../game/biomes';
import { getCardDef, getEffectiveCardDef } from '../game/cards';
import { calculateAttackDamage } from '../game/engine';
import type {
  CardInstance,
  CardVfxStyle,
  CombatState,
  CombatVfxEvent,
  EnemyInstance,
  FloatingNumber,
  PlayerAnimKind,
  StatusMap,
} from '../game/types';
import { CardVisual } from './CardVisual';
import {
  CombatVfxLayer,
  type ActiveCardGhost,
  type Point,
  type ScheduledVfxItem,
} from './CombatVfxLayer';
import { EnemyVisual } from './EnemyVisual';
import { StatusStrip } from './StatusStrip';

export interface CombatFxBatch {
  id: string;
  events: CombatVfxEvent[];
  popups: FloatingNumber[];
  heavyImpact: boolean;
}

interface CombatArenaProps {
  chapter: number;
  combat: CombatState;
  notice?: string;
  playerHp: number;
  playerMaxHp: number;
  reducedEffects: boolean;
  fxBatch: CombatFxBatch | null;
  onPlayCard: (cardUid: string, targetEnemyUid?: string) => void;
  onEndTurn: () => void;
  onClaimReward: (cardDefId: string | null) => void;
  onInspectPile: (title: string, cards: CardInstance[]) => void;
}

function getCardHitFlashColor(style: CardVfxStyle): string {
  switch (style) {
    case 'hex_cinder':
    case 'hex_storm':
      return '#ffb86c';
    case 'hex_venom':
    case 'hex_rupture':
      return '#7dffba';
    case 'hex_gaze':
      return '#d0b0ff';
    case 'hex_blood':
      return '#ff88a2';
    case 'warden_shield':
    case 'warden_bulwark':
    case 'warden_ash':
      return '#b8dcff';
    default:
      return '#fff6e5';
  }
}

function IntentBadge({
  enemy,
  playerStatuses,
}: {
  enemy: EnemyInstance;
  playerStatuses: StatusMap;
}) {
  const { intent, statuses } = enemy;
  const calcDmg =
    intent.damage !== undefined
      ? calculateAttackDamage(intent.damage, statuses, playerStatuses)
      : null;

  let icon = <Swords className="w-4 h-4 text-[#e87a6b]" aria-hidden="true" />;
  let text = intent.label;
  let toneClass = 'border-[#5a2c2b] bg-[#211214] text-[#f5d5cf]';

  if (intent.kind === 'attack' && calcDmg !== null) {
    text = `${calcDmg}`;
  } else if (intent.kind === 'multi_attack' && calcDmg !== null) {
    text = `${calcDmg}×${intent.hits ?? 2}`;
  } else if (intent.kind === 'attack_debuff' && calcDmg !== null) {
    const parts: string[] = [];
    if (intent.burn) parts.push(`+${intent.burn} Burn`);
    if (intent.poison) parts.push(`+${intent.poison} Poison`);
    if (intent.weakness) parts.push(`+${intent.weakness} Weak`);
    if (intent.vulnerable) parts.push(`+${intent.vulnerable} Vuln`);
    if (intent.frail) parts.push(`+${intent.frail} Frail`);
    if (intent.block) parts.push(`+${intent.block} Block`);
    text = `${calcDmg}${parts.length ? ` · ${parts.join(' ')}` : ''}`;
  } else if (intent.kind === 'defend_buff') {
    icon = <Shield className="w-4 h-4 text-[#7fb0e6]" aria-hidden="true" />;
    toneClass = 'border-[#2c405e] bg-[#121926] text-[#d5e5f7]';
    const parts: string[] = [];
    if (intent.block) parts.push(`${intent.block} Block`);
    if (intent.fury) parts.push(`+${intent.fury} Fury`);
    if (intent.thorns) parts.push(`+${intent.thorns} Thorns`);
    text = parts.join(' · ');
  } else if (intent.kind === 'debuff') {
    icon = <ShieldAlert className="w-4 h-4 text-[#a996e8]" aria-hidden="true" />;
    toneClass = 'border-[#403566] bg-[#171426] text-[#e1dbf7]';
    const parts: string[] = [];
    if (intent.vulnerable) parts.push(`${intent.vulnerable} Vuln`);
    if (intent.weakness) parts.push(`${intent.weakness} Weak`);
    if (intent.frail) parts.push(`${intent.frail} Frail`);
    if (intent.poison) parts.push(`${intent.poison} Poison`);
    if (intent.burn) parts.push(`${intent.burn} Burn`);
    text = parts.join(' · ');
  } else if (intent.kind === 'charge') {
    icon = <Flame className="w-4 h-4 text-[#ffab47]" aria-hidden="true" />;
    toneClass =
      'border-[#c46a24] bg-[#2a170c] text-[#ffe1bd] shadow-[0_0_14px_rgba(245,159,71,0.45)]';
    text = `Charging (${intent.block ? `+${intent.block} Block` : 'Massive Blow'})`;
  } else if (intent.kind === 'heal') {
    icon = <HeartPulse className="w-4 h-4 text-[#62e09d]" aria-hidden="true" />;
    toneClass = 'border-[#25593f] bg-[#102118] text-[#cff5df]';
    const parts: string[] = [];
    if (intent.heal) parts.push(`Mend +${intent.heal}`);
    if (intent.block) parts.push(`+${intent.block} Block`);
    if (intent.fury) parts.push(`+${intent.fury} Fury`);
    text = parts.join(' · ');
  } else if (intent.kind === 'summon') {
    icon = <Users className="w-4 h-4 text-[#c28ae8]" aria-hidden="true" />;
    toneClass = 'border-[#4d2f6b] bg-[#1b1226] text-[#ead9f7]';
    text = `Summon Ally${intent.block ? ` · +${intent.block} Block` : ''}`;
  }

  return (
    <div
      title={`Next Action: ${intent.label} (${text})`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-mono font-bold tabular-nums shadow-md ${toneClass}`}
    >
      {icon}
      <span>{text}</span>
    </div>
  );
}

function FloatingOverlay({
  targetId,
  numbers,
}: {
  targetId: string;
  numbers: FloatingNumber[];
}) {
  const matching = numbers.filter((n) => n.targetId === targetId);
  if (matching.length === 0) return null;

  const toneColors: Record<FloatingNumber['tone'], string> = {
    damage: 'text-[#ff7878]',
    block: 'text-[#8cc2ff]',
    poison: 'text-[#62e09d]',
    burn: 'text-[#ff9c54]',
    heal: 'text-[#6de89e]',
    buff: 'text-[#f2c464]',
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 -top-1 z-40 flex flex-col items-center gap-0.5">
      {matching.map((item) => (
        <span
          key={item.id}
          className={`animate-float-damage relative whitespace-nowrap font-mono text-xl font-bold leading-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums ${toneColors[item.tone]}`}
        >
          {item.text}
        </span>
      ))}
    </div>
  );
}

export const CombatArena: React.FC<CombatArenaProps> = ({
  chapter,
  combat,
  notice,
  playerHp,
  playerMaxHp,
  reducedEffects,
  fxBatch,
  onPlayCard,
  onEndTurn,
  onClaimReward,
  onInspectPile,
}) => {
  const [selectedCardUid, setSelectedCardUid] = useState<string | null>(null);
  const [activePopups, setActivePopups] = useState<FloatingNumber[]>([]);
  const [ghosts, setGhosts] = useState<ActiveCardGhost[]>([]);
  const [vfxItems, setVfxItems] = useState<ScheduledVfxItem[]>([]);
  const [playerAnim, setPlayerAnim] = useState<PlayerAnimKind | null>(null);
  const [playerHitAnim, setPlayerHitAnim] = useState<'recoil_red' | 'shield_brace' | null>(null);
  const [playerFlash, setPlayerFlash] = useState<'red' | 'blue' | null>(null);
  const [enemyRecoilByUid, setEnemyRecoilByUid] = useState<Record<string, 'normal' | 'heavy'>>({});
  const [enemyFlashByUid, setEnemyFlashByUid] = useState<Record<string, string>>({});
  const [enemyAttackByUid, setEnemyAttackByUid] = useState<
    Record<string, 'lunge' | 'heavy_windup' | 'boss_cataclysm'>
  >({});
  const [summonEnterIds, setSummonEnterIds] = useState<Set<string>>(new Set());
  const [arenaShake, setArenaShake] = useState<'none' | 'light' | 'heavy'>('none');

  const arenaRef = useRef<HTMLElement | null>(null);
  const playerBoxRef = useRef<HTMLDivElement | null>(null);
  const enemyBoxRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const cardElRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const cardRectCacheRef = useRef<Map<string, DOMRect>>(new Map());
  const processedBatchIdRef = useRef<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Keep a live cache of card button bounding boxes so hotkeys and rapid clicks both know where cards launched from
  useEffect(() => {
    const syncCardRects = () => {
      const next = new Map<string, DOMRect>();
      for (const card of combat.hand) {
        const el = cardElRefs.current.get(card.uid);
        if (el) {
          next.set(card.uid, el.getBoundingClientRect());
        }
      }
      cardRectCacheRef.current = next;
    };
    syncCardRects();
    window.addEventListener('resize', syncCardRects);
    return () => window.removeEventListener('resize', syncCardRects);
  }, [combat.hand]);

  useLayoutEffect(() => {
    if (!fxBatch || processedBatchIdRef.current === fxBatch.id) return;
    processedBatchIdRef.current = fxBatch.id;

    const arenaEl = arenaRef.current;
    if (!arenaEl) return;
    const arenaRect = arenaEl.getBoundingClientRect();

    const toRelPoint = (rect: DOMRect): Point => ({
      x: rect.left - arenaRect.left + rect.width / 2,
      y: rect.top - arenaRect.top + rect.height / 2,
    });

    const playerPt: Point = playerBoxRef.current
      ? toRelPoint(playerBoxRef.current.getBoundingClientRect())
      : { x: arenaRect.width * 0.28, y: arenaRect.height * 0.42 };

    const targetPts: Record<string, Point> = { player: playerPt };
    enemyBoxRefs.current.forEach((el, uid) => {
      targetPts[uid] = toRelPoint(el.getBoundingClientRect());
    });

    // Schedule floating damage/status popups (supports multi-enemy turn stagger)
    if (fxBatch.popups.length > 0) {
      const byDelay = new Map<number, FloatingNumber[]>();
      for (const pop of fxBatch.popups) {
        const d = pop.delayMs ?? 0;
        const list = byDelay.get(d) ?? [];
        list.push(pop);
        byDelay.set(d, list);
      }
      byDelay.forEach((group, delay) => {
        const emit = () => {
          setActivePopups((prev) => [...prev, ...group]);
          const ids = new Set(group.map((p) => p.id));
          scheduleTimer(() => {
            setActivePopups((prev) => prev.filter((p) => !ids.has(p.id)));
          }, 920);
        };
        if (delay <= 0) emit();
        else scheduleTimer(emit, delay);
      });
    }

    for (const ev of fxBatch.events) {
      const delay = ev.delayMs ?? 0;

      if (ev.kind === 'player_card') {
        const def = getCardDef(ev.cardDefId);
        const cardRect = cardRectCacheRef.current.get(ev.cardUid);
        const primaryTargetPt =
          (ev.targetIds[0] && targetPts[ev.targetIds[0]]) ||
          Object.values(targetPts).find((p) => p !== playerPt) ||
          playerPt;

        if (cardRect) {
          const ghost: ActiveCardGhost = {
            id: `${ev.id}_ghost`,
            name: def.name,
            cost: def.cost,
            isAttack: def.type === 'attack',
            startX: cardRect.left - arenaRect.left,
            startY: cardRect.top - arenaRect.top,
            width: cardRect.width,
            height: cardRect.height,
            dx: primaryTargetPt.x - (cardRect.left - arenaRect.left + cardRect.width / 2),
            dy: primaryTargetPt.y - (cardRect.top - arenaRect.top + cardRect.height / 2),
          };
          setGhosts((prev) => [...prev, ghost]);
          scheduleTimer(() => {
            setGhosts((prev) => prev.filter((g) => g.id !== ghost.id));
          }, 300);
        }

        // Player motion
        setPlayerAnim(ev.playerAnim);
        scheduleTimer(() => {
          setPlayerAnim((cur) => (cur === ev.playerAnim ? null : cur));
        }, ev.heavy ? 410 : 330);

        // Travel + impact VFX
        const item: ScheduledVfxItem = {
          id: ev.id,
          event: ev,
          playerPt,
          targetPts,
        };
        scheduleTimer(() => {
          setVfxItems((prev) => [...prev, item]);
          scheduleTimer(() => {
            setVfxItems((prev) => prev.filter((v) => v.id !== item.id));
          }, 490);
        }, 55);

        // Enemy recoil & bright hit-flash overlay on attack targets
        const enemyTargets = ev.targetIds.filter((tid) => tid !== 'player');
        if (enemyTargets.length > 0 && def.effects.damage !== undefined) {
          const flashColor = getCardHitFlashColor(ev.style);
          scheduleTimer(() => {
            setEnemyRecoilByUid((prev) => {
              const next = { ...prev };
              for (const tid of enemyTargets) {
                next[tid] = ev.heavy ? 'heavy' : 'normal';
              }
              return next;
            });
            setEnemyFlashByUid((prev) => {
              const next = { ...prev };
              for (const tid of enemyTargets) {
                next[tid] = flashColor;
              }
              return next;
            });
            if (ev.heavy && !reducedEffects) {
              setArenaShake('light');
              scheduleTimer(() => setArenaShake('none'), 300);
            }
            scheduleTimer(() => {
              setEnemyFlashByUid((prev) => {
                const next = { ...prev };
                for (const tid of enemyTargets) {
                  delete next[tid];
                }
                return next;
              });
            }, 150);
            scheduleTimer(() => {
              setEnemyRecoilByUid((prev) => {
                const next = { ...prev };
                for (const tid of enemyTargets) {
                  delete next[tid];
                }
                return next;
              });
            }, ev.heavy ? 450 : 370);
          }, 105);
        }
      } else if (ev.kind === 'enemy_action') {
        const runEnemyAction = () => {
          const animMode: 'lunge' | 'heavy_windup' | 'boss_cataclysm' =
            ev.isBoss && (ev.hitPlayer || ev.blockedByPlayer || ev.heavy)
              ? 'boss_cataclysm'
              : ev.isBoss || ev.heavy
                ? 'heavy_windup'
                : 'lunge';
          const lungeDuration =
            animMode === 'boss_cataclysm' ? 560 : animMode === 'heavy_windup' ? 480 : 400;
          const impactDelay =
            animMode === 'boss_cataclysm' ? 235 : animMode === 'heavy_windup' ? 190 : 140;
          const vfxSpawnDelay = animMode === 'boss_cataclysm' ? 95 : 55;

          setEnemyAttackByUid((prev) => ({ ...prev, [ev.enemyUid]: animMode }));
          scheduleTimer(() => {
            setEnemyAttackByUid((prev) => {
              const next = { ...prev };
              delete next[ev.enemyUid];
              return next;
            });
          }, lungeDuration);

          if (ev.summonedUids.length > 0) {
            setSummonEnterIds((prev) => new Set([...prev, ...ev.summonedUids]));
            scheduleTimer(() => {
              setSummonEnterIds((prev) => {
                const next = new Set(prev);
                ev.summonedUids.forEach((uid) => next.delete(uid));
                return next;
              });
            }, 490);
          }

          const item: ScheduledVfxItem = {
            id: ev.id,
            event: ev,
            playerPt,
            targetPts,
          };
          scheduleTimer(() => {
            setVfxItems((prev) => [...prev, item]);
            scheduleTimer(() => {
              setVfxItems((prev) => prev.filter((v) => v.id !== item.id));
            }, animMode === 'boss_cataclysm' ? 580 : 490);
          }, vfxSpawnDelay);

          if (ev.hitPlayer || ev.blockedByPlayer) {
            scheduleTimer(() => {
              const hitKind = ev.hitPlayer ? 'recoil_red' : 'shield_brace';
              const flashTone: 'red' | 'blue' = ev.hitPlayer ? 'red' : 'blue';
              setPlayerHitAnim(hitKind);
              setPlayerFlash(flashTone);
              if (ev.hitPlayer && !reducedEffects) {
                setArenaShake(ev.heavy || ev.isBoss ? 'heavy' : 'light');
                scheduleTimer(() => setArenaShake('none'), ev.heavy || ev.isBoss ? 440 : 300);
              }
              scheduleTimer(() => {
                setPlayerFlash((cur) => (cur === flashTone ? null : cur));
              }, 150);
              scheduleTimer(() => {
                setPlayerHitAnim((cur) => (cur === hitKind ? null : cur));
              }, ev.hitPlayer ? 390 : 350);
            }, impactDelay);
          }
        };

        if (delay <= 0) runEnemyAction();
        else scheduleTimer(runEnemyAction, delay);
      } else if (ev.kind === 'status_fx') {
        const spawnStatus = () => {
          const item: ScheduledVfxItem = {
            id: ev.id,
            event: ev,
            playerPt,
            targetPts,
          };
          setVfxItems((prev) => [...prev, item]);
          scheduleTimer(() => {
            setVfxItems((prev) => prev.filter((v) => v.id !== item.id));
          }, 680);
        };
        if (delay <= 0) spawnStatus();
        else scheduleTimer(spawnStatus, delay);
      }
    }
  }, [fxBatch, reducedEffects]);

  const chap = getChapterConfig(chapter);
  const biome = BIOMES[chap.biome];

  const livingEnemies = useMemo(
    () => combat.enemies.filter((e) => e.hp > 0),
    [combat.enemies]
  );

  const selectedCard = useMemo(
    () => combat.hand.find((c) => c.uid === selectedCardUid) ?? null,
    [combat.hand, selectedCardUid]
  );

  const handleCardClick = (card: CardInstance) => {
    if (combat.phase !== 'player') return;
    const def = getEffectiveCardDef(card.defId, Boolean(card.upgraded));
    if (def.effects.unplayable) return;
    if (combat.energy < def.cost) return;

    if (def.target === 'single' && livingEnemies.length > 1) {
      if (selectedCardUid === card.uid) {
        setSelectedCardUid(null);
      } else {
        setSelectedCardUid(card.uid);
      }
      return;
    }

    setSelectedCardUid(null);
    onPlayCard(card.uid, livingEnemies[0]?.uid);
  };

  const handleEnemyClick = (enemy: EnemyInstance) => {
    if (!selectedCard || combat.phase !== 'player' || enemy.hp <= 0) return;
    onPlayCard(selectedCard.uid, enemy.uid);
    setSelectedCardUid(null);
  };

  const playerHpPct = Math.max(0, Math.min(100, (playerHp / playerMaxHp) * 100));

  const playerAnimClass =
    playerHitAnim === 'recoil_red'
      ? 'animate-player-recoil-red'
      : playerHitAnim === 'shield_brace'
        ? 'animate-player-shield-brace'
        : playerAnim === 'lunge_slash'
          ? 'animate-player-lunge-slash'
          : playerAnim === 'heavy_cleave'
            ? 'animate-player-heavy-cleave'
            : playerAnim === 'ward_slam' || playerAnim === 'buff_stance'
              ? 'animate-player-ward-slam'
              : playerAnim === 'cast_curse' || playerAnim === 'cast_venom'
                ? 'animate-player-cast-spell'
                : '';

  const arenaShakeClass =
    arenaShake === 'heavy'
      ? 'animate-arena-shake-heavy'
      : arenaShake === 'light'
        ? 'animate-arena-shake'
        : '';

  return (
    <section
      ref={arenaRef}
      aria-label="Combat Arena"
      style={{ background: biome.bgGradient }}
      className={`relative flex-1 flex flex-col justify-between overflow-hidden ${arenaShakeClass}`}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-44 h-px bg-gradient-to-r from-transparent via-[#362f47] to-transparent opacity-60" />

      <CombatVfxLayer ghosts={ghosts} vfxItems={vfxItems} reducedEffects={reducedEffects} />

      {/* Top Combat Banner */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-3">
        <div className="flex items-center gap-3 text-xs text-[#a59cb5] font-mono tabular-nums">
          <span>Turn {combat.turn}</span>
          <span aria-hidden="true">·</span>
          <span>
            {combat.isFinalBoss
              ? 'Final Boss'
              : combat.isBoss
                ? `Chapter ${chapter} Boss`
                : combat.isElite
                  ? 'Elite Encounter'
                  : 'Skirmish'}
          </span>
          <span aria-hidden="true">·</span>
          <span style={{ color: biome.accentColor }} className="font-sans">
            {biome.name}
          </span>
        </div>

        {selectedCard ? (
          <div className="flex items-center gap-2 px-3 py-1 rounded border border-[#c89645] bg-[#1e1828] text-xs text-[#f4e4c4]">
            <span>
              Select a target enemy for{' '}
              {getEffectiveCardDef(selectedCard.defId, Boolean(selectedCard.upgraded)).name}
            </span>
            <button
              type="button"
              onClick={() => setSelectedCardUid(null)}
              className="underline text-[#c89645] hover:text-[#f4e4c4]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="text-xs text-[#9c92b0] truncate max-w-md hidden sm:block">
            {combat.turn === 1 && combat.log.length === 1 && notice
              ? notice
              : combat.log[combat.log.length - 1] ?? ''}
          </div>
        )}
      </div>

      {/* Battlefield: Player (Left) vs Enemies (Right) */}
      <div className="relative z-10 flex-1 grid grid-cols-1 md:grid-cols-12 items-center gap-6 px-6 sm:px-10 py-3 max-w-7xl w-full mx-auto">
        {/* Player Side */}
        <div className="md:col-span-4 flex flex-col items-center">
          <div className="relative flex flex-col items-center p-3 rounded-lg">
            <FloatingOverlay targetId="player" numbers={activePopups} />

            <div
              ref={playerBoxRef}
              className={`relative w-36 h-40 sm:w-44 sm:h-44 flex items-center justify-center ${playerAnimClass}`}
            >
              {combat.playerBlock > 0 && (
                <div className="pointer-events-none absolute inset-2 rounded-full border border-[#7fb0e6]/45 bg-[#7fb0e6]/5 shadow-[0_0_18px_rgba(127,176,230,0.2)]" />
              )}
              {playerFlash && (
                <div
                  className="animate-hit-flash-overlay pointer-events-none absolute -inset-2 rounded-full mix-blend-screen z-20"
                  style={{
                    background:
                      playerFlash === 'red'
                        ? 'radial-gradient(circle, rgba(255,130,150,0.96) 10%, rgba(255,48,78,0.52) 48%, transparent 74%)'
                        : 'radial-gradient(circle, rgba(195,230,255,0.96) 10%, rgba(110,175,255,0.52) 48%, transparent 74%)',
                  }}
                />
              )}
              <svg
                viewBox="0 0 160 176"
                className="w-full h-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)]"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="cloakGrad" x1="80" y1="54" x2="80" y2="156" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#262036" />
                    <stop offset="100%" stopColor="#120f1a" />
                  </linearGradient>
                  <linearGradient id="bladeGrad" x1="108" y1="22" x2="138" y2="72" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#d8e0ee" />
                    <stop offset="100%" stopColor="#657087" />
                  </linearGradient>
                </defs>
                <ellipse cx="80" cy="160" rx="52" ry="9" fill="#050408" fillOpacity="0.85" />
                <path
                  d="M44 58L22 150L50 144L64 154L80 146L96 154L110 144L136 150L114 58C98 48 62 48 44 58Z"
                  fill="url(#cloakGrad)"
                  stroke="#53496c"
                  strokeWidth="2"
                />
                <path d="M52 72L38 140M108 72L120 140" stroke="#362e49" strokeWidth="1.5" />
                <path
                  d="M42 62L62 50L80 56L98 50L118 62L112 76L98 72L94 114L80 124L66 114L62 72L48 76L42 62Z"
                  fill="#231f2e"
                  stroke="#9c8ead"
                  strokeWidth="2"
                />
                <path d="M80 62V118M68 84H92" stroke="#c89645" strokeWidth="1.6" strokeOpacity="0.7" />
                <path
                  d="M60 36C60 19 100 19 100 36L104 56L80 64L56 56L60 36Z"
                  fill="#171421"
                  stroke="#c89645"
                  strokeWidth="2"
                />
                <path d="M68 41H92" stroke="#f2c86b" strokeWidth="2.8" strokeLinecap="round" />
                <path
                  d="M110 48L142 14L134 52L114 72Z"
                  fill="url(#bladeGrad)"
                  stroke="#e3e8f2"
                  strokeWidth="1.6"
                />
                <path d="M102 64L122 80" stroke="#c89645" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M116 56L130 34" stroke="#f0c46c" strokeWidth="1.4" strokeDasharray="2 3" />
              </svg>
            </div>

            <div className="mt-1 w-48">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-display font-semibold text-[#ede8df]">Ashen Wanderer</span>
                {combat.playerBlock > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-[#89b9f0] tabular-nums">
                    <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                    {combat.playerBlock}
                  </span>
                )}
              </div>
              <div className="relative h-4 rounded bg-[#1d1826] border border-[#352d45] overflow-hidden">
                <div
                  className="h-full bg-[#b93e4e] transition-[width] duration-200"
                  style={{ width: `${playerHpPct}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-bold text-[#faf6ef] tabular-nums">
                  {playerHp} / {playerMaxHp}
                </span>
              </div>
              <div className="mt-2 min-h-[22px] flex justify-center">
                <StatusStrip statuses={combat.playerStatuses} />
              </div>

              {(combat.bladeStacks > 0 ||
                combat.permanentBlock ||
                combat.retainBlockTurns > 0 ||
                combat.delayedEffects.length > 0 ||
                combat.activePowers.length > 0) && (
                <div className="mt-1.5 flex flex-wrap justify-center gap-1">
                  {combat.bladeStacks > 0 && (
                    <span
                      title={`Adds +${combat.bladeStacks * 2} damage to your next attack`}
                      className="px-1.5 py-0.5 rounded border border-[#6e3a38] bg-[#241316] text-[10px] font-mono font-semibold text-[#f09b8e]"
                    >
                      +{combat.bladeStacks} Blades
                    </span>
                  )}
                  {(combat.permanentBlock || combat.retainBlockTurns > 0) && (
                    <span
                      title="Block persists into your next turn"
                      className="px-1.5 py-0.5 rounded border border-[#345478] bg-[#121e2b] text-[10px] font-mono font-semibold text-[#8fc4f5]"
                    >
                      {combat.permanentBlock ? 'Bastion Block' : 'Retain Block'}
                    </span>
                  )}
                  {combat.delayedEffects.length > 0 && (
                    <span
                      title={combat.delayedEffects.map((d) => d.sourceName).join(', ')}
                      className="px-1.5 py-0.5 rounded border border-[#4a3a70] bg-[#1a1429] text-[10px] font-mono font-semibold text-[#cbb4f7]"
                    >
                      {combat.delayedEffects.length} Echo
                      {combat.delayedEffects.length > 1 ? 'es' : ''} Queued
                    </span>
                  )}
                  {combat.activePowers.map((powerName, idx) => (
                    <span
                      key={`${powerName}_${idx}`}
                      className="px-1.5 py-0.5 rounded border border-[#5e4b28] bg-[#211b10] text-[10px] font-mono font-semibold text-[#ebd089]"
                    >
                      {powerName}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Enemies Side */}
        <div className="md:col-span-8 flex flex-wrap items-center justify-center gap-5 sm:gap-8">
          {combat.enemies.map((enemy) => {
            const dead = enemy.hp <= 0;
            const isTargetable = Boolean(selectedCard && !dead);
            const hpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
            const recoil = enemyRecoilByUid[enemy.uid];
            const enemyFlash = enemyFlashByUid[enemy.uid];
            const attackAnim = enemyAttackByUid[enemy.uid];
            const isSummonEnter = summonEnterIds.has(enemy.uid);
            const isCharging = !dead && enemy.intent.kind === 'charge';

            const enemyMotionClass = recoil
              ? recoil === 'heavy'
                ? 'animate-enemy-recoil-heavy'
                : 'animate-enemy-recoil'
              : attackAnim === 'boss_cataclysm'
                ? 'animate-enemy-boss-cataclysm'
                : attackAnim === 'heavy_windup'
                  ? 'animate-enemy-heavy-windup'
                  : attackAnim === 'lunge'
                    ? 'animate-enemy-lunge'
                    : isSummonEnter
                      ? 'animate-summon-enter'
                      : !dead
                        ? 'animate-idle-breath'
                        : '';

            return (
              <div
                key={enemy.uid}
                className={`relative flex flex-col items-center transition-opacity duration-300 ${
                  dead ? 'opacity-25 pointer-events-none scale-95' : ''
                }`}
              >
                <FloatingOverlay targetId={enemy.uid} numbers={activePopups} />

                {!dead && (
                  <div className="mb-1.5 flex flex-col items-center gap-1">
                    {enemy.isBoss && (
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-[#e8b86b]">
                        Phase {enemy.phase} / 3
                      </span>
                    )}
                    <IntentBadge enemy={enemy} playerStatuses={combat.playerStatuses} />
                  </div>
                )}

                <button
                  ref={(el) => {
                    if (el) enemyBoxRefs.current.set(enemy.uid, el);
                    else enemyBoxRefs.current.delete(enemy.uid);
                  }}
                  type="button"
                  disabled={!isTargetable}
                  onClick={() => handleEnemyClick(enemy)}
                  aria-label={`${enemy.name}, ${enemy.hp} of ${enemy.maxHp} HP${
                    isTargetable ? ', Click to target' : ''
                  }`}
                  className={`relative rounded-lg p-1 transition-all focus-visible:outline-2 focus-visible:outline-[#c89645] ${
                    isTargetable
                      ? 'ring-2 ring-[#e6b45a] bg-[#241b26] cursor-pointer hover:scale-105'
                      : 'cursor-default'
                  } ${enemyMotionClass}`}
                >
                  {isCharging && (
                    <div className="animate-charging-pulse pointer-events-none absolute -inset-2 rounded-full border-2 border-[#f59f47]/75 bg-[radial-gradient(circle,rgba(245,159,71,0.22),transparent_70%)]" />
                  )}
                  {!dead && enemy.isBoss && enemy.phase >= 2 && (
                    <div
                      className="pointer-events-none absolute -inset-1 rounded-full border border-[#e6496b]/45"
                      style={{
                        boxShadow:
                          enemy.phase === 3
                            ? '0 0 28px rgba(230,73,107,0.35)'
                            : '0 0 18px rgba(230,180,90,0.22)',
                      }}
                    />
                  )}
                  <EnemyVisual enemy={enemy} />
                  {enemyFlash && (
                    <div
                      className="animate-hit-flash-overlay pointer-events-none absolute -inset-2 rounded-full mix-blend-screen z-20"
                      style={{
                        background: `radial-gradient(circle, #ffffff 12%, ${enemyFlash} 48%, transparent 74%)`,
                      }}
                    />
                  )}
                </button>

                <div className="mt-1 w-44 sm:w-48">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-display font-semibold text-[#f0e9dc] truncate">
                      {enemy.name}
                    </span>
                    {enemy.block > 0 && (
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-[#89b9f0] tabular-nums">
                        <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                        {enemy.block}
                      </span>
                    )}
                  </div>
                  <div className="relative h-4 rounded bg-[#1d1826] border border-[#352d45] overflow-hidden">
                    <div
                      className="h-full bg-[#c94c5a] transition-[width] duration-200"
                      style={{ width: `${hpPct}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-bold text-[#faf6ef] tabular-nums">
                      {enemy.hp} / {enemy.maxHp}
                    </span>
                  </div>

                  {!dead && enemy.passiveLabel && (
                    <div
                      title={enemy.passiveDescription}
                      className="mt-1 text-center text-[11px] text-[#cbb68e] font-medium truncate"
                    >
                      Trait: {enemy.passiveLabel}
                    </div>
                  )}

                  <div className="mt-1.5 min-h-[22px] flex justify-center">
                    <StatusStrip statuses={enemy.statuses} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Hand & Energy Dock */}
      <div className="relative z-20 border-t border-[#262033] bg-[#0e0c15]/95 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              aria-label={`Energy ${combat.energy} of ${combat.maxEnergy}`}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-[#c89645] bg-[radial-gradient(circle_at_35%_30%,#38496e,#141a2b)] flex flex-col items-center justify-center shadow-[0_0_20px_rgba(200,150,69,0.22)]"
            >
              <span className="font-mono text-base sm:text-lg font-bold text-[#f8edd6] tabular-nums leading-none">
                {combat.energy}/{combat.maxEnergy}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#cbb382] mt-0.5">
                Energy
              </span>
            </div>

            <button
              type="button"
              onClick={() => onInspectPile('Draw Pile', combat.drawPile)}
              className="px-3 py-2 rounded border border-[#2f293d] bg-[#161320] text-xs font-medium text-[#cfc7da] hover:border-[#c89645] transition-colors font-mono tabular-nums whitespace-nowrap"
            >
              Draw ({combat.drawPile.length})
            </button>
          </div>

          <div
            aria-label="Player Hand"
            className="flex-1 min-w-0 w-full overflow-x-auto pt-4 pb-1 px-2"
          >
            {combat.hand.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-sm text-[#7d748c]">
                No cards in hand. End turn to draw 5 new cards.
              </div>
            ) : (
              <div className="mx-auto flex w-fit items-center gap-2 sm:gap-2.5 flex-nowrap">
                {combat.hand.map((card, index) => {
                  const def = getEffectiveCardDef(card.defId, Boolean(card.upgraded));
                  const affordable =
                    combat.phase === 'player' &&
                    !def.effects.unplayable &&
                    combat.energy >= def.cost;
                  return (
                    <CardVisual
                      key={card.uid}
                      def={def}
                      upgraded={Boolean(card.upgraded)}
                      playable={affordable}
                      selected={selectedCardUid === card.uid}
                      hotkey={index < 9 ? index + 1 : undefined}
                      buttonRef={(el) => {
                        if (el) cardElRefs.current.set(card.uid, el);
                        else cardElRefs.current.delete(card.uid);
                      }}
                      onClick={() => handleCardClick(card)}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex flex-row lg:flex-col gap-1.5">
              <button
                type="button"
                onClick={() => onInspectPile('Discard Pile', combat.discardPile)}
                className="px-3 py-1.5 rounded border border-[#2f293d] bg-[#161320] text-xs font-medium text-[#cfc7da] hover:border-[#c89645] transition-colors font-mono tabular-nums whitespace-nowrap text-left"
              >
                Discard ({combat.discardPile.length})
              </button>

              <button
                type="button"
                onClick={() => onInspectPile('Exhaust Pile', combat.exhaustPile ?? [])}
                className="px-3 py-1.5 rounded border border-[#2f293d] bg-[#161320] text-xs font-medium text-[#b5adc2] hover:border-[#c89645] transition-colors font-mono tabular-nums whitespace-nowrap text-left"
              >
                Exhaust ({combat.exhaustPile?.length ?? 0})
              </button>
            </div>

            <button
              type="button"
              disabled={combat.phase !== 'player'}
              onClick={() => {
                setSelectedCardUid(null);
                onEndTurn();
              }}
              className="px-4 sm:px-5 py-3 rounded border border-[#d8a756] bg-[#c89645] text-[#110e16] font-semibold text-sm tracking-wide hover:bg-[#d8a756] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#f5ebd6]"
            >
              End Turn [E]
            </button>
          </div>
        </div>
      </div>

      {/* Post-Combat Card Rewards Modal */}
      {combat.phase === 'victory' && !combat.isFinalBoss && combat.rewardChoices && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reward-title"
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 px-4"
        >
          <div className="w-full max-w-3xl rounded-lg border border-[#3a314a] bg-[#120f1a] p-6 sm:p-8 shadow-2xl text-center">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#d4a554] mb-2">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>+{combat.goldReward} Gold Claimed</span>
            </div>
            <h2 id="reward-title" className="font-display text-2xl sm:text-3xl font-bold text-[#f4efe6]">
              {combat.isBoss ? `Chapter ${chapter} Boss Defeated` : 'Choose a Card Reward'}
            </h2>
            <p className="text-sm text-[#a69db5] mt-1 mb-6">
              Add one card to your deck, or skip to keep your deck lean.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-5">
              {combat.rewardChoices.map((defId) => (
                <CardVisual
                  key={defId}
                  def={getEffectiveCardDef(defId)}
                  playable={true}
                  onClick={() => onClaimReward(defId)}
                />
              ))}
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => onClaimReward(null)}
                className="px-5 py-2.5 rounded border border-[#393247] bg-[#191524] text-sm font-medium text-[#cfc6d9] hover:border-[#786a91] hover:text-[#f5efe6] transition-colors"
              >
                Skip Card Reward
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

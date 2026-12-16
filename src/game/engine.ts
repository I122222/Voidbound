import { DIFFICULTIES, TOTAL_CAMPAIGN_CHAPTERS } from './biomes';
import {
  createStarterDeck,
  generateContextualCardRewards,
  getCardDef,
  getEffectiveCardDef,
  type RewardContextOptions,
} from './cards';
import {
  ENEMY_ARCHETYPES,
  getIntentForEnemyPhase,
  getScalingForRun,
  pickEncounterForNode,
  spawnEnemy,
} from './enemies';
import { VOID_EVENTS, getEventDef } from './events';
import { NODE_LABELS, createRng, generateMap, getAvailableNodeIds } from './mapGen';
import type {
  CardInstance,
  CardSoundCategory,
  CombatState,
  CombatVfxEvent,
  DelayedCombatEffect,
  DifficultyId,
  EnemyInstance,
  FloatingNumber,
  MapNode,
  MapNodeType,
  RunState,
  ShopItem,
  StatusMap,
  TreasureOption,
} from './types';
import { getCardVfxProfile, getEnemyAttackVfxStyle } from './vfx';

let uidCounter = 1;
export function makeUid(prefix = 'id'): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

export function emptyStatuses(): StatusMap {
  return {
    poison: 0,
    burn: 0,
    weakness: 0,
    vulnerable: 0,
    frail: 0,
    fury: 0,
    thorns: 0,
  };
}

export function shuffleCards<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function calculateAttackDamage(
  baseDamage: number,
  attacker: Pick<StatusMap, 'fury' | 'weakness'>,
  defender: Pick<StatusMap, 'vulnerable'>
): number {
  let dmg = baseDamage + attacker.fury;
  if (attacker.weakness > 0) {
    dmg = Math.floor(dmg * 0.75);
  }
  if (defender.vulnerable > 0) {
    dmg = Math.floor(dmg * 1.5);
  }
  return Math.max(0, dmg);
}

export function calculateBlockGain(baseBlock: number, statuses: Pick<StatusMap, 'frail'>): number {
  if (statuses.frail > 0) {
    return Math.max(0, Math.floor(baseBlock * 0.75));
  }
  return baseBlock;
}

export function createNewRun(
  difficulty: DifficultyId = 'normal',
  seed = Math.floor(Math.random() * 1_000_000_000),
  tormentLevel = 0
): RunState {
  const diff = DIFFICULTIES[difficulty];
  const map = generateMap(seed, 1);
  const deck = createStarterDeck(() => makeUid('card'));
  return {
    seed,
    difficulty,
    tormentLevel,
    chapter: 1,
    playerHp: diff.startingHp,
    playerMaxHp: diff.startingHp,
    maxEnergy: 3,
    gold: diff.startingGold,
    purgeCount: 0,
    nextCombatBuffs: { block: 0, fury: 0, energy: 0 },
    deck,
    map,
    currentNodeId: null,
    chamber: { kind: 'map' },
    stats: {
      combatsWon: 0,
      elitesWon: 0,
      bossesWon: 0,
      cardsPlayed: 0,
      damageDealt: 0,
      chapterReached: 1,
      floorReached: 0,
    },
    outcome: 'active',
  };
}

export function drawCardsFromPiles(
  drawPile: CardInstance[],
  hand: CardInstance[],
  discardPile: CardInstance[],
  count: number,
  rng: () => number = Math.random
): { drawPile: CardInstance[]; hand: CardInstance[]; discardPile: CardInstance[] } {
  let nextDraw = [...drawPile];
  const nextHand = [...hand];
  let nextDiscard = [...discardPile];

  for (let i = 0; i < count; i++) {
    if (nextHand.length >= 10) break;
    if (nextDraw.length === 0) {
      if (nextDiscard.length === 0) break;
      nextDraw = shuffleCards(nextDiscard, rng);
      nextDiscard = [];
    }
    const top = nextDraw.shift();
    if (top) nextHand.push(top);
  }

  return { drawPile: nextDraw, hand: nextHand, discardPile: nextDiscard };
}

export function generateCardRewards(
  count = 3,
  rng: () => number = Math.random,
  tier: 'subdued' | 'standard' | 'enhanced' = 'standard',
  context: RewardContextOptions = {}
): string[] {
  return generateContextualCardRewards(count, tier, rng, context);
}

function buildCombatChamber(
  run: RunState,
  node: MapNode,
  encounterType: 'combat' | 'elite' | 'boss',
  updatedMap: MapNode[],
  nextStats: RunState['stats'],
  rng: () => number,
  notice?: string
): RunState {
  const specs = pickEncounterForNode(
    encounterType,
    run.chapter,
    node.row,
    run.difficulty,
    run.tormentLevel,
    rng
  );
  const enemies: EnemyInstance[] = specs.map((spec, idx) =>
    spawnEnemy(
      spec.id,
      makeUid(`enemy_${idx}`),
      spec.hpScale,
      spec.damageScale,
      spec.startPhase
    )
  );
  const shuffledDeck = shuffleCards(run.deck, rng);
  const drawn = drawCardsFromPiles(shuffledDeck, [], [], 5, rng);

  const chapterGoldBonus = (run.chapter - 1) * 5;
  const rawGold =
    encounterType === 'boss'
      ? 95 + chapterGoldBonus
      : encounterType === 'elite'
        ? 50 + chapterGoldBonus
        : 24 + Math.floor(rng() * 8) + Math.floor(chapterGoldBonus * 0.6);

  const tierMult =
    node.rewardTier === 'enhanced' ? 1.25 : node.rewardTier === 'subdued' ? 0.85 : 1.0;
  const goldReward = Math.round(rawGold * tierMult);

  const isFinalBoss = enemies.some((e) => e.isFinalBoss) && run.difficulty !== 'endless';

  const buffs = run.nextCombatBuffs ?? { block: 0, fury: 0, energy: 0 };
  const startStatuses = emptyStatuses();
  startStatuses.fury = buffs.fury;
  const startEnergy = run.maxEnergy + buffs.energy;
  const startBlock = buffs.block;

  const log = [`Ch. ${run.chapter} · Entered ${NODE_LABELS[encounterType]}.`];
  const activeBlessings: string[] = [];
  if (buffs.block > 0) activeBlessings.push(`+${buffs.block} Block`);
  if (buffs.fury > 0) activeBlessings.push(`+${buffs.fury} Fury`);
  if (buffs.energy > 0) activeBlessings.push(`+${buffs.energy} Energy`);
  if (activeBlessings.length > 0) {
    log.push(`Active blessings: ${activeBlessings.join(', ')}.`);
  }

  const combat: CombatState = {
    nodeId: node.id,
    isElite: encounterType === 'elite',
    isBoss: encounterType === 'boss',
    isFinalBoss,
    turn: 1,
    phase: 'player',
    energy: startEnergy,
    maxEnergy: run.maxEnergy,
    playerBlock: startBlock,
    playerStatuses: startStatuses,
    drawPile: drawn.drawPile,
    hand: drawn.hand,
    discardPile: drawn.discardPile,
    exhaustPile: [],
    activePowers: [],
    playedCardNamesThisTurn: [],
    cardsPlayedThisTurn: 0,
    bladeStacks: 0,
    retainBlockTurns: 0,
    permanentBlock: false,
    turnStartBlock: 0,
    afterimageDmg: 0,
    skillBlockBonus: 0,
    turnStartPlague: { poison: 0, burn: 0 },
    hexBlockOnDebuff: 0,
    delayedEffects: [],
    enemies,
    goldReward,
    rewardChoices: null,
    rewardClaimed: false,
    log,
  };

  return {
    ...run,
    nextCombatBuffs: { block: 0, fury: 0, energy: 0 },
    map: updatedMap,
    currentNodeId: node.id,
    chamber: { kind: 'combat', combat, notice },
    stats: nextStats,
  };
}

function buildShopChamber(
  run: RunState,
  node: MapNode,
  isMerchant: boolean,
  updatedMap: MapNode[],
  nextStats: RunState['stats'],
  rng: () => number,
  notice?: string
): RunState {
  const diff = DIFFICULTIES[run.difficulty];
  const chapterPriceMult = 1 + (run.chapter - 1) * 0.05;
  const cardCount = isMerchant ? 3 : 5;
  const cardIds = generateCardRewards(cardCount, rng, isMerchant ? 'standard' : 'enhanced', {
    deck: run.deck,
    isElite: !isMerchant,
  });
  const discountIndex = cardIds.length > 0 ? Math.floor(rng() * cardIds.length) : -1;
  const purgeCost = Math.round(
    ((isMerchant ? 55 : 65) + run.purgeCount * 25) * diff.shopPriceMult
  );
  const healAmount = isMerchant ? 14 : 20;
  const healCost = Math.round((isMerchant ? 36 : 50) * diff.shopPriceMult * chapterPriceMult);

  const items: ShopItem[] = [
    ...cardIds.map((defId, idx) => {
      const def = getCardDef(defId);
      const base =
        def.rarity === 'legendary'
          ? 110
          : def.rarity === 'rare'
            ? 74
            : def.rarity === 'uncommon'
              ? 56
              : 38;
      const fullCost = Math.round(base * diff.shopPriceMult * chapterPriceMult);
      const isDiscounted = idx === discountIndex;
      const finalCost = isDiscounted ? Math.max(16, Math.round(fullCost * 0.6)) : fullCost;
      return {
        id: `shop_card_${idx}_${defId}`,
        kind: 'card' as const,
        cardDefId: defId,
        cardClass: def.cardClass,
        rarity: def.rarity,
        discounted: isDiscounted,
        originalCost: isDiscounted ? fullCost : undefined,
        label: def.name,
        description: def.description,
        cost: finalCost,
        sold: false,
      };
    }),
    {
      id: 'shop_heal',
      kind: 'heal',
      label: isMerchant ? 'Traveler’s Salve' : 'Crimson Draught',
      description: `Restore ${healAmount} HP immediately.`,
      cost: healCost,
      sold: false,
    },
    isMerchant
      ? {
          id: 'shop_blessing',
          kind: 'blessing',
          blessing: { fury: 2 },
          label: 'Ember Whetstone',
          description: 'Start your next combat with +2 Fury.',
          cost: Math.round(38 * diff.shopPriceMult * chapterPriceMult),
          sold: false,
        }
      : {
          id: 'shop_blessing',
          kind: 'blessing',
          blessing: { block: 10, energy: 1 },
          label: 'Chrono-Ash Vial',
          description: 'Start your next combat with +10 Block and +1 Energy.',
          cost: Math.round(44 * diff.shopPriceMult * chapterPriceMult),
          sold: false,
        },
    {
      id: 'shop_purge',
      kind: 'purge',
      label: isMerchant ? 'Hasty Purge' : 'Sever Memory',
      description: 'Remove 1 card from your deck (once per visit).',
      cost: purgeCost,
      sold: false,
    },
  ];

  return {
    ...run,
    map: updatedMap,
    currentNodeId: node.id,
    chamber: { kind: 'shop', nodeId: node.id, isMerchant, items, notice },
    stats: nextStats,
  };
}

function buildTreasureChamber(
  run: RunState,
  node: MapNode,
  updatedMap: MapNode[],
  nextStats: RunState['stats'],
  rng: () => number,
  notice?: string
): RunState {
  const tierMult = node.rewardTier === 'enhanced' ? 1.2 : 1.0;
  const baseGold = Math.round((40 + (run.chapter - 1) * 6 + Math.floor(rng() * 14)) * tierMult);
  const [cardId] = generateCardRewards(1, rng, 'enhanced', { deck: run.deck, isElite: true });
  const cardDef = getCardDef(cardId);

  const options: TreasureOption[] = [
    {
      id: 'treasure_card',
      kind: 'card',
      cardDefId: cardId,
      label: `Claim ${cardDef.name}`,
      description: `Add ${cardDef.name} (${cardDef.rarity}) to your deck — ${cardDef.description}`,
    },
    {
      id: 'treasure_vitality',
      kind: 'vitality',
      maxHpBonus: 5,
      healBonus: 10,
      label: 'Siphon Astral Vitae',
      description: 'Gain +5 Max HP and restore 10 HP.',
    },
    {
      id: 'treasure_gold',
      kind: 'gold',
      goldBonus: 45 + (run.chapter - 1) * 4,
      label: 'Plunder Gilded Relic Shard',
      description: `Claim an extra +${45 + (run.chapter - 1) * 4} Gold.`,
    },
  ];

  return {
    ...run,
    gold: run.gold + baseGold,
    map: updatedMap,
    currentNodeId: node.id,
    chamber: { kind: 'treasure', nodeId: node.id, baseGold, options, notice },
    stats: nextStats,
  };
}

export function startNodeChamber(
  run: RunState,
  nodeId: string,
  rng: () => number = Math.random
): RunState {
  const available = getAvailableNodeIds(run.map, run.currentNodeId);
  if (!available.includes(nodeId)) {
    return run;
  }

  const node = run.map.find((n) => n.id === nodeId);
  if (!node) return run;

  let resolvedType: MapNodeType = node.type;
  let notice: string | undefined;

  if (node.type === 'unknown') {
    const roll = rng();
    if (roll < 0.34) {
      resolvedType = 'combat';
      notice = 'The mist parts around an ambush — Steel yourself!';
    } else if (roll < 0.68) {
      resolvedType = 'event';
      notice = 'The shrouded path reveals an anomaly in the void.';
    } else if (roll < 0.86) {
      resolvedType = 'treasure';
      notice = 'Through the fog, you uncover an unguarded Vault Chest!';
    } else {
      resolvedType = 'merchant';
      notice = 'A Wandering Merchant emerges from the drifting ash.';
    }
  }

  const updatedMap: MapNode[] = run.map.map((n) =>
    n.id === nodeId
      ? {
          ...n,
          visited: true,
          resolvedType: node.type === 'unknown' ? resolvedType : undefined,
        }
      : n
  );

  const nextStats = {
    ...run.stats,
    chapterReached: Math.max(run.stats.chapterReached, run.chapter),
    floorReached: node.row + 1,
  };

  if (resolvedType === 'combat' || resolvedType === 'elite' || resolvedType === 'boss') {
    return buildCombatChamber(run, node, resolvedType, updatedMap, nextStats, rng, notice);
  }

  if (resolvedType === 'shop' || resolvedType === 'merchant') {
    return buildShopChamber(
      run,
      node,
      resolvedType === 'merchant',
      updatedMap,
      nextStats,
      rng,
      notice
    );
  }

  if (resolvedType === 'treasure') {
    return buildTreasureChamber(run, node, updatedMap, nextStats, rng, notice);
  }

  if (resolvedType === 'rest') {
    return {
      ...run,
      map: updatedMap,
      currentNodeId: node.id,
      chamber: { kind: 'rest', nodeId: node.id, done: false },
      stats: nextStats,
    };
  }

  const eventPool =
    node.routeTag === 'anomaly' && VOID_EVENTS.some((e) => e.dangerous)
      ? rng() < 0.6
        ? VOID_EVENTS.filter((e) => e.dangerous)
        : VOID_EVENTS
      : VOID_EVENTS;
  const ev = eventPool[Math.floor(rng() * eventPool.length)];
  return {
    ...run,
    map: updatedMap,
    currentNodeId: node.id,
    chamber: { kind: 'event', nodeId: node.id, eventId: ev.id, notice },
    stats: nextStats,
  };
}

export interface CombatActionResult {
  run: RunState;
  popups: FloatingNumber[];
  hitIds: string[];
  playerHit: boolean;
  heavyImpact: boolean;
  vfxEvents: CombatVfxEvent[];
  soundCue: 'slash' | 'block' | 'spell' | 'heal' | 'victory' | 'defeat' | 'none';
  cardSoundCategory?: CardSoundCategory;
}

function maybeShiftBossPhase(
  enemy: EnemyInstance,
  damageScale: number,
  popups: FloatingNumber[],
  logLines: string[],
  vfxEvents: CombatVfxEvent[],
  delayMs = 0
): EnemyInstance {
  if (!enemy.isBoss || enemy.hp <= 0) return enemy;
  const arch = ENEMY_ARCHETYPES[enemy.archetypeId];
  if (!arch) return enemy;

  const hpPct = enemy.hp / enemy.maxHp;
  let nextPhase: 1 | 2 | 3 = enemy.phase;
  if (enemy.phase < 3 && hpPct <= 0.33) {
    nextPhase = 3;
  } else if (enemy.phase === 1 && hpPct <= 0.66) {
    nextPhase = 2;
  }

  if (nextPhase !== enemy.phase) {
    const surgeBlock = Math.round((nextPhase === 2 ? 8 : 12) * Math.min(2, 0.7 + damageScale * 0.3));
    const nextStatuses = {
      ...enemy.statuses,
      weakness: 0,
      vulnerable: 0,
      fury: enemy.statuses.fury + (nextPhase === 3 ? 2 : 1),
    };
    popups.push({
      id: makeUid('pop'),
      targetId: enemy.uid,
      text: `Phase ${nextPhase}!`,
      tone: 'buff',
      delayMs,
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: enemy.uid,
      status: 'phase',
      intensity: 'heavy',
      delayMs,
    });
    logLines.push(`${enemy.name} enters Phase ${nextPhase}!`);
    return {
      ...enemy,
      phase: nextPhase,
      block: enemy.block + surgeBlock,
      statuses: nextStatuses,
      turnIndex: 0,
      intent: getIntentForEnemyPhase(arch, nextPhase, 0, damageScale),
    };
  }
  return enemy;
}

function countDistinctDebuffs(statuses: StatusMap): number {
  let count = 0;
  if (statuses.poison > 0) count += 1;
  if (statuses.burn > 0) count += 1;
  if (statuses.weakness > 0) count += 1;
  if (statuses.vulnerable > 0) count += 1;
  if (statuses.frail > 0) count += 1;
  return count;
}

export function playCardInCombat(
  run: RunState,
  cardUid: string,
  targetEnemyUid?: string,
  rng: () => number = Math.random
): CombatActionResult {
  if (run.chamber.kind !== 'combat') {
    return { run, popups: [], hitIds: [], playerHit: false, heavyImpact: false, vfxEvents: [], soundCue: 'none' };
  }
  const combat = run.chamber.combat;
  if (combat.phase !== 'player') {
    return { run, popups: [], hitIds: [], playerHit: false, heavyImpact: false, vfxEvents: [], soundCue: 'none' };
  }

  const cardIdx = combat.hand.findIndex((c) => c.uid === cardUid);
  if (cardIdx === -1) {
    return { run, popups: [], hitIds: [], playerHit: false, heavyImpact: false, vfxEvents: [], soundCue: 'none' };
  }
  const card = combat.hand[cardIdx];
  const def = getEffectiveCardDef(card.defId, Boolean(card.upgraded));

  if (def.effects.unplayable || combat.energy < def.cost) {
    return { run, popups: [], hitIds: [], playerHit: false, heavyImpact: false, vfxEvents: [], soundCue: 'none' };
  }

  const livingEnemies = combat.enemies.filter((e) => e.hp > 0);
  if (livingEnemies.length === 0) {
    return { run, popups: [], hitIds: [], playerHit: false, heavyImpact: false, vfxEvents: [], soundCue: 'none' };
  }

  let resolvedTargetId = targetEnemyUid;
  if (def.target === 'single') {
    if (!resolvedTargetId && livingEnemies.length === 1) {
      resolvedTargetId = livingEnemies[0].uid;
    }
    const targetExists = livingEnemies.some((e) => e.uid === resolvedTargetId);
    if (!targetExists) {
      return { run, popups: [], hitIds: [], playerHit: false, heavyImpact: false, vfxEvents: [], soundCue: 'none' };
    }
  }

  const popups: FloatingNumber[] = [];
  const hitIds: string[] = [];
  const vfxEvents: CombatVfxEvent[] = [];
  const affectedTargetIds: string[] = [];
  const blockedIds: string[] = [];
  const logLines: string[] = [`Played ${def.name}.`];
  let playerHit = false;
  let nextPlayerHp = run.playerHp;
  let nextPlayerBlock = combat.playerBlock;
  const nextPlayerStatuses = { ...combat.playerStatuses };
  let nextEnergy = combat.energy - def.cost;
  let totalDealtThisCard = 0;
  const vfxProfile = getCardVfxProfile(def);
  let heavyImpact = vfxProfile.heavy && def.type === 'attack';

  const cardsPlayedBefore = combat.cardsPlayedThisTurn ?? 0;
  const isRepeatedCardName = combat.playedCardNamesThisTurn.includes(def.name);
  const nextPlayedNames = [...combat.playedCardNamesThisTurn, def.name];
  const nextCardsPlayedThisTurn = cardsPlayedBefore + 1;

  const nextHand = combat.hand.filter((c) => c.uid !== cardUid);
  const goesToExhaust = Boolean(def.effects.exhaust || def.type === 'power');
  const nextDiscard = goesToExhaust ? [...combat.discardPile] : [...combat.discardPile, card];
  const nextExhaust = goesToExhaust ? [...(combat.exhaustPile ?? []), card] : [...(combat.exhaustPile ?? [])];
  const nextActivePowers =
    def.type === 'power' ? [...(combat.activePowers ?? []), def.name] : [...(combat.activePowers ?? [])];
  let nextDraw = [...combat.drawPile];

  let nextBladeStacks = combat.bladeStacks ?? 0;
  let bladeBonusDamage = 0;
  if (def.type === 'attack' && def.effects.damage !== undefined && nextBladeStacks > 0) {
    bladeBonusDamage = nextBladeStacks * 2;
    nextBladeStacks = 0;
  }

  let nextRetainBlockTurns = combat.retainBlockTurns ?? 0;
  let nextPermanentBlock = combat.permanentBlock ?? false;
  let nextTurnStartBlock = combat.turnStartBlock ?? 0;
  let nextAfterimageDmg = combat.afterimageDmg ?? 0;
  let nextSkillBlockBonus = combat.skillBlockBonus ?? 0;
  const nextTurnStartPlague = { ...(combat.turnStartPlague ?? { poison: 0, burn: 0 }) };
  let nextHexBlockOnDebuff = combat.hexBlockOnDebuff ?? 0;
  const nextDelayedEffects: DelayedCombatEffect[] = [...(combat.delayedEffects ?? [])];

  const grantPlayerBlock = (rawAmt: number, labelSuffix = '') => {
    if (rawAmt <= 0) return;
    const gained = calculateBlockGain(rawAmt, nextPlayerStatuses);
    nextPlayerBlock += gained;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `+${gained} Block${labelSuffix}`,
      tone: 'block',
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'block',
      intensity: gained >= 10 ? 'heavy' : 'light',
    });
  };

  if (def.effects.selfDamage) {
    nextPlayerHp = Math.max(0, nextPlayerHp - def.effects.selfDamage);
    playerHit = true;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `-${def.effects.selfDamage}`,
      tone: 'damage',
    });
  }

  if (def.effects.selfWeakness) {
    nextPlayerStatuses.weakness += def.effects.selfWeakness;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `+${def.effects.selfWeakness} Weak`,
      tone: 'buff',
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'weakness',
      intensity: 'light',
    });
  }

  if (def.effects.energy) {
    nextEnergy += def.effects.energy;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `+${def.effects.energy} Energy`,
      tone: 'buff',
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'fury',
      intensity: 'light',
    });
  }

  // Spiked Citadel power bonus when playing a Skill
  if (def.type === 'skill' && nextSkillBlockBonus > 0) {
    grantPlayerBlock(nextSkillBlockBonus);
  }

  if (def.effects.block) {
    grantPlayerBlock(def.effects.block);
  }

  if (def.effects.blockPerEnemy) {
    grantPlayerBlock(def.effects.blockPerEnemy * livingEnemies.length);
  }

  if (def.effects.blockBaseBeforeDouble) {
    grantPlayerBlock(def.effects.blockBaseBeforeDouble);
  }
  if (def.effects.doubleBlock && nextPlayerBlock > 0) {
    const doubledBonus = nextPlayerBlock;
    nextPlayerBlock *= 2;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `+${doubledBonus} Block`,
      tone: 'block',
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'block',
      intensity: 'heavy',
    });
  }

  if (def.effects.bladeStacks) {
    nextBladeStacks += def.effects.bladeStacks;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `+${def.effects.bladeStacks} Blades`,
      tone: 'buff',
    });
  }

  if (def.effects.fury) {
    nextPlayerStatuses.fury += def.effects.fury;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `+${def.effects.fury} Fury`,
      tone: 'buff',
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'fury',
      intensity: 'heavy',
    });
  }

  if (
    def.effects.bonusFuryAtCards &&
    cardsPlayedBefore >= def.effects.bonusFuryAtCards.minOtherCards
  ) {
    const bonusFury = def.effects.bonusFuryAtCards.fury;
    nextPlayerStatuses.fury += bonusFury;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `+${bonusFury} Fury`,
      tone: 'buff',
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'fury',
      intensity: 'heavy',
    });
  }

  if (def.effects.thorns) {
    nextPlayerStatuses.thorns += def.effects.thorns;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `+${def.effects.thorns} Thorns`,
      tone: 'buff',
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'thorns',
      intensity: 'heavy',
    });
  }

  if (def.effects.retainBlockThisTurn) {
    nextRetainBlockTurns = Math.max(nextRetainBlockTurns, 1);
  }
  if (def.effects.permanentBlock) {
    nextPermanentBlock = true;
  }
  if (def.effects.turnStartBlock) {
    nextTurnStartBlock += def.effects.turnStartBlock;
  }
  if (def.effects.afterimageDmg) {
    nextAfterimageDmg += def.effects.afterimageDmg;
  }
  if (def.effects.skillBlockBonus) {
    nextSkillBlockBonus += def.effects.skillBlockBonus;
  }
  if (def.effects.turnStartPlague) {
    nextTurnStartPlague.poison += def.effects.turnStartPlague.poison;
    nextTurnStartPlague.burn += def.effects.turnStartPlague.burn;
  }
  if (def.effects.hexBlockOnDebuff) {
    nextHexBlockOnDebuff += def.effects.hexBlockOnDebuff;
  }
  if (def.effects.delayed) {
    nextDelayedEffects.push({ ...def.effects.delayed, sourceName: def.name });
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: 'Echo Queued',
      tone: 'buff',
    });
  }

  const { damageScale } = getScalingForRun(run.chapter, run.difficulty, run.tormentLevel);
  let spreadBurnToOthers = 0;
  let appliedAnyDebuff = false;
  let blockFromPoisonAmount = 0;

  let nextEnemies = combat.enemies.map((enemy) => {
    if (enemy.hp <= 0) return enemy;

    let hp = enemy.hp;
    let block = enemy.block;
    const statuses = { ...enemy.statuses };

    // Echo Spite passive: punishes repeating a card name in the same turn
    if (isRepeatedCardName && enemy.passive === 'echo_spite') {
      statuses.fury += 1;
      popups.push({
        id: makeUid('pop'),
        targetId: enemy.uid,
        text: '+1 Fury (Echo)',
        tone: 'buff',
      });
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'fury',
        intensity: 'light',
      });
      logLines.push(`${enemy.name}'s Echo Spite triggered (+1 Fury).`);
    }

    const affects =
      def.target === 'all' || (def.target === 'single' && enemy.uid === resolvedTargetId);
    if (!affects) return { ...enemy, statuses };

    affectedTargetIds.push(enemy.uid);

    if (def.effects.damage !== undefined) {
      const hits = def.effects.hits ?? 1;
      let baseDmg = def.effects.damage + bladeBonusDamage;
      if (def.effects.damageFromBlock) {
        baseDmg = Math.max(
          def.effects.minBlockDamage ?? 0,
          nextPlayerBlock + (def.effects.bonusBlockDamage ?? 0)
        );
      }
      if (def.effects.damagePerCardPlayedThisTurn) {
        baseDmg += cardsPlayedBefore * def.effects.damagePerCardPlayedThisTurn;
      }
      if (def.effects.damagePerDistinctDebuff) {
        baseDmg += countDistinctDebuffs(statuses) * def.effects.damagePerDistinctDebuff;
      }
      if (def.effects.detonatePoison) {
        baseDmg += statuses.poison * 2;
      }
      if (baseDmg >= 12) heavyImpact = true;

      for (let h = 0; h < hits; h++) {
        if (hp <= 0) break;
        const dmg = calculateAttackDamage(baseDmg, nextPlayerStatuses, statuses);
        const blocked = Math.min(block, dmg);
        block -= blocked;
        const hpLoss = dmg - blocked;
        hp = Math.max(0, hp - hpLoss);
        totalDealtThisCard += hpLoss;
        hitIds.push(enemy.uid);

        if (blocked > 0) {
          blockedIds.push(enemy.uid);
          vfxEvents.push({
            id: makeUid('vfx'),
            kind: 'status_fx',
            targetId: enemy.uid,
            status: 'block',
            intensity: 'light',
            delayMs: h * 90,
          });
        }

        if (hpLoss > 0) {
          popups.push({
            id: makeUid('pop'),
            targetId: enemy.uid,
            text: `-${hpLoss}`,
            tone: 'damage',
            delayMs: h * 90,
          });
        } else if (blocked > 0) {
          popups.push({
            id: makeUid('pop'),
            targetId: enemy.uid,
            text: 'Blocked',
            tone: 'block',
            delayMs: h * 90,
          });
        }

        // Thorns reflection on attack hit
        if (statuses.thorns > 0 && nextPlayerHp > 0) {
          const thornDmg = statuses.thorns;
          const thornBlocked = Math.min(nextPlayerBlock, thornDmg);
          nextPlayerBlock -= thornBlocked;
          const thornHpLoss = thornDmg - thornBlocked;
          vfxEvents.push({
            id: makeUid('vfx'),
            kind: 'status_fx',
            targetId: enemy.uid,
            status: 'thorns',
            intensity: 'light',
            delayMs: h * 90 + 40,
          });
          if (thornBlocked > 0) {
            vfxEvents.push({
              id: makeUid('vfx'),
              kind: 'status_fx',
              targetId: 'player',
              status: 'block',
              intensity: 'light',
              delayMs: h * 90 + 60,
            });
          }
          if (thornHpLoss > 0) {
            nextPlayerHp = Math.max(0, nextPlayerHp - thornHpLoss);
            playerHit = true;
            popups.push({
              id: makeUid('pop'),
              targetId: 'player',
              text: `-${thornHpLoss} Thorns`,
              tone: 'damage',
              delayMs: h * 90 + 60,
            });
          }
        }

        // Ash Aura passive applies 1 Burn on attack hit
        if (enemy.passive === 'ash_aura' && nextPlayerHp > 0) {
          nextPlayerStatuses.burn += 1;
          popups.push({
            id: makeUid('pop'),
            targetId: 'player',
            text: '+1 Burn',
            tone: 'burn',
            delayMs: h * 90 + 50,
          });
          vfxEvents.push({
            id: makeUid('vfx'),
            kind: 'status_fx',
            targetId: 'player',
            status: 'burn',
            intensity: 'light',
            delayMs: h * 90 + 50,
          });
        }
      }
    }

    if (hp > 0) {
      if (def.effects.poison) {
        statuses.poison += def.effects.poison;
        appliedAnyDebuff = true;
        popups.push({
          id: makeUid('pop'),
          targetId: enemy.uid,
          text: `+${def.effects.poison} Poison`,
          tone: 'poison',
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: enemy.uid,
          status: 'poison',
          intensity: 'light',
        });
      }
      if (def.effects.doublePoisonCap && statuses.poison > 0) {
        const added = Math.min(def.effects.doublePoisonCap, statuses.poison);
        statuses.poison += added;
        appliedAnyDebuff = true;
        popups.push({
          id: makeUid('pop'),
          targetId: enemy.uid,
          text: `+${added} Poison`,
          tone: 'poison',
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: enemy.uid,
          status: 'poison',
          intensity: 'heavy',
        });
      }
      if (def.effects.blockFromTargetPoisonCap) {
        blockFromPoisonAmount = Math.min(def.effects.blockFromTargetPoisonCap, statuses.poison);
      }
      if (def.effects.burn) {
        statuses.burn += def.effects.burn;
        appliedAnyDebuff = true;
        popups.push({
          id: makeUid('pop'),
          targetId: enemy.uid,
          text: `+${def.effects.burn} Burn`,
          tone: 'burn',
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: enemy.uid,
          status: 'burn',
          intensity: 'light',
        });
      }
      if (def.effects.spreadBurnHalf && statuses.burn > 0) {
        spreadBurnToOthers = Math.floor(statuses.burn / 2);
      }
      if (def.effects.weakness) {
        statuses.weakness += def.effects.weakness;
        appliedAnyDebuff = true;
        popups.push({
          id: makeUid('pop'),
          targetId: enemy.uid,
          text: `+${def.effects.weakness} Weak`,
          tone: 'buff',
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: enemy.uid,
          status: 'weakness',
          intensity: 'light',
        });
      }
      if (def.effects.vulnerable) {
        statuses.vulnerable += def.effects.vulnerable;
        appliedAnyDebuff = true;
        popups.push({
          id: makeUid('pop'),
          targetId: enemy.uid,
          text: `+${def.effects.vulnerable} Vuln`,
          tone: 'buff',
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: enemy.uid,
          status: 'vulnerable',
          intensity: 'light',
        });
      }
    }

    const updated = { ...enemy, hp, block, statuses };
    return maybeShiftBossPhase(updated, damageScale, popups, logLines, vfxEvents);
  });

  // Post-hit effects: halve Block (Aegis Shatter), Siphon Toxin Block, Hex Resonance Block, Burn spread
  if (def.effects.halveBlock) {
    nextPlayerBlock = Math.floor(nextPlayerBlock / 2);
  }
  if (blockFromPoisonAmount > 0) {
    grantPlayerBlock(blockFromPoisonAmount);
  }
  if (appliedAnyDebuff && nextHexBlockOnDebuff > 0) {
    grantPlayerBlock(nextHexBlockOnDebuff);
  }
  if (spreadBurnToOthers > 0) {
    nextEnemies = nextEnemies.map((enemy) => {
      if (enemy.hp <= 0 || enemy.uid === resolvedTargetId) return enemy;
      popups.push({
        id: makeUid('pop'),
        targetId: enemy.uid,
        text: `+${spreadBurnToOthers} Burn`,
        tone: 'burn',
        delayMs: 80,
      });
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'burn',
        intensity: 'light',
        delayMs: 80,
      });
      return {
        ...enemy,
        statuses: { ...enemy.statuses, burn: enemy.statuses.burn + spreadBurnToOthers },
      };
    });
  }

  // Phantom Mirror power: triggers echo damage to a random living enemy on Attack play
  if (def.type === 'attack' && combat.afterimageDmg > 0) {
    const aliveList = nextEnemies.filter((e) => e.hp > 0);
    if (aliveList.length > 0) {
      const targetEcho = aliveList[Math.floor(rng() * aliveList.length)];
      nextEnemies = nextEnemies.map((enemy) => {
        if (enemy.uid !== targetEcho.uid) return enemy;
        const dmg = calculateAttackDamage(combat.afterimageDmg, nextPlayerStatuses, enemy.statuses);
        const blocked = Math.min(enemy.block, dmg);
        const hpLoss = dmg - blocked;
        const nextHp = Math.max(0, enemy.hp - hpLoss);
        totalDealtThisCard += hpLoss;
        hitIds.push(enemy.uid);
        popups.push({
          id: makeUid('pop'),
          targetId: enemy.uid,
          text: hpLoss > 0 ? `-${hpLoss} Echo` : 'Blocked',
          tone: hpLoss > 0 ? 'damage' : 'block',
          delayMs: 120,
        });
        const updated = { ...enemy, hp: nextHp, block: enemy.block - blocked };
        return maybeShiftBossPhase(updated, damageScale, popups, logLines, vfxEvents, 120);
      });
    }
  }

  vfxEvents.unshift({
    id: makeUid('vfx'),
    kind: 'player_card',
    cardUid,
    cardDefId: def.id,
    style: vfxProfile.style,
    playerAnim: vfxProfile.playerAnim,
    targetIds: def.target === 'self' ? ['player'] : affectedTargetIds,
    heavy: heavyImpact,
    blockedIds,
  });

  let finalHand = nextHand;
  let finalDiscard = nextDiscard;
  const totalDraw =
    (def.effects.draw ?? 0) + (cardsPlayedBefore > 0 ? (def.effects.drawIfCombo ?? 0) : 0);
  if (totalDraw > 0 && nextPlayerHp > 0) {
    const drawn = drawCardsFromPiles(nextDraw, nextHand, nextDiscard, totalDraw, rng);
    nextDraw = drawn.drawPile;
    finalHand = drawn.hand;
    finalDiscard = drawn.discardPile;
  }

  if (def.effects.discardRandom && finalHand.length > 0 && nextPlayerHp > 0) {
    const discardCount = Math.min(def.effects.discardRandom, finalHand.length);
    const workingHand = [...finalHand];
    const extraDiscards: CardInstance[] = [];
    for (let d = 0; d < discardCount; d++) {
      const idx = Math.floor(rng() * workingHand.length);
      const [removed] = workingHand.splice(idx, 1);
      if (removed) {
        extraDiscards.push(removed);
        logLines.push(`Discarded ${getEffectiveCardDef(removed.defId, Boolean(removed.upgraded)).name}.`);
      }
    }
    finalHand = workingHand;
    finalDiscard = [...finalDiscard, ...extraDiscards];
  }

  const anyEnemyAlive = nextEnemies.some((e) => e.hp > 0);
  let nextPhase: CombatState['phase'] = 'player';
  let rewardChoices = combat.rewardChoices;
  let nextGold = run.gold;
  let nextOutcome = run.outcome;
  let nextCombatsWon = run.stats.combatsWon;
  let nextElitesWon = run.stats.elitesWon;
  let nextBossesWon = run.stats.bossesWon;
  let soundCue: CombatActionResult['soundCue'] =
    def.type === 'attack' ? 'slash' : def.effects.block ? 'block' : 'spell';

  if (nextPlayerHp <= 0) {
    nextPhase = 'defeat';
    nextOutcome = 'defeat';
    soundCue = 'defeat';
  } else if (!anyEnemyAlive) {
    nextPhase = 'victory';
    nextGold += combat.goldReward;
    nextCombatsWon += 1;
    if (combat.isElite) nextElitesWon += 1;
    if (combat.isBoss) nextBossesWon += 1;
    if (combat.isFinalBoss) {
      nextOutcome = 'victory';
      rewardChoices = null;
    } else {
      const node = run.map.find((n) => n.id === combat.nodeId);
      const tier = combat.isElite || combat.isBoss ? 'enhanced' : node?.rewardTier ?? 'standard';
      rewardChoices = generateCardRewards(3, rng, tier, {
        deck: run.deck,
        isBoss: combat.isBoss,
        isElite: combat.isElite,
      });
    }
    soundCue = 'victory';
  }

  const updatedCombat: CombatState = {
    ...combat,
    phase: nextPhase,
    energy: nextEnergy,
    playerBlock: nextPlayerBlock,
    playerStatuses: nextPlayerStatuses,
    drawPile: nextDraw,
    hand: finalHand,
    discardPile: finalDiscard,
    exhaustPile: nextExhaust,
    activePowers: nextActivePowers,
    playedCardNamesThisTurn: nextPlayedNames,
    cardsPlayedThisTurn: nextCardsPlayedThisTurn,
    bladeStacks: nextBladeStacks,
    retainBlockTurns: nextRetainBlockTurns,
    permanentBlock: nextPermanentBlock,
    turnStartBlock: nextTurnStartBlock,
    afterimageDmg: nextAfterimageDmg,
    skillBlockBonus: nextSkillBlockBonus,
    turnStartPlague: nextTurnStartPlague,
    hexBlockOnDebuff: nextHexBlockOnDebuff,
    delayedEffects: nextDelayedEffects,
    enemies: nextEnemies,
    rewardChoices,
    log: [...combat.log, ...logLines].slice(-8),
  };

  return {
    run: {
      ...run,
      playerHp: nextPlayerHp,
      gold: nextGold,
      chamber: { kind: 'combat', combat: updatedCombat },
      stats: {
        ...run.stats,
        cardsPlayed: run.stats.cardsPlayed + 1,
        damageDealt: run.stats.damageDealt + totalDealtThisCard,
        combatsWon: nextCombatsWon,
        elitesWon: nextElitesWon,
        bossesWon: nextBossesWon,
      },
      outcome: nextOutcome,
    },
    popups,
    hitIds,
    playerHit,
    heavyImpact,
    vfxEvents,
    soundCue,
    cardSoundCategory: def.soundCategory,
  };
}

export function endPlayerTurn(
  run: RunState,
  rng: () => number = Math.random
): CombatActionResult {
  if (run.chamber.kind !== 'combat') {
    return { run, popups: [], hitIds: [], playerHit: false, heavyImpact: false, vfxEvents: [], soundCue: 'none' };
  }
  const combat = run.chamber.combat;
  if (combat.phase !== 'player') {
    return { run, popups: [], hitIds: [], playerHit: false, heavyImpact: false, vfxEvents: [], soundCue: 'none' };
  }

  const popups: FloatingNumber[] = [];
  const hitIds: string[] = [];
  const vfxEvents: CombatVfxEvent[] = [];
  let playerHit = false;
  let heavyImpact = false;
  let nextPlayerHp = run.playerHp;
  let nextPlayerBlock = combat.playerBlock;
  const nextPlayerStatuses = { ...combat.playerStatuses };
  const logLines: string[] = [];
  let totalDealt = 0;

  const retainedHand = combat.hand.filter((c) => {
    const d = getEffectiveCardDef(c.defId, Boolean(c.upgraded));
    return Boolean(d.effects.retain);
  });
  const discardedFromHand = combat.hand.filter((c) => {
    const d = getEffectiveCardDef(c.defId, Boolean(c.upgraded));
    return !d.effects.retain;
  });

  const nextDiscard = [...combat.discardPile, ...discardedFromHand];
  const nextDraw = [...combat.drawPile];
  const { hpScale, damageScale } = getScalingForRun(run.chapter, run.difficulty, run.tormentLevel);
  const summonedEnemies: EnemyInstance[] = [];
  let activeEnemyIndex = 0;

  let nextEnemies = combat.enemies.map((enemy) => {
    if (enemy.hp <= 0) return enemy;

    const actionDelayMs = activeEnemyIndex * 180;
    activeEnemyIndex += 1;

    let hp = enemy.hp;
    let block = 0;
    const statuses = { ...enemy.statuses };

    // Ritual Fury passive
    if (enemy.passive === 'ritual_fury') {
      statuses.fury += 1;
      popups.push({
        id: makeUid('pop'),
        targetId: enemy.uid,
        text: '+1 Fury',
        tone: 'buff',
      });
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'fury',
        intensity: 'light',
      });
    }

    // Poison ticks at start of enemy turn (pierces block)
    if (statuses.poison > 0) {
      const poisonDmg = statuses.poison;
      hp = Math.max(0, hp - poisonDmg);
      totalDealt += poisonDmg;
      hitIds.push(enemy.uid);
      popups.push({
        id: makeUid('pop'),
        targetId: enemy.uid,
        text: `-${poisonDmg} Poison`,
        tone: 'poison',
      });
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'poison',
        intensity: poisonDmg >= 6 ? 'heavy' : 'light',
      });
      statuses.poison = Math.max(0, statuses.poison - 1);
      logLines.push(`${enemy.name} suffered ${poisonDmg} Poison.`);
    }

    if (hp <= 0) {
      return { ...enemy, hp: 0, block: 0, statuses };
    }

    // Execute intent
    const intent = enemy.intent;
    let didHitPlayer = false;
    let didBlockByPlayer = false;
    const summonedForEnemy: string[] = [];

    if (intent.kind === 'charge') {
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'charge',
        intensity: 'heavy',
        delayMs: actionDelayMs,
      });
    }

    if (intent.block) {
      block += intent.block;
      popups.push({
        id: makeUid('pop'),
        targetId: enemy.uid,
        text: `+${intent.block} Block`,
        tone: 'block',
        delayMs: actionDelayMs,
      });
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'block',
        intensity: intent.block >= 10 ? 'heavy' : 'light',
        delayMs: actionDelayMs,
      });
    }
    if (intent.fury) {
      statuses.fury += intent.fury;
      popups.push({
        id: makeUid('pop'),
        targetId: enemy.uid,
        text: `+${intent.fury} Fury`,
        tone: 'buff',
        delayMs: actionDelayMs,
      });
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'fury',
        intensity: 'heavy',
        delayMs: actionDelayMs,
      });
    }
    if (intent.thorns) {
      statuses.thorns += intent.thorns;
      popups.push({
        id: makeUid('pop'),
        targetId: enemy.uid,
        text: `+${intent.thorns} Thorns`,
        tone: 'buff',
        delayMs: actionDelayMs,
      });
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'thorns',
        intensity: 'heavy',
        delayMs: actionDelayMs,
      });
    }
    if (intent.heal) {
      const healed = Math.min(enemy.maxHp - hp, intent.heal);
      hp += healed;
      if (healed > 0) {
        popups.push({
          id: makeUid('pop'),
          targetId: enemy.uid,
          text: `+${healed} HP`,
          tone: 'heal',
          delayMs: actionDelayMs,
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: enemy.uid,
          status: 'heal',
          intensity: 'heavy',
          delayMs: actionDelayMs,
        });
      }
    }
    if (intent.summonId) {
      const livingCount =
        combat.enemies.filter((e) => e.hp > 0).length + summonedEnemies.length;
      if (livingCount < 3) {
        const minion = spawnEnemy(
          intent.summonId,
          makeUid('summon'),
          hpScale * 0.85,
          damageScale,
          0
        );
        summonedEnemies.push(minion);
        summonedForEnemy.push(minion.uid);
        popups.push({
          id: makeUid('pop'),
          targetId: enemy.uid,
          text: `Summoned ${minion.name}`,
          tone: 'buff',
          delayMs: actionDelayMs,
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: minion.uid,
          status: 'summon',
          intensity: 'heavy',
          delayMs: actionDelayMs,
        });
      }
    }

    if (intent.damage !== undefined) {
      const hits = intent.hits ?? 1;
      for (let h = 0; h < hits; h++) {
        if (nextPlayerHp <= 0) break;
        const hitDelay = actionDelayMs + h * 110;
        const dmg = calculateAttackDamage(intent.damage, statuses, nextPlayerStatuses);
        const blocked = Math.min(nextPlayerBlock, dmg);
        nextPlayerBlock -= blocked;
        const hpLoss = dmg - blocked;
        nextPlayerHp = Math.max(0, nextPlayerHp - hpLoss);

        if (blocked > 0) {
          didBlockByPlayer = true;
          vfxEvents.push({
            id: makeUid('vfx'),
            kind: 'status_fx',
            targetId: 'player',
            status: 'block',
            intensity: hpLoss === 0 ? 'heavy' : 'light',
            delayMs: hitDelay + 80,
          });
        }

        if (hpLoss > 0) {
          playerHit = true;
          didHitPlayer = true;
          popups.push({
            id: makeUid('pop'),
            targetId: 'player',
            text: `-${hpLoss}`,
            tone: 'damage',
            delayMs: hitDelay + 80,
          });
          if (blocked > 0) {
            popups.push({
              id: makeUid('pop'),
              targetId: 'player',
              text: `Blocked (${blocked})`,
              tone: 'block',
              delayMs: hitDelay + 90,
            });
          }
        } else if (blocked > 0) {
          popups.push({
            id: makeUid('pop'),
            targetId: 'player',
            text: 'Blocked',
            tone: 'block',
            delayMs: hitDelay + 80,
          });
        }

        // Player Thorns counterattack reflection
        if (nextPlayerStatuses.thorns > 0 && hp > 0) {
          const thornDmg = nextPlayerStatuses.thorns;
          const thornBlocked = Math.min(block, thornDmg);
          block -= thornBlocked;
          const thornHpLoss = thornDmg - thornBlocked;
          totalDealt += thornHpLoss;
          hp = Math.max(0, hp - thornHpLoss);
          if (thornHpLoss > 0) hitIds.push(enemy.uid);
          vfxEvents.push({
            id: makeUid('vfx'),
            kind: 'status_fx',
            targetId: 'player',
            status: 'thorns',
            intensity: 'light',
            delayMs: hitDelay + 95,
          });
          popups.push({
            id: makeUid('pop'),
            targetId: enemy.uid,
            text: thornHpLoss > 0 ? `-${thornHpLoss} Thorns` : 'Blocked',
            tone: thornHpLoss > 0 ? 'damage' : 'block',
            delayMs: hitDelay + 100,
          });
        }
      }
    }

    const isHeavyAction =
      enemy.isBoss ||
      intent.kind === 'charge' ||
      (intent.damage !== undefined && intent.damage >= 14);
    if (isHeavyAction) heavyImpact = true;

    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'enemy_action',
      enemyUid: enemy.uid,
      attackStyle: getEnemyAttackVfxStyle(enemy),
      intentKind: intent.kind,
      isBoss: enemy.isBoss,
      heavy: isHeavyAction,
      hitPlayer: didHitPlayer,
      blockedByPlayer: didBlockByPlayer,
      summonedUids: summonedForEnemy,
      delayMs: actionDelayMs,
    });

    logLines.push(`${enemy.name} used ${intent.label}.`);

    if (nextPlayerHp > 0) {
      if (intent.poison) {
        nextPlayerStatuses.poison += intent.poison;
        popups.push({
          id: makeUid('pop'),
          targetId: 'player',
          text: `+${intent.poison} Poison`,
          tone: 'poison',
          delayMs: actionDelayMs + 90,
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: 'player',
          status: 'poison',
          intensity: 'light',
          delayMs: actionDelayMs + 90,
        });
      }
      if (intent.burn) {
        nextPlayerStatuses.burn += intent.burn;
        popups.push({
          id: makeUid('pop'),
          targetId: 'player',
          text: `+${intent.burn} Burn`,
          tone: 'burn',
          delayMs: actionDelayMs + 90,
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: 'player',
          status: 'burn',
          intensity: 'light',
          delayMs: actionDelayMs + 90,
        });
      }
      if (intent.weakness) {
        nextPlayerStatuses.weakness += intent.weakness;
        popups.push({
          id: makeUid('pop'),
          targetId: 'player',
          text: `+${intent.weakness} Weak`,
          tone: 'buff',
          delayMs: actionDelayMs + 90,
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: 'player',
          status: 'weakness',
          intensity: 'light',
          delayMs: actionDelayMs + 90,
        });
      }
      if (intent.vulnerable) {
        nextPlayerStatuses.vulnerable += intent.vulnerable;
        popups.push({
          id: makeUid('pop'),
          targetId: 'player',
          text: `+${intent.vulnerable} Vuln`,
          tone: 'buff',
          delayMs: actionDelayMs + 90,
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: 'player',
          status: 'vulnerable',
          intensity: 'light',
          delayMs: actionDelayMs + 90,
        });
      }
      if (intent.frail) {
        nextPlayerStatuses.frail += intent.frail;
        popups.push({
          id: makeUid('pop'),
          targetId: 'player',
          text: `+${intent.frail} Frail`,
          tone: 'buff',
          delayMs: actionDelayMs + 90,
        });
        vfxEvents.push({
          id: makeUid('vfx'),
          kind: 'status_fx',
          targetId: 'player',
          status: 'frail',
          intensity: 'light',
          delayMs: actionDelayMs + 90,
        });
      }
    }

    // Burn ticks at end of turn
    if (statuses.burn > 0 && hp > 0) {
      const burnDmg = statuses.burn;
      const blocked = Math.min(block, burnDmg);
      block -= blocked;
      const hpLoss = burnDmg - blocked;
      hp = Math.max(0, hp - hpLoss);
      totalDealt += hpLoss;
      hitIds.push(enemy.uid);
      popups.push({
        id: makeUid('pop'),
        targetId: enemy.uid,
        text: `-${burnDmg} Burn`,
        tone: 'burn',
        delayMs: actionDelayMs + 110,
      });
      vfxEvents.push({
        id: makeUid('vfx'),
        kind: 'status_fx',
        targetId: enemy.uid,
        status: 'burn',
        intensity: burnDmg >= 6 ? 'heavy' : 'light',
        delayMs: actionDelayMs + 110,
      });
      statuses.burn = Math.floor(statuses.burn / 2);
    }

    statuses.weakness = Math.max(0, statuses.weakness - 1);
    statuses.vulnerable = Math.max(0, statuses.vulnerable - 1);
    statuses.frail = Math.max(0, statuses.frail - 1);

    const nextIdx = enemy.turnIndex + 1;
    const arch = ENEMY_ARCHETYPES[enemy.archetypeId];
    const updatedEnemy: EnemyInstance = {
      ...enemy,
      hp,
      block,
      statuses,
      turnIndex: nextIdx,
      intent: arch ? getIntentForEnemyPhase(arch, enemy.phase, nextIdx, damageScale) : enemy.intent,
    };
    return maybeShiftBossPhase(updatedEnemy, damageScale, popups, logLines, vfxEvents, actionDelayMs + 120);
  });

  const endStatusDelay = activeEnemyIndex * 180;

  // Resolve player Burn / Poison
  if (nextPlayerHp > 0 && nextPlayerStatuses.burn > 0) {
    const burnDmg = nextPlayerStatuses.burn;
    const blocked = Math.min(nextPlayerBlock, burnDmg);
    nextPlayerBlock -= blocked;
    const hpLoss = burnDmg - blocked;
    nextPlayerHp = Math.max(0, nextPlayerHp - hpLoss);
    if (hpLoss > 0) playerHit = true;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `-${burnDmg} Burn`,
      tone: 'burn',
      delayMs: endStatusDelay,
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'burn',
      intensity: burnDmg >= 5 ? 'heavy' : 'light',
      delayMs: endStatusDelay,
    });
    nextPlayerStatuses.burn = Math.floor(nextPlayerStatuses.burn / 2);
  }

  if (nextPlayerHp > 0 && nextPlayerStatuses.poison > 0) {
    const poisonDmg = nextPlayerStatuses.poison;
    nextPlayerHp = Math.max(0, nextPlayerHp - poisonDmg);
    playerHit = true;
    popups.push({
      id: makeUid('pop'),
      targetId: 'player',
      text: `-${poisonDmg} Poison`,
      tone: 'poison',
      delayMs: endStatusDelay + 40,
    });
    vfxEvents.push({
      id: makeUid('vfx'),
      kind: 'status_fx',
      targetId: 'player',
      status: 'poison',
      intensity: poisonDmg >= 5 ? 'heavy' : 'light',
      delayMs: endStatusDelay + 40,
    });
    nextPlayerStatuses.poison = Math.max(0, nextPlayerStatuses.poison - 1);
  }

  nextPlayerStatuses.weakness = Math.max(0, nextPlayerStatuses.weakness - 1);
  nextPlayerStatuses.vulnerable = Math.max(0, nextPlayerStatuses.vulnerable - 1);
  nextPlayerStatuses.frail = Math.max(0, nextPlayerStatuses.frail - 1);

  let combinedEnemies = [...nextEnemies, ...summonedEnemies];
  let anyEnemyAlive = combinedEnemies.some((e) => e.hp > 0);

  // Retain Block if Bastion Covenant or Aegis Temper is active; otherwise reset Block
  let nextTurnBlock =
    combat.permanentBlock || (combat.retainBlockTurns ?? 0) > 0 ? nextPlayerBlock : 0;
  const nextRetainBlockTurns = Math.max(0, (combat.retainBlockTurns ?? 0) - 1);
  let nextTurnEnergy = combat.maxEnergy;
  let extraDrawNextTurn = 0;

  // Start-of-next-turn Powers & Delayed Effects (only if fight continues)
  if (nextPlayerHp > 0 && anyEnemyAlive) {
    if ((combat.turnStartBlock ?? 0) > 0) {
      const gained = calculateBlockGain(combat.turnStartBlock, nextPlayerStatuses);
      nextTurnBlock += gained;
      popups.push({
        id: makeUid('pop'),
        targetId: 'player',
        text: `+${gained} Block`,
        tone: 'block',
        delayMs: endStatusDelay + 80,
      });
    }

    const plague = combat.turnStartPlague ?? { poison: 0, burn: 0 };
    if (plague.poison > 0 || plague.burn > 0) {
      combinedEnemies = combinedEnemies.map((enemy) => {
        if (enemy.hp <= 0) return enemy;
        const nextSt = {
          ...enemy.statuses,
          poison: enemy.statuses.poison + plague.poison,
          burn: enemy.statuses.burn + plague.burn,
        };
        if (plague.poison > 0) {
          popups.push({
            id: makeUid('pop'),
            targetId: enemy.uid,
            text: `+${plague.poison} Poison`,
            tone: 'poison',
            delayMs: endStatusDelay + 90,
          });
        }
        if (plague.burn > 0) {
          popups.push({
            id: makeUid('pop'),
            targetId: enemy.uid,
            text: `+${plague.burn} Burn`,
            tone: 'burn',
            delayMs: endStatusDelay + 110,
          });
        }
        return { ...enemy, statuses: nextSt };
      });
    }

    for (const delayed of combat.delayedEffects ?? []) {
      if (delayed.block) {
        const gained = calculateBlockGain(delayed.block, nextPlayerStatuses);
        nextTurnBlock += gained;
        popups.push({
          id: makeUid('pop'),
          targetId: 'player',
          text: `+${gained} Block`,
          tone: 'block',
          delayMs: endStatusDelay + 90,
        });
      }
      if (delayed.energy) nextTurnEnergy += delayed.energy;
      if (delayed.draw) extraDrawNextTurn += delayed.draw;

      if (delayed.damageAll) {
        combinedEnemies = combinedEnemies.map((enemy) => {
          if (enemy.hp <= 0) return enemy;
          const dmg = calculateAttackDamage(delayed.damageAll!, nextPlayerStatuses, enemy.statuses);
          const blocked = Math.min(enemy.block, dmg);
          const hpLoss = dmg - blocked;
          totalDealt += hpLoss;
          const nextHp = Math.max(0, enemy.hp - hpLoss);
          if (hpLoss > 0) hitIds.push(enemy.uid);
          popups.push({
            id: makeUid('pop'),
            targetId: enemy.uid,
            text: hpLoss > 0 ? `-${hpLoss} (${delayed.sourceName})` : 'Blocked',
            tone: hpLoss > 0 ? 'damage' : 'block',
            delayMs: endStatusDelay + 110,
          });
          return maybeShiftBossPhase(
            { ...enemy, hp: nextHp, block: enemy.block - blocked },
            damageScale,
            popups,
            logLines,
            vfxEvents,
            endStatusDelay + 120
          );
        });
      }

      if (delayed.damageRandom) {
        const aliveList = combinedEnemies.filter((e) => e.hp > 0);
        if (aliveList.length > 0) {
          const picked = aliveList[Math.floor(rng() * aliveList.length)];
          combinedEnemies = combinedEnemies.map((enemy) => {
            if (enemy.uid !== picked.uid) return enemy;
            const dmg = calculateAttackDamage(delayed.damageRandom!, nextPlayerStatuses, enemy.statuses);
            const blocked = Math.min(enemy.block, dmg);
            const hpLoss = dmg - blocked;
            totalDealt += hpLoss;
            const nextHp = Math.max(0, enemy.hp - hpLoss);
            if (hpLoss > 0) hitIds.push(enemy.uid);
            popups.push({
              id: makeUid('pop'),
              targetId: enemy.uid,
              text: hpLoss > 0 ? `-${hpLoss} (${delayed.sourceName})` : 'Blocked',
              tone: hpLoss > 0 ? 'damage' : 'block',
              delayMs: endStatusDelay + 110,
            });
            return maybeShiftBossPhase(
              { ...enemy, hp: nextHp, block: enemy.block - blocked },
              damageScale,
              popups,
              logLines,
              vfxEvents,
              endStatusDelay + 120
            );
          });
        }
      }
    }

    anyEnemyAlive = combinedEnemies.some((e) => e.hp > 0);
  }

  let nextPhase: CombatState['phase'] = 'player';
  let rewardChoices = combat.rewardChoices;
  let nextGold = run.gold;
  let nextOutcome = run.outcome;
  let nextCombatsWon = run.stats.combatsWon;
  let nextElitesWon = run.stats.elitesWon;
  let nextBossesWon = run.stats.bossesWon;
  let finalDraw = nextDraw;
  let finalHand: CardInstance[] = [];
  let finalDiscard = nextDiscard;
  let soundCue: CombatActionResult['soundCue'] = playerHit ? 'slash' : 'block';

  if (nextPlayerHp <= 0) {
    nextPhase = 'defeat';
    nextOutcome = 'defeat';
    soundCue = 'defeat';
  } else if (!anyEnemyAlive) {
    nextPhase = 'victory';
    nextGold += combat.goldReward;
    nextCombatsWon += 1;
    if (combat.isElite) nextElitesWon += 1;
    if (combat.isBoss) nextBossesWon += 1;
    if (combat.isFinalBoss) {
      nextOutcome = 'victory';
      rewardChoices = null;
    } else {
      const node = run.map.find((n) => n.id === combat.nodeId);
      const tier = combat.isElite || combat.isBoss ? 'enhanced' : node?.rewardTier ?? 'standard';
      rewardChoices = generateCardRewards(3, rng, tier, {
        deck: run.deck,
        isBoss: combat.isBoss,
        isElite: combat.isElite,
      });
    }
    soundCue = 'victory';
  } else {
    const drawn = drawCardsFromPiles(
      nextDraw,
      retainedHand,
      nextDiscard,
      5 + extraDrawNextTurn,
      rng
    );
    finalDraw = drawn.drawPile;
    finalHand = drawn.hand;
    finalDiscard = drawn.discardPile;
  }

  const updatedCombat: CombatState = {
    ...combat,
    turn: nextPhase === 'player' ? combat.turn + 1 : combat.turn,
    phase: nextPhase,
    energy: nextTurnEnergy,
    playerBlock: nextTurnBlock,
    playerStatuses: nextPlayerStatuses,
    drawPile: finalDraw,
    hand: finalHand,
    discardPile: finalDiscard,
    playedCardNamesThisTurn: [],
    cardsPlayedThisTurn: 0,
    retainBlockTurns: nextRetainBlockTurns,
    delayedEffects: [],
    enemies: combinedEnemies,
    rewardChoices,
    log: [...combat.log, ...logLines].slice(-8),
  };

  return {
    run: {
      ...run,
      playerHp: nextPlayerHp,
      gold: nextGold,
      chamber: { kind: 'combat', combat: updatedCombat },
      stats: {
        ...run.stats,
        damageDealt: run.stats.damageDealt + totalDealt,
        combatsWon: nextCombatsWon,
        elitesWon: nextElitesWon,
        bossesWon: nextBossesWon,
      },
      outcome: nextOutcome,
    },
    popups,
    hitIds,
    playerHit,
    heavyImpact,
    vfxEvents,
    soundCue,
  };
}

export function claimCombatReward(run: RunState, cardDefId: string | null): RunState {
  if (run.chamber.kind !== 'combat') return run;
  const combat = run.chamber.combat;
  if (combat.phase !== 'victory') return run;

  const nextDeck = cardDefId
    ? [...run.deck, { uid: makeUid('card'), defId: cardDefId }]
    : run.deck;

  if (combat.isBoss && !combat.isFinalBoss) {
    const diff = DIFFICULTIES[run.difficulty];
    const missingHp = Math.max(0, run.playerMaxHp - run.playerHp);
    const healedHp = Math.round(missingHp * diff.interChapterHealRatio);
    const goldBonus = 40 + run.chapter * 5;
    const maxHpBonus = 3;
    const nextMax = run.playerMaxHp + maxHpBonus;
    return {
      ...run,
      playerMaxHp: nextMax,
      playerHp: Math.min(nextMax, run.playerHp + maxHpBonus + healedHp),
      gold: run.gold + goldBonus,
      deck: nextDeck,
      chamber: {
        kind: 'chapter_clear',
        clearedChapter: run.chapter,
        healedHp,
        goldBonus,
        maxHpBonus,
      },
    };
  }

  return {
    ...run,
    deck: nextDeck,
    chamber: { kind: 'map' },
  };
}

export function advanceToNextChapter(run: RunState): RunState {
  const nextChapter = run.chapter + 1;
  const nextMap = generateMap(run.seed + nextChapter * 131, nextChapter);
  return {
    ...run,
    chapter: nextChapter,
    map: nextMap,
    currentNodeId: null,
    chamber: { kind: 'map' },
    stats: {
      ...run.stats,
      chapterReached: Math.max(run.stats.chapterReached, nextChapter),
      floorReached: 0,
    },
  };
}

export function enterEndlessAfterCampaign(run: RunState): RunState {
  const nextChapter = Math.max(TOTAL_CAMPAIGN_CHAPTERS + 1, run.chapter + 1);
  const nextMap = generateMap(run.seed + nextChapter * 131, nextChapter);
  return {
    ...run,
    difficulty: 'endless',
    outcome: 'active',
    chapter: nextChapter,
    map: nextMap,
    currentNodeId: null,
    chamber: { kind: 'map' },
    stats: {
      ...run.stats,
      chapterReached: Math.max(run.stats.chapterReached, nextChapter),
      floorReached: 0,
    },
  };
}

export function applyRestAction(
  run: RunState,
  action: 'heal' | 'empower' | 'ward' | 'upgrade',
  cardUid?: string
): RunState {
  if (run.chamber.kind !== 'rest' || run.chamber.done) return run;
  const diff = DIFFICULTIES[run.difficulty];

  if (action === 'heal') {
    const healAmount = Math.max(8, Math.round(run.playerMaxHp * diff.restHealRatio));
    const nextHp = Math.min(run.playerMaxHp, run.playerHp + healAmount);
    return {
      ...run,
      playerHp: nextHp,
      chamber: {
        ...run.chamber,
        done: true,
        message: `You tend the embers and restore ${nextHp - run.playerHp} HP.`,
      },
    };
  }

  if (action === 'ward') {
    const curBuffs = run.nextCombatBuffs ?? { block: 0, fury: 0, energy: 0 };
    return {
      ...run,
      nextCombatBuffs: {
        ...curBuffs,
        block: curBuffs.block + 10,
        fury: curBuffs.fury + 1,
      },
      chamber: {
        ...run.chamber,
        done: true,
        message: 'You temper your stance by the coals (+10 Block & +1 Fury for next combat).',
      },
    };
  }

  if (action === 'upgrade') {
    if (!cardUid) return run;
    const target = run.deck.find((c) => c.uid === cardUid && !c.upgraded);
    if (!target) return run;
    const baseDef = getCardDef(target.defId);
    const nextDeck = run.deck.map((c) =>
      c.uid === cardUid ? { ...c, upgraded: true } : c
    );
    return {
      ...run,
      deck: nextDeck,
      chamber: {
        ...run.chamber,
        done: true,
        message: `Forged ${baseDef.name} into ${baseDef.name}+ in the ember brazier.`,
      },
    };
  }

  const nextMax = run.playerMaxHp + 5;
  const nextHp = Math.min(nextMax, run.playerHp + 5);
  return {
    ...run,
    playerMaxHp: nextMax,
    playerHp: nextHp,
    chamber: {
      ...run.chamber,
      done: true,
      message: 'The cold flame tempers your vessel (+5 Max HP & +5 HP).',
    },
  };
}

export function applyShopPurchase(
  run: RunState,
  itemId: string,
  purgeCardUid?: string
): RunState {
  if (run.chamber.kind !== 'shop') return run;
  const item = run.chamber.items.find((i) => i.id === itemId);
  if (!item || item.sold || run.gold < item.cost) return run;

  let nextHp = run.playerHp;
  let nextDeck = run.deck;
  let nextPurgeCount = run.purgeCount;
  const nextBuffs = { ...(run.nextCombatBuffs ?? { block: 0, fury: 0, energy: 0 }) };

  if (item.kind === 'card' && item.cardDefId) {
    nextDeck = [...run.deck, { uid: makeUid('card'), defId: item.cardDefId }];
  } else if (item.kind === 'heal') {
    const healAmt = run.chamber.isMerchant ? 14 : 20;
    nextHp = Math.min(run.playerMaxHp, run.playerHp + healAmt);
  } else if (item.kind === 'blessing' && item.blessing) {
    nextBuffs.block += item.blessing.block ?? 0;
    nextBuffs.fury += item.blessing.fury ?? 0;
    nextBuffs.energy += item.blessing.energy ?? 0;
  } else if (item.kind === 'purge') {
    if (!purgeCardUid || run.deck.length <= 5) return run;
    nextDeck = run.deck.filter((c) => c.uid !== purgeCardUid);
    nextPurgeCount += 1;
  }

  const nextItems = run.chamber.items.map((i) =>
    i.id === itemId ? { ...i, sold: true } : i
  );

  return {
    ...run,
    gold: run.gold - item.cost,
    playerHp: nextHp,
    purgeCount: nextPurgeCount,
    nextCombatBuffs: nextBuffs,
    deck: nextDeck,
    chamber: { ...run.chamber, items: nextItems },
  };
}

export function applyTreasureChoice(run: RunState, optionId: string): RunState {
  if (run.chamber.kind !== 'treasure' || run.chamber.claimedText) return run;
  const option = run.chamber.options.find((o) => o.id === optionId);
  if (!option) return run;

  let nextMaxHp = run.playerMaxHp;
  let nextHp = run.playerHp;
  let nextGold = run.gold;
  let nextDeck = run.deck;
  let claimedText = option.description;

  if (option.kind === 'card' && option.cardDefId) {
    nextDeck = [...run.deck, { uid: makeUid('card'), defId: option.cardDefId }];
    claimedText = `Claimed ${getCardDef(option.cardDefId).name} into your deck.`;
  } else if (option.kind === 'vitality') {
    nextMaxHp += option.maxHpBonus ?? 5;
    nextHp = Math.min(nextMaxHp, nextHp + (option.healBonus ?? 10));
    claimedText = `Siphoned Astral Vitae (+${option.maxHpBonus ?? 5} Max HP, +${option.healBonus ?? 10} HP).`;
  } else if (option.kind === 'gold') {
    const bonus = option.goldBonus ?? 45;
    nextGold += bonus;
    claimedText = `Plundered +${bonus} extra Gold from the Vault Chest.`;
  }

  return {
    ...run,
    playerMaxHp: nextMaxHp,
    playerHp: nextHp,
    gold: nextGold,
    deck: nextDeck,
    chamber: { ...run.chamber, claimedText },
  };
}

export function applyEventChoice(
  run: RunState,
  choiceId: string,
  rng: () => number = createRng(run.seed + run.chapter * 37 + run.stats.floorReached),
  purgeCardUid?: string
): RunState {
  if (run.chamber.kind !== 'event' || run.chamber.resolvedText) return run;
  const eventNodeId = run.chamber.nodeId;
  const ev = getEventDef(run.chamber.eventId);
  const choice = ev.choices.find((c) => c.id === choiceId);
  if (!choice) return run;

  if (choice.goldDelta && choice.goldDelta < 0 && run.gold < Math.abs(choice.goldDelta)) {
    return run;
  }

  if (choice.chooseRemoveCard && (!purgeCardUid || run.deck.length <= 5)) {
    return run;
  }

  let nextMaxHp = Math.max(20, run.playerMaxHp + (choice.maxHpDelta ?? 0));
  let nextHp = Math.min(nextMaxHp, Math.max(1, run.playerHp + (choice.hpDelta ?? 0)));
  let nextGold = Math.max(0, run.gold + (choice.goldDelta ?? 0));
  const nextDeck = [...run.deck];
  const nextBuffs = { ...(run.nextCombatBuffs ?? { block: 0, fury: 0, energy: 0 }) };
  nextBuffs.block += choice.nextCombatBlock ?? 0;
  nextBuffs.fury += choice.nextCombatFury ?? 0;
  nextBuffs.energy += choice.nextCombatEnergy ?? 0;
  let summary = choice.detail;

  // Special wager resolution for The Astral Dice-Thrower
  if (ev.id === 'rift_gamble' && choice.id === 'high_stakes') {
    if (rng() < 0.55) {
      nextGold += 70;
      const [picked] = generateCardRewards(1, rng, 'enhanced', { deck: run.deck, isElite: true });
      nextDeck.push({ uid: makeUid('card'), defId: picked });
      summary = `The bone dice land on twin suns! Won +70 Gold and ${getCardDef(picked).name}.`;
    } else {
      const node = run.map.find((n) => n.id === eventNodeId);
      if (node) {
        return buildCombatChamber(
          { ...run, gold: nextGold, playerHp: nextHp, playerMaxHp: nextMaxHp, nextCombatBuffs: nextBuffs },
          node,
          'combat',
          run.map,
          run.stats,
          rng,
          'Snake-eyes! The hooded skeleton lunges from the table!'
        );
      }
    }
  } else if (choice.triggerCombat) {
    const node = run.map.find((n) => n.id === eventNodeId);
    if (node) {
      return buildCombatChamber(
        { ...run, gold: nextGold, playerHp: nextHp, playerMaxHp: nextMaxHp, nextCombatBuffs: nextBuffs },
        node,
        'combat',
        run.map,
        run.stats,
        rng,
        'An ambush erupts from the Void Anomaly!'
      );
    }
  }

  if (choice.addRareCard && !(ev.id === 'rift_gamble' && choice.id === 'high_stakes')) {
    const [picked] = generateCardRewards(1, rng, 'enhanced', { deck: run.deck, isBoss: true });
    nextDeck.push({ uid: makeUid('card'), defId: picked });
    summary = `${choice.detail} Gained ${getCardDef(picked).name}.`;
  } else if (choice.addRandomCard) {
    const [picked] = generateCardRewards(1, rng, 'standard', { deck: run.deck });
    nextDeck.push({ uid: makeUid('card'), defId: picked });
    summary = `${choice.detail} Gained ${getCardDef(picked).name}.`;
  }

  if (choice.chooseRemoveCard && purgeCardUid && nextDeck.length > 5) {
    const idx = nextDeck.findIndex((c) => c.uid === purgeCardUid);
    if (idx !== -1) {
      const removed = nextDeck[idx];
      nextDeck.splice(idx, 1);
      summary = `Permanently removed ${getCardDef(removed.defId).name} from your deck.`;
    }
  } else if (choice.removeCard && nextDeck.length > 5) {
    const idx = Math.floor(rng() * nextDeck.length);
    const removed = nextDeck[idx];
    nextDeck.splice(idx, 1);
    summary = `Removed ${getCardDef(removed.defId).name} from your deck.`;
  }

  return {
    ...run,
    playerMaxHp: nextMaxHp,
    playerHp: nextHp,
    gold: nextGold,
    nextCombatBuffs: nextBuffs,
    deck: nextDeck,
    chamber: { ...run.chamber, resolvedText: summary },
  };
}

export function leaveNonCombatChamber(run: RunState): RunState {
  if (run.chamber.kind === 'map' || run.chamber.kind === 'combat' || run.chamber.kind === 'chapter_clear') {
    return run;
  }
  return { ...run, chamber: { kind: 'map' } };
}

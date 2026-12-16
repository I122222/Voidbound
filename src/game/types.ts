export type CardType = 'attack' | 'skill' | 'power' | 'curse' | 'status';
export type CardClass =
  | 'blade_dancer'
  | 'rune_warden'
  | 'hex_weaver'
  | 'neutral'
  | 'curse'
  | 'status';
export type CardRarity = 'starter' | 'common' | 'uncommon' | 'rare' | 'legendary';
export type CardTarget = 'single' | 'all' | 'self';
export type CardSoundCategory =
  | 'slash'
  | 'heavy_slash'
  | 'shield'
  | 'brace'
  | 'fire'
  | 'poison'
  | 'curse'
  | 'buff'
  | 'energy'
  | 'ritual';

export type CardKeyword =
  | 'Combo'
  | 'Afterimage'
  | 'Multi-Hit'
  | 'Blades'
  | 'Fury'
  | 'Draw'
  | 'Cycle'
  | 'Energy'
  | 'Retain'
  | 'Exhaust'
  | 'Delayed'
  | 'Counter'
  | 'Fortify'
  | 'Block'
  | 'Shield Bash'
  | 'Armor'
  | 'Thorns'
  | 'Poison'
  | 'Burn'
  | 'Spread'
  | 'Weakness'
  | 'Vulnerable'
  | 'Debuff'
  | 'Risk'
  | 'Finisher';

export type CardArtKind =
  | 'slash'
  | 'ward'
  | 'cinder'
  | 'venom'
  | 'ash'
  | 'brand'
  | 'blood'
  | 'storm'
  | 'detonate'
  | 'bulwark'
  | 'gaze'
  | 'reap'
  | 'twin_blades'
  | 'afterimage'
  | 'cyclone'
  | 'thorns'
  | 'fortress'
  | 'plague';

export type DifficultyId = 'normal' | 'hard' | 'nightmare' | 'endless';

export type BiomeId = 'void_caverns' | 'ash_wastes' | 'frozen_ruins' | 'abyssal_depths';

export interface StatusMap {
  poison: number;
  burn: number;
  weakness: number;
  vulnerable: number;
  frail: number;
  fury: number;
  thorns: number;
}

export interface DelayedCombatEffect {
  sourceName: string;
  damageRandom?: number;
  damageAll?: number;
  block?: number;
  energy?: number;
  draw?: number;
}

export interface CardEffect {
  damage?: number;
  hits?: number;
  block?: number;
  draw?: number;
  discardRandom?: number;
  energy?: number;
  selfDamage?: number;
  selfWeakness?: number;
  poison?: number;
  burn?: number;
  weakness?: number;
  vulnerable?: number;
  fury?: number;
  thorns?: number;
  detonatePoison?: boolean;
  exhaust?: boolean;
  retain?: boolean;
  unplayable?: boolean;
  // Archetype mechanics
  bladeStacks?: number;
  drawIfCombo?: number;
  damagePerCardPlayedThisTurn?: number;
  bonusFuryAtCards?: { minOtherCards: number; fury: number };
  afterimageDmg?: number;
  damageFromBlock?: boolean;
  minBlockDamage?: number;
  bonusBlockDamage?: number;
  halveBlock?: boolean;
  doubleBlock?: boolean;
  blockBaseBeforeDouble?: number;
  retainBlockThisTurn?: boolean;
  permanentBlock?: boolean;
  turnStartBlock?: number;
  blockPerEnemy?: number;
  skillBlockBonus?: number;
  spreadBurnHalf?: boolean;
  damagePerDistinctDebuff?: number;
  blockFromTargetPoisonCap?: number;
  doublePoisonCap?: number;
  turnStartPlague?: { poison: number; burn: number };
  hexBlockOnDebuff?: number;
  delayed?: Omit<DelayedCombatEffect, 'sourceName'>;
}

export interface CardUpgradeDef {
  cost?: number;
  description: string;
  effects: CardEffect;
  keywords?: CardKeyword[];
}

export interface CardDef {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  cardClass: CardClass;
  target: CardTarget;
  rarity: CardRarity;
  art: CardArtKind;
  soundCategory: CardSoundCategory;
  keywords: CardKeyword[];
  description: string;
  effects: CardEffect;
  upgraded: CardUpgradeDef;
}

export interface CardInstance {
  uid: string;
  defId: string;
  upgraded?: boolean;
}

export type EnemyPassiveId =
  | 'none'
  | 'thorns_skin'
  | 'echo_spite'
  | 'ritual_fury'
  | 'ash_aura'
  | 'frost_shell';

export type EnemySilhouetteKind =
  | 'hound'
  | 'leech'
  | 'golem'
  | 'wraith'
  | 'regent'
  | 'thrall'
  | 'imp'
  | 'warden'
  | 'wyrm'
  | 'knight'
  | 'colossus'
  | 'acolyte';

export type IntentKind =
  | 'attack'
  | 'attack_debuff'
  | 'defend_buff'
  | 'debuff'
  | 'multi_attack'
  | 'charge'
  | 'heal'
  | 'summon';

export interface EnemyIntent {
  kind: IntentKind;
  label: string;
  damage?: number;
  hits?: number;
  block?: number;
  fury?: number;
  thorns?: number;
  heal?: number;
  poison?: number;
  burn?: number;
  weakness?: number;
  vulnerable?: number;
  frail?: number;
  summonId?: string;
}

export interface EnemyArchetype {
  id: string;
  name: string;
  subtitle: string;
  biome: BiomeId;
  tier: 'common' | 'elite' | 'boss' | 'final_boss' | 'minion';
  maxHp: number;
  silhouette: EnemySilhouetteKind;
  imagePath?: string;
  accentColor: string;
  passive?: EnemyPassiveId;
  passiveLabel?: string;
  passiveDescription?: string;
  pattern: EnemyIntent[];
  phase2Pattern?: EnemyIntent[];
  phase3Pattern?: EnemyIntent[];
}

export interface EnemyInstance {
  uid: string;
  archetypeId: string;
  name: string;
  subtitle: string;
  tier: 'common' | 'elite' | 'boss' | 'final_boss' | 'minion';
  hp: number;
  maxHp: number;
  block: number;
  isBoss: boolean;
  isFinalBoss: boolean;
  phase: 1 | 2 | 3;
  silhouette: EnemySilhouetteKind;
  imagePath?: string;
  accentColor: string;
  passive: EnemyPassiveId;
  passiveLabel?: string;
  passiveDescription?: string;
  statuses: StatusMap;
  turnIndex: number;
  intent: EnemyIntent;
}

export type MapNodeType =
  | 'combat'
  | 'elite'
  | 'shop'
  | 'merchant'
  | 'rest'
  | 'event'
  | 'treasure'
  | 'unknown'
  | 'boss';

export type RouteArchetype = 'arena' | 'elites' | 'haven' | 'anomaly';

export interface MapNode {
  id: string;
  row: number;
  col: number;
  type: MapNodeType;
  label: string;
  routeTag?: RouteArchetype;
  rewardTier?: 'subdued' | 'standard' | 'enhanced';
  nextIds: string[];
  visited: boolean;
  resolvedType?: MapNodeType;
}

export interface EventChoice {
  id: string;
  label: string;
  detail: string;
  hpDelta?: number;
  maxHpDelta?: number;
  goldDelta?: number;
  addRandomCard?: boolean;
  addRareCard?: boolean;
  removeCard?: boolean;
  chooseRemoveCard?: boolean;
  triggerCombat?: boolean;
  nextCombatBlock?: number;
  nextCombatFury?: number;
  nextCombatEnergy?: number;
}

export interface EventDef {
  id: string;
  title: string;
  body: string;
  dangerous?: boolean;
  choices: EventChoice[];
}

export interface NextCombatBuffs {
  block: number;
  fury: number;
  energy: number;
}

export interface ShopItem {
  id: string;
  kind: 'card' | 'heal' | 'purge' | 'blessing';
  cardDefId?: string;
  cardClass?: CardClass;
  rarity?: CardDef['rarity'];
  discounted?: boolean;
  originalCost?: number;
  blessing?: Partial<NextCombatBuffs>;
  label: string;
  description: string;
  cost: number;
  sold: boolean;
}

export interface TreasureOption {
  id: string;
  kind: 'card' | 'gold' | 'vitality';
  cardDefId?: string;
  goldBonus?: number;
  maxHpBonus?: number;
  healBonus?: number;
  label: string;
  description: string;
}

export interface CombatState {
  nodeId: string;
  isElite: boolean;
  isBoss: boolean;
  isFinalBoss: boolean;
  turn: number;
  phase: 'player' | 'enemy' | 'victory' | 'defeat';
  energy: number;
  maxEnergy: number;
  playerBlock: number;
  playerStatuses: StatusMap;
  drawPile: CardInstance[];
  hand: CardInstance[];
  discardPile: CardInstance[];
  exhaustPile: CardInstance[];
  activePowers: string[];
  playedCardNamesThisTurn: string[];
  cardsPlayedThisTurn: number;
  bladeStacks: number;
  retainBlockTurns: number;
  permanentBlock: boolean;
  turnStartBlock: number;
  afterimageDmg: number;
  skillBlockBonus: number;
  turnStartPlague: { poison: number; burn: number };
  hexBlockOnDebuff: number;
  delayedEffects: DelayedCombatEffect[];
  enemies: EnemyInstance[];
  goldReward: number;
  rewardChoices: string[] | null;
  rewardClaimed: boolean;
  log: string[];
}

export interface RunStats {
  combatsWon: number;
  elitesWon: number;
  bossesWon: number;
  cardsPlayed: number;
  damageDealt: number;
  chapterReached: number;
  floorReached: number;
}

export type ActiveChamber =
  | { kind: 'map' }
  | { kind: 'combat'; combat: CombatState; notice?: string }
  | { kind: 'shop'; nodeId: string; isMerchant?: boolean; items: ShopItem[]; notice?: string }
  | { kind: 'rest'; nodeId: string; done: boolean; message?: string }
  | { kind: 'event'; nodeId: string; eventId: string; resolvedText?: string; notice?: string }
  | {
      kind: 'treasure';
      nodeId: string;
      baseGold: number;
      options: TreasureOption[];
      claimedText?: string;
      notice?: string;
    }
  | {
      kind: 'chapter_clear';
      clearedChapter: number;
      healedHp: number;
      goldBonus: number;
      maxHpBonus: number;
    };

export interface RunState {
  seed: number;
  difficulty: DifficultyId;
  tormentLevel: number;
  chapter: number;
  playerHp: number;
  playerMaxHp: number;
  maxEnergy: number;
  gold: number;
  purgeCount: number;
  nextCombatBuffs: NextCombatBuffs;
  deck: CardInstance[];
  map: MapNode[];
  currentNodeId: string | null;
  chamber: ActiveChamber;
  stats: RunStats;
  outcome: 'active' | 'victory' | 'defeat';
}

export interface MetaProgress {
  campaignCleared: boolean;
  highestChapter: number;
  highestDifficulty: DifficultyId;
  unlockedTorment: number;
  totalRuns: number;
  totalVictories: number;
}

export interface GameSettings {
  muted: boolean;
  volume: number;
  reducedMotion: boolean;
}

export interface FloatingNumber {
  id: string;
  targetId: string;
  text: string;
  tone: 'damage' | 'block' | 'poison' | 'burn' | 'heal' | 'buff';
  delayMs?: number;
}

export type PlayerAnimKind =
  | 'lunge_slash'
  | 'heavy_cleave'
  | 'ward_slam'
  | 'cast_curse'
  | 'cast_venom'
  | 'buff_stance';

export type CardVfxStyle =
  | 'blade_slash'
  | 'blade_reap'
  | 'blade_brand'
  | 'warden_shield'
  | 'warden_ash'
  | 'warden_bulwark'
  | 'hex_cinder'
  | 'hex_venom'
  | 'hex_storm'
  | 'hex_rupture'
  | 'hex_gaze'
  | 'hex_blood';

export type EnemyAttackStyle =
  | 'claw_swipe'
  | 'venom_bolt'
  | 'dark_bolt'
  | 'fire_burst'
  | 'slam_shockwave'
  | 'frost_lance'
  | 'boss_cataclysm';

export type StatusVfxKind =
  | 'poison'
  | 'burn'
  | 'weakness'
  | 'vulnerable'
  | 'frail'
  | 'stun'
  | 'fury'
  | 'thorns'
  | 'heal'
  | 'block'
  | 'charge'
  | 'summon'
  | 'phase';

export type CombatVfxEvent =
  | {
      id: string;
      kind: 'player_card';
      cardUid: string;
      cardDefId: string;
      style: CardVfxStyle;
      playerAnim: PlayerAnimKind;
      targetIds: string[];
      heavy: boolean;
      blockedIds: string[];
      delayMs?: number;
    }
  | {
      id: string;
      kind: 'enemy_action';
      enemyUid: string;
      attackStyle: EnemyAttackStyle;
      intentKind: IntentKind;
      isBoss: boolean;
      heavy: boolean;
      hitPlayer: boolean;
      blockedByPlayer: boolean;
      summonedUids: string[];
      delayMs: number;
    }
  | {
      id: string;
      kind: 'status_fx';
      targetId: string;
      status: StatusVfxKind;
      intensity?: 'light' | 'heavy';
      delayMs?: number;
    };


import { DIFFICULTIES, getChapterConfig } from './biomes';
import type {
  BiomeId,
  DifficultyId,
  EnemyArchetype,
  EnemyInstance,
  EnemyIntent,
} from './types';

export const ENEMY_ARCHETYPES: Record<string, EnemyArchetype> = {
  // ========================
  // BIOME 1: VOID CAVERNS (Ch 1-4)
  // ========================
  ash_stalker: {
    id: 'ash_stalker',
    name: 'Ash Stalker',
    subtitle: 'Cinder Hound',
    biome: 'void_caverns',
    tier: 'common',
    maxHp: 38,
    silhouette: 'hound',
    imagePath: '/src/assets/images/enemy_ash_stalker_1796201416775.jpg',
    accentColor: '#e86f38',
    pattern: [
      { kind: 'attack_debuff', label: 'Ember Pounce', damage: 7, burn: 2 },
      { kind: 'defend_buff', label: 'Stoke Flames', block: 5, fury: 2 },
      { kind: 'attack', label: 'Charred Claw', damage: 9 },
    ],
  },
  mire_leech: {
    id: 'mire_leech',
    name: 'Mire Leech',
    subtitle: 'Venom Parasite',
    biome: 'void_caverns',
    tier: 'common',
    maxHp: 42,
    silhouette: 'leech',
    imagePath: '/src/assets/images/enemy_mire_leech_1796201415852.jpg',
    accentColor: '#43b581',
    pattern: [
      { kind: 'attack_debuff', label: 'Blight Spit', damage: 5, poison: 3 },
      { kind: 'defend_buff', label: 'Chitin Coil', block: 6 },
      { kind: 'attack_debuff', label: 'Enfeebling Bite', damage: 7, weakness: 2 },
    ],
  },
  dusk_weaver: {
    id: 'dusk_weaver',
    name: 'Dusk Weaver',
    subtitle: 'Astral Hexer',
    biome: 'void_caverns',
    tier: 'common',
    maxHp: 44,
    silhouette: 'wraith',
    imagePath: '/src/assets/images/enemy_dusk_weaver_1796201417529.jpg',
    accentColor: '#8d7ae6',
    passive: 'echo_spite',
    passiveLabel: 'Echo Spite',
    passiveDescription: 'Gains +1 Fury whenever you play a card with the same name twice in one turn.',
    pattern: [
      { kind: 'debuff', label: 'Fractured Omen', vulnerable: 2, weakness: 1 },
      { kind: 'multi_attack', label: 'Starfall Shards', damage: 4, hits: 2 },
      { kind: 'summon', label: 'Conjure Thrall', summonId: 'void_thrall', block: 5 },
    ],
  },
  void_acolyte: {
    id: 'void_acolyte',
    name: 'Rift Acolyte',
    subtitle: 'Chasm Zealot',
    biome: 'void_caverns',
    tier: 'common',
    maxHp: 40,
    silhouette: 'acolyte',
    accentColor: '#9f87e8',
    passive: 'ritual_fury',
    passiveLabel: 'Dark Chant',
    passiveDescription: 'Gains +1 Fury at the start of every enemy turn.',
    pattern: [
      { kind: 'defend_buff', label: 'Umbral Hymn', block: 6, fury: 1 },
      { kind: 'attack_debuff', label: 'Void Bolt', damage: 7, vulnerable: 1 },
      { kind: 'heal', label: 'Mending Rite', heal: 7, block: 4 },
    ],
  },
  void_thrall: {
    id: 'void_thrall',
    name: 'Void Thrall',
    subtitle: 'Summoned Shade',
    biome: 'void_caverns',
    tier: 'minion',
    maxHp: 18,
    silhouette: 'thrall',
    accentColor: '#7c6dc4',
    pattern: [
      { kind: 'attack', label: 'Shade Claw', damage: 5 },
      { kind: 'attack_debuff', label: 'Chill Touch', damage: 4, frail: 1 },
    ],
  },
  void_elite: {
    id: 'void_elite',
    name: 'Obsidian Sentinel',
    subtitle: 'Chained Elite',
    biome: 'void_caverns',
    tier: 'elite',
    maxHp: 74,
    silhouette: 'golem',
    imagePath: '/src/assets/images/enemy_obsidian_sentinel_1796201416567.jpg',
    accentColor: '#d49a45',
    passive: 'thorns_skin',
    passiveLabel: 'Jagged Basalt',
    passiveDescription: 'Deals 2 Thorns damage back whenever struck by an Attack.',
    pattern: [
      { kind: 'defend_buff', label: 'Basalt Bastion', block: 11, fury: 2 },
      { kind: 'charge', label: 'Gathering Crag', block: 6 },
      { kind: 'attack', label: 'Shattering Maul', damage: 17 },
      { kind: 'attack_debuff', label: 'Chain Lash', damage: 8, frail: 2 },
    ],
  },

  // ========================
  // BIOME 2: ASH WASTES (Ch 5-8)
  // ========================
  cinder_whelp: {
    id: 'cinder_whelp',
    name: 'Cinder Wyrmling',
    subtitle: 'Slag Drake',
    biome: 'ash_wastes',
    tier: 'common',
    maxHp: 46,
    silhouette: 'wyrm',
    accentColor: '#eb7d44',
    passive: 'ash_aura',
    passiveLabel: 'Ember Scales',
    passiveDescription: 'Applies 1 Burn to you whenever struck by a melee Attack.',
    pattern: [
      { kind: 'attack_debuff', label: 'Scorch Breath', damage: 6, burn: 3 },
      { kind: 'multi_attack', label: 'Talon Flurry', damage: 4, hits: 2 },
      { kind: 'defend_buff', label: 'Molten Shell', block: 7, fury: 1 },
    ],
  },
  slag_brute: {
    id: 'slag_brute',
    name: 'Slag Colossus',
    subtitle: 'Furnace Marauder',
    biome: 'ash_wastes',
    tier: 'common',
    maxHp: 56,
    silhouette: 'colossus',
    accentColor: '#d96338',
    pattern: [
      { kind: 'charge', label: 'Heave Anvil', block: 6 },
      { kind: 'attack', label: 'Crag Smash', damage: 15 },
      { kind: 'defend_buff', label: 'Furnace Roar', block: 8, fury: 2 },
    ],
  },
  pyre_cantor: {
    id: 'pyre_cantor',
    name: 'Pyre Cantor',
    subtitle: 'Brimstone Priest',
    biome: 'ash_wastes',
    tier: 'common',
    maxHp: 44,
    silhouette: 'acolyte',
    accentColor: '#f08c4f',
    pattern: [
      { kind: 'summon', label: 'Birth Cinder Imp', summonId: 'cinder_imp', burn: 2 },
      { kind: 'heal', label: 'Cauterize', heal: 9, fury: 1 },
      { kind: 'attack_debuff', label: 'Searing Choir', damage: 6, burn: 3 },
    ],
  },
  cinder_imp: {
    id: 'cinder_imp',
    name: 'Cinder Imp',
    subtitle: 'Spark Fiend',
    biome: 'ash_wastes',
    tier: 'minion',
    maxHp: 20,
    silhouette: 'imp',
    accentColor: '#f29a52',
    pattern: [
      { kind: 'attack_debuff', label: 'Spark Snap', damage: 4, burn: 2 },
      { kind: 'attack', label: 'Ember Toss', damage: 6 },
    ],
  },
  ash_elite: {
    id: 'ash_elite',
    name: 'Brimstone Executioner',
    subtitle: 'Wastes Champion',
    biome: 'ash_wastes',
    tier: 'elite',
    maxHp: 82,
    silhouette: 'knight',
    accentColor: '#e65a35',
    passive: 'ritual_fury',
    passiveLabel: 'Blazing Wrath',
    passiveDescription: 'Gains +1 Fury every turn and intensifies Burn pressure.',
    pattern: [
      { kind: 'attack_debuff', label: 'Cinder Cleave', damage: 9, burn: 3 },
      { kind: 'defend_buff', label: 'Ash Mantle', block: 10, fury: 2 },
      { kind: 'charge', label: 'Raise Hellblade', block: 5 },
      { kind: 'attack', label: 'Execution Arc', damage: 18 },
    ],
  },

  // ========================
  // BIOME 3: FROZEN RUINS (Ch 9-12)
  // ========================
  rime_sentinel: {
    id: 'rime_sentinel',
    name: 'Rime Bulwark',
    subtitle: 'Glacial Automaton',
    biome: 'frozen_ruins',
    tier: 'common',
    maxHp: 58,
    silhouette: 'golem',
    accentColor: '#69bddb',
    passive: 'frost_shell',
    passiveLabel: 'Glacial Armor',
    passiveDescription: 'Starts and fortifies combat with heavy Frost Block.',
    pattern: [
      { kind: 'defend_buff', label: 'Permafrost Wall', block: 13, thorns: 1 },
      { kind: 'attack_debuff', label: 'Shatter Fist', damage: 9, frail: 2 },
      { kind: 'attack', label: 'Glacial Hammer', damage: 12 },
    ],
  },
  frost_stalker: {
    id: 'frost_stalker',
    name: 'Hoarfrost Prowler',
    subtitle: 'Icebound Wolf',
    biome: 'frozen_ruins',
    tier: 'common',
    maxHp: 48,
    silhouette: 'hound',
    accentColor: '#81d0eb',
    pattern: [
      { kind: 'multi_attack', label: 'Rime Fangs', damage: 5, hits: 2 },
      { kind: 'attack_debuff', label: 'Freezing Howl', damage: 7, weakness: 2 },
      { kind: 'defend_buff', label: 'Snowdrift Veil', block: 8, fury: 2 },
    ],
  },
  glacial_wraith: {
    id: 'glacial_wraith',
    name: 'Boreal Banshee',
    subtitle: 'Frozen Shade',
    biome: 'frozen_ruins',
    tier: 'common',
    maxHp: 46,
    silhouette: 'wraith',
    accentColor: '#77a8e0',
    passive: 'echo_spite',
    passiveLabel: 'Echo Spite',
    passiveDescription: 'Gains +1 Fury whenever you play a card with the same name twice in one turn.',
    pattern: [
      { kind: 'debuff', label: 'Wintry Wail', frail: 2, weakness: 2 },
      { kind: 'summon', label: 'Call Frost Wisp', summonId: 'frost_wisp', block: 7 },
      { kind: 'attack', label: 'Icicle Lance', damage: 11 },
    ],
  },
  frost_wisp: {
    id: 'frost_wisp',
    name: 'Frost Wisp',
    subtitle: 'Rime Shard',
    biome: 'frozen_ruins',
    tier: 'minion',
    maxHp: 22,
    silhouette: 'imp',
    accentColor: '#90d8f2',
    pattern: [
      { kind: 'debuff', label: 'Numbing Chill', frail: 1, weakness: 1 },
      { kind: 'attack', label: 'Shard Bolt', damage: 6 },
    ],
  },
  frozen_elite: {
    id: 'frozen_elite',
    name: 'Glacier Dreadknight',
    subtitle: 'Ruin Champion',
    biome: 'frozen_ruins',
    tier: 'elite',
    maxHp: 88,
    silhouette: 'knight',
    accentColor: '#58b4d6',
    passive: 'thorns_skin',
    passiveLabel: 'Rime Spikes',
    passiveDescription: 'Deals 2 Thorns damage back whenever struck by an Attack.',
    pattern: [
      { kind: 'defend_buff', label: 'Icebound Aegis', block: 14, thorns: 1 },
      { kind: 'attack_debuff', label: 'Frostbite Sweep', damage: 10, frail: 2 },
      { kind: 'charge', label: 'Avalanche Windup', block: 8 },
      { kind: 'multi_attack', label: 'Glacial Flurry', damage: 8, hits: 2 },
    ],
  },

  // ========================
  // BIOME 4: ABYSSAL DEPTHS (Ch 13-16)
  // ========================
  blood_templar: {
    id: 'blood_templar',
    name: 'Crimson Templar',
    subtitle: 'Temple Duelist',
    biome: 'abyssal_depths',
    tier: 'common',
    maxHp: 56,
    silhouette: 'knight',
    accentColor: '#de526c',
    passive: 'thorns_skin',
    passiveLabel: 'Barbed Plate',
    passiveDescription: 'Deals 2 Thorns damage back whenever struck by an Attack.',
    pattern: [
      { kind: 'attack_debuff', label: 'Sanguine Lash', damage: 9, vulnerable: 1 },
      { kind: 'heal', label: 'Blood Chalice', heal: 10, block: 6 },
      { kind: 'multi_attack', label: 'Twin Crimson Cut', damage: 6, hits: 2 },
    ],
  },
  abyssal_leech: {
    id: 'abyssal_leech',
    name: 'Abyssal Maw',
    subtitle: 'Eldritch Leech',
    biome: 'abyssal_depths',
    tier: 'common',
    maxHp: 54,
    silhouette: 'leech',
    accentColor: '#b556d4',
    pattern: [
      { kind: 'attack_debuff', label: 'Rot Fang', damage: 7, poison: 4 },
      { kind: 'debuff', label: 'Curse of Decay', frail: 2, vulnerable: 2 },
      { kind: 'heal', label: 'Siphon Marrow', heal: 8, poison: 2 },
    ],
  },
  temple_oracle: {
    id: 'temple_oracle',
    name: 'Abyssal Oracle',
    subtitle: 'Blood Choir',
    biome: 'abyssal_depths',
    tier: 'common',
    maxHp: 50,
    silhouette: 'acolyte',
    accentColor: '#e06780',
    passive: 'echo_spite',
    passiveLabel: 'Echo Spite',
    passiveDescription: 'Gains +1 Fury whenever you play a card with the same name twice in one turn.',
    pattern: [
      { kind: 'summon', label: 'Summon Blood Thrall', summonId: 'blood_thrall', fury: 1 },
      { kind: 'attack_debuff', label: 'Rift Judgment', damage: 9, burn: 3 },
      { kind: 'defend_buff', label: 'Sanctum Veil', block: 10, fury: 2 },
    ],
  },
  blood_thrall: {
    id: 'blood_thrall',
    name: 'Blood Thrall',
    subtitle: 'Risen Husk',
    biome: 'abyssal_depths',
    tier: 'minion',
    maxHp: 24,
    silhouette: 'thrall',
    accentColor: '#c94c5a',
    pattern: [
      { kind: 'attack', label: 'Desperate Strike', damage: 7 },
      { kind: 'attack_debuff', label: 'Blighted Claw', damage: 5, poison: 2 },
    ],
  },
  abyssal_elite: {
    id: 'abyssal_elite',
    name: 'Chasm Inquisitor',
    subtitle: 'Sanctum Warden',
    biome: 'abyssal_depths',
    tier: 'elite',
    maxHp: 94,
    silhouette: 'colossus',
    accentColor: '#d9456b',
    passive: 'echo_spite',
    passiveLabel: 'Inquisition',
    passiveDescription: 'Gains +1 Fury whenever you play a card with the same name twice in one turn.',
    pattern: [
      { kind: 'debuff', label: 'Seal of Torment', vulnerable: 2, frail: 2 },
      { kind: 'charge', label: 'Focus the Abyss', block: 10 },
      { kind: 'attack', label: 'Abyssal Verdict', damage: 20 },
      { kind: 'heal', label: 'Dark Tithe', heal: 12, fury: 2 },
    ],
  },

  // ========================
  // 16 CHAPTER BOSSES (All 3-Phase!)
  // ========================
  boss_ch1: createChapterBoss({
    id: 'boss_ch1',
    name: 'Hollow Regent',
    subtitle: 'Ch. 1 Boss · Sovereign of the Rim',
    biome: 'void_caverns',
    maxHp: 96,
    silhouette: 'regent',
    imagePath: '/src/assets/images/enemy_hollow_regent_1796201417547.jpg',
    accentColor: '#c94c5a',
  }),
  boss_ch2: createChapterBoss({
    id: 'boss_ch2',
    name: 'Vespera of the Spires',
    subtitle: 'Ch. 2 Boss · Echo Matriarch',
    biome: 'void_caverns',
    maxHp: 102,
    silhouette: 'wraith',
    accentColor: '#9f87e8',
    passive: 'echo_spite',
    passiveLabel: 'Echo Spite',
    passiveDescription: 'Gains +1 Fury whenever you repeat a card name in one turn.',
  }),
  boss_ch3: createChapterBoss({
    id: 'boss_ch3',
    name: 'Gorgath the Chainbound',
    subtitle: 'Ch. 3 Boss · Gallery Keeper',
    biome: 'void_caverns',
    maxHp: 112,
    silhouette: 'golem',
    accentColor: '#d49a45',
    passive: 'thorns_skin',
    passiveLabel: 'Basalt Barbs',
    passiveDescription: 'Deals 2 Thorns damage when hit by Attacks.',
  }),
  boss_ch4: createChapterBoss({
    id: 'boss_ch4',
    name: 'Vaelor, Rift Stalker',
    subtitle: 'Ch. 4 Biome Boss · Lord of Caverns',
    biome: 'void_caverns',
    maxHp: 124,
    silhouette: 'hound',
    accentColor: '#a87de8',
    passive: 'ritual_fury',
    passiveLabel: 'Rift Hunger',
    passiveDescription: 'Gains +1 Fury every turn.',
  }),
  boss_ch5: createChapterBoss({
    id: 'boss_ch5',
    name: 'Kaelith Cindermaw',
    subtitle: 'Ch. 5 Boss · Badlands Wyrm',
    biome: 'ash_wastes',
    maxHp: 104,
    silhouette: 'wyrm',
    accentColor: '#eb7d44',
    passive: 'ash_aura',
    passiveLabel: 'Ember Scales',
    passiveDescription: 'Applies 1 Burn when struck by Attacks.',
  }),
  boss_ch6: createChapterBoss({
    id: 'boss_ch6',
    name: 'Vorak the Kilnmaster',
    subtitle: 'Ch. 6 Boss · Slag Forger',
    biome: 'ash_wastes',
    maxHp: 112,
    silhouette: 'colossus',
    accentColor: '#e06438',
  }),
  boss_ch7: createChapterBoss({
    id: 'boss_ch7',
    name: 'Serephina of Brimstone',
    subtitle: 'Ch. 7 Boss · Pyre Prophet',
    biome: 'ash_wastes',
    maxHp: 118,
    silhouette: 'acolyte',
    accentColor: '#f08c4f',
    passive: 'echo_spite',
    passiveLabel: 'Pyre Echo',
    passiveDescription: 'Gains +1 Fury when you repeat a card name in one turn.',
  }),
  boss_ch8: createChapterBoss({
    id: 'boss_ch8',
    name: 'Ignivar, Cinder Titan',
    subtitle: 'Ch. 8 Biome Boss · Ash Tyrant',
    biome: 'ash_wastes',
    maxHp: 132,
    silhouette: 'colossus',
    accentColor: '#ff7043',
    passive: 'ritual_fury',
    passiveLabel: 'Furnace Core',
    passiveDescription: 'Gains +1 Fury every turn.',
  }),
  boss_ch9: createChapterBoss({
    id: 'boss_ch9',
    name: 'Boreas the Oathbreaker',
    subtitle: 'Ch. 9 Boss · Causeway Knight',
    biome: 'frozen_ruins',
    maxHp: 110,
    silhouette: 'knight',
    accentColor: '#69bddb',
    passive: 'thorns_skin',
    passiveLabel: 'Rime Spikes',
    passiveDescription: 'Deals 2 Thorns damage when hit by Attacks.',
  }),
  boss_ch10: createChapterBoss({
    id: 'boss_ch10',
    name: 'Morvath Frostfang',
    subtitle: 'Ch. 10 Boss · Catacomb Horror',
    biome: 'frozen_ruins',
    maxHp: 118,
    silhouette: 'leech',
    accentColor: '#7bcce8',
  }),
  boss_ch11: createChapterBoss({
    id: 'boss_ch11',
    name: 'Ysolde of White Silence',
    subtitle: 'Ch. 11 Boss · Glacial Wraith',
    biome: 'frozen_ruins',
    maxHp: 124,
    silhouette: 'wraith',
    accentColor: '#8cbbe8',
    passive: 'echo_spite',
    passiveLabel: 'Frozen Echo',
    passiveDescription: 'Gains +1 Fury when you repeat a card name in one turn.',
  }),
  boss_ch12: createChapterBoss({
    id: 'boss_ch12',
    name: 'Skaldris, Frost Warden',
    subtitle: 'Ch. 12 Biome Boss · Eternal Hoarfrost',
    biome: 'frozen_ruins',
    maxHp: 138,
    silhouette: 'golem',
    accentColor: '#5cb4d9',
    passive: 'frost_shell',
    passiveLabel: 'Glacial Bastion',
    passiveDescription: 'Stacks heavy Block and Frail debuffs.',
  }),
  boss_ch13: createChapterBoss({
    id: 'boss_ch13',
    name: 'Vesperon the Bloodbound',
    subtitle: 'Ch. 13 Boss · Nave High Priest',
    biome: 'abyssal_depths',
    maxHp: 122,
    silhouette: 'acolyte',
    accentColor: '#de526c',
    passive: 'ritual_fury',
    passiveLabel: 'Crimson Chant',
    passiveDescription: 'Gains +1 Fury every turn.',
  }),
  boss_ch14: createChapterBoss({
    id: 'boss_ch14',
    name: 'Drakora, Chalice Keeper',
    subtitle: 'Ch. 14 Boss · Sanguine Wyrm',
    biome: 'abyssal_depths',
    maxHp: 130,
    silhouette: 'wyrm',
    accentColor: '#d44874',
    passive: 'thorns_skin',
    passiveLabel: 'Blood Spines',
    passiveDescription: 'Deals 2 Thorns damage when hit by Attacks.',
  }),
  boss_ch15: createChapterBoss({
    id: 'boss_ch15',
    name: 'Aurelius the Unmade',
    subtitle: 'Ch. 15 Boss · Spire Sovereign',
    biome: 'abyssal_depths',
    maxHp: 140,
    silhouette: 'regent',
    accentColor: '#c94c5a',
    passive: 'echo_spite',
    passiveLabel: 'Spire Rebuke',
    passiveDescription: 'Gains +1 Fury when you repeat a card name in one turn.',
  }),
  boss_ch16: {
    id: 'boss_ch16',
    name: 'Malakor, the Void Architect',
    subtitle: 'Final Boss · Sovereign of the End',
    biome: 'abyssal_depths',
    tier: 'final_boss',
    maxHp: 165,
    silhouette: 'regent',
    imagePath: '/src/assets/images/enemy_hollow_regent_1796201417547.jpg',
    accentColor: '#e6496b',
    passive: 'echo_spite',
    passiveLabel: 'Architect’s Decree',
    passiveDescription: 'Gains +1 Fury when you repeat a card name and shifts phases at 66% & 33% HP.',
    pattern: [
      { kind: 'defend_buff', label: 'Obsidian Decree', block: 10, fury: 2 },
      { kind: 'attack_debuff', label: 'Rift Severance', damage: 10, vulnerable: 1 },
      { kind: 'summon', label: 'Call Abyssal Thrall', summonId: 'blood_thrall', block: 6 },
    ],
    phase2Pattern: [
      { kind: 'multi_attack', label: 'Twin Obliteration', damage: 7, hits: 2 },
      { kind: 'charge', label: 'Unmake Horizon', block: 12 },
      { kind: 'attack_debuff', label: 'Shatter Reality', damage: 18, frail: 2 },
      { kind: 'heal', label: 'Drink the Void', heal: 12, fury: 2 },
    ],
    phase3Pattern: [
      { kind: 'attack_debuff', label: 'Cataclysmic Brand', damage: 12, burn: 4, poison: 3 },
      { kind: 'multi_attack', label: 'Void Tempest', damage: 7, hits: 3 },
      { kind: 'defend_buff', label: 'Final Aegis', block: 14, fury: 3 },
    ],
  },
};

function createChapterBoss(cfg: {
  id: string;
  name: string;
  subtitle: string;
  biome: BiomeId;
  maxHp: number;
  silhouette: EnemyArchetype['silhouette'];
  imagePath?: string;
  accentColor: string;
  passive?: EnemyArchetype['passive'];
  passiveLabel?: string;
  passiveDescription?: string;
}): EnemyArchetype {
  const minionByBiome: Record<BiomeId, string> = {
    void_caverns: 'void_thrall',
    ash_wastes: 'cinder_imp',
    frozen_ruins: 'frost_wisp',
    abyssal_depths: 'blood_thrall',
  };
  const summonId = minionByBiome[cfg.biome];

  const biomeDebuff =
    cfg.biome === 'ash_wastes'
      ? { burn: 3 }
      : cfg.biome === 'frozen_ruins'
        ? { frail: 2, weakness: 1 }
        : cfg.biome === 'abyssal_depths'
          ? { poison: 3, vulnerable: 1 }
          : { vulnerable: 2 };

  return {
    id: cfg.id,
    name: cfg.name,
    subtitle: cfg.subtitle,
    biome: cfg.biome,
    tier: 'boss',
    maxHp: cfg.maxHp,
    silhouette: cfg.silhouette,
    imagePath: cfg.imagePath,
    accentColor: cfg.accentColor,
    passive: cfg.passive ?? 'none',
    passiveLabel: cfg.passiveLabel,
    passiveDescription: cfg.passiveDescription,
    pattern: [
      { kind: 'defend_buff', label: 'Sovereign Ward', block: 8, fury: 1 },
      { kind: 'attack_debuff', label: 'Crushing Omen', damage: 9, ...biomeDebuff },
      { kind: 'attack', label: 'Rift Strike', damage: 11 },
    ],
    phase2Pattern: [
      { kind: 'summon', label: 'Call Retainer', summonId, block: 6 },
      { kind: 'charge', label: 'Gathering Wrath', block: 8 },
      { kind: 'attack', label: 'Cataclysm Blow', damage: 16 },
      { kind: 'heal', label: 'Dark Restoration', heal: 10, fury: 1 },
    ],
    phase3Pattern: [
      { kind: 'multi_attack', label: 'Desperate Fury', damage: 6, hits: 2 },
      { kind: 'attack_debuff', label: 'Final Curse', damage: 11, ...biomeDebuff },
      { kind: 'defend_buff', label: 'Last Bastion', block: 10, fury: 2 },
    ],
  };
}

function scaleIntent(intent: EnemyIntent, dmgScale: number): EnemyIntent {
  return {
    ...intent,
    damage: intent.damage !== undefined ? Math.max(1, Math.round(intent.damage * dmgScale)) : undefined,
    block: intent.block !== undefined ? Math.max(1, Math.round(intent.block * Math.min(2.2, 0.7 + dmgScale * 0.3))) : undefined,
    heal: intent.heal !== undefined ? Math.max(2, Math.round(intent.heal * Math.min(2.5, dmgScale))) : undefined,
  };
}

export function getIntentForEnemyPhase(
  archetype: EnemyArchetype,
  phase: 1 | 2 | 3,
  turnIndex: number,
  dmgScale: number
): EnemyIntent {
  const list =
    phase === 3 && archetype.phase3Pattern
      ? archetype.phase3Pattern
      : phase === 2 && archetype.phase2Pattern
        ? archetype.phase2Pattern
        : archetype.pattern;
  return scaleIntent(list[turnIndex % list.length], dmgScale);
}

export function getScalingForRun(chapter: number, difficulty: DifficultyId, tormentLevel = 0) {
  const chap = getChapterConfig(chapter);
  const diff = DIFFICULTIES[difficulty];
  const tormentMult = 1 + tormentLevel * 0.12;
  return {
    hpScale: chap.hpScale * diff.enemyHpMult * tormentMult,
    damageScale: chap.damageScale * diff.enemyDmgMult * tormentMult,
  };
}

export function spawnEnemy(
  archetypeId: string,
  uid: string,
  hpScale = 1,
  damageScale = 1,
  startPhase = 0
): EnemyInstance {
  const arch = ENEMY_ARCHETYPES[archetypeId] ?? ENEMY_ARCHETYPES.ash_stalker;
  const scaledHp = Math.max(8, Math.round(arch.maxHp * hpScale));
  const index = startPhase % arch.pattern.length;
  return {
    uid,
    archetypeId: arch.id,
    name: arch.name,
    subtitle: arch.subtitle,
    tier: arch.tier,
    hp: scaledHp,
    maxHp: scaledHp,
    block: arch.passive === 'frost_shell' ? Math.round(8 * Math.min(2, damageScale)) : 0,
    isBoss: arch.tier === 'boss' || arch.tier === 'final_boss',
    isFinalBoss: arch.tier === 'final_boss',
    phase: 1,
    silhouette: arch.silhouette,
    imagePath: arch.imagePath,
    accentColor: arch.accentColor,
    passive: arch.passive ?? 'none',
    passiveLabel: arch.passiveLabel,
    passiveDescription: cfgPassiveDesc(arch),
    statuses: {
      poison: 0,
      burn: 0,
      weakness: 0,
      vulnerable: 0,
      frail: 0,
      fury: 0,
      thorns: arch.passive === 'thorns_skin' ? 2 : 0,
    },
    turnIndex: index,
    intent: getIntentForEnemyPhase(arch, 1, index, damageScale),
  };
}

function cfgPassiveDesc(arch: EnemyArchetype): string | undefined {
  return arch.passiveDescription;
}

const BIOME_COMBAT_POOLS: Record<BiomeId, string[]> = {
  void_caverns: ['ash_stalker', 'mire_leech', 'dusk_weaver', 'void_acolyte'],
  ash_wastes: ['cinder_whelp', 'slag_brute', 'pyre_cantor', 'ash_stalker'],
  frozen_ruins: ['rime_sentinel', 'frost_stalker', 'glacial_wraith'],
  abyssal_depths: ['blood_templar', 'abyssal_leech', 'temple_oracle'],
};

const BIOME_ELITE_MAP: Record<BiomeId, string> = {
  void_caverns: 'void_elite',
  ash_wastes: 'ash_elite',
  frozen_ruins: 'frozen_elite',
  abyssal_depths: 'abyssal_elite',
};

const BIOME_MINION_MAP: Record<BiomeId, string> = {
  void_caverns: 'void_thrall',
  ash_wastes: 'cinder_imp',
  frozen_ruins: 'frost_wisp',
  abyssal_depths: 'blood_thrall',
};

export function pickEncounterForNode(
  nodeType: 'combat' | 'elite' | 'boss',
  chapter: number,
  row: number,
  difficulty: DifficultyId,
  tormentLevel: number,
  rng: () => number
): Array<{ id: string; hpScale: number; damageScale: number; startPhase: number }> {
  const chap = getChapterConfig(chapter);
  const { hpScale, damageScale } = getScalingForRun(chapter, difficulty, tormentLevel);
  const floorScale = 1 + row * 0.015;

  if (nodeType === 'boss') {
    return [
      {
        id: chap.bossId,
        hpScale,
        damageScale,
        startPhase: 0,
      },
    ];
  }

  if (nodeType === 'elite') {
    const eliteId = BIOME_ELITE_MAP[chap.biome];
    const companionId = BIOME_MINION_MAP[chap.biome];
    if (chapter >= 4 || row >= 10) {
      return [
        { id: eliteId, hpScale: hpScale * floorScale, damageScale, startPhase: 0 },
        { id: companionId, hpScale: hpScale * 0.9, damageScale, startPhase: 1 },
      ];
    }
    return [{ id: eliteId, hpScale: hpScale * floorScale, damageScale, startPhase: 0 }];
  }

  const pool = BIOME_COMBAT_POOLS[chap.biome];
  const primary = pool[Math.floor(rng() * pool.length)];

  // Early floors of Chapter 1 start with 1 foe; higher floors & chapters feature 2-enemy packs!
  const dualChance = chapter === 1 && row < 4 ? 0 : chapter === 1 ? 0.45 : 0.65;
  if (rng() < dualChance) {
    const secondary =
      row > 10 && rng() > 0.45
        ? pool[Math.floor(rng() * pool.length)]
        : BIOME_MINION_MAP[chap.biome];
    return [
      { id: primary, hpScale: hpScale * floorScale * 0.85, damageScale, startPhase: 0 },
      { id: secondary, hpScale: hpScale * floorScale * 0.8, damageScale, startPhase: 1 },
    ];
  }

  return [{ id: primary, hpScale: hpScale * floorScale, damageScale, startPhase: 0 }];
}

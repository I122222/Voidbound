import type {
  CardClass,
  CardDef,
  CardInstance,
  CardKeyword,
  CardRarity,
  CardType,
} from './types';

export const CARD_CLASS_LABELS: Record<CardClass, string> = {
  blade_dancer: 'Blade Dancer',
  rune_warden: 'Rune Warden',
  hex_weaver: 'Hex Weaver',
  neutral: 'Neutral',
  curse: 'Curse',
  status: 'Status',
};

export const CARD_RARITY_LABELS: Record<CardRarity, string> = {
  starter: 'Starter',
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  legendary: 'Legendary',
};

export const CARD_RARITY_ORDER: Record<CardRarity, number> = {
  starter: 0,
  common: 1,
  uncommon: 2,
  rare: 3,
  legendary: 4,
};

export const CARD_CATALOG: Record<string, CardDef> = {
  // =========================================================================
  // EXISTING 12 CORE CARDS (STARTER & CORE REWARD SET)
  // =========================================================================
  rift_slash: {
    id: 'rift_slash',
    name: 'Rift Slash',
    cost: 1,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'single',
    rarity: 'starter',
    art: 'slash',
    soundCategory: 'slash',
    keywords: ['Blades'],
    description: 'Deal 6 damage.',
    effects: { damage: 6 },
    upgraded: {
      description: 'Deal 9 damage.',
      effects: { damage: 9 },
    },
  },
  bone_ward: {
    id: 'bone_ward',
    name: 'Bone Ward',
    cost: 1,
    type: 'skill',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'starter',
    art: 'ward',
    soundCategory: 'shield',
    keywords: ['Block'],
    description: 'Gain 5 Block.',
    effects: { block: 5 },
    upgraded: {
      description: 'Gain 8 Block.',
      effects: { block: 8 },
    },
  },
  cinder_fang: {
    id: 'cinder_fang',
    name: 'Cinder Fang',
    cost: 1,
    type: 'attack',
    cardClass: 'hex_weaver',
    target: 'single',
    rarity: 'starter',
    art: 'cinder',
    soundCategory: 'fire',
    keywords: ['Burn'],
    description: 'Deal 4 damage. Apply 3 Burn.',
    effects: { damage: 4, burn: 3 },
    upgraded: {
      description: 'Deal 6 damage. Apply 5 Burn.',
      effects: { damage: 6, burn: 5 },
    },
  },
  venom_needle: {
    id: 'venom_needle',
    name: 'Venom Needle',
    cost: 1,
    type: 'skill',
    cardClass: 'hex_weaver',
    target: 'single',
    rarity: 'starter',
    art: 'venom',
    soundCategory: 'poison',
    keywords: ['Poison', 'Draw'],
    description: 'Apply 4 Poison. Draw 1 card.',
    effects: { poison: 4, draw: 1 },
    upgraded: {
      description: 'Apply 6 Poison. Draw 1 card.',
      effects: { poison: 6, draw: 1 },
    },
  },
  veil_of_ash: {
    id: 'veil_of_ash',
    name: 'Veil of Ash',
    cost: 1,
    type: 'skill',
    cardClass: 'rune_warden',
    target: 'all',
    rarity: 'starter',
    art: 'ash',
    soundCategory: 'shield',
    keywords: ['Block', 'Weakness'],
    description: 'Gain 4 Block. Apply 1 Weakness to all enemies.',
    effects: { block: 4, weakness: 1 },
    upgraded: {
      description: 'Gain 7 Block. Apply 2 Weakness to all enemies.',
      effects: { block: 7, weakness: 2 },
    },
  },
  shatter_brand: {
    id: 'shatter_brand',
    name: 'Shatter Brand',
    cost: 2,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'single',
    rarity: 'common',
    art: 'brand',
    soundCategory: 'heavy_slash',
    keywords: ['Vulnerable'],
    description: 'Deal 10 damage. Apply 2 Vulnerable.',
    effects: { damage: 10, vulnerable: 2 },
    upgraded: {
      description: 'Deal 14 damage. Apply 3 Vulnerable.',
      effects: { damage: 14, vulnerable: 3 },
    },
  },
  blood_offering: {
    id: 'blood_offering',
    name: 'Blood Offering',
    cost: 0,
    type: 'skill',
    cardClass: 'hex_weaver',
    target: 'self',
    rarity: 'uncommon',
    art: 'blood',
    soundCategory: 'ritual',
    keywords: ['Risk', 'Energy', 'Draw'],
    description: 'Lose 3 HP. Gain 2 Energy and draw 1 card.',
    effects: { selfDamage: 3, energy: 2, draw: 1 },
    upgraded: {
      description: 'Lose 2 HP. Gain 2 Energy and draw 2 cards.',
      effects: { selfDamage: 2, energy: 2, draw: 2 },
    },
  },
  kindle_storm: {
    id: 'kindle_storm',
    name: 'Kindle Storm',
    cost: 1,
    type: 'attack',
    cardClass: 'hex_weaver',
    target: 'all',
    rarity: 'common',
    art: 'storm',
    soundCategory: 'fire',
    keywords: ['Burn'],
    description: 'Deal 4 damage and apply 3 Burn to all enemies.',
    effects: { damage: 4, burn: 3 },
    upgraded: {
      description: 'Deal 6 damage and apply 5 Burn to all enemies.',
      effects: { damage: 6, burn: 5 },
    },
  },
  blight_detonation: {
    id: 'blight_detonation',
    name: 'Blight Rupture',
    cost: 2,
    type: 'attack',
    cardClass: 'hex_weaver',
    target: 'single',
    rarity: 'uncommon',
    art: 'detonate',
    soundCategory: 'poison',
    keywords: ['Poison', 'Finisher'],
    description: 'Deal 7 damage plus double the target’s Poison.',
    effects: { damage: 7, detonatePoison: true },
    upgraded: {
      description: 'Deal 11 damage plus double the target’s Poison.',
      effects: { damage: 11, detonatePoison: true },
    },
  },
  iron_bulwark: {
    id: 'iron_bulwark',
    name: 'Obsidian Stance',
    cost: 2,
    type: 'skill',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'uncommon',
    art: 'bulwark',
    soundCategory: 'brace',
    keywords: ['Block', 'Fury'],
    description: 'Gain 12 Block. Gain 1 Fury.',
    effects: { block: 12, fury: 1 },
    upgraded: {
      description: 'Gain 16 Block. Gain 2 Fury.',
      effects: { block: 16, fury: 2 },
    },
  },
  omen_gaze: {
    id: 'omen_gaze',
    name: 'Omen Gaze',
    cost: 1,
    type: 'skill',
    cardClass: 'hex_weaver',
    target: 'single',
    rarity: 'common',
    art: 'gaze',
    soundCategory: 'curse',
    keywords: ['Weakness', 'Vulnerable', 'Draw'],
    description: 'Apply 2 Weakness and 2 Vulnerable. Draw 1 card.',
    effects: { weakness: 2, vulnerable: 2, draw: 1 },
    upgraded: {
      description: 'Apply 3 Weakness and 3 Vulnerable. Draw 2 cards.',
      effects: { weakness: 3, vulnerable: 3, draw: 2 },
    },
  },
  dread_reap: {
    id: 'dread_reap',
    name: 'Dread Reap',
    cost: 1,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'single',
    rarity: 'common',
    art: 'reap',
    soundCategory: 'slash',
    keywords: ['Multi-Hit'],
    description: 'Deal 5 damage twice.',
    effects: { damage: 5, hits: 2 },
    upgraded: {
      description: 'Deal 7 damage twice.',
      effects: { damage: 7, hits: 2 },
    },
  },

  // =========================================================================
  // STAGE 1: BLADE DANCER (10 NEW CARDS)
  // Archetypes: Combo Finishers, Afterimage/Delayed, Blade Stacks, Card Cycling
  // =========================================================================
  twin_feint: {
    id: 'twin_feint',
    name: 'Twin Feint',
    cost: 0,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'single',
    rarity: 'common',
    art: 'twin_blades',
    soundCategory: 'slash',
    keywords: ['Combo', 'Cycle', 'Draw'],
    description: 'Deal 3 damage. Draw 1 card if you already played a card this turn.',
    effects: { damage: 3, drawIfCombo: 1 },
    upgraded: {
      description: 'Deal 5 damage. Draw 1 card if you already played a card this turn.',
      effects: { damage: 5, drawIfCombo: 1 },
    },
  },
  afterimage_step: {
    id: 'afterimage_step',
    name: 'Afterimage Step',
    cost: 1,
    type: 'skill',
    cardClass: 'blade_dancer',
    target: 'self',
    rarity: 'common',
    art: 'afterimage',
    soundCategory: 'buff',
    keywords: ['Afterimage', 'Delayed', 'Block'],
    description: 'Gain 5 Block. At the start of next turn, deal 5 damage to a random enemy.',
    effects: { block: 5, delayed: { damageRandom: 5 } },
    upgraded: {
      description: 'Gain 7 Block. At the start of next turn, deal 8 damage to a random enemy.',
      effects: { block: 7, delayed: { damageRandom: 8 } },
    },
  },
  whirl_of_steel: {
    id: 'whirl_of_steel',
    name: 'Whirl of Steel',
    cost: 1,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'all',
    rarity: 'common',
    art: 'cyclone',
    soundCategory: 'slash',
    keywords: ['Multi-Hit', 'Blades'],
    description: 'Deal 3 damage twice to all enemies.',
    effects: { damage: 3, hits: 2 },
    upgraded: {
      description: 'Deal 4 damage twice to all enemies.',
      effects: { damage: 4, hits: 2 },
    },
  },
  blade_reservoir: {
    id: 'blade_reservoir',
    name: 'Blade Reservoir',
    cost: 1,
    type: 'skill',
    cardClass: 'blade_dancer',
    target: 'self',
    rarity: 'common',
    art: 'twin_blades',
    soundCategory: 'buff',
    keywords: ['Blades', 'Draw'],
    description: 'Gain 2 Blade Stacks (+2 dmg each on your next Attack). Draw 1 card.',
    effects: { bladeStacks: 2, draw: 1 },
    upgraded: {
      description: 'Gain 3 Blade Stacks (+2 dmg each on your next Attack). Draw 1 card.',
      effects: { bladeStacks: 3, draw: 1 },
    },
  },
  quickdraw_cut: {
    id: 'quickdraw_cut',
    name: 'Quickdraw Cut',
    cost: 1,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'single',
    rarity: 'uncommon',
    art: 'slash',
    soundCategory: 'slash',
    keywords: ['Cycle', 'Draw'],
    description: 'Deal 7 damage. Draw 2 cards, then discard 1 random card.',
    effects: { damage: 7, draw: 2, discardRandom: 1 },
    upgraded: {
      description: 'Deal 10 damage. Draw 2 cards, then discard 1 random card.',
      effects: { damage: 10, draw: 2, discardRandom: 1 },
    },
  },
  crescent_finale: {
    id: 'crescent_finale',
    name: 'Crescent Finale',
    cost: 2,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'single',
    rarity: 'uncommon',
    art: 'reap',
    soundCategory: 'heavy_slash',
    keywords: ['Combo', 'Finisher'],
    description: 'Deal 8 damage plus 4 for each other card played this turn.',
    effects: { damage: 8, damagePerCardPlayedThisTurn: 4 },
    upgraded: {
      description: 'Deal 10 damage plus 6 for each other card played this turn.',
      effects: { damage: 10, damagePerCardPlayedThisTurn: 6 },
    },
  },
  phantom_mirror: {
    id: 'phantom_mirror',
    name: 'Phantom Mirror',
    cost: 1,
    type: 'power',
    cardClass: 'blade_dancer',
    target: 'self',
    rarity: 'uncommon',
    art: 'afterimage',
    soundCategory: 'buff',
    keywords: ['Afterimage', 'Blades'],
    description: 'Power: Whenever you play an Attack, deal 2 damage to a random enemy.',
    effects: { afterimageDmg: 2 },
    upgraded: {
      cost: 0,
      description: 'Power: Whenever you play an Attack, deal 2 damage to a random enemy.',
      effects: { afterimageDmg: 2 },
    },
  },
  cyclone_barrage: {
    id: 'cyclone_barrage',
    name: 'Cyclone Barrage',
    cost: 2,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'single',
    rarity: 'rare',
    art: 'cyclone',
    soundCategory: 'heavy_slash',
    keywords: ['Multi-Hit', 'Combo', 'Fury'],
    description: 'Deal 4 damage 3 times. Gain 1 Fury if 2+ other cards were played this turn.',
    effects: { damage: 4, hits: 3, bonusFuryAtCards: { minOtherCards: 2, fury: 1 } },
    upgraded: {
      description: 'Deal 5 damage 3 times. Gain 2 Fury if 2+ other cards were played this turn.',
      effects: { damage: 5, hits: 3, bonusFuryAtCards: { minOtherCards: 2, fury: 2 } },
    },
  },
  shadow_tempo: {
    id: 'shadow_tempo',
    name: 'Shadow Tempo',
    cost: 1,
    type: 'skill',
    cardClass: 'blade_dancer',
    target: 'self',
    rarity: 'rare',
    art: 'afterimage',
    soundCategory: 'energy',
    keywords: ['Energy', 'Blades', 'Draw', 'Exhaust'],
    description: 'Gain 2 Energy and 2 Blade Stacks. Draw 1 card. Exhaust.',
    effects: { energy: 2, bladeStacks: 2, draw: 1, exhaust: true },
    upgraded: {
      cost: 0,
      description: 'Gain 2 Energy and 2 Blade Stacks. Draw 1 card. Exhaust.',
      effects: { energy: 2, bladeStacks: 2, draw: 1, exhaust: true },
    },
  },
  eclipse_severance: {
    id: 'eclipse_severance',
    name: 'Eclipse Severance',
    cost: 3,
    type: 'attack',
    cardClass: 'blade_dancer',
    target: 'single',
    rarity: 'legendary',
    art: 'brand',
    soundCategory: 'heavy_slash',
    keywords: ['Finisher', 'Combo', 'Risk', 'Exhaust'],
    description: 'Deal 22 damage plus 7 per card played this turn. Lose 4 HP. Exhaust.',
    effects: {
      damage: 22,
      damagePerCardPlayedThisTurn: 7,
      selfDamage: 4,
      exhaust: true,
    },
    upgraded: {
      description: 'Deal 28 damage plus 9 per card played this turn. Lose 4 HP. Exhaust.',
      effects: {
        damage: 28,
        damagePerCardPlayedThisTurn: 9,
        selfDamage: 4,
        exhaust: true,
      },
    },
  },

  // =========================================================================
  // STAGE 1: RUNE WARDEN (10 NEW CARDS)
  // Archetypes: Permanent Block, Counterattack/Thorns, Armor Scaling, Shield Conversion
  // =========================================================================
  iron_retaliation: {
    id: 'iron_retaliation',
    name: 'Iron Retaliation',
    cost: 1,
    type: 'skill',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'common',
    art: 'thorns',
    soundCategory: 'shield',
    keywords: ['Counter', 'Thorns', 'Block'],
    description: 'Gain 6 Block and 2 Thorns.',
    effects: { block: 6, thorns: 2 },
    upgraded: {
      description: 'Gain 9 Block and 3 Thorns.',
      effects: { block: 9, thorns: 3 },
    },
  },
  shield_slam: {
    id: 'shield_slam',
    name: 'Shield Slam',
    cost: 1,
    type: 'attack',
    cardClass: 'rune_warden',
    target: 'single',
    rarity: 'common',
    art: 'bulwark',
    soundCategory: 'heavy_slash',
    keywords: ['Shield Bash', 'Block'],
    description: 'Deal damage equal to your current Block (minimum 4).',
    effects: { damage: 0, damageFromBlock: true, minBlockDamage: 4 },
    upgraded: {
      cost: 0,
      description: 'Deal damage equal to your current Block (minimum 5).',
      effects: { damage: 0, damageFromBlock: true, minBlockDamage: 5 },
    },
  },
  runic_brace: {
    id: 'runic_brace',
    name: 'Runic Brace',
    cost: 1,
    type: 'skill',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'common',
    art: 'ward',
    soundCategory: 'brace',
    keywords: ['Retain', 'Block'],
    description: 'Retain. Gain 7 Block.',
    effects: { block: 7, retain: true },
    upgraded: {
      description: 'Retain. Gain 10 Block.',
      effects: { block: 10, retain: true },
    },
  },
  aegis_temper: {
    id: 'aegis_temper',
    name: 'Aegis Temper',
    cost: 1,
    type: 'skill',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'common',
    art: 'fortress',
    soundCategory: 'brace',
    keywords: ['Fortify', 'Block'],
    description: 'Gain 5 Block. Retain your Block at the end of this turn.',
    effects: { block: 5, retainBlockThisTurn: true },
    upgraded: {
      description: 'Gain 8 Block. Retain your Block at the end of this turn.',
      effects: { block: 8, retainBlockThisTurn: true },
    },
  },
  counterstrike_sweep: {
    id: 'counterstrike_sweep',
    name: 'Counterstrike Sweep',
    cost: 1,
    type: 'attack',
    cardClass: 'rune_warden',
    target: 'all',
    rarity: 'uncommon',
    art: 'ash',
    soundCategory: 'shield',
    keywords: ['Counter', 'Block'],
    description: 'Deal 5 damage to all enemies. Gain 4 Block per living enemy.',
    effects: { damage: 5, blockPerEnemy: 4 },
    upgraded: {
      description: 'Deal 7 damage to all enemies. Gain 6 Block per living enemy.',
      effects: { damage: 7, blockPerEnemy: 6 },
    },
  },
  stoneplate_vow: {
    id: 'stoneplate_vow',
    name: 'Stoneplate Vow',
    cost: 2,
    type: 'skill',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'uncommon',
    art: 'fortress',
    soundCategory: 'brace',
    keywords: ['Fortify', 'Thorns', 'Draw'],
    description: 'Gain 14 Block and 3 Thorns. Draw 1 card.',
    effects: { block: 14, thorns: 3, draw: 1 },
    upgraded: {
      description: 'Gain 18 Block and 4 Thorns. Draw 1 card.',
      effects: { block: 18, thorns: 4, draw: 1 },
    },
  },
  bastion_covenant: {
    id: 'bastion_covenant',
    name: 'Bastion Covenant',
    cost: 2,
    type: 'power',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'rare',
    art: 'fortress',
    soundCategory: 'brace',
    keywords: ['Fortify', 'Armor', 'Block'],
    description: 'Power: Keep your Block between turns. Gain 2 Block each turn start.',
    effects: { permanentBlock: true, turnStartBlock: 2 },
    upgraded: {
      cost: 1,
      description: 'Power: Keep your Block between turns. Gain 3 Block each turn start.',
      effects: { permanentBlock: true, turnStartBlock: 3 },
    },
  },
  spiked_citadel: {
    id: 'spiked_citadel',
    name: 'Spiked Citadel',
    cost: 2,
    type: 'power',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'rare',
    art: 'thorns',
    soundCategory: 'brace',
    keywords: ['Counter', 'Thorns', 'Armor'],
    description: 'Power: Gain 3 Thorns. Whenever you play a Skill, gain 3 Block.',
    effects: { thorns: 3, skillBlockBonus: 3 },
    upgraded: {
      description: 'Power: Gain 4 Thorns. Whenever you play a Skill, gain 5 Block.',
      effects: { thorns: 4, skillBlockBonus: 5 },
    },
  },
  aegis_shatter: {
    id: 'aegis_shatter',
    name: 'Aegis Shatter',
    cost: 2,
    type: 'attack',
    cardClass: 'rune_warden',
    target: 'all',
    rarity: 'rare',
    art: 'bulwark',
    soundCategory: 'heavy_slash',
    keywords: ['Shield Bash', 'Vulnerable'],
    description: 'Deal damage equal to your Block to all enemies and apply 2 Vulnerable. Lose half your Block.',
    effects: { damage: 0, damageFromBlock: true, minBlockDamage: 4, vulnerable: 2, halveBlock: true },
    upgraded: {
      description: 'Deal Block + 6 damage to all enemies and apply 3 Vulnerable. Lose half your Block.',
      effects: {
        damage: 0,
        damageFromBlock: true,
        bonusBlockDamage: 6,
        minBlockDamage: 6,
        vulnerable: 3,
        halveBlock: true,
      },
    },
  },
  monolith_ascendant: {
    id: 'monolith_ascendant',
    name: 'Monolith Ascendant',
    cost: 3,
    type: 'skill',
    cardClass: 'rune_warden',
    target: 'self',
    rarity: 'legendary',
    art: 'fortress',
    soundCategory: 'brace',
    keywords: ['Fortify', 'Thorns', 'Risk', 'Exhaust'],
    description: 'Gain 10 Block, then double your Block and gain 5 Thorns. Gain 2 Weakness. Exhaust.',
    effects: {
      blockBaseBeforeDouble: 10,
      doubleBlock: true,
      thorns: 5,
      selfWeakness: 2,
      exhaust: true,
    },
    upgraded: {
      description: 'Gain 14 Block, then double your Block and gain 7 Thorns. Gain 1 Weakness. Exhaust.',
      effects: {
        blockBaseBeforeDouble: 14,
        doubleBlock: true,
        thorns: 7,
        selfWeakness: 1,
        exhaust: true,
      },
    },
  },

  // =========================================================================
  // STAGE 1: HEX WEAVER (10 NEW CARDS)
  // Archetypes: Poison Stacking, Burn Spread, Debuff Payoff, Blood/Ritual Risk
  // =========================================================================
  blight_mist: {
    id: 'blight_mist',
    name: 'Blight Mist',
    cost: 1,
    type: 'skill',
    cardClass: 'hex_weaver',
    target: 'all',
    rarity: 'common',
    art: 'plague',
    soundCategory: 'poison',
    keywords: ['Poison', 'Weakness'],
    description: 'Apply 3 Poison and 1 Weakness to all enemies.',
    effects: { poison: 3, weakness: 1 },
    upgraded: {
      description: 'Apply 5 Poison and 2 Weakness to all enemies.',
      effects: { poison: 5, weakness: 2 },
    },
  },
  ember_hex: {
    id: 'ember_hex',
    name: 'Ember Hex',
    cost: 1,
    type: 'attack',
    cardClass: 'hex_weaver',
    target: 'single',
    rarity: 'common',
    art: 'cinder',
    soundCategory: 'fire',
    keywords: ['Burn', 'Spread'],
    description: 'Deal 4 damage and apply 4 Burn. Spread half its Burn to all other enemies.',
    effects: { damage: 4, burn: 4, spreadBurnHalf: true },
    upgraded: {
      description: 'Deal 6 damage and apply 6 Burn. Spread half its Burn to all other enemies.',
      effects: { damage: 6, burn: 6, spreadBurnHalf: true },
    },
  },
  wither_bolt: {
    id: 'wither_bolt',
    name: 'Wither Bolt',
    cost: 1,
    type: 'attack',
    cardClass: 'hex_weaver',
    target: 'single',
    rarity: 'common',
    art: 'gaze',
    soundCategory: 'curse',
    keywords: ['Debuff', 'Weakness'],
    description: 'Deal 5 damage (+3 per distinct debuff on target). Apply 1 Weakness.',
    effects: { damage: 5, damagePerDistinctDebuff: 3, weakness: 1 },
    upgraded: {
      description: 'Deal 7 damage (+4 per distinct debuff on target). Apply 2 Weakness.',
      effects: { damage: 7, damagePerDistinctDebuff: 4, weakness: 2 },
    },
  },
  siphon_toxin: {
    id: 'siphon_toxin',
    name: 'Siphon Toxin',
    cost: 1,
    type: 'skill',
    cardClass: 'hex_weaver',
    target: 'single',
    rarity: 'common',
    art: 'venom',
    soundCategory: 'poison',
    keywords: ['Poison', 'Block'],
    description: 'Apply 4 Poison. Gain Block equal to target’s Poison (max 12).',
    effects: { poison: 4, blockFromTargetPoisonCap: 12 },
    upgraded: {
      description: 'Apply 6 Poison. Gain Block equal to target’s Poison (max 16).',
      effects: { poison: 6, blockFromTargetPoisonCap: 16 },
    },
  },
  pyre_conflagration: {
    id: 'pyre_conflagration',
    name: 'Pyre Conflagration',
    cost: 1,
    type: 'skill',
    cardClass: 'hex_weaver',
    target: 'all',
    rarity: 'uncommon',
    art: 'storm',
    soundCategory: 'fire',
    keywords: ['Burn', 'Delayed'],
    description: 'Apply 4 Burn to all enemies. Next turn start, deal 4 damage to all enemies.',
    effects: { burn: 4, delayed: { damageAll: 4 } },
    upgraded: {
      description: 'Apply 6 Burn to all enemies. Next turn start, deal 7 damage to all enemies.',
      effects: { burn: 6, delayed: { damageAll: 7 } },
    },
  },
  catalytic_curse: {
    id: 'catalytic_curse',
    name: 'Catalytic Curse',
    cost: 1,
    type: 'skill',
    cardClass: 'hex_weaver',
    target: 'single',
    rarity: 'uncommon',
    art: 'detonate',
    soundCategory: 'poison',
    keywords: ['Poison', 'Vulnerable', 'Exhaust'],
    description: 'Double target’s Poison (max +18). Apply 1 Vulnerable. Exhaust.',
    effects: { doublePoisonCap: 18, vulnerable: 1, exhaust: true },
    upgraded: {
      description: 'Double target’s Poison (max +24). Apply 2 Vulnerable. Exhaust.',
      effects: { doublePoisonCap: 24, vulnerable: 2, exhaust: true },
    },
  },
  plague_cauldron: {
    id: 'plague_cauldron',
    name: 'Plague Cauldron',
    cost: 2,
    type: 'power',
    cardClass: 'hex_weaver',
    target: 'self',
    rarity: 'rare',
    art: 'plague',
    soundCategory: 'poison',
    keywords: ['Poison', 'Burn'],
    description: 'Power: At the start of each turn, apply 2 Poison and 2 Burn to all enemies.',
    effects: { turnStartPlague: { poison: 2, burn: 2 } },
    upgraded: {
      cost: 1,
      description: 'Power: At the start of each turn, apply 2 Poison and 2 Burn to all enemies.',
      effects: { turnStartPlague: { poison: 2, burn: 2 } },
    },
  },
  hex_resonance: {
    id: 'hex_resonance',
    name: 'Hex Resonance',
    cost: 1,
    type: 'power',
    cardClass: 'hex_weaver',
    target: 'self',
    rarity: 'rare',
    art: 'gaze',
    soundCategory: 'curse',
    keywords: ['Debuff', 'Block'],
    description: 'Power: Whenever you apply Poison, Burn, Weak, or Vuln, gain 2 Block.',
    effects: { hexBlockOnDebuff: 2 },
    upgraded: {
      description: 'Power: Whenever you apply Poison, Burn, Weak, or Vuln, gain 3 Block.',
      effects: { hexBlockOnDebuff: 3 },
    },
  },
  blood_pact: {
    id: 'blood_pact',
    name: 'Blood Pact',
    cost: 0,
    type: 'skill',
    cardClass: 'hex_weaver',
    target: 'self',
    rarity: 'rare',
    art: 'blood',
    soundCategory: 'ritual',
    keywords: ['Risk', 'Energy', 'Draw', 'Fury', 'Exhaust'],
    description: 'Lose 5 HP. Gain 2 Energy, draw 2 cards, and gain 1 Fury. Exhaust.',
    effects: { selfDamage: 5, energy: 2, draw: 2, fury: 1, exhaust: true },
    upgraded: {
      description: 'Lose 4 HP. Gain 2 Energy, draw 3 cards, and gain 2 Fury. Exhaust.',
      effects: { selfDamage: 4, energy: 2, draw: 3, fury: 2, exhaust: true },
    },
  },
  soulfire_cataclysm: {
    id: 'soulfire_cataclysm',
    name: 'Soulfire Cataclysm',
    cost: 3,
    type: 'attack',
    cardClass: 'hex_weaver',
    target: 'all',
    rarity: 'legendary',
    art: 'storm',
    soundCategory: 'fire',
    keywords: ['Burn', 'Poison', 'Risk', 'Exhaust'],
    description: 'Deal 14 damage, apply 6 Burn and 5 Poison to all enemies. Lose 6 HP. Exhaust.',
    effects: { damage: 14, burn: 6, poison: 5, selfDamage: 6, exhaust: true },
    upgraded: {
      description: 'Deal 18 damage, apply 8 Burn and 7 Poison to all enemies. Lose 5 HP. Exhaust.',
      effects: { damage: 18, burn: 8, poison: 7, selfDamage: 5, exhaust: true },
    },
  },
};

export const ALL_CARD_IDS = Object.keys(CARD_CATALOG);

export const ALL_KEYWORDS: CardKeyword[] = Array.from(
  new Set(
    ALL_CARD_IDS.flatMap((id) => [
      ...CARD_CATALOG[id].keywords,
      ...(CARD_CATALOG[id].upgraded.keywords ?? []),
    ])
  )
).sort() as CardKeyword[];

export const STARTER_DECK_IDS: string[] = [
  'rift_slash',
  'rift_slash',
  'rift_slash',
  'rift_slash',
  'bone_ward',
  'bone_ward',
  'bone_ward',
  'cinder_fang',
  'venom_needle',
  'veil_of_ash',
];

export const REWARD_POOL_IDS: string[] = ALL_CARD_IDS.filter((id) => {
  const card = CARD_CATALOG[id];
  return (
    card.rarity !== 'starter' &&
    card.type !== 'curse' &&
    card.type !== 'status'
  );
});

export function getCardDef(defId: string): CardDef {
  const def = CARD_CATALOG[defId];
  if (!def) {
    throw new Error(`Unknown card definition: ${defId}`);
  }
  return def;
}

export function getEffectiveCardDef(defId: string, upgraded = false): CardDef {
  const base = getCardDef(defId);
  if (!upgraded) return base;
  return {
    ...base,
    name: `${base.name}+`,
    cost: base.upgraded.cost ?? base.cost,
    description: base.upgraded.description,
    effects: base.upgraded.effects,
    keywords: base.upgraded.keywords ?? base.keywords,
  };
}

export function createStarterDeck(nextUid: () => string): CardInstance[] {
  return STARTER_DECK_IDS.map((defId) => ({
    uid: nextUid(),
    defId,
  }));
}

export interface RewardContextOptions {
  deck?: CardInstance[];
  isBoss?: boolean;
  isElite?: boolean;
}

function pickWeightedId(
  pool: string[],
  weightFn: (id: string) => number,
  rng: () => number
): string | null {
  if (pool.length === 0) return null;
  let total = 0;
  const weights = pool.map((id) => {
    const w = Math.max(0.1, weightFn(id));
    total += w;
    return w;
  });
  let r = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function generateContextualCardRewards(
  count = 3,
  tier: 'subdued' | 'standard' | 'enhanced' = 'standard',
  rng: () => number = Math.random,
  context: RewardContextOptions = {}
): string[] {
  const classCounts = new Map<CardClass, number>();
  const keywordCounts = new Map<CardKeyword, number>();

  for (const inst of context.deck ?? []) {
    const def = CARD_CATALOG[inst.defId];
    if (!def) continue;
    const clsWeight = def.rarity === 'starter' ? 0.5 : 1.5;
    classCounts.set(def.cardClass, (classCounts.get(def.cardClass) ?? 0) + clsWeight);
    for (const kw of def.keywords) {
      keywordCounts.set(kw, (keywordCounts.get(kw) ?? 0) + 1);
    }
  }

  let dominantClass: CardClass | null = null;
  let maxClassScore = 0;
  classCounts.forEach((score, cls) => {
    if (score > maxClassScore) {
      maxClassScore = score;
      dominantClass = cls;
    }
  });

  const weightCard = (id: string): number => {
    const def = CARD_CATALOG[id];
    if (!def) return 1;
    let w = 1;
    if (dominantClass && def.cardClass === dominantClass) {
      w *= 1.65;
    }
    let sharedKeywords = 0;
    for (const kw of def.keywords) {
      if ((keywordCounts.get(kw) ?? 0) >= 2) sharedKeywords += 1;
    }
    if (sharedKeywords > 0) {
      w *= 1 + Math.min(0.6, sharedKeywords * 0.25);
    }
    return w;
  };

  const commonPool = REWARD_POOL_IDS.filter((id) => CARD_CATALOG[id]?.rarity === 'common');
  const uncommonPool = REWARD_POOL_IDS.filter((id) => CARD_CATALOG[id]?.rarity === 'uncommon');
  const rarePool = REWARD_POOL_IDS.filter((id) => CARD_CATALOG[id]?.rarity === 'rare');
  const legendaryPool = REWARD_POOL_IDS.filter((id) => CARD_CATALOG[id]?.rarity === 'legendary');

  const rollTargetRarity = (): CardRarity => {
    const r = rng();
    if (context.isBoss) {
      if (r < 0.16 && legendaryPool.length > 0) return 'legendary';
      if (r < 0.62 && rarePool.length > 0) return 'rare';
      return 'uncommon';
    }
    if (tier === 'enhanced' || context.isElite) {
      if (r < 0.06 && legendaryPool.length > 0) return 'legendary';
      if (r < 0.34 && rarePool.length > 0) return 'rare';
      if (r < 0.78 && uncommonPool.length > 0) return 'uncommon';
      return 'common';
    }
    if (tier === 'subdued') {
      if (r < 0.03 && rarePool.length > 0) return 'rare';
      if (r < 0.22 && uncommonPool.length > 0) return 'uncommon';
      return 'common';
    }
    // standard
    if (r < 0.09 && rarePool.length > 0) return 'rare';
    if (r < 0.42 && uncommonPool.length > 0) return 'uncommon';
    return 'common';
  };

  const poolsByRarity: Record<CardRarity, string[]> = {
    starter: [],
    common: commonPool,
    uncommon: uncommonPool,
    rare: rarePool,
    legendary: legendaryPool,
  };

  const picked: string[] = [];
  const used = new Set<string>();

  for (let i = 0; i < count; i++) {
    const targetRarity = rollTargetRarity();
    const primary = poolsByRarity[targetRarity].filter((id) => !used.has(id));
    const fallback = REWARD_POOL_IDS.filter((id) => !used.has(id));
    const pool = primary.length > 0 ? primary : fallback;
    const chosen = pickWeightedId(pool, weightCard, rng);
    if (!chosen) break;
    used.add(chosen);
    picked.push(chosen);
  }

  return picked;
}

export interface CollectionQuery {
  search?: string;
  cardClass?: CardClass | 'all';
  type?: CardType | 'all';
  rarity?: CardRarity | 'all';
  keyword?: CardKeyword | 'all';
  sortBy?: 'cost' | 'rarity' | 'name' | 'type';
  upgradedPreview?: boolean;
}

export function filterAndSortCardDefs(
  items: Array<{ key: string; defId: string; upgraded?: boolean }>,
  query: CollectionQuery
): Array<{ key: string; def: CardDef; isUpgraded: boolean }> {
  const searchLower = (query.search ?? '').trim().toLowerCase();

  const resolved = items.map((item) => {
    const isUpgraded = Boolean(query.upgradedPreview || item.upgraded);
    return {
      key: item.key,
      def: getEffectiveCardDef(item.defId, isUpgraded),
      isUpgraded,
    };
  });

  const filtered = resolved.filter(({ def }) => {
    if (searchLower && !def.name.toLowerCase().includes(searchLower) && !def.description.toLowerCase().includes(searchLower)) {
      return false;
    }
    if (query.cardClass && query.cardClass !== 'all' && def.cardClass !== query.cardClass) {
      return false;
    }
    if (query.type && query.type !== 'all' && def.type !== query.type) {
      return false;
    }
    if (query.rarity && query.rarity !== 'all' && def.rarity !== query.rarity) {
      return false;
    }
    if (query.keyword && query.keyword !== 'all' && !def.keywords.includes(query.keyword)) {
      return false;
    }
    return true;
  });

  const sortBy = query.sortBy ?? 'cost';
  filtered.sort((a, b) => {
    if (sortBy === 'cost') {
      if (a.def.cost !== b.def.cost) return a.def.cost - b.def.cost;
      return a.def.name.localeCompare(b.def.name);
    }
    if (sortBy === 'rarity') {
      const diff = CARD_RARITY_ORDER[a.def.rarity] - CARD_RARITY_ORDER[b.def.rarity];
      if (diff !== 0) return diff;
      return a.def.name.localeCompare(b.def.name);
    }
    if (sortBy === 'type') {
      const diff = a.def.type.localeCompare(b.def.type);
      if (diff !== 0) return diff;
      return a.def.cost - b.def.cost;
    }
    return a.def.name.localeCompare(b.def.name);
  });

  return filtered;
}

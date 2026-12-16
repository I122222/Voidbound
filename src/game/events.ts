import type { EventDef } from './types';

export const VOID_EVENTS: EventDef[] = [
  {
    id: 'whispering_well',
    title: 'The Whispering Well',
    body: 'Black water ripples inside a sunken basalt basin. Coin-sized moonshards gleam along its rim, while a faint warmth rises from the depths.',
    choices: [
      {
        id: 'drink',
        label: 'Drink from the basin',
        detail: 'Restore 18 HP.',
        hpDelta: 18,
      },
      {
        id: 'tribute',
        label: 'Cast 25 Gold into the depths',
        detail: 'Lose 25 Gold. Gain +7 Max HP and restore 7 HP.',
        goldDelta: -25,
        maxHpDelta: 7,
        hpDelta: 7,
      },
      {
        id: 'leave',
        label: 'Skim the rim and depart',
        detail: 'Gain 22 Gold.',
        goldDelta: 22,
      },
    ],
  },
  {
    id: 'shattered_altar',
    title: 'Shattered Iron Altar',
    body: 'An overturned war-shrine lies split by obsidian roots. A carved sigil still pulses beneath dried ash, begging for a toll of blood or iron.',
    choices: [
      {
        id: 'bleed',
        label: 'Offer blood to the sigil',
        detail: 'Lose 9 HP. Add an Uncommon card to your deck.',
        hpDelta: -9,
        addRareCard: true,
      },
      {
        id: 'purge',
        label: 'Sever a memory upon the stone',
        detail: 'Choose 1 card to permanently remove from your deck.',
        chooseRemoveCard: true,
      },
      {
        id: 'ignore',
        label: 'Leave the shrine untouched',
        detail: 'Gain +6 Block at the start of your next combat.',
        nextCombatBlock: 6,
      },
    ],
  },
  {
    id: 'lantern_peddler',
    title: 'The Lantern Peddler',
    body: 'A hunched figure draped in moth-eaten velvet holds out a brass cage containing a captive ember. "Warmth or wisdom for silver, traveler?"',
    choices: [
      {
        id: 'buy_card',
        label: 'Purchase a forbidden folio (32 Gold)',
        detail: 'Lose 32 Gold. Add a random Uncommon card to your deck.',
        goldDelta: -32,
        addRareCard: true,
      },
      {
        id: 'rest_fire',
        label: 'Share the lantern’s warmth',
        detail: 'Restore 14 HP and start your next combat with +1 Fury.',
        hpDelta: 14,
        nextCombatFury: 1,
      },
      {
        id: 'haggle',
        label: 'Trade spare iron scraps',
        detail: 'Gain 28 Gold.',
        goldDelta: 28,
      },
    ],
  },
  {
    id: 'cursed_sarcophagus',
    title: 'Sealed Obsidian Sarcophagus',
    body: 'Chains etched with warning glyphs bind a tall iron coffer. Through a hairline crack shines a cache of gold and pale parchment—yet something scratches from within.',
    dangerous: true,
    choices: [
      {
        id: 'plunder',
        label: 'Shatter the seal and take the spoils',
        detail: 'Gain 65 Gold and a rare-tier card, but lose 12 HP to the ward.',
        goldDelta: 65,
        hpDelta: -12,
        addRareCard: true,
      },
      {
        id: 'confront',
        label: 'Shatter the seal with blade drawn',
        detail: 'Gain 30 Gold, then immediately battle the guardian inside for full spoils.',
        goldDelta: 30,
        triggerCombat: true,
      },
      {
        id: 'ward_seal',
        label: 'Reinforce the binding runes',
        detail: 'Start your next combat with 12 Block.',
        nextCombatBlock: 12,
      },
    ],
  },
  {
    id: 'hollow_mirror',
    title: 'Mirror of Unlived Paths',
    body: 'A tall silver glass stands untouched by ash. Your reflection holds a weapon you do not remember wielding and mouths a silent bargain.',
    choices: [
      {
        id: 'reflect_purge',
        label: 'Shatter an old habit in the glass',
        detail: 'Lose 6 HP. Choose 1 card to remove from your deck.',
        hpDelta: -6,
        chooseRemoveCard: true,
      },
      {
        id: 'reflect_copy',
        label: 'Reach through for a new technique',
        detail: 'Add a random card to your deck.',
        addRandomCard: true,
      },
      {
        id: 'reflect_step',
        label: 'Turn away from the glass',
        detail: 'Restore 8 HP.',
        hpDelta: 8,
      },
    ],
  },
  {
    id: 'cinder_forge',
    title: 'Abandoned Ember Forge',
    body: 'Glowing coals still breathe inside a stone bellows. Tongs and sharpening stones rest beside a cracked crucible.',
    choices: [
      {
        id: 'temper_blade',
        label: 'Heat your blade in the coals',
        detail: 'Start your next combat with +2 Fury.',
        nextCombatFury: 2,
      },
      {
        id: 'rivet_armor',
        label: 'Hammer fresh plates into your cloak',
        detail: 'Gain +5 Max HP.',
        maxHpDelta: 5,
      },
      {
        id: 'loot_crucible',
        label: 'Pry gold slag from the crucible',
        detail: 'Gain 35 Gold.',
        goldDelta: 35,
      },
    ],
  },
  {
    id: 'crimson_scale',
    title: 'The Blind Arbiter’s Scale',
    body: 'Two bronze pans hang from a rib-cage arch. One holds tarnished coins; the other is stained dark.',
    dangerous: true,
    choices: [
      {
        id: 'blood_for_gold',
        label: 'Tip the scale with vitality',
        detail: 'Lose 5 Max HP. Gain 75 Gold.',
        maxHpDelta: -5,
        goldDelta: 75,
      },
      {
        id: 'gold_for_blood',
        label: 'Pay gold for vital essence (40 Gold)',
        detail: 'Lose 40 Gold. Gain +8 Max HP and restore 16 HP.',
        goldDelta: -40,
        maxHpDelta: 8,
        hpDelta: 16,
      },
      {
        id: 'balance',
        label: 'Leave the pans even',
        detail: 'Restore 10 HP.',
        hpDelta: 10,
      },
    ],
  },
  {
    id: 'astral_hourglass',
    title: 'Fractured Hourglass',
    body: 'Silver sand falls upward inside a crystal spire suspended in midair. Touching it sends a jolt of borrowed time through your veins.',
    choices: [
      {
        id: 'haste',
        label: 'Inhale the silver dust',
        detail: 'Start your next combat with +2 Energy and +8 Block.',
        nextCombatEnergy: 2,
        nextCombatBlock: 8,
      },
      {
        id: 'bottle_sand',
        label: 'Seal the sand in a pouch',
        detail: 'Gain 40 Gold.',
        goldDelta: 40,
      },
    ],
  },
  {
    id: 'grave_tribute',
    title: 'Wanderer’s Cairns',
    body: 'Dozens of stacked stones mark where earlier delves ended. Offerings of dried herbs, coins, and forgotten charms cling to the cairns.',
    choices: [
      {
        id: 'pay_respect',
        label: 'Leave 15 Gold at the cairn',
        detail: 'Lose 15 Gold. Restore 22 HP.',
        goldDelta: -15,
        hpDelta: 22,
      },
      {
        id: 'take_charms',
        label: 'Claim a fallen wanderer’s card',
        detail: 'Add a random card to your deck, but lose 5 HP to restless ash.',
        hpDelta: -5,
        addRandomCard: true,
      },
      {
        id: 'search_pockets',
        label: 'Collect loose coins',
        detail: 'Gain 25 Gold.',
        goldDelta: 25,
      },
    ],
  },
  {
    id: 'rift_gamble',
    title: 'The Astral Dice-Thrower',
    body: 'A hooded skeleton rattles bone dice carved with star runes across a cracked slab. "Double or dust, mortal."',
    dangerous: true,
    choices: [
      {
        id: 'high_stakes',
        label: 'Wager 35 Gold on the bone roll',
        detail: 'Spend 35 Gold: gain 70 Gold and an Uncommon card, or trigger an ambush!',
        goldDelta: -35,
        addRareCard: true,
      },
      {
        id: 'safe_bet',
        label: 'Watch and pocket stray chips',
        detail: 'Gain 20 Gold.',
        goldDelta: 20,
      },
      {
        id: 'challenge_bones',
        label: 'Overturn the table',
        detail: 'Start a combat encounter for full skirmish spoils + 25 Gold.',
        goldDelta: 25,
        triggerCombat: true,
      },
    ],
  },
];

export function getEventDef(id: string): EventDef {
  return VOID_EVENTS.find((ev) => ev.id === id) ?? VOID_EVENTS[0];
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, DIFFICULTIES, TOTAL_CAMPAIGN_CHAPTERS, getChapterConfig } from './biomes';
import { ENEMY_ARCHETYPES, getScalingForRun } from './enemies';
import {
  advanceToNextChapter,
  applyEventChoice,
  applyRestAction,
  applyShopPurchase,
  applyTreasureChoice,
  calculateBlockGain,
  claimCombatReward,
  createNewRun,
  endPlayerTurn,
  enterEndlessAfterCampaign,
  playCardInCombat,
  startNodeChamber,
} from './engine';
import {
  createRng,
  generateMap,
  getAvailableNodeIds,
  getMapTotalFloors,
  getReachableNodesAhead,
} from './mapGen';

test('campaign has 16 chapters across 4 biomes with escalating scaling', () => {
  assert.equal(TOTAL_CAMPAIGN_CHAPTERS, 16);
  assert.equal(CHAPTERS.length, 16);
  assert.ok(Object.keys(ENEMY_ARCHETYPES).length >= 25);

  const biomes = new Set(CHAPTERS.map((c) => c.biome));
  assert.equal(biomes.size, 4);

  const ch1 = getScalingForRun(1, 'normal');
  const ch16 = getScalingForRun(16, 'normal');
  const ch16Nightmare = getScalingForRun(16, 'nightmare');
  assert.ok(ch16.hpScale > ch1.hpScale * 4);
  assert.ok(ch16Nightmare.damageScale > ch16.damageScale);
  assert.equal(getChapterConfig(17).biome, 'void_caverns');
});

test('every generated chapter map has 20-25 floors, 3-5 starts, all node types, and zero dead ends', () => {
  for (let ch = 1; ch <= 16; ch++) {
    const map = generateMap(1000 + ch, ch);
    const totalFloors = getMapTotalFloors(map);
    assert.ok(totalFloors >= 20 && totalFloors <= 25, `Ch ${ch} floors=${totalFloors}`);

    const startNodes = map.filter((n) => n.row === 0);
    assert.ok(
      startNodes.length >= 3 && startNodes.length <= 5,
      `Ch ${ch} startPaths=${startNodes.length}`
    );

    const combats = map.filter((n) => n.type === 'combat').length;
    const elites = map.filter((n) => n.type === 'elite').length;
    const shops = map.filter((n) => n.type === 'shop').length;
    const merchants = map.filter((n) => n.type === 'merchant').length;
    const rests = map.filter((n) => n.type === 'rest').length;
    const events = map.filter((n) => n.type === 'event').length;
    const treasures = map.filter((n) => n.type === 'treasure').length;
    const unknowns = map.filter((n) => n.type === 'unknown').length;
    const bosses = map.filter((n) => n.type === 'boss');

    assert.ok(combats >= 12, `Ch ${ch} combats=${combats}`);
    assert.ok(elites >= 2, `Ch ${ch} elites=${elites}`);
    assert.ok(shops >= 1, `Ch ${ch} shops=${shops}`);
    assert.ok(merchants >= 1, `Ch ${ch} merchants=${merchants}`);
    assert.ok(rests >= 2, `Ch ${ch} rests=${rests}`);
    assert.ok(events >= 2, `Ch ${ch} events=${events}`);
    assert.ok(treasures >= 2, `Ch ${ch} treasures=${treasures}`);
    assert.ok(unknowns >= 3, `Ch ${ch} unknowns=${unknowns}`);
    assert.equal(bosses.length, 1);
    assert.equal(bosses[0].row, totalFloors - 1);

    // Every non-boss node has outgoing edges, and BFS from row 0 reaches the boss and all nodes
    const byId = new Map(map.map((n) => [n.id, n]));
    const visited = new Set<string>(startNodes.map((n) => n.id));
    const queue = [...startNodes.map((n) => n.id)];
    while (queue.length > 0) {
      const id = queue.shift()!;
      const node = byId.get(id)!;
      if (node.row < totalFloors - 1) {
        assert.ok(node.nextIds.length >= 1, `Dead end at ${node.id}`);
      }
      for (const nextId of node.nextIds) {
        if (!visited.has(nextId)) {
          visited.add(nextId);
          queue.push(nextId);
        }
      }
    }
    assert.equal(visited.size, map.length, `Ch ${ch} unreachable nodes exist`);
    assert.ok(visited.has(bosses[0].id));

    // Lookahead helper inspects 3 steps ahead cleanly
    const horizon = getReachableNodesAhead(map, [startNodes[0].id], 3);
    assert.ok(horizon.depthById.size >= 3);
    assert.ok(horizon.edgeKeys.size >= 2);

    // Enforce per-row diversity so branches stay asymmetric
    assert.ok(shops <= 2, `Ch ${ch} too many shops=${shops}`);
    for (let r = 1; r <= totalFloors - 3; r++) {
      const rowNodes = map.filter((n) => n.row === r);
      const rowElites = rowNodes.filter((n) => n.type === 'elite').length;
      const rowTreasures = rowNodes.filter((n) => n.type === 'treasure').length;
      const rowUnknowns = rowNodes.filter((n) => n.type === 'unknown').length;
      const rowShops = rowNodes.filter((n) => n.type === 'shop').length;
      const rowMerchants = rowNodes.filter((n) => n.type === 'merchant').length;

      assert.ok(rowElites <= 2, `Ch ${ch} row ${r} elites=${rowElites}`);
      assert.ok(rowTreasures <= 2, `Ch ${ch} row ${r} treasures=${rowTreasures}`);
      assert.ok(rowUnknowns <= 2, `Ch ${ch} row ${r} unknowns=${rowUnknowns}`);
      assert.ok(rowShops <= 1, `Ch ${ch} row ${r} shops=${rowShops}`);
      assert.ok(
        !(rowShops > 0 && rowMerchants > 0),
        `Ch ${ch} row ${r} has both shop and merchant`
      );
      if (rowNodes.length >= 3) {
        assert.ok(
          new Set(rowNodes.map((n) => n.type)).size >= 2,
          `Ch ${ch} row ${r} uniform type`
        );
      }
    }
  }
});

test('unknown nodes, treasure chests, 5-card discounted shops, 3-option rests, and event purges work end-to-end', () => {
  const rng = createRng(42);
  let run = createNewRun('normal', 42);

  // Unknown node resolves cleanly into combat / event / treasure / merchant
  const unknownNode = run.map.find((n) => n.type === 'unknown')!;
  run.currentNodeId = run.map.find((n) => n.nextIds.includes(unknownNode.id))!.id;
  const resolvedRun = startNodeChamber(run, unknownNode.id, rng);
  assert.notEqual(resolvedRun.chamber.kind, 'map');
  const updatedUnknown = resolvedRun.map.find((n) => n.id === unknownNode.id)!;
  assert.ok(updatedUnknown.visited);
  assert.ok(['combat', 'event', 'treasure', 'merchant'].includes(updatedUnknown.resolvedType!));

  // Shop node offers 5 cards + heal + blessing + purge, with 1 discounted card
  const shopNode = run.map.find((n) => n.type === 'shop')!;
  run.currentNodeId = run.map.find((n) => n.nextIds.includes(shopNode.id))!.id;
  run.gold = 300;
  let shopRun = startNodeChamber(run, shopNode.id, rng);
  assert.equal(shopRun.chamber.kind, 'shop');
  if (shopRun.chamber.kind === 'shop') {
    const cards = shopRun.chamber.items.filter((i) => i.kind === 'card');
    assert.equal(cards.length, 5);
    assert.ok(cards.some((c) => c.discounted && c.originalCost && c.cost < c.originalCost));
    const blessingItem = shopRun.chamber.items.find((i) => i.kind === 'blessing')!;
    shopRun = applyShopPurchase(shopRun, blessingItem.id);
    assert.ok(shopRun.nextCombatBuffs.block > 0 || shopRun.nextCombatBuffs.fury > 0);
  }

  // Treasure node awards baseGold immediately + lets player claim 1 bonus spoil
  const treasureNode = run.map.find((n) => n.type === 'treasure')!;
  run.currentNodeId = run.map.find((n) => n.nextIds.includes(treasureNode.id))!.id;
  const goldBeforeTreasure = run.gold;
  let treasureRun = startNodeChamber(run, treasureNode.id, rng);
  assert.equal(treasureRun.chamber.kind, 'treasure');
  assert.ok(treasureRun.gold > goldBeforeTreasure);
  if (treasureRun.chamber.kind === 'treasure') {
    assert.equal(treasureRun.chamber.options.length, 3);
    treasureRun = applyTreasureChoice(treasureRun, 'treasure_vitality');
    assert.equal(treasureRun.playerMaxHp, DIFFICULTIES.normal.startingHp + 5);
  }

  // Rest node 'ward' queues +10 Block and +1 Fury for next combat and activates on combat start
  let wardRun = createNewRun('normal', 101);
  wardRun.chamber = { kind: 'rest', nodeId: 'r_ward', done: false };
  wardRun = applyRestAction(wardRun, 'ward');
  assert.equal(wardRun.nextCombatBuffs.block, 10);
  assert.equal(wardRun.nextCombatBuffs.fury, 1);
  const [f1] = getAvailableNodeIds(wardRun.map, null);
  wardRun = startNodeChamber(wardRun, f1, rng);
  assert.equal(wardRun.chamber.kind, 'combat');
  if (wardRun.chamber.kind === 'combat') {
    assert.equal(wardRun.chamber.combat.playerBlock, 10);
    assert.equal(wardRun.chamber.combat.playerStatuses.fury, 1);
    assert.equal(wardRun.nextCombatBuffs.block, 0);
  }

  // Targeted event card removal removes the chosen card
  let evRun = createNewRun('normal', 202);
  const targetCardUid = evRun.deck[0].uid;
  evRun.chamber = { kind: 'event', nodeId: 'e_test', eventId: 'shattered_altar' };
  evRun = applyEventChoice(evRun, 'purge', rng, targetCardUid);
  assert.equal(evRun.deck.length, 9);
  assert.equal(evRun.deck.some((c) => c.uid === targetCardUid), false);
});

test('bosses transition through 3 phases and trigger chapter clear or final victory', () => {
  const rng = createRng(55);
  let run = createNewRun('normal', 55);
  const bossNode = run.map.find((n) => n.type === 'boss')!;
  const preBossNode = run.map.find((n) => n.nextIds.includes(bossNode.id))!;
  run.currentNodeId = preBossNode.id;
  run = startNodeChamber(run, bossNode.id, rng);

  assert.equal(run.chamber.kind, 'combat');
  if (run.chamber.kind !== 'combat') return;
  const boss = run.chamber.combat.enemies[0];
  assert.equal(boss.phase, 1);

  run.chamber.combat.enemies[0].hp = Math.floor(boss.maxHp * 0.3);
  run.chamber.combat.hand = [{ uid: 's1', defId: 'rift_slash' }];
  const hitRes = playCardInCombat(run, 's1', boss.uid, rng);
  run = hitRes.run;
  assert.equal(run.chamber.kind, 'combat');
  if (run.chamber.kind !== 'combat') return;
  assert.equal(run.chamber.combat.enemies[0].phase, 3);

  run.chamber.combat.enemies[0].hp = 4;
  run.chamber.combat.enemies[0].block = 0;
  run.chamber.combat.hand = [{ uid: 's2', defId: 'rift_slash' }];
  run = playCardInCombat(run, 's2', boss.uid, rng).run;
  run = claimCombatReward(run, null);
  assert.equal(run.chamber.kind, 'chapter_clear');

  run = advanceToNextChapter(run);
  assert.equal(run.chapter, 2);
  assert.equal(run.chamber.kind, 'map');
});

test('echo spite passive punishes repeated cards and frail reduces block', () => {
  assert.equal(calculateBlockGain(8, { frail: 1 }), 6);

  const rng = createRng(77);
  let run = createNewRun('normal', 77);
  const [f1] = getAvailableNodeIds(run.map, null);
  run = startNodeChamber(run, f1, rng);
  if (run.chamber.kind !== 'combat') return;

  run.chamber.combat.enemies[0].passive = 'echo_spite';
  run.chamber.combat.enemies[0].hp = 50;
  run.chamber.combat.hand = [
    { uid: 'r1', defId: 'rift_slash' },
    { uid: 'r2', defId: 'rift_slash' },
  ];
  run = playCardInCombat(run, 'r1', run.chamber.combat.enemies[0].uid, rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.equal(run.chamber.combat.enemies[0].statuses.fury, 0);

  run = playCardInCombat(run, 'r2', run.chamber.combat.enemies[0].uid, rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.equal(run.chamber.combat.enemies[0].statuses.fury, 1);
});

test('enemy summon intent adds ally and scarce rest/shop purge scales', () => {
  const rng = createRng(88);
  let run = createNewRun('hard', 88);
  const [f1] = getAvailableNodeIds(run.map, null);
  run = startNodeChamber(run, f1, rng);
  if (run.chamber.kind !== 'combat') return;

  run.chamber.combat.enemies[0].intent = {
    kind: 'summon',
    label: 'Conjure Thrall',
    summonId: 'void_thrall',
  };
  run = endPlayerTurn(run, rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.equal(run.chamber.combat.enemies.length, 2);

  run.playerHp = 30;
  run.chamber = { kind: 'rest', nodeId: 'r_test', done: false };
  run = applyRestAction(run, 'heal');
  assert.equal(run.playerHp, 30 + Math.round(DIFFICULTIES.hard.startingHp * 0.2));

  run.gold = 200;
  run.chamber = {
    kind: 'shop',
    nodeId: 's_test',
    items: [
      { id: 'p1', kind: 'purge', label: 'Purge', description: 'Remove', cost: 86, sold: false },
    ],
  };
  run = applyShopPurchase(run, 'p1', run.deck[0].uid);
  assert.equal(run.purgeCount, 1);
  assert.equal(run.deck.length, 9);

  const endlessRun = enterEndlessAfterCampaign({ ...run, chapter: 16, outcome: 'victory' });
  assert.equal(endlessRun.chapter, 17);
  assert.equal(endlessRun.difficulty, 'endless');
});

test('all card types and enemy actions emit distinct VFX events and blocked indicators', async () => {
  const { ALL_CARD_IDS, getCardDef } = await import('./cards');
  const { getCardVfxProfile, getEnemyAttackVfxStyle } = await import('./vfx');
  const { spawnEnemy } = await import('./enemies');

  const styles = new Set(ALL_CARD_IDS.map((id) => getCardVfxProfile(getCardDef(id)).style));
  assert.equal(styles.size, 12, 'All 12 VFX styles must remain active across the card pool');

  const bossStyle = getEnemyAttackVfxStyle(spawnEnemy('boss_ch1', 'b1', 1, 1));
  const houndStyle = getEnemyAttackVfxStyle(spawnEnemy('ash_stalker', 'h1', 1, 1));
  const leechStyle = getEnemyAttackVfxStyle(spawnEnemy('mire_leech', 'l1', 1, 1));
  assert.equal(bossStyle, 'boss_cataclysm');
  assert.equal(houndStyle, 'claw_swipe');
  assert.equal(leechStyle, 'venom_bolt');

  const rng = createRng(99);
  let run = createNewRun('normal', 99);
  const [f1] = getAvailableNodeIds(run.map, null);
  run = startNodeChamber(run, f1, rng);
  if (run.chamber.kind !== 'combat') return;

  run.chamber.combat.enemies = [
    spawnEnemy('ash_stalker', 'e1', 1, 1),
    spawnEnemy('mire_leech', 'e2', 1, 1),
  ];
  run.chamber.combat.enemies[0].intent = { kind: 'attack', label: 'Claw', damage: 8 };
  run.chamber.combat.enemies[1].intent = { kind: 'heal', label: 'Mend', heal: 5 };
  run.chamber.combat.hand = [
    { uid: 'w1', defId: 'bone_ward' },
    { uid: 'c1', defId: 'cinder_fang' },
    { uid: 'v1', defId: 'venom_needle' },
  ];

  const wardRes = playCardInCombat(run, 'w1', undefined, rng);
  assert.ok(wardRes.vfxEvents.some((e) => e.kind === 'player_card' && e.style === 'warden_shield'));
  assert.ok(wardRes.vfxEvents.some((e) => e.kind === 'status_fx' && e.status === 'block'));

  const cinderRes = playCardInCombat(wardRes.run, 'c1', 'e1', rng);
  assert.ok(cinderRes.vfxEvents.some((e) => e.kind === 'player_card' && e.style === 'hex_cinder'));
  assert.ok(cinderRes.vfxEvents.some((e) => e.kind === 'status_fx' && e.status === 'burn'));

  const endRes = endPlayerTurn(cinderRes.run, rng);
  assert.ok(endRes.popups.some((p) => p.targetId === 'player' && p.text.includes('Blocked')));
  assert.ok(endRes.popups.some((p) => p.targetId === 'player' && p.text === '-3'));
  assert.ok(endRes.vfxEvents.some((e) => e.kind === 'status_fx' && e.targetId === 'player' && e.status === 'block'));
  const enemyActions = endRes.vfxEvents.filter((e) => e.kind === 'enemy_action');
  assert.equal(enemyActions.length, 2);
  assert.equal(enemyActions[0].delayMs, 0);
  assert.equal(enemyActions[1].delayMs, 180);
});

test('Stage 1 catalog has 42 unique cards (10 new per class) with valid metadata, upgrades, and collection filters', async () => {
  const {
    ALL_CARD_IDS,
    CARD_CATALOG,
    filterAndSortCardDefs,
    generateContextualCardRewards,
    getCardDef,
    getEffectiveCardDef,
  } = await import('./cards');

  assert.equal(ALL_CARD_IDS.length, 42);

  const names = new Set<string>();
  const classCounts: Record<string, number> = {
    blade_dancer: 0,
    rune_warden: 0,
    hex_weaver: 0,
  };

  for (const id of ALL_CARD_IDS) {
    const def = getCardDef(id);
    assert.equal(def.id, id);
    assert.ok(!names.has(def.name), `Duplicate card name: ${def.name}`);
    names.add(def.name);
    assert.ok(def.description.length > 0);
    assert.ok(def.keywords.length >= 1, `Missing keywords on ${id}`);
    assert.ok(def.upgraded && def.upgraded.description.length > 0, `Missing upgrade on ${id}`);
    assert.ok(def.soundCategory);
    classCounts[def.cardClass] = (classCounts[def.cardClass] ?? 0) + 1;

    const plus = getEffectiveCardDef(id, true);
    assert.equal(plus.name, `${def.name}+`);
  }

  assert.equal(classCounts.blade_dancer, 13);
  assert.equal(classCounts.rune_warden, 13);
  assert.equal(classCounts.hex_weaver, 16);
  assert.ok(CARD_CATALOG.eclipse_severance && CARD_CATALOG.monolith_ascendant && CARD_CATALOG.soulfire_cataclysm);

  const allItems = ALL_CARD_IDS.map((id) => ({ key: id, defId: id }));
  const legendaries = filterAndSortCardDefs(allItems, { rarity: 'legendary', sortBy: 'name' });
  assert.equal(legendaries.length, 3);
  assert.deepEqual(
    legendaries.map((l) => l.def.id),
    ['eclipse_severance', 'monolith_ascendant', 'soulfire_cataclysm']
  );

  const bladePowers = filterAndSortCardDefs(allItems, {
    cardClass: 'blade_dancer',
    type: 'power',
  });
  assert.ok(bladePowers.some((p) => p.def.id === 'phantom_mirror'));

  const searchRes = filterAndSortCardDefs(allItems, {
    search: 'thorns',
    upgradedPreview: true,
  });
  assert.ok(searchRes.length >= 2);
  assert.ok(searchRes.every((r) => r.def.name.endsWith('+')));

  const rng = createRng(123);
  const bossRewards = generateContextualCardRewards(3, 'enhanced', rng, { isBoss: true });
  assert.equal(bossRewards.length, 3);
  assert.equal(new Set(bossRewards).size, 3);
  assert.ok(bossRewards.every((id) => getCardDef(id).rarity !== 'starter' && getCardDef(id).rarity !== 'common'));
});

test('Stage 1 mechanics: Blade stacks, Phantom Mirror power, Afterimage delay, Retain, Shield Slam, Thorns, Burn spread, Poison double, and Rest upgrade', () => {
  const rng = createRng(321);
  let run = createNewRun('normal', 321);

  // Rest upgrade sets upgraded flag and boosts card effect in combat
  run.chamber = { kind: 'rest', nodeId: 'r_upg', done: false };
  const slashUid = run.deck.find((c) => c.defId === 'rift_slash')!.uid;
  run = applyRestAction(run, 'upgrade', slashUid);
  assert.equal(run.deck.find((c) => c.uid === slashUid)?.upgraded, true);

  const [f1] = getAvailableNodeIds(run.map, null);
  run = startNodeChamber(run, f1, rng);
  if (run.chamber.kind !== 'combat') return;

  run.chamber.combat.enemies = [
    {
      ...run.chamber.combat.enemies[0],
      uid: 'e1',
      hp: 80,
      maxHp: 80,
      block: 0,
      statuses: { poison: 0, burn: 0, weakness: 0, vulnerable: 0, frail: 0, fury: 0, thorns: 0 },
      intent: { kind: 'attack', label: 'Strike', damage: 6 },
    },
    {
      ...run.chamber.combat.enemies[0],
      uid: 'e2',
      hp: 80,
      maxHp: 80,
      block: 0,
      statuses: { poison: 0, burn: 0, weakness: 0, vulnerable: 0, frail: 0, fury: 0, thorns: 0 },
      intent: { kind: 'defend_buff', label: 'Guard', block: 5 },
    },
  ];
  run.chamber.combat.energy = 10;
  run.chamber.combat.hand = [
    { uid: 'u_slash', defId: 'rift_slash', upgraded: true },
    { uid: 'u_mirror', defId: 'phantom_mirror' },
    { uid: 'u_after', defId: 'afterimage_step' },
    { uid: 'u_brace', defId: 'runic_brace' },
    { uid: 'u_bastion', defId: 'bastion_covenant' },
    { uid: 'u_slam', defId: 'shield_slam' },
    { uid: 'u_retal', defId: 'iron_retaliation' },
    { uid: 'u_ember', defId: 'ember_hex' },
    { uid: 'u_cat', defId: 'catalytic_curse' },
  ];

  // Upgraded Rift Slash deals 9 dmg
  run = playCardInCombat(run, 'u_slash', 'e1', rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.equal(run.chamber.combat.enemies[0].hp, 71);

  // Phantom Mirror moves to exhaustPile and registers activePower
  run = playCardInCombat(run, 'u_mirror', undefined, rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.ok(run.chamber.combat.activePowers.includes('Phantom Mirror'));
  assert.ok(run.chamber.combat.exhaustPile.some((c) => c.uid === 'u_mirror'));
  assert.equal(run.chamber.combat.afterimageDmg, 2);

  // Afterimage Step queues delayed damage for start of next turn
  run = playCardInCombat(run, 'u_after', undefined, rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.equal(run.chamber.combat.delayedEffects.length, 1);

  // Bastion Covenant retains block; Shield Slam hits using block + triggers Phantom Mirror echo
  run = playCardInCombat(run, 'u_bastion', undefined, rng).run;
  run = playCardInCombat(run, 'u_retal', undefined, rng).run;
  if (run.chamber.kind !== 'combat') return;
  const blockBeforeSlam = run.chamber.combat.playerBlock; // 5 (Afterimage Step) + 6 (Iron Retaliation) = 11
  assert.equal(blockBeforeSlam, 11);
  assert.equal(run.chamber.combat.playerStatuses.thorns, 2);

  run = playCardInCombat(run, 'u_slam', 'e1', rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.ok(run.chamber.combat.enemies[0].hp <= 71 - 11);

  // Ember Hex applies 4 burn to e1 and spreads 2 burn to e2
  run = playCardInCombat(run, 'u_ember', 'e1', rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.equal(run.chamber.combat.enemies[0].statuses.burn, 4);
  assert.equal(run.chamber.combat.enemies[1].statuses.burn, 2);

  // Catalytic Curse doubles poison on target and exhausts
  run.chamber.combat.enemies[0].statuses.poison = 5;
  run = playCardInCombat(run, 'u_cat', 'e1', rng).run;
  if (run.chamber.kind !== 'combat') return;
  assert.equal(run.chamber.combat.enemies[0].statuses.poison, 10);
  assert.ok(run.chamber.combat.exhaustPile.some((c) => c.uid === 'u_cat'));

  // End turn: Runic Brace stays in hand (Retain), Thorns reflect on e1 attack, Block retained, and Afterimage Step fires next turn
  const e1HpBeforeEnd = run.chamber.combat.enemies[0].hp;
  const endRes = endPlayerTurn(run, rng);
  run = endRes.run;
  if (run.chamber.kind !== 'combat') return;
  assert.ok(run.chamber.combat.hand.some((c) => c.uid === 'u_brace'), 'Retain card must stay in hand');
  assert.ok(run.chamber.combat.playerBlock > 0, 'Bastion Covenant must retain remaining block');
  assert.equal(run.chamber.combat.delayedEffects.length, 0, 'Delayed effect must resolve at turn start');
  assert.ok(run.chamber.combat.enemies[0].hp < e1HpBeforeEnd, 'Poison/Thorns/Afterimage must reduce enemy HP');
});

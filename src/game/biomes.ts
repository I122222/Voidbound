import type { BiomeId, DifficultyId } from './types';

export interface BiomeConfig {
  id: BiomeId;
  name: string;
  subtitle: string;
  mechanicTitle: string;
  mechanicSummary: string;
  bgGradient: string;
  accentColor: string;
  borderColor: string;
  particleColor: string;
}

export const BIOMES: Record<BiomeId, BiomeConfig> = {
  void_caverns: {
    id: 'void_caverns',
    name: 'Void Caverns',
    subtitle: 'Chapters 1–4 · Shattered Obsidian Galleries',
    mechanicTitle: 'Void Resonance',
    mechanicSummary: 'Foes channel shadow Vulnerable debuffs and summon Void Thralls.',
    bgGradient: 'radial-gradient(ellipse at 50% 15%, #1c162d 0%, #0b0a10 74%)',
    accentColor: '#9f87e8',
    borderColor: '#362d4d',
    particleColor: 'rgba(159, 135, 232, 0.35)',
  },
  ash_wastes: {
    id: 'ash_wastes',
    name: 'Ash Wastes',
    subtitle: 'Chapters 5–8 · Scorched Cinder Trenches',
    mechanicTitle: 'Scorching Heat',
    mechanicSummary: 'Predators stack relentless Burn and stoke Fury every cycle.',
    bgGradient: 'radial-gradient(ellipse at 50% 15%, #2a1512 0%, #0d090a 74%)',
    accentColor: '#eb7d44',
    borderColor: '#4c2920',
    particleColor: 'rgba(235, 125, 68, 0.38)',
  },
  frozen_ruins: {
    id: 'frozen_ruins',
    name: 'Frozen Ruins',
    subtitle: 'Chapters 9–12 · Glacial Bastion Vaults',
    mechanicTitle: 'Permafrost Plating',
    mechanicSummary: 'Sentinels fortify heavy Block, inflict Frail, and punish hits with Thorns.',
    bgGradient: 'radial-gradient(ellipse at 50% 15%, #12212f 0%, #080d12 74%)',
    accentColor: '#69bddb',
    borderColor: '#243c4d',
    particleColor: 'rgba(105, 189, 219, 0.35)',
  },
  abyssal_depths: {
    id: 'abyssal_depths',
    name: 'Blood Temples & Abyssal Depths',
    subtitle: 'Chapters 13–16 · Sanctum of the Rift Architect',
    mechanicTitle: 'Abyssal Toll',
    mechanicSummary: 'Zealots mend wounds, charge lethal blows, and punish repeated cards.',
    bgGradient: 'radial-gradient(ellipse at 50% 15%, #29111b 0%, #0b070c 74%)',
    accentColor: '#de526c',
    borderColor: '#4d2232',
    particleColor: 'rgba(222, 82, 108, 0.38)',
  },
};

export interface ChapterConfig {
  chapter: number;
  title: string;
  biome: BiomeId;
  bossId: string;
  hpScale: number;
  damageScale: number;
}

export const TOTAL_CAMPAIGN_CHAPTERS = 16;

export const CHAPTERS: ChapterConfig[] = [
  // Biome 1: Void Caverns (Ch 1-4)
  { chapter: 1, title: 'Threshold of the Eclipsed Rim', biome: 'void_caverns', bossId: 'boss_ch1', hpScale: 1.0, damageScale: 1.0 },
  { chapter: 2, title: 'Echoing Basalt Spires', biome: 'void_caverns', bossId: 'boss_ch2', hpScale: 1.18, damageScale: 1.08 },
  { chapter: 3, title: 'Sunken Lantern Gallery', biome: 'void_caverns', bossId: 'boss_ch3', hpScale: 1.36, damageScale: 1.15 },
  { chapter: 4, title: 'Heart of the Obsidian Rift', biome: 'void_caverns', bossId: 'boss_ch4', hpScale: 1.56, damageScale: 1.24 },

  // Biome 2: Ash Wastes (Ch 5-8)
  { chapter: 5, title: 'Cinderveil Badlands', biome: 'ash_wastes', bossId: 'boss_ch5', hpScale: 1.78, damageScale: 1.32 },
  { chapter: 6, title: 'Smoldering Bone Kilns', biome: 'ash_wastes', bossId: 'boss_ch6', hpScale: 2.02, damageScale: 1.42 },
  { chapter: 7, title: 'Brimstone Caldera', biome: 'ash_wastes', bossId: 'boss_ch7', hpScale: 2.28, damageScale: 1.52 },
  { chapter: 8, title: 'Crucible of the Ash Tyrant', biome: 'ash_wastes', bossId: 'boss_ch8', hpScale: 2.55, damageScale: 1.62 },

  // Biome 3: Frozen Ruins (Ch 9-12)
  { chapter: 9, title: 'Frostbound Causeway', biome: 'frozen_ruins', bossId: 'boss_ch9', hpScale: 2.85, damageScale: 1.72 },
  { chapter: 10, title: 'Rime-Carved Catacombs', biome: 'frozen_ruins', bossId: 'boss_ch10', hpScale: 3.16, damageScale: 1.84 },
  { chapter: 11, title: 'Glacier Keep of Silence', biome: 'frozen_ruins', bossId: 'boss_ch11', hpScale: 3.48, damageScale: 1.96 },
  { chapter: 12, title: 'Throne of Eternal Hoarfrost', biome: 'frozen_ruins', bossId: 'boss_ch12', hpScale: 3.82, damageScale: 2.08 },

  // Biome 4: Abyssal Depths & Blood Temples (Ch 13-16)
  { chapter: 13, title: 'Crimson Nave of Vows', biome: 'abyssal_depths', bossId: 'boss_ch13', hpScale: 4.18, damageScale: 2.2 },
  { chapter: 14, title: 'Chalice Vaults of Dusk', biome: 'abyssal_depths', bossId: 'boss_ch14', hpScale: 4.55, damageScale: 2.34 },
  { chapter: 15, title: 'Abyssal Spire Ascent', biome: 'abyssal_depths', bossId: 'boss_ch15', hpScale: 4.95, damageScale: 2.48 },
  { chapter: 16, title: 'Sanctum of the Void Architect', biome: 'abyssal_depths', bossId: 'boss_ch16', hpScale: 5.4, damageScale: 2.65 },
];

export function getChapterConfig(chapter: number): ChapterConfig {
  if (chapter <= TOTAL_CAMPAIGN_CHAPTERS) {
    return CHAPTERS[Math.max(0, chapter - 1)];
  }
  // Endless mode Chapter 17+ scales dynamically across biomes
  const biomeOrder: BiomeId[] = ['void_caverns', 'ash_wastes', 'frozen_ruins', 'abyssal_depths'];
  const biome = biomeOrder[(chapter - 1) % biomeOrder.length];
  const base = CHAPTERS[15];
  const extra = chapter - TOTAL_CAMPAIGN_CHAPTERS;
  const bossPool = ['boss_ch4', 'boss_ch8', 'boss_ch12', 'boss_ch16'];
  return {
    chapter,
    title: `Endless Chasm Depth ${chapter}`,
    biome,
    bossId: bossPool[(chapter - 1) % bossPool.length],
    hpScale: Number((base.hpScale + extra * 0.65).toFixed(2)),
    damageScale: Number((base.damageScale + extra * 0.24).toFixed(2)),
  };
}

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  tagline: string;
  enemyHpMult: number;
  enemyDmgMult: number;
  restHealRatio: number;
  interChapterHealRatio: number;
  shopPriceMult: number;
  startingHp: number;
  startingGold: number;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  normal: {
    id: 'normal',
    name: 'Normal',
    tagline: 'Challenging dark-fantasy ascent. Balanced resources and scarce healing.',
    enemyHpMult: 1.0,
    enemyDmgMult: 1.0,
    restHealRatio: 0.25,
    interChapterHealRatio: 0.25,
    shopPriceMult: 1.0,
    startingHp: 70,
    startingGold: 55,
  },
  hard: {
    id: 'hard',
    name: 'Hard',
    tagline: '+20% foe HP & +15% damage. Harsher shop prices and tighter recovery.',
    enemyHpMult: 1.2,
    enemyDmgMult: 1.15,
    restHealRatio: 0.2,
    interChapterHealRatio: 0.15,
    shopPriceMult: 1.15,
    startingHp: 68,
    startingGold: 50,
  },
  nightmare: {
    id: 'nightmare',
    name: 'Nightmare',
    tagline: '+40% foe HP & +30% damage. Zero healing between chapters.',
    enemyHpMult: 1.4,
    enemyDmgMult: 1.3,
    restHealRatio: 0.15,
    interChapterHealRatio: 0.0,
    shopPriceMult: 1.3,
    startingHp: 65,
    startingGold: 45,
  },
  endless: {
    id: 'endless',
    name: 'Endless',
    tagline: 'Unending descent past Chapter 16 with escalating Torment scaling.',
    enemyHpMult: 1.25,
    enemyDmgMult: 1.2,
    restHealRatio: 0.2,
    interChapterHealRatio: 0.15,
    shopPriceMult: 1.2,
    startingHp: 70,
    startingGold: 60,
  },
};

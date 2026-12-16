import type {
  CardArtKind,
  CardDef,
  CardVfxStyle,
  EnemyAttackStyle,
  EnemyInstance,
  PlayerAnimKind,
} from './types';

export interface CardVfxProfile {
  style: CardVfxStyle;
  playerAnim: PlayerAnimKind;
  archetype: 'blade' | 'warden' | 'hex';
  primaryColor: string;
  secondaryColor: string;
  heavy: boolean;
}

const ART_VFX_MAP: Record<CardArtKind, Omit<CardVfxProfile, 'heavy'>> = {
  slash: {
    style: 'blade_slash',
    playerAnim: 'lunge_slash',
    archetype: 'blade',
    primaryColor: '#f2e8d5',
    secondaryColor: '#e87664',
  },
  reap: {
    style: 'blade_reap',
    playerAnim: 'lunge_slash',
    archetype: 'blade',
    primaryColor: '#ff967d',
    secondaryColor: '#f5d287',
  },
  brand: {
    style: 'blade_brand',
    playerAnim: 'heavy_cleave',
    archetype: 'blade',
    primaryColor: '#ff7066',
    secondaryColor: '#f5c16c',
  },
  ward: {
    style: 'warden_shield',
    playerAnim: 'ward_slam',
    archetype: 'warden',
    primaryColor: '#8cc2ff',
    secondaryColor: '#dbeeff',
  },
  ash: {
    style: 'warden_ash',
    playerAnim: 'ward_slam',
    archetype: 'warden',
    primaryColor: '#a8b7d4',
    secondaryColor: '#7fb0e6',
  },
  bulwark: {
    style: 'warden_bulwark',
    playerAnim: 'buff_stance',
    archetype: 'warden',
    primaryColor: '#90c7ff',
    secondaryColor: '#f0c46c',
  },
  cinder: {
    style: 'hex_cinder',
    playerAnim: 'cast_curse',
    archetype: 'hex',
    primaryColor: '#ff8a47',
    secondaryColor: '#ffd06b',
  },
  venom: {
    style: 'hex_venom',
    playerAnim: 'cast_venom',
    archetype: 'hex',
    primaryColor: '#58e09c',
    secondaryColor: '#a985ff',
  },
  storm: {
    style: 'hex_storm',
    playerAnim: 'cast_curse',
    archetype: 'hex',
    primaryColor: '#ff7d3b',
    secondaryColor: '#ffe07d',
  },
  detonate: {
    style: 'hex_rupture',
    playerAnim: 'cast_venom',
    archetype: 'hex',
    primaryColor: '#5de89f',
    secondaryColor: '#c07dff',
  },
  gaze: {
    style: 'hex_gaze',
    playerAnim: 'cast_curse',
    archetype: 'hex',
    primaryColor: '#a991ff',
    secondaryColor: '#f27289',
  },
  blood: {
    style: 'hex_blood',
    playerAnim: 'buff_stance',
    archetype: 'hex',
    primaryColor: '#e85872',
    secondaryColor: '#f2c464',
  },
  twin_blades: {
    style: 'blade_slash',
    playerAnim: 'lunge_slash',
    archetype: 'blade',
    primaryColor: '#ffdfc2',
    secondaryColor: '#ff7d61',
  },
  afterimage: {
    style: 'blade_reap',
    playerAnim: 'lunge_slash',
    archetype: 'blade',
    primaryColor: '#c7b8ff',
    secondaryColor: '#ff967d',
  },
  cyclone: {
    style: 'blade_brand',
    playerAnim: 'heavy_cleave',
    archetype: 'blade',
    primaryColor: '#ffe08a',
    secondaryColor: '#ff7059',
  },
  thorns: {
    style: 'warden_shield',
    playerAnim: 'ward_slam',
    archetype: 'warden',
    primaryColor: '#f0bd6c',
    secondaryColor: '#8cc2ff',
  },
  fortress: {
    style: 'warden_bulwark',
    playerAnim: 'buff_stance',
    archetype: 'warden',
    primaryColor: '#90c7ff',
    secondaryColor: '#ffd275',
  },
  plague: {
    style: 'hex_venom',
    playerAnim: 'cast_venom',
    archetype: 'hex',
    primaryColor: '#58e09c',
    secondaryColor: '#ff9452',
  },
};

export function getCardVfxProfile(def: CardDef): CardVfxProfile {
  const base = ART_VFX_MAP[def.art] ?? ART_VFX_MAP.slash;
  const heavy =
    def.cost >= 2 ||
    def.rarity === 'legendary' ||
    Boolean(def.effects.detonatePoison) ||
    Boolean(def.effects.damageFromBlock) ||
    (def.effects.hits !== undefined && def.effects.hits >= 3) ||
    (def.effects.damage !== undefined && def.effects.damage >= 10) ||
    def.target === 'all';
  return { ...base, heavy };
}

export function getEnemyAttackVfxStyle(enemy: EnemyInstance): EnemyAttackStyle {
  if (enemy.isBoss) {
    return 'boss_cataclysm';
  }
  switch (enemy.silhouette) {
    case 'hound':
    case 'thrall':
      return 'claw_swipe';
    case 'wyrm':
    case 'imp':
      return 'fire_burst';
    case 'leech':
      return 'venom_bolt';
    case 'golem':
    case 'colossus':
    case 'knight':
      return enemy.archetypeId.includes('rime') || enemy.archetypeId.includes('frozen')
        ? 'frost_lance'
        : 'slam_shockwave';
    case 'wraith':
      return enemy.archetypeId.includes('glacial') ? 'frost_lance' : 'dark_bolt';
    case 'acolyte':
    case 'regent':
    default:
      return enemy.archetypeId.includes('pyre') ? 'fire_burst' : 'dark_bolt';
  }
}

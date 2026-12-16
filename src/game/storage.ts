import type { GameSettings, MetaProgress, RunState } from './types';

const RUN_STORAGE_KEY = 'voidbound_run_v2';
const SETTINGS_STORAGE_KEY = 'voidbound_settings_v1';
const META_STORAGE_KEY = 'voidbound_meta_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  muted: false,
  volume: 0.55,
  reducedMotion: false,
};

export const DEFAULT_META: MetaProgress = {
  campaignCleared: false,
  highestChapter: 1,
  highestDifficulty: 'normal',
  unlockedTorment: 0,
  totalRuns: 0,
  totalVictories: 0,
};

export function saveRunState(run: RunState | null): void {
  try {
    if (!run || run.outcome !== 'active') {
      localStorage.removeItem(RUN_STORAGE_KEY);
      return;
    }
    localStorage.setItem(RUN_STORAGE_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage errors
  }
}

export function loadRunState(): RunState | null {
  try {
    const raw = localStorage.getItem(RUN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RunState;
    if (
      !parsed ||
      typeof parsed.playerHp !== 'number' ||
      typeof parsed.chapter !== 'number' ||
      !Array.isArray(parsed.deck) ||
      !Array.isArray(parsed.map) ||
      parsed.outcome !== 'active'
    ) {
      return null;
    }
    const chamber =
      parsed.chamber?.kind === 'combat'
        ? {
            ...parsed.chamber,
            combat: {
              ...parsed.chamber.combat,
              exhaustPile: parsed.chamber.combat.exhaustPile ?? [],
              activePowers: parsed.chamber.combat.activePowers ?? [],
              playedCardNamesThisTurn: parsed.chamber.combat.playedCardNamesThisTurn ?? [],
              cardsPlayedThisTurn: parsed.chamber.combat.cardsPlayedThisTurn ?? 0,
              bladeStacks: parsed.chamber.combat.bladeStacks ?? 0,
              retainBlockTurns: parsed.chamber.combat.retainBlockTurns ?? 0,
              permanentBlock: parsed.chamber.combat.permanentBlock ?? false,
              turnStartBlock: parsed.chamber.combat.turnStartBlock ?? 0,
              afterimageDmg: parsed.chamber.combat.afterimageDmg ?? 0,
              skillBlockBonus: parsed.chamber.combat.skillBlockBonus ?? 0,
              turnStartPlague: parsed.chamber.combat.turnStartPlague ?? { poison: 0, burn: 0 },
              hexBlockOnDebuff: parsed.chamber.combat.hexBlockOnDebuff ?? 0,
              delayedEffects: parsed.chamber.combat.delayedEffects ?? [],
            },
          }
        : parsed.chamber;
    return {
      ...parsed,
      chamber,
      nextCombatBuffs: parsed.nextCombatBuffs ?? { block: 0, fury: 0, energy: 0 },
    };
  } catch {
    return null;
  }
}

export function clearRunState(): void {
  try {
    localStorage.removeItem(RUN_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function loadMetaProgress(): MetaProgress {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return DEFAULT_META;
    const parsed = JSON.parse(raw) as Partial<MetaProgress>;
    return {
      campaignCleared: Boolean(parsed.campaignCleared),
      highestChapter: typeof parsed.highestChapter === 'number' ? parsed.highestChapter : 1,
      highestDifficulty: parsed.highestDifficulty ?? 'normal',
      unlockedTorment: typeof parsed.unlockedTorment === 'number' ? parsed.unlockedTorment : 0,
      totalRuns: typeof parsed.totalRuns === 'number' ? parsed.totalRuns : 0,
      totalVictories: typeof parsed.totalVictories === 'number' ? parsed.totalVictories : 0,
    };
  } catch {
    return DEFAULT_META;
  }
}

export function saveMetaProgress(meta: MetaProgress): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      muted: Boolean(parsed.muted),
      volume: typeof parsed.volume === 'number' ? Math.min(1, Math.max(0, parsed.volume)) : 0.55,
      reducedMotion: Boolean(parsed.reducedMotion),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

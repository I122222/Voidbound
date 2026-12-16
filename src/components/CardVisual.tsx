import React from 'react';
import { CARD_CLASS_LABELS, CARD_RARITY_LABELS } from '../game/cards';
import type { CardArtKind, CardClass, CardDef, CardRarity, CardType } from '../game/types';

interface CardVisualProps {
  def: CardDef;
  upgraded?: boolean;
  playable?: boolean;
  selected?: boolean;
  hotkey?: number;
  compact?: boolean;
  buttonRef?: React.Ref<HTMLButtonElement>;
  onClick?: () => void;
  onHover?: () => void;
}

const CLASS_ACCENT: Record<CardClass, { bar: string; label: string }> = {
  blade_dancer: { bar: 'bg-[#d95f52]', label: 'text-[#e89184]' },
  rune_warden: { bar: 'bg-[#5d9de0]', label: 'text-[#89bcf0]' },
  hex_weaver: { bar: 'bg-[#57c995]', label: 'text-[#80dfb3]' },
  neutral: { bar: 'bg-[#9c94ab]', label: 'text-[#bdb6cc]' },
  curse: { bar: 'bg-[#8d52c9]', label: 'text-[#bc8ef0]' },
  status: { bar: 'bg-[#6e7485]', label: 'text-[#a3a9b8]' },
};

const RARITY_COLOR: Record<CardRarity, string> = {
  starter: 'text-[#8e869e]',
  common: 'text-[#b7afc4]',
  uncommon: 'text-[#6bb8f5]',
  rare: 'text-[#eab85b]',
  legendary: 'text-[#ff8266]',
};

function getTypeColors(type: CardType): { stroke: string; accent: string; tint: string; artBg: string } {
  switch (type) {
    case 'attack':
      return {
        stroke: '#e57c6a',
        accent: '#d9a44e',
        tint: 'text-[#e58c7e]',
        artBg: 'bg-gradient-to-b from-[#23141a] to-[#14111b]',
      };
    case 'power':
      return {
        stroke: '#e8bf66',
        accent: '#6ed4a5',
        tint: 'text-[#e8bf66]',
        artBg: 'bg-gradient-to-b from-[#241d12] to-[#14111b]',
      };
    case 'curse':
      return {
        stroke: '#b57eed',
        accent: '#e05875',
        tint: 'text-[#be8ff0]',
        artBg: 'bg-gradient-to-b from-[#1e1229] to-[#110e17]',
      };
    case 'status':
      return {
        stroke: '#8a91a6',
        accent: '#c29c6b',
        tint: 'text-[#a2a9bd]',
        artBg: 'bg-gradient-to-b from-[#191b22] to-[#111017]',
      };
    case 'skill':
    default:
      return {
        stroke: '#7ea8d8',
        accent: '#5bb99c',
        tint: 'text-[#89b3e6]',
        artBg: 'bg-gradient-to-b from-[#131d2b] to-[#13111b]',
      };
  }
}

function CardEmblem({ art, type }: { art: CardArtKind; type: CardType }) {
  const { stroke, accent } = getTypeColors(type);

  switch (art) {
    case 'slash':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M14 50L50 14" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M36 12L52 12L52 28" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 32C24 22 36 18 46 18" stroke="#f0d9b5" strokeWidth="1.5" strokeOpacity="0.6" strokeDasharray="3 3" />
        </svg>
      );
    case 'ward':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M32 10L50 18V33C50 44 41 51 32 55C23 51 14 44 14 33V18L32 10Z" stroke={stroke} strokeWidth="2.6" fill="#17202e" />
          <path d="M32 18V47M22 28H42" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cinder':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M32 10C38 22 46 26 46 37C46 46 40 53 32 53C24 53 18 46 18 37C18 29 24 24 27 19C28 24 31 26 32 10Z" stroke="#ee8346" strokeWidth="2.5" fill="#2b1712" />
          <path d="M32 30C35 35 38 38 38 42C38 46 35 48 32 48C29 48 26 46 26 42C26 38 29 35 32 30Z" fill="#f3b267" />
        </svg>
      );
    case 'venom':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M32 11C32 11 45 27 45 38C45 46 39 52 32 52C25 52 19 46 19 38C19 27 32 11 32 11Z" stroke="#4cc38a" strokeWidth="2.5" fill="#10251c" />
          <circle cx="28" cy="39" r="3" fill="#7be2ad" />
          <circle cx="36" cy="33" r="2" fill="#7be2ad" />
        </svg>
      );
    case 'ash':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M14 40C20 26 44 26 50 40" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18 31C26 20 38 20 46 31" stroke="#b9c3d4" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
          <circle cx="32" cy="44" r="6" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'brand':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <polygon points="32,10 50,32 32,54 14,32" stroke={stroke} strokeWidth="2.5" fill="#271319" />
          <path d="M24 24L40 40M40 24L24 40" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'blood':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M22 18H42L36 36H28L22 18Z" stroke="#d95364" strokeWidth="2.4" fill="#2c1219" />
          <path d="M32 36V50M24 50H40" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="14" r="3" fill="#d95364" />
        </svg>
      );
    case 'storm':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M16 44L32 14L48 44H16Z" stroke="#ee8346" strokeWidth="2.3" fill="#291611" />
          <circle cx="32" cy="34" r="5" fill="#f3b267" />
          <path d="M12 24L20 28M52 24L44 28" stroke="#f3b267" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'detonate':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="14" stroke="#4cc38a" strokeWidth="2.4" fill="#10251c" />
          <path d="M32 10V20M32 44V54M10 32H20M44 32H54M17 17L23 23M41 41L47 47M47 17L41 23M23 41L17 47" stroke="#7be2ad" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'bulwark':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <rect x="16" y="14" width="32" height="36" rx="4" stroke={stroke} strokeWidth="2.5" fill="#192130" />
          <path d="M24 22H40V38L32 44L24 38V22Z" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'gaze':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M10 32C17 20 47 20 54 32C47 44 17 44 10 32Z" stroke="#9aa8e8" strokeWidth="2.4" fill="#171b2d" />
          <circle cx="32" cy="32" r="7" stroke={accent} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="2.5" fill="#e5e8f8" />
        </svg>
      );
    case 'reap':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M16 48C22 24 38 14 50 14C44 26 32 32 22 32" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M20 52C28 36 40 28 52 26" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'twin_blades':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M14 48L44 14M20 52L52 20" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M12 40L24 52M38 14L50 26" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'afterimage':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <circle cx="24" cy="32" r="11" stroke="#9b8be0" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="38" cy="32" r="12" stroke={stroke} strokeWidth="2.5" fill="#21182c" fillOpacity="0.65" />
          <path d="M32 24L44 32L32 40" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'cyclone':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M16 24C22 14 44 14 48 26C52 38 34 46 24 38C18 33 22 24 32 24C39 24 41 31 35 34" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M18 48L46 18" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'thorns':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="14" stroke={stroke} strokeWidth="2.4" fill="#18202c" />
          <path d="M32 8L36 18H28L32 8ZM32 56L36 46H28L32 56ZM8 32L18 28V36L8 32ZM56 32L46 28V36L56 32Z" fill={accent} />
        </svg>
      );
    case 'fortress':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <path d="M14 20H22V26H28V20H36V26H42V20H50V50H14V20Z" stroke={stroke} strokeWidth="2.4" fill="#182130" />
          <path d="M27 50V36H37V50" stroke={accent} strokeWidth="2.2" />
        </svg>
      );
    case 'plague':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none" aria-hidden="true">
          <circle cx="24" cy="36" r="10" stroke="#4cc38a" strokeWidth="2.3" fill="#10241b" />
          <circle cx="40" cy="30" r="9" stroke="#ee8346" strokeWidth="2.3" fill="#291711" />
          <circle cx="32" cy="20" r="5" fill="#d9a44e" fillOpacity="0.85" />
        </svg>
      );
  }
}

export const CardVisual: React.FC<CardVisualProps> = ({
  def,
  upgraded = false,
  playable = true,
  selected = false,
  hotkey,
  compact = false,
  buttonRef,
  onClick,
  onHover,
}) => {
  const isUpgraded = upgraded || def.name.endsWith('+');
  const { tint, artBg } = getTypeColors(def.type);
  const classStyle = CLASS_ACCENT[def.cardClass];
  const rarityColor = RARITY_COLOR[def.rarity];

  const borderClass = selected
    ? 'border-[#f0c265] -translate-y-4 shadow-[0_14px_32px_rgba(230,180,90,0.42)] ring-2 ring-[#f0c265]/40'
    : playable
      ? isUpgraded
        ? 'border-[#499e75] hover:border-[#6fe0a8] hover:-translate-y-3 hover:shadow-[0_14px_26px_rgba(92,214,154,0.22)] active:-translate-y-4 active:scale-[1.03]'
        : def.rarity === 'legendary'
          ? 'border-[#b86545] hover:border-[#ff9b75] hover:-translate-y-3 hover:shadow-[0_14px_26px_rgba(235,120,85,0.28)] active:-translate-y-4 active:scale-[1.03]'
          : 'border-[#3a3347] hover:border-[#c89645] hover:-translate-y-3 hover:shadow-[0_14px_26px_rgba(200,150,69,0.22)] active:-translate-y-4 active:scale-[1.03]'
      : 'border-[#25212f] opacity-55 cursor-not-allowed';

  const tooltip = `${def.name} (${CARD_CLASS_LABELS[def.cardClass]} · ${CARD_RARITY_LABELS[def.rarity]} ${def.type}) — ${def.description}${
    def.keywords.length > 0 ? ` [${def.keywords.join(', ')}]` : ''
  }`;

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={!playable}
      onClick={onClick}
      onMouseEnter={() => {
        if (playable && onHover) onHover();
      }}
      title={tooltip}
      aria-label={`${def.name}, ${def.cost} Energy, ${CARD_CLASS_LABELS[def.cardClass]} ${def.rarity} ${def.type}, ${def.description}`}
      className={`group relative flex flex-col text-left select-none rounded-lg border bg-[#15121d] transition-[transform,border-color,box-shadow,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89645] ${
        compact ? 'w-40 h-56 p-2.5' : 'w-36 sm:w-40 h-54 sm:h-56 p-2.5 shrink-0'
      } ${borderClass}`}
    >
      {/* Class Color Stripe */}
      <span
        aria-hidden="true"
        className={`absolute top-2.5 right-2 w-1.5 h-4 rounded-full ${classStyle.bar}`}
      />

      {/* Energy Cost Gem */}
      <div
        className={`absolute -top-2.5 -left-2.5 w-7 h-7 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold tabular-nums shadow-md ${
          playable
            ? isUpgraded
              ? 'bg-[#132b21] border-[#5cd69a] text-[#dff9ec]'
              : 'bg-[#1c2638] border-[#c89645] text-[#f5e7cb]'
            : 'bg-[#181622] border-[#3d374c] text-[#7c748a]'
        }`}
      >
        {def.effects.unplayable ? '×' : def.cost}
      </div>

      {/* Hotkey Hint */}
      {hotkey !== undefined && (
        <span className="absolute top-1.5 right-4 font-mono text-[11px] text-[#7b7488] tabular-nums">
          [{hotkey}]
        </span>
      )}

      {/* Title & Type */}
      <div className={`pl-3 ${hotkey !== undefined ? 'pr-7' : 'pr-2.5'} pt-0.5 pb-1 border-b border-[#272233]`}>
        <div
          className={`font-display text-[11px] leading-[1.15] font-semibold tracking-normal truncate ${
            isUpgraded ? 'text-[#7bf0b5]' : 'text-[#f2ece1]'
          }`}
        >
          {def.name}
        </div>
        <div className="flex items-center justify-between gap-1 text-[9px] uppercase tracking-wider font-semibold mt-0.5">
          <span className={tint}>{def.type}</span>
          <span className={rarityColor}>{CARD_RARITY_LABELS[def.rarity]}</span>
        </div>
      </div>

      {/* Art Frame */}
      <div
        className={`mt-1.5 h-16 rounded border border-[#272233] flex items-center justify-center shrink-0 relative ${artBg}`}
      >
        <CardEmblem art={def.art} type={def.type} />
        <span
          className={`absolute bottom-0.5 right-1.5 text-[8px] font-mono uppercase tracking-wider ${classStyle.label}`}
        >
          {CARD_CLASS_LABELS[def.cardClass]}
        </span>
      </div>

      {/* Description */}
      <div className="flex-1 flex items-center justify-center px-1 py-1 text-center overflow-hidden">
        <p className="text-[11px] leading-snug text-[#dcd4c6] font-medium line-clamp-4">
          {def.description}
        </p>
      </div>
    </button>
  );
};

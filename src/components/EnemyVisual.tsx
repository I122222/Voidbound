import React from 'react';
import type { EnemyInstance, EnemySilhouetteKind } from '../game/types';

function SilhouetteSvg({
  kind,
  accent,
  isBoss,
}: {
  kind: EnemySilhouetteKind;
  accent: string;
  isBoss: boolean;
}) {
  const scaleClass = isBoss ? 'w-44 h-44 sm:w-52 sm:h-52' : 'w-36 h-36 sm:w-44 sm:h-44';

  switch (kind) {
    case 'wyrm':
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="144" rx="48" ry="8" fill="#050408" fillOpacity="0.85" />
          <path d="M36 122C24 94 42 52 72 44C98 37 116 52 126 70L142 56L134 86C124 114 98 134 62 134Z" fill="#1b1521" stroke={accent} strokeWidth="2.4" />
          <path d="M52 50L38 22L66 40M84 42L92 16L100 44" stroke="#d8cfc2" strokeWidth="2" />
          <circle cx="106" cy="64" r="4" fill="#ffae52" />
          <path d="M72 82C86 88 94 102 88 122" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
        </svg>
      );
    case 'colossus':
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="146" rx="54" ry="9" fill="#050408" fillOpacity="0.85" />
          <path d="M30 56L56 30H104L130 56L122 114L100 138H60L38 114L30 56Z" fill="#1c1922" stroke="#857b94" strokeWidth="2.4" />
          <path d="M64 26H96L92 50H68L64 26Z" fill="#13111a" stroke={accent} strokeWidth="2.2" />
          <path d="M71 37H77M83 37H89" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <polygon points="80,62 96,82 80,104 64,82" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'knight':
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="146" rx="46" ry="8" fill="#050408" fillOpacity="0.85" />
          <path d="M46 58L80 42L114 58L108 134L80 142L52 134L46 58Z" fill="#1b1824" stroke="#8e83a3" strokeWidth="2.2" />
          <path d="M62 24L80 14L98 24L94 52H66L62 24Z" fill="#14111c" stroke={accent} strokeWidth="2.2" />
          <path d="M70 36L77 38M90 36L83 38" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M34 40L54 118M126 40L106 118" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'acolyte':
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="144" rx="40" ry="7" fill="#050408" fillOpacity="0.8" />
          <path d="M52 54C56 30 104 30 108 54L124 134L80 142L36 134L52 54Z" fill="#191321" stroke={accent} strokeWidth="2" />
          <path d="M66 36C66 20 94 20 94 36L90 54H70L66 36Z" fill="#0e0b14" stroke="#afa5c2" strokeWidth="1.8" />
          <circle cx="75" cy="39" r="2.5" fill={accent} />
          <circle cx="85" cy="39" r="2.5" fill={accent} />
          <circle cx="80" cy="84" r="14" stroke={accent} strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="80" cy="84" r="5" fill={accent} fillOpacity="0.7" />
        </svg>
      );
    case 'thrall':
    case 'imp':
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="140" rx="34" ry="7" fill="#050408" fillOpacity="0.8" />
          <path d="M56 64C54 40 106 40 104 64L114 122L80 132L46 122L56 64Z" fill="#181421" stroke={accent} strokeWidth="2" />
          <path d="M62 46L52 26L72 38M98 46L108 26L88 38" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="72" cy="58" r="3" fill={accent} />
          <circle cx="88" cy="58" r="3" fill={accent} />
        </svg>
      );
    case 'hound':
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="142" rx="48" ry="8" fill="#050408" fillOpacity="0.85" />
          <path d="M32 108L48 64L96 54L126 68L116 96L124 130H102L96 102L62 104L52 130H34L32 108Z" fill="#191622" stroke={accent} strokeWidth="2.2" />
          <path d="M98 54L112 32L122 54" stroke="#cfc6da" strokeWidth="2" />
          <circle cx="114" cy="64" r="3.2" fill={accent} />
        </svg>
      );
    case 'leech':
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="144" rx="44" ry="8" fill="#050408" fillOpacity="0.85" />
          <path d="M42 132C32 102 48 76 74 68C98 60 108 38 82 28C56 20 48 44 66 56" stroke={accent} strokeWidth="14" strokeLinecap="round" strokeOpacity="0.28" />
          <path d="M46 132C36 102 52 76 76 68C98 60 108 38 84 30C62 22 52 42 66 54" stroke="#d5d0c4" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="74" cy="36" r="3.2" fill={accent} />
        </svg>
      );
    case 'golem':
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="146" rx="50" ry="8" fill="#050408" fillOpacity="0.85" />
          <path d="M36 56L58 34H102L124 56L116 124L96 138H64L44 124L36 56Z" fill="#1a1c24" stroke="#859bb0" strokeWidth="2.3" />
          <circle cx="70" cy="48" r="3" fill={accent} />
          <circle cx="90" cy="48" r="3" fill={accent} />
          <circle cx="80" cy="84" r="12" stroke={accent} strokeWidth="2.5" fill={accent} fillOpacity="0.2" />
        </svg>
      );
    case 'wraith':
    case 'regent':
    default:
      return (
        <svg viewBox="0 0 160 160" className={scaleClass} fill="none" aria-hidden="true">
          <ellipse cx="80" cy="146" rx="46" ry="8" fill="#050408" fillOpacity="0.85" />
          <path d="M44 54L80 28L116 54L126 136L102 126L80 142L58 126L34 136L44 54Z" fill="#171422" stroke={accent} strokeWidth="2.2" />
          <path d="M62 32L70 16L80 28L90 16L98 32" stroke="#d6c6a5" strokeWidth="2" />
          <circle cx="72" cy="44" r="3.2" fill={accent} />
          <circle cx="88" cy="44" r="3.2" fill={accent} />
          <path d="M80 62V126" stroke={accent} strokeWidth="2" strokeOpacity="0.65" />
        </svg>
      );
  }
}

export const EnemyVisual: React.FC<{ enemy: EnemyInstance }> = ({ enemy }) => {
  if (enemy.imagePath) {
    return (
      <div
        className={`relative overflow-hidden ${
          enemy.isBoss ? 'w-44 h-44 sm:w-52 sm:h-52' : 'w-36 h-36 sm:w-44 sm:h-44'
        }`}
        style={{
          WebkitMaskImage: 'radial-gradient(circle at center, black 55%, transparent 94%)',
          maskImage: 'radial-gradient(circle at center, black 55%, transparent 94%)',
        }}
      >
        <img
          src={`${import.meta.env.BASE_URL}${enemy.imagePath.replace(/^\//, '')}`}
          alt={enemy.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain mix-blend-lighten"
        />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center">
      <div
        className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-35"
        style={{ backgroundColor: enemy.accentColor }}
      />
      <SilhouetteSvg
        kind={enemy.silhouette}
        accent={enemy.accentColor}
        isBoss={enemy.isBoss}
      />
    </div>
  );
};

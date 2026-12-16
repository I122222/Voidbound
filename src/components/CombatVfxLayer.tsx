import React from 'react';
import type {
  CardVfxStyle,
  CombatVfxEvent,
  EnemyAttackStyle,
  StatusVfxKind,
} from '../game/types';

export interface Point {
  x: number;
  y: number;
}

export interface ActiveCardGhost {
  id: string;
  name: string;
  cost: number;
  isAttack: boolean;
  startX: number;
  startY: number;
  width: number;
  height: number;
  dx: number;
  dy: number;
}

export interface ScheduledVfxItem {
  id: string;
  event: CombatVfxEvent;
  playerPt: Point;
  targetPts: Record<string, Point>;
}

interface CombatVfxLayerProps {
  ghosts: ActiveCardGhost[];
  vfxItems: ScheduledVfxItem[];
  reducedEffects: boolean;
}

function getCardStylePalette(style: CardVfxStyle): { primary: string; secondary: string } {
  switch (style) {
    case 'blade_slash':
      return { primary: '#fff4df', secondary: '#ff7059' };
    case 'blade_reap':
      return { primary: '#ff9e85', secondary: '#ffe08a' };
    case 'blade_brand':
      return { primary: '#ff524f', secondary: '#ffd166' };
    case 'warden_shield':
    case 'warden_bulwark':
      return { primary: '#8cc2ff', secondary: '#f7d174' };
    case 'warden_ash':
      return { primary: '#b9c9e6', secondary: '#8cc2ff' };
    case 'hex_cinder':
    case 'hex_storm':
      return { primary: '#ff8a3d', secondary: '#ffe278' };
    case 'hex_venom':
    case 'hex_rupture':
      return { primary: '#56f0a2', secondary: '#c08cff' };
    case 'hex_gaze':
      return { primary: '#b591ff', secondary: '#ff6e8c' };
    case 'hex_blood':
      return { primary: '#ff4f70', secondary: '#ffd16b' };
  }
}

function getEnemyStylePalette(style: EnemyAttackStyle): { primary: string; secondary: string } {
  switch (style) {
    case 'claw_swipe':
      return { primary: '#ff5c6c', secondary: '#ffe3d6' };
    case 'venom_bolt':
      return { primary: '#52ed9d', secondary: '#b8ffda' };
    case 'dark_bolt':
      return { primary: '#be8eff', secondary: '#f7b2ff' };
    case 'fire_burst':
      return { primary: '#ff7d38', secondary: '#ffe785' };
    case 'slam_shockwave':
      return { primary: '#f5b649', secondary: '#fff3cf' };
    case 'frost_lance':
      return { primary: '#75e3ff', secondary: '#ebfbff' };
    case 'boss_cataclysm':
      return { primary: '#ff3b5f', secondary: '#ffd26a' };
  }
}

function ImpactFlareStar({
  x,
  y,
  primary,
  secondary,
  size = 86,
}: {
  x: number;
  y: number;
  primary: string;
  secondary: string;
  size?: number;
}) {
  return (
    <div
      style={{ left: x, top: y, width: size, height: size }}
      className="animate-vfx-impact-star pointer-events-none absolute"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
        <path
          d="M50 4 L58 42 L96 50 L58 58 L50 96 L42 58 L4 50 L42 42 Z"
          fill={secondary}
          fillOpacity="0.92"
        />
        <path
          d="M50 18 L55 45 L82 50 L55 55 L50 82 L45 55 L18 50 L45 45 Z"
          fill="#ffffff"
        />
        <circle cx="50" cy="50" r="14" fill={primary} fillOpacity="0.65" />
      </svg>
    </div>
  );
}

function RadialSparks({
  x,
  y,
  color,
  secondary = '#ffffff',
  count,
  spread = 76,
}: {
  x: number;
  y: number;
  color: string;
  secondary?: string;
  count: number;
  spread?: number;
}) {
  const items = Array.from({ length: count }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / count + 0.28;
    const dist = spread * (0.68 + (idx % 3) * 0.28);
    const angleDeg = (angle * 180) / Math.PI;
    const isStreak = idx % 2 === 0;
    return {
      px: `${Math.round(Math.cos(angle) * dist)}px`,
      py: `${Math.round(Math.sin(angle) * dist)}px`,
      angleDeg,
      isStreak,
      w: isStreak ? 18 : 9,
      h: isStreak ? 4 : 9,
      fill: idx % 3 === 0 ? secondary : color,
    };
  });

  return (
    <div style={{ left: x, top: y }} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2">
      {items.map((p, i) => (
        <span
          key={i}
          style={
            {
              width: p.w,
              height: p.h,
              backgroundColor: p.fill,
              boxShadow: `0 0 12px ${p.fill}`,
              borderRadius: '9999px',
              '--px': p.px,
              '--py': p.py,
            } as React.CSSProperties
          }
          className="animate-vfx-particle absolute -translate-x-1/2 -translate-y-1/2"
        />
      ))}
    </div>
  );
}

function SlashArcEffect({
  x,
  y,
  primary,
  secondary,
  doubleArc = false,
  crossArc = false,
  heavy = false,
}: {
  x: number;
  y: number;
  primary: string;
  secondary: string;
  doubleArc?: boolean;
  crossArc?: boolean;
  heavy?: boolean;
}) {
  const size = heavy ? 235 : 190;
  return (
    <div
      style={{ left: x, top: y, width: size, height: size }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
    >
      <svg viewBox="0 0 140 140" className="animate-vfx-slash-arc w-full h-full drop-shadow-[0_0_12px_rgba(255,140,100,0.85)]" fill="none">
        <path
          d="M16 120 C42 66, 78 32, 126 16"
          stroke={secondary}
          strokeWidth={heavy ? 12 : 9}
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        <path
          d="M20 116 C46 68, 80 36, 124 20"
          stroke={primary}
          strokeWidth={heavy ? 5.5 : 4}
          strokeLinecap="round"
        />
        {doubleArc && (
          <>
            <path
              d="M14 90 C48 64, 92 48, 128 42"
              stroke={secondary}
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M18 88 C50 64, 92 48, 124 44"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        )}
        {crossArc && (
          <>
            <path
              d="M20 20 C56 56, 88 88, 120 120"
              stroke={secondary}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M24 24 C58 58, 88 88, 116 116"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </div>
  );
}

function ProjectileTracer({
  from,
  to,
  primary,
  secondary,
  kind,
}: {
  from: Point;
  to: Point;
  primary: string;
  secondary: string;
  kind: 'orb' | 'flame' | 'venom' | 'frost' | 'rune' | 'cataclysm';
}) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  return (
    <div
      style={
        {
          left: from.x,
          top: from.y,
          '--dx': `${dx}px`,
          '--dy': `${dy}px`,
        } as React.CSSProperties
      }
      className="animate-vfx-projectile pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
    >
      <div style={{ transform: `rotate(${angleDeg}deg)` }}>
        {kind === 'frost' ? (
          <svg viewBox="0 0 88 36" className="w-24 h-10 drop-shadow-[0_0_12px_rgba(117,227,255,0.9)]" fill="none">
            <polygon points="4,18 32,7 84,18 32,29" fill={primary} stroke={secondary} strokeWidth="2.5" />
            <polygon points="18,18 38,13 74,18 38,23" fill="#ffffff" fillOpacity="0.8" />
          </svg>
        ) : kind === 'cataclysm' ? (
          <svg viewBox="0 0 124 56" className="w-32 h-14 drop-shadow-[0_0_18px_rgba(255,59,95,0.95)]" fill="none">
            <path d="M4 28 H94" stroke={primary} strokeWidth="13" strokeLinecap="round" strokeOpacity="0.75" />
            <path d="M12 28 H94" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="94" cy="28" r="18" fill={primary} fillOpacity="0.88" />
            <circle cx="96" cy="28" r="10" fill={secondary} />
            <circle cx="98" cy="28" r="5" fill="#ffffff" />
          </svg>
        ) : (
          <svg viewBox="0 0 80 38" className="w-20 h-10 drop-shadow-[0_0_10px_rgba(255,180,100,0.8)]" fill="none">
            <path d="M4 19 H56" stroke={primary} strokeWidth="7" strokeLinecap="round" strokeOpacity="0.75" />
            <path d="M16 19 H56" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="58" cy="19" r="11" fill={primary} />
            <circle cx="60" cy="19" r="6" fill={secondary} />
          </svg>
        )}
      </div>
    </div>
  );
}

function StatusBurst({
  pt,
  status,
  reducedEffects,
}: {
  pt: Point;
  status: StatusVfxKind;
  reducedEffects: boolean;
}) {
  const pCount = reducedEffects ? 3 : 8;

  if (status === 'block') {
    return (
      <div style={{ left: pt.x, top: pt.y }} className="animate-vfx-shield pointer-events-none absolute">
        <svg viewBox="0 0 110 110" className="w-28 h-28 drop-shadow-[0_0_14px_rgba(140,194,255,0.9)]" fill="none">
          <path
            d="M55 10 L90 26 V56 C90 77 74 92 55 99 C36 92 20 77 20 56 V26 L55 10 Z"
            fill="#8cc2ff"
            fillOpacity="0.28"
            stroke="#e8f4ff"
            strokeWidth="4"
          />
          <path d="M55 24 V84 M34 48 H76" stroke="#8cc2ff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (status === 'vulnerable') {
    return (
      <div style={{ left: pt.x, top: pt.y }} className="animate-vfx-shield pointer-events-none absolute">
        <svg viewBox="0 0 96 96" className="w-24 h-24 drop-shadow-[0_0_12px_rgba(255,90,110,0.85)]" fill="none">
          <circle cx="48" cy="48" r="30" stroke="#ff5e73" strokeWidth="3.5" strokeDasharray="8 5" />
          <path d="M28 24 L49 46 L40 58 L62 74" stroke="#ffd0d6" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M48 8 V22 M48 74 V88 M8 48 H22 M74 48 H88" stroke="#ff5e73" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (status === 'weakness') {
    return (
      <div style={{ left: pt.x, top: pt.y }} className="animate-vfx-drop pointer-events-none absolute -translate-x-1/2 -translate-y-1/2">
        <svg viewBox="0 0 80 80" className="w-20 h-20 drop-shadow-[0_0_12px_rgba(166,140,255,0.85)]" fill="none">
          <circle cx="40" cy="40" r="28" stroke="#a68cff" strokeWidth="3" strokeOpacity="0.7" />
          <path d="M40 18 V56 M24 42 L40 58 L56 42" stroke="#dcd0ff" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  if (status === 'frail') {
    return (
      <div style={{ left: pt.x, top: pt.y }} className="animate-vfx-shield pointer-events-none absolute">
        <svg viewBox="0 0 90 90" className="w-24 h-24 drop-shadow-[0_0_12px_rgba(133,215,242,0.85)]" fill="none">
          <polygon points="45,10 74,28 65,68 45,79 25,68 16,28" stroke="#85d7f2" strokeWidth="3" fill="#85d7f2" fillOpacity="0.18" />
          <path d="M27 27 L63 63 M58 22 L30 62" stroke="#ebfbff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (status === 'stun') {
    return (
      <div style={{ left: pt.x, top: pt.y - 46 }} className="animate-vfx-spin-stars pointer-events-none absolute">
        <svg viewBox="0 0 72 72" className="w-20 h-20" fill="none">
          <polygon points="36,6 39,14 47,14 41,19 43,27 36,22 29,27 31,19 25,14 33,14" fill="#ffe073" />
          <polygon points="14,44 16,50 22,50 17,54 19,60 14,56 9,60 11,54 6,50 12,50" fill="#ffe073" />
          <polygon points="58,44 60,50 66,50 61,54 63,60 58,56 53,60 55,54 50,50 56,50" fill="#ffe073" />
        </svg>
      </div>
    );
  }

  if (status === 'summon') {
    return (
      <div style={{ left: pt.x, top: pt.y }} className="animate-vfx-spin-stars pointer-events-none absolute">
        <svg viewBox="0 0 150 150" className="w-40 h-40 drop-shadow-[0_0_18px_rgba(181,125,255,0.95)]" fill="none">
          <circle cx="75" cy="75" r="54" stroke="#c38cff" strokeWidth="5" strokeDasharray="14 8" />
          <circle cx="75" cy="75" r="38" stroke="#f0d9ff" strokeWidth="3" strokeDasharray="7 6" />
          <circle cx="75" cy="75" r="22" fill="#8e49e8" fillOpacity="0.45" />
        </svg>
      </div>
    );
  }

  if (status === 'charge' || status === 'phase') {
    const color = status === 'phase' ? '#ffd166' : '#ff8c38';
    return (
      <div style={{ left: pt.x, top: pt.y }} className="pointer-events-none absolute">
        <div
          style={{ borderColor: color, boxShadow: `0 0 28px ${color}` }}
          className="animate-vfx-ring w-40 h-40 rounded-full border-4"
        />
        <RadialSparks x={0} y={0} color={color} count={pCount} spread={74} />
      </div>
    );
  }

  if (status === 'thorns') {
    return (
      <div style={{ left: pt.x, top: pt.y }} className="animate-vfx-shield pointer-events-none absolute">
        <svg viewBox="0 0 100 100" className="w-24 h-24" fill="none">
          <circle cx="50" cy="50" r="32" stroke="#f0bd6c" strokeWidth="3.5" />
          <path
            d="M50 6 L56 22 H44 Z M50 94 L56 78 H44 Z M6 50 L22 44 V56 Z M94 50 L78 44 V56 Z"
            fill="#ffe09e"
          />
        </svg>
      </div>
    );
  }

  if (status === 'fury') {
    return (
      <div style={{ left: pt.x, top: pt.y }} className="pointer-events-none absolute">
        <div className="animate-vfx-ring w-32 h-32 rounded-full border-4 border-[#ff6b42] shadow-[0_0_24px_rgba(255,107,66,0.85)]" />
        <RadialSparks x={0} y={0} color="#ff9052" count={pCount} spread={60} />
      </div>
    );
  }

  if (status === 'heal') {
    return (
      <div style={{ left: pt.x, top: pt.y }} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2">
        {Array.from({ length: pCount }, (_, i) => (
          <span
            key={i}
            style={
              {
                left: `${(i - Math.floor(pCount / 2)) * 16}px`,
                top: `${(i % 2) * 16 - 12}px`,
                '--drift-x': `${(i % 2 === 0 ? 1 : -1) * 10}px`,
              } as React.CSSProperties
            }
            className="animate-vfx-rise absolute font-mono text-xl font-bold text-[#6ef2a3] drop-shadow-[0_0_8px_rgba(110,242,163,0.95)]"
          >
            +
          </span>
        ))}
      </div>
    );
  }

  // poison or burn rising particles
  const isPoison = status === 'poison';
  const color = isPoison ? '#58f0a2' : '#ff8838';
  return (
    <div style={{ left: pt.x, top: pt.y }} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2">
      {Array.from({ length: pCount }, (_, i) => (
        <span
          key={i}
          style={
            {
              width: isPoison ? 12 : 10,
              height: isPoison ? 12 : 15,
              left: `${(i - Math.floor(pCount / 2)) * 15}px`,
              top: `${(i % 2) * 14 - 8}px`,
              backgroundColor: color,
              boxShadow: `0 0 10px ${color}`,
              borderRadius: isPoison ? '9999px' : '50% 50% 35% 35%',
              '--drift-x': `${(i % 2 === 0 ? 1 : -1) * 12}px`,
            } as React.CSSProperties
          }
          className="animate-vfx-rise absolute"
        />
      ))}
    </div>
  );
}

export const CombatVfxLayer: React.FC<CombatVfxLayerProps> = ({
  ghosts,
  vfxItems,
  reducedEffects,
}) => {
  const hasBossAttack = vfxItems.some(
    (item) =>
      item.event.kind === 'enemy_action' &&
      item.event.isBoss &&
      (item.event.intentKind === 'attack' ||
        item.event.intentKind === 'multi_attack' ||
        item.event.intentKind === 'attack_debuff')
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {/* Boss Attack Arena Vignette */}
      {hasBossAttack && !reducedEffects && (
        <div className="animate-boss-vignette pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(195,36,68,0.42)_100%)]" />
      )}

      {/* Flying Card Ghosts */}
      {ghosts.map((g) => (
        <div
          key={g.id}
          style={
            {
              left: g.startX,
              top: g.startY,
              width: g.width,
              height: g.height,
              '--fly-x': `${g.dx}px`,
              '--fly-y': `${g.dy}px`,
            } as React.CSSProperties
          }
          className={`animate-card-launch absolute rounded-lg border-2 p-2 shadow-[0_0_28px_rgba(240,185,90,0.68)] ${
            g.isAttack
              ? 'border-[#ff8a73] bg-[#29131a]/95'
              : 'border-[#8cc2ff] bg-[#142030]/95'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-[#f7efe2]">
            <span className="truncate">{g.name}</span>
            <span className="font-mono text-[#ffd175]">{g.cost}</span>
          </div>
        </div>
      ))}

      {/* Combat Action & Status VFX */}
      {vfxItems.map((item) => {
        const ev = item.event;
        if (ev.kind === 'player_card') {
          const palette = getCardStylePalette(ev.style);
          const isBlade = ev.style.startsWith('blade_');
          const isWarden = ev.style.startsWith('warden_');
          const targets = ev.targetIds
            .map((tid) => ({ tid, pt: item.targetPts[tid] }))
            .filter((t): t is { tid: string; pt: Point } => Boolean(t.pt));

          return (
            <React.Fragment key={item.id}>
              {/* Blade Dancer afterimage flash */}
              {isBlade && !reducedEffects && (
                <div
                  style={{ left: item.playerPt.x + 18, top: item.playerPt.y }}
                  className="animate-vfx-afterimage pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-28 h-36 rounded-full border-2 border-[#ffe08a]/65 bg-[#ff7059]/25 blur-[1px]"
                />
              )}

              {targets.map(({ tid, pt }) => (
                <React.Fragment key={`${item.id}_${tid}`}>
                  {tid !== 'player' && (
                    <ImpactFlareStar
                      x={pt.x}
                      y={pt.y}
                      primary={palette.primary}
                      secondary={palette.secondary}
                      size={ev.heavy ? 112 : 84}
                    />
                  )}

                  {isBlade && (
                    <>
                      <SlashArcEffect
                        x={pt.x}
                        y={pt.y}
                        primary={palette.primary}
                        secondary={palette.secondary}
                        doubleArc={ev.style === 'blade_reap'}
                        crossArc={ev.style === 'blade_brand'}
                        heavy={ev.heavy}
                      />
                      <RadialSparks
                        x={pt.x}
                        y={pt.y}
                        color={palette.secondary}
                        secondary={palette.primary}
                        count={reducedEffects ? 3 : ev.heavy ? 14 : 10}
                        spread={ev.heavy ? 105 : 78}
                      />
                    </>
                  )}

                  {isWarden && (
                    <>
                      {tid !== 'player' && (
                        <ProjectileTracer
                          from={item.playerPt}
                          to={pt}
                          primary={palette.primary}
                          secondary={palette.secondary}
                          kind="rune"
                        />
                      )}
                      <div
                        style={{
                          left: pt.x,
                          top: pt.y,
                          borderColor: palette.primary,
                          boxShadow: `0 0 24px ${palette.primary}`,
                        }}
                        className="animate-vfx-ring absolute w-36 h-36 rounded-full border-4"
                      />
                      <RadialSparks
                        x={pt.x}
                        y={pt.y}
                        color={palette.primary}
                        secondary={palette.secondary}
                        count={reducedEffects ? 3 : 10}
                        spread={76}
                      />
                    </>
                  )}

                  {!isBlade && !isWarden && (
                    <>
                      {tid !== 'player' && (
                        <ProjectileTracer
                          from={item.playerPt}
                          to={pt}
                          primary={palette.primary}
                          secondary={palette.secondary}
                          kind={
                            ev.style === 'hex_cinder' || ev.style === 'hex_storm'
                              ? 'flame'
                              : ev.style === 'hex_venom' || ev.style === 'hex_rupture'
                                ? 'venom'
                                : 'orb'
                          }
                        />
                      )}
                      <div
                        style={{
                          left: pt.x,
                          top: pt.y,
                          borderColor: palette.primary,
                          boxShadow: `0 0 20px ${palette.primary}`,
                        }}
                        className="animate-vfx-ring absolute w-32 h-32 rounded-full border-4"
                      />
                      <RadialSparks
                        x={pt.x}
                        y={pt.y}
                        color={palette.primary}
                        secondary={palette.secondary}
                        count={reducedEffects ? 3 : ev.heavy ? 14 : 10}
                        spread={ev.heavy ? 100 : 74}
                      />
                    </>
                  )}
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        }

        if (ev.kind === 'enemy_action') {
          const origin = item.targetPts[ev.enemyUid];
          if (!origin) return null;
          const palette = getEnemyStylePalette(ev.attackStyle);
          const doesAttack =
            ev.intentKind === 'attack' ||
            ev.intentKind === 'multi_attack' ||
            ev.intentKind === 'attack_debuff';

          if (!doesAttack) return null;

          const isBossHit = ev.isBoss || ev.attackStyle === 'boss_cataclysm';

          return (
            <React.Fragment key={item.id}>
              {/* Boss Origin Sigil Surge */}
              {isBossHit && (
                <div
                  style={{ left: origin.x, top: origin.y }}
                  className="animate-vfx-spin-stars pointer-events-none absolute"
                >
                  <svg viewBox="0 0 180 180" className="w-44 h-44 drop-shadow-[0_0_20px_rgba(255,59,95,0.9)]" fill="none">
                    <circle cx="90" cy="90" r="68" stroke="#ff3b5f" strokeWidth="4" strokeDasharray="16 8" />
                    <circle cx="90" cy="90" r="48" stroke="#ffd26a" strokeWidth="3" strokeDasharray="8 6" />
                    <polygon points="90,14 108,74 166,90 108,106 90,166 72,106 14,90 72,74" stroke="#ff7a8a" strokeWidth="2.5" fill="#ff3b5f" fillOpacity="0.16" />
                  </svg>
                </div>
              )}

              <ProjectileTracer
                from={origin}
                to={item.playerPt}
                primary={palette.primary}
                secondary={palette.secondary}
                kind={
                  isBossHit
                    ? 'cataclysm'
                    : ev.attackStyle === 'frost_lance'
                      ? 'frost'
                      : ev.attackStyle === 'fire_burst'
                        ? 'flame'
                        : ev.attackStyle === 'venom_bolt'
                          ? 'venom'
                          : 'orb'
                }
              />

              <ImpactFlareStar
                x={item.playerPt.x}
                y={item.playerPt.y}
                primary={ev.blockedByPlayer && !ev.hitPlayer ? '#8cc2ff' : palette.primary}
                secondary={palette.secondary}
                size={isBossHit ? 128 : ev.heavy ? 104 : 82}
              />

              {(ev.attackStyle === 'claw_swipe' || isBossHit) && (
                <SlashArcEffect
                  x={item.playerPt.x}
                  y={item.playerPt.y}
                  primary={palette.primary}
                  secondary={palette.secondary}
                  doubleArc={ev.attackStyle === 'claw_swipe' || isBossHit}
                  crossArc={isBossHit}
                  heavy={ev.heavy || isBossHit}
                />
              )}

              {(ev.attackStyle === 'slam_shockwave' || isBossHit) && (
                <div
                  style={{
                    left: item.playerPt.x,
                    top: item.playerPt.y,
                    borderColor: palette.primary,
                    boxShadow: `0 0 28px ${palette.primary}`,
                  }}
                  className={`animate-vfx-ring absolute rounded-full border-4 ${
                    isBossHit ? 'w-48 h-48' : 'w-36 h-36'
                  }`}
                />
              )}

              <RadialSparks
                x={item.playerPt.x}
                y={item.playerPt.y}
                color={ev.blockedByPlayer && !ev.hitPlayer ? '#8cc2ff' : palette.primary}
                secondary={palette.secondary}
                count={reducedEffects ? 3 : isBossHit ? 16 : ev.heavy ? 13 : 9}
                spread={isBossHit ? 115 : ev.heavy ? 92 : 70}
              />
            </React.Fragment>
          );
        }

        // status_fx
        const pt = ev.targetId === 'player' ? item.playerPt : item.targetPts[ev.targetId];
        if (!pt) return null;
        return <StatusBurst key={item.id} pt={pt} status={ev.status} reducedEffects={reducedEffects} />;
      })}
    </div>
  );
};

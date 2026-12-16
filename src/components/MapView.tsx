import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crown,
  Eye,
  Flame,
  Gem,
  HelpCircle,
  ShoppingBag,
  Skull,
  Store,
  Swords,
} from 'lucide-react';
import { BIOMES, getChapterConfig } from '../game/biomes';
import { ENEMY_ARCHETYPES, getScalingForRun } from '../game/enemies';
import {
  NODE_LABELS,
  ROUTE_INFO,
  getAvailableNodeIds,
  getMapTotalFloors,
  getReachableNodesAhead,
} from '../game/mapGen';
import type { DifficultyId, MapNode, MapNodeType, NextCombatBuffs } from '../game/types';

interface MapViewProps {
  chapter: number;
  difficulty: DifficultyId;
  tormentLevel: number;
  map: MapNode[];
  currentNodeId: string | null;
  nextCombatBuffs: NextCombatBuffs;
  onSelectNode: (nodeId: string) => void;
}

const NODE_META: Record<
  MapNodeType,
  { icon: React.FC<{ className?: string }>; accent: string; badgeBg: string; desc: string }
> = {
  combat: {
    icon: Swords,
    accent: '#e07d6e',
    badgeBg: 'border-[#572d2f] bg-[#1d1318]',
    desc: 'Standard battle · Card & Gold reward',
  },
  elite: {
    icon: Skull,
    accent: '#f0a648',
    badgeBg: 'border-[#6b441d] bg-[#211710]',
    desc: 'Deadly foe · High Gold & rarer cards',
  },
  shop: {
    icon: Store,
    accent: '#e6c260',
    badgeBg: 'border-[#5d4c21] bg-[#1e1911]',
    desc: 'Reliquary Shop · 5 cards, 1 bargain & Card Removal',
  },
  merchant: {
    icon: ShoppingBag,
    accent: '#c99e6b',
    badgeBg: 'border-[#4d3c2b] bg-[#1b1614]',
    desc: 'Wandering Merchant · Curated goods & fast purge',
  },
  rest: {
    icon: Flame,
    accent: '#5cd196',
    badgeBg: 'border-[#25543e] bg-[#111e18]',
    desc: 'Ember Shrine · Heal, Temper Max HP, or Forge Ward',
  },
  event: {
    icon: Eye,
    accent: '#8ca4f2',
    badgeBg: 'border-[#333f6e] bg-[#131726]',
    desc: 'Void Anomaly · Strategic choices & gambles',
  },
  treasure: {
    icon: Gem,
    accent: '#59d6cb',
    badgeBg: 'border-[#225957] bg-[#101e20]',
    desc: 'Vault Chest · Guaranteed Gold & bonus spoil',
  },
  unknown: {
    icon: HelpCircle,
    accent: '#c098f0',
    badgeBg: 'border-[#483566] bg-[#1a1426]',
    desc: 'Shrouded Path · Combat, Event, Treasure, or Merchant',
  },
  boss: {
    icon: Crown,
    accent: '#eb4d63',
    badgeBg: 'border-[#7a2534] bg-[#261117]',
    desc: '3-Phase Chapter Boss',
  },
};

const CANVAS_W = 920;
const ROW_STEP = 74;
const TOP_PAD = 66;
const BOT_PAD = 64;

function getNodeCoords(node: MapNode, totalRows: number): { x: number; y: number } {
  const canvasH = TOP_PAD + (totalRows - 1) * ROW_STEP + BOT_PAD;
  const y = canvasH - BOT_PAD - node.row * ROW_STEP;
  const leftMargin = 108;
  const usableW = CANVAS_W - leftMargin * 2;
  const x = leftMargin + (node.col / 4) * usableW;
  return { x, y };
}

function summarizeBossMechanic(bossId: string): string {
  const arch = ENEMY_ARCHETYPES[bossId];
  if (!arch) return '3-Phase Chapter Finale';
  const allIntents = [
    ...arch.pattern,
    ...(arch.phase2Pattern ?? []),
    ...(arch.phase3Pattern ?? []),
  ];
  const traits: string[] = [];
  if (arch.passiveLabel) traits.push(arch.passiveLabel);
  if (allIntents.some((i) => i.summonId)) traits.push('Summons Allies');
  if (allIntents.some((i) => i.kind === 'charge')) traits.push('Charged Heavy Blows');
  if (allIntents.some((i) => i.burn)) traits.push('Burn Pressure');
  if (allIntents.some((i) => i.poison)) traits.push('Poison Stack');
  if (allIntents.some((i) => i.thorns)) traits.push('Thorns Armor');
  if (allIntents.some((i) => i.heal)) traits.push('Self-Healing');
  if (allIntents.some((i) => i.vulnerable || i.frail)) traits.push('Armor Break Debuffs');
  return traits.slice(0, 3).join(' · ') || 'Escalating 3-Phase Assault';
}

export const MapView: React.FC<MapViewProps> = ({
  chapter,
  difficulty,
  tormentLevel,
  map,
  currentNodeId,
  nextCombatBuffs,
  onSelectNode,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const totalRows = useMemo(() => getMapTotalFloors(map), [map]);
  const canvasH = TOP_PAD + (totalRows - 1) * ROW_STEP + BOT_PAD;

  const availableIds = useMemo(
    () => getAvailableNodeIds(map, currentNodeId),
    [map, currentNodeId]
  );
  const availableSet = useMemo(() => new Set(availableIds), [availableIds]);
  const chap = getChapterConfig(chapter);
  const biome = BIOMES[chap.biome];
  const boss = ENEMY_ARCHETYPES[chap.bossId];
  const scaling = getScalingForRun(chapter, difficulty, tormentLevel);
  const bossScaledHp = boss ? Math.round(boss.maxHp * scaling.hpScale) : 0;
  const bossMechanicSummary = useMemo(() => summarizeBossMechanic(chap.bossId), [chap.bossId]);

  const byId = useMemo(() => new Map(map.map((n) => [n.id, n])), [map]);

  const coordsMap = useMemo(() => {
    const out = new Map<string, { x: number; y: number }>();
    for (const node of map) {
      out.set(node.id, getNodeCoords(node, totalRows));
    }
    return out;
  }, [map, totalRows]);

  // 2–3 node lookahead horizon: either for hovered candidate branch, or across all currently reachable branches
  const scoutSeedIds = useMemo(() => {
    if (hoveredNodeId && availableSet.has(hoveredNodeId)) {
      return [hoveredNodeId];
    }
    return availableIds;
  }, [hoveredNodeId, availableIds, availableSet]);

  const horizon = useMemo(
    () => getReachableNodesAhead(map, scoutSeedIds, 3),
    [map, scoutSeedIds]
  );

  // Build concise lookahead summary for the active hovered candidate (or overall next 3 floors)
  const scoutSummary = useMemo(() => {
    const counts = new Map<MapNodeType, number>();
    horizon.depthById.forEach((_depth, id) => {
      const n = byId.get(id);
      if (!n) return;
      counts.set(n.type, (counts.get(n.type) ?? 0) + 1);
    });
    const parts: string[] = [];
    const order: MapNodeType[] = [
      'combat',
      'elite',
      'treasure',
      'shop',
      'merchant',
      'rest',
      'event',
      'unknown',
      'boss',
    ];
    for (const t of order) {
      const c = counts.get(t) ?? 0;
      if (c > 0) parts.push(`${c} ${NODE_LABELS[t]}`);
    }
    const hovered = hoveredNodeId ? byId.get(hoveredNodeId) : null;
    const routeMeta = hovered?.routeTag ? ROUTE_INFO[hovered.routeTag] : null;
    return {
      title: hovered
        ? `Branch Forecast (${routeMeta?.name ?? 'Path'} · Next 3 Floors)`
        : 'Reachable Horizon (Next 3 Floors)',
      subtitle: routeMeta?.summary ?? 'Hover any available node to inspect its 3-floor branch.',
      countsText: parts.join(' · '),
    };
  }, [horizon, byId, hoveredNodeId]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const firstAvail = map.find((n) => availableSet.has(n.id));
    if (!firstAvail) return;
    const pos = coordsMap.get(firstAvail.id);
    if (!pos) return;
    const targetTop = Math.max(0, pos.y - container.clientHeight * 0.68);
    container.scrollTo({ top: targetTop, behavior: 'auto' });
  }, [chapter, currentNodeId]);

  const hasBlessings =
    nextCombatBuffs.block > 0 || nextCombatBuffs.fury > 0 || nextCombatBuffs.energy > 0;

  return (
    <section
      aria-label="Campaign Map"
      style={{ background: biome.bgGradient }}
      className="relative flex-1 flex flex-col items-center px-4 py-3 overflow-hidden"
    >
      <div className="w-full max-w-5xl flex flex-col flex-1 min-h-0">
        {/* Chapter Header + Boss Threat Preview */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div
              className="text-xs font-mono uppercase tracking-widest"
              style={{ color: biome.accentColor }}
            >
              Chapter {chapter} · {biome.name} · {totalRows} Floors
            </div>
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#f2ece1]">
              {chap.title}
            </h2>
            <p className="text-xs text-[#aba3b8] mt-0.5">
              <span className="font-semibold text-[#e2dad0]">{biome.mechanicTitle}:</span>{' '}
              {biome.mechanicSummary}
            </p>
          </div>

          {boss && (
            <div className="rounded border border-[#5d2633] bg-[#1a1017]/95 px-3.5 py-2 text-right shadow-lg max-w-sm">
              <div className="flex items-center justify-end gap-2 text-xs font-mono uppercase tracking-wider text-[#eb6e7f]">
                <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Floor {totalRows} Boss · {bossScaledHp} HP</span>
              </div>
              <div className="font-display text-sm font-bold text-[#f7e9eb]">
                {boss.name} <span className="font-sans font-normal text-xs text-[#bfa6ad]">({boss.subtitle})</span>
              </div>
              <div className="text-[11px] text-[#d6b6be] mt-0.5">{bossMechanicSummary}</div>
            </div>
          )}
        </div>

        {/* Route Scout Lookahead Bar + Active Blessings */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded border border-[#2d263d] bg-[#120f1c]/90 px-3.5 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-semibold text-[#e6bf73]">{scoutSummary.title}:</span>
            <span className="text-[#dad2e3]">{scoutSummary.countsText || 'Apex ahead'}</span>
            <span className="text-[#8d849e] hidden md:inline">— {scoutSummary.subtitle}</span>
          </div>
          {hasBlessings && (
            <div className="font-mono text-[11px] text-[#8be3b5]">
              Queued Blessings:
              {nextCombatBuffs.block > 0 ? ` +${nextCombatBuffs.block} Block` : ''}
              {nextCombatBuffs.fury > 0 ? ` +${nextCombatBuffs.fury} Fury` : ''}
              {nextCombatBuffs.energy > 0 ? ` +${nextCombatBuffs.energy} Energy` : ''}
            </div>
          )}
        </div>

        {/* Scrollable Decision-Tree Viewport */}
        <div
          ref={scrollRef}
          style={{ borderColor: biome.borderColor }}
          className="relative flex-1 min-h-0 w-full rounded-lg border bg-[#0e0c15]/90 shadow-2xl overflow-y-auto overflow-x-hidden"
        >
          <div
            className="relative w-full mx-auto"
            style={{ maxWidth: `${CANVAS_W}px`, height: `${canvasH}px` }}
          >
            {/* Curved Branching Edges */}
            <svg
              viewBox={`0 0 ${CANVAS_W} ${canvasH}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {map.map((node) => {
                const from = coordsMap.get(node.id)!;
                return node.nextIds.map((targetId) => {
                  const to = coordsMap.get(targetId);
                  if (!to) return null;
                  const edgeKey = `${node.id}->${targetId}`;
                  const targetNode = byId.get(targetId);
                  const isTraversed = node.visited && Boolean(targetNode?.visited);
                  const isImmediateEdge = node.id === currentNodeId && availableSet.has(targetId);
                  const isLookaheadEdge = horizon.edgeKeys.has(edgeKey);
                  const midY = (from.y + to.y) / 2;

                  return (
                    <path
                      key={edgeKey}
                      d={`M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`}
                      fill="none"
                      stroke={
                        isTraversed || isImmediateEdge
                          ? '#d9a44e'
                          : isLookaheadEdge
                            ? hoveredNodeId
                              ? '#65d6cb'
                              : '#8770b8'
                            : '#2b2439'
                      }
                      strokeWidth={
                        isTraversed || isImmediateEdge ? 2.75 : isLookaheadEdge ? 2.2 : 1.5
                      }
                      strokeDasharray={
                        isTraversed || isImmediateEdge
                          ? undefined
                          : isLookaheadEdge
                            ? '6 4'
                            : '4 6'
                      }
                      strokeOpacity={
                        isTraversed || isImmediateEdge ? 0.95 : isLookaheadEdge ? 0.9 : 0.62
                      }
                    />
                  );
                });
              })}
            </svg>

            {/* Floor Markers F1..F{totalRows} */}
            {Array.from({ length: totalRows }, (_, r) => {
              const y = canvasH - BOT_PAD - r * ROW_STEP;
              return (
                <span
                  key={r}
                  style={{ top: `${y}px` }}
                  className="absolute left-3 -translate-y-1/2 font-mono text-[11px] text-[#6a607c] tabular-nums pointer-events-none hidden sm:inline"
                >
                  F{r + 1}
                </span>
              );
            })}

            {/* Interactive Decision-Tree Nodes */}
            {map.map((node) => {
              const pos = coordsMap.get(node.id)!;
              const isAvailable = availableSet.has(node.id);
              const isCurrent = node.id === currentNodeId;
              const lookaheadDepth = horizon.depthById.get(node.id);
              const isInLookahead = !isAvailable && lookaheadDepth !== undefined && lookaheadDepth > 1;
              const effectiveType = node.visited && node.resolvedType ? node.resolvedType : node.type;
              const meta = NODE_META[effectiveType];
              const Icon = meta.icon;
              const displayLabel =
                effectiveType === 'boss' && boss
                  ? boss.name
                  : effectiveType === 'unknown'
                    ? 'Unknown'
                    : node.type === 'unknown' && node.visited && node.resolvedType
                      ? `${NODE_LABELS[node.resolvedType]}`
                      : node.label;
              const routeMeta = node.routeTag ? ROUTE_INFO[node.routeTag] : null;
              const tooltip = `Floor ${node.row + 1}: ${
                effectiveType === 'unknown' ? 'Unknown (Shrouded Path)' : displayLabel
              } — ${meta.desc}${
                routeMeta && node.row < totalRows - 1 ? ` · ${routeMeta.name}` : ''
              }`;

              return (
                <button
                  key={node.id}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => onSelectNode(node.id)}
                  onMouseEnter={() => {
                    if (isAvailable) setHoveredNodeId(node.id);
                  }}
                  onMouseLeave={() => {
                    if (hoveredNodeId === node.id) setHoveredNodeId(null);
                  }}
                  onFocus={() => {
                    if (isAvailable) setHoveredNodeId(node.id);
                  }}
                  onBlur={() => {
                    if (hoveredNodeId === node.id) setHoveredNodeId(null);
                  }}
                  title={tooltip}
                  aria-label={`Floor ${node.row + 1} ${
                    effectiveType === 'unknown' ? 'Shrouded Path' : displayLabel
                  }${isAvailable ? ', Available' : node.visited ? ', Visited' : isInLookahead ? `, ${lookaheadDepth - 1} steps ahead` : ', Locked'}`}
                  style={{
                    left: `${(pos.x / CANVAS_W) * 100}%`,
                    top: `${pos.y}px`,
                  }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#c89645] ${
                    isAvailable
                      ? 'border-[#e0aa4f] bg-[#221b2d] text-[#faf4e8] shadow-[0_0_20px_rgba(224,170,79,0.38)] hover:scale-105 cursor-pointer z-20'
                      : isCurrent
                        ? 'border-[#b38945] bg-[#1b1626] text-[#ece2d0] z-10'
                        : isInLookahead
                          ? hoveredNodeId
                            ? 'border-[#59d6cb]/80 bg-[#152028] text-[#dff7f4] shadow-[0_0_12px_rgba(89,214,203,0.2)] z-10'
                            : 'border-[#6d599c]/80 bg-[#171324] text-[#cfc6e0] z-10'
                          : node.visited
                            ? 'border-[#2c2539] bg-[#120f1a] text-[#6e6580] opacity-75'
                            : `${meta.badgeBg} text-[#9b92ac] opacity-80 cursor-default`
                  }`}
                >
                  <Icon
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span
                    className="text-xs font-semibold whitespace-nowrap"
                    style={{
                      color: isAvailable || isInLookahead ? meta.accent : undefined,
                    }}
                  >
                    {displayLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Node Legend */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[#a59cb5] whitespace-nowrap">
          <span className="text-[#e07d6e]">Skirmish</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#f0a648]">Elite Hunt</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#e6c260]">Reliquary Shop</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#c99e6b]">Merchant</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#5cd196]">Ember Shrine</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#8ca4f2]">Void Anomaly</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#59d6cb]">Vault Chest</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#c098f0]">Unknown</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#eb4d63]">Boss</span>
        </div>
      </div>
    </section>
  );
};

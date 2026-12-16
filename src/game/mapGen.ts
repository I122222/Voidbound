import type { MapNode, MapNodeType, RouteArchetype } from './types';

export const NODE_LABELS: Record<MapNodeType, string> = {
  combat: 'Skirmish',
  elite: 'Elite Hunt',
  shop: 'Reliquary Shop',
  merchant: 'Wandering Merchant',
  rest: 'Ember Shrine',
  event: 'Void Anomaly',
  treasure: 'Vault Chest',
  unknown: 'Shrouded Path',
  boss: 'Chapter Boss',
};

export const ROUTE_INFO: Record<
  RouteArchetype,
  { name: string; summary: string; rewardTier: 'subdued' | 'standard' | 'enhanced' }
> = {
  arena: {
    name: 'Warpath',
    summary: 'Heavy Skirmishes · +20% Gold & stronger card drafts',
    rewardTier: 'enhanced',
  },
  elites: {
    name: 'Apex Trail',
    summary: 'Extra Elites & Vaults · Rarest loot, highest danger',
    rewardTier: 'enhanced',
  },
  haven: {
    name: 'Sanctuary Trail',
    summary: 'More Shrines & Merchants · Safer recovery, subdued spoils',
    rewardTier: 'subdued',
  },
  anomaly: {
    name: 'Shrouded Rift',
    summary: 'Unknown paths & perilous Events · High-stakes gambles',
    rewardTier: 'standard',
  },
};

export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  if (state === 0) state = 0x6d2b79f5;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getColumnArchetypes(rng: () => number): RouteArchetype[] {
  const presets: RouteArchetype[][] = [
    ['arena', 'anomaly', 'arena', 'elites', 'haven'],
    ['haven', 'arena', 'anomaly', 'elites', 'arena'],
    ['elites', 'haven', 'arena', 'anomaly', 'haven'],
    ['arena', 'elites', 'anomaly', 'haven', 'elites'],
  ];
  return presets[Math.floor(rng() * presets.length)];
}

function pickStartCols(count: number): number[] {
  if (count >= 5) return [0, 1, 2, 3, 4];
  if (count === 4) return [0, 1, 3, 4];
  return [0, 2, 4];
}

interface RowContext {
  shopCount: number;
  merchantCount: number;
  eliteCount: number;
  treasureCount: number;
  unknownCount: number;
  totalShopsInChapter: number;
}

function pickNodeTypeForLane(
  row: number,
  totalRows: number,
  lane: RouteArchetype,
  rng: () => number,
  ctx: RowContext
): MapNodeType {
  // Floor 1 is always approachable combat across 3-5 branches
  if (row === 0) return 'combat';

  // Floor 2 mixes combat with immediate unknown/event/treasure branch identity
  if (row === 1) {
    if (lane === 'anomaly' && ctx.unknownCount < 2) return rng() < 0.65 ? 'unknown' : 'event';
    if (lane === 'haven' && ctx.unknownCount < 2) return rng() < 0.45 ? 'unknown' : 'combat';
    if (lane === 'elites' && ctx.treasureCount < 1) return rng() < 0.4 ? 'treasure' : 'combat';
    return 'combat';
  }

  // Pre-boss floor: always offers recovery or preparation
  if (row === totalRows - 2) {
    if (lane === 'haven') return 'rest';
    if (lane === 'elites') return ctx.merchantCount < 1 && rng() < 0.45 ? 'merchant' : 'rest';
    return ctx.merchantCount < 1 && rng() < 0.28 ? 'merchant' : 'rest';
  }

  // Dedicated mid-late Reliquary Shop floor (~64% through chapter) so shops feel earned & rare (max 1 per row, max 2 per chapter)
  const shopRow = Math.floor(totalRows * 0.64);
  if (row === shopRow) {
    if (lane === 'haven' && ctx.shopCount === 0 && ctx.totalShopsInChapter < 2) return 'shop';
    if (lane === 'arena' && ctx.shopCount === 0 && ctx.totalShopsInChapter < 2 && rng() < 0.4) {
      return 'shop';
    }
    if (lane === 'anomaly' && ctx.unknownCount < 2) return rng() < 0.55 ? 'unknown' : 'event';
    return 'combat';
  }

  // Guaranteed mid-chapter & late-chapter Elite rows (capped at 2 per row so Haven/Anomaly offer genuine bypasses)
  const eliteRowA = Math.floor(totalRows * 0.35);
  const eliteRowB = Math.floor(totalRows * 0.78);
  if (row === eliteRowA || row === eliteRowB) {
    if (lane === 'elites' && ctx.eliteCount < 2) return 'elite';
    if (lane === 'arena' && ctx.eliteCount < 2 && rng() < 0.55) return 'elite';
    if (lane === 'anomaly') return ctx.unknownCount < 2 && rng() < 0.5 ? 'unknown' : 'event';
    if (lane === 'haven') return rng() < 0.5 ? 'rest' : 'combat';
    return 'combat';
  }

  // Guaranteed Treasure Vault band (~46% through chapter, capped at 2 per row)
  const treasureRow = Math.floor(totalRows * 0.46);
  if (row === treasureRow) {
    if ((lane === 'elites' || lane === 'anomaly') && ctx.treasureCount < 2) return 'treasure';
    if (lane === 'haven') return ctx.merchantCount === 0 && rng() < 0.5 ? 'merchant' : 'rest';
    return ctx.unknownCount < 2 && rng() < 0.35 ? 'unknown' : 'combat';
  }

  // Weighted roll by route personality with per-row caps to avoid uniform floors
  const roll = rng();
  if (lane === 'arena') {
    if (roll < 0.66) return 'combat';
    if (roll < 0.78 && ctx.unknownCount < 2) return 'unknown';
    if (roll < 0.88 && ctx.eliteCount < 2) return 'elite';
    if (roll < 0.94) return 'event';
    return ctx.merchantCount === 0 && ctx.shopCount === 0 ? 'merchant' : 'combat';
  }
  if (lane === 'elites') {
    if (roll < 0.48) return 'combat';
    if (roll < 0.7 && ctx.eliteCount < 2) return 'elite';
    if (roll < 0.84 && ctx.treasureCount < 2) return 'treasure';
    if (roll < 0.93 && ctx.unknownCount < 2) return 'unknown';
    return 'rest';
  }
  if (lane === 'haven') {
    if (roll < 0.38) return 'combat';
    if (roll < 0.6) return 'rest';
    if (roll < 0.78 && ctx.merchantCount === 0 && ctx.shopCount === 0) return 'merchant';
    if (roll < 0.85 && ctx.shopCount === 0 && ctx.merchantCount === 0 && ctx.totalShopsInChapter < 2) {
      return 'shop';
    }
    if (roll < 0.93 && ctx.treasureCount < 2) return 'treasure';
    return ctx.unknownCount < 2 ? 'unknown' : 'rest';
  }
  // anomaly
  if (roll < 0.32 && ctx.unknownCount < 2) return 'unknown';
  if (roll < 0.64) return 'event';
  if (roll < 0.84) return 'combat';
  if (roll < 0.94 && ctx.treasureCount < 2) return 'treasure';
  return ctx.merchantCount === 0 && ctx.shopCount === 0 ? 'merchant' : 'event';
}

function wouldCrossExistingEdge(
  edges: Array<{ fromCol: number; toCol: number }>,
  fromCol: number,
  toCol: number
): boolean {
  return edges.some(
    (e) =>
      (e.fromCol < fromCol && e.toCol > toCol) ||
      (e.fromCol > fromCol && e.toCol < toCol)
  );
}

/**
 * Generates a 20–25 floor branching decision tree per chapter:
 * - 3–5 starting routes on Floor 1
 * - Branching & merging routes across 5 spatial columns without crossing edges
 * - Distinct route personalities (Warpath, Apex Trail, Sanctuary Trail, Shrouded Rift)
 * - Includes Skirmish, Elite, Reliquary Shop, Wandering Merchant, Ember Shrine, Void Anomaly,
 *   Vault Chest, Unknown (Shrouded Path), and Chapter Boss nodes.
 */
export function generateMap(seed: number, chapter = 1): MapNode[] {
  const rng = createRng(seed ^ (chapter * 0x9e3779b9));
  const totalRows = 20 + Math.floor(rng() * 6); // 20..25 floors inclusive
  const colArchetypes = getColumnArchetypes(rng);
  const startCount = 3 + Math.floor(rng() * 3); // 3..5 starting paths

  const nodes: MapNode[] = [];
  const rowCols: number[][] = [];

  for (let row = 0; row < totalRows; row++) {
    if (row === 0) {
      rowCols.push(pickStartCols(startCount));
    } else if (row === totalRows - 1) {
      rowCols.push([2]); // Single Boss apex
    } else if (row === totalRows - 2) {
      rowCols.push([1, 2, 3]); // Pre-boss convergence
    } else {
      const targetCount = 3 + Math.floor(rng() * 3); // 3..5 active nodes per floor
      if (targetCount >= 5) {
        rowCols.push([0, 1, 2, 3, 4]);
      } else if (targetCount === 4) {
        const omit = 1 + Math.floor(rng() * 3); // keep outer routes, vary inner merge
        rowCols.push([0, 1, 2, 3, 4].filter((c) => c !== omit));
      } else {
        const combos = [
          [0, 2, 4],
          [0, 1, 3],
          [1, 2, 4],
          [1, 2, 3],
        ];
        rowCols.push(combos[Math.floor(rng() * combos.length)]);
      }
    }
  }

  let totalShopsInChapter = 0;
  for (let row = 0; row < totalRows; row++) {
    const cols = rowCols[row];
    const ctx: RowContext = {
      shopCount: 0,
      merchantCount: 0,
      eliteCount: 0,
      treasureCount: 0,
      unknownCount: 0,
      totalShopsInChapter,
    };

    for (const col of cols) {
      const lane = colArchetypes[col] ?? 'arena';
      const type: MapNodeType =
        row === totalRows - 1
          ? 'boss'
          : pickNodeTypeForLane(row, totalRows, lane, rng, ctx);

      if (type === 'shop') {
        ctx.shopCount += 1;
        totalShopsInChapter += 1;
        ctx.totalShopsInChapter = totalShopsInChapter;
      } else if (type === 'merchant') {
        ctx.merchantCount += 1;
      } else if (type === 'elite') {
        ctx.eliteCount += 1;
      } else if (type === 'treasure') {
        ctx.treasureCount += 1;
      } else if (type === 'unknown') {
        ctx.unknownCount += 1;
      }

      nodes.push({
        id: `c${chapter}_n_${row}_${col}`,
        row,
        col,
        type,
        label: NODE_LABELS[type],
        routeTag: row === totalRows - 1 ? 'elites' : lane,
        rewardTier: row === totalRows - 1 ? 'enhanced' : ROUTE_INFO[lane].rewardTier,
        nextIds: [],
        visited: false,
      });
    }
  }

  const countInRow = (row: number, type: MapNodeType) =>
    nodes.filter((n) => n.row === row && n.type === type).length;

  const canPlaceInRow = (row: number, type: MapNodeType): boolean => {
    if (type === 'shop') {
      return countInRow(row, 'shop') === 0 && countInRow(row, 'merchant') === 0;
    }
    if (type === 'merchant') {
      return countInRow(row, 'merchant') === 0 && countInRow(row, 'shop') === 0;
    }
    if (type === 'elite') return countInRow(row, 'elite') < 2;
    if (type === 'treasure') return countInRow(row, 'treasure') < 2;
    if (type === 'unknown') return countInRow(row, 'unknown') < 2;
    return true;
  };

  // Guarantee chapter-wide minimums without violating per-row diversity caps
  const ensureMinType = (type: MapNodeType, minCount: number, eligibleRows: number[]) => {
    let current = nodes.filter((n) => n.type === type).length;
    for (const row of eligibleRows) {
      if (current >= minCount) break;
      if (!canPlaceInRow(row, type)) continue;
      const candidates = nodes.filter(
        (n) =>
          n.row === row &&
          (n.type === 'combat' || (type !== 'combat' && n.type === 'unknown'))
      );
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(rng() * candidates.length)];
        pick.type = type;
        pick.label = NODE_LABELS[type];
        current += 1;
      }
    }
  };

  ensureMinType('shop', 1, [Math.floor(totalRows * 0.64), Math.floor(totalRows * 0.35), Math.floor(totalRows * 0.52)]);
  ensureMinType('merchant', 1, [Math.floor(totalRows * 0.25), Math.floor(totalRows * 0.55), Math.floor(totalRows * 0.72)]);
  ensureMinType('rest', 2, [totalRows - 2, Math.floor(totalRows * 0.48), Math.floor(totalRows * 0.28)]);
  ensureMinType('elite', 2, [Math.floor(totalRows * 0.35), Math.floor(totalRows * 0.78), Math.floor(totalRows * 0.58)]);
  ensureMinType('event', 2, [2, 5, 9, 13]);
  ensureMinType('treasure', 2, [Math.floor(totalRows * 0.46), Math.floor(totalRows * 0.22), Math.floor(totalRows * 0.72)]);
  ensureMinType('unknown', 3, [1, 3, 6, 10, 14]);
  ensureMinType('combat', 14, [2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15, 16, 17]);

  // Break any accidental middle-row uniformity (all nodes on a middle row sharing 1 type)
  for (let row = 1; row <= totalRows - 3; row++) {
    const rowNodes = nodes.filter((n) => n.row === row);
    if (rowNodes.length >= 3 && new Set(rowNodes.map((n) => n.type)).size === 1) {
      const candidate = rowNodes.find((n) => n.routeTag === 'anomaly') ?? rowNodes[rowNodes.length - 1];
      const replacement: MapNodeType = candidate.type === 'event' ? 'combat' : 'event';
      candidate.type = replacement;
      candidate.label = NODE_LABELS[replacement];
    }
  }

  // Wire non-crossing DAG edges between row and row + 1
  const byRow = (r: number) =>
    nodes.filter((n) => n.row === r).sort((a, b) => a.col - b.col);

  for (let row = 0; row < totalRows - 1; row++) {
    const curr = byRow(row);
    const next = byRow(row + 1);

    if (next.length === 1) {
      for (const c of curr) {
        c.nextIds = [next[0].id];
      }
      continue;
    }

    const rowEdges: Array<{ fromCol: number; toCol: number }> = [];
    const addEdge = (fromNode: MapNode, toNode: MapNode): boolean => {
      if (fromNode.nextIds.includes(toNode.id)) return true;
      if (wouldCrossExistingEdge(rowEdges, fromNode.col, toNode.col)) return false;
      fromNode.nextIds.push(toNode.id);
      rowEdges.push({ fromCol: fromNode.col, toCol: toNode.col });
      return true;
    };

    // Pass 1: give every node in `curr` a primary forward link (monotonic order avoids crossings)
    curr.forEach((c, idx) => {
      const sortedNext = [...next].sort(
        (a, b) => Math.abs(a.col - c.col) - Math.abs(b.col - c.col)
      );
      let linked = false;
      for (const target of sortedNext) {
        if (addEdge(c, target)) {
          linked = true;
          break;
        }
      }
      if (!linked) {
        const fallback = next[Math.min(next.length - 1, Math.floor((idx / curr.length) * next.length))];
        c.nextIds.push(fallback.id);
        rowEdges.push({ fromCol: c.col, toCol: fallback.col });
      }
    });

    // Pass 2: ensure every node in `next` has at least one incoming parent
    for (const n of next) {
      const hasIn = curr.some((c) => c.nextIds.includes(n.id));
      if (!hasIn) {
        const sortedCurr = [...curr].sort(
          (a, b) => Math.abs(a.col - n.col) - Math.abs(b.col - n.col)
        );
        let attached = false;
        for (const parent of sortedCurr) {
          if (addEdge(parent, n)) {
            attached = true;
            break;
          }
        }
        if (!attached && sortedCurr[0]) {
          sortedCurr[0].nextIds.push(n.id);
        }
      }
    }

    // Pass 3: add strategic fork branches (second choice) where non-crossing
    for (const c of curr) {
      if (c.nextIds.length >= 2) continue;
      const nearby = next.filter(
        (n) => !c.nextIds.includes(n.id) && Math.abs(n.col - c.col) <= 2
      );
      if (nearby.length > 0 && rng() < 0.62) {
        const pick = nearby[Math.floor(rng() * nearby.length)];
        addEdge(c, pick);
      }
    }
  }

  return nodes;
}

export function getMapTotalFloors(map: MapNode[]): number {
  if (map.length === 0) return 20;
  return map.reduce((max, n) => Math.max(max, n.row), 0) + 1;
}

export function getAvailableNodeIds(map: MapNode[], currentNodeId: string | null): string[] {
  if (!currentNodeId) {
    return map.filter((n) => n.row === 0).map((n) => n.id);
  }
  const current = map.find((n) => n.id === currentNodeId);
  return current ? current.nextIds : [];
}

/**
 * Computes all nodes reachable within `maxDepth` steps (default 3 = next 3 nodes ahead)
 * starting from `seedNodeIds`. Returns depth map (1 = immediate/seed, 2, 3) and edge keys.
 */
export function getReachableNodesAhead(
  map: MapNode[],
  seedNodeIds: string[],
  maxDepth = 3
): { depthById: Map<string, number>; edgeKeys: Set<string> } {
  const byId = new Map(map.map((n) => [n.id, n]));
  const depthById = new Map<string, number>();
  const edgeKeys = new Set<string>();
  const queue: Array<{ id: string; depth: number }> = [];

  for (const id of seedNodeIds) {
    if (byId.has(id)) {
      depthById.set(id, 1);
      queue.push({ id, depth: 1 });
    }
  }

  while (queue.length > 0) {
    const item = queue.shift()!;
    if (item.depth >= maxDepth) continue;
    const node = byId.get(item.id);
    if (!node) continue;
    for (const nextId of node.nextIds) {
      edgeKeys.add(`${node.id}->${nextId}`);
      const existingDepth = depthById.get(nextId);
      if (existingDepth === undefined || item.depth + 1 < existingDepth) {
        depthById.set(nextId, item.depth + 1);
        queue.push({ id: nextId, depth: item.depth + 1 });
      }
    }
  }

  return { depthById, edgeKeys };
}

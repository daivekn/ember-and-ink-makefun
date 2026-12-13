// Run state and the branching room map. A run is eight rows of
// rooms climbing the flooded archive to the Drowned Curator: pick a
// path, and every room you skip is a reward you never see. The map
// guarantees a rest before the boss, at least one shop and one elite,
// so a run is always winnable by planning, not luck alone.

import { Rng } from './rng.js';
import { starterDeck, rewardPool } from './data-cards.js';
import { RELICS } from './data-world.js';

export const MAP_ROWS = 8; // rows 0..7, then the boss row

export function newRun(seedText) {
  const rng = new Rng(seedText);
  const run = {
    seed: seedText,
    rng,
    screen: 'title',
    hp: 80, maxHp: 80, gold: 55,
    deck: starterDeck(),
    relics: [],
    map: generateMap(rng),
    pos: null,
    floor: 0,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    pendingRoom: null,
    overlay: null, // 'deck' | 'help' | null
    selectedCard: null,
    log: [],
    floaters: [],
    events: [],
    message: '',
    stats: { kills: 0, cardsPlayed: 0, turns: 0, goldEarned: 0, rooms: 0 },
    over: null, // 'win' | 'lose'
  };
  return run;
}

export function generateMap(rng) {
  const counts = [3, 3, 4, 3, 4, 3, 3, 2];
  const rows = [];
  let uid = 0;
  for (let r = 0; r < MAP_ROWS; r++) {
    const n = counts[r];
    const row = [];
    for (let c = 0; c < n; c++) {
      const x = n === 1 ? 0.5 : 0.14 + (0.72 * c) / (n - 1) + rng.int(-3, 3) / 100;
      row.push({ id: uid++, row: r, col: c, x, type: 'combat', done: false, edges: [] });
    }
    rows.push(row);
  }
  const boss = { id: uid++, row: MAP_ROWS, col: 0, x: 0.5, type: 'boss', done: false, edges: [] };
  rows.push([boss]);

  // Edges: each node reaches the nearest one or two nodes above it,
  // then repair so every node above has at least one way in.
  for (let r = 0; r < MAP_ROWS; r++) {
    const cur = rows[r], next = rows[r + 1];
    for (const node of cur) {
      const sorted = [...next].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55) && Math.abs(sorted[1].x - node.x) < 0.34) {
        node.edges.push(sorted[1].id);
      }
    }
    for (const target of next) {
      if (!cur.some((n) => n.edges.includes(target.id))) {
        const nearest = [...cur].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }

  // Room types by row, with guarantees.
  const typeFor = (r) => {
    if (r === 0) return 'combat';
    if (r === MAP_ROWS - 1) return rng.pick(['rest', 'rest', 'shop']);
    return rng.weighted([
      ['combat', r < 3 ? 62 : 48],
      ['event', 16],
      ['elite', r >= 3 ? 14 : 0],
      ['rest', r >= 4 ? 10 : 4],
      ['shop', r >= 3 ? 10 : 4],
    ]);
  };
  for (let r = 0; r < MAP_ROWS; r++) {
    for (const node of rows[r]) node.type = typeFor(r);
  }
  const flat = rows.flat();
  const ensure = (type, rowRange) => {
    if (flat.some((n) => n.type === type && rowRange.includes(n.row))) return;
    const candidates = flat.filter((n) => rowRange.includes(n.row) && n.type === 'combat');
    if (candidates.length) rng.pick(candidates).type = type;
  };
  ensure('elite', [3, 4, 5]);
  ensure('shop', [4, 5, 6]);
  ensure('rest', [6, 7]);
  ensure('event', [1, 2, 3, 4]);

  return { rows, nodes: Object.fromEntries(flat.map((n) => [n.id, n])), bossId: boss.id };
}

export function availableNodes(run) {
  if (run.pos === null) return run.map.rows[0].map((n) => n.id);
  const cur = run.map.nodes[run.pos];
  return cur ? cur.edges : [];
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function gainGold(run, amount) {
  let total = amount;
  if (amount > 0 && hasRelic(run, 'tidecoin')) total = Math.round(amount * 1.25);
  run.gold = Math.max(0, run.gold + total);
  if (total > 0) run.stats.goldEarned += total;
  return total;
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function randomCardReward(run, elite = false) {
  const pool = rewardPool();
  const rarity = run.rng.weighted(elite
    ? [['common', 30], ['uncommon', 45], ['rare', 25]]
    : [['common', 58], ['uncommon', 32], ['rare', 10]]);
  const options = pool.filter((c) => c.rarity === rarity);
  return run.rng.pick(options).id;
}

export function cardChoices(run, elite = false) {
  const count = hasRelic(run, 'deepindex') ? 4 : 3;
  const ids = new Set();
  let guard = 0;
  while (ids.size < count && guard++ < 60) ids.add(randomCardReward(run, elite));
  return [...ids].map((id) => ({ id, up: false }));
}

export function randomRelic(run) {
  const missing = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!missing.length) return null;
  const relic = run.rng.pick(missing);
  run.relics.push(relic.id);
  return relic;
}

export function pushLog(run, text) {
  run.log.push(text);
  if (run.log.length > 7) run.log.shift();
}

let floaterUid = 1;
export function pushFloater(run, target, text, cls = '') {
  run.floaters.push({ id: floaterUid++, target, text, cls });
  if (run.floaters.length > 8) run.floaters.shift();
}

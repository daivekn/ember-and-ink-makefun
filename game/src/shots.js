// Deterministic staged scenes for screenshots (?shot=combat|map|
// reward|boss). Each builds a real run through the game's own
// systems — same map generator, same combat state — then arranges a
// mid-run moment worth judging: a hand of varied cards, energy
// orbs, telegraphed intents, a half-walked map.

import { newRun, pushFloater } from './state.js';
import { startCombat, makeEnemy, resolveIntent } from './combat.js';
import { cardChoices } from './state.js';

function midRunDeck(run) {
  run.deck = [
    { id: 'inkslash', up: true }, { id: 'inkslash', up: false },
    { id: 'paperaegis', up: false }, { id: 'sparksigil', up: true },
    { id: 'tidestep', up: false }, { id: 'lanternswing', up: false },
    { id: 'pyreletter', up: false }, { id: 'vellumwall', up: true },
    { id: 'margins', up: false }, { id: 'embertoss', up: false },
    { id: 'kindlingheart', up: false }, { id: 'ironbinding', up: false },
    { id: 'ashenriposte', up: false }, { id: 'lighthouse', up: false },
    { id: 'finalchapter', up: false },
  ];
  run.relics = ['embervial', 'brassbookmark', 'siltboots', 'ironquill'];
  run.gold = 132;
}

export function stagedRun(shot) {
  const run = newRun('ember-ledger-2026');
  midRunDeck(run);

  if (shot === 'map') {
    // Walk a believable path up the first four rows.
    let node = run.map.rows[0][1];
    for (let r = 0; r < 4; r++) {
      node.done = true;
      run.pos = node.id;
      run.floor = node.row;
      const next = run.map.nodes[node.edges[0]];
      if (next) node = next;
    }
    run.hp = 61;
    run.message = 'Elite unbound — Candle Clock claimed. Two rooms glow above; the Curator waits at the top.';
    run.screen = 'map';
    return run;
  }

  if (shot === 'reward') {
    run.floor = 4;
    run.hp = 47;
    run.reward = {
      breath: 3,
      gold: 46,
      choices: [
        { id: 'wildfireindex', up: false },
        { id: 'perfectbinding', up: false },
        { id: 'stormcall', up: false },
        { id: 'phoenixdraft', up: false },
      ].slice(0, 3),
      relic: { id: 'candleclock', name: 'Candle Clock', text: 'Every 3rd turn, gain 1 Energy.' },
      elite: true,
    };
    run.screen = 'reward';
    return run;
  }

  if (shot === 'boss') {
    run.floor = 8;
    run.hp = 38;
    run.deck.push({ id: 'wildfireindex', up: true }, { id: 'perfectbinding', up: false });
    startCombat(run, 'boss');
    const c = run.combat;
    const boss = c.enemies[0];
    boss.hp = 74;
    boss.kindle = 6;
    boss.vuln = 2;
    boss.patternIdx = 5; // The Final Stamp: Attack 22
    boss.intent = resolveIntent(run, boss);
    const moth = makeEnemy(run, 'moth');
    moth.hp = 17; moth.maxHp = 24;
    moth.kindle = 3;
    c.enemies.push(moth);
    c.turn = 6;
    c.energy = 3;
    c.block = 11;
    c.strength = 2;
    c.powers = ['kindling', 'lighthouse'];
    c.hand = [
      { id: 'wildfireindex', up: true },
      { id: 'finalchapter', up: false },
      { id: 'perfectbinding', up: false },
      { id: 'lanternswing', up: true },
      { id: 'candlekeep', up: false },
    ];
    c.drawPile = run.deck.slice(0, 7);
    c.discard = run.deck.slice(7, 12);
    run.log = [
      'The Drowned Curator: Seal the Vault (+20 Block, +Strength).',
      'Kindling Heart makes every flame bite deeper.',
      '— Turn 6. The Final Stamp is coming: block 18, or finish him.',
    ];
    return run;
  }

  // Default: mid-combat against a wraith and a hound.
  run.floor = 3;
  run.hp = 64;
  startCombat(run, 'combat');
  const c = run.combat;
  c.enemies = [makeEnemy(run, 'wraith'), makeEnemy(run, 'hound')];
  const [wraith, hound] = c.enemies;
  wraith.hp = 24; wraith.kindle = 4; wraith.vuln = 1;
  wraith.patternIdx = 1; wraith.intent = resolveIntent(run, wraith);
  hound.hp = 26; hound.maxHp = 34; hound.block = 8;
  hound.patternIdx = 2; hound.intent = resolveIntent(run, hound);
  c.turn = 3;
  c.energy = 3;
  c.block = 9;
  c.hand = [
    { id: 'pyreletter', up: false },
    { id: 'lanternswing', up: true },
    { id: 'vellumwall', up: true },
    { id: 'embertoss', up: false },
    { id: 'margins', up: false },
  ];
  c.drawPile = run.deck.slice(0, 8);
  c.discard = run.deck.slice(8, 13);
  run.log = [
    'Lantern Wraith: Cold Glare. You are Vulnerable.',
    'You play Spark Sigil+. The wraith catches Kindle 4.',
    '— Turn 3. Wraith lashes for 9, hound lunges for 10.',
  ];
  return run;
}

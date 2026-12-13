// The combat engine. Turn-based and fully telegraphed: every enemy
// shows its next move (attack amount, hex, guard) before you commit
// a single card, Block absorbs before HP, Weak blunts attacks by a
// quarter, Vulnerable deepens them by half, and Kindle burns at the
// start of the enemy phase. Energy refills each turn; unplayed cards
// are discarded, so the hand is a fresh puzzle every round.

import { ENEMIES } from './data-world.js';
import { cardView } from './data-cards.js';
import { hasRelic, gainGold, heal, cardChoices, randomRelic, pushLog, pushFloater } from './state.js';

let enemyUid = 1;

const ENCOUNTERS = {
  early: [['moth'], ['hound'], ['moth', 'moth'], ['crab'], ['eel']],
  mid: [['wraith'], ['hound', 'moth'], ['toad'], ['eel', 'moth'], ['crab', 'eel'], ['wraith', 'moth']],
  late: [['toad'], ['wraith', 'hound'], ['crab', 'moth'], ['toad', 'moth'], ['eel', 'eel'], ['wraith', 'eel']],
  elite: [['golem'], ['herald']],
  boss: [['curator']],
};

export function encounterFor(run, roomType) {
  if (roomType === 'boss') return ENCOUNTERS.boss[0];
  if (roomType === 'elite') return run.rng.pick(ENCOUNTERS.elite);
  const tier = run.floor <= 1 ? 'early' : run.floor <= 4 ? 'mid' : 'late';
  return run.rng.pick(ENCOUNTERS[tier]);
}

export function makeEnemy(run, kind) {
  const def = ENEMIES[kind];
  const hp = run.rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : run.floor);
  const enemy = {
    uid: enemyUid++, kind, name: def.name, hue: def.hue, scale: def.scale,
    hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0, kindle: 0,
    patternIdx: run.rng.int(0, def.pattern.length - 1),
    elite: Boolean(def.elite), boss: Boolean(def.boss), intent: null,
  };
  enemy.intent = resolveIntent(run, enemy);
  return enemy;
}

export function resolveIntent(run, enemy) {
  const def = ENEMIES[enemy.kind];
  const move = def.pattern[enemy.patternIdx % def.pattern.length];
  const bonus = enemy.boss ? 0 : Math.floor(run.floor / 4);
  const intent = { ...move };
  if (move.kind === 'attack') {
    intent.dmg = move.dmg + bonus + enemy.strength;
    if (enemy.weak > 0) intent.dmg = Math.floor(intent.dmg * 0.75);
    intent.hits = move.hits || 1;
    intent.text = `Attack ${intent.dmg}${intent.hits > 1 ? ` ×${intent.hits}` : ''}`;
    intent.icon = 'slash';
  } else if (move.kind === 'guard') {
    intent.text = `Guard ${move.block}${move.strength ? ' · +Strength' : ''}`;
    intent.icon = 'shield';
  } else if (move.kind === 'hex') {
    const parts = [];
    if (move.weak) parts.push(`${move.weak} Weak`);
    if (move.vuln) parts.push(`${move.vuln} Vulnerable`);
    intent.text = `Hex: ${parts.join(', ')}`;
    intent.icon = 'eye';
  } else if (move.kind === 'shed') {
    intent.text = 'Sheds Kindle';
    intent.icon = 'wave';
  } else if (move.kind === 'summon') {
    intent.text = 'Summons a Moth';
    intent.icon = 'feather';
  }
  return intent;
}

export function startCombat(run, roomType) {
  const kinds = encounterFor(run, roomType);
  const combat = {
    roomType,
    enemies: kinds.map((k) => makeEnemy(run, k)),
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, block: 0, strength: 0, weak: 0, vuln: 0,
    powers: [], turn: 1, firstAttackUsed: false, over: false,
  };
  run.combat = combat;
  run.screen = 'combat';
  run.selectedCard = null;
  run.log = [];
  run.floaters = [];

  if (hasRelic(run, 'siltboots')) combat.block += 8;
  if (hasRelic(run, 'embervial')) {
    for (const e of combat.enemies) e.kindle += 2;
    pushLog(run, 'Ember Vial kindles every enemy.');
  }
  if (hasRelic(run, 'redseal')) {
    for (const e of combat.enemies) if (e.elite || e.boss) e.vuln += 2;
  }
  if (hasRelic(run, 'stormglass')) combat.energy += 1;

  const opening = 5 + (hasRelic(run, 'brassbookmark') ? 1 : 0);
  drawCards(run, opening);
  pushLog(run, roomType === 'boss'
    ? 'The Drowned Curator rises from the stacks.'
    : `${combat.enemies.map((e) => e.name).join(' and ')} block${combat.enemies.length === 1 ? 's' : ''} the way.`);
  run.events.push('turn');
  return combat;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      pushLog(run, 'Discard shuffled back into the deck.');
    }
    if (c.hand.length >= 10) return;
    c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(run, enemy, raw, source = 'card') {
  if (enemy.hp <= 0) return 0;
  let dmg = raw;
  if (enemy.vuln > 0 && source === 'card') dmg = Math.floor(dmg * 1.5);
  const absorbed = Math.min(enemy.block, dmg);
  enemy.block -= absorbed;
  const dealt = dmg - absorbed;
  enemy.hp -= dealt;
  pushFloater(run, enemy.uid, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'dmg' : 'blocked');
  if (dealt > 0) run.events.push(source === 'kindle' ? 'burn' : 'hit');
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    run.stats.kills++;
    pushLog(run, `${enemy.name} is unbound.`);
    pushFloater(run, enemy.uid, 'Unbound!', 'kill');
  }
  return dealt;
}

function damagePlayer(run, raw) {
  const c = run.combat;
  let dmg = raw;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const absorbed = Math.min(c.block, dmg);
  c.block -= absorbed;
  const dealt = dmg - absorbed;
  run.hp -= dealt;
  pushFloater(run, 'player', dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'blocked');
  if (dealt > 0) run.events.push('hurt');
  else if (absorbed > 0) run.events.push('block');
  return dealt;
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

export function playCard(run, handIndex, targetUid = null) {
  const c = run.combat;
  if (!c || c.over) return { ok: false, reason: 'no combat' };
  const instance = c.hand[handIndex];
  if (!instance) return { ok: false, reason: 'no card' };
  const card = cardView(instance);
  if (card.cost > c.energy) return { ok: false, reason: 'not enough energy' };

  const living = livingEnemies(run);
  let target = living.find((e) => e.uid === targetUid) || null;
  const fx = card.fx;
  const targeted = !fx.all && !fx.random && (fx.dmg || fx.kindle || fx.weak || fx.vuln);
  if (targeted && !target) {
    if (living.length === 1) target = living[0];
    else return { ok: false, reason: 'choose a target' };
  }

  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  run.selectedCard = null;
  run.stats.cardsPlayed++;
  run.events.push('card');
  pushLog(run, `You play ${card.name}.`);

  const targets = fx.all ? living : target ? [target] : [];

  if (fx.doubleKindle) {
    for (const e of living) e.kindle *= 2;
    pushLog(run, 'Every flame doubles.');
  }

  if (fx.dmg) {
    let base = fx.dmg + (card.type === 'attack' ? c.strength : 0);
    if (fx.dmgFromBlock) base = Math.max(fx.dmg, c.block + (fx.blockBonus || 0)) + c.strength;
    if (c.weak > 0 && card.type === 'attack') base = Math.floor(base * 0.75);
    if (card.type === 'attack' && hasRelic(run, 'ironquill') && !c.firstAttackUsed) {
      base += 6;
      c.firstAttackUsed = true;
      pushLog(run, 'Iron Quill bites deep (+6).');
    }
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (fx.random) {
        const pool = livingEnemies(run);
        if (!pool.length) break;
        damageEnemy(run, run.rng.pick(pool), base);
      } else {
        for (const e of targets) {
          let amount = base;
          if (fx.bonusKindled && e.kindle > 0) amount += fx.bonusKindled;
          damageEnemy(run, e, amount);
        }
      }
    }
  }

  for (const e of targets) {
    if (fx.kindle) { e.kindle += fx.kindle; pushFloater(run, e.uid, `Kindle ${e.kindle}`, 'kindle'); }
    if (fx.weak) e.weak += fx.weak;
    if (fx.vuln) e.vuln += fx.vuln;
  }
  if (fx.kindle && fx.all) run.events.push('burn');

  if (fx.block || fx.blockPerHand) {
    const gained = (fx.block || 0) + (fx.blockPerHand ? fx.blockPerHand * c.hand.length : 0);
    c.block += gained;
    pushFloater(run, 'player', `+${gained} Block`, 'blockgain');
    run.events.push('block');
  }
  if (fx.strength) { c.strength += fx.strength; pushFloater(run, 'player', `+${fx.strength} Strength`, 'buff'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) {
    const healed = heal(run, fx.heal);
    pushFloater(run, 'player', `+${healed} HP`, 'heal');
    run.events.push('heal');
  }
  if (fx.selfDmg) { run.hp -= fx.selfDmg; pushFloater(run, 'player', `-${fx.selfDmg}`, 'hurt'); }
  if (fx.power) {
    c.powers.push(fx.power);
    pushLog(run, `${card.name} takes hold for the rest of the fight.`);
  }
  if (fx.draw) drawCards(run, fx.draw);

  // Key to the Deep: skills lash every enemy.
  if (card.type === 'skill') {
    const key = c.powers.includes('deepkeyPlus') ? 5 : c.powers.includes('deepkey') ? 3 : 0;
    if (key) for (const e of livingEnemies(run)) damageEnemy(run, e, key);
  }

  if (card.type === 'power' || fx.exhaust) c.exhaust.push(instance);
  else c.discard.push(instance);

  checkCombatEnd(run);
  return { ok: true };
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  run.selectedCard = null;
  if (c.weak > 0) c.weak--;
  for (const e of c.enemies) if (e.vuln > 0) e.vuln--;

  // Enemy phase: Kindle burns first, then each living enemy acts on
  // the intent it showed you.
  const kindleBonus = c.powers.includes('kindling') ? 2 : 0;
  for (const e of livingEnemies(run)) {
    if (e.kindle > 0) {
      const burn = e.kindle + kindleBonus;
      pushLog(run, `${e.name} burns for ${burn}.`);
      e.kindle = Math.max(0, e.kindle - 1);
      damageEnemy(run, e, burn, 'kindle');
    }
  }
  if (checkCombatEnd(run)) return;

  for (const e of livingEnemies(run)) {
    e.block = 0;
    const move = e.intent;
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      pushLog(run, `${e.name}: ${move.label} (${move.dmg}${hits > 1 ? ` ×${hits}` : ''}).`);
      for (let h = 0; h < hits; h++) {
        // Intent damage already folds in strength/weak at resolve
        // time; recompute the weak part live if it changed.
        damagePlayer(run, move.dmg);
        if (run.hp <= 0) break;
      }
    } else if (move.kind === 'guard') {
      e.block += move.block;
      if (move.strength) e.strength += move.strength;
      pushLog(run, `${e.name}: ${move.label} (+${move.block} Block${move.strength ? ', +Strength' : ''}).`);
      pushFloater(run, e.uid, `+${move.block} Block`, 'blockgain');
    } else if (move.kind === 'hex') {
      if (move.weak) c.weak += move.weak;
      if (move.vuln) c.vuln += move.vuln;
      pushLog(run, `${e.name}: ${move.label}.`);
      pushFloater(run, 'player', move.text.replace('Hex: ', ''), 'hex');
    } else if (move.kind === 'shed') {
      e.kindle = 0;
      pushLog(run, `${e.name} dims its own flame. Kindle shed.`);
    } else if (move.kind === 'summon') {
      if (livingEnemies(run).length < 3) {
        const moth = makeEnemy(run, move.summon || 'moth');
        c.enemies.push(moth);
        pushLog(run, `${e.name} releases a Paper Moth.`);
      } else {
        pushLog(run, `${e.name} calls, but the stacks are full.`);
      }
    }
    if (e.weak > 0) e.weak--;
    e.patternIdx++;
    e.intent = resolveIntent(run, e);
    if (run.hp <= 0) break;
  }

  if (c.vuln > 0) c.vuln--;
  if (checkCombatEnd(run)) return;

  // New player turn.
  c.turn++;
  run.stats.turns++;
  c.block = 0;
  c.energy = c.maxEnergy;
  if (hasRelic(run, 'candleclock') && c.turn % 3 === 0) c.energy += 1;
  if (c.powers.includes('lighthouse') || c.powers.includes('lighthousePlus')) {
    c.block += c.powers.includes('lighthousePlus') ? 9 : 6;
    if (c.turn % 2 === 0) c.energy += 1;
  }
  const draw = 5 + (c.powers.includes('ledger') ? 1 : 0);
  drawCards(run, draw);
  // Refresh shown intents now that weak/strength may have shifted.
  for (const e of livingEnemies(run)) e.intent = resolveIntent(run, e);
  pushLog(run, `— Turn ${c.turn}. Your move.`);
  run.events.push('turn');
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return true;
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    run.over = 'lose';
    run.screen = 'gameover';
    run.events.push('lose');
    return true;
  }
  if (livingEnemies(run).length === 0) {
    c.over = true;
    finishCombat(run);
    return true;
  }
  return false;
}

function finishCombat(run) {
  const c = run.combat;
  if (hasRelic(run, 'paperheart')) heal(run, 4);
  if (c.roomType === 'boss') {
    run.over = 'win';
    run.screen = 'gameover';
    run.events.push('win');
    return;
  }
  const breath = heal(run, 3);
  const elite = c.roomType === 'elite';
  const baseGold = elite ? run.rng.int(38, 52) : run.rng.int(14, 26) + run.floor;
  const gold = gainGold(run, baseGold);
  run.reward = {
    breath,
    gold,
    choices: cardChoices(run, elite),
    relic: elite ? randomRelic(run) : null,
    elite,
  };
  run.screen = 'reward';
  run.events.push('gold');
}

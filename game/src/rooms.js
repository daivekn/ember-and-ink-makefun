// The non-combat rooms: card rewards, the peddler's shop, rest
// sites and event choices. Each is a real decision with a price —
// gold now or a stronger deck later, heal now or upgrade forever.

import { cardChoices, randomCardReward, randomRelic, gainGold, heal, pushLog } from './state.js';
import { CARD_BY_ID } from './data-cards.js';
import { EVENTS, RELIC_BY_ID } from './data-world.js';
import { startCombat } from './combat.js';

export function enterRoom(run, node) {
  run.pos = node.id;
  run.floor = node.row;
  node.done = true;
  run.stats.rooms++;
  run.pendingRoom = node.type;
  run.message = '';
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'shop') {
    run.shop = makeShop(run);
    run.screen = 'shop';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
  }
}

export function backToMap(run) {
  run.combat = null;
  run.reward = null;
  run.shop = null;
  run.event = null;
  run.pendingRoom = null;
  run.selectedCard = null;
  run.screen = 'map';
}

export function takeRewardCard(run, index) {
  if (!run.reward) return;
  if (index >= 0 && run.reward.choices[index]) {
    const card = run.reward.choices[index];
    run.deck.push({ ...card });
    run.message = `${CARD_BY_ID[card.id].name} added to your deck.`;
    run.events.push('card');
  } else {
    run.message = 'You leave the pages where they lie.';
  }
  backToMap(run);
}

export function makeShop(run) {
  const cards = cardChoices(run, false).map((inst) => {
    const def = CARD_BY_ID[inst.id];
    const base = def.rarity === 'rare' ? 150 : def.rarity === 'uncommon' ? 95 : 55;
    return { ...inst, price: base + run.rng.int(-8, 12), sold: false };
  });
  const missing = Object.values(RELIC_BY_ID).filter((r) => !run.relics.includes(r.id));
  const relic = missing.length
    ? { id: run.rng.pick(missing).id, price: 145 + run.rng.int(-10, 20), sold: false }
    : null;
  return { cards, relic, removePrice: 75, removed: false };
}

export function buyShopCard(run, index) {
  const item = run.shop?.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push({ id: item.id, up: false });
  run.message = `Bought ${CARD_BY_ID[item.id].name}.`;
  run.events.push('gold');
  return true;
}

export function buyShopRelic(run) {
  const item = run.shop?.relic;
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.relics.push(item.id);
  run.message = `Bought ${RELIC_BY_ID[item.id].name}.`;
  run.events.push('gold');
  return true;
}

export function removeCardAt(run, deckIndex, price) {
  if (run.gold < price || !run.deck[deckIndex]) return false;
  run.gold -= price;
  const [gone] = run.deck.splice(deckIndex, 1);
  run.message = `${CARD_BY_ID[gone.id].name} removed from your deck.`;
  return true;
}

export function restHeal(run) {
  const amount = Math.floor(run.maxHp * 0.3);
  const healed = heal(run, amount);
  run.message = `You rest on dry stone and recover ${healed} HP.`;
  run.events.push('heal');
  backToMap(run);
}

export function restUpgrade(run, deckIndex) {
  const inst = run.deck[deckIndex];
  if (!inst || inst.up) return false;
  inst.up = true;
  run.message = `${CARD_BY_ID[inst.id].name} upgraded.`;
  run.events.push('card');
  backToMap(run);
  return true;
}

export function applyEventChoice(run, choiceIndex) {
  const ev = run.event;
  if (!ev) return;
  const choice = ev.choices[choiceIndex];
  const fx = choice.fx || {};
  const notes = [];
  if (fx.gold) notes.push(`${gainGold(run, fx.gold) >= 0 ? '+' : ''}${fx.gold} gold`);
  if (fx.heal) notes.push(`healed ${heal(run, fx.heal)} HP`);
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; notes.push(`+${fx.maxHp} max HP`); }
  if (fx.selfDmg) { run.hp -= fx.selfDmg; notes.push(`-${fx.selfDmg} HP`); }
  if (fx.rareCard || fx.uncommonCard) {
    let id = randomCardReward(run, true);
    let guard = 0;
    while (fx.rareCard && CARD_BY_ID[id].rarity !== 'rare' && guard++ < 40) id = randomCardReward(run, true);
    run.deck.push({ id, up: false });
    notes.push(`gained ${CARD_BY_ID[id].name}`);
  }
  if (fx.upgradeRandom || fx.upgradeRandom2) {
    const times = fx.upgradeRandom2 ? 2 : 1;
    for (let i = 0; i < times; i++) {
      const plain = run.deck.filter((c) => !c.up);
      if (plain.length) {
        const pick = run.rng.pick(plain);
        pick.up = true;
        notes.push(`upgraded ${CARD_BY_ID[pick.id].name}`);
      }
    }
  }
  if (fx.removeRandom && run.deck.length > 5) {
    const idx = run.rng.int(0, run.deck.length - 1);
    const [gone] = run.deck.splice(idx, 1);
    notes.push(`lost ${CARD_BY_ID[gone.id].name} to the well`);
  }
  if (fx.relic || (fx.maybeRelic && run.rng.chance(0.5))) {
    const relic = randomRelic(run);
    if (relic) notes.push(`gained relic ${relic.name}`);
  } else if (fx.maybeRelic) {
    notes.push('the well stays silent');
  }
  run.message = notes.length ? `${choice.label}: ${notes.join(', ')}.` : choice.label + '.';
  pushLog(run, run.message);
  if (run.hp <= 0) {
    run.hp = 0;
    run.over = 'lose';
    run.screen = 'gameover';
    run.events.push('lose');
    return;
  }
  run.events.push('gold');
  backToMap(run);
}

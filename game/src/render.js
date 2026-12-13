// Rendering: every screen is a pure function of run state, rebuilt
// as HTML on each change. Screenshots therefore show exactly what a
// player sees — deck, hand, energy orbs, enemy intents and the room
// map are all first-class, labelled parts of the layout.

import { cardView, CARD_TYPES } from './data-cards.js';
import { RELIC_BY_ID, ROOM_META } from './data-world.js';
import { availableNodes } from './state.js';
import { glyph, creatureArt, heroArt, backdrop } from './art.js';
import { isMuted } from './audio.js';

export function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

export function cardHtml(instance, opts = {}) {
  const card = cardView(instance);
  const classes = ['card', `rarity-${card.rarity}`, `type-${card.type}`];
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.small) classes.push('small');
  const action = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : '';
  const key = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  return `<button class="${classes.join(' ')}" ${action} style="--hue:${card.hue}" title="${esc(card.name)} — ${esc(card.text)}">
    <span class="card-cost" aria-label="cost ${card.cost}">${card.cost}</span>${key}
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-art">${glyph(card.icon)}</span>
    <span class="card-type">${CARD_TYPES[card.type]} · ${card.rarity}</span>
    <span class="card-text">${esc(card.text)}</span>
  </button>`;
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<span class="hpbar ${cls}"><span class="hpfill" style="width:${pct}%"></span><span class="hptext">${hp} / ${maxHp}</span></span>`;
}

function statusChips(entity, isPlayer = false) {
  const chips = [];
  if (entity.block > 0) chips.push(`<span class="chip block" title="Block absorbs damage first">${glyph('shield', 'chip-icon')} ${entity.block} Block</span>`);
  if (entity.strength) chips.push(`<span class="chip str" title="Strength adds to attack damage">+${entity.strength} Strength</span>`);
  if (entity.weak > 0) chips.push(`<span class="chip weak" title="Weak: attacks deal 25% less">Weak ${entity.weak}</span>`);
  if (entity.vuln > 0) chips.push(`<span class="chip vuln" title="Vulnerable: takes 50% more attack damage">Vulnerable ${entity.vuln}</span>`);
  if (!isPlayer && entity.kindle > 0) chips.push(`<span class="chip kindle" title="Kindle burns at the start of the enemy phase">${glyph('flame', 'chip-icon')} Kindle ${entity.kindle}</span>`);
  return chips.length ? `<span class="chips">${chips.join('')}</span>` : '';
}

function floatersFor(run, target) {
  return run.floaters.filter((f) => String(f.target) === String(target))
    .map((f) => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('');
}

function topBar(run) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" style="--hue:${r.hue}" title="${esc(r.name)} — ${esc(r.text)}">${glyph(r.icon, 'relic-icon')}</span>`;
  }).join('');
  const floorLabel = run.screen === 'title' ? 'The Flooded Archive'
    : run.floor >= 8 ? 'The Last Dry Page' : `Room row ${Math.min(run.floor + 1, 8)} of 8`;
  return `<header class="topbar">
    <span class="brand">${glyph('lantern', 'brand-icon')} EMBER &amp; INK</span>
    <span class="top-stat" title="Health">${glyph('moon', 'chip-icon')} ${run.hp}/${run.maxHp} HP</span>
    <span class="top-stat gold" title="Gold">● ${run.gold} gold</span>
    <button class="top-btn" data-action="open-deck" title="View your deck (D)">${glyph('book', 'chip-icon')} Deck ${run.deck.length}</button>
    <span class="relics" title="Relics">${relics || '<span class="no-relics">no relics yet</span>'}</span>
    <span class="top-spacer"></span>
    <span class="top-stat dim">${floorLabel} · seed ${esc(run.seed)}</span>
    <button class="top-btn" data-action="open-help" title="How to play (H)">? Help</button>
    <button class="top-btn" data-action="mute" title="Mute (M)">${isMuted() ? '♪ off' : '♪ on'}</button>
  </header>`;
}

function titleScreen(run) {
  return `<section class="screen title-screen">
    <div class="title-copy">
      <p class="eyebrow">A ROGUELIKE DECKBUILDER IN THE FLOODED ARCHIVE</p>
      <h1>Ember <span>&amp;</span> Ink</h1>
      <p class="tagline">You are the last cartographer. Bind storm, tide and candlelight
      into a deck, climb eight rows of drowned rooms, and take the last dry page
      from the Drowned Curator — before the water takes the map, and you.</p>
      <ul class="feature-list">
        <li><b>36 cards, 3 archetypes</b> — Kindle burn, Block engines, draw tempo</li>
        <li><b>Every enemy telegraphs its intent</b> — plan, don't gamble</li>
        <li><b>Branching room map</b> — elites, shops, rests and strange events</li>
        <li><b>10 relics, upgrades, a boss</b> — one run, about fifteen minutes</li>
      </ul>
      <div class="title-actions">
        <button class="btn primary big" data-action="start-run">▶ Start the climb</button>
        <button class="btn big" data-action="open-help">How to play</button>
      </div>
      <label class="seed-row">Run seed
        <input id="seed-input" value="${esc(run.seed)}" maxlength="32" aria-label="Run seed">
        <button class="btn small" data-action="random-seed">↻ Random</button>
      </label>
      <p class="controls-line">Mouse or keyboard: <b>1–9</b> play a card · <b>E</b> end turn · <b>D</b> deck · <b>M</b> mute</p>
    </div>
    <div class="title-art">
      <div class="title-hero">${heroArt()}</div>
      <div class="title-cards">
        ${cardHtml({ id: 'pyreletter', up: false }, { small: true })}
        ${cardHtml({ id: 'lighthouse', up: false }, { small: true })}
        ${cardHtml({ id: 'finalchapter', up: true }, { small: true })}
      </div>
    </div>
  </section>`;
}

function mapScreen(run) {
  const available = new Set(availableNodes(run));
  const nodeY = (row) => 93 - row * 10.4;
  let edges = '';
  for (const node of Object.values(run.map.nodes)) {
    for (const targetId of node.edges) {
      const t = run.map.nodes[targetId];
      const walked = node.done && t.done;
      const open = run.pos === node.id && available.has(targetId);
      edges += `<line x1="${node.x * 100}" y1="${nodeY(node.row)}" x2="${t.x * 100}" y2="${nodeY(t.row)}" class="edge ${walked ? 'walked' : open ? 'open' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const node of Object.values(run.map.nodes)) {
    const meta = ROOM_META[node.type];
    const isAvailable = available.has(node.id) && !node.done;
    const isCurrent = run.pos === node.id;
    const cls = ['map-node', `room-${node.type}`, node.done ? 'done' : '', isAvailable ? 'available' : '', isCurrent ? 'current' : ''].join(' ');
    nodes += `<button class="${cls}" style="left:${node.x * 100}%;top:${nodeY(node.row)}%;--hue:${meta.hue}"
      ${isAvailable ? `data-action="enter-room" data-index="${node.id}"` : 'disabled'}
      title="${meta.label} — ${meta.blurb}">
      ${glyph(meta.icon, 'node-icon')}<span class="node-label">${meta.label}</span>
    </button>`;
  }
  const legend = Object.entries(ROOM_META).map(([, m]) =>
    `<li style="--hue:${m.hue}">${glyph(m.icon, 'chip-icon')} <b>${m.label}</b> — ${m.blurb}</li>`).join('');
  return `<section class="screen map-screen">
    <aside class="map-side panel">
      <h2>Chart your climb</h2>
      <p>Eight rows of rooms, then the Curator. Glowing rooms are reachable —
      every path you skip is a reward you never see.</p>
      ${run.message ? `<p class="message">${esc(run.message)}</p>` : ''}
      <ul class="legend">${legend}</ul>
      <div class="map-stats">
        <span>HP <b>${run.hp}/${run.maxHp}</b></span><span>Gold <b>${run.gold}</b></span>
        <span>Deck <b>${run.deck.length} cards</b></span><span>Relics <b>${run.relics.length}</b></span>
      </div>
      <button class="btn" data-action="open-deck">View deck (D)</button>
    </aside>
    <div class="map-board panel">
      <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
      <span class="map-caption">▲ The last dry page</span>
    </div>
  </section>`;
}

function combatScreen(run) {
  const c = run.combat;
  const selected = run.selectedCard !== null ? c.hand[run.selectedCard] : null;
  const enemies = c.enemies.map((e) => {
    const dead = e.hp <= 0;
    const targetable = selected && !dead;
    return `<div class="enemy ${dead ? 'dead' : ''} ${targetable ? 'targetable' : ''}" style="--hue:${e.hue};--scale:${e.scale}"
      ${targetable ? `data-action="target-enemy" data-index="${e.uid}" role="button" tabindex="0"` : ''}>
      ${dead ? '<span class="intent gone">Unbound</span>' : `<span class="intent intent-${e.intent.kind}" title="Next move: ${esc(e.intent.label)} — ${esc(e.intent.text)}">${glyph(e.intent.icon, 'chip-icon')} ${esc(e.intent.text)}</span>`}
      <span class="enemy-art">${creatureArt(e.kind)}${floatersFor(run, e.uid)}</span>
      <span class="enemy-name">${esc(e.name)}${e.elite ? ' ★' : ''}${e.boss ? ' ♛' : ''}</span>
      ${hpBar(e.hp, e.maxHp, 'enemy-hp')}
      ${statusChips(e)}
    </div>`;
  }).join('');

  const hand = c.hand.map((inst, i) => {
    const card = cardView(inst);
    return cardHtml(inst, {
      action: 'play-card', index: i, keyHint: i + 1,
      selected: run.selectedCard === i,
      unplayable: card.cost > c.energy,
    });
  }).join('');

  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : 'spent'}"></span>`).join('');
  const powers = c.powers.length
    ? `<span class="powers">Powers: ${c.powers.map((p) => esc(p.replace('Plus', '+'))).join(' · ')}</span>` : '';
  const log = run.log.slice(-4).map((l) => `<li>${esc(l)}</li>`).join('');

  return `<section class="screen combat-screen">
    <div class="combat-main">
      <div class="hero panel">
        <span class="hero-art-wrap">${heroArt()}${floatersFor(run, 'player')}</span>
        <span class="enemy-name">The Cartographer</span>
        ${hpBar(run.hp, run.maxHp, 'hero-hp')}
        ${statusChips(c, true)}
        ${powers}
        <ul class="combat-log">${log}</ul>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-bottom">
      <div class="pile" title="Draw pile — cards left to draw">
        <span class="pile-stack draw"></span><b>${c.drawPile.length}</b><small>Draw pile</small>
      </div>
      <div class="energy" title="Energy: spend it on cards, refills each turn">
        <span class="orbs">${orbs}</span>
        <b>${c.energy} / ${c.maxEnergy}</b><small>Energy</small>
      </div>
      <div class="hand">${hand || '<p class="empty-hand">Hand empty — end the turn.</p>'}</div>
      <div class="turn-box">
        <span class="turn-label">Turn ${c.turn}${selected ? ' · choose a target' : ''}</span>
        <button class="btn primary end-turn" data-action="end-turn">End Turn ⏎</button>
        <span class="pile-inline" title="Discard pile">Discard <b>${c.discard.length}</b> · Exhaust <b>${c.exhaust.length}</b></span>
      </div>
    </div>
  </section>`;
}

function rewardScreen(run) {
  const r = run.reward;
  const choices = r.choices.map((inst, i) =>
    `<div class="choice">${cardHtml(inst, { action: 'take-reward', index: i })}
     <span class="choice-note">Add to deck</span></div>`).join('');
  return `<section class="screen center-screen">
    <p class="eyebrow">${r.elite ? 'ELITE UNBOUND' : 'ROOM CLEARED'}</p>
    <h2 class="screen-title">Spoils of the stacks</h2>
    <p class="reward-line">+${r.gold} gold · caught your breath (+${r.breath || 0} HP)${r.relic ? ` · Relic gained: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}` : ''}</p>
    <p>Choose a card for your deck, or leave them all:</p>
    <div class="choice-row">${choices}</div>
    <button class="btn" data-action="take-reward" data-index="-1">Skip — keep the deck lean</button>
  </section>`;
}

function deckGrid(run, action, filter = null) {
  const items = run.deck.map((inst, i) => ({ inst, i }))
    .filter(({ inst }) => !filter || filter(inst));
  if (!items.length) return '<p>Nothing here can be chosen.</p>';
  return `<div class="deck-grid">${items.map(({ inst, i }) =>
    cardHtml(inst, { action, index: i, small: true })).join('')}</div>`;
}

function shopScreen(run) {
  const shop = run.shop;
  if (run.uiMode === 'remove') {
    return `<section class="screen center-screen">
      <h2 class="screen-title">Remove a card — ${shop.removePrice} gold</h2>
      <p>A leaner deck draws its best cards more often. Choose one to burn:</p>
      ${deckGrid(run, 'remove-card')}
      <button class="btn" data-action="cancel-mode">Never mind</button>
    </section>`;
  }
  const cards = shop.cards.map((item, i) => `<div class="choice">
      ${cardHtml(item, { small: true })}
      <button class="btn small ${run.gold >= item.price && !item.sold ? 'primary' : ''}" data-action="buy-card" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
        ${item.sold ? 'Sold' : `Buy · ${item.price} gold`}</button>
    </div>`).join('');
  const relic = shop.relic ? (() => {
    const r = RELIC_BY_ID[shop.relic.id];
    return `<div class="choice relic-choice" style="--hue:${r.hue}">
      <span class="relic-big">${glyph(r.icon)}</span>
      <b>${esc(r.name)}</b><p>${esc(r.text)}</p>
      <button class="btn small ${run.gold >= shop.relic.price && !shop.relic.sold ? 'primary' : ''}" data-action="buy-relic" ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>
        ${shop.relic.sold ? 'Sold' : `Buy · ${shop.relic.price} gold`}</button>
    </div>`;
  })() : '';
  return `<section class="screen center-screen">
    <p class="eyebrow">A PEDDLER WITH DRY GOODS</p>
    <h2 class="screen-title">The Lantern Stall</h2>
    <p class="reward-line">You carry <b>${run.gold} gold</b>. Everything here is dry. Everything has a price.</p>
    <div class="choice-row">${cards}${relic}</div>
    <div class="row-actions">
      <button class="btn" data-action="start-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
        ${shop.removed ? 'Card removed' : `Remove a card · ${shop.removePrice} gold`}</button>
      <button class="btn primary" data-action="leave-room">Leave the stall →</button>
    </div>
  </section>`;
}

function restScreen(run) {
  if (run.uiMode === 'upgrade') {
    return `<section class="screen center-screen">
      <h2 class="screen-title">Upgrade a card</h2>
      <p>By candlelight, one page becomes its better self — permanently:</p>
      ${deckGrid(run, 'upgrade-card', (inst) => !inst.up)}
      <button class="btn" data-action="cancel-mode">Never mind</button>
    </section>`;
  }
  const healAmount = Math.floor(run.maxHp * 0.3);
  return `<section class="screen center-screen">
    <p class="eyebrow">DRY GROUND, FOR ONCE</p>
    <h2 class="screen-title">A Candlelit Landing</h2>
    <p>The water cannot reach this shelf. Rest, or work — the climb allows one.</p>
    <div class="choice-row">
      <button class="room-choice" data-action="rest-heal">${glyph('moon')}
        <b>Rest</b><span>Heal ${healAmount} HP (30% of max). Now ${run.hp}/${run.maxHp}.</span></button>
      <button class="room-choice" data-action="start-upgrade">${glyph('feather')}
        <b>Upgrade</b><span>Improve one card in your deck, forever.</span></button>
    </div>
  </section>`;
}

function eventScreen(run) {
  const ev = run.event;
  const choices = ev.choices.map((choice, i) =>
    `<button class="room-choice wide" data-action="event-choice" data-index="${i}">
       <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('');
  return `<section class="screen center-screen">
    <span class="event-icon" style="--hue:${ev.hue}">${glyph(ev.icon)}</span>
    <h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="event-body">${esc(ev.body)}</p>
    <div class="choice-col">${choices}</div>
  </section>`;
}

function gameoverScreen(run) {
  const win = run.over === 'win';
  const s = run.stats;
  return `<section class="screen center-screen">
    <p class="eyebrow">${win ? 'THE LAST DRY PAGE IS YOURS' : 'THE WATER TAKES THE MAP'}</p>
    <h2 class="screen-title ${win ? 'win' : 'lose'}">${win ? '✦ Victory ✦' : 'The run ends'}</h2>
    <p class="event-body">${win
      ? 'The Curator closes his ledger at last. Above the flood, dawn is drawing a new coastline — and this time, you hold the pen.'
      : 'Your deck drifts apart on black water. But every cartographer knows: a drowned map is only a draft. Chart it again.'}</p>
    <div class="stat-grid">
      <span>Rooms cleared<b>${s.rooms}</b></span>
      <span>Enemies unbound<b>${s.kills}</b></span>
      <span>Cards played<b>${s.cardsPlayed}</b></span>
      <span>Gold earned<b>${s.goldEarned}</b></span>
      <span>Deck size<b>${run.deck.length}</b></span>
      <span>Relics<b>${run.relics.length}</b></span>
    </div>
    <div class="row-actions">
      <button class="btn primary big" data-action="new-run">↻ New run, new seed</button>
      <button class="btn big" data-action="retry-seed">Retry seed ${esc(run.seed)}</button>
    </div>
  </section>`;
}

function deckOverlay(run) {
  const sorted = [...run.deck].sort((a, b) =>
    cardView(a).name.localeCompare(cardView(b).name));
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-card wide" role="dialog" aria-label="Your deck">
      <h2>Your deck — ${run.deck.length} cards</h2>
      <p class="dim">Upgraded cards carry a +. A lean deck is a strong deck.</p>
      <div class="deck-grid">${sorted.map((inst) => cardHtml(inst, { small: true })).join('')}</div>
      <button class="btn primary" data-action="close-overlay">Close (Esc)</button>
    </div>
  </div>`;
}

function helpOverlay() {
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-card" role="dialog" aria-label="How to play">
      <h2>How to play</h2>
      <ul class="help-list">
        <li><b>Climb the map.</b> Pick a glowing room each row; eight rows lead to the Drowned Curator. Elites guard relics, rests heal or upgrade, shops sell cards.</li>
        <li><b>Read the intent.</b> Every enemy shows its next move above its head — attack amount, hex or guard. Block at least the big numbers.</li>
        <li><b>Spend energy.</b> Cards cost the number in their corner. Energy refills each turn; unplayed cards are discarded and you draw five fresh ones.</li>
        <li><b>Block</b> absorbs damage before HP and resets each turn. <b>Weak</b> blunts attacks by 25%. <b>Vulnerable</b> makes attacks hit 50% harder. <b>Kindle</b> burns at the start of the enemy phase, then fades by 1.</li>
        <li><b>Build a deck.</b> After each fight, add one of three cards — or skip to stay lean. Powers last the whole fight; Exhaust cards leave until next combat.</li>
        <li><b>Controls.</b> Click cards and rooms, or use 1–9 to play a card, click an enemy to target it, E / Enter to end the turn, D for deck, H for help, M to mute.</li>
      </ul>
      <button class="btn primary" data-action="close-overlay">Back to the climb (Esc)</button>
    </div>
  </div>`;
}

export function render(run) {
  let screen = '';
  switch (run.screen) {
    case 'title': screen = titleScreen(run); break;
    case 'map': screen = mapScreen(run); break;
    case 'combat': screen = combatScreen(run); break;
    case 'reward': screen = rewardScreen(run); break;
    case 'shop': screen = shopScreen(run); break;
    case 'rest': screen = restScreen(run); break;
    case 'event': screen = eventScreen(run); break;
    case 'gameover': screen = gameoverScreen(run); break;
    default: screen = titleScreen(run);
  }
  const overlay = run.overlay === 'deck' ? deckOverlay(run)
    : run.overlay === 'help' ? helpOverlay() : '';
  return `${backdrop()}${topBar(run)}${screen}${overlay}`;
}

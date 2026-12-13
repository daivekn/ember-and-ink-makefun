// Ember & Ink — entry point. Wires the pure game systems (state,
// combat, rooms) to the DOM: click handling by data-action,
// keyboard play, sound events, and the staged screenshot scenes.

import { newRun } from './state.js';
import { playCard, endTurn, livingEnemies, resolveIntent } from './combat.js';
import { cardView, needsTarget } from './data-cards.js';
import {
  enterRoom, takeRewardCard, buyShopCard, buyShopRelic, removeCardAt,
  restHeal, restUpgrade, applyEventChoice, backToMap,
} from './rooms.js';
import { render } from './render.js';
import { stagedRun } from './shots.js';
import { sfx, toggleMute } from './audio.js';
import { randomSeedText } from './rng.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let run = shot ? stagedRun(shot) : newRun(params.get('seed') || randomSeedText());
run.uiMode = null;

function paint() {
  app.innerHTML = render(run);
  // Drain sound events queued by the engine.
  for (const name of run.events.splice(0)) {
    if (sfx[name]) sfx[name]();
  }
  if (shot) window.__shotReady = true;
  // Floaters are one-shot: clear after their animation so the next
  // repaint does not replay them.
  if (run.floaters.length && !shot) {
    const ids = new Set(run.floaters.map((f) => f.id));
    setTimeout(() => {
      run.floaters = run.floaters.filter((f) => !ids.has(f.id));
    }, 1100);
  }
}

function refreshIntents() {
  if (run.combat) {
    for (const e of livingEnemies(run)) e.intent = resolveIntent(run, e);
  }
}

function tryPlayCard(index) {
  const c = run.combat;
  if (!c) return;
  const instance = c.hand[index];
  if (!instance) return;
  const card = cardView(instance);
  if (card.cost > c.energy) {
    run.message = 'Not enough energy.';
    sfx.select();
    return;
  }
  if (needsTarget(instance) && livingEnemies(run).length > 1) {
    run.selectedCard = run.selectedCard === index ? null : index;
    sfx.select();
    paint();
    return;
  }
  const result = playCard(run, index);
  if (!result.ok && result.reason === 'choose a target') {
    run.selectedCard = index;
  }
  refreshIntents();
  paint();
}

const actions = {
  'start-run': () => {
    const input = document.getElementById('seed-input');
    const seed = (input?.value || run.seed).trim() || randomSeedText();
    run = newRun(seed);
    run.uiMode = null;
    run.screen = 'map';
    run.message = 'Choose your first room. The water is rising.';
    sfx.turn();
    paint();
  },
  'random-seed': () => {
    run.seed = randomSeedText();
    paint();
  },
  'new-run': () => {
    run = newRun(randomSeedText());
    run.uiMode = null;
    run.screen = 'map';
    paint();
  },
  'retry-seed': () => {
    const seed = run.seed;
    run = newRun(seed);
    run.uiMode = null;
    run.screen = 'map';
    paint();
  },
  'enter-room': (el) => {
    const node = run.map.nodes[Number(el.dataset.index)];
    if (node) enterRoom(run, node);
    run.uiMode = null;
    paint();
  },
  'play-card': (el) => tryPlayCard(Number(el.dataset.index)),
  'target-enemy': (el) => {
    if (run.selectedCard === null) return;
    playCard(run, run.selectedCard, Number(el.dataset.index));
    refreshIntents();
    paint();
  },
  'end-turn': () => {
    endTurn(run);
    paint();
  },
  'take-reward': (el) => {
    takeRewardCard(run, Number(el.dataset.index));
    paint();
  },
  'buy-card': (el) => { buyShopCard(run, Number(el.dataset.index)); paint(); },
  'buy-relic': () => { buyShopRelic(run); paint(); },
  'start-remove': () => { run.uiMode = 'remove'; paint(); },
  'remove-card': (el) => {
    if (removeCardAt(run, Number(el.dataset.index), run.shop.removePrice)) {
      run.shop.removed = true;
    }
    run.uiMode = null;
    paint();
  },
  'leave-room': () => { backToMap(run); paint(); },
  'rest-heal': () => { restHeal(run); paint(); },
  'start-upgrade': () => { run.uiMode = 'upgrade'; paint(); },
  'upgrade-card': (el) => {
    restUpgrade(run, Number(el.dataset.index));
    run.uiMode = null;
    paint();
  },
  'event-choice': (el) => { applyEventChoice(run, Number(el.dataset.index)); paint(); },
  'cancel-mode': () => { run.uiMode = null; paint(); },
  'open-deck': () => { run.overlay = 'deck'; sfx.select(); paint(); },
  'open-help': () => { run.overlay = 'help'; sfx.select(); paint(); },
  'close-overlay': (el, event) => {
    // Clicking the dim backdrop or the close button closes; clicks
    // inside the dialog card do not.
    if (event.target === el || el.tagName === 'BUTTON') {
      run.overlay = null;
      paint();
    }
  },
  'mute': () => { toggleMute(); paint(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') {
    if (event.key === 'Enter') actions['start-run']();
    return;
  }
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (run.overlay) { run.overlay = null; paint(); }
    else if (run.selectedCard !== null) { run.selectedCard = null; paint(); }
    else if (run.uiMode) { run.uiMode = null; paint(); }
    return;
  }
  if (key === 'm') { toggleMute(); paint(); return; }
  if (key === 'd') { run.overlay = run.overlay === 'deck' ? null : 'deck'; paint(); return; }
  if (key === 'h') { run.overlay = run.overlay === 'help' ? null : 'help'; paint(); return; }
  if (run.overlay) return;
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    actions['start-run']();
    return;
  }
  if (run.screen === 'combat') {
    if (/^[1-9]$/.test(key)) tryPlayCard(Number(key) - 1);
    else if (key === 'e' || key === 'enter') { endTurn(run); paint(); }
    else if (key === 'arrowleft' || key === 'arrowright') {
      // Cycle the selected card in hand.
      const n = run.combat.hand.length;
      if (!n) return;
      const cur = run.selectedCard ?? (key === 'arrowright' ? -1 : 0);
      run.selectedCard = (cur + (key === 'arrowright' ? 1 : -1) + n) % n;
      paint();
    }
  }
});

paint();

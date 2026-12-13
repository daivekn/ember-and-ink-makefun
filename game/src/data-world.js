// The flooded archive and everything that nests in it: eight enemy
// kinds with readable intent patterns, ten relics, and the event
// rooms between fights. Intents are data too — each enemy cycles a
// pattern of moves, and the combat screen always shows the next one,
// so losing is a planning failure, never a dice ambush.
//
// Move kinds: attack (damage, optional hits), guard (block + maybe
// strength), hex (weak/vulnerable on the player), kindleSelf is
// avoided — enemies instead 'shed' (cleanse Kindle) or 'summon'.

export const ENEMIES = {
  moth: {
    name: 'Paper Moth', hp: [20, 26], hue: 48, scale: 0.82,
    blurb: 'Nests in the atlases. Eats maps, then the way home.',
    pattern: [
      { kind: 'attack', dmg: 5, label: 'Wing Buffet' },
      { kind: 'hex', weak: 1, label: 'Dust Veil' },
      { kind: 'attack', dmg: 3, hits: 2, label: 'Flutter Cut' },
    ],
  },
  hound: {
    name: 'Brine Hound', hp: [23, 30], hue: 190, scale: 0.95,
    blurb: 'It guards the drowned stacks and remembers every scent.',
    pattern: [
      { kind: 'attack', dmg: 8, label: 'Salt Bite' },
      { kind: 'guard', block: 8, label: 'Shake Off' },
      { kind: 'attack', dmg: 10, label: 'Lunge' },
    ],
  },
  crab: {
    name: 'Ledger Crab', hp: [33, 41], hue: 14, scale: 0.9,
    blurb: 'Counts your debts on its claws. Collects in person.',
    pattern: [
      { kind: 'guard', block: 12, label: 'Shell Ledger' },
      { kind: 'attack', dmg: 7, label: 'Claw Audit' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Charge' },
    ],
  },
  wraith: {
    name: 'Lantern Wraith', hp: [25, 32], hue: 265, scale: 1.0,
    blurb: 'Carries a light that only shows what you have lost.',
    pattern: [
      { kind: 'hex', vuln: 1, label: 'Cold Glare' },
      { kind: 'attack', dmg: 9, label: 'Wick Lash' },
      { kind: 'shed', label: 'Dim the Flame' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Flicker' },
    ],
  },
  toad: {
    name: 'Mire Toad', hp: [40, 49], hue: 130, scale: 1.05,
    blurb: 'Swallowed a whole wing of the archive. Still hungry.',
    pattern: [
      { kind: 'attack', dmg: 9, label: 'Tongue Snap' },
      { kind: 'hex', weak: 1, vuln: 1, label: 'Bog Breath' },
      { kind: 'guard', block: 10, strength: 1, label: 'Swell' },
    ],
  },
  eel: {
    name: 'Glass Eel', hp: [23, 30], hue: 175, scale: 0.9,
    blurb: 'Transparent, except for the storm it swallowed.',
    pattern: [
      { kind: 'attack', dmg: 4, hits: 3, label: 'Static Coil' },
      { kind: 'attack', dmg: 11, label: 'Arc Bite' },
      { kind: 'guard', block: 6, label: 'Slip Away' },
    ],
  },
  golem: {
    name: 'Archive Golem', hp: [68, 78], hue: 32, scale: 1.25, elite: true,
    blurb: 'Bound in iron and overdue notices. It does not negotiate.',
    pattern: [
      { kind: 'attack', dmg: 12, label: 'Shelf Slam' },
      { kind: 'guard', block: 16, strength: 1, label: 'Rebind' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Falling Stacks' },
      { kind: 'hex', weak: 2, label: 'Dust Choke' },
    ],
  },
  herald: {
    name: 'Storm Herald', hp: [62, 72], hue: 250, scale: 1.18, elite: true,
    blurb: 'Announces the flood in a voice like tearing canvas.',
    pattern: [
      { kind: 'hex', vuln: 2, label: 'Omen' },
      { kind: 'attack', dmg: 14, label: 'Gale Verdict' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Crosswind' },
      { kind: 'guard', block: 12, strength: 2, label: 'Gather Weather' },
    ],
  },
  curator: {
    name: 'The Drowned Curator', hp: [108, 108], hue: 285, scale: 1.45, boss: true,
    blurb: 'Keeper of the last dry page. The run ends with him — or you.',
    pattern: [
      { kind: 'attack', dmg: 13, label: 'Catalogue of Wounds' },
      { kind: 'summon', summon: 'moth', label: 'Release the Moths' },
      { kind: 'hex', weak: 1, vuln: 1, label: 'Index of Sorrows' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Turning Pages' },
      { kind: 'guard', block: 20, strength: 1, label: 'Seal the Vault' },
      { kind: 'attack', dmg: 18, label: 'The Final Stamp' },
    ],
  },
};

export const RELICS = [
  { id: 'embervial', name: 'Ember Vial', icon: 'flame', hue: 24,
    text: 'Start each combat: apply 2 Kindle to ALL enemies.' },
  { id: 'brassbookmark', name: 'Brass Bookmark', icon: 'book', hue: 45,
    text: 'Draw 1 extra card on the first turn of each combat.' },
  { id: 'tidecoin', name: 'Tide Coin', icon: 'wave', hue: 190,
    text: 'Gain 25% more gold from every room.' },
  { id: 'ironquill', name: 'Iron Quill', icon: 'feather', hue: 210,
    text: 'Your first Attack each combat deals 6 extra damage.' },
  { id: 'paperheart', name: 'Paper Heart', icon: 'moon', hue: 350,
    text: 'Heal 4 HP after every combat.' },
  { id: 'stormglass', name: 'Stormglass', icon: 'storm', hue: 255,
    text: 'Gain 1 extra Energy on the first turn of each combat.' },
  { id: 'siltboots', name: 'Silt Boots', icon: 'anchor', hue: 150,
    text: 'Start each combat with 8 Block.' },
  { id: 'redseal', name: 'Red Seal', icon: 'key', hue: 8,
    text: 'Elites and the boss start with 2 Vulnerable.' },
  { id: 'candleclock', name: 'Candle Clock', icon: 'lantern', hue: 42,
    text: 'Every 3rd turn, gain 1 Energy.' },
  { id: 'deepindex', name: 'Deep Index', icon: 'eye', hue: 290,
    text: 'Card rewards offer 4 cards instead of 3.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const EVENTS = [
  {
    id: 'floodedshrine', title: 'The Flooded Shrine', icon: 'lantern', hue: 190,
    body: 'A shrine to the tide stands waist-deep in black water. Coins glint on its steps — offerings from cartographers who never came back up.',
    choices: [
      { label: 'Take the offerings', detail: 'Gain 45 gold. The water feels colder.', fx: { gold: 45 } },
      { label: 'Leave your own coin', detail: 'Lose 15 gold. Heal 12 HP.', fx: { gold: -15, heal: 12 } },
      { label: 'Pray for a dry page', detail: 'Upgrade a random card.', fx: { upgradeRandom: true } },
    ],
  },
  {
    id: 'mothlibrary', title: 'A Library of Moths', icon: 'book', hue: 48,
    body: 'Thousands of paper moths sleep between the shelves. One shelf holds a book with your name already written in the index.',
    choices: [
      { label: 'Read your entry', detail: 'Add a random rare card to your deck. Lose 6 HP.', fx: { rareCard: true, selfDmg: 6 } },
      { label: 'Copy a useful page', detail: 'Add a random uncommon card to your deck.', fx: { uncommonCard: true } },
      { label: 'Close the book gently', detail: 'Nothing happens. The moths approve.', fx: {} },
    ],
  },
  {
    id: 'emberwell', title: 'The Ember Well', icon: 'flame', hue: 18,
    body: 'A well of slow embers breathes in the dark. Things thrown in come back changed — brighter, or not at all.',
    choices: [
      { label: 'Throw in a card', detail: 'Remove a random card from your deck. Gain 30 gold.', fx: { removeRandom: true, gold: 30 } },
      { label: 'Warm your hands', detail: 'Heal 10 HP. Gain a relic if the well is kind (50%).', fx: { heal: 10, maybeRelic: true } },
      { label: 'Stoke the well', detail: 'Lose 8 HP. Upgrade two random cards.', fx: { selfDmg: 8, upgradeRandom: true, upgradeRandom2: true } },
    ],
  },
  {
    id: 'drownedbell', title: 'The Drowned Bell', icon: 'bell', hue: 230,
    body: 'A bell hangs below the waterline, tolling for ships that sank a century ago. Its rope is dry. Someone has been ringing it.',
    choices: [
      { label: 'Ring it once', detail: 'Gain a random relic. Start the next combat Weakened... no — the tolling steels you: +8 max HP.', fx: { relic: true, maxHp: 8 } },
      { label: 'Cut the rope', detail: 'Gain 60 gold worth of bronze. The silence is worse.', fx: { gold: 60 } },
      { label: 'Listen, then leave', detail: 'Heal 6 HP.', fx: { heal: 6 } },
    ],
  },
];

export const ROOM_META = {
  combat: { label: 'Combat', icon: 'slash', hue: 14, blurb: 'Something nests here.' },
  elite: { label: 'Elite', icon: 'key', hue: 320, blurb: 'A guardian. Rich rewards.' },
  event: { label: 'Event', icon: 'eye', hue: 265, blurb: 'A strange room. A choice.' },
  rest: { label: 'Rest', icon: 'moon', hue: 200, blurb: 'Dry ground. Heal or upgrade.' },
  shop: { label: 'Shop', icon: 'lantern', hue: 45, blurb: 'A peddler with dry goods.' },
  boss: { label: 'The Curator', icon: 'book', hue: 285, blurb: 'The last dry page.' },
};

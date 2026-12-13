// The card pool of Ember & Ink: 36 original cards across three
// rarities. A card is pure data — cost, type, an effect bundle the
// combat engine interprets, and an upgraded form. Archetypes that
// emerge from the pool: Kindle (burning damage over time that feeds
// bonus-damage payoffs), Block engines (armor that converts to
// attack), and draw/energy tempo chains.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

export const CARDS = [
  // ---- starter deck ----
  { id: 'inkslash', name: 'Inkbound Slash', cost: 1, type: 'attack', rarity: 'starter', icon: 'slash', hue: 18,
    text: 'Deal 6 damage.', fx: { dmg: 6 },
    up: { text: 'Deal 9 damage.', fx: { dmg: 9 } } },
  { id: 'paperaegis', name: 'Paper Aegis', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', hue: 210,
    text: 'Gain 5 Block.', fx: { block: 5 },
    up: { text: 'Gain 8 Block.', fx: { block: 8 } } },
  { id: 'sparksigil', name: 'Spark Sigil', cost: 1, type: 'attack', rarity: 'starter', icon: 'flame', hue: 28,
    text: 'Deal 4 damage. Apply 2 Kindle.', fx: { dmg: 4, kindle: 2 },
    up: { text: 'Deal 6 damage. Apply 3 Kindle.', fx: { dmg: 6, kindle: 3 } } },
  { id: 'tidestep', name: 'Tide Step', cost: 1, type: 'skill', rarity: 'starter', icon: 'wave', hue: 190,
    text: 'Gain 4 Block. Draw 1 card.', fx: { block: 4, draw: 1 },
    up: { text: 'Gain 6 Block. Draw 1 card.', fx: { block: 6, draw: 1 } } },

  // ---- commons ----
  { id: 'cinderjab', name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common', icon: 'flame', hue: 16,
    text: 'Deal 3 damage. Apply 1 Kindle.', fx: { dmg: 3, kindle: 1 },
    up: { text: 'Deal 5 damage. Apply 1 Kindle.', fx: { dmg: 5, kindle: 1 } } },
  { id: 'lanternswing', name: 'Lantern Swing', cost: 1, type: 'attack', rarity: 'common', icon: 'lantern', hue: 42,
    text: 'Deal 7 damage. If the enemy is Kindled, deal 4 more.', fx: { dmg: 7, bonusKindled: 4 },
    up: { text: 'Deal 9 damage. If the enemy is Kindled, deal 6 more.', fx: { dmg: 9, bonusKindled: 6 } } },
  { id: 'vellumwall', name: 'Vellum Wall', cost: 1, type: 'skill', rarity: 'common', icon: 'book', hue: 220,
    text: 'Gain 8 Block.', fx: { block: 8 },
    up: { text: 'Gain 11 Block.', fx: { block: 11 } } },
  { id: 'margins', name: 'Read the Margins', cost: 1, type: 'skill', rarity: 'common', icon: 'eye', hue: 265,
    text: 'Draw 2 cards.', fx: { draw: 2 },
    up: { text: 'Draw 3 cards.', fx: { draw: 3 } } },
  { id: 'siltthrow', name: 'Silt in the Eyes', cost: 1, type: 'skill', rarity: 'common', icon: 'wave', hue: 160,
    text: 'Apply 2 Weak. Gain 3 Block.', fx: { weak: 2, block: 3 },
    up: { text: 'Apply 3 Weak. Gain 4 Block.', fx: { weak: 3, block: 4 } } },
  { id: 'redink', name: 'Red Ink Mark', cost: 1, type: 'skill', rarity: 'common', icon: 'feather', hue: 350,
    text: 'Apply 2 Vulnerable.', fx: { vuln: 2 },
    up: { cost: 0, text: 'Apply 2 Vulnerable.', fx: { vuln: 2 } } },
  { id: 'doubleentry', name: 'Double Entry', cost: 1, type: 'attack', rarity: 'common', icon: 'slash', hue: 200,
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 },
    up: { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } } },
  { id: 'brinecoat', name: 'Brine Coat', cost: 2, type: 'skill', rarity: 'common', icon: 'shield', hue: 175,
    text: 'Gain 12 Block. Draw 1 card.', fx: { block: 12, draw: 1 },
    up: { text: 'Gain 16 Block. Draw 1 card.', fx: { block: 16, draw: 1 } } },
  { id: 'embertoss', name: 'Ember Toss', cost: 1, type: 'attack', rarity: 'common', icon: 'flame', hue: 24,
    text: 'Deal 5 damage to ALL enemies. Apply 1 Kindle to all.', fx: { dmg: 5, all: true, kindle: 1 },
    up: { text: 'Deal 7 damage to ALL enemies. Apply 1 Kindle to all.', fx: { dmg: 7, all: true, kindle: 1 } } },
  { id: 'quietpage', name: 'Quiet Page', cost: 0, type: 'skill', rarity: 'common', icon: 'moon', hue: 240,
    text: 'Gain 4 Block. Exhaust.', fx: { block: 4, exhaust: true },
    up: { text: 'Gain 7 Block. Exhaust.', fx: { block: 7, exhaust: true } } },
  { id: 'gutterwind', name: 'Gutter Wind', cost: 1, type: 'attack', rarity: 'common', icon: 'storm', hue: 150,
    text: 'Deal 8 damage. Draw 1 card.', fx: { dmg: 8, draw: 1 },
    up: { text: 'Deal 11 damage. Draw 1 card.', fx: { dmg: 11, draw: 1 } } },
  { id: 'candlekeep', name: 'Candlekeep', cost: 1, type: 'skill', rarity: 'common', icon: 'lantern', hue: 45,
    text: 'Gain 1 Energy. Draw 1 card. Exhaust.', fx: { energy: 1, draw: 1, exhaust: true },
    up: { text: 'Gain 2 Energy. Draw 1 card. Exhaust.', fx: { energy: 2, draw: 1, exhaust: true } } },

  // ---- uncommons ----
  { id: 'pyreletter', name: 'Pyre Letter', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'feather', hue: 12,
    text: 'Deal 10 damage. Apply 4 Kindle.', fx: { dmg: 10, kindle: 4 },
    up: { text: 'Deal 14 damage. Apply 5 Kindle.', fx: { dmg: 14, kindle: 5 } } },
  { id: 'ironbinding', name: 'Iron Binding', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'book', hue: 215,
    text: 'Gain 9 Block. Gain 1 Strength.', fx: { block: 9, strength: 1 },
    up: { text: 'Gain 12 Block. Gain 1 Strength.', fx: { block: 12, strength: 1 } } },
  { id: 'stormledger', name: 'Storm Ledger', cost: 1, type: 'power', rarity: 'uncommon', icon: 'storm', hue: 255,
    text: 'Power: at the start of your turn, draw 1 extra card.', fx: { power: 'ledger' },
    up: { cost: 0, text: 'Power: at the start of your turn, draw 1 extra card.', fx: { power: 'ledger' } } },
  { id: 'kindlingheart', name: 'Kindling Heart', cost: 1, type: 'power', rarity: 'uncommon', icon: 'flame', hue: 20,
    text: 'Power: your Kindle burns for 2 extra damage.', fx: { power: 'kindling' },
    up: { cost: 0, text: 'Power: your Kindle burns for 2 extra damage.', fx: { power: 'kindling' } } },
  { id: 'bulwarkverse', name: 'Bulwark Verse', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'shield', hue: 205,
    text: 'Gain Block equal to 6 + 2 per card in hand.', fx: { blockPerHand: 2, block: 6 },
    up: { text: 'Gain Block equal to 9 + 2 per card in hand.', fx: { blockPerHand: 2, block: 9 } } },
  { id: 'riptide', name: 'Riptide Reckoning', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'wave', hue: 185,
    text: 'Deal 6 damage to ALL enemies twice.', fx: { dmg: 6, hits: 2, all: true },
    up: { text: 'Deal 8 damage to ALL enemies twice.', fx: { dmg: 8, hits: 2, all: true } } },
  { id: 'secondbreath', name: 'Second Breath', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'moon', hue: 280,
    text: 'Heal 5 HP. Draw 1 card. Exhaust.', fx: { heal: 5, draw: 1, exhaust: true },
    up: { text: 'Heal 8 HP. Draw 1 card. Exhaust.', fx: { heal: 8, draw: 1, exhaust: true } } },
  { id: 'ashenriposte', name: 'Ashen Riposte', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'slash', hue: 30,
    text: 'Deal damage equal to your Block (min 5).', fx: { dmgFromBlock: true, dmg: 5 },
    up: { text: 'Deal damage equal to your Block + 4 (min 8).', fx: { dmgFromBlock: true, dmg: 8, blockBonus: 4 } } },
  { id: 'floodgate', name: 'Floodgate', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'anchor', hue: 195,
    text: 'Deal 14 damage. Apply 1 Weak and 1 Vulnerable.', fx: { dmg: 14, weak: 1, vuln: 1 },
    up: { text: 'Deal 18 damage. Apply 1 Weak and 1 Vulnerable.', fx: { dmg: 18, weak: 1, vuln: 1 } } },
  { id: 'mothswarm', name: 'Mothswarm', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'eye', hue: 55,
    text: 'Deal 3 damage 3 times to random enemies.', fx: { dmg: 3, hits: 3, random: true },
    up: { text: 'Deal 4 damage 3 times to random enemies.', fx: { dmg: 4, hits: 3, random: true } } },
  { id: 'gloamingveil', name: 'Gloaming Veil', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'moon', hue: 270,
    text: 'Gain 6 Block. Apply 1 Weak to ALL enemies.', fx: { block: 6, weak: 1, all: true },
    up: { text: 'Gain 9 Block. Apply 1 Weak to ALL enemies.', fx: { block: 9, weak: 1, all: true } } },
  { id: 'inkwell', name: 'Bottomless Inkwell', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'feather', hue: 230,
    text: 'Draw 2 cards. Lose 2 HP.', fx: { draw: 2, selfDmg: 2 },
    up: { text: 'Draw 3 cards. Lose 2 HP.', fx: { draw: 3, selfDmg: 2 } } },

  // ---- rares ----
  { id: 'finalchapter', name: 'The Final Chapter', cost: 3, type: 'attack', rarity: 'rare', icon: 'book', hue: 8,
    text: 'Deal 24 damage. Apply 3 Kindle.', fx: { dmg: 24, kindle: 3 },
    up: { text: 'Deal 32 damage. Apply 4 Kindle.', fx: { dmg: 32, kindle: 4 } } },
  { id: 'lighthouse', name: 'Lighthouse Oath', cost: 2, type: 'power', rarity: 'rare', icon: 'lantern', hue: 48,
    text: 'Power: at the start of your turn, gain 6 Block and 1 Energy every other turn.', fx: { power: 'lighthouse' },
    up: { text: 'Power: at the start of your turn, gain 9 Block and 1 Energy every other turn.', fx: { power: 'lighthousePlus' } } },
  { id: 'wildfireindex', name: 'Wildfire Index', cost: 2, type: 'attack', rarity: 'rare', icon: 'flame', hue: 14,
    text: 'Double every enemy\'s Kindle, then deal 6 damage to ALL.', fx: { doubleKindle: true, dmg: 6, all: true },
    up: { text: 'Double every enemy\'s Kindle, then deal 10 damage to ALL.', fx: { doubleKindle: true, dmg: 10, all: true } } },
  { id: 'archivistwrath', name: "Archivist's Wrath", cost: 2, type: 'attack', rarity: 'rare', icon: 'key', hue: 320,
    text: 'Deal 9 damage. Gain 2 Strength.', fx: { dmg: 9, strength: 2 },
    up: { text: 'Deal 12 damage. Gain 3 Strength.', fx: { dmg: 12, strength: 3 } } },
  { id: 'perfectbinding', name: 'Perfect Binding', cost: 2, type: 'skill', rarity: 'rare', icon: 'shield', hue: 225,
    text: 'Gain 18 Block. Draw 2 cards.', fx: { block: 18, draw: 2 },
    up: { text: 'Gain 24 Block. Draw 2 cards.', fx: { block: 24, draw: 2 } } },
  { id: 'stormcall', name: 'Call the Storm In', cost: 3, type: 'attack', rarity: 'rare', icon: 'storm', hue: 250,
    text: 'Deal 11 damage to ALL enemies. Gain 1 Energy.', fx: { dmg: 11, all: true, energy: 1 },
    up: { text: 'Deal 15 damage to ALL enemies. Gain 1 Energy.', fx: { dmg: 15, all: true, energy: 1 } } },
  { id: 'phoenixdraft', name: 'Phoenix Draft', cost: 1, type: 'skill', rarity: 'rare', icon: 'feather', hue: 36,
    text: 'Heal 8 HP. Apply 3 Kindle to ALL enemies. Exhaust.', fx: { heal: 8, kindle: 3, all: true, exhaust: true },
    up: { text: 'Heal 12 HP. Apply 4 Kindle to ALL enemies. Exhaust.', fx: { heal: 12, kindle: 4, all: true, exhaust: true } } },
  { id: 'keytothedeep', name: 'Key to the Deep', cost: 1, type: 'power', rarity: 'rare', icon: 'key', hue: 290,
    text: 'Power: whenever you play a Skill, deal 3 damage to ALL enemies.', fx: { power: 'deepkey' },
    up: { text: 'Power: whenever you play a Skill, deal 5 damage to ALL enemies.', fx: { power: 'deepkeyPlus' } } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  return [
    'inkslash', 'inkslash', 'inkslash', 'inkslash',
    'paperaegis', 'paperaegis', 'paperaegis',
    'sparksigil', 'sparksigil', 'tidestep',
  ].map((id) => ({ id, up: false }));
}

export function cardView(instance) {
  const def = CARD_BY_ID[instance.id];
  if (!instance.up) return { ...def, up: false };
  return {
    ...def,
    up: true,
    name: def.name + '+',
    cost: def.up.cost ?? def.cost,
    text: def.up.text,
    fx: def.up.fx,
  };
}

export function needsTarget(instance) {
  const fx = cardView(instance).fx;
  return !fx.all && !fx.random && Boolean(fx.dmg || fx.kindle || fx.weak || fx.vuln);
}

export function rewardPool() {
  return CARDS.filter((c) => c.rarity !== 'starter');
}

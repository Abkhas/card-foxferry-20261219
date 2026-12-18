// Card data for THE FOX AT THE FERRY.
// Four suits told apart by colour AND shape, values 1-9, two copies of each:
// 4 x 9 x 2 = 72 distinct physical cards in the full set. Every count the
// cover and README quote is summed from these tables by tools/verify.mjs.

export const SUITS = [
  { id: 'lantern', name: 'Lantern', shape: 'circle',  color: '#f2a33c', dark: '#8a4d12', verb: '+1 oil' },
  { id: 'reed',    name: 'Reed',    shape: 'triangle',color: '#3fae6a', dark: '#175c36', verb: 'draw 1' },
  { id: 'stone',   name: 'Stone',   shape: 'square',  color: '#4a7fd4', dark: '#1e3f73', verb: '+3 ward' },
  { id: 'moth',    name: 'Moth',    shape: 'diamond', color: '#9a5fd0', dark: '#4c2478', verb: 'pierce ward' },
];

const EPITHETS = {
  lantern: ['Ember','Wick','Glow','Flame','Beacon','Halo','Pyre','Sun','Dawn'],
  reed:    ['Sprout','Bend','Whisper','Bank','Current','Thicket','Sluice','Marsh','Delta'],
  stone:   ['Pebble','Step','Anchor','Ford','Boulder','Causeway','Cliff','Vault','Mountain'],
  moth:    ['Dust','Wing','Veil','Flutter','Dusk','Silver','Ghost','Orbit','Moon'],
};

export function buildFullSet() {
  const cards = [];
  for (const suit of SUITS) {
    for (let value = 1; value <= 9; value++) {
      for (let copy = 0; copy < 2; copy++) {
        cards.push({
          id: `${suit.id}-${value}-${copy}`,
          suit: suit.id, value, copy,
          name: `${EPITHETS[suit.id][value - 1]} ${suit.name}`,
        });
      }
    }
  }
  return cards; // 72
}

export function suitOf(card) { return SUITS.find((s) => s.id === card.suit); }

// A chain links when neighbours share a suit or step by one value.
// Returns {links, breaks} so blind pressing can be priced in backlash.
export function chainMath(cards) {
  let links = 0, breaks = 0;
  for (let i = 1; i < cards.length; i++) {
    const a = cards[i - 1], b = cards[i];
    if (a.suit === b.suit || Math.abs(a.value - b.value) === 1) links++;
    else breaks++;
  }
  return { links, breaks };
}

export function chainDamage(cards) {
  const sum = cards.reduce((t, c) => t + c.value, 0);
  const { links, breaks } = chainMath(cards);
  const raw = sum + links * 3;
  // A broken chain still lands, but halved: mashing cards is negative-EV
  // because the backlash below is charged on top of the halving.
  const damage = breaks > 0 ? Math.floor(raw / 2) : raw;
  return { sum, links, breaks, damage, backlash: breaks * 3 };
}

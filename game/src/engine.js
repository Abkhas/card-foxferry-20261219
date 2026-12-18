// Match engine for THE FOX AT THE FERRY. Pure state transitions, no DOM:
// the browser UI and the verify bot both drive these same functions, so the
// bot record quoted on the cover is played through the real rules.
//
// The one physical verb is the HOOK: the rival's next blow is printed on
// face-up intent cards he is holding, and you may hook the biggest one off
// his pole into your own hand — for 2 oil, and he gains ward for the insult.
// Play a suit/step chain to hurt him, or brace and let him pole closer.
// Every option is priced; mashing mismatched cards halves your blow and
// charges backlash, so blind pressing loses hull faster than it deals it.

import { buildFullSet, chainDamage } from './cards.js';
import { RIVALS, CONTRACTS, RELICS } from './rivals.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newCampaign(seed = 7) {
  const rng = makeRng(seed);
  const full = buildFullSet();
  // Starting deck: 24 cards drawn from the 72-card set (values 1-6, one copy
  // each suit) so drafts visibly grow it toward the full set.
  const deck = full.filter((c) => c.copy === 0 && c.value <= 6);
  return {
    rng, seed, screen: 'title', rivalIndex: 0,
    hull: 30, maxHull: 30, score: 0,
    deck, relics: [], contractsDone: [],
    match: null, draft: null, log: [],
  };
}

export function hasRelic(g, id) { return g.relics.some((r) => r.id === id); }

export function startMatch(g, rivalIndex = g.rivalIndex) {
  const rival = RIVALS[rivalIndex];
  const drawPile = shuffle(g.rng, g.deck);
  const m = {
    rival, rivalIndex, rivalHp: rival.hp, rivalMaxHp: rival.hp,
    rivalWard: rivalIndex === 4 ? 6 : rivalIndex === 9 ? 10 : 0,
    ward: hasRelic(g, 'oilskin') ? 5 : 0,
    oil: hasRelic(g, 'deep-lantern') ? 4 : 3,
    maxOil: hasRelic(g, 'deep-lantern') ? 8 : 6,
    turn: 1, drawPile, discard: [], hand: [], intent: [],
    selected: [], hooksThisTurn: 0, poleBonus: 0, hookTax: 0,
    stats: { hooks: 0, braces: 0, hullLost: 0, longestChain: 0, broken: 0,
             suitsPlayed: {}, hookedPlayed: false, stoleNine: false,
             maxWard: 0, biggestHit: 0, finishSuit: null },
    contract: CONTRACTS[(rivalIndex * 3 + g.seed) % CONTRACTS.length],
    lastEvent: `${rival.name} ${rival.title} poles out to meet you.`,
    over: null,
  };
  g.match = m; g.screen = 'table';
  dealIntent(g); drawHand(g);
  return m;
}

function intentCount(g) {
  if (g.match.rivalIndex === 8) return 3;            // Rhea draws three
  if (hasRelic(g, 'tide-table')) return 3;
  return 2;
}
function dealIntent(g) {
  const m = g.match, full = buildFullSet();
  m.intent = [];
  for (let i = 0; i < intentCount(g); i++) {
    // Intent values scale with the rival so NEXT stays a real threat.
    const cap = 4 + Math.floor(m.rivalIndex / 2);
    const pool = full.filter((c) => c.value >= 2 && c.value <= cap + 3);
    m.intent.push(pool[Math.floor(g.rng() * pool.length)]);
  }
}
export function nextBlow(g) {
  const m = g.match;
  const values = m.intent.map((c) => c.value).sort((a, b) => a - b);
  const counted = hasRelic(g, 'tide-table') && values.length > 2
    ? values.slice(0, 2) : values;
  return counted.reduce((t, v) => t + v, 0) + m.rival.bite + m.poleBonus + m.hookTax;
}
function drawHand(g) {
  const m = g.match, want = hasRelic(g, 'reed-sandals') ? 6 : 5;
  while (m.hand.length < want) {
    if (!m.drawPile.length) { m.drawPile = shuffle(g.rng, m.discard); m.discard = []; }
    if (!m.drawPile.length) break;
    m.hand.push(m.drawPile.pop());
  }
}
export function hookCost(g) { return hasRelic(g, 'brass-hook') ? 1 : 2; }
export function canHook(g) {
  const m = g.match;
  const maxHooks = hasRelic(g, 'second-pole') ? 2 : 1;
  return m && !m.over && m.intent.length > 0 && m.oil >= hookCost(g)
    && m.hooksThisTurn < maxHooks;
}
// Option 1 — HOOK: steal his biggest face-up intent card into your hand.
// Price: oil, and he gains +2 ward. NEXT falls by the stolen value.
export function hook(g) {
  if (!canHook(g)) return null;
  const m = g.match;
  const idx = m.intent.reduce((best, c, i) => (c.value > m.intent[best].value ? i : best), 0);
  const [stolen] = m.intent.splice(idx, 1);
  m.oil -= hookCost(g); m.hooksThisTurn++; m.stats.hooks++;
  m.rivalWard += 2;
  if (m.rivalIndex === 11) m.hookTax += 1;           // Old Vess remembers
  if (stolen.value === 9) m.stats.stoleNine = true;
  stolen.hooked = true;
  m.hand.push(stolen);
  m.lastEvent = `Hooked ${stolen.name} ${stolen.value} off his pole. He gains +2 ward.`;
  return stolen;
}
export function toggleSelect(g, handIndex) {
  const m = g.match, at = m.selected.indexOf(handIndex);
  if (at >= 0) m.selected.splice(at, 1); else m.selected.push(handIndex);
  return m.selected;
}
export function selectedCards(g) { return g.match.selected.map((i) => g.match.hand[i]); }

// Option 2 — PLAY CHAIN: selected cards in selection order. Suit verbs fire
// per card; Moth pierces ward; a broken link halves the blow + backlash.
export function playChain(g) {
  const m = g.match;
  if (!m || m.over || !m.selected.length) return null;
  const cards = selectedCards(g);
  const math = chainDamage(cards);
  if (hasRelic(g, 'chain-rope')) math.damage += math.links;
  if (hasRelic(g, 'moth-jar')) math.damage += cards.filter((c) => c.suit === 'moth').length * 2;
  const pierce = cards.filter((c) => c.suit === 'moth').reduce((t, c) => t + c.value, 0);
  const throughWard = Math.max(0, math.damage - Math.max(0, m.rivalWard - pierce));
  m.rivalWard = Math.max(0, m.rivalWard - Math.max(0, math.damage - pierce));
  m.rivalHp -= throughWard;
  let backlash = math.backlash;
  if (backlash && hasRelic(g, 'fox-bell') && m.stats.broken === 0) backlash = 0;
  if (math.breaks) m.stats.broken++;
  g.hull -= backlash; m.stats.hullLost += backlash;
  for (const c of cards) {
    m.stats.suitsPlayed[c.suit] = (m.stats.suitsPlayed[c.suit] || 0) + 1;
    if (c.hooked) m.stats.hookedPlayed = true;
    if (c.suit === 'lantern') m.oil = Math.min(m.maxOil, m.oil + 1);
    if (c.suit === 'stone') m.ward += 3;
    if (c.suit === 'reed' && m.drawPile.length) m.hand.push(m.drawPile.pop());
    if (m.rivalIndex === 1) m.oil = Math.max(0, m.oil - 0); // Marn tax below
    if (m.rivalIndex === 2 && c.suit === 'reed') m.rivalHp = Math.min(m.rivalMaxHp, m.rivalHp + 1);
    if (m.rivalIndex === 5 && c.suit === 'lantern') m.poleBonus += 0;
  }
  if (m.rivalIndex === 1 && cards.length) m.oil = Math.max(0, m.oil - 1);
  if (hasRelic(g, 'gilded-oar') && cards.length >= 3) m.oil = Math.min(m.maxOil, m.oil + 1);
  m.stats.longestChain = Math.max(m.stats.longestChain, cards.length);
  m.stats.biggestHit = Math.max(m.stats.biggestHit, throughWard);
  m.stats.finishSuit = cards[cards.length - 1].suit;
  m.discard.push(...cards);
  m.hand = m.hand.filter((_, i) => !m.selected.includes(i));
  m.selected = [];
  m.lastEvent = `Chain ${cards.map((c) => c.value).join('+')}`
    + (math.links ? ` +${math.links * 3} links` : '')
    + ` = ${math.damage}, ${throughWard} through ward`
    + (backlash ? `, backlash ${backlash}` : '') + '.';
  if (m.rivalHp <= 0) return winMatch(g);
  if (g.hull <= 0) return loseMatch(g);
  return math;
}

// Option 3 — BRACE: ward up, oil up, discard your lowest card — but he
// poles closer, so NEXT grows. Safe now, dearer later.
export function brace(g) {
  const m = g.match;
  if (!m || m.over) return null;
  const gain = 6 + (hasRelic(g, 'stone-keel') ? 3 : 0);
  m.ward += gain; m.oil = Math.min(m.maxOil, m.oil + 1);
  m.poleBonus += m.rivalIndex === 6 ? 3 : 2;
  m.stats.braces++;
  if (m.hand.length) {
    const low = m.hand.reduce((b, c, i) => (c.value < m.hand[b].value ? i : b), 0);
    m.discard.push(m.hand.splice(low, 1)[0]);
  }
  m.selected = [];
  m.lastEvent = `Braced +${gain} ward, +1 oil. He poles closer: NEXT +${m.rivalIndex === 6 ? 3 : 2}.`;
  return gain;
}

// End turn: his printed NEXT lands through your ward, then fresh intent.
export function endTurn(g) {
  const m = g.match;
  if (!m || m.over) return null;
  const blow = nextBlow(g);
  const pierce = m.rivalIndex === 7 ? 2 : m.rivalIndex === 10 ? 3 : 0;
  const through = Math.max(0, blow - Math.max(0, m.ward - pierce));
  m.ward = Math.max(0, m.ward - Math.max(0, blow - pierce));
  g.hull -= through; m.stats.hullLost += through;
  m.stats.maxWard = Math.max(m.stats.maxWard, m.ward);
  m.lastEvent = `${m.rival.name} hits ${blow}: ${through} through ward.`;
  if (g.hull <= 0) return loseMatch(g);
  m.turn++; m.hooksThisTurn = 0; m.poleBonus = 0; m.selected = [];
  m.discard.push(...m.hand); m.hand = [];
  dealIntent(g); drawHand(g);
  return blow;
}

function contractMet(g) {
  const m = g.match, s = m.stats;
  const checks = {
    'hook-twice': s.hooks >= 2, 'untouched': s.hullLost === 0,
    'long-chain': s.longestChain >= 4, 'no-brace': s.braces === 0,
    'moth-finish': s.finishSuit === 'moth', 'stone-wall': s.maxWard >= 9,
    'thrifty': m.oil >= 4, 'steal-nine': s.stoleNine,
    'clean-chain': s.broken === 0, 'quick': m.turn <= 4,
    'lanterns': (s.suitsPlayed.lantern || 0) >= 3,
    'reeds': (s.suitsPlayed.reed || 0) >= 3,
    'stones': (s.suitsPlayed.stone || 0) >= 3,
    'moths': (s.suitsPlayed.moth || 0) >= 3,
    'comeback': g.hull < 8 && g.hull > 0,
    'hooked-hand': s.hookedPlayed, 'big-hit': s.biggestHit >= 24,
    'patient': s.braces >= 2,
  };
  return !!checks[m.contract.id];
}
function winMatch(g) {
  const m = g.match; m.over = 'win';
  g.score += 100 + g.hull * 2 + m.turn * -5 + (contractMet(g) ? 50 : 0);
  if (contractMet(g)) g.contractsDone.push(m.contract.id);
  const full = buildFullSet().filter((c) => !g.deck.some((d) => d.id === c.id));
  const pool = shuffle(g.rng, full);
  g.draft = { cards: pool.slice(0, 3),
              relic: (m.rivalIndex + 1) % 3 === 0
                ? RELICS.filter((r) => !hasRelic(g, r.id))[Math.floor(g.rng() * 4)] : null,
              contractMet: contractMet(g) };
  g.screen = 'victory';
  return 'win';
}
function loseMatch(g) {
  g.match.over = 'lose'; g.screen = 'defeat';
  return 'lose';
}
export function takeDraft(g, cardIndex) {
  if (g.draft && g.draft.cards[cardIndex]) g.deck.push(g.draft.cards[cardIndex]);
  if (g.draft && g.draft.relic) {
    g.relics.push(g.draft.relic);
    if (g.draft.relic.id === 'warm-scarf') { g.maxHull += 6; g.hull += 6; }
  }
  g.hull = Math.min(g.maxHull, g.hull + 4);
  g.draft = null; g.rivalIndex++;
  if (g.rivalIndex >= RIVALS.length) { g.screen = 'champion'; return 'champion'; }
  return startMatch(g);
}
export { RIVALS, CONTRACTS, RELICS };

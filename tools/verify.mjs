// Verify counts from the data tables and run a greedy bot through the real
// engine: hook the biggest intent card when NEXT threatens, play the best
// clean chain it can find, brace when the blow would sink it.
import { buildFullSet, chainDamage } from '../game/src/cards.js';
import { RIVALS, CONTRACTS, RELICS } from '../game/src/rivals.js';
import * as E from '../game/src/engine.js';

console.log(`cards ${buildFullSet().length} rivals ${RIVALS.length} contracts ${CONTRACTS.length} relics ${RELICS.length}`);

function bestChain(hand) {
  let best = null;
  const idx = hand.map((_, i) => i);
  const subsets = [];
  for (let mask = 1; mask < (1 << idx.length); mask++)
    subsets.push(idx.filter((i) => mask & (1 << i)));
  for (const sub of subsets) {
    // try the subset in value order and in hand order
    for (const order of [sub, sub.slice().sort((a, b) => hand[b].value - hand[a].value)]) {
      const cards = order.map((i) => hand[i]);
      const math = chainDamage(cards);
      if (math.breaks) continue;
      if (!best || math.damage > best.math.damage) best = { order, math };
    }
  }
  return best;
}

function botCampaign(seed) {
  const g = E.newCampaign(seed);
  E.startMatch(g, 0);
  let guard = 0;
  while (g.screen !== 'champion' && g.screen !== 'defeat' && guard++ < 600) {
    if (g.screen === 'victory') {
      const cards = g.draft.cards;
      const pick = cards.reduce((b, c, i) => (c.value > cards[b].value ? i : b), 0);
      E.takeDraft(g, pick);
      continue;
    }
    const m = g.match, blow = E.nextBlow(g);
    const best = bestChain(m.hand);
    const lethal = best && best.math.damage - Math.max(0, m.rivalWard) >= m.rivalHp;
    if (lethal) { m.selected = best.order; E.playChain(g); continue; }
    if (E.canHook(g) && blow - m.ward >= 7) { E.hook(g); continue; }
    if (best && best.math.damage >= 9) {
      m.selected = best.order; E.playChain(g);
      if (g.screen === 'table') E.endTurn(g);
      continue;
    }
    if (blow - m.ward >= g.hull - 4 || !best) { E.brace(g); E.endTurn(g); continue; }
    if (best) { m.selected = best.order; E.playChain(g); if (g.screen === 'table') E.endTurn(g); }
    else E.endTurn(g);
  }
  return { won: g.rivalIndex, screen: g.screen, hull: g.hull, deck: g.deck.length, score: g.score };
}

let champions = 0, crossings = 0;
for (let seed = 1; seed <= 20; seed++) {
  const r = botCampaign(seed);
  crossings += r.screen === 'champion' ? 12 : r.won;
  if (r.screen === 'champion') champions++;
  console.log(`seed ${seed}: ${r.screen} crossings ${r.screen === 'champion' ? 12 : r.won}/12 hull ${r.hull} deck ${r.deck} score ${r.score}`);
}
console.log(`bot: champion ${champions}/20 campaigns, crossings ${crossings}/240`);

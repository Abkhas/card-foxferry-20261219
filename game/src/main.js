// Input + screen flow for THE FOX AT THE FERRY.
// Mouse: click hand cards to build a chain, click the signpost options.
// Keys: 1 hook, 2 play chain, 3 brace, SPACE end turn, ENTER advance.
import { buildFullSet } from './cards.js';
import * as E from './engine.js';
import { render, handRect, optionRect, draftRect, W, H } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let g = E.newCampaign(7);
g._rivals = { RIVALS: E.RIVALS };
g._sample = buildFullSet().filter((c) => c.copy === 0 && [9, 7, 8, 6, 5].includes(c.value)
  && ((c.suit === 'lantern' && c.value === 9) || (c.suit === 'reed' && c.value === 7)
   || (c.suit === 'stone' && c.value === 8) || (c.suit === 'moth' && c.value === 6)
   || (c.suit === 'lantern' && c.value === 5)));

function draw() { render(ctx, g); }
function act(fn, sound) {
  const before = g.screen;
  const r = fn();
  if (sound) sound(r);
  if (g.screen === 'victory' && before !== 'victory') sfx.win();
  if (g.screen === 'defeat' && before !== 'defeat') sfx.lose();
  draw();
  return r;
}
const doHook = () => act(() => E.hook(g), (r) => r && sfx.hook());
const doPlay = () => act(() => E.playChain(g), (r) => r && sfx.chain(r.links || 0));
const doBrace = () => act(() => E.brace(g), () => sfx.brace());
const doEnd = () => act(() => E.endTurn(g), () => sfx.hit());

function advance() {
  if (g.screen === 'title') act(() => E.startMatch(g, 0));
  else if (g.screen === 'defeat' || g.screen === 'champion') {
    location.reload();
  }
}
canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * W / rect.width;
  const y = (ev.clientY - rect.top) * H / rect.height;
  const hit = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  if (g.screen === 'title') { advance(); return; }
  if (g.screen === 'victory') {
    const i = [0, 1, 2].findIndex((k) => hit(draftRect(k)));
    if (i >= 0) act(() => E.takeDraft(g, i), () => sfx.snap());
    return;
  }
  if (g.screen !== 'table') { advance(); return; }
  const hi = g.match.hand.findIndex((_, i) => hit(handRect(i)));
  if (hi >= 0) { E.toggleSelect(g, hi); sfx.snap(); draw(); return; }
  const oi = [0, 1, 2].findIndex((k) => hit(optionRect(k)));
  if (oi === 0) doHook(); else if (oi === 1) doPlay(); else if (oi === 2) doBrace();
});
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') { advance(); return; }
  if (g.screen !== 'table') return;
  if (ev.key === '1') doHook();
  else if (ev.key === '2') doPlay();
  else if (ev.key === '3') doBrace();
  else if (ev.key === ' ') { ev.preventDefault(); doEnd(); }
  else if (/^[4-9]$/.test(ev.key)) {
    const i = Number(ev.key) - 4;
    if (g.match.hand[i]) { E.toggleSelect(g, i); sfx.snap(); draw(); }
  }
});

// Deterministic screenshot states (?shot=cover|title|victory|defeat):
// real engine states, posed mid-game — never a cold menu for the cover.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover' || shot === 'victory' || shot === 'defeat') {
  g.rivalIndex = 6;                       // Tarn the Ferryman, crossing 7
  g.deck.push(...buildFullSet().filter((c) => c.copy === 1 && c.value >= 7).slice(0, 8));
  g.relics.push(E.RELICS[0], E.RELICS[6]); // Brass Hook, Chain Rope
  E.startMatch(g, 6);
  const m = g.match;
  const pick = (suit, value) => buildFullSet().find((c) => c.suit === suit && c.value === value && c.copy === 0);
  m.intent = [pick('moth', 9), pick('stone', 6)];       // NEXT 9+6+2 = 17
  m.hand = [pick('lantern', 8), pick('reed', 7), pick('reed', 6), pick('stone', 5), pick('moth', 9)];
  m.selected = [0, 1, 2];                               // 8+7+6 chain lit
  m.rivalHp = 23; m.rivalWard = 4; m.ward = 5; m.oil = 4; m.turn = 3;
  g.hull = 24;
  m.lastEvent = 'Tarn grins: hook the 9, or eat 17.';
  if (shot === 'victory') { m.rivalHp = 4; E.playChain(g);
    g.draft.cards = [pick('lantern', 9), pick('moth', 8), pick('reed', 9)];
    g.draft.relic = E.RELICS[6]; g.draft.contractMet = true; g.score = 1240; }
  if (shot === 'defeat') { g.hull = 3; m.ward = 0; E.endTurn(g); }
}
draw();

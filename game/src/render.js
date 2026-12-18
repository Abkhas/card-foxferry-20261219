// Scene-first renderer: the river, the ferry and one large acting fox fill
// ~70% of the cover. Text lives in five blocks only — headline, the signpost
// of three priced options, the chain band, the life signs, the footer strip.
import { SUITS, suitOf, chainDamage } from './cards.js';
import { nextBlow, hookCost, canHook, selectedCards } from './engine.js';

export const W = 1024, H = 640;
export const handRect = (i, n) => ({ x: 58 + i * 126, y: 446, w: 114, h: 156 });
export const optionRect = (i) => ({ x: 770, y: 150 + i * 74, w: 238, h: 64 });
export const draftRect = (i) => ({ x: 212 + i * 210, y: 250, w: 180, h: 260 });

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
export function suitShape(ctx, shape, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath();
  if (shape === 'circle') ctx.arc(x, y, r, 0, Math.PI * 2);
  else if (shape === 'triangle') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r); ctx.lineTo(x - r, y + r); }
  else if (shape === 'square') ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
  else { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); }
  ctx.closePath(); ctx.fill();
}

function sky(ctx, dawn = 0.5) {
  const g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, '#2b3a67'); g.addColorStop(0.45, '#7a5a8c');
  g.addColorStop(0.75, '#e08a5a'); g.addColorStop(1, '#f7c873');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 470);
  // low sun + moon + stars
  ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(150, 330, 52, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,176,.35)'; ctx.beginPath(); ctx.arc(150, 330, 86, 0, 7); ctx.fill();
  ctx.fillStyle = '#f4ecd8'; ctx.beginPath(); ctx.arc(905, 82, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a5a8c'; ctx.beginPath(); ctx.arc(918, 74, 22, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 223) % W, y = (i * 67) % 210;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  // far hills + pine banks
  ctx.fillStyle = '#4a4a72';
  ctx.beginPath(); ctx.moveTo(0, 360);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, 330 - Math.sin(x * 0.011) * 42 - (x % 128) * 0.12);
  ctx.lineTo(W, 470); ctx.lineTo(0, 470); ctx.fill();
  ctx.fillStyle = '#23483c';
  for (let i = 0; i < 26; i++) {
    const x = i * 42 + (i % 3) * 9, h = 64 + (i * 37) % 58, y = 428;
    if (x > 250 && x < 700) continue; // keep the fox's stage clear
    ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + 17, y); ctx.lineTo(x - 17, y); ctx.fill();
    ctx.fillRect(x - 3, y - 8, 6, 12);
  }
  // river
  const rg = ctx.createLinearGradient(0, 420, 0, 640);
  rg.addColorStop(0, '#e8a05c'); rg.addColorStop(0.25, '#5a6a9c'); rg.addColorStop(1, '#24355e');
  ctx.fillStyle = rg; ctx.fillRect(0, 420, W, 220);
  ctx.strokeStyle = 'rgba(255,220,160,.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 22; i++) {
    const y = 436 + i * 9, x = (i * 173) % 900, len = 34 + (i * 41) % 70;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // ferry deck planks in the foreground
  ctx.fillStyle = '#6e4526';
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(120, 470); ctx.lineTo(904, 470);
  ctx.lineTo(W, 640); ctx.fill();
  ctx.strokeStyle = 'rgba(40,22,10,.65)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath(); ctx.moveTo(120 + i * 78, 470); ctx.lineTo(i * 102, 640); ctx.stroke();
  }
  for (const y of [505, 550, 600]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(104, 458, 816, 16);
  ctx.fillStyle = '#7a4e28'; rr(ctx, 812, 512, 74, 92, 10); ctx.fill();
  ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 4;
  for (const y of [534, 562, 590]) { ctx.beginPath(); ctx.moveTo(812, y); ctx.lineTo(886, y); ctx.stroke(); }
  ctx.fillStyle = '#96683a'; ctx.fillRect(896, 536, 84, 68);
  ctx.strokeRect(896, 536, 84, 68);
  ctx.beginPath(); ctx.moveTo(896, 536); ctx.lineTo(980, 604); ctx.moveTo(980, 536); ctx.lineTo(896, 604); ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(742, 578, 42, 17, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(742, 578, 25, 10, 0, 0, 7); ctx.stroke();
}

// One large acting fox, centre-frame, poling the ferry and holding his
// intent cards up where you can read — and hook — them.
function fox(ctx, rival, mood = 'grin') {
  const cx = 425, coat = rival.coat, cream = '#fdf3e0';
  // great tail curling round the deck, cream tip
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.ellipse(cx + 168, 458, 112, 46, 0.45, 0, 7); ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath(); ctx.ellipse(cx + 242, 428, 50, 32, 0.7, 0, 7); ctx.fill();
  // coat body
  ctx.fillStyle = '#33506e';
  ctx.beginPath(); ctx.moveTo(cx - 92, 478); ctx.quadraticCurveTo(cx - 104, 330, cx - 58, 292);
  ctx.lineTo(cx + 58, 292); ctx.quadraticCurveTo(cx + 104, 330, cx + 92, 478); ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath(); ctx.moveTo(cx - 34, 300); ctx.lineTo(cx + 34, 300);
  ctx.lineTo(cx + 16, 478); ctx.lineTo(cx - 16, 478); ctx.fill();
  // buttons + belt
  ctx.fillStyle = '#f2a33c';
  for (const y of [350, 392, 434]) { ctx.beginPath(); ctx.arc(cx, y, 7, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(cx - 94, 448, 188, 20);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(cx - 18, 450, 36, 16);
  // left arm on the pole
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 196, 128); ctx.lineTo(cx + 118, 486); ctx.stroke();
  ctx.strokeStyle = '#33506e'; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(cx + 70, 322); ctx.quadraticCurveTo(cx + 150, 330, cx + 152, 262); ctx.stroke();
  ctx.fillStyle = coat; ctx.beginPath(); ctx.arc(cx + 154, 252, 24, 0, 7); ctx.fill();
  // right arm raised, fanning the intent cards
  ctx.strokeStyle = '#33506e'; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(cx - 70, 322); ctx.quadraticCurveTo(cx - 158, 300, cx - 168, 226); ctx.stroke();
  ctx.fillStyle = coat; ctx.beginPath(); ctx.arc(cx - 170, 216, 24, 0, 7); ctx.fill();
  // ears
  for (const s of [-1, 1]) {
    ctx.fillStyle = coat;
    ctx.beginPath(); ctx.moveTo(cx + s * 44, 168); ctx.lineTo(cx + s * 104, 58);
    ctx.lineTo(cx + s * 118, 186); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a3a2a';
    ctx.beginPath(); ctx.moveTo(cx + s * 62, 158); ctx.lineTo(cx + s * 98, 88);
    ctx.lineTo(cx + s * 104, 168); ctx.closePath(); ctx.fill();
  }
  // head: broad cheeks tapering to the muzzle
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(cx - 104, 150); ctx.quadraticCurveTo(cx - 112, 252, cx - 46, 292);
  ctx.quadraticCurveTo(cx, 316, cx + 46, 292);
  ctx.quadraticCurveTo(cx + 112, 252, cx + 104, 150);
  ctx.quadraticCurveTo(cx, 104, cx - 104, 150); ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(cx - 92, 208); ctx.quadraticCurveTo(cx - 58, 292, cx - 18, 304);
  ctx.quadraticCurveTo(cx, 262, cx + 18, 304);
  ctx.quadraticCurveTo(cx + 58, 292, cx + 92, 208);
  ctx.quadraticCurveTo(cx + 44, 240, cx, 238);
  ctx.quadraticCurveTo(cx - 44, 240, cx - 92, 208); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(cx - 34, 238); ctx.lineTo(cx + 34, 238);
  ctx.quadraticCurveTo(cx + 20, 282, cx, 288);
  ctx.quadraticCurveTo(cx - 20, 282, cx - 34, 238); ctx.fill();
  // eyes: sly, looking at your hand
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx + s * 44, 196, 21, 24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#241a12'; ctx.beginPath(); ctx.arc(cx + s * 44 - 5, 202, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + s * 44 - 8, 198, 3.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5a2e16'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx + s * 66, 164); ctx.lineTo(cx + s * 26, 176); ctx.stroke();
  }
  // nose + grin with one fang
  ctx.fillStyle = '#33231c';
  ctx.beginPath(); ctx.ellipse(cx, 282, 15, 11, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a2e16'; ctx.lineWidth = 5;
  ctx.beginPath();
  if (mood === 'beaten') { ctx.arc(cx, 306, 26, Math.PI * 1.15, Math.PI * 1.85); }
  else { ctx.arc(cx - 8, 282, 34, Math.PI * 0.12, Math.PI * 0.72); }
  ctx.stroke();
  if (mood !== 'beaten') {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(cx + 16, 302); ctx.lineTo(cx + 26, 302); ctx.lineTo(cx + 21, 320); ctx.fill();
  }
  // scarf + hat by rival
  ctx.fillStyle = rival.scarf;
  rr(ctx, cx - 66, 292, 132, 30, 14); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 44, 318); ctx.lineTo(cx + 84, 318); ctx.lineTo(cx + 70, 392); ctx.lineTo(cx + 40, 372); ctx.fill();
  if (rival.hat === 'cap') {
    ctx.fillStyle = rival.scarf;
    ctx.beginPath(); ctx.ellipse(cx, 132, 92, 34, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(cx - 108, 126, 216, 13);
  } else if (rival.hat === 'hood') {
    ctx.strokeStyle = rival.scarf; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.arc(cx, 196, 112, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
  }
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitOf(card);
  ctx.save();
  if (opts.lift) y -= 18;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  ctx.fillStyle = opts.faceDown ? '#33506e' : '#fff8ea';
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.selected ? 6 : 3;
  ctx.strokeStyle = opts.selected ? '#ffd94e' : suit.dark;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
  if (opts.faceDown) {
    suitShape(ctx, 'circle', x + w / 2, y + h / 2, w * 0.22, '#f2a33c');
    ctx.restore(); return;
  }
  ctx.fillStyle = suit.color; rr(ctx, x, y, w, h * 0.30, 12); ctx.fill();
  ctx.fillRect(x, y + h * 0.22, w, h * 0.08);
  suitShape(ctx, suit.shape, x + w * 0.24, y + h * 0.15, w * 0.13, '#fff8ea');
  text(ctx, String(card.value), x + w * 0.68, y + h * 0.16, h * 0.30, '#fff8ea', 'center', 900);
  suitShape(ctx, suit.shape, x + w / 2, y + h * 0.52, w * 0.24, suit.color);
  text(ctx, card.name, x + w / 2, y + h * 0.78, Math.min(h * 0.105, w * 0.108), suit.dark, 'center');
  text(ctx, suit.verb, x + w / 2, y + h * 0.90, Math.max(12, h * 0.095), '#6e4526', 'center');
  if (card.hooked) text(ctx, 'HOOKED', x + w / 2, y + h * 0.40, 13, '#c63d4e', 'center', 900);
  ctx.restore();
}

function headline(ctx, s, sub) {
  ctx.fillStyle = 'rgba(26,18,32,.92)'; ctx.fillRect(0, 0, W, 56);
  text(ctx, s, W / 2, sub ? 21 : 28, 30, '#ffe9b0', 'center', 900);
  if (sub) text(ctx, sub, W / 2, 45, 15, '#f2c14e', 'center');
}
function footer(ctx, s) {
  ctx.fillStyle = 'rgba(26,18,32,.94)'; ctx.fillRect(0, 606, W, 34);
  text(ctx, s, W / 2, 623, 17, '#f7e3bb', 'center');
}
function sign(ctx, x, y, w, h, fill = 'rgba(38,26,18,.92)') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#c98d4e'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 12); ctx.stroke();
}

function drawTable(ctx, g) {
  const m = g.match, rival = m.rival;
  sky(ctx); fox(ctx, rival);
  const blow = nextBlow(g);
  const best = m.intent.reduce((b, c) => Math.max(b, c.value), 0);
  headline(ctx, `HOOK HIS ${best} — OR EAT NEXT ${blow}`,
    `${rival.name.toUpperCase()} ${rival.title.toUpperCase()} · CROSSING ${m.rivalIndex + 1} OF 12 · TURN ${m.turn}`);
  // his face-up intent cards, fanned by his raised paw — the hook target
  m.intent.forEach((c, i) => {
    ctx.save();
    ctx.translate(150 + i * 96, 238); ctx.rotate(-0.13 + i * 0.13);
    drawCard(ctx, c, -44, -66, 88, 132);
    ctx.restore();
  });
  // the hook itself, arcing from your side to his biggest card
  ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 4; ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.moveTo(660, 470);
  ctx.quadraticCurveTo(560, 120, 150 + m.intent.findIndex((c) => c.value === best) * 96 + 34, 178);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(660, 486, 20, Math.PI * 0.4, Math.PI * 1.9); ctx.stroke();
  // giant NEXT counter in his lantern
  ctx.fillStyle = 'rgba(255,180,60,.30)';
  ctx.beginPath(); ctx.arc(668, 300, 74, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2410'; rr(ctx, 620, 238, 96, 124, 16); ctx.fill();
  ctx.strokeStyle = '#f2a33c'; ctx.lineWidth = 5; rr(ctx, 620, 238, 96, 124, 16); ctx.stroke();
  text(ctx, 'NEXT', 668, 262, 20, '#f7c873', 'center', 900);
  text(ctx, String(blow), 668, 312, 62, '#ffe9b0', 'center', 900);
  // life signs nailed to the ferry rail
  sign(ctx, 18, 66, 196, 86);
  text(ctx, `♥ HULL ${g.hull}/${g.maxHull}`, 116, 90, 24, '#ffb3a0', 'center', 900);
  text(ctx, `WARD ${m.ward} · OIL ${m.oil}/${m.maxOil}`, 116, 122, 19, '#f7e3bb', 'center');
  sign(ctx, 18, 322, 232, 72);
  text(ctx, `${rival.name.toUpperCase()} ♥ ${Math.max(0, m.rivalHp)}/${m.rivalMaxHp}`, 134, 344, 23, '#ffe9b0', 'center', 900);
  text(ctx, `his ward ${m.rivalWard} · deck ${m.drawPile.length}`, 134, 372, 17, '#f7e3bb', 'center');
  // signpost: three numbered priced options
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(878, 128, 16, 300);
  const sel = selectedCards(g);
  const math = sel.length ? chainDamage(sel) : null;
  const options = [
    [`1 HOOK his ${best}`, `pay ${hookCost(g)} oil · NEXT ${blow}→${blow - best} · +2 ward`, canHook(g)],
    [sel.length ? `2 PLAY CHAIN ${math.damage}` : '2 PLAY CHAIN',
     sel.length ? `${sel.map((c) => c.value).join('+')}${math.links ? ` +${math.links * 3} links` : ''}${math.breaks ? ` · backlash ${math.backlash}` : ''}` : 'click cards: same suit or step ±1', sel.length > 0],
    ['3 BRACE +6 ward', `+1 oil, drop lowest · NEXT +${m.rivalIndex === 6 ? 3 : 2}`, true],
  ];
  options.forEach(([title, sub, live], i) => {
    const r = optionRect(i);
    sign(ctx, r.x, r.y, r.w, r.h, live ? 'rgba(58,36,16,.96)' : 'rgba(38,30,28,.82)');
    text(ctx, title, r.x + 14, r.y + 22, 23, live ? '#ffe9b0' : '#9a8a7a', 'left', 900);
    text(ctx, sub, r.x + 14, r.y + 47, 15.5, live ? '#f7e3bb' : '#8a7a6a', 'left');
  });
  text(ctx, 'SPACE = end turn, eat NEXT', 889, 398, 16, '#ffe9b0', 'center');
  // chain band above your hand
  if (sel.length) {
    sign(ctx, 58, 404, 630, 36, 'rgba(26,18,32,.92)');
    text(ctx, `${sel.map((c) => c.value).join(' + ')}${math.links ? ` + CHAIN ${math.links * 3}` : ''} = ${math.damage}${math.breaks ? `  (broken: backlash ${math.backlash})` : ''}`,
      373, 422, 22, math.breaks ? '#ff9a8a' : '#ffe9b0', 'center', 900);
  } else {
    text(ctx, m.lastEvent, 373, 422, 18, '#fff3da', 'center');
  }
  // your hand, physically large
  m.hand.forEach((c, i) => {
    const r = handRect(i, m.hand.length);
    drawCard(ctx, c, r.x, r.y, r.w, r.h, { selected: m.selected.includes(i), lift: m.selected.includes(i) });
  });
  footer(ctx, `72 cards · 4 suits by colour+shape · 12 rivals · 18 contracts · 12 relics · contract: ${m.contract.text} (${m.contract.bonus})`);
}

function drawTitle(ctx, g) {
  sky(ctx);
  const { RIVALS } = g._rivals;
  fox(ctx, RIVALS[3]);
  headline(ctx, 'THE FOX AT THE FERRY', 'HOOK HIS FACE-UP CARD — OR EAT THE BLOW IT PRINTS');
  sign(ctx, 600, 92, 398, 330);
  text(ctx, '12 RIVALS ACROSS THE RIVER', 799, 118, 21, '#ffe9b0', 'center', 900);
  RIVALS.forEach((r, i) => {
    const x = 626 + (i % 2) * 196, y = 152 + Math.floor(i / 2) * 44;
    ctx.fillStyle = r.coat; ctx.beginPath(); ctx.arc(x + 14, y, 13, 0, 7); ctx.fill();
    ctx.fillStyle = r.scarf; ctx.fillRect(x + 2, y + 8, 24, 7);
    text(ctx, `${r.name} ♥${r.hp}`, x + 36, y, 18, '#f7e3bb', 'left');
  });
  sign(ctx, 600, 438, 398, 64, 'rgba(58,36,16,.96)');
  text(ctx, '▶  CLICK OR PRESS ENTER TO CROSS', 799, 470, 22, '#ffe9b0', 'center', 900);
  // sample hand so the title already shows real cards
  g._sample.forEach((c, i) => drawCard(ctx, c, 64 + i * 118, 446, 108, 156));
  footer(ctx, '72 cards · 4 suits by colour+shape · 12 rivals · 18 contracts · 12 relics · keys 1/2/3 + SPACE');
}

function drawVictory(ctx, g) {
  sky(ctx); fox(ctx, g.match.rival, 'beaten');
  headline(ctx, `${g.match.rival.name.toUpperCase()} BOWS — CROSSING ${g.match.rivalIndex + 1} WON`,
    `SCORE ${g.score} · HULL ${g.hull}/${g.maxHull}${g.draft?.contractMet ? ' · CONTRACT KEPT ✓' : ''}`);
  text(ctx, 'DRAFT ONE CARD INTO YOUR DECK', 512, 216, 28, '#fff3da', 'center', 900);
  (g.draft?.cards || []).forEach((c, i) => {
    const r = draftRect(i); drawCard(ctx, c, r.x, r.y, r.w, r.h);
  });
  if (g.draft?.relic) {
    sign(ctx, 312, 528, 400, 56);
    text(ctx, `RELIC: ${g.draft.relic.name} — ${g.draft.relic.text}`, 512, 556, 18, '#ffe9b0', 'center');
  }
  footer(ctx, `deck grows ${g.deck.length} → ${g.deck.length + 1} of 72 cards · heal 4 · next rival waits mid-river`);
}

function drawDefeat(ctx, g) {
  const m = g.match;
  sky(ctx); fox(ctx, m.rival);
  ctx.fillStyle = 'rgba(20,14,34,.45)'; ctx.fillRect(0, 56, W, 550);
  headline(ctx, 'THE FERRY TURNS BACK', `${m.rival.name.toUpperCase()} ${m.rival.title.toUpperCase()} KEEPS THE FAR BANK`);
  sign(ctx, 262, 150, 500, 240);
  text(ctx, 'DEFEAT', 512, 196, 54, '#ff9a8a', 'center', 900);
  text(ctx, `Crossings won: ${m.rivalIndex} of 12 · Score ${g.score}`, 512, 248, 23, '#f7e3bb', 'center');
  text(ctx, `The blow that sank you: NEXT ${nextBlow(g)}`, 512, 288, 23, '#ffe9b0', 'center');
  text(ctx, 'Hook the big card. Brace before you must.', 512, 330, 20, '#f7e3bb', 'center');
  m.intent.forEach((c, i) => drawCard(ctx, c, 402 + i * 118, 414, 108, 156));
  footer(ctx, 'press ENTER to pole out again · 72 cards · 12 rivals · 18 contracts · 12 relics');
}

function drawChampion(ctx, g) {
  sky(ctx); fox(ctx, g._rivals.RIVALS[11], 'beaten');
  headline(ctx, 'OLD VESS BOWS — THE FAR BANK IS YOURS', `ALL 12 CROSSINGS WON · SCORE ${g.score}`);
  sign(ctx, 312, 180, 400, 150);
  text(ctx, 'CHAMPION OF THE FERRY', 512, 222, 30, '#ffe9b0', 'center', 900);
  text(ctx, `Hull ${g.hull}/${g.maxHull} · deck ${g.deck.length} cards`, 512, 268, 22, '#f7e3bb', 'center');
  text(ctx, `Contracts kept ${g.contractsDone.length} · relics ${g.relics.length}`, 512, 302, 22, '#f7e3bb', 'center');
  footer(ctx, 'press ENTER to cross again');
}

export function render(ctx, g) {
  ctx.clearRect(0, 0, W, H);
  if (g.screen === 'title') drawTitle(ctx, g);
  else if (g.screen === 'victory') drawVictory(ctx, g);
  else if (g.screen === 'defeat') drawDefeat(ctx, g);
  else if (g.screen === 'champion') drawChampion(ctx, g);
  else drawTable(ctx, g);
}
export { SUITS };

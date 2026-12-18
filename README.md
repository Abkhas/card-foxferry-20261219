# THE FOX AT THE FERRY

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-foxferry-20261219/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-foxferry-20261219/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

**Hook his face-up card — or eat the blow it prints.**

Twelve ferry-fox rivals pole out to meet you mid-river. Each one's next
blow is printed on face-up intent cards he is holding up where you can
read them: NEXT 17 in his lantern. Every turn is one priced choice:

1. **HOOK his 9** — pay oil, steal the biggest intent card off his pole
   into your own hand, NEXT falls 17 → 8 — but he gains +2 ward for the
   insult, and Old Vess remembers every hook forever.
2. **PLAY CHAIN** — click cards that share a suit or step by one value;
   each link is +3 and the equation is printed on the deck
   (`8 + 7 + 6 + CHAIN 6 = 27`). Break a link and the blow halves while
   backlash burns your hull: blind pressing is negative-EV.
3. **BRACE** — +6 ward, +1 oil, drop your lowest card — and he poles
   closer, so NEXT grows. Safe now, dearer later.

Four suits told apart by colour **and** shape — Lantern ● (+1 oil),
Reed ▲ (draw), Stone ■ (+3 ward), Moth ◆ (pierces ward) — values 1–9,
two copies each. Win a crossing and draft one of three cards into a
deck that grows from 24 toward the full set; every third fox leaves a
relic (Brass Hook, Chain Rope, Tide Table…), and each crossing signs a
contract (hook twice, win untouched, steal a 9…) for a printed bonus.
Lose and the defeat screen names the NEXT that sank you.

**72 cards, 12 rivals, 18 contracts, 12 relics, 4 suits** — every count
summed from the game data by `tools/verify.mjs`, which also runs a
greedy bot (hooks when NEXT threatens, plays the best clean chain,
braces before sinking) through the real engine: **234/240 crossings,
champion in 17/20 campaigns**.

Play: click cards or press 4–8 to build a chain, 1 hook, 2 play,
3 brace, SPACE ends the turn and eats NEXT. Serve the folder and open
`game/index.html` in a desktop browser; no network, no build, sound
synthesized in `game/src/audio.js`. Verify with `node tools/verify.mjs`.

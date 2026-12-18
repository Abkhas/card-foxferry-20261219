// The twelve ferry-fox rivals, the contracts they sign, and the relics.
// Counts quoted anywhere are summed from these tables: 12 rivals,
// 18 contracts, 12 relics.

export const RIVALS = [
  { name: 'Pip',    title: 'the Stowaway',    hp: 18, bite: 0, coat: '#d97b3f', scarf: '#3fae6a', hat: 'cap',   trait: 'No trait. Learn the hook.' },
  { name: 'Marn',   title: 'the Toll-Taker',  hp: 22, bite: 0, coat: '#c96a35', scarf: '#4a7fd4', hat: 'cap',   trait: 'Steals 1 oil when hit.' },
  { name: 'Sella',  title: 'the Reedwife',    hp: 24, bite: 1, coat: '#e08a4a', scarf: '#f2a33c', hat: 'hood',  trait: 'NEXT +1. Reed cards heal her 1.' },
  { name: 'Vesk',   title: 'the Ferry Fox',   hp: 28, bite: 1, coat: '#d97b3f', scarf: '#c63d4e', hat: 'none',  trait: 'NEXT +1. Hooks cost him +2 ward.' },
  { name: 'Orin',   title: 'the Stonepaw',    hp: 32, bite: 1, coat: '#b85c2e', scarf: '#4a7fd4', hat: 'hood',  trait: 'Starts with 6 ward.' },
  { name: 'Luma',   title: 'the Lamplighter', hp: 30, bite: 2, coat: '#e59a55', scarf: '#f2a33c', hat: 'cap',   trait: 'NEXT +2. Lantern cards feed her oil.' },
  { name: 'Tarn',   title: 'the Ferryman',    hp: 36, bite: 2, coat: '#c96a35', scarf: '#175c36', hat: 'none',  trait: 'NEXT +2. Bracing poles him closer (+3).' },
  { name: 'Ivo',    title: 'the Moth-Keeper', hp: 34, bite: 2, coat: '#d98a5a', scarf: '#9a5fd0', hat: 'hood',  trait: 'NEXT +2, pierces 2 ward.' },
  { name: 'Rhea',   title: 'the Current',     hp: 40, bite: 3, coat: '#c05f30', scarf: '#3fae6a', hat: 'cap',   trait: 'NEXT +3. Draws a third intent card.' },
  { name: 'Bram',   title: 'the Boulder',     hp: 48, bite: 3, coat: '#a8502a', scarf: '#1e3f73', hat: 'hood',  trait: 'Starts with 10 ward. NEXT +3.' },
  { name: 'Noct',   title: 'the Night Ferry', hp: 44, bite: 4, coat: '#8a4a3a', scarf: '#9a5fd0', hat: 'none',  trait: 'NEXT +4, pierces 3 ward.' },
  { name: 'Old Vess', title: 'the First Fox', hp: 56, bite: 4, coat: '#e8e0d0', scarf: '#c63d4e', hat: 'hood',  trait: 'NEXT +4. Every hook raises NEXT +1 forever.' },
];

export const CONTRACTS = [
  { id: 'hook-twice',  text: 'Hook twice in one crossing',      bonus: 'heal 4' },
  { id: 'untouched',   text: 'Take no hull damage',             bonus: '+2 max hull' },
  { id: 'long-chain',  text: 'Play a chain of 4 or more',       bonus: 'draft an extra card' },
  { id: 'no-brace',    text: 'Never brace',                     bonus: '+3 oil next crossing' },
  { id: 'moth-finish', text: 'Finish with a Moth card',         bonus: 'heal 3' },
  { id: 'stone-wall',  text: 'End a turn with 9+ ward',         bonus: '+1 max hull' },
  { id: 'thrifty',     text: 'Win with 4+ oil unspent',         bonus: 'heal 2' },
  { id: 'steal-nine',  text: 'Hook a 9 into your hand',         bonus: 'keep the 9 forever' },
  { id: 'clean-chain', text: 'No broken chain all crossing',    bonus: 'heal 3' },
  { id: 'quick',       text: 'Win in 4 turns or fewer',         bonus: '+2 max hull' },
  { id: 'lanterns',    text: 'Play 3 Lantern cards',            bonus: '+3 oil next crossing' },
  { id: 'reeds',       text: 'Play 3 Reed cards',               bonus: 'draft an extra card' },
  { id: 'stones',      text: 'Play 3 Stone cards',              bonus: 'heal 3' },
  { id: 'moths',       text: 'Play 3 Moth cards',               bonus: '+1 max hull' },
  { id: 'comeback',    text: 'Win below 8 hull',               bonus: 'heal 6' },
  { id: 'hooked-hand', text: 'Play a hooked card in a chain',   bonus: 'heal 2' },
  { id: 'big-hit',     text: 'Deal 24+ in one chain',           bonus: '+2 max hull' },
  { id: 'patient',     text: 'Brace twice, then win',           bonus: 'heal 4' },
];

export const RELICS = [
  { id: 'brass-hook',   name: 'Brass Hook',    text: 'Hook costs 1 oil instead of 2.' },
  { id: 'oilskin',      name: 'Oilskin Coat',  text: 'Start each crossing with 5 ward.' },
  { id: 'deep-lantern', name: 'Deep Lantern',  text: 'Max oil 8, start with 4.' },
  { id: 'reed-sandals', name: 'Reed Sandals',  text: 'Draw 6 cards a turn.' },
  { id: 'stone-keel',   name: 'Stone Keel',    text: 'Brace gains +3 more ward.' },
  { id: 'moth-jar',     name: 'Moth Jar',      text: 'Moth cards deal +2.' },
  { id: 'chain-rope',   name: 'Chain Rope',    text: 'Each chain link is +4, not +3.' },
  { id: 'second-pole',  name: 'Second Pole',   text: 'Hook twice a turn.' },
  { id: 'warm-scarf',   name: 'Warm Scarf',    text: '+6 max hull, heal 6.' },
  { id: 'tide-table',   name: 'Tide Table',    text: 'See a third intent card, NEXT counts two lowest.' },
  { id: 'fox-bell',     name: 'Fox Bell',      text: 'First broken chain each crossing is free.' },
  { id: 'gilded-oar',   name: 'Gilded Oar',    text: 'Playing 3+ cards gains 1 oil.' },
];

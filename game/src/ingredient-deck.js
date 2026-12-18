// The pantry shelves: four ingredient families, told apart by colour AND shape,
// so a card reads at thumbnail size and for colour-blind cooks alike.

export const SUITS = {
  fire:  { label: 'Fire',  shape: '▲', colour: '#e2481d', pale: '#ffe3d3', verb: 'burns' },
  water: { label: 'Water', shape: '●', colour: '#1677c8', pale: '#d9efff', verb: 'soothes' },
  leaf:  { label: 'Leaf',  shape: '◆', colour: '#2e9e4f', pale: '#dcf5df', verb: 'guards' },
  star:  { label: 'Star',  shape: '★', colour: '#d99a00', pale: '#fff0c2', verb: 'sparkles' },
};

// name, suit, power (what it adds to a potion), cost (energy to brew it in)
const PANTRY_STOCK = [
  ['Ember Pepper', 'fire', 3, 1], ['Dragon Chilli', 'fire', 4, 2],
  ['Cinder Onion', 'fire', 2, 1], ['Volcano Tomato', 'fire', 4, 2],
  ['Spark Ginger', 'fire', 3, 1], ['Coal Mushroom', 'fire', 5, 3],
  ['Ember Pepper', 'fire', 3, 1], ['Furnace Fig', 'fire', 2, 1],
  ['Moonwater', 'water', 3, 1], ['Glacier Melon', 'water', 4, 2],
  ['Rain Cucumber', 'water', 2, 1], ['Tideberry', 'water', 3, 1],
  ['Deepwell Pear', 'water', 5, 3], ['Mist Lettuce', 'water', 2, 1],
  ['Moonwater', 'water', 3, 1], ['Pond Mint', 'water', 4, 2],
  ['Bark Potato', 'leaf', 3, 1], ['Shield Cabbage', 'leaf', 4, 2],
  ['Thorn Parsnip', 'leaf', 2, 1], ['Oak Acorn', 'leaf', 3, 1],
  ['Ironwood Beet', 'leaf', 5, 3], ['Clover Sprout', 'leaf', 2, 1],
  ['Bark Potato', 'leaf', 3, 1], ['Moss Melon', 'leaf', 4, 2],
  ['Star Anise', 'star', 3, 1], ['Comet Carrot', 'star', 4, 2],
  ['Twinkle Turnip', 'star', 2, 1], ['Nova Nutmeg', 'star', 3, 1],
  ['Galaxy Grape', 'star', 5, 3], ['Dawn Daisy', 'star', 2, 1],
  ['Star Anise', 'star', 3, 1], ['Meteor Mango', 'star', 4, 2],
];

let nextCardId = 1;

/** A fresh shuffled 32-card pantry deck. rng is injectable for seeded screenshots. */
export function buildPantryDeck(rng = Math.random) {
  const deck = PANTRY_STOCK.map(([name, suit, power, cost]) => ({
    id: nextCardId++, name, suit, power, cost,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Deterministic rng so ?screen=table always deals the same readable hand. */
export function seededRng(seed) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function suitPip(suit) {
  const s = SUITS[suit];
  return `<span class="pip pip-${suit}" title="${s.label}">${s.shape}</span>`;
}

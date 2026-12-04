// The word list: original, everyday English words in four themes, each with a one-line
// hint. A game draws five of them, one theme per word, in a seeded order, so the same
// seed always plays the same words. No word here comes from any other game or book.

export const WORDS = [
  // Animals
  { word: 'BEAR', hint: 'A big furry animal that loves honey', theme: 'Animals' },
  { word: 'FROG', hint: 'It hops, croaks and lives near ponds', theme: 'Animals' },
  { word: 'WOLF', hint: 'It howls at the moon in a pack', theme: 'Animals' },
  { word: 'EAGLE', hint: 'A bird of prey with a sharp eye', theme: 'Animals' },
  { word: 'PANDA', hint: 'Black and white, and eats bamboo', theme: 'Animals' },
  { word: 'TIGER', hint: 'Striped hunter of the jungle', theme: 'Animals' },
  // Food
  { word: 'APPLE', hint: 'A fruit that keeps the doctor away', theme: 'Food' },
  { word: 'BREAD', hint: 'Baked daily, best with butter', theme: 'Food' },
  { word: 'HONEY', hint: 'Sweet and golden, made by bees', theme: 'Food' },
  { word: 'LEMON', hint: 'Sour yellow fruit for lemonade', theme: 'Food' },
  { word: 'PASTA', hint: 'Italian noodles, best with sauce', theme: 'Food' },
  { word: 'MELON', hint: 'A big sweet fruit for summer', theme: 'Food' },
  // Space
  { word: 'MOON', hint: 'It lights the night sky', theme: 'Space' },
  { word: 'STAR', hint: 'A distant sun that twinkles', theme: 'Space' },
  { word: 'COMET', hint: 'An icy traveller with a bright tail', theme: 'Space' },
  { word: 'ROCKET', hint: 'It blasts off to the stars', theme: 'Space' },
  { word: 'PLANET', hint: 'Earth is one of these', theme: 'Space' },
  { word: 'ORBIT', hint: 'The path a satellite travels', theme: 'Space' },
  // Nature
  { word: 'RIVER', hint: 'Water that flows to the sea', theme: 'Nature' },
  { word: 'OCEAN', hint: 'Vast salty water, full of waves', theme: 'Nature' },
  { word: 'CLOUD', hint: 'It floats in the sky and brings rain', theme: 'Nature' },
  { word: 'STORM', hint: 'Thunder, lightning and heavy rain', theme: 'Nature' },
  { word: 'FOREST', hint: 'A place thick with trees', theme: 'Nature' },
  { word: 'BLOOM', hint: 'What a flower does in spring', theme: 'Nature' },
];

/**
 * Draw `count` words for one game from the list, in a seeded shuffle, so the same
 * seed always deals the same five words in the same order.
 */
export function dealWords(random, count) {
  const deck = WORDS.slice();
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    const held = deck[index];
    deck[index] = deck[swap];
    deck[swap] = held;
  }
  return deck.slice(0, count);
}

/**
 * Cohesive 16-color dark fantasy palette for Ember Crypt.
 * Single-character indices are used inside pixel-art string matrices.
 */
export const PALETTE: Record<string, string> = {
  '.': '', // transparent
  'k': '#0d0814', // 1. void ink / outline
  'd': '#1c1428', // 2. crypt dark purple
  'p': '#2e223d', // 3. stone mid-dark
  's': '#463959', // 4. stone slate
  'l': '#6b5d7a', // 5. stone highlight / dark steel
  'a': '#9ea2b8', // 6. steel / bone shadow
  'w': '#f4eedc', // 7. bone white / highlight
  'b': '#6e3c24', // 8. dark wood / leather
  'n': '#a46033', // 9. warm wood / bronze
  'r': '#c92a3e', // 10. crimson / ruby
  'o': '#e86a24', // 11. torch ember orange
  'y': '#f7cf4f', // 12. gold / flame bright
  'g': '#2c8c4f', // 13. slime shadow green
  'm': '#6de058', // 14. vibrant slime green
  'c': '#38b6d6', // 15. arcane cyan / XP gem
  'v': '#8d48c4', // 16. shadow magic violet
};

export const PALETTE_HEX = {
  ink: '#0d0814',
  cryptDark: '#1c1428',
  stoneMid: '#2e223d',
  stoneSlate: '#463959',
  stoneLight: '#6b5d7a',
  steel: '#9ea2b8',
  bone: '#f4eedc',
  woodDark: '#6e3c24',
  wood: '#a46033',
  crimson: '#c92a3e',
  ember: '#e86a24',
  gold: '#f7cf4f',
  slimeDark: '#2c8c4f',
  slime: '#6de058',
  cyan: '#38b6d6',
  violet: '#8d48c4',
} as const;

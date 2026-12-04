// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The basket the player steers along the bottom to catch falling letter tiles. */
export const BASKET = {
  width: 120,
  height: 30,
  speed: 620,
  invulnerable: 1.2,
};

export const LIVES = 5;

/** A game is this many words; spelling all of them wins. */
export const WORDS_PER_GAME = 5;

export const LETTER = {
  size: 56,
  /** Base fall speed, pixels per second; it grows a little every word. */
  speed: 135,
  speedPerWord: 10,
  /** Seconds between falling tiles at the first word, shrinking as words pass. */
  interval: 1.5,
  intervalPerWord: 0.08,
  minInterval: 0.9,
  /** Chance a spawned tile is the next letter the word needs (the rest are traps). */
  needChance: 0.65,
  /** Of the trap tiles, the chance it is a later letter of the same word (a tempting trap). */
  laterTrapChance: 0.15,
  points: 10,
  /** Bonus for finishing a word, plus this per life still held. */
  wordBonus: 40,
  wordBonusPerLife: 5,
  /** Every third correct catch in a row pays this streak bonus. */
  streakBonus: 15,
};

/** How many falling tiles can exist at once; the pool is allocated once, at boot. */
export const POOL_SIZE = 48;

/** Seconds the "Word done!" banner holds the game before the next word starts. */
export const WORD_BANNER_SECONDS = 1.4;

/** Seconds a feedback line stays on screen after a catch. */
export const FEEDBACK_SECONDS = 1.6;

export const PALETTE = {
  backdrop: '#1d2b26',
  paper: '#fdf6e3',
  field: '#fffdf4',
  ink: '#22302b',
  muted: '#6b7a72',
  panel: '#f3ead2',
  gold: '#d99a00',
  goldSoft: '#f6c453',
  green: '#2e7d32',
  red: '#c0392b',
  basket: '#0f766e',
  basketDark: '#0b5e57',
  tile: '#ffffff',
  tileTrap: '#ece7d8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letter-catch.best';

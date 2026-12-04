// The game's rules and state, with no drawing and no browser in it: the basket, the pool
// of falling letter tiles, spawning, catching, score, lives and streak. step() advances
// one fixed step and returns what happened as bit flags, so the caller can react without
// the world knowing about screens or sound. Nothing here allocates after createWorld
// returns.
//
// The twist: letters rain down, but only the NEXT letter of the word counts. The next
// letter glows gold; every other tile is a trap. Catch the letters in order to fill the
// word's slots. Catching a trap costs a life. Three correct catches in a row pay a bonus.
import { BASKET, FIELD, LETTER, LIVES, WORDS_PER_GAME, WORD_BANNER_SECONDS, FEEDBACK_SECONDS } from './config.js';
import { dealWords } from './words.js';

export const KIND_NEED = 0;
export const KIND_TRAP = 1;

export const EVENT_LETTER = 1;
export const EVENT_HIT = 2;
export const EVENT_WORD = 4;
export const EVENT_OVER = 8;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const basket = { x: 0, y: FIELD.groundY - BASKET.height, width: BASKET.width, height: BASKET.height, invulnerable: 0 };
  const tiles = [];
  for (let index = 0; index < 48; index += 1) {
    tiles.push({ active: false, kind: KIND_TRAP, char: 'A', x: 0, y: 0, width: 0, height: 0, speed: 0 });
  }
  const state = {
    basket, tiles,
    words: [], wordIndex: 0, word: '', hint: '', theme: '',
    filled: 0, score: 0, lives: LIVES, streak: 0, bestStreak: 0,
    round: 1, elapsed: 0, spawnTimer: 0,
    feedback: '', feedbackGood: true, feedbackTimer: 0,
    banner: '', bannerTimer: 0, won: false, over: false,
    completed: [],
  };

  function nextNeeded() {
    return state.word[state.filled] ?? '';
  }

  /**
   * A tile's kind is always judged against the letter the word needs right now: a
   * tile spawned as the next letter stops being one the moment its slot is filled
   * (a stale gold tile must never look catchable), and a trap tile that happens to
   * carry the next letter becomes a good one. Call it whenever the needed letter
   * changes, so the gold star on screen always tells the truth.
   */
  function reclassifyTiles() {
    const needed = nextNeeded();
    for (const tile of tiles) {
      if (tile.active) tile.kind = tile.char === needed ? KIND_NEED : KIND_TRAP;
    }
  }

  function startWord() {
    const entry = state.words[state.wordIndex];
    state.word = entry.word;
    state.hint = entry.hint;
    state.theme = entry.theme;
    state.filled = 0;
    state.spawnTimer = LETTER.interval;
    for (const tile of tiles) tile.active = false;
  }

  function reset() {
    basket.x = (FIELD.width - basket.width) / 2;
    basket.invulnerable = 0;
    for (const tile of tiles) tile.active = false;
    state.words = dealWords(random, WORDS_PER_GAME);
    state.wordIndex = 0;
    state.score = 0;
    state.lives = LIVES;
    state.streak = 0;
    state.bestStreak = 0;
    state.round = 1;
    state.elapsed = 0;
    state.feedback = 'Catch the gold letter first!';
    state.feedbackGood = true;
    state.feedbackTimer = FEEDBACK_SECONDS;
    state.banner = '';
    state.bannerTimer = 0;
    state.won = false;
    state.over = false;
    state.completed = [];
    startWord();
  }

  function freeTile() {
    for (let index = 0; index < tiles.length; index += 1) if (!tiles[index].active) return tiles[index];
    return null;
  }

  function randomLetter(except) {
    let char = ALPHABET[Math.floor(random() * ALPHABET.length)];
    while (char === except) char = ALPHABET[Math.floor(random() * ALPHABET.length)];
    return char;
  }

  function spawnTile() {
    const tile = freeTile();
    if (tile === null) return;
    const needed = nextNeeded();
    const isNeed = random() < LETTER.needChance;
    tile.active = true;
    tile.width = LETTER.size;
    tile.height = LETTER.size;
    // Keep new tiles out of the column of a tile still near the top, so the rain
    // stays readable and a player can weave between tiles instead of meeting a wall.
    let x = random() * (FIELD.width - tile.width);
    for (let attempt = 0; attempt < 6; attempt += 1) {
      let crowded = false;
      for (let index = 0; index < tiles.length; index += 1) {
        const other = tiles[index];
        if (other.active && other.y < 200 && Math.abs(other.x - x) < 100) { crowded = true; break; }
      }
      if (!crowded) break;
      x = random() * (FIELD.width - tile.width);
    }
    tile.x = x;
    tile.y = -tile.height;
    tile.speed = LETTER.speed + LETTER.speedPerWord * (state.wordIndex);
    if (isNeed) {
      tile.kind = KIND_NEED;
      tile.char = needed;
    } else {
      tile.kind = KIND_TRAP;
      // A tempting trap: a later letter of the same word, out of order.
      const later = state.word.slice(state.filled + 1);
      if (later.length > 0 && random() < LETTER.laterTrapChance) {
        tile.char = later[Math.floor(random() * later.length)];
      } else {
        tile.char = randomLetter(needed);
      }
    }
  }

  function spawnInterval() {
    return Math.max(LETTER.minInterval, LETTER.interval - LETTER.intervalPerWord * state.wordIndex);
  }

  function setFeedback(text, good) {
    state.feedback = text;
    state.feedbackGood = good;
    state.feedbackTimer = FEEDBACK_SECONDS;
  }

  function completeWord() {
    const bonus = LETTER.wordBonus + LETTER.wordBonusPerLife * state.lives;
    state.score += bonus;
    state.completed.push(state.word);
    state.banner = `${state.word} — done! +${bonus}`;
    state.bannerTimer = WORD_BANNER_SECONDS;
    state.wordIndex += 1;
    state.round = Math.min(WORDS_PER_GAME, state.wordIndex + 1);
    if (state.wordIndex >= WORDS_PER_GAME) {
      state.won = true;
      state.over = true;
      return EVENT_WORD | EVENT_OVER;
    }
    startWord();
    return EVENT_WORD;
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1 (left, still, right); `pointerX` is the
   * mouse's x in field coordinates, or null when the mouse is not steering. With
   * `harmless` set (the title screen's backdrop) tiles fall but nothing is caught and
   * nothing scores. While a word banner shows, spawning pauses and tiles keep falling.
   */
  function step(dt, direction, harmless, pointerX = null) {
    let events = 0;
    state.elapsed += dt;
    if (state.feedbackTimer > 0) state.feedbackTimer = Math.max(0, state.feedbackTimer - dt);
    if (state.bannerTimer > 0) {
      state.bannerTimer = Math.max(0, state.bannerTimer - dt);
      if (state.bannerTimer === 0) state.banner = '';
    }

    if (pointerX !== null && pointerX !== undefined) {
      const target = Math.min(FIELD.width - basket.width, Math.max(0, pointerX - basket.width / 2));
      const diff = target - basket.x;
      const move = Math.max(-BASKET.speed * dt, Math.min(BASKET.speed * dt, diff));
      basket.x += move;
    } else {
      basket.x = Math.min(FIELD.width - basket.width, Math.max(0, basket.x + direction * BASKET.speed * dt));
    }
    if (basket.invulnerable > 0) basket.invulnerable = Math.max(0, basket.invulnerable - dt);

    if (!harmless && state.bannerTimer === 0 && !state.over) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnTile();
        state.spawnTimer += spawnInterval();
      }
    }

    for (let index = 0; index < tiles.length; index += 1) {
      const tile = tiles[index];
      if (!tile.active) continue;
      tile.y += tile.speed * dt;
      if (tile.y > FIELD.groundY) {
        tile.active = false;
        continue;
      }
      if (harmless || state.over || !overlaps(tile, basket)) continue;
      if (tile.char === nextNeeded()) {
        tile.active = false;
        // A short grace after a good catch: a trap the basket was already standing
        // under does not punish the catch that just landed.
        basket.invulnerable = Math.max(basket.invulnerable, 0.6);
        state.filled += 1;
        reclassifyTiles();
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        let gained = LETTER.points + (state.streak - 1) * 2;
        let note = state.filled >= state.word.length
          ? `“${tile.char}” locks in! Word complete!`
          : `“${tile.char}” locks in! Next: ${nextNeeded()}`;
        if (state.streak % 3 === 0) {
          gained += LETTER.streakBonus;
          note = `Streak x${state.streak}! +${LETTER.streakBonus} bonus`;
        }
        state.score += gained;
        setFeedback(`${note}  (+${gained})`, true);
        events |= EVENT_LETTER;
        if (state.filled >= state.word.length) {
          events |= completeWord();
          if (events & EVENT_OVER) break;
        }
      } else if (basket.invulnerable === 0) {
        tile.active = false;
        state.lives -= 1;
        state.streak = 0;
        basket.invulnerable = BASKET.invulnerable;
        setFeedback(`“${tile.char}” is not next — you need “${nextNeeded()}”`, false);
        events |= EVENT_HIT;
        if (state.lives === 0) {
          state.over = true;
          events |= EVENT_OVER;
          break;
        }
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, nextNeeded };
}

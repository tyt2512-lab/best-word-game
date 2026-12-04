// The screenshot scenes behind ?shot=start|play|win|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot,
// so the frame is what a short game really looks like and the same seed always gives the
// same frame.
//
// The good pilot steers toward the lowest falling tile that is the next letter the word
// needs, and waits in the centre when none is falling. The bad pilot (the end scene)
// chases the lowest trap tile instead, so it is caught out again and again, as a hurried
// player is. The win scene uses the good pilot until all five words are spelled.
import { FIELD, BASKET, STEP } from './config.js';
import { EVENT_OVER, KIND_NEED } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;
const WIN_LIMIT_SECONDS = 900;
const SAMPLE = 1 / 30;

/** The x-centre of the lowest falling tile of `kind`, or null when none is falling. */
function lowestTileX(state, kind) {
  let found = null;
  for (let index = 0; index < state.tiles.length; index += 1) {
    const tile = state.tiles[index];
    if (!tile.active || tile.kind !== kind) continue;
    if (found === null || tile.y > found.y) found = tile;
  }
  return found === null ? null : found.x + found.width / 2;
}

function steerToward(state, targetX) {
  const centre = state.basket.x + BASKET.width / 2;
  if (targetX === null) targetX = FIELD.width / 2;
  if (targetX > centre + 10) return 1;
  if (targetX < centre - 10) return -1;
  return 0;
}

/** The lowest falling tile of `kind` whose top is below `minY`, or null. */
function lowestTileBelow(state, kind, minY) {
  let found = null;
  for (let index = 0; index < state.tiles.length; index += 1) {
    const tile = state.tiles[index];
    if (!tile.active || tile.kind !== kind || tile.y < minY) continue;
    if (found === null || tile.y > found.y) found = tile;
  }
  return found === null ? null : found.x + found.width / 2;
}

/** -1, 0 or 1: toward the lowest needed tile (good) or the lowest trap tile (bad). */
function autopilot(state, good) {
  if (good) {
    const basket = state.basket;
    const centre = basket.x + basket.width / 2;
    // Dodge first: any trap tile falling near the basket's column sends the pilot
    // away from it, well before it lands — travelling across the field to a
    // "safe" column is how a pilot walks into the very trap it is avoiding.
    for (let index = 0; index < state.tiles.length; index += 1) {
      const tile = state.tiles[index];
      if (!tile.active || tile.kind === KIND_NEED) continue;
      if (tile.y + tile.height < basket.y - 320 || tile.y > basket.y) continue;
      if (Math.abs(tile.x + tile.width / 2 - centre) < 190) {
        return tile.x + tile.width / 2 < centre ? 1 : -1;
      }
    }
    // Wait where it is until a needed tile comes low, then commit to its column.
    // Tiles that miss the basket simply fall to the ground, unpunished.
    const low = lowestTileBelow(state, KIND_NEED, 300);
    if (low === null) return 0;
    return steerToward(state, low);
  }
  const target = lowestTileX(state, 1 - KIND_NEED);
  return steerToward(state, target);
}

/**
 * Set `world` to the named scene (start, play, win or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'win' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const good = name !== 'end';
  const limit = name === 'win' ? WIN_LIMIT_SECONDS : name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    if (world.step(STEP, autopilot(world.state, good), false) & EVENT_OVER) break;
  }
  if (world.state.won) return { screen: SCREEN_WIN, best: world.state.score };
  if (world.state.lives === 0) return { screen: SCREEN_OVER, best: world.state.score };
  return { screen: SCREEN_PLAY, best: world.state.score };
}

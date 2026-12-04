// Autopilot self-test: plays the real world rules with the good pilot from
// shots.js (dodge traps, commit to the lowest needed tile below y=300) and
// reports win/loss, score, hearts left and time per seed.
// Usage: node tests/test-autopilot.mjs [seed ...]  (default: 1 7 42 99)
import { createWorld, EVENT_OVER, KIND_NEED } from '../game/src/world.js';
import { createRandom } from '../game/src/random.js';
import { BASKET, FIELD, STEP } from '../game/src/config.js';

function lowestTileBelow(state, kind, minY) {
  let found = null;
  for (const tile of state.tiles) {
    if (!tile.active || tile.kind !== kind || tile.y < minY) continue;
    if (found === null || tile.y > found.y) found = tile;
  }
  return found === null ? null : found.x + found.width / 2;
}

function autopilot(state) {
  const centre = state.basket.x + BASKET.width / 2;
  for (const tile of state.tiles) {
    if (!tile.active || tile.kind === KIND_NEED) continue;
    if (tile.y + tile.height < state.basket.y - 320 || tile.y > state.basket.y) continue;
    if (Math.abs(tile.x + tile.width / 2 - centre) < 190) {
      return tile.x + tile.width / 2 < centre ? 1 : -1;
    }
  }
  const low = lowestTileBelow(state, KIND_NEED, 300);
  if (low === null) return 0;
  if (low > centre + 10) return 1;
  if (low < centre - 10) return -1;
  return 0;
}

const seeds = (process.argv.slice(2).map(Number).filter(Number.isInteger));
const list = seeds.length > 0 ? seeds : [1, 7, 42, 99];
let wins = 0;
for (const seed of list) {
  const world = createWorld(createRandom(seed));
  // Mirror real play: main.js startGame() calls reset() on the already-created
  // world, so the dealt words are the second deal from the stream.
  world.reset();
  let steps = 0;
  let over = false;
  for (steps = 0; steps < 900 / STEP; steps += 1) {
    if (world.step(STEP, autopilot(world.state), false) & EVENT_OVER) { over = true; break; }
  }
  const s = world.state;
  const won = s.won === true;
  if (won) wins += 1;
  console.log(`seed ${seed}: ${won ? 'WON ' : 'LOST'} score=${s.score} lives=${s.lives} words=${s.completed.length}/5 (${s.completed.join(',')}) time=${(steps * STEP).toFixed(1)}s over=${over}`);
}
console.log(`wins: ${wins}/${list.length}`);

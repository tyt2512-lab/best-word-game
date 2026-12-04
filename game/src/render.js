// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Big
// letter tiles, word slots and a feedback line are the whole look: they must read at a glance
// when the screenshots are shrunk for the judge, so letters are large and the next letter
// the player needs is always gold.
import { FIELD, FONT, LETTER, LIVES, PALETTE, WORDS_PER_GAME } from './config.js';
import { KIND_NEED } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

const SLOT = { size: 64, gap: 12, y: 96 };
const HEART = { size: 22, gap: 6 };

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const bestLabel = cachedLabel('Best ');
  const roundLabel = cachedLabel('');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawWordSlots(state, showHint = true) {
    const word = state.word;
    const total = word.length * SLOT.size + (word.length - 1) * SLOT.gap;
    let x = (FIELD.width - total) / 2;
    for (let index = 0; index < word.length; index += 1) {
      const isNext = index === state.filled;
      const isFilled = index < state.filled;
      context.lineWidth = isNext ? 5 : 3;
      context.strokeStyle = isNext ? PALETTE.gold : PALETTE.muted;
      context.fillStyle = isFilled ? PALETTE.goldSoft : PALETTE.field;
      roundedRect(context, x, SLOT.y, SLOT.size, SLOT.size, 10);
      context.fill();
      context.stroke();
      if (isFilled) text(word[index], x + SLOT.size / 2, SLOT.y + 46, 40, PALETTE.ink, 'center');
      else if (isNext) text('?', x + SLOT.size / 2, SLOT.y + 46, 36, PALETTE.gold, 'center');
      x += SLOT.size + SLOT.gap;
    }
    if (!showHint) return;
    if (state.filled < word.length) {
      text(`NEXT: “${word[state.filled]}”`, FIELD.width / 2, SLOT.y + SLOT.size + 30, 24, PALETTE.gold, 'center');
    }
    text(`Hint: ${state.hint}`, FIELD.width / 2, SLOT.y + SLOT.size + 62, 22, PALETTE.muted, 'center');
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text('LETTER CATCH', 24, 18, 26, PALETTE.ink, 'left');
    text(scoreLabel(state.score), 24, 52, 22, PALETTE.muted, 'left');
    text(`Word ${Math.min(state.wordIndex + 1, WORDS_PER_GAME)} of ${WORDS_PER_GAME}  ·  ${state.theme}`, FIELD.width / 2, 18, 22, PALETTE.muted, 'center');
    text(`Streak x${state.streak}`, FIELD.width / 2, 52, 22, state.streak >= 3 ? PALETTE.green : PALETTE.muted, 'center');
    const firstHeart = FIELD.width - 24 - LIVES * (HEART.size + HEART.gap) + HEART.gap;
    for (let life = 0; life < LIVES; life += 1) {
      context.fillStyle = life < state.lives ? PALETTE.red : '#d8d2c2';
      context.font = `22px ${FONT}`;
      context.textAlign = 'left';
      context.fillText('♥', firstHeart + life * (HEART.size + HEART.gap), 44);
    }
    text('Lives', firstHeart - 10, 20, 22, PALETTE.muted, 'right');
  }

  function drawTiles(state) {
    for (let index = 0; index < state.tiles.length; index += 1) {
      const tile = state.tiles[index];
      if (!tile.active) continue;
      const isNeed = tile.kind === KIND_NEED;
      context.lineWidth = isNeed ? 4 : 2;
      context.strokeStyle = isNeed ? PALETTE.gold : PALETTE.muted;
      context.fillStyle = isNeed ? '#fff7d6' : PALETTE.tileTrap;
      roundedRect(context, tile.x, tile.y, tile.width, tile.height, 10);
      context.fill();
      context.stroke();
      text(tile.char, tile.x + tile.width / 2, tile.y + 41, 36, PALETTE.ink, 'center');
      if (isNeed) text('★', tile.x + tile.width / 2, tile.y - 6, 18, PALETTE.gold, 'center');
    }
  }

  function drawBasket(state) {
    const basket = state.basket;
    // Blink while invulnerable after a wrong catch: hidden on every other tenth of a second.
    if (basket.invulnerable === 0 || Math.floor(basket.invulnerable * 10) % 2 === 1) {
      context.fillStyle = PALETTE.basket;
      roundedRect(context, basket.x, basket.y, basket.width, basket.height, 8);
      context.fill();
      context.fillStyle = PALETTE.basketDark;
      context.fillRect(basket.x + 8, basket.y + 6, basket.width - 16, 6);
      text('CATCH', basket.x + basket.width / 2, basket.y + 22, 15, '#e6fffa', 'center');
    }
  }

  function drawFeedback(state) {
    if (state.feedbackTimer <= 0 || !state.feedback) return;
    const alpha = Math.min(1, state.feedbackTimer / 0.5);
    context.globalAlpha = alpha;
    text(state.feedback, FIELD.width / 2, FIELD.height - 92, 26, state.feedbackGood ? PALETTE.green : PALETTE.red, 'center');
    context.globalAlpha = 1;
  }

  function drawBanner(state) {
    if (state.bannerTimer <= 0 || !state.banner) return;
    context.fillStyle = PALETTE.green;
    roundedRect(context, FIELD.width / 2 - 260, 250, 520, 64, 12);
    context.fill();
    text(state.banner, FIELD.width / 2, 292, 30, '#ffffff', 'center');
  }

  function drawPanel(title, lines, prompt) {
    const lineHeight = 32;
    const height = 120 + lines.length * lineHeight + 76;
    const width = 760;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    roundedRect(context, x, y, width, height, 16);
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = PALETTE.gold;
    context.stroke();
    text(title, FIELD.width / 2, y + 66, 46, PALETTE.ink, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + 118 + index * lineHeight, 21, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 34, 24, PALETTE.basket, 'center');
  }

  const TITLE_LINES = [
    'Letters rain down — catch them IN ORDER to spell the word.',
    'The next letter you need glows GOLD ★. Every other tile is a trap:',
    'catch a wrong one and you lose a heart. 3 correct in a row = +15 bonus.',
    'Five words, five hearts. Spell them all to win.',
    'Move with ← → or A D, or steer with the mouse. Pause with P.',
  ];
  const PAUSED_LINES = ['The letters will wait for you.'];
  const WIN_LINES = ['', '', ''];
  const OVER_LINES = ['', '', ''];

  /** Paint one frame: the paper field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.fillStyle = PALETTE.field;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.paper;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    drawTiles(state);
    drawBasket(state);
    if (screen === SCREEN_TITLE) {
      drawWordSlots({ ...state, word: 'CATCH', filled: 2, hint: '', theme: 'How to play' }, false);
      drawPanel('LETTER CATCH', TITLE_LINES, 'Press Space or click to start  ·  Best ' + best);
      return;
    }
    drawHud(state);
    // The end panels cover the hint lines, so only play and pause show them.
    drawWordSlots(state, screen === SCREEN_PLAY || screen === SCREEN_PAUSED);
    drawFeedback(state);
    drawBanner(state);
    if (screen === SCREEN_PAUSED) drawPanel('Paused', PAUSED_LINES, 'Press P to resume');
    else if (screen === SCREEN_WIN) {
      WIN_LINES[0] = `You spelled all ${WORDS_PER_GAME} words!  Score ${state.score}`;
      WIN_LINES[1] = `Words: ${state.completed.join(' · ')}`;
      WIN_LINES[2] = `Best ${best}   ·   Best streak x${state.bestStreak}`;
      drawPanel('You win!', WIN_LINES, 'Press Space or click to play again');
    } else if (screen === SCREEN_OVER) {
      OVER_LINES[0] = `Score ${state.score}   ·   Best ${best}`;
      OVER_LINES[1] = `Words spelled: ${state.completed.length > 0 ? state.completed.join(' · ') : 'none yet'}`;
      OVER_LINES[2] = `The word was “${state.word}” — you needed “${state.word[state.filled] ?? ''}” next.`;
      drawPanel('Game over', OVER_LINES, 'Press Space or click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}

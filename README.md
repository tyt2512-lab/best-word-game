# best-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tyt2512-lab/best-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tyt2512-lab/best-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Letter Catch — a small, complete, original word game. Letters rain down — catch them **in order**
to spell the word.

<sub>Entered on [make.fun](https://make.fun/?ref=89k0z65b&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

## The twist

Only the **next** letter of the word counts, and it glows gold (★). Every other
falling tile is a trap: catch a wrong one and you lose a heart. Some traps are
later letters of the same word, out of order — tempting, but they still cost a
life. Three correct catches in a row pay a +15 streak bonus. Spell all five
words with five hearts to win.

## Rules

- A word is shown as empty slots, with a hint and its theme, at the top.
- The next letter you need is named under the slots ("NEXT: “P”") and glows gold.
- Catching the right letter locks it into its slot (+10, plus a growing streak bonus).
- Catching any other letter costs one of five hearts and resets the streak.
- Letters that hit the ground are simply missed — no penalty.
- Finishing a word pays +40 (+5 per heart left) and deals the next word.
- Spell all five words to win; lose all five hearts and the game ends.

## Controls

- **← →** or **A / D**: move the basket; **mouse**: the basket follows the pointer.
- **Space / Enter** or **click**: start, restart.
- **P** or **Esc**: pause.

## Play it

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) — no build step, no network, no install. Seeded runs
(`?seed=N`) deal the same five words and the same falling pattern, and
`?shot=start|play|win|end&seed=1` stages the four screenshots in `screenshots/`.

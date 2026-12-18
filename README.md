# tidebound-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/levikasep12/tidebound-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/levikasep12/tidebound-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Tidebound Duel: a card game of lanterns and low water. The Tide Warden has
taken the harbour light; duel it card for card to win the lantern back.

## The game

You and the Warden each hold a hand of five cards and a lantern that burns
down as you take damage. Energy grows every other turn. Four suits bend the
rules: Tide draws, Ember pierces shield, Leaf mends, Stone guards. Twenty-four
original cards (Foam Dagger, Lantern Flare, Boulder Postscript, …), a Warden
that plays its best rate, mends when hurt, and shows its intent. Title,
table, win and loss screens; mouse or keyboard (1–6 to play, Space to end
the turn). No network, no assets — static files only.

## Run it

```sh
# play: open game/index.html in a desktop browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library. It never depends on the caller's working
directory, and two runs write identical bytes.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4qtem8kg&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>

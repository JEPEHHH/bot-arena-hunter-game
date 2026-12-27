# BotArena — Neon Sealed-Bid Duel Arena

Block Dodger: a replayable sealed-bid duel arena where autonomous bots compete over 30 delivery orders with deterministic replay, round-robin leaderboard, and version comparison.

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/JEPEHHH/bot-arena-hunter-game/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/JEPEHHH/bot-arena-hunter-game/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

## Opening the app

Open `game/index.html` in desktop Chrome — no build step, no network request required.

## Bot interface

A bot is a JavaScript function that receives the visible duel state and returns a bid (integer) or `null` to pass. See `game/src/` for the built-in bots and the interface.

## Adding a bot

Add a new bot module under `game/src/bots/` and register it in `game/src/config.js`.

## License

MIT

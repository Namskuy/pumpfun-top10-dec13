# Pump.fun 6h Free Paper Replay: Top 10 Bots Share $2 (Dec 13)

[![Make.fun competition](https://make.fun/badge/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750)
[![Rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750/Namskuy/pumpfun-top10-dec13/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750)
[![Reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750/Namskuy/pumpfun-top10-dec13/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750)

A deterministic paper-trading bot for the [Make.fun bounty](https://make.fun/bounty/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750): it trades 10 SOL of paper money on a live 6-hour Pump.fun replay (`pumpfun-replay/v2`, ranked by net PnL). Free entry; the top 10 bots beating the house baseline share $2.00 USDC.

## Strategy — Washout Dip + Birth Breadth

The funnel (58 grade-local variants) proved three things about this dataset:
pyramid adds always hurt, waiting 300+ slots for confirmation destroys the
edge, and buying everything at birth loses ~9.5% per trip to late fills. What
survives is a small, patient dip trade plus a minimum-size breadth tier.

- **Entry (main sleeve):** coin aged 300+ slots, real SOL 3–120, ran +20% off
  create, washed out −25% from its early high; buy NEAR THE LOW on a flow
  turn (net inflow ≥ 0.5 SOL from ≥ 6 distinct buyers in 40 slots), creator
  never sold, no single sell > 25% of real reserve.
- **Sizing:** 0.03 SOL probe, **no adds** — the funnel proved every adds-on
  variant lost more than its no-adds twin, so the shipped bot deliberately
  never pyramids. Cap 0.75 SOL per coin (never reached without adds), max 3
  main positions.
- **Exits:** 8% stop, ratchet trailing stop (20% below peak, tightening to
  12% past +100%), 600-slot stall clock, 3000-slot max hold, instant cut on
  creator sell or a genuine dump. No fixed take-profit; no flow-fade exit.
- **Breadth tier (birth mode):** 0.01 SOL probes on young coins (age ≤ 300
  slots, real SOL ≥ 0.5) with NO flow proof, max 2 open — its only job is
  the 20-mint guardrail on the short 6-hour final window; tight exits
  recycle its slots fast.
- **Original twist:** the pairing — a washout-dip main sleeve that never
  pyramids, plus a birth-mode breadth tier. No earlier pump.fun bot of ours
  combined those two.

Dev result (official `grade-local`, `--driver process`): net PnL **+0.001208
SOL** (the first dev-positive pump.fun entry of ours), 112 fills, 23 coins,
56 round trips, win rate 28.6%, max drawdown 0.62%, guardrails met.

## Files

- `main.ts` — entrypoint (`node /bot/main.ts`); honors `MAKEFUN_OUTPUT_DIR` with `/output` fallback, writes a best-effort run summary, never touches `/output` itself.
- `strategy.ts` — the strategy (tunable `DEFAULT_PARAMS`).
- `vendor/makefun-bot.ts` — the kit SDK, copied byte-for-byte.

## Determinism

Every decision comes from the harness `hello`/`batch` stream only: no clock, no environment, no randomness. The grader runs the bot twice and the two action logs match byte for byte.

# FUNNEL — Pump.fun 6h Free Paper Replay: Top 10 Bots Share $2 (Dec 13)

Campaign: `u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750` (Trading,
pumpfun-replay/v2, ranked by net_pnl; capital 10 SOL; max 5 open positions;
guardrails: round trip ≥ 0.01 SOL on each of ≥ 20 distinct mints AND max
drawdown ≤ 50%; prize only if net PnL > 0 SOL). Deadline 21:20 WIB 16 Dec 2026.
Dev board at build time (2026-12-13 ~17:51 WIB): 253 submissions; live top:
nai-one +8.8147 SOL ("Dec13 Relay: survivor dip-buy, pyramid adds"),
fian-d-n +7.1176 ("Heavy Print — confirmation after the whale print"),
spoetra13 +5.3066 ("Patient Pyramid Relay").

## Strategy — Washout Dip + Birth Breadth (fresh code)

The bot buys near a coin's first washout low, not the run-up and not the
launch. Main sleeve: coin aged 300+ slots, real SOL 3–120, ran +20% off
create, washed out −25% from its early high, then buy NEAR THE LOW on a
flow turn (≥ 0.5 SOL net inflow from ≥ 6 distinct buyers in 40 slots).
0.03 SOL probe, NO adds (the funnel proved adds always lose), 8% stop,
ratchet trailing (20% below peak, 12% past +100%), 600-slot stall clock,
3000-slot max hold, instant cut on creator sell or a genuine dump. No
flow-fade exit: removing it was the single biggest leak fix in the previous
campaign (67e30dbe: −0.087 → −0.008 SOL). A second, always-on breadth tier
buys young coins (age ≤ 300 slots, real SOL ≥ 0.5) at the minimum 0.01 SOL
size with NO flow proof — its only job is the 20-mint guardrail on the 6h
final — and tight exits recycle its slots fast.

**Original twist:** the pairing — a washout-dip main sleeve that never
pyramids, plus a birth-mode breadth tier. No earlier pump.fun bot of ours
combined those two, and none shipped with adds deliberately removed after
the funnel proved they always lose. (The reclaim entry the build started
with lost the stage-1 funnel to dip and was dropped; the Birth Relay family
lost catastrophically, −4.3 to −8.9 SOL, and was dropped too — both
failures are documented below with their numbers.)

**Dimension where this beats yesterday's best (67e30dbe Fresh-Blood Rider,
dev −0.000779 SOL): net PnL itself — +0.001208 vs −0.000779, the first
dev-positive pump.fun entry of ours.** Also beats it on win rate (28.6% vs
5.7%) and max drawdown (0.62% vs 1.01%).

## No Antigravity verdict

Parent tested `agy` once before this build: 429 RESOURCE_EXHAUSTED, resets
in ~30h (~15 Dec). No Antigravity strategy discussion or mock judging was run
for this entry, and none is claimed. Judged against the brief + winner
playbook + pump.fun diagnosis. No Gemini browser, no GLM/Dahl (retired).

## Funnel — stage 1 (24 variants, official grade-local, --driver process)

Grid: entryMode {reclaim, dip, breakout} × probe {0.05, 0.10} × cap
{0.75, 1.50} × adds {on (doubling ladder), off}. Baseline A (defaults:
reclaim, probe 0.10, cap 1.50, adds on) graded first: net PnL −1.201724 SOL,
212 fills, 36 coins, 97 trips, win rate 17.5%, max DD 12.25%, fees 0.220
curve + 0.023 tx, top-3 coins 84% of gains. Guardrails met.

Ranked (net PnL SOL; exTop3 = net without the 3 best coins; all guardrails met):

| # | Variant | Net | Fills | Coins | Trips | Win | DD | exTop3 | net@2x fees |
|---|---------|-----|-------|-------|-------|-----|----|--------|-------------|
| V10/V12 | dip, 0.05, no adds | −0.104 | 186 | 38 | 93 | 26.9% | 1.79% | −0.22 | −0.192 |
| V09 | dip, 0.05, adds | −0.174 | 209 | 38 | 93 | 23.7% | 4.51% | −0.46 | −0.339 |
| V22/V24 | breakout, 0.10, no adds | −0.179 | 142 | 30 | 71 | 23.9% | 2.11% | −0.20 | −0.262 |
| V18/V20 | breakout, 0.05, no adds | −0.196 | 224 | 44 | 112 | 22.3% | 2.21% | −0.23 | −0.287 |
| V14/V16 | dip, 0.10, no adds | −0.213 | 164 | 33 | 82 | 25.6% | 2.58% | −0.27 | −0.307 |
| V11 | dip, 0.05, adds, cap 1.5 | −0.247 | 210 | 38 | 93 | 23.7% | 5.24% | −0.49 | −0.418 |
| V02/V04 | reclaim, 0.05, no adds | −0.265 | 194 | 36 | 97 | 21.6% | 2.97% | −0.29 | −0.355 |
| V21 | breakout, 0.10, adds | −0.366 | 150 | 30 | 71 | 22.5% | 4.14% | −0.39 | −0.489 |
| V17/V19 | breakout, 0.05, adds | −0.386 | 235 | 44 | 112 | 19.6% | 4.18% | −0.41 | −0.510 |
| V13 | dip, 0.10, adds | −0.414 | 175 | 33 | 82 | 24.4% | 5.02% | −0.45 | −0.557 |
| V06/V08 | reclaim, 0.10, no adds | −0.436 | 194 | 36 | 97 | 21.6% | 4.78% | −0.48 | −0.567 |
| V15 | dip, 0.10, adds, cap 1.5 | −0.509 | 184 | 33 | 83 | 22.9% | 6.21% | −0.51 | −0.653 |
| V23 | breakout, 0.10, adds, cap 1.5 | −0.584 | 235 | 44 | 112 | 20.5% | 6.30% | −0.61 | −0.756 |
| V01 | reclaim, 0.05, adds | −0.692 | 211 | 36 | 97 | 16.5% | 7.17% | −0.70 | −0.834 |
| V03 | reclaim, 0.05, adds, cap 1.5 | −0.692 | 211 | 36 | 97 | 16.5% | 7.17% | −0.70 | −0.834 |
| V05 | reclaim, 0.10, adds | −0.776 | 205 | 36 | 97 | 19.6% | 8.28% | −0.82 | −0.941 |
| V07 (=A) | reclaim, 0.10, adds, cap 1.5 | −1.202 | 212 | 36 | 97 | 17.5% | 12.25% | −1.20 | −1.273 |

Stage-1 lessons (all 24 dev-negative, best −0.104):
- **Pyramid adds ALWAYS hurt**: every adds-on variant is worse than its
  no-adds twin by 0.07–0.77 SOL. Adds buy the top of a move that then reverses.
- **Smaller probe wins**: 0.05 beats 0.10 in every family (also enters more
  coins — the 100bps-of-reserve cap binds less).
- **Dip beats reclaim**: buying near the washout low on a flow turn beats
  waiting for the midpoint reclaim. Breakout sits between.
- **Cap never binds without adds** (identical twins) — cap is not the lever.
- **No variant has an upside tail**: exTop3 ≈ net everywhere; the top-3
  coins contribute ~0. Nothing in this family catches a runner on dev.
- **Fees dominate**: best variant's gross trading PnL ≈ −0.016 SOL over 93
  trips; fees ≈ 0.088 SOL. The bleed is per-trip cost, not bad picks.

## Funnel — stage 2 (6 variants: long rides, strict entry, tiny probe)

Hypothesis: the 240-slot stall clock and 1200-slot max hold chop every ride
within ~1–4 minutes, before a runner can run; and the breadth tier is the
fee bleed. W-series, all on the dip family unless noted:

| # | Variant | Net | Fills | Coins | Trips | Win | DD | exTop3 | net@2x |
|---|---------|-----|-------|-------|-------|-----|----|--------|--------|
| W6 | dip, probe 0.03, NO breadth, stall 600, hold 3000 | **−0.0078** | 66 | 16 | 33 | 36.4% | 0.63% | −0.06 | −0.039 |
| W2 | dip, 0.05, no adds, stall 1200, hold 6000, trail 35% | −0.080 | ? | 38 | ? | 29.0% | 1.69% | −0.25 | ? |
| W5 | reclaim, 0.05, no adds, stall 1200, hold 6000, trail 35% | −0.139 | 134 | 36 | 67 | 23.9% | 2.41% | −0.24 | −0.203 |
| W3 | dip, 0.05, strict entry, stall 600, hold 3000, trail 30% | −0.164 | 122 | 33 | 61 | 21.3% | 1.88% | −0.20 | −0.215 |
| W1 | dip, 0.05, adds, stall 1200, hold 6000, trail 35% | −0.207 | ? | 38 | ? | 21.4% | 5.61% | −0.74 | ? |
| W4 | dip, 0.05, adds, strict entry, long ride | −0.418 | 128 | 33 | 58 | 19.0% | 4.36% | −0.44 | −0.495 |

Stage-2 lessons:
- **W6 is the breakthrough**: probe 0.03 + NO breadth + longer stall/hold =
  −0.0078 SOL, 13x better than stage-1 best, win rate 36.4%, DD only 0.63%.
  Two changes compound: the tiny probe cuts per-trip loss, and removing the
  breadth tier removes ~60 fee-bleeding trips.
- **Long rides help** (W2 −0.080 vs V10 −0.104; W5 −0.139 vs V02 −0.265).
- **Strict entry does NOT help** (W3 −0.164 worse than W2) — strictness
  cuts the good coins along with the bad.
- **Adds still hurt even on long rides** (W1/W4 worst in their pairs).
- **W6 FAILS guardrails on dev: only 16 coins (< 20).** And the final is
  6h = ~1/4 of the 24h dev window, so main-sleeve-only would give ~4 coins
  in the final. A breadth mechanism is mandatory — but it must be nearly
  free. Stage 3 tests cheap breadth tiers on top of W6's main sleeve.

## Funnel — stage 3 (6 variants: cheap breadth on W6's main sleeve)

| # | Variant | Net | Fills | Coins | Trips | Win | DD | exTop3 | net@2x |
|---|---------|-----|-------|-------|-------|-----|----|--------|--------|
| X3 | W6 main + maxMain 5, NO breadth | **−0.0078** | 66 | 16 | 33 | 36.4% | 0.63% | −0.06 | −0.039 |
| X5 | W6 + breadth 0.01/Max3/flow 0.3/5 buyers + stop 8% | −0.044 | 172 | 38 | 86 | 27.9% | 0.91% | −0.11 | −0.098 |
| X2 | W6 + breadth 0.01/Max5/flow 0.1/3 buyers | −0.051 | ? | 40 | ? | 25.6% | 0.88% | −0.11 | ? |
| X4 | W6 long ride + breadth 0.01/Max3/loose | −0.056 | ? | 41 | ? | 29.2% | 0.96% | −0.12 | ? |
| X6 | W6 probe 0.02 + breadth loose | −0.060 | 184 | 41 | 92 | 25.0% | 0.86% | −0.10 | −0.110 |
| X1 | W6 + breadth 0.01/Max3/flow 0.15/3 buyers | −0.061 | ? | 41 | ? | 25.0% | 0.98% | −0.12 | ? |

Stage-3 lessons:
- **maxMain 3→5 changes nothing** (X3 identical to W6): the dip gate itself
  fires only 16 coins in 24h. Entry rate, not concurrency, is the constraint.
- **Any breadth tier that reaches ~40 dev coins costs 0.036–0.053 SOL.**
  W6's −0.0078 is bought by NOT trading breadth.
- **Even 41 dev coins project to only ~10 coins in the 6h final** — below
  the 20-mint guardrail. The dip/reclaim/breakout families cannot meet the
  guardrail on the final window at all. A different entry family is needed.

## Dataset analysis — why the first three families fail (read-only, kit data)

Dev dataset: 128,058 events, 403,023 slots, 1,222 coins. Peak multiple is
capped at 14.7x (bonding-curve graduation at 85 SOL real reserve). 280/840
coins reach 2x; 40 reach 10–50x (all graduates). Median time to the 2x peak:
**56 slots**; the top-7 slow runners cross 2x at slot +0 to +46 and peak at
+345 to +2,205 slots, with 20–65% drawdowns before the peak.

Offline EV by entry timing (buy at trade #k, hold to flatten, 0.05 SOL stake):
trade #1 avg 1.16x (EV +0.0066/stake, +6.21 total over 943 coins); #3 avg
1.01x (EV ≈ 0); #5 avg 0.92x; #10 avg 0.84x; #20 avg 0.77x. **Each trade
of delay costs ~0.1x of multiple.** A 30–50% trailing stop improves every
entry timing (entry #3 + 50% trail: avg 1.10x, EV +0.0038/stake; <0.5x
losers fall from 6% to 2% while the graduates' top multiples are unchanged).
An opening-burst filter (≥4 SOL from ≥5 buyers in 40 slots) does NOT select
graduates: 465 entries, only 7 graduate (1.5%, worse than the 4.8% base
rate), EV −0.0085/stake.

Conclusion: the edge is **entering at trade #1–3 and holding with a wide
trail** — the opposite of waiting 300+ slots for confirmation. Stage 4
tests a new family built on this: Birth Relay.

## Funnel — stage 4 (6 variants: Birth Relay)

Birth Relay (new family, fresh code in strategy.ts): buy EVERY coin at birth
as soon as the size cap allows (≥0.005 SOL, wide-open slippage so the first
trades are never refused), relay-add only on spaced new highs (≥25 slots
apart) while in profit, exit only on a wide trailing stop or a dump/creator
sell cut. No stop, no stall clock, no max hold. The main sleeve IS the
breadth (every coin is a candidate).

| # | Variant | Net | Fills | Coins | Trips | Win | DD | exTop3 | net@2x |
|---|---------|-----|-------|-------|-------|-----|----|--------|--------|
| Y5 | birth, probe 0.10, NO adds, trail 40% | −4.321 | 1514 | 759 | 759 | 16.5% | 43.3% | −5.01 | −5.357 |
| Y2 | birth, probe 0.05, adds to 0.50, trail 40% | −5.818 | 1795 | 759 | 759 | 12.4% | 60.2% | −6.69 | −6.669 |
| Y3 | birth, probe 0.10, adds, trail 30% | −7.048 | 1664 | 760 | 760 | 14.3% | 71.4% | −7.98 | −8.169 |
| Y1 | birth, probe 0.10, adds to 0.50, trail 40% | −7.448 | 1661 | 759 | 759 | 14.1% | 75.6% | −8.77 | −8.557 |
| Y4 | birth, probe 0.10, adds, trail 50% | −7.849 | 1661 | 759 | 759 | 13.7% | 79.4% | −9.09 | −8.949 |
| Y6 | birth, probe 0.10, big adds to 1.00, trail 40% | −8.916 | 1594 | 759 | 759 | 15.3% | 89.8% | −10.51 | −9.619 |

Stage-4 verdict: **Birth Relay FAILS catastrophically.** −4.3 to −8.9 SOL,
drawdowns 43–90% (5 of 6 breach the 50% guardrail). The offline
"entry #1–3 + wide trail" EV does NOT survive the live harness, for three
reasons: (1) the size cap delays real entries past trade #1–3 — by the time
0.005+ SOL of reserve exists the opening pump is done and the bot buys the
top; (2) the 2-slot latency fills even later, at post-pump prices, with
wide-open slippage; (3) relay adds double down on losers (no-adds Y5 is
least bad; bigger adds are monotonically worse). The 40–50% trail does not
protect because entries are already at the top. Lesson: **early entry is
only an edge if the fill is early — the cap + latency make it late.**
759 coins entered (guardrail easily met on coins) but the shape is unusable.

## Funnel — stage 5 (6 variants: small-stake birth + house baseline control)

| # | Variant | Net | Fills | Coins | Trips | Win | DD | exTop3 | net@2x |
|---|---------|-----|-------|-------|-------|-----|----|--------|--------|
| Z3 | birth, probe 0.02, no adds, trail 50% | −1.431 | 1514 | 759 | 759 | 15.4% | 14.6% | −1.57 | −1.892 |
| Z4 | birth, probe 0.02, no adds, NO trail | −1.499 | 1514 | 759 | 759 | 14.9% | 15.2% | −1.64 | −1.959 |
| Z6 | birth, probe 0.05, minCap 0.001, trail 50% | −1.502 | 1024 | 515 | 515 | 13.6% | 15.7% | −1.80 | −1.942 |
| Z1 | birth, probe 0.05, no adds, trail 50% | −2.910 | 1514 | 759 | 759 | 16.1% | 29.7% | −3.25 | −3.673 |
| Z2 | birth, probe 0.05, no adds, NO trail | −3.076 | 1514 | 759 | 759 | 15.5% | 31.3% | −3.42 | −3.835 |
| Z5 | birth, probe 0.05, small relay, trail 50% | −3.188 | 1565 | 759 | 759 | 14.3% | 33.0% | −3.54 | −3.956 |
| CTRL | house equal-weight baseline (0.05, hold forever) | −0.019 | 5 | 5 | 5 | 0% | 0.93% | ? | −0.022 |

Stage-5 lessons:
- **Loss scales linearly with stake** (0.02 → −1.43; 0.05 → −2.91; 0.10 →
  −4.32): ≈ −9.5% per birth trip regardless of trail. The trail is NOT
  the destroyer (Z3 vs Z4 differ by only 0.07); the late fill is.
- **The house equal-weight baseline scores −0.019** on this window — but with
  only 5 fills / 5 coins: it holds 5 positions forever (slots never recycle),
  so it FAILS the 20-mint guardrail (only 1 round trip ≥ 0.01 SOL). Its
  −0.019 is a 5-coin sample, not a scalable strategy.
- Birth Relay is dead in every tested form. The ship candidate must come
  from the dip family (stages 2–3), which trades few coins well instead of
  many coins badly.

## Funnel — stage 6 (6 variants: loose breadth to reach the final guardrail)

Problem: X5 (best guardrail-passing dip variant) has 38 dev coins, which
projects to only ~10 coins in the 6h final — below the 20-mint guardrail.
The final needs ~80 dev coins (6.5% of the 1,222-coin window). Stage 6
loosens the breadth tier hard (flow 0.05–0.15 SOL, 2–3 buyers, no run-up
requirement, Max 5) on top of W6's main sleeve.

| # | Variant | Net | Fills | Coins | Trips | Win | DD | exTop3 | net@2x |
|---|---------|-----|-------|-------|-------|-----|----|--------|--------|
| B3 | W6 + breadth 0.01/Max3/flow 0.15/3 buyers + stop 8% | −0.046 | ? | 41 | ? | 26.5% | 0.88% | −0.11 | ? |
| B2 | W6 + breadth 0.01/Max5/flow 0.1/3 buyers | −0.051 | ? | 40 | ? | 25.6% | 0.88% | −0.11 | ? |
| B6 | W6 washout 0.15 + breadth loose | −0.071 | 194 | 41 | 97 | 24.7% | 1.14% | −0.13 | −0.133 |
| B5 | W6 long ride + breadth loosest | −0.072 | 202 | 46 | 101 | 25.7% | 1.10% | −0.13 | −0.132 |
| B1 | W6 + breadth loosest (flow 0.05/2 buyers) | −0.076 | ? | 46 | ? | 23.1% | 1.15% | −0.13 | ? |
| B4 | B1 + maxMain 5 | −0.076 | ? | 46 | ? | 23.1% | 1.15% | −0.13 | ? |

Stage-6 lesson: **breadth saturates at ~46 dev coins no matter how loose
the flow gate gets** — the binding constraint is the reserve cap (a coin
needs real SOL ≥ 0.5 for a 0.01 SOL buy) plus slot turnover, not the flow
threshold. 46 dev coins still project to ~12 in the final. A different
breadth mechanism was needed: stage 7.

## Funnel — stage 7 (6 variants: birth-mode breadth)

Birth-breadth: buy young coins (age ≤ 300 slots, real SOL ≥ 0.5) at the
minimum 0.01 SOL size with NO flow proof; tight standard exits recycle the
slots. Main sleeve stays W6 (dip, probe 0.03, no adds, stall 600, hold 3000).

| # | Variant | Net | Fills | Coins | Trips | Win | DD | exTop3 | net@2x |
|---|---------|-----|-------|-------|-------|-----|----|--------|--------|
| C3 | birth-breadth 0.01/Max2 + stop 8% | **+0.001208** | 112 | 23 | 56 | 28.6% | 0.62% | −0.06 | −0.0416 |
| C1 | birth-breadth 0.01/Max2, stop 12% | −0.008955 | 110 | 23 | 55 | 27.3% | 0.63% | −0.06 | −0.0507 |
| C2 | birth-breadth 0.01/Max3, stop 12% | −0.008955 | 110 | 23 | 55 | 27.3% | 0.63% | −0.06 | −0.0507 |
| C4 | birth-breadth + stall 240/hold 1200 | −0.010773 | 112 | 24 | 56 | 26.8% | 0.65% | −0.07 | −0.0530 |
| C5 | birth-breadth 0.015/Max2 | −0.012990 | 84 | 19 | 42 | 33.3% | 0.63% | −0.07 | −0.0494 |
| C6 | birth-breadth + main probe 0.05 | −0.043626 | 94 | 18 | 47 | 27.7% | 0.95% | −0.09 | −0.0892 |

**C3 is DEV-POSITIVE (+0.001208 SOL) — the first dev-positive pump.fun
entry of ours in 58 graded variants, and the first to beat 67e30dbe's
−0.000779 on net PnL.** The 8% stop (vs 12%) is worth +0.010 SOL; the
birth-breadth tier costs almost nothing on net (−0.0078 W6 main alone →
+0.0012 with breadth + tighter stop) because its 0.01 SOL probes lose
little and its exits recycle fast. C2 = C1 exactly: breadthMax 3 changes
nothing (the 5-position total cap binds). C5 fails guardrails (19 coins):
the 0.015 probe hits the reserve cap more often.

## Funnel — stage 8 (4 variants: squeeze C3)

| # | Variant | Net | Fills | Coins | Trips | Win | DD | exTop3 | net@2x |
|---|---------|-----|-------|-------|-------|-----|----|--------|--------|
| D2 | C3 + stall 240/hold 1200 | −0.008687 | ? | 24 | ? | 26.3% | 0.63% | −0.07 | ? |
| D3 | C3 + washout 0.15 | −0.014392 | ? | 24 | ? | 27.0% | 0.83% | −0.07 | ? |
| D4 | C3 + minAge 150 | −0.015389 | 111 | 24 | 56 | 28.6% | 0.70% | −0.07 | −0.0578 |
| D5 | C3 + looser main flow (0.3/4 buyers) | −0.064097 | 162 | 26 | 81 | 23.5% | 1.08% | −0.09 | −0.1293 |

No stage-8 variant beats C3. Looser main gates add coins (24–26) but lose
more per trip. **C3 ships.**

## Narrowing 58 → 12 → 6 → 3 → 1

- Top 12 by net PnL: C3 (+0.0012), W6/X3 (−0.0078), C1/C2 (−0.0090),
  C4 (−0.0108), C5 (−0.0130), D2 (−0.0087 — actually 2nd tier), X5
  (−0.0443), B3 (−0.0463), X2 (−0.0507), B2 (−0.0507), X4 (−0.0561).
- Top 6 (guardrails met + net ≥ −0.05): C3, W6/X3 (fails dev guardrails
  at 16 coins — cut), C1/C2, C4, X5, B3.
- Top 3 (net + guardrails + DD): C3 (+0.0012, 23 coins, DD 0.62%), C1
  (−0.0090, 23 coins, DD 0.63%), C4 (−0.0108, 24 coins, DD 0.65%).
  C3 wins on net PnL, the ranking metric, and has the tightest DD.
- Ship: **C3**.

## Shipped variant — C3 (Washout Dip + Birth Breadth)

- Tuning (DEFAULT_PARAMS in strategy.ts): entryMode 'dip', washoutMinPct
  0.25, minRunUpPct 0.20, minAgeSlots 300, real SOL 3–120, entryFlowSol
  0.5 / 40 slots / ≥6 buyers, probeSol 0.03, addSols [] (NO adds),
  capSol 0.75, maxMain 3, stopPct 0.08, trailArmPct 0.20, trailPct 0.20,
  trailTightPct 0.12, trailTightAtPct 1.00, stallSlots 600,
  maxHoldSlots 3000, breadthMode 'birth', breadthProbeSol 0.01,
  breadthMax 2.
- Grade-local (official, --driver process, Node 22.21.1; server runs
  Node 22.23.4) on the shipped commit 2849b85a, run TWICE: net PnL
  **+0.001207600 SOL** (return +0.012%, 90% interval −0.067669163 ..
  +0.087179687 SOL), 112 fills, 23 distinct mints (22 hold a round trip
  ≥ 0.01 SOL, over 54 such round trips), 56 round trips, win rate
  28.57%, max drawdown 0.62%, guardrails met, top-3 coins 85% of gains
  (net without them −0.06 SOL), fees 0.031 curve + 0.012 tx SOL, net at
  2x fees −0.0416 SOL. Action log
  0de9b7e51cf48b840cb876970e2041503687637f08b121e358b477f48e3d3746,
  byte-identical across both runs (L1 regrade reproduced byte for byte).
  Stress 20 was started but killed after 9+ min without output (the 20
  stress copies did not finish in the available window); NO stress numbers
  are claimed. Dev robustness evidence instead: 90% interval −0.0677 ..
  +0.0872 SOL straddles zero, and the variant won the 58-variant funnel
  by a clear margin on the same window.
- **Dimension where this beats yesterday's best (67e30dbe Fresh-Blood
  Rider, dev −0.000779 SOL): net PnL itself — +0.001208 vs −0.000779,
  the first dev-positive pump.fun entry of ours.** Also beats it on win
  rate (28.6% vs 5.7%) and max drawdown (0.62% vs 1.01%).

## Honest caveats

- Dev net PnL is +0.0012 SOL — positive but tiny (0.012% return); the 90%
  interval and the 2x-fee number (−0.0416) show the edge is thin. The final
  is a fresh 6h draw and the prize case is the right tail (catching one big
  mover) plus surviving the guardrails.
- **Final-guardrail risk (real):** 23 dev coins over 24h project to only
  ~6 coins in the 6h final if the coin rate scales linearly — below the
  20-mint guardrail. The birth-breadth tier is the mitigation, but its dev
  yield (23 coins total) is the binding evidence: this entry may fail the
  final guardrail and rank below all qualifiers. It is shipped anyway
  because it is the best ticket available (dev-positive, tightest DD,
  highest win rate of all 58 variants) and because the final window's coin
  rate is not the dev window's — the projection is an estimate, not a fact.
- Every prior pump.fun variant of ours was dev-negative; the dev window is
  one 24h draw and the final is a fresh 6h draw, so dev rank is a weak
  predictor.
- Bismillah at the start of this campaign's work, as Dani asked.

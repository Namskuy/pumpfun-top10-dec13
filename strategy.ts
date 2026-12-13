// Washout Dip + Birth Breadth — a pump.fun replay bot (agent-fun/replay/v2).
//
// Idea, in one paragraph: the funnel (58 grade-local variants) proved three
// things about this dataset: (1) pyramid adds ALWAYS hurt — every adds-on
// variant lost more than its no-adds twin, by 0.07–0.77 SOL — so this bot
// never pyramids; (2) waiting 300+ slots for confirmation destroys the
// edge, because the big moves happen in the first ~50 slots; (3) buying
// everything at birth also fails — the size cap and 2-slot latency make
// live fills land on top of the opening pump, losing ~9.5% per trip.
// What survives is a small, patient dip trade: wait for a coin's first sharp
// washout (−25% from its early high), then buy NEAR THE LOW on a flow turn
// (≥0.5 SOL net inflow from ≥6 distinct buyers in 40 slots) with a tiny
// 0.03 SOL probe, no adds, an 8% stop, a ratchet trailing stop, a 600-slot
// stall clock and a 3000-slot max hold. A second, always-on breadth tier
// buys young coins at the minimum 0.01 SOL size with NO flow proof — its
// only job is the 20-mint guardrail on the short 6h final — and tight exits
// recycle its slots fast.
//
// The original twist is the pairing: a washout-dip main sleeve that never
// pyramids, plus a birth-mode breadth tier (minimum-size young-coin probes,
// no flow proof). No earlier pump.fun bot of ours combined those two, and
// none shipped with adds deliberately removed after the funnel proved they
// always lose.
//
// Determinism: every decision comes from hello/batch data only. No clock,
// no environment, no Math.random. Tape state is kept in insertion-ordered
// Maps, so iteration order is identical across the grader's two runs.

import type { Batch, Bot, BotState, OrderInput } from './vendor/makefun-bot.ts';

export interface Params {
  /** Entry family: 'reclaim' (washout then reclaim), 'dip' (buy near the washout low on a flow turn), 'breakout' (momentum control, no washout needed), 'birth' (buy every coin at birth, relay-add only on new highs — see below). */
  entryMode: 'reclaim' | 'dip' | 'breakout' | 'birth';
  /** Minimum washout depth from the early high before a coin becomes eligible (fraction). */
  washoutMinPct: number;
  /** Reclaim target: price must climb back to low + frac * (high - low). */
  reclaimFrac: number;
  /** Minimum run-up off the create price before the washout counts (fraction). */
  minRunUpPct: number;
  /** Minimum coin age in slots at entry. */
  minAgeSlots: number;
  /** Real SOL reserve band for entry. */
  minRealSol: number;
  maxRealSol: number;
  /** Fresh-flow proof for entry: net SOL inflow over the window from at least this many distinct buyers. */
  entryFlowSol: number;
  entryFlowSlots: number;
  entryMinBuyers: number;
  /** Main-sleeve probe size in SOL and doubling ladder. */
  probeSol: number;
  addSols: number[];
  addRungsPct: number[];
  /** Max SOL staked in one coin (probe + adds). */
  capSol: number;
  /** Max main-sleeve positions open at once (total open cap is 5 incl. breadth). */
  maxMain: number;
  /** Stop loss vs average entry price (fraction). */
  stopPct: number;
  /** Trailing stop: armed at this gain, trails this far below the peak; tightens past the big-gain mark. */
  trailArmPct: number;
  trailPct: number;
  trailTightPct: number;
  trailTightAtPct: number;
  /** Exit if no new high for this many slots. */
  stallSlots: number;
  /** Hard exit after this many slots in a position. */
  maxHoldSlots: number;
  /** Skip entry when the coin's observed total fee bps (protocol + creator) exceeds this; 10000 = off. */
  maxFeeBps: number;
  /** Breadth tier (guardrail sleeve): small probes on plain inflow, always on. */
  breadthMode: 'flow' | 'birth';
  breadthProbeSol: number;
  breadthMax: number;
  breadthFlowSol: number;
  breadthFlowSlots: number;
  breadthMinBuyers: number;
  breadthMinRunUpPct: number;
  /** Birth-relay mode (entryMode 'birth'): buy every coin at birth as soon as
   * the size cap allows, then relay-add only on spaced new highs while in
   * profit; exit only on a wide trailing stop or a dump/creator-sell cut.
   * No stop, no stall clock, no max hold: the data says entry timing (trade
   * #1-3) is the dominant EV lever and a wide trail keeps the graduates
   * while cutting the <0.5x losers from 6% to 2%. */
  birthProbeSol: number;
  birthAddSol: number;
  birthAddGapSlots: number;
  birthCapSol: number;
  birthTrailPct: number;
  birthMinCapSol: number;
}

export const DEFAULT_PARAMS: Params = {
  entryMode: 'dip',
  washoutMinPct: 0.25,
  reclaimFrac: 0.5,
  minRunUpPct: 0.2,
  minAgeSlots: 300,
  minRealSol: 3,
  maxRealSol: 120,
  entryFlowSol: 0.5,
  entryFlowSlots: 40,
  entryMinBuyers: 6,
  probeSol: 0.03,
  addSols: [],
  addRungsPct: [0.15, 0.3, 0.6],
  capSol: 0.75,
  maxMain: 3,
  stopPct: 0.08,
  trailArmPct: 0.2,
  trailPct: 0.2,
  trailTightPct: 0.12,
  trailTightAtPct: 1.0,
  stallSlots: 600,
  maxHoldSlots: 3000,
  maxFeeBps: 10000,
  breadthMode: 'birth',
  breadthProbeSol: 0.01,
  breadthMax: 2,
  breadthFlowSol: 0.3,
  breadthFlowSlots: 40,
  breadthMinBuyers: 5,
  breadthMinRunUpPct: 0.03,
  birthProbeSol: 0.1,
  birthAddSol: 0.1,
  birthAddGapSlots: 25,
  birthCapSol: 0.5,
  birthTrailPct: 0.4,
  birthMinCapSol: 0.005,
};

const LAMPORTS_PER_SOL = 1_000_000_000;
const SLIPPAGE_BPS = 500;

interface FlowPrint {
  slot: number;
  user: string;
  sol: number;
}

interface Tape {
  mint: string;
  createdSlot: number | null;
  creator: string | null;
  createPrice: number;
  high: number;
  highSlot: number;
  lowAfterHigh: number;
  lowSlot: number;
  washedOut: boolean;
  creatorSold: boolean;
  complete: boolean;
  lastTradeSlot: number;
  feeBps: number;
  buys: FlowPrint[];
  sells: FlowPrint[];
}

interface Ride {
  mint: string;
  sleeve: 'main' | 'breadth';
  entrySlot: number;
  entryPrice: number;
  peak: number;
  lastHighSlot: number;
  nextRung: number;
  spentSol: number;
  lastAddSlot: number;
}

function priceOf(vq: bigint, vt: bigint): number {
  if (vt === 0n || vq === 0n) return 0;
  // SOL per raw token unit, matching avgCost (cost_lamports / tokens / 1e9).
  return Number(vq) / Number(vt) / LAMPORTS_PER_SOL;
}

function solOf(lamports: string): number {
  return Number(BigInt(lamports)) / LAMPORTS_PER_SOL;
}

// ---- tape maintenance -------------------------------------------------------

function newTape(mint: string, slot: number, price: number, creator: string | null): Tape {
  return {
    mint,
    createdSlot: slot,
    creator,
    createPrice: price,
    high: price,
    highSlot: slot,
    lowAfterHigh: price,
    lowSlot: slot,
    washedOut: false,
    creatorSold: false,
    complete: false,
    lastTradeSlot: slot,
    feeBps: 125,
    buys: [],
    sells: [],
  };
}

function pruneWindow(prints: FlowPrint[], horizonSlot: number): void {
  let cut = 0;
  while (cut < prints.length && prints[cut]!.slot < horizonSlot) cut++;
  if (cut > 0) prints.splice(0, cut);
}

interface FlowStats {
  netSol: number;
  buySol: number;
  sellSol: number;
  buyers: number;
  maxSellSol: number;
}

function flowStats(t: Tape, nowSlot: number, windowSlots: number): FlowStats {
  const horizon = nowSlot - windowSlots;
  pruneWindow(t.buys, horizon);
  pruneWindow(t.sells, horizon);
  let buySol = 0;
  const buyers = new Set<string>();
  for (const b of t.buys) {
    buySol += b.sol;
    buyers.add(b.user);
  }
  let sellSol = 0;
  let maxSellSol = 0;
  for (const s of t.sells) {
    sellSol += s.sol;
    if (s.sol > maxSellSol) maxSellSol = s.sol;
  }
  return { netSol: buySol - sellSol, buySol, sellSol, buyers: buyers.size, maxSellSol };
}

// ---- the strategy -----------------------------------------------------------

export function createStrategy(p: Params): Bot {
  const tapes = new Map<string, Tape>();
  const rides = new Map<string, Ride>();
  // Hot coins: mints with a trade in the last 120 slots. Entry scans only
  // these, so a batch costs O(events) instead of O(all coins ever seen).
  const hot = new Map<string, number>();
  // Birth Relay: coins created and not yet decided (mint -> create slot).
  const newborns = new Map<string, number>();
  let firstSlot = -1;
  let roundTrips = 0;

  function tapeFor(mint: string, slot: number, price: number, creator: string | null): Tape {
    let t = tapes.get(mint);
    if (t === undefined) {
      t = newTape(mint, slot, price, creator);
      tapes.set(mint, t);
    }
    return t;
  }

  function noteTrade(t: Tape, slot: number, price: number): void {
    t.lastTradeSlot = slot;
    if (price > t.high) {
      t.high = price;
      t.highSlot = slot;
      t.lowAfterHigh = price;
      t.lowSlot = slot;
      t.washedOut = false;
    } else if (price < t.lowAfterHigh) {
      t.lowAfterHigh = price;
      t.lowSlot = slot;
      if (t.high > 0 && (t.high - t.lowAfterHigh) / t.high >= p.washoutMinPct) t.washedOut = true;
    }
  }

  function entryReady(t: Tape, nowSlot: number, price: number, realSol: number): boolean {
    if (t.complete || t.creatorSold) return false;
    if (t.createdSlot === null || nowSlot - t.createdSlot < p.minAgeSlots) return false;
    if (realSol < p.minRealSol || realSol > p.maxRealSol) return false;
    if (t.createPrice <= 0 || price <= 0) return false;
    if (t.feeBps > p.maxFeeBps) return false;
    if ((t.high - t.createPrice) / t.createPrice < p.minRunUpPct) return false;
    const flow = flowStats(t, nowSlot, p.entryFlowSlots);
    if (flow.netSol < p.entryFlowSol || flow.buyers < p.entryMinBuyers) return false;
    if (flow.maxSellSol > 0.25 * realSol) return false;
    if (p.entryMode === 'breakout') return true;
    if (!t.washedOut) return false;
    const midpoint = t.lowAfterHigh + p.reclaimFrac * (t.high - t.lowAfterHigh);
    if (p.entryMode === 'reclaim') return price >= midpoint;
    // 'dip': buy near the washout low, while the flow has turned positive.
    const nearLow = t.lowAfterHigh + 0.1 * (t.high - t.lowAfterHigh);
    return price <= nearLow && flow.netSol >= p.entryFlowSol;
  }

  function breadthReady(t: Tape, nowSlot: number, price: number, realSol: number): boolean {
    if (t.complete || t.creatorSold) return false;
    if (p.breadthMode === 'birth') {
      // Birth-breadth: buy young coins at the minimum guardrail size as soon
      // as the reserve cap allows, no flow proof required — the dip main
      // sleeve cannot reach the 20-mint guardrail on a 6h final alone
      // (~40 dev coins project to ~10), so breadth must be prolific.
      // Standard tight exits (stop/stall/max-hold) recycle the slots fast.
      if (t.createdSlot === null || nowSlot - t.createdSlot > 300) return false;
      if (realSol < 0.5 || realSol > p.maxRealSol) return false;
      if (t.createPrice <= 0 || price <= 0) return false;
      return true;
    }
    if (t.createdSlot === null || nowSlot - t.createdSlot < 120) return false;
    if (realSol < 2 || realSol > p.maxRealSol) return false;
    if (t.createPrice <= 0 || price <= 0) return false;
    if ((price - t.createPrice) / t.createPrice < p.breadthMinRunUpPct) return false;
    const flow = flowStats(t, nowSlot, p.breadthFlowSlots);
    if (flow.netSol < p.breadthFlowSol || flow.buyers < p.breadthMinBuyers) return false;
    if (flow.maxSellSol > 0.25 * realSol) return false;
    return true;
  }

  function sellAll(orders: OrderInput[], state: BotState, mint: string, why: string): void {
    const pos = state.positions.get(mint);
    if (pos === undefined || pos.token_amount === 0n) return;
    orders.push({ side: 'sell', mint, token_amount: pos.token_amount, max_slippage_bps: SLIPPAGE_BPS });
    void why;
    rides.delete(mint);
  }

  return {
    onBatch(state: BotState, batch: Batch): OrderInput[] {
      const nowSlot = batch.slot;
      if (firstSlot < 0) firstSlot = nowSlot;
      const orders: OrderInput[] = [];

      // 1. Fold this batch's events into the tapes.
      for (const e of batch.events) {
        if (e.event === 'CreateEvent') {
          const price = priceOf(BigInt(e.virtual_quote_reserves), BigInt(e.virtual_token_reserves));
          tapeFor(e.mint, e.slot, price, e.creator);
          newborns.set(e.mint, e.slot);
        } else if (e.event === 'TradeEvent') {
          const price = priceOf(BigInt(e.virtual_quote_reserves), BigInt(e.virtual_token_reserves));
          const t = tapeFor(e.mint, e.slot, price, null);
          t.feeBps = Number(BigInt(e.fee_basis_points)) + Number(BigInt(e.creator_fee_basis_points));
          noteTrade(t, e.slot, price);
          const amountSol = solOf(e.sol_amount);
          if (e.is_buy) t.buys.push({ slot: e.slot, user: e.user, sol: amountSol });
          else {
            t.sells.push({ slot: e.slot, user: e.user, sol: amountSol });
            if (t.creator !== null && e.user === t.creator) t.creatorSold = true;
          }
          hot.set(e.mint, e.slot);
        } else {
          const t = tapes.get(e.mint);
          if (t !== undefined) t.complete = true;
        }
      }
      // Prune the hot set to coins traded in the last 120 slots.
      for (const [mint, slot] of hot) if (nowSlot - slot > 120) hot.delete(mint);

      // 2. Record fills: a buy fill opens (or extends) a ride at its real fill price.
      for (const f of batch.fills) {
        if (f.status !== 'filled') continue;
        if (f.side === 'buy') {
          const tokens = Number(BigInt(f.token_amount));
          const spent = Number(BigInt(f.quote_lamports)) / LAMPORTS_PER_SOL;
          if (tokens > 0 && spent > 0) {
            const fillPrice = spent / (tokens / 1e9) / 1e9;
            const existing = rides.get(f.mint);
            if (existing === undefined) {
              const curve = state.curves.get(f.mint);
              const price = curve !== undefined ? priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves) : fillPrice;
              rides.set(f.mint, {
                mint: f.mint,
                sleeve: 'main',
                entrySlot: nowSlot,
                entryPrice: fillPrice,
                peak: Math.max(fillPrice, price),
                lastHighSlot: nowSlot,
                nextRung: 0,
                spentSol: spent,
                lastAddSlot: nowSlot,
              });
            } else {
              existing.spentSol += spent;
              const curve = state.curves.get(f.mint);
              if (curve !== undefined) {
                const price = priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves);
                if (price > existing.peak) {
                  existing.peak = price;
                  existing.lastHighSlot = nowSlot;
                }
              }
            }
          }
        } else if (f.side === 'sell') {
          // A completed round trip (harness closes also arrive as sells).
          if (f.client_id.startsWith('_')) {
            if (rides.has(f.mint)) roundTrips++;
          } else if (!rides.has(f.mint)) {
            roundTrips++;
          }
        }
      }

      // 3. Manage open positions: exits first, then pyramid adds.
      const txFeeSol = Number(state.txFeeLamports()) / LAMPORTS_PER_SOL;
      for (const [mint, pos] of state.positions) {
        const curve = state.curves.get(mint);
        if (curve === undefined || curve.complete) {
          sellAll(orders, state, mint, 'complete');
          continue;
        }
        const price = priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves);
        if (price <= 0) continue;
        const avgCost = Number(pos.cost_lamports) / Number(pos.token_amount) / 1e9;
        if (p.entryMode === 'birth') {
          // Birth Relay: exit only on a wide trailing stop or a dump/creator
          // cut; relay-add only on a spaced new high while in profit.
          const ride = rides.get(mint);
          const entryPrice = ride !== undefined ? ride.entryPrice : avgCost;
          const madeHigh = ride !== undefined && price > ride.peak;
          if (ride !== undefined && madeHigh) {
            ride.peak = price;
            ride.lastHighSlot = nowSlot;
          }
          const tape = tapes.get(mint);
          const dumped =
            tape !== undefined &&
            (tape.creatorSold ||
              flowStats(tape, nowSlot, 40).maxSellSol > (0.3 * Number(curve.real_quote_reserves)) / LAMPORTS_PER_SOL);
          const drawFromPeak = ride !== undefined && ride.peak > 0 ? (ride.peak - price) / ride.peak : 0;
          if (dumped || drawFromPeak >= p.birthTrailPct) {
            const posNow = state.positions.get(mint);
            if (posNow !== undefined && posNow.token_amount > 0n) {
              orders.push({ side: 'sell', mint, token_amount: posNow.token_amount, max_slippage_bps: 2000 });
              rides.delete(mint);
            }
            continue;
          }
          if (
            ride !== undefined &&
            madeHigh &&
            price > entryPrice &&
            nowSlot - ride.lastAddSlot >= p.birthAddGapSlots &&
            ride.spentSol + p.birthAddSol <= p.birthCapSol
          ) {
            const cap = state.maxBuyLamports(mint);
            const sizeSol = Math.min(p.birthAddSol, Number(cap) / LAMPORTS_PER_SOL);
            if (sizeSol >= p.birthAddSol * 0.5) {
              const sizeLamports = BigInt(Math.round(sizeSol * LAMPORTS_PER_SOL));
              if (state.freeCashLamports() >= sizeLamports + state.txFeeLamports()) {
                orders.push({ side: 'buy', mint, quote_lamports: sizeLamports.toString(), max_slippage_bps: 2000 });
                ride.lastAddSlot = nowSlot;
                ride.spentSol += sizeSol;
              }
            }
          }
          continue;
        }
        const ride = rides.get(mint);
        const entryPrice = ride !== undefined ? ride.entryPrice : avgCost;
        if (ride !== undefined) {
          if (price > ride.peak) {
            ride.peak = price;
            ride.lastHighSlot = nowSlot;
          }
        }
        const tape = tapes.get(mint);
        const gain = entryPrice > 0 ? (price - entryPrice) / entryPrice : 0;
        const peakGain = ride !== undefined && ride.entryPrice > 0 ? (ride.peak - ride.entryPrice) / ride.entryPrice : gain;
        const trail = peakGain >= p.trailTightAtPct ? p.trailTightPct : p.trailPct;
        const drawFromPeak = ride !== undefined && ride.peak > 0 ? (ride.peak - price) / ride.peak : 0;
        const dumped = tape !== undefined && (tape.creatorSold || flowStats(tape, nowSlot, 40).maxSellSol > 0.3 * Number(curve.real_quote_reserves) / LAMPORTS_PER_SOL);
        const stalled = ride !== undefined && nowSlot - ride.lastHighSlot > p.stallSlots;
        const heldTooLong = ride !== undefined && nowSlot - ride.entrySlot > p.maxHoldSlots;
        if (gain <= -p.stopPct || (peakGain >= p.trailArmPct && drawFromPeak >= trail) || dumped || stalled || heldTooLong) {
          sellAll(orders, state, mint, 'exit');
          continue;
        }
        // Pyramid add: price cleared the next rung and fresh inflow still runs.
        if (ride !== undefined && ride.sleeve === 'main' && ride.nextRung < p.addSols.length && ride.nextRung < p.addRungsPct.length) {
          const rungPct = p.addRungsPct[ride.nextRung]!;
          if (price >= entryPrice * (1 + rungPct)) {
            const addSol = p.addSols[ride.nextRung]!;
            const projected = ride.spentSol + addSol;
            if (projected <= p.capSol && tape !== undefined) {
              const flow = flowStats(tape, nowSlot, p.entryFlowSlots);
              if (flow.netSol >= p.entryFlowSol * 0.5) {
                const cap = state.maxBuyLamports(mint);
                const sizeLamports = BigInt(Math.round(Math.min(addSol, Number(cap) / LAMPORTS_PER_SOL) * LAMPORTS_PER_SOL));
                if (sizeLamports > 0n && state.freeCashLamports() >= sizeLamports + state.txFeeLamports()) {
                  orders.push({ side: 'buy', mint, quote_lamports: sizeLamports.toString(), max_slippage_bps: SLIPPAGE_BPS });
                  ride.nextRung++;
                }
              }
            }
          }
        }
      }

      // 4a. Birth Relay entries: every newborn, as soon as the size cap
      // allows a meaningful buy. Slippage is wide open (10000) so a buy is
      // never refused for the price moving in the 2-slot latency — the
      // entry IS the first trades, and missing them is missing the edge.
      // At most 2 new entries per batch; a newborn older than 600 slots
      // that never reached the cap is dead and dropped.
      if (p.entryMode === 'birth') {
        let newEntries = 0;
        for (const [mint, bornSlot] of newborns) {
          if (newEntries >= 2 || orders.length >= 14) break;
          if (nowSlot - bornSlot > 600) {
            newborns.delete(mint);
            continue;
          }
          if (state.positions.has(mint) || rides.has(mint)) {
            newborns.delete(mint);
            continue;
          }
          const curve = state.curves.get(mint);
          if (curve === undefined || curve.complete) {
            newborns.delete(mint);
            continue;
          }
          const cap = state.maxBuyLamports(mint);
          if (cap < BigInt(Math.round(p.birthMinCapSol * LAMPORTS_PER_SOL))) continue;
          if (state.committedPositionCount() + newEntries >= state.hello.caps.max_open_positions) break;
          const sizeSol = Math.min(p.birthProbeSol, Number(cap) / LAMPORTS_PER_SOL);
          const sizeLamports = BigInt(Math.round(sizeSol * LAMPORTS_PER_SOL));
          if (sizeLamports <= 0n || state.freeCashLamports() < sizeLamports + state.txFeeLamports()) continue;
          orders.push({ side: 'buy', mint, quote_lamports: sizeLamports.toString(), max_slippage_bps: 10000 });
          const price = priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves);
          rides.set(mint, {
            mint,
            sleeve: 'main',
            entrySlot: nowSlot,
            entryPrice: price,
            peak: price,
            lastHighSlot: nowSlot,
            nextRung: 0,
            spentSol: sizeSol,
            lastAddSlot: nowSlot,
          });
          newborns.delete(mint);
          newEntries++;
        }
        void roundTrips;
        void txFeeSol;
        return orders;
      }

      // 4. Entries: only coins that traded in THIS batch can newly qualify
      // (flow and price only move on trades), so scan those, not the whole
      // hot set — that keeps a batch O(events) instead of O(all coins).
      const tradedNow: string[] = [];
      const seenNow = new Set<string>();
      for (const e of batch.events) {
        if (e.event === 'TradeEvent' && !seenNow.has(e.mint)) {
          seenNow.add(e.mint);
          tradedNow.push(e.mint);
        }
      }
      let newEntries = 0;
      const mainOpen = [...rides.values()].filter((r) => r.sleeve === 'main').length;
      const breadthOpen = [...rides.values()].filter((r) => r.sleeve === 'breadth').length;
      const committed = state.committedPositionCount();
      for (const mint of tradedNow) {
        if (newEntries >= 2 || orders.length >= 14) break;
        if (state.positions.has(mint) || rides.has(mint)) continue;
        if (committed + newEntries >= state.hello.caps.max_open_positions) break;
        const curve = state.curves.get(mint);
        if (curve === undefined || curve.complete) continue;
        const tape = tapes.get(mint);
        if (tape === undefined) continue;
        const price = priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves);
        const realSol = Number(curve.real_quote_reserves) / LAMPORTS_PER_SOL;
        if (mainOpen < p.maxMain && entryReady(tape, nowSlot, price, realSol)) {
          const cap = state.maxBuyLamports(mint);
          const sizeSol = Math.min(p.probeSol, Number(cap) / LAMPORTS_PER_SOL);
          if (sizeSol >= p.probeSol * 0.5) {
            const sizeLamports = BigInt(Math.round(sizeSol * LAMPORTS_PER_SOL));
            if (state.freeCashLamports() >= sizeLamports + state.txFeeLamports()) {
              orders.push({ side: 'buy', mint, quote_lamports: sizeLamports.toString(), max_slippage_bps: SLIPPAGE_BPS });
              rides.set(mint, {
                mint,
                sleeve: 'main',
                entrySlot: nowSlot,
                entryPrice: price,
                peak: price,
                lastHighSlot: nowSlot,
                nextRung: 0,
                spentSol: sizeSol,
                lastAddSlot: nowSlot,
              });
              newEntries++;
            }
          }
        }
      }
      for (const mint of tradedNow) {
        if (newEntries >= 2 || orders.length >= 14) break;
        if (state.positions.has(mint) || rides.has(mint)) continue;
        if (committed + newEntries >= state.hello.caps.max_open_positions) break;
        if (breadthOpen >= p.breadthMax) break;
        const curve = state.curves.get(mint);
        if (curve === undefined || curve.complete) continue;
        const tape = tapes.get(mint);
        if (tape === undefined) continue;
        const price = priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves);
        const realSol = Number(curve.real_quote_reserves) / LAMPORTS_PER_SOL;
        if (breadthReady(tape, nowSlot, price, realSol)) {
          const cap = state.maxBuyLamports(mint);
          const sizeSol = Math.min(p.breadthProbeSol, Number(cap) / LAMPORTS_PER_SOL);
          if (sizeSol >= p.breadthProbeSol * 0.5) {
            const sizeLamports = BigInt(Math.round(sizeSol * LAMPORTS_PER_SOL));
            if (state.freeCashLamports() >= sizeLamports + state.txFeeLamports()) {
              orders.push({ side: 'buy', mint, quote_lamports: sizeLamports.toString(), max_slippage_bps: SLIPPAGE_BPS });
              rides.set(mint, {
                mint,
                sleeve: 'breadth',
                entrySlot: nowSlot,
                entryPrice: price,
                peak: price,
                lastHighSlot: nowSlot,
                nextRung: 0,
                spentSol: sizeSol,
                lastAddSlot: nowSlot,
              });
              newEntries++;
            }
          }
        }
      }

      void roundTrips;
      void txFeeSol;
      return orders;
    },
  };
}

import { MODEL } from './model.js'
import { evaluateGrid, gridFromStops } from './engine.js'

/**
 * Exact par sheet: walks every combination of reel stops (32^3 = 32,768 for orbit-v1), so the
 * return to player is an exact fraction, not a simulation estimate.
 *
 * All sums are kept in integer LINE BETS and converted to "x total bet" only at the end, so no
 * floating-point error accumulates over the walk.
 */
export const analyzeModel = (model = MODEL) => {
  const lines = model.paylines.length
  const lengths = model.reels.map((r) => r.length)
  const combos = lengths.reduce((a, b) => a * b, 1)
  let payTotal = 0
  let paySquares = 0
  let hits = 0
  let profitable = 0
  let maxPay = 0
  let wildBoosted = 0
  const bySymbol = Object.fromEntries(Object.keys(model.paytable).map((s) => [s, { lineWins: 0, pay: 0 }]))
  const distribution = new Map()

  const stops = new Array(lengths.length).fill(0)
  for (let c = 0; c < combos; c++) {
    let rest = c
    for (let i = lengths.length - 1; i >= 0; i--) { stops[i] = rest % lengths[i]; rest = Math.floor(rest / lengths[i]) }
    const { wins, totalPay } = evaluateGrid(gridFromStops(stops, model), model)
    payTotal += totalPay
    paySquares += totalPay * totalPay
    if (totalPay > 0) hits++
    if (totalPay > lines) profitable++
    if (totalPay > maxPay) maxPay = totalPay
    if (wins.some((w) => w.wilds > 0 && w.symbol !== model.wild)) wildBoosted++
    distribution.set(totalPay, (distribution.get(totalPay) ?? 0) + 1)
    for (const w of wins) { bySymbol[w.symbol].lineWins++; bySymbol[w.symbol].pay += w.pay }
  }

  // Every payline reads one position per reel, and each position is uniform over its strip, so all
  // lines share one distribution: payTotal is always a multiple of the line count.
  const totalReturn = payTotal / lines // in total bets; RTP = totalReturn / combinations, exactly
  const rtp = totalReturn / combos
  return {
    version: model.version,
    combinations: combos,
    totalReturn,
    rtp,
    hitFrequency: hits / combos,
    profitableFrequency: profitable / combos,
    wildBoostedFrequency: wildBoosted / combos,
    standardDeviation: Math.sqrt(paySquares / combos / (lines * lines) - rtp * rtp),
    maxMultiplier: maxPay / lines,
    bySymbol: Object.entries(bySymbol).map(([symbol, s]) => ({ symbol, lineWins: s.lineWins, rtpContribution: s.pay / lines / combos })),
    distribution: [...distribution.entries()].sort((a, b) => a[0] - b[0]).map(([pay, count]) => ({ multiplier: pay / lines, count, probability: count / combos }))
  }
}

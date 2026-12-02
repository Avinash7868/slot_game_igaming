import { describe, expect, it } from 'vitest'
import { analyzeModel, evaluateGrid, evaluateLine, gridFromStops, LINES, MODEL, PAYTABLE, REELS, WILD } from '../src/index.js'

const count = (reel, id) => reel.filter((s) => s === id).length
const prod = (xs) => xs.reduce((a, b) => a * b, 1)

describe('orbit-v1 model', () => {
  it('has the published symbol counts on every reel (reel 3 is tighter)', () => {
    const outer = { BLACK_HOLE: 1, COMET: 2, PLANET: 3, SATELLITE: 7, MOON: 9, STAR: 10 }
    const tight = { ...outer, COMET: 1, STAR: 11 }
    REELS.forEach((reel, i) => {
      expect(reel).toHaveLength(32)
      for (const [symbol, n] of Object.entries(i === 2 ? tight : outer)) expect(count(reel, symbol)).toBe(n)
    })
  })

  it('returns exactly 31605 / 32768 = 96.4508% (exhaustive, not simulated)', () => {
    const a = analyzeModel()
    expect(a.combinations).toBe(32768)
    expect(a.totalReturn).toBe(31605)
    expect(a.rtp).toBe(31605 / 32768)
    expect(a.maxMultiplier).toBe(150)
    expect(a.hitFrequency).toBeCloseTo(0.4025, 4)
    expect(a.profitableFrequency).toBeCloseTo(0.2688, 4)
  })

  it('matches the closed form, including the doubling wild', () => {
    // Per line, symbol X pays on every mix of X and wilds except all-wild. With k wilds the pay is
    // doubled k times, so summing over which reels hold the wild gives prod(c_i + 2w_i) - prod(2w_i).
    // Three wilds pay the wild's own pay, prod(w_i) times. That is one line's return in line bets;
    // LINES lines each staking 1/LINES of the bet make it the whole bet's return in total bets.
    const w = REELS.map((r) => count(r, WILD))
    const m = MODEL.wildMultiplier
    let perLine = PAYTABLE[WILD] * prod(w)
    for (const id of Object.keys(PAYTABLE).filter((s) => s !== WILD)) {
      const c = REELS.map((r) => count(r, id))
      perLine += PAYTABLE[id] * (prod(c.map((x, i) => x + m * w[i])) - prod(w.map((x) => m * x)))
    }
    expect(perLine).toBe(analyzeModel().totalReturn)
  })

  it('makes three Black Holes the top prize of any single line', () => {
    const best = Math.max(...Object.entries(PAYTABLE).filter(([s]) => s !== WILD).map(([, p]) => p * MODEL.wildMultiplier ** 2))
    expect(PAYTABLE[WILD]).toBeGreaterThan(best)
  })

  it('sums line pays to a multiple of the line count (all lines share one distribution)', () => {
    let payTotal = 0
    for (let a = 0; a < 32; a++) for (let b = 0; b < 32; b++) for (let c = 0; c < 32; c++) payTotal += evaluateGrid(gridFromStops([a, b, c])).totalPay
    expect(payTotal % LINES).toBe(0)
    expect(payTotal / LINES).toBe(31605)
  })
})

describe('line evaluation', () => {
  it('pays three of a kind in line bets', () => {
    expect(evaluateLine(['MOON', 'MOON', 'MOON'])).toEqual({ symbol: 'MOON', wilds: 0, pay: 6 })
    expect(evaluateLine(['COMET', 'COMET', 'COMET'])).toEqual({ symbol: 'COMET', wilds: 0, pay: 75 })
  })

  it('doubles the win for each Black Hole in it', () => {
    expect(evaluateLine(['BLACK_HOLE', 'PLANET', 'PLANET'])).toEqual({ symbol: 'PLANET', wilds: 1, pay: 60 })
    expect(evaluateLine(['BLACK_HOLE', 'COMET', 'BLACK_HOLE'])).toEqual({ symbol: 'COMET', wilds: 2, pay: 300 })
  })

  it('pays three Black Holes their own pay, without the multiplier', () => {
    expect(evaluateLine(['BLACK_HOLE', 'BLACK_HOLE', 'BLACK_HOLE'])).toEqual({ symbol: 'BLACK_HOLE', wilds: 3, pay: 750 })
  })

  it('does not pay mixed symbols', () => {
    expect(evaluateLine(['MOON', 'BLACK_HOLE', 'STAR'])).toBeNull()
    expect(evaluateLine(['STAR', 'STAR', 'MOON'])).toBeNull()
  })

  it('converts line bets to multiples of the total bet once, without float drift', () => {
    // Middle row Star-Star-Star pays 3 line bets = 0.6x the total bet.
    const grid = [['MOON', 'STAR', 'PLANET'], ['SATELLITE', 'STAR', 'COMET'], ['PLANET', 'STAR', 'MOON']]
    const r = evaluateGrid(grid)
    expect(r.wins).toEqual([{ line: 1, symbol: 'STAR', wilds: 0, pay: 3, multiplier: 0.6 }])
    expect(r.totalMultiplier).toBe(0.6)
  })

  it('reads the grid top-down from each stop and wraps around the strip', () => {
    expect(gridFromStops([31, 0, 0])[0]).toEqual([REELS[0][31], REELS[0][0], REELS[0][1]])
  })
})

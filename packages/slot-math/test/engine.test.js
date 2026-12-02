import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { analyzeModel, randomHex, sha256Hex, spin, spinStops, verifySpin, payoutFor } from '../src/index.js'

describe('provably-fair stops', () => {
  it('are deterministic per (serverSeed, clientSeed, nonce) and in range', () => {
    const server = randomHex()
    expect(spinStops(server, 'c', 1)).toEqual(spinStops(server, 'c', 1))
    for (let n = 0; n < 500; n++) for (const s of spinStops(server, 'c', n)) expect(s >= 0 && s < 32).toBe(true)
  })

  it('land uniformly on every stop (64k spins)', () => {
    const server = randomHex()
    const counts = Array.from({ length: 3 }, () => new Array(32).fill(0))
    for (let n = 0; n < 64000; n++) spinStops(server, 'c', n).forEach((s, i) => counts[i][s]++)
    for (const reel of counts) for (const c of reel) expect(Math.abs(c - 2000)).toBeLessThan(250)
  })

  it('uses standard sha256 for the commitment', () => {
    expect(sha256Hex('abc')).toBe(createHash('sha256').update('abc').digest('hex'))
  })

  it('verifies a spin and catches tampering', () => {
    const serverSeed = randomHex()
    const result = spin(serverSeed, 'lucky', 4)
    const record = { serverSeed, serverSeedHash: sha256Hex(serverSeed), clientSeed: 'lucky', nonce: 4, stops: result.stops, totalMultiplier: result.totalMultiplier }
    expect(verifySpin(record).valid).toBe(true)
    expect(verifySpin({ ...record, nonce: 5 }).valid).toBe(false)
    expect(verifySpin({ ...record, serverSeedHash: sha256Hex('x') }).hashOk).toBe(false)
  })

  it('realised RTP converges on the exact value (200k spins, within 4 standard errors)', () => {
    // A fixed seed keeps this deterministic; the bound comes from the model's own volatility.
    const { rtp, standardDeviation } = analyzeModel()
    const spins = 200000
    let returned = 0
    for (let n = 0; n < spins; n++) returned += spin('orbit-convergence-seed', 'c', n).totalMultiplier
    expect(Math.abs(returned / spins - rtp)).toBeLessThan((4 * standardDeviation) / Math.sqrt(spins))
  })
})

describe('payoutFor', () => {
  it('is exact in minor units', () => {
    expect(payoutFor(1000, 150)).toBe(150000)
    expect(payoutFor(333, 2)).toBe(666)
  })

  it('pays fractional multipliers exactly when the stake is a multiple of the line count', () => {
    expect(payoutFor(100, 0.6)).toBe(60) // Star line on a 1.00 bet
    expect(payoutFor(105, 1.2)).toBe(126) // Moon line on a 1.05 bet
  })
})

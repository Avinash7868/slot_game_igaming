import { hmacSha256Hex, sha256Hex, unitFromHex } from './hash.js'
import { MODEL } from './model.js'

/**
 * Provably-fair reel stops. Reel i stops at floor(r_i * reelLength) where
 * r_i = first 52 bits of HMAC_SHA256(serverSeed, "clientSeed:nonce:i").
 */
export const spinStops = (serverSeed, clientSeed, nonce, model = MODEL) =>
  model.reels.map((reel, i) => Math.floor(unitFromHex(hmacSha256Hex(serverSeed, `${clientSeed}:${nonce}:${i}`)) * reel.length))

/** grid[reel][row]: the stop symbol sits in the top row, the next two strip positions below it. */
export const gridFromStops = (stops, model = MODEL) =>
  model.reels.map((reel, i) => Array.from({ length: model.rows }, (_, row) => reel[(stops[i] + row) % reel.length]))

/**
 * Three of a kind with wild substitution. Returns the pay in LINE BETS (an integer), or null.
 * Each wild in a winning line multiplies the pay by model.wildMultiplier; three wilds pay the
 * wild's own line pay, with no multiplier.
 */
export const evaluateLine = (symbols, model = MODEL) => {
  const wilds = symbols.filter((s) => s === model.wild).length
  if (wilds === symbols.length) return { symbol: model.wild, wilds, pay: model.paytable[model.wild] }
  const target = symbols.find((s) => s !== model.wild)
  if (!symbols.every((s) => s === target || s === model.wild)) return null
  return { symbol: target, wilds, pay: model.paytable[target] * model.wildMultiplier ** wilds }
}

/**
 * Pays are summed in integer line bets and divided by the line count once, so a multiplier of
 * the total bet is always the correctly rounded value of pay / lines (e.g. 3 / 5 = 0.6).
 */
export const evaluateGrid = (grid, model = MODEL) => {
  const lines = model.paylines.length
  const wins = []
  for (const line of model.paylines) {
    const win = evaluateLine(line.rows.map((row, reel) => grid[reel][row]), model)
    if (win) wins.push({ line: line.id, symbol: win.symbol, wilds: win.wilds, pay: win.pay, multiplier: win.pay / lines })
  }
  const totalPay = wins.reduce((sum, w) => sum + w.pay, 0)
  return { wins, totalPay, totalMultiplier: totalPay / lines }
}

export const spin = (serverSeed, clientSeed, nonce, model = MODEL) => {
  const stops = spinStops(serverSeed, clientSeed, nonce, model)
  const grid = gridFromStops(stops, model)
  return { stops, grid, ...evaluateGrid(grid, model) }
}

export const verifySpin = ({ serverSeed, serverSeedHash, clientSeed, nonce, stops, totalMultiplier }, model = MODEL) => {
  const result = spin(serverSeed, clientSeed, nonce, model)
  const hashOk = sha256Hex(serverSeed) === serverSeedHash
  const stopsOk = result.stops.every((s, i) => s === stops[i])
  const payOk = result.totalMultiplier === totalMultiplier
  return { hashOk, stopsOk, payOk, valid: hashOk && stopsOk && payOk, computed: result }
}

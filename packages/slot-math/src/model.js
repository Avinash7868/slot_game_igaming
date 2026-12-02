/**
 * Orbit Run math model, version orbit-v1.
 *
 * 3 reels x 3 visible rows, 5 paylines. Pays are in LINE BETS (total bet / 5) for three of a kind
 * on a line, and wins on different lines add up.
 *
 * BLACK_HOLE is wild, and every Black Hole in a winning line doubles that win
 * (one wild x2, two wilds x4). Three Black Holes pay their own line pay, with no multiplier.
 *
 * The model is published in full (GET /slots/model) so players can recompute any spin.
 */
export const MODEL_VERSION = 'orbit-v1'
export const ROWS = 3

export const SYMBOLS = [
  { id: 'BLACK_HOLE', name: 'Black Hole', wild: true },
  { id: 'COMET', name: 'Comet', wild: false },
  { id: 'PLANET', name: 'Ringed Planet', wild: false },
  { id: 'SATELLITE', name: 'Satellite', wild: false },
  { id: 'MOON', name: 'Moon', wild: false },
  { id: 'STAR', name: 'Star', wild: false }
]

export const WILD = 'BLACK_HOLE'
export const WILD_MULTIPLIER = 2

// Three on a line, in line bets.
export const PAYTABLE = { BLACK_HOLE: 750, COMET: 75, PLANET: 30, SATELLITE: 15, MOON: 6, STAR: 3 }

// rows[i] = visible row (0 top, 2 bottom) read on reel i.
export const PAYLINES = [
  { id: 1, name: 'Middle', rows: [1, 1, 1] },
  { id: 2, name: 'Top', rows: [0, 0, 0] },
  { id: 3, name: 'Bottom', rows: [2, 2, 2] },
  { id: 4, name: 'Diagonal down', rows: [0, 1, 2] },
  { id: 5, name: 'Diagonal up', rows: [2, 1, 0] }
]

export const LINES = PAYLINES.length

// 32 stops per reel. Reels 1 and 2: BLACK_HOLE 1, COMET 2, PLANET 3, SATELLITE 7, MOON 9, STAR 10.
// Reel 3 is tighter: one COMET becomes a STAR (COMET 1, STAR 11). Symbols are spread evenly and
// each reel is ordered differently; order changes hit frequency, not RTP.
export const REELS = [
  ['STAR', 'PLANET', 'MOON', 'SATELLITE', 'COMET', 'STAR', 'MOON', 'STAR', 'SATELLITE', 'MOON', 'STAR', 'BLACK_HOLE', 'PLANET', 'SATELLITE', 'MOON', 'STAR', 'MOON', 'SATELLITE', 'STAR', 'MOON', 'COMET', 'STAR', 'SATELLITE', 'PLANET', 'MOON', 'STAR', 'SATELLITE', 'MOON', 'STAR', 'STAR', 'MOON', 'SATELLITE'],
  ['STAR', 'MOON', 'SATELLITE', 'PLANET', 'BLACK_HOLE', 'STAR', 'MOON', 'SATELLITE', 'STAR', 'MOON', 'STAR', 'COMET', 'SATELLITE', 'MOON', 'PLANET', 'STAR', 'SATELLITE', 'MOON', 'STAR', 'STAR', 'MOON', 'SATELLITE', 'STAR', 'MOON', 'PLANET', 'SATELLITE', 'STAR', 'COMET', 'MOON', 'STAR', 'SATELLITE', 'MOON'],
  ['SATELLITE', 'MOON', 'STAR', 'BLACK_HOLE', 'COMET', 'PLANET', 'SATELLITE', 'MOON', 'STAR', 'STAR', 'MOON', 'SATELLITE', 'STAR', 'MOON', 'STAR', 'SATELLITE', 'PLANET', 'MOON', 'STAR', 'SATELLITE', 'MOON', 'STAR', 'STAR', 'MOON', 'SATELLITE', 'STAR', 'PLANET', 'MOON', 'SATELLITE', 'STAR', 'MOON', 'STAR']
]

export const MODEL = Object.freeze({
  version: MODEL_VERSION,
  rows: ROWS,
  symbols: SYMBOLS,
  wild: WILD,
  wildMultiplier: WILD_MULTIPLIER,
  paytable: PAYTABLE,
  paylines: PAYLINES,
  reels: REELS
})

import { LINES } from '@orbit-run/slot-math'
import { errors } from '#src/errors/app.error.js'

// The bet is split evenly over the paylines, so it must be a whole number of minor units per line.
// That keeps every payout exact to the cent (line pays are integers, in line bets).
export const assertLineMultiple = (amount, field = 'Bet') => {
  if (amount % LINES !== 0) throw errors.unprocessable('BET_NOT_LINE_MULTIPLE', `${field} must split evenly over ${LINES} lines (a multiple of ${(LINES / 100).toFixed(2)})`)
}

export const toSettings = (row) => ({ enabled: row.enabled, minBet: row.min_bet, maxBet: row.max_bet })

// One indexed single-row read; cheap enough that a cache would only add invalidation risk.
export const getSettings = async (ctx) => {
  const { rows } = await ctx.db.query('SELECT * FROM settings WHERE id')
  if (!rows.length) throw errors.notFound('SETTINGS_NOT_FOUND', 'Game settings are missing — run the seed')
  return toSettings(rows[0])
}

export const assertSpinAllowed = (settings, amount) => {
  if (!settings.enabled) throw errors.conflict('GAME_DISABLED', 'Orbit Run is switched off right now')
  if (amount < settings.minBet || amount > settings.maxBet) {
    throw errors.unprocessable('BET_OUT_OF_RANGE', `Bet must be between ${(settings.minBet / 100).toFixed(2)} and ${(settings.maxBet / 100).toFixed(2)}`)
  }
  assertLineMultiple(amount)
}

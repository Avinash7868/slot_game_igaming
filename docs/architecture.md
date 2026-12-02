# Architecture

Orbit Run is three workspaces in one repository:

```
packages/slot-math/  the game: model, provably fair stops, evaluation, exact analyzer, par sheet
apps/api/            Express 5 API: config, Ajv schemas, services, controllers, routes, SQL migrations
apps/web/            React 19 + Vite: Play, History (with verify), Fairness, Wallet, Admin
e2e/                 Playwright tests that play the real game in headless Chromium
```

```mermaid
flowchart LR
    subgraph Browser
      W["React app"] --- M1["slot-math"]
    end
    subgraph Server
      A["Express 5 API"] --- M2["slot-math"]
    end
    W -- "REST /api/v1" --> A
    A -- "SQL" --> D[("PostgreSQL")]
```

The browser and the server import the same `slot-math` package. The server uses it to
settle spins and publish the par sheet. The browser uses it to draw the reels, show the
paytable, recompute the RTP and verify past spins. There is one implementation of the
rules, so the two sides cannot drift apart.

There is no Redis and no websocket. A spin is one request whose response carries the new
balance. The faucet cooldown is an atomic conditional `UPDATE`, not a cache key.

## The maths model (`orbit-v1`)

- **Grid:** 3 reels × 3 rows. `grid[reel][row] = reel[(stop + row) % 32]`, so the stop is
  the top visible row.
- **Reels:** 32 stops. Reels 1 and 2 hold Black Hole 1, Comet 2, Planet 3, Satellite 7,
  Moon 9, Star 10. Reel 3 swaps one Comet for a Star. Symbols are spread evenly and each
  reel is ordered differently. Order changes the hit frequency, not the RTP.
- **Paylines:** middle, top, bottom and the two diagonals. Wins on different lines add up.
- **Pays are in line bets** (the total bet split over 5 lines): Black Hole ×3 = 750,
  Comet 75, Planet 30, Satellite 15, Moon 6, Star 3. A Star line therefore pays 0.6× the
  total bet.
- **The wild:** Black Hole substitutes for any symbol, and each one in a winning line
  doubles that line's pay. Three Black Holes pay their own 750 line bets, with no multiplier.
- **Stakes** must be a multiple of 5 minor units, so each line carries a whole number of
  minor units and every payout is exact to the cent.

### Why the RTP is exact

Pays are summed as integers in line bets and divided by the line count once. Each payline
reads one position per reel, and each position is uniform over its strip, so all five lines
share one distribution. The total over all 32,768 positions is therefore a multiple of 5,
and the return in total bets is an integer: **31,605**. RTP = 31,605 / 32,768 = 96.4508%.

The closed form behind the cross-check: on one line, a symbol `X` with `cᵢ` stops on reel
*i* pays on every mix of `X` and wilds except all-wild. With `k` wilds the pay doubles `k`
times. Summing over which reels hold the wild gives

```
line return for X = pay(X) × ( Π (cᵢ + 2·wᵢ) − Π (2·wᵢ) ) / 32,768
```

plus `pay(Black Hole) × Π wᵢ / 32,768` for three wilds. The test computes this by hand and
requires it to equal the enumeration exactly.

## Provably fair spins

```mermaid
sequenceDiagram
    participant P as Player
    participant A as API
    A->>P: sha256(serverSeed) before any spin
    P->>A: spin (optional own clientSeed)
    A->>A: stops from HMAC_SHA256(serverSeed, "clientSeed:nonce:reel")
    A->>P: result, balance (seed still hidden)
    P->>A: rotate seed
    A->>P: reveal old serverSeed, commit to a new one
    P->>P: hash it, recompute every spin in the browser
```

- Reel *i* stops at `floor(rᵢ × 32)`, where `rᵢ` is the first 52 bits of
  `HMAC_SHA256(serverSeed, "clientSeed:nonce:i")` divided by 2⁵². 52 bits fit a double
  exactly.
- The player can set the client seed, so neither side controls the result alone.
- Each spin stores its `model_version`, so old spins stay verifiable after a model change.

## Money safety

| Rule | How |
|---|---|
| No negative balances | `balance BIGINT CHECK (balance >= 0)`; a debit is one `UPDATE … WHERE balance >= $amount` |
| Every credit happens once | Append-only `ledger_entries` with a unique `(kind, ref_type, ref_id)` |
| Ledger equals balance | `SUM(ledger) = balance` is asserted after the concurrency tests |
| No reused nonce | The player's seed row is locked (`FOR UPDATE`) for each spin |
| Exact amounts | Integer minor units throughout; payouts use BigInt arithmetic |

## Validation (Ajv) on every boundary

`loadConfig(env)` at boot → `validate({ body, query, params })` on each route →
`Service.run(args, ctx)` validates its own input schema → `send(res, status, data, schema)`
validates the response and strips undeclared fields (`removeAdditional: 'all'`). A response
that breaks its contract fails closed instead of leaking data, such as an unrevealed server
seed.

## Data model

| Table | Purpose |
|---|---|
| `users` | username (lowercase, unique), password hash (bcrypt), role, last faucet time |
| `wallets` | one balance per user, never negative |
| `ledger_entries` | append-only: signup bonus, faucet, bet, win |
| `settings` | one row: enabled, minimum and maximum stake |
| `slot_seeds` | per player: server seed, its hash, client seed, next nonce, reveal time |
| `spins` | stake, stops, wins (JSON), total multiplier, payout, model version |

## The web app

- The reels are rendered from the real strips and decelerate onto the server's stop
  positions, so the animation always shows the actual result.
- Winning paylines are drawn over the reels, with numbered markers at both ends.
- Reduced-motion preferences are respected, and the layout works down to a 390px phone.

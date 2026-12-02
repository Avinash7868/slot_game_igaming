# Getting started

Run Orbit Run locally: PostgreSQL, the API and the web app. Everything is play money.

## Prerequisites

- Node.js 22.9 or newer (developed and tested on Node 24)
- PostgreSQL 14 or newer, running locally
- Or Docker, which provides both (see [With Docker](#with-docker))

## 1. Create the database

Create a login role and two databases: one for the game and one that the tests wipe and
rebuild on every run.

```bash
psql -U postgres -h localhost \
  -c "CREATE ROLE orbitrun LOGIN PASSWORD 'orbitrun';" \
  -c "CREATE DATABASE orbitrun OWNER orbitrun;" \
  -c "CREATE DATABASE orbitrun_test OWNER orbitrun;"
```

On Windows, call `psql` by its full path, for example
`& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -c ...`.

## 2. Configure and run

```bash
npm install
cp .env.example .env    # defaults match the database above
npm run db:setup        # migrations + demo users and settings (safe to re-run)
npm run dev:api         # API on http://localhost:4280
npm run dev:web         # web on http://localhost:5280 (second terminal)
```

| Login | Password | Role |
|---|---|---|
| `alice` | `password123` | player |
| `bob` | `password123` | player |
| `admin` | `admin12345` | admin (sees the Admin page) |

New accounts start with 1,000.00 credits. A player below 100.00 can top up from the
faucet on the Wallet page once a minute.

## Environment

`.env` lives in the repository root and is git-ignored. The API, the migrations and the
tests read it; variables already set in the environment win.

| Key | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | (required) | The game database |
| `TEST_DATABASE_URL` | `orbitrun_test` on 5432 | Wiped and rebuilt by the API tests; used by the end-to-end tests |
| `JWT_SECRET` | (required, 16+ chars) | Signs login tokens |
| `PORT` | `4280` | API port |
| `CORS_ORIGIN` | `http://localhost:5280` | The web app's origin |
| `LOG_LEVEL` | `info` | Pino log level |
| `ADMIN_PASSWORD` | `admin12345` | Password given to the seeded admin |

The API checks this configuration at boot and lists every problem at once.

## Tests

```bash
npm test                        # 18 maths tests + 21 API tests (real PostgreSQL)
cd e2e && npm install && npm test   # 5 end-to-end tests in headless Chromium
```

- The **maths tests** prove the exact RTP three ways (enumeration, closed form, simulation)
  and cover the wild, the line evaluation and payout rounding.
- The **API tests** rebuild `orbitrun_test` from scratch, then check settlement against the
  shared engine, the ledger invariant (`SUM(ledger) = balance`), 15 concurrent spins,
  seed rotation and verification, validation, and admin access.
- The **end-to-end tests** start their own API (port 4290) and web app (port 5290) on the
  test database and play the game in a real browser: spin and settle, the stake rule,
  verifying every spin after a seed reveal, recomputing the RTP in the browser, and the
  admin view. They never touch the game database or a running dev stack.

Regenerate the par sheet after changing the model: `npm run par-sheet`.

## With Docker

```bash
docker compose up                          # postgres, install, migrate + seed, api, web
docker compose run --rm install npm test   # maths + API tests, with the stack up
docker compose down -v                     # stop and delete the data
```

Docker publishes the web app on 5280, the API on 4280 and PostgreSQL on 5434
(`orbitrun` / `orbitrun`). The automated checks above were run against a local
PostgreSQL, not this Docker setup.

## API reference

All routes are under `/api/v1` and use JSON. Money is integer minor units (100 = 1.00).
Routes marked 🔒 need `Authorization: Bearer <token>`.

**Auth**
- `POST /auth/register` `{username, password}` → `201 {token, user}` (starts with 1,000.00)
- `POST /auth/login` `{username, password}` → `{token, user}`
- `GET /auth/me` 🔒 → `{user: {id, username, role}, balance}`

**Wallet** 🔒
- `GET /wallet` → `{balance}`
- `GET /wallet/ledger?limit=20&beforeId=` → `{entries: [{id, kind, amount, balanceAfter, refType, refId, createdAt}], nextBeforeId}`
- `POST /wallet/faucet` `{}` → `{balance, credited}` (balance under 100.00, once a minute)

**Slots**
- `GET /slots/model` (public) → `{model, stats, settings}`: the full model (symbols,
  `wild`, `wildMultiplier`, paytable in line bets, paylines, reel strips) and the exact
  par-sheet numbers
- `POST /slots/spins` 🔒 `{amount}` → `201 {spin, balance}`. The stake must be within the
  limits and a multiple of 5 minor units, so it splits evenly over the 5 lines.
  `spin` has `stops`, `grid[reel][row]`, `wins: [{line, symbol, wilds, pay, multiplier, payout}]`
  (`pay` in line bets, `multiplier` in total bets), `totalMultiplier`, `payout`, `nonce`,
  `clientSeed`, `serverSeedHash`, `serverSeed` (null until revealed) and `modelVersion`.
- `GET /slots/spins?limit=20&beforeId=` 🔒 → `{spins, nextBeforeId}`
- `GET /slots/seed` 🔒 → `{serverSeedHash, clientSeed, nonce}` (`nonce` is the next spin's)
- `POST /slots/seed/rotate` 🔒 `{clientSeed?}` → `{revealed: {serverSeed, serverSeedHash, clientSeed, lastNonce}, current}`

**Admin** 🔒 admin only
- `GET /admin/settings` → `{settings: {enabled, minBet, maxBet}}`
- `PATCH /admin/settings` `{enabled?, minBet?, maxBet?}` → `{settings}` (limits must be
  multiples of 5 and `minBet ≤ maxBet`)
- `GET /admin/stats` → `{spins, players, wagered, paidOut, actualRtp, theoreticalRtp, hitRate, biggestWin}`

Errors: `{error: {code, message, details?: [{location, path, message}]}}`, for example
`BET_OUT_OF_RANGE`, `BET_NOT_LINE_MULTIPLE`, `INSUFFICIENT_FUNDS` or `GAME_DISABLED`.

```bash
curl localhost:4280/health
curl localhost:4280/api/v1/slots/model
```

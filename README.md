# Orbit Run

A provably fair 3-reel slot with its own maths model. Its return to player is
**computed exactly**, not estimated: every one of the 32,768 reel positions is evaluated.
Every spin can be re-checked in the browser with the same code the server runs.
Play money only.

![Spinning the reels: a win lands, the payline lights up and the balance settles](docs/media/demo.gif)

<!-- VIDEO: drag docs/media/demo-walkthrough.mp4 into the GitHub editor here to get a playable link -->

## What it does

- **Plays like a real slot.** Animated reels land on the server's result, winning
  paylines light up, and the balance updates in the same request.
- **Publishes its maths.** The full reel strips, paytable and par sheet are public.
  The return to player is an exact fraction: 31,605 / 32,768 = **96.4508%**.
- **Proves every spin.** Players see a hash of the server seed before they spin and can
  choose their own client seed. After the seed is revealed, the History page re-runs each
  spin in the browser and confirms the result.
- **Keeps money exact.** Balances are integer minor units with an append-only ledger,
  and a database constraint makes a negative balance impossible.
- **Gives the operator control.** An admin page switches the game off, sets stake
  limits, and compares the actual RTP with the theoretical one.

## The maths

| | |
|---|---|
| Layout | 3 reels × 3 rows, 5 paylines, wins on different lines add up |
| Symbols | **Black Hole** (wild), Comet, Ringed Planet, Satellite, Moon, Star |
| Feature | Each Black Hole in a winning line **doubles** the win (two Black Holes: ×4) |
| Reels | 32 stops each; reel 3 carries one fewer Comet, so the top pays are harder to complete |
| Return to player | **96.4508%** = 31,605 / 32,768, exact |
| Hit frequency | 40.25% of spins win something; 26.88% win more than the stake |
| Max win | 150× the stake (three Black Holes) |

A doubling wild is expensive: added to an otherwise balanced 96% design, it pushed the return
past 140%. So the reel strips and paytable were tuned from scratch around it, keeping the
three-Black-Hole jackpot as the top prize. The final model is checked three independent ways:

1. **Enumeration:** the analyzer evaluates all 32 × 32 × 32 reel positions.
2. **Closed form:** for a symbol with `cᵢ` stops and `wᵢ` wilds on reel *i*, one line returns
   `pay × (Π(cᵢ + 2wᵢ) − Π 2wᵢ)` over 32,768 positions. A test recomputes the RTP this way and
   requires an exact match.
3. **Simulation:** 200,000 provably fair spins must land within 4 standard errors of the
   exact value.

The full par sheet is in [docs/par-sheet.md](docs/par-sheet.md), generated from code.

## Screenshots

| Play | Fairness |
|---|---|
| ![The machine after a win, with the payline lit and the win breakdown](docs/media/play.png) | ![The fairness page: exact numbers, paytable and the in-browser verifier](docs/media/fairness.png) |

## How it works

```mermaid
flowchart LR
    W["Browser (React)"] -- "POST /slots/spins" --> A["API (Express 5)"]
    A -- "one transaction: lock seed, debit, record, credit" --> D[("PostgreSQL")]
    M["slot-math package"] --- W
    M --- A
```

The browser and the server share one maths package, so the reels, the payout and the
verification all run the same code. A spin is a single request that returns the new
balance; there is no Redis and no websocket because the game does not need them.
Details: [docs/architecture.md](docs/architecture.md).

## Engineering

- **Node 22.9+, Express 5, PostgreSQL** with hand-written SQL migrations; **React 19 and Vite**
  with plain CSS and hand-drawn SVG symbols
- **Validation everywhere (Ajv):** environment at boot, every request, every service input,
  and every response. Responses are whitelists, so an unrevealed server seed cannot leak.
- **Concurrency-safe:** each player's seed row is locked per spin, so parallel spins never
  reuse a nonce or overdraw the wallet
- **Tested:** 18 maths tests, 21 API tests against a real database, and 5 end-to-end tests
  that play the game in headless Chromium

## Run it locally

```bash
npm install
cp .env.example .env      # then create the database: see docs/getting-started.md
npm run db:setup
npm run dev:api           # http://localhost:4280
npm run dev:web           # http://localhost:5280
```

Demo logins: `alice / password123` (player) and `admin / admin12345`.
Setup, Docker, tests and the API reference: [docs/getting-started.md](docs/getting-started.md).

## Status

A complete, tested demo with play money only: no payments, deposits or withdrawals.

## Contact

Built by **Avinash Ojha**. To talk about slot maths, game engineering or iGaming
platforms, reach me on [LinkedIn](https://www.linkedin.com/in/avinash-ojha-13aa12200).

<p align="center">
  <img src="public/brand/wordmark.svg" alt="DripDeep" width="320" />
</p>

<p align="center">
  <b>DripDeep</b> — Conditional dollar-cost averaging on DeepBook, no bot needed.
</p>

<p align="center">
  <a href="https://dripdeep.veithly.workers.dev"><img alt="Live" src="https://img.shields.io/badge/Live-dripdeep.veithly.workers.dev-e879f9?style=for-the-badge"></a>
  <a href="https://dripdeep.veithly.workers.dev/app"><img alt="Open app" src="https://img.shields.io/badge/Open_app-/app-0ea5e9?style=for-the-badge"></a>
  <a href="https://nextjs.org"><img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge"></a>
  <a href="https://sui.io"><img alt="Sui Testnet" src="https://img.shields.io/badge/Sui_Testnet-live-4DA2FF?style=for-the-badge"></a>
  <a href="./LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge"></a>
</p>

<p align="center">
  <img src="docs/screenshots/hero.png" alt="DripDeep hero" width="880" />
</p>

## Why DripDeep

Plain DCA — buying $50 every Friday — is rigid. It buys at every price, including the local top. Modern traders want conditional DCA: "$50 every Friday if SUI dipped 5 % below the 7-day average." Building that today means custodial bots, off-chain schedulers, or sitting on TradingView all day. DripDeep makes the strategy an on-chain object: anyone can ping `try_trigger()`, the rule is enforced in Move, the fill happens on DeepBook.

## What it does

Open the app. Pick the input and output assets — SUI / USDC, SUI / wETH, USDC / DEEP, whatever DeepBook lists. Add one condition: a percentage move below an N-day average. Set the amount. Click Mint Strategy.

A strategy object lands on Sui Testnet. A keeper (or anyone) can call `try_trigger(strategy)` — if the condition holds, the Move call invokes the DeepBook order. If the condition is false, nothing happens. Watch the history feed: every fired and skipped trigger is logged with the on-chain digest.

<p align="center">
  <img src="docs/screenshots/flow.png" alt="DripDeep primary flow" width="880" />
</p>

## Architecture

Next.js 15 + Mysten dApp Kit + DeepBook Move bindings. A `Strategy` shared object holds the conditional rule + asset pair + size. `try_trigger(strategy)` reads the current TWAP from a curated oracle and emits a DeepBook market order if the threshold passes. Full pipeline in [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

## Quick start

```bash
pnpm install
cp .env.example .env.local   # fill SUI_FULLNODE_URL + LLM key (see below)
pnpm dev                     # http://localhost:3150
```

Required env vars:
- `SUI_FULLNODE_URL` — Sui Testnet RPC endpoint (default: `https://fullnode.testnet.sui.io:443`)
- `SUI_DEMO_PRIVATE_KEY` — Ed25519 secret key for the hosted-wallet ("Try instantly") flow. Leave blank to require a connected wallet.
- `STEPFUN_API_KEY` (or `OPENAI_API_KEY`) — reasoning engine key, only required for the AI-driven flows.

Production build + Cloudflare deploy:

```bash
pnpm build
pnpm run deploy   # opennextjs-cloudflare deploy
```

End-to-end smoke test:

```bash
pnpm test:e2e
```

## Tech stack

- **Next.js 15** App Router · React 19 · Tailwind v4 · shadcn/ui base
- **@mysten/dapp-kit-react** for wallet connection + transaction signing
- **@mysten/sui** for PTB construction + RPC
- **OpenNext** for Cloudflare Workers deployment
- **Playwright** for end-to-end test coverage

## License

MIT © veithly

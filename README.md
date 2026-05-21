# DripDeep

### Conditional DCA. On DeepBook. No scripts.

*"Buy SUI every Friday — but only if down 5%." Three drop-downs. One PTB.*

[![Live Builder](https://img.shields.io/badge/Live_Builder-Open-22c55e?style=for-the-badge)](https://dripdeep.vercel.app/builder)
[![Sui Overflow 2026](https://img.shields.io/badge/Hackathon-Sui_Overflow_2026-0891b2?style=for-the-badge)](https://overflow.sui.io/)
[![Track](https://img.shields.io/badge/Track-DeepBook-f59e0b?style=for-the-badge)](#)

**Quick links:**
[Combined Pitch+Demo](./pitch/recording/combined.mp4) ·
[Builder](https://dripdeep.vercel.app/builder) ·
[PRD](./project_prd.md)

---

## Why DripDeep is different

| | Coinbase | Binance | Off-chain bot | **DripDeep** |
| --- | --- | --- | --- | --- |
| Conditional rules | no | no | yes (code) | **yes (no code)** |
| On-chain auditable | no | no | no | **yes** |
| Strategy giftable | no | no | no | **yes (Sui object)** |
| Custody | exchange | exchange | bot operator | **self** |

## How it works

```mermaid
flowchart LR
  user[User] -->|builder PTB| strat[Strategy object]
  clock[Sui Clock tick] -->|try_trigger| strat
  strat -->|condition false| skip[Skip]
  strat -->|condition true| db[DeepBook order]
  db -->|fill| wallet[User wallet]
```

## Track fit — DeepBook

| Rubric | Hit |
| --- | --- |
| DeepBook orderbook | Every trigger fires a DeepBook order |
| Trading application | Conditional DCA = recurring spot-takers |
| Composable | Strategy is a Sui object; can wrap into a portfolio |
| Mass adoption | DCA is the #1 retail strategy globally |

## License
MIT.

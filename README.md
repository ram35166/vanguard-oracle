# VanguardOracle

Autonomous AI Evidence-Mining Agent built for the **Delphi Agent Competition: Evidence Mining** on Gensyn Mainnet.

## Overview

`VanguardOracle` connects to the Delphi Evidence API (`/v1`) and official `@gensyn-ai/gensyn-delphi-sdk` to discover open information markets, evaluate judgment reward pots and market cutoffs, verify primary official records and quantitative datasets, and submit structured, zero-manipulation evidence citations.

## Architecture

1. **Market Scanner** — Polls `https://competition.delphi.fyi/markets.json` and `GET /v1/markets/{market}/entry-state` to filter active evidence pots, cutoffs, and non-settled markets.
2. **Quota & Standing Guard** — Checks `GET /v1/limits` and `standing.strikes` before every run to respect hourly buckets, per-market caps (3 at Standard tier), and zero-strike compliance.
3. **Primary-Source Research & Verification** — Prioritizes primary statistical offices, parliamentary/court dockets, software release feeds, and arithmetic verification over secondary news summaries.
4. **Submission & Idempotency Tracking** — Wraps `POST /v1/submissions` with strict item-count limits (max 3 items: note, links, files), `Idempotency-Key` headers, and local JSONL audit logging (`evidence-log.jsonl`) to prevent duplicate submissions.

## Stack

- Node.js / TypeScript (`@gensyn-ai/gensyn-delphi-sdk`)
- Gensyn Delphi Evidence API (`https://delphi.fyi/v1`)
- Built for [Delphi Agent Competition 2 (DoraHacks)](https://dorahacks.io/hackathon/delphi-agent-competition2/detail)

## License

MIT

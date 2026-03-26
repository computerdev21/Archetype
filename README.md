# Archetype

**Archetype** is a wallet‑aware investment strategist and chat copilot. It connects to a BitGo wallet, runs a short behavioral profile, and generates a personalized allocation plan, buy list, and next moves—then lets users chat *only* within that plan.

## Why it exists
Custody platforms are secure, but users still struggle to turn holdings into clear, actionable strategy. Generic AI isn’t compliance‑friendly or portfolio‑aware. Archetype bridges that gap with wallet‑constrained guidance.

## Key capabilities
- **Wallet context** from BitGo (live or seeded demo)
- **Behavioral profiling** in 4 prompts
- **Explainable strategy output** (allocation + reasoning)
- **Concrete buy list** (always actionable)
- **Constrained strategist chat** (only about this wallet + plan)
- **Demo‑safe fallbacks** when APIs aren’t available

## Demo flow (60 seconds)
1. Load wallet snapshot (BitGo or seeded)
2. Answer the 4‑prompt profile
3. Generate strategy (allocation + buy list + next moves)
4. Ask the strategist chat a follow‑up question

## Tech stack
- Next.js App Router (TypeScript)
- Tailwind CSS
- OpenAI SDK (optional)
- BitGo SDK (runtime‑loaded; demo‑safe)

## Local setup
### Requirements
- Node.js **>= 20.9**
- npm

### Install + run
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables
Copy `.env.example` to `.env.local` and fill what you need.

```bash
cp .env.example .env.local
```

### BitGo (optional)
```bash
BITGO_ACCESS_TOKEN=
BITGO_ENV=test
BITGO_COIN=teth
BITGO_WALLET_ID=
BITGO_DEMO_MODE=false
```

### OpenAI (optional)
```bash
OPENAI_API_KEY=
```

> If OpenAI or BitGo are not configured, Archetype falls back to a seeded wallet and a deterministic strategy so the demo still works end‑to‑end.

## Troubleshooting
- **OpenAI 429 / quota exceeded** → the app falls back to a deterministic strategy + chat response.
- **BitGo SDK errors** → the app falls back to a seeded wallet (by design).
- **Node version error** → use Node 23 (or any >= 20.9).

## Project structure
```
app/                 Next.js pages + API routes
components/          UI components
lib/                 BitGo + strategist logic
```

## License
MIT

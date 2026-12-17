# FreeHit

Ad-free, fast live scores for international cricket. **Every ball. Zero ads.**

See [`BUILD_PLAN.md`](BUILD_PLAN.md) for the full plan.

## Run locally

```bash
cp .env.example .env.local   # then fill in the keys
npm install
npm run dev                  # http://localhost:3000
```

Check the setup at `http://localhost:3000/api/health`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` / `npm run typecheck` | Code checks |
| `npm run format` | Format with Prettier |

## Branches

Work happens on `qa`. `main` is production and only changes through a pull request from `qa`.

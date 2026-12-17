@AGENTS.md

# FreeHit project rules

- The full plan is in `BUILD_PLAN.md`. Keep it updated when a decision changes.
- Git: always work on `qa`. `main` only changes through a pull request from `qa` (main is protected).
- Responsive on every device is mandatory (BUILD_PLAN section 6).
- Three styles only: Floodlights (default), Classic, Pulse. Never add a dark/light toggle.
- Only `lib/providers/*` talks to CricketData.org or Sportmonks. Keys stay in env vars, never in code.

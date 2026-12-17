# FreeHit: Build Plan

> Ad-free, fast, beautiful live cricket. International cricket only (for now).
> Working name: **FreeHit** ("Every ball. Zero ads."). The name can still change.
> Last updated: 17 Dec 2026

Design reference (interactive prototype + plan board):
https://claude.ai/artifact/2KaYBocEx8EvmKKfMAsnmE

---

## 1. Non-negotiables

1. **Fully responsive.** One site that works and looks right on every device and screen: small phones, large phones, tablets (portrait and landscape), laptops, desktops and very large screens. Nothing ships without passing the device matrix in section 6.
2. **No ads. No trackers. Ever.**
3. **No loading spinners on live pages.** Data is in the first paint; updates change in place.
4. **Fast live updates**, especially in T20s (see section 10 for the latency targets).
5. **One layout, three styles.** A style changes the look, never where things are.
6. **Accessible.** 44 px touch targets, keyboard usable, 4.5:1 text contrast, respects "reduce motion".

---

## 2. Scope (v1)

- International men's cricket: Tests, ODIs, T20Is.
- Live scores, ball-by-ball, scorecards, commentary, fixtures, results, series.
- Player stats, rankings and history come from the same two data providers (cached long).
- No accounts or logins. Preferences live on the device.

**Later (not v1):** player pages, ICC rankings page, search results page, push alerts, installable app (PWA), domestic leagues, share-as-image.

---

## 3. The three styles

There is **no dark/light toggle**. The user picks one of three styles.

| | **Floodlights** (default) | **Classic** | **Pulse** |
|---|---|---|---|
| Mood | Black and neon, modern web app | Test-match whites, calm, elegant, like a printed scorebook | Premium and alive, every tap answers back |
| Colours | `#0A0C10` bg · `#12151B` surface · neon lime `#C6F432` | White `#FFFFFF` · black ink `#111111` · grey hairlines. Red `#B3261E` only for LIVE and wickets | `#0B0B10` bg · `#15151D` surface · coral `#FF5B3A` |
| Type | Inter; JetBrains Mono for scores | Source Serif 4 for headings and scores; Inter for text | Unbounded for headings and scores; Manrope for text |
| Corners | 20 px cards, pill chips | 8 px cards, 6 px chips | 26 px cards, full pills |
| Teams | Round badge in jersey colour | Team name in **black**; jersey colour only as a thin 4 px stripe | Round badge in jersey colour |
| Ball chips | Circles: 4 blue, 6 orange, W red | White squares, black numbers; 6 has a double line; W in red | Circles: 4 sky, 6 amber, W rose |
| Nav (phone/tablet) | Full-width bar **attached** to the bottom; active tab lime | Full-width bar **attached** to the bottom; active tab bold black | **Floating rounded pill**, detached, 18 px above the bottom; active tab springs open in coral |
| Match tabs | 3 px lime underline slides (200 ms) | 2 px black underline, instant | Coral pill slides behind the tab with a spring |
| Screen entry | Fade 300 ms | Instant | Sections rise 16 px, staggered 50 ms |
| Score change | Number glows lime (800 ms) | Changes in place | Number pops 1.3× and springs back |
| 4 / 6 / wicket | Small toast: "FOUR · G Maxwell" | Nothing pops; shown in status and commentary | Screen flash + giant word; six = spark burst; wicket = screen shake |
| Tap feedback | Colour change | None | Press to 95%, spring back; bells ring; chips pop |
| Motion code | CSS only | None | Motion library, loaded only when Pulse is picked |

### Style switching
- **Style button** at the top right: current style's dot plus a small arrow.
- Tap opens a **small popup** listing Floodlights, Classic and Pulse with a tick on the current one.
- Picking a style plays a **colour sweep**: the new style's accent, then its background, grows as a circle from the button; its name shows for a beat; then the new look fades in (about 0.9 s total).
- **Laptop/desktop:** hovering (or keyboard focus on) the button shows a tooltip, "Style: Floodlights".
- The choice is saved in a **cookie** (`fh-style`) so the server renders the right style on first paint with no flash. No cookie means Floodlights.
- With "reduce motion" on: the switch is instant and a short toast confirms it.

### Motion rules (all styles)
- Motion never moves the layout. It only scales, fades, slides in place or overlays.
- Big-moment effects play only in the match centre. Home shows a small last-ball badge.
- Effects clear after 1.5 s and never block a tap.
- "Reduce motion" on: every style behaves like Classic and automatic live updates pause.

### Team colours (`lib/teams.ts`)
Each team stores its jersey colour, its text-on-jersey colour, and readable ink colours for light and dark backgrounds (checked at 4.5:1). Covers IND, AUS, ENG, SA, NZ, PAK, WI, SL, AFG, BAN, plus IRE, ZIM, NED, SCO and others as needed.

---

## 4. Layout skeleton (same in every style)

1. **Top bar (60 px, sticky).** Logo on main screens; Back + match name ("AUS v IND · 3rd ODI") inside a match. Style button on the right.
2. **Search and filters.** Search bar; format chips (All, Live, Tests, ODIs, T20Is) that scroll sideways and never wrap.
3. **Hero card.** The most important live match: teams, score, overs, chase equation, this over, win probability. Tap opens the match centre.
4. **Sections.** Starting soon (one-tap reminders), Results (spoiler-safe). Same card shell in every style.
5. **Navigation.** Home · Fixtures · Series · You. Its shape depends on the style and the screen size (section 6).
6. **Overlays.** Style popup, colour sweep, big-moment effects, toasts.

---

## 5. Screens and features

### Home `/`
- Search bar (results page later)
- Format filters
- **Live now:** hero card that updates itself, with score, overs, status, this over (6 slots), last-ball badge, win probability bar in team colours
- **Starting soon:** start time in your time zone, Remind toggle
- **Results:** hidden behind "Tap to reveal" when spoiler mode is on

### Match centre `/match/[id]`
- **Score hero (shared by all tabs):** batting team, big score, overs, other innings, status ("Australia need 47 from 34 balls"), run rate, required rate, target
- **Live tab:** this over (tap a ball to read its commentary); batters with strike marker and strike rate; current bowler's figures; partnership; last wicket; win probability; run comparison chart
- **Scorecard tab:** innings switch; batting (dismissal, R, B, 4s, 6s, SR); extras; total; yet to bat or did not bat; fall of wickets; bowling (O, M, R, W, Econ)
- **Commentary tab:** filters All / 4s & 6s / Wickets; newest ball slides in at the top
- **Info tab:** series, match, venue, toss, start time in local and your time, both playing XIs

### Fixtures `/fixtures?date=YYYY-MM-DD`
- Day strip (6 days, today in the middle)
- Matches for the chosen day, all times in your time zone
- Live rows open the match centre; results are spoiler-safe; an empty-day message

### Series `/series` and `/series/[id]`
- Every current international series
- Progress bar: one segment per match, filled in the winner's jersey colour (black in Classic)
- Status line ("India lead 1-0"); tap to expand the match list

### You `/you`
- Style picker (three cards)
- Teams you follow (jersey-colour chips)
- Alerts: wickets, 50s and 100s, match start, results, close finishes (saved now, delivered when push alerts ship)
- Spoiler mode
- "No ads. No trackers. Ever."

---

## 6. Responsive design (mandatory)

### Breakpoints
| Name | Width | Devices |
|---|---|---|
| `xs` | 320–479 px | Small phones (iPhone SE, small Android) |
| `sm` | 480–767 px | Large phones, phones in landscape |
| `md` | 768–1023 px | Tablets (portrait), small laptops at large zoom |
| `lg` | 1024–1279 px | Tablets (landscape), laptops |
| `xl` | 1280–1535 px | Desktops |
| `2xl` | ≥ 1536 px | Large screens. Content max width 1440 px, centred |

### Layout per size
| Area | Phone (`xs`/`sm`) | Tablet (`md`) | Laptop/desktop (`lg`+) |
|---|---|---|---|
| Navigation | Bottom bar (Pulse: floating pill) | Bottom bar (Pulse: floating pill) | Moves into the top bar as links. Floodlights/Classic: plain links with an underline. Pulse: a floating rounded pill centred in the top bar |
| Home | One column | Live cards 2-up; lists below | Live cards grid (2–3 up) on the left; Starting soon + Results in a right column |
| Match centre | One column; tabs at the top of the content | Score hero full width; Live tab in 2 columns (this over + batters / win bar + chart) | 3 columns at `xl`: today's matches list · match (hero + tabs) · live commentary always visible. 2 columns at `lg` |
| Fixtures | Day strip + list | Day strip + 2-column list | Week view: day strip + list, with a series filter on the side |
| Series | Stacked cards | 2-up grid | 3-up grid; expanded series opens beside the list |
| You | Stacked cards | 2-column | 2-column, max 960 px wide |
| Style popup | Anchored under the button | Same | Same, plus hover tooltip |

### Rules
- Fluid type with `clamp()`; scores scale with the screen and never wrap.
- Wide tables (scorecard) scroll sideways inside their card on small screens; nothing scrolls the whole page sideways.
- Touch targets ≥ 44 px everywhere, including on desktop.
- Anything that works on hover also works on tap and keyboard focus.
- Safe areas respected (notches, home indicator): `env(safe-area-inset-*)`.
- Phones in landscape: the nav stays reachable and the score hero compresses to one line.
- Works at 200% browser zoom.

### Device test matrix (must pass before each stage is "done")
- Widths: 320, 375, 390, 412, 768, 820, 1024, 1280, 1440, 1920, 2560
- Portrait and landscape for phones and tablets
- Browsers: Safari (iOS + macOS), Chrome (Android + desktop), Firefox, Samsung Internet, Edge
- All three styles at every width

---

## 7. Routes

### Pages (Next.js App Router)
| Route | Page | Rendering |
|---|---|---|
| `/` | Home | Server-rendered from cache; browser refreshes every 15 s |
| `/match/[id]` | Match centre, Live tab | Server-rendered; refreshes every 5–10 s (section 10) |
| `/match/[id]/scorecard` | Scorecard tab | Refreshes every 30 s while live |
| `/match/[id]/commentary` | Commentary tab (`?filter=boundaries\|wickets`) | Fetches only new balls (`?after=44.2`) |
| `/match/[id]/info` | Info tab | Cached 1 h |
| `/fixtures` | Fixtures (`?date=`) | Cached, rebuilt every 10 min |
| `/series` | All current series | Rebuilt every 10 min |
| `/series/[id]` | One series | Rebuilt every 10 min |
| `/you` | Preferences | Browser only |
| *Later:* `/teams/[code]`, `/players/[id]`, `/search`, `/rankings` | | |

Every match tab is a real URL, so a shared link opens that exact tab.

### API routes (the only code that talks to data providers)
```
GET /api/live                          all live matches, summary          cache 5–20 s
GET /api/match/[id]                    score, this over, batters, bowler  cache 5–20 s
GET /api/match/[id]/scorecard                                             cache 30 s
GET /api/match/[id]/commentary?after=                                     cache 5–20 s
GET /api/fixtures?date=                                                   cache 10 min
GET /api/series      /api/series/[id]                                     cache 1 h
GET /api/players/[id]  (later)                                            cache 24 h
```

---

## 8. File structure

```
freehit/
├─ app/
│  ├─ layout.tsx                  reads fh-style cookie → <html data-style>, fonts, TopBar, Nav
│  ├─ page.tsx                    Home
│  ├─ loading.tsx  error.tsx  not-found.tsx
│  ├─ match/[id]/
│  │  ├─ layout.tsx               ScoreHero + MatchTabs (shared by all tabs)
│  │  ├─ page.tsx                 Live
│  │  ├─ scorecard/page.tsx
│  │  ├─ commentary/page.tsx
│  │  └─ info/page.tsx
│  ├─ fixtures/page.tsx
│  ├─ series/page.tsx
│  ├─ series/[id]/page.tsx
│  ├─ you/page.tsx
│  ├─ api/…                       routes from section 7
│  └─ manifest.ts                 (later: installable app)
├─ components/
│  ├─ shell/     TopBar  StyleButton  StyleMenu  StyleSweep  BottomNav  TopNav
│  ├─ match/     ScoreHero  MatchTabs  ThisOver  BallChip  Batters  WinProbability
│  │             RunChart  BattingTable  BowlingTable  FallOfWickets  CommentaryFeed  BigMomentFx
│  ├─ cards/     LiveCard  MatchRow  ResultRow  SeriesCard
│  └─ ui/        Card  Chip  Toggle  TeamMark  Popover  Tooltip
├─ styles/
│  ├─ globals.css
│  └─ tokens.css                  [data-style="floodlights" | "classic" | "pulse"] variables
├─ motion/
│  ├─ profiles.ts                 per style: entry, press, score, event (Classic = none)
│  └─ pulse/                      Motion-library effects, lazy-loaded for Pulse only
├─ lib/
│  ├─ model.ts                    our own types: Match, Innings, Ball, Team, Series, Player
│  ├─ providers/
│  │  ├─ cricketdata.ts           CricketData.org adapter → model.ts
│  │  ├─ sportmonks.ts            Sportmonks adapter → model.ts
│  │  └─ index.ts                 picks provider by format; fails over on error or quota
│  ├─ cache.ts                    in-memory → Upstash → provider, with a refresh lock
│  ├─ quota.ts                    daily/hourly call counters per provider
│  ├─ teams.ts                    jersey colours + readable inks
│  ├─ winprob.ts
│  ├─ time.ts                     "your time" formatting
│  └─ prefs.ts                    follows, alerts, spoiler (localStorage)
├─ hooks/        useLiveMatch.ts  useStyle.ts  usePrefs.ts  useVisibility.ts
├─ tests/        adapter tests with recorded provider responses
├─ BUILD_PLAN.md                  this file
└─ .env.local                     (never committed)
```

---

## 9. Data providers

Only two providers: **CricketData.org** and **Sportmonks**. No scraping, no other sources.

| Need | Provider |
|---|---|
| T20I live + ball-by-ball | **Sportmonks** first (free plan includes T20 Internationals), CricketData as fallback |
| Test and ODI live + ball-by-ball | **CricketData** first, Sportmonks (paid plan) as fallback if we upgrade |
| Fixtures, results, series | CricketData (+ Sportmonks for T20Is) |
| Scorecards of past matches | Both |
| Player profiles and career stats | Both (Sportmonks on paid plans); cached 24 h+ |
| ICC team rankings | Sportmonks |
| Squads, venues | Both |

### Plans
- **CricketData.org:** free 100 calls/day (development). Paid: $5.99/mo (2,000/day), **$12.99/mo (10,000/day, recommended for launch)**, $29.99/mo (100,000/day), $64.99/mo (unlimited).
- **Sportmonks:** free plan (T20Is + Big Bash + South Africa's domestic T20, 180 calls/hour per endpoint). Major ~€29/mo, World ~€69–75/mo (2,000 calls/hour per endpoint, ball-by-ball). Check which Test and ODI series each plan covers before upgrading.

### Measured on the free plans (Dec 2026)
- **CricketData free:** `cricScore` = 1 hit and returns every match worldwide (≈260 rows, incl. women's, A-team and domestic, which we filter out). `match_scorecard` = **10 hits**. `series_info` ≈ 1–2 hits. **Ball-by-ball (`match_bbb`) is not on the free plan.** The scorecard has no fall of wickets, no extras breakdown and no current bowler. `matchType` is sometimes empty or wrong (50-over World Cup Qualifier matches tagged `t20`), so the format is inferred from overs bowled.
- **Sportmonks free:** T20Is with full ball-by-ball, line-ups, extras, fall of wickets, toss and umpires. Rate limit is per endpoint per hour, so it is comfortable.
- **What users see today:** T20Is get the full experience (this over, batters, bowler, run chart, commentary). Tests and ODIs from CricketData get the score, status, scorecard and XI, with no ball-by-ball, and the score refreshes about every 30 min on the free plan. **For launch:** CricketData $12.99 (10,000/day) gives ~30 s Test/ODI scores and frequent scorecards, but still no commentary unless its plan includes ball-by-ball. Sportmonks Major/World adds Test/ODI ball-by-ball (check coverage first).
- **Free-plan budget rules in code:** list refresh every 30 min (48 hits/day); scorecards may only spend while usage is under 60% of the daily cap; the last good copy is served when the cap is reached. Set `CRICKETDATA_PLAN=paid` to tighten intervals.

### Adapter rules
- Only `lib/providers/*` knows provider formats. Everything else uses `lib/model.ts`.
- Choose the provider by format, then fall back on errors, timeouts (2 s) or an exhausted quota.
- Where the provider allows it, one call fetches all live matches at once.

---

## 10. Speed, caching and latency

### How data flows
```
Provider ──(our server checks every R s)──► Upstash Redis ──► Vercel CDN (cached C s) ──► browser (checks every P s)
```
- A request first checks the server's **in-memory copy** (about 2 s), then **Redis**. Only if the data is older than R does **one** request take a short Redis lock and call the provider; everyone else keeps getting cached data.
- Number of users never changes the number of provider calls.

### Latency targets (our added delay on top of the provider's own)
| Setup | Average / worst | Cost |
|---|---|---|
| T20I on Sportmonks free (R = 20 s) | ~13 s / 27 s | $0 |
| CricketData $12.99 (R = 10 s), P = 5 s, C = 2 s | **~8 s / 17 s** (launch target) | $12.99/mo |
| Sportmonks €29 or CricketData $29.99 (R = 3 s), P = 3 s, C = 1 s | ~3.5 s / 7 s | ~$30/mo |

The provider's own delay is measured during the first live match, by comparing against TV. For reference, TV is about 5–10 s behind the ground and online streams about 20–40 s.

### No-loading UX rules
- Live pages are server-rendered with data, so there is never a spinner on first paint.
- Old data stays on screen until new data arrives (TanStack Query keeps the previous data).
- The score hero and tab bar stay mounted; Scorecard and Commentary download quietly in the background while you're on Live.
- Commentary fetches only new balls. Each live update is about 2 KB.
- Updates pause when the browser tab is hidden and refresh the moment it's visible again.
- "Updated 3s ago" label; "Reconnecting…" only after 30 s without fresh data.
- Skeletons only for a cold, uncached page (rare).

### Smart polling
- Match page: P = 5 s during play; 30 s at innings breaks, drinks, rain, stumps; stops at the result.
- Home: 15 s. Fixtures/series: no polling.

---

## 11. Hosting and free-tier limits

**Vercel Hobby (free), per month:** 1,000,000 CDN requests · 100 GB Fast Data Transfer · 10 GB Fast Origin Transfer · 1,000,000 function invocations · 4 CPU-hours · 360 GB-hours memory · cron once a day only · 300 s max function time.

**Upstash Redis free:** 500,000 commands/month · 256 MB · 10 GB bandwidth.

| Limit | What it means for us |
|---|---|
| **CDN requests (1M)** | **The first limit we'll hit.** At P = 5 s a viewer makes 720 requests an hour, so ~1,400 viewer-hours a month (about 400 people watching a full T20 once). At P = 10 s, ~2,800 |
| Data transfer (100 GB) | ~600,000 page loads. Not the limit |
| Function invocations (1M) | ~350k in a busy month. Fine |
| CPU (4 h) | ~2 h. Fine |
| Upstash (500k) | ~200k with the in-memory layer. Fine |

**Catches:** going over a Hobby limit **pauses the site** (503 errors) until 30 days pass or you upgrade, and Hobby is meant for personal, non-commercial use.
**Plan:** Hobby while building and testing with friends → **Vercel Pro ($20/mo)** before sharing publicly (higher limits, billed overage instead of a pause, spending cap).

### Monthly cost
- Building: **$0**
- Public launch: Vercel Pro $20 + CricketData $12.99 (+ Sportmonks €29 for ~3 s T20 updates) ≈ **$33–65/mo**

---

## 12. Tech stack (final)

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Package manager | pnpm |
| Styling | Tailwind CSS + `styles/tokens.css` (three styles via `data-style`) |
| Accessible primitives | Radix (popover, tooltip, dialog, tabs) |
| Animation | CSS (Floodlights); Motion library lazy-loaded (Pulse only); none (Classic) |
| Live data in browser | TanStack Query |
| Charts | Hand-written SVG (run chart, win bar) |
| Cache | Upstash Redis (`@upstash/redis`) + in-memory layer |
| Data | CricketData.org + Sportmonks |
| Hosting | Vercel (Hobby → Pro at launch); site on a `*.vercel.app` address |
| Quality | ESLint, Prettier, Vitest (adapter tests), Playwright (responsive screenshots across the device matrix) |
| Analytics | None at launch; Vercel Speed Insights for performance only |

---

## 13. Accounts and keys

| # | Account | Why | Key / setting |
|---|---|---|---|
| 1 | **GitHub** (if you don't have one) | Code lives here; Vercel deploys from it | — |
| 2 | **Vercel** (sign in with GitHub) | Hosting | — |
| 3 | **CricketData.org** | Live data, Tests/ODIs | `CRICKETDATA_API_KEY` |
| 4 | **Sportmonks** | T20Is, rankings, stats | `SPORTMONKS_API_TOKEN` |
| — | **Upstash Redis**, added from inside Vercel (Storage → Marketplace → Upstash); no separate signup | Cache | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (added automatically; Vercel may name them `KV_REST_API_*`, we map either) |

Keys live in `.env.local` (local) and Vercel → Project → Settings → Environment Variables (live). Never in the code or in Git.

---

## 14. Implementation stages

Each stage ends with something you can open and use, and must pass the device matrix (section 6) in all three styles before moving on.

### Stage 0: Foundations
- Create the Next.js + TypeScript project, Tailwind, ESLint/Prettier, Vitest.
- Push to GitHub, connect to Vercel, add Upstash from the Vercel dashboard, add the API keys.
- **Done when:** a placeholder page is live on `*.vercel.app` and a test API route can read and write Redis.

### Stage 1: Design system and app shell (mock data)
- `tokens.css` for Floodlights / Classic / Pulse; fonts; `teams.ts`.
- Top bar, Style button + popup + colour sweep + desktop tooltip, cookie persistence (no flash).
- Navigation in all its forms: attached bottom bar, Pulse floating pill, desktop top-bar links.
- Responsive page grids for every screen at every breakpoint, filled with **mock data**.
- Base components: Card, Chip, Toggle, TeamMark, BallChip.
- **Done when:** every screen can be clicked through with mock data, in all three styles, at every width in the matrix.

### Stage 2: Data layer
- `model.ts` types; CricketData and Sportmonks adapters; provider picker with fallback.
- `cache.ts` (memory → Redis → provider with lock), `quota.ts`.
- API routes from section 7.
- Adapter tests against recorded real responses.
- **Done when:** `/api/live`, `/api/match/[id]`, `/api/fixtures` and `/api/series` return real, normalised data, and switching provider needs no change outside `lib/providers`.

### Stage 3: Home and match centre Live (real data)
- Home with live cards, starting soon, results; polling with no spinners.
- Match centre score hero + Live tab (this over, batters, bowler, partnership, win probability, run chart).
- Smart polling and pausing hidden tabs; "Updated Xs ago".
- **Done when:** during a real live match, updates arrive within the latency target, and nothing blanks or spins.

### Stage 4: Scorecard, Commentary, Info
- Scorecard (both innings, fall of wickets, bowling); commentary with filters and new-balls-only fetching; Info with XIs.
- Background prefetching of tabs; instant tab switching.
- **Done when:** switching tabs is instant and a shared tab link opens that tab.

### Stage 5: Fixtures, Series, You
- Fixtures with the day strip and your-time-zone times; series list and series pages.
- You: style picker, follow teams, alert preferences, spoiler mode (applied across Home and Fixtures).
- **Done when:** spoiler mode hides every result until tapped and followed teams are remembered.

### Stage 6: Motion
- Floodlights: fades, sliding underline, score glow, last-ball toast.
- Pulse: staggered entry, spring presses, score pop, flash/sparks/shake, ringing bell, spring nav; lazy-loaded.
- Classic: confirm zero motion.
- Reduce-motion behaviour for all three.
- **Done when:** Pulse feels alive on a mid-range Android phone with no dropped frames, and reduce-motion turns everything off.

### Stage 7: Hardening
- Error states (provider down, match not found, rain delay, abandoned match, super over, follow-on, DLS targets).
- Accessibility pass (keyboard, screen reader labels, contrast in all three styles).
- Performance budget: first load JS under 150 KB on phones (Pulse effects excluded), Lighthouse ≥ 90 on mobile.
- SEO basics: page titles, descriptions, share previews (Open Graph) per match.
- Automated responsive screenshots (Playwright) across the device matrix and all three styles.
- **Done when:** the full matrix passes and a provider outage only shows a "Reconnecting…" notice.

### Stage 8: Launch
- Upgrade to Vercel Pro and the CricketData $12.99 plan (and Sportmonks if needed); set spending caps.
- Measure real provider delay during a live match; tune R, P and C.
- Share with first users.
- **Done when:** the site is public, stable through a full live match day, and the costs match section 11.

### After launch (backlog)
Player pages · ICC rankings page · search results · push alerts for followed teams · installable app (PWA) · share score as image · domestic leagues.

---

## 15. Progress

| Stage | Status |
|---|---|
| 0 · Foundations | Code done (PR #1). Waiting on Vercel import + Upstash + API keys |
| 1 · Design system and shell | Done with sample data. Passes the device matrix: 12 widths (320–2560) × 10 pages × 3 styles, no overflow, no console errors |
| 2 · Data layer | Done. CricketData + Sportmonks connectors, merged list (T20Is from Sportmonks, duplicates dropped), memory → Redis cache with one-refresher lock and serve-last-copy on failure, call budgets, `/api/home` and `/api/match/[id]`. 17 tests run on saved real responses (`tests/fixtures`, recorded with `scripts/record.mjs`; no API calls in tests). `DATA_SOURCE=mock` runs the site on sample data |
| 3 · Home + Live (real data) | Done. Pages pre-render their shell and stream data in; the home feed and match centre poll while the tab is visible (live match every 10 s, home every 15 s) and keep the last data on screen while refreshing, so no spinners. "Updated Ns ago" label; estimated win probability for limited-overs chases |
| 4 · Scorecard, Commentary, Info | Done. All tabs share one live copy of the match, so switching tabs needs no new request. Clear messages where the provider has no data (e.g. no commentary for CricketData matches). Device matrix passed again: 360 page views, no overflow, no console errors |

Decided during Stage 1: on laptops/desktops (≥ 1024 px) navigation sits in the top bar (Pulse keeps its pill shape there); the bottom bar is for phones and tablets.

## 16. Open decisions
- Final name (FreeHit is the working name).
- Whether to pay for Sportmonks (~€29) at launch for ~3 s T20 updates, or start on its free plan.
- Test/ODI commentary needs a paid plan (CricketData ball-by-ball or Sportmonks Major/World). Decide before launch.
- Exact Test/ODI coverage of Sportmonks Major vs World (check before any upgrade).

# ClutchLens Coach

**Deterministic VALORANT Mid-Round Default-to-Execute Rotation, Trade-Spacing & 1vX Clutch Isolation Assistant Coach**  
*Built for Cloud9 x JetBrains: Sky's The Limit 2026 — Category 1: Comprehensive Assistant Coach (VALORANT) + JetBrains AI Bonus*

- **Live Demo (GitHub Pages):** https://cocvn157.github.io/clutchlens-coach/
- **HD Demo Video (1280x720, 30fps H.264):** https://cdn.jsdelivr.net/gh/cocvn157/clutchlens-coach@media/clutchlens-coach-demo.mp4
- **Repository:** https://github.com/cocvn157/clutchlens-coach

![ClutchLens Coach Daylight Film-Room Interface](demo/screenshot.png)

## What ClutchLens Coach Solves

High-level VALORANT rounds are frequently won or lost in the 60-second **mid-round window (`1:25 -> 0:25`)** — before the spike ever touches the ground. Coaches and IGLs need concrete, replay-verifiable answers to four recurring tactical breakdowns:

1. **Trade-Window Discipline (`<= 2.2s` & `< 14.0m`):** Separating true buddy-tethered refrags from untradeable dry-peeks (`> 3.5s` arrival gap).
2. **1vX & Crossfire Angle Isolation:** Quantifying how many alive defenders hold simultaneous unobstructed line-of-sight (via exact 2D ray-segment wall intersection and smoke-sphere occlusion) versus clean sequential 1v1 slices.
3. **Info-to-Rotate Trigger Latency:** Measuring seconds lost between first sound/utility contact and team-wide rotation commit.
4. **Anti-Eco Close-Angle Discipline:** Flagging rifle-vs-SMG/Shotgun (`Stinger`, `Spectre`, `Shorty`) range violations inside `< 12.0m` versus safe `>= 15.0m` rifle spacing.

## Key Capabilities

- **4 Competitive VALORANT Match Scenarios (GRID Telemetry v2):**
  - **Ascent · Round 9 (`ATK 4v4 · Mid-Market Split`):** Catwalk dry-peek timing vs Omen Market smoke + `10.4m` (`<= 2.2s`) refrag tether and `2.0s` Killjoy rotation.
  - **Lotus · Round 14 (`ATK 4v4 · A-Rubble Crunch`):** Solo swing into Stairs + A-Door crossfire vs Viper Poison Cloud occlusion + synced Fade Haunt double-swing.
  - **Bind · Round 4 (`ATK 4v4 · Hookah Anti-Eco Trap`):** Full-buy rifles walking `< 7m` into a Shorty/Stinger stack vs `17.3m` B-Long rifle spacing.
  - **Haven · Round 21 (`ATK 1v3 · C-Long Isolation Clutch`):** Wide dry-swing exposing 3 simultaneous defender sightlines vs Garage smoke + left-wall geometry isolating sequential `1 -> 1 -> 1` duels.
- **Interactive SVG Top-Down Tactical Map & Sightline Cone Replay:** Displays architectural map walls, live defender FOV cones, smoke-occluded rays, dual counterfactual ghost paths, live agent LOS roster, and calibrated trade-window tether badges (`9.0m · 1.7s`).
- **Counterfactual Mode + Live What-If Sliders:** Toggle `Actual match` vs `Coach optimal spacing` and live-tune Support Spacing (`6–22m`), Rotation Trigger Delay (`1–9s`), and Flash/Smoke Sync Offset (`-3s to +3s`) across the full 61-tick (`1:25 -> 0:25`) timeline.
- **Exact 5-Factor Basis-Point Attribution:** Conserves `sum(factors.deltaBps) === rawDeltaBps` with `0 bps` drift across all 61 ticks, sealed with a deterministic FNV-1a replay digest.
- **GRID-Schema Adapter & Coaching Exports:** Validate or download `grid.valorant.telemetry.v2` match feeds, play spoken Web Speech IGL audio briefs, and export deterministic Markdown dossiers & `clutchlens.dossier.v1` JSON reports.

## JetBrains AI & Junie Integration

- **`.junie/guidelines.md`:** Codifies architecture boundaries, typed mid-round geometry and conservation invariants, counterfactual monotonicity contracts, and mandatory verification commands for JetBrains Junie autonomous tasks.
- **`.idea/` Project & Run Configurations:** Ready-to-run WebStorm / IntelliJ IDEA module definition (`clutchlens-coach.iml`, `modules.xml`, `vcs.xml`) and shared run configurations (`Dev Server`, `Vitest Suite`, `Typecheck`).

## Quick Start

```bash
npm install
npm run test       # 75 deterministic unit, geometry, GRID & monotonicity tests (Vitest)
npm run typecheck  # Strict TypeScript check (0 errors)
npm run build      # Production bundle -> dist/
npm run dev        # Local development server
```

## Architecture

```text
├── .idea/                     # JetBrains WebStorm / IDEA module & run configurations
├── .junie/guidelines.md       # JetBrains Junie typed invariants & verification rules
├── src/
│   ├── engine/
│   │   ├── types.ts           # Strict GRID v2, geometry, attribution & export types
│   │   ├── matchData.ts       # 4 competitive VALORANT scenarios in GRID v2 schema
│   │   ├── gridAdapter.ts     # Schema validator, parser & serializer
│   │   ├── clutchLensEngine.ts# Ray-segment LOS, smoke occlusion, 5-factor bps solver
│   │   └── exportBuilder.ts   # Markdown brief, JSON dossier & Web Speech callouts
│   ├── components/            # Daylight Film-Room UI (SVG Map, Scrubber, Waterfall, Chart)
│   └── __tests__/             # 75 Vitest unit, geometry, GRID & counterfactual tests
└── demo/screenshot.png        # Verified 1280x720 desktop capture
```

## License

MIT — see [LICENSE](LICENSE).

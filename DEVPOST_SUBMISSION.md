# Devpost Submission — ClutchLens Coach

## Project Title
**ClutchLens Coach**

## Tagline
Deterministic VALORANT mid-round rotation, trade-spacing, and 1vX clutch angle-isolation assistant coach with GRID telemetry replay.

## Category & Bonus Track
- **Primary Category:** Category 1 — Comprehensive Assistant Coach (VALORANT)
- **Bonus Track:** JetBrains AI Bonus (`$1,000`) — Built with `.junie/guidelines.md` typed invariants and shared `.idea/` JetBrains WebStorm / IntelliJ IDEA run configurations.

## Links
- **Live Interactive Demo:** https://cocvn157.github.io/clutchlens-coach/
- **GitHub Repository:** https://github.com/cocvn157/clutchlens-coach
- **HD Demo Video (1280x720, 30fps H.264):** https://cdn.jsdelivr.net/gh/cocvn157/clutchlens-coach@media/clutchlens-coach-demo.mp4

## Inspiration
Between the opening barrier drop and the final post-plant retake lies the most decisive minute of competitive VALORANT: the **mid-round default-to-execute window (`1:25 -> 0:25`)** and high-leverage **1vX clutches**. Reviewing VODs manually makes it difficult for coaches and IGLs to quantify *exactly* how many tenths of a second a dry-peek missed the `<= 2.2s` refrag window, how many simultaneous enemy angles saw an entry player before a smoke popped, or how close full-buy rifles strayed to an eco Shorty/Stinger stack.

**ClutchLens Coach** turns GRID-compatible match telemetry into a deterministic daylight film-room workbench where coaches can isolate micro-mistakes, test counterfactual spacing and timing adjustments live, and export verifiable IGL dossiers in seconds.

## What It Does
1. **Top-Down Tactical SVG & Sightline Cone Replay (`1:25 -> 0:25`):**
   - Renders 4 distinct competitive VALORANT scenarios (**Ascent Mid-Market Split**, **Lotus A-Rubble Crunch**, **Bind Hookah Anti-Eco Trap**, and **Haven C-Long 1v3 Isolation Clutch**).
   - Evaluates live 2D ray-segment wall intersections and active smoke-sphere occlusion to classify every defender sightline (`Crossfire`, `1v1 LOS`, `Smoked`, `Blocked`).
   - Draws live calibrated **Trade-Window Tether** pills (`9.0m · 1.7s`) between the focus entry player and nearest support buddy, color-coding `<= 2.2s` tradeable discipline against `> 3.5s` untradeable dry-peeks.
2. **Counterfactual Spacing & Timing Engine:**
   - Toggles instantly between **Actual match** and **Coach optimal spacing**, overlaid with dual ghost trajectories and exact `+bps` win-probability uplift.
   - Provides interactive **What-If sliders** for Support Buddy Spacing (`6–22m`), Rotation Trigger Delay (`1–9s`), and Flash/Smoke Timing Sync (`-3s to +3s`), re-solving the 61-tick timeline in real time.
3. **Exact 5-Factor Micro-Mistake Attribution:**
   - Decomposes every second of the round into 5 exhaustive factors (`Trade-window spacing`, `1vX & crossfire isolation`, `Rotation trigger latency`, `Anti-eco close-angle risk`, `Flash & smoke timing sync`) with strict basis-point conservation (`drift === 0 bps`) and deterministic FNV-1a replay hashes.
4. **GRID Telemetry Inspector, Audio Callouts & Exports:**
   - Validates and inspects `grid.valorant.telemetry.v2` match JSON live in the browser.
   - Generates spoken Web Speech API IGL coaching briefs and downloadable Markdown + `clutchlens.dossier.v1` JSON reports.

## How We Built It
- **Deterministic Engine (`src/engine/`):** Pure runtime-agnostic TypeScript with zero `Math.random()`, zero `Date.now()`, and zero DOM dependencies. Implements exact 2D segment-segment wall intersection, point-to-segment smoke sphere occlusion, FOV vision cone checks, piecewise-linear path interpolation, and integer basis-point conservation.
- **Daylight Film-Room Frontend (`src/components/`):** React 19, TypeScript 5.8, Vite 7, Tailwind CSS v4, bundled `IBM Plex Sans` + `IBM Plex Mono` (`tabular-nums`), and `lucide-react` icons.
- **JetBrains AI & Junie Workflow (`.junie/` + `.idea/`):** Authored `.junie/guidelines.md` specifying typed tactical geometry invariants, basis-point conservation rules, monotonicity guarantees, and verification contracts alongside shareable JetBrains IDE run configurations (`Dev Server`, `Vitest Suite`, `Typecheck`).

## Verification & Quality Benchmarks
- **Unit & Invariant Tests:** `75 / 75` passing Vitest tests (`src/__tests__/`) covering ray-segment geometry, smoke occlusion, trade-window classification, anti-eco range physics, Haven 1v3 isolation, GRID v2 schema parsing, counterfactual uplift, and slider monotonicity across all 4 maps.
- **Static Typing & Build:** `tsc --noEmit` (`0` errors) and clean `vite build` output.
- **Headless Chrome QA:** Verified at `1280x720` desktop and `390x844` mobile with `0` console errors, `0` page errors, and `0px` horizontal overflow.

## Challenges & What's Next
- Ensuring our SVG visual sightlines and defender roster statuses stayed 100% unified with the exact same 2D wall/smoke intersection geometry used by the basis-point attribution solver — eliminating any divergence between visuals and math.
- Next steps include streaming live GRID Series State WebSocket feeds directly into `parseGridMatchFeed()`, supporting full 13-round half-match aggregation, and adding multi-agent utility line-up library overlays.

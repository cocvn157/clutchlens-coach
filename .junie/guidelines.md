# ClutchLens Coach — JetBrains AI (Junie) Engineering Guidelines

This specification defines the deterministic VALORANT mid-round default-to-execute invariants, trade-spacing geometry contracts, 1vX clutch angle-isolation rules, GRID-compatible telemetry parsing guarantees, and Daylight Broadcast Analysis UI craft standards for **ClutchLens Coach** (Cloud9 x JetBrains: Sky's The Limit 2026 — Category 1: Comprehensive Assistant Coach, VALORANT).

## 1. Architecture Boundaries
- `src/engine/` — Pure, runtime-agnostic TypeScript analytics engine (`types.ts`, `matchData.ts`, `gridAdapter.ts`, `clutchLensEngine.ts`, `exportBuilder.ts`).
  - Zero DOM APIs, zero `window`, zero network I/O, zero `Math.random()`, zero `Date.now()` in any simulation or telemetry evaluation path.
  - Identical inputs (`scenarioId`, `mode`, `whatIf`) must produce bit-identical `replayDigestHex` (`fnv1a32`) and `0 bps` attribution drift.
- `src/components/` — React 19 + Vite + Tailwind CSS v4 + precision interactive SVG tactical film-room canvas (`TacticalMapCanvas.tsx`), counterfactual clock scrubber, 5-factor attribution waterfall, What-If tactical sliders, Web Speech audio brief, and GRID telemetry inspector.
- `.idea/` — Shared JetBrains WebStorm / IntelliJ IDEA module definition (`clutchlens-coach.iml`, `modules.xml`, `vcs.xml`) and executable run configurations (`Dev Server`, `Vitest Suite`, `Typecheck`).

## 2. Typed Mid-Round & Clutch Invariants (Must Never Break)
1. **Mid-Round Clock Window (`1:25 -> 0:25`):**
   - Every scenario evaluates 61 discrete integer ticks (`tick = 0..60`), mapped strictly to `roundClockSec = 85 - tick` (`1:25` down to `0:25`).
   - All trajectory interpolation uses piecewise-linear keyframes clamped to `[0, 100]` normalized tactical map coordinates (`1 map unit = 0.72 meters`).
2. **Trade-Spacing Discipline (`<= 2.2s` & `< 14.0m`):**
   - Effective refrag time is `distanceM / RIFLE_RUN_SPEED_MPS + occlusionPenaltySec` where `RIFLE_RUN_SPEED_MPS = 5.4`.
   - Status classification is strictly deterministic:
     - `tradeable`: `refragWindowSec <= 2.2` and `supportDistanceM < 14.0`
     - `marginal`: `2.2 < refragWindowSec <= 3.5` (or distance `14.0..17.5m` with clear LOS)
     - `untradeable`: `refragWindowSec > 3.5` or `supportDistanceM >= 17.5` (dry-peek exposure)
   - Tightening `whatIf.supportSpacingM` from `20m` down to `10m` must monotonically improve or hold `tradeSpacing` basis points.
3. **1vX & Crossfire Angle Isolation (Ray-Segment + Smoke LOS):**
   - Defender sightlines are tested via exact 2D ray-segment wall intersection and active smoke circle-segment occlusion.
   - `exposedSightlines` counts simultaneous unobstructed enemy sightlines targeting the lead entry or 1vX clutcher at tick `t`.
   - Sequential 1v1 slicing (`exposedSightlines === 1`) achieves high isolation (`>= 85`), while multi-angle crossfires (`>= 2` simultaneous sightlines) incur steep isolation penalties (`<= 45`).
4. **Rotation Trigger Latency & Anti-Eco Range Risk:**
   - `rotationLatencySec` measures elapsed time from first info contact to full team rotation commit, modulated by `whatIf.rotationTriggerDelaySec`. Lower latency monotonically improves `rotationLatency` basis points.
   - Against eco SMG/shotgun buys (`Stinger`, `Spectre`, `Shorty`, `Bucky`), rifle engagement distances `< 12.0m` trigger elevated `antiEcoRiskScore` and negative win-probability basis points; spacing `>= 15.0m` neutralizes anti-eco variance.
5. **Exact 5-Factor Micro-Mistake Basis-Point Conservation:**
   For every `TickEvaluationSnapshot`:
   ```ts
   sum(attribution.map(f => f.deltaBps)) === rawDeltaBps
   winProbBps === clamp(baselineWinProbBps + rawDeltaBps, 500, 9500)
   ```
   The 5 exhaustive attribution dimensions are:
   - `tradeSpacing` (Trade-Window Spacing `<= 2.2s`)
   - `angleIsolation` (1vX / Crossfire Angle Isolation)
   - `rotationLatency` (Info-to-Rotate Trigger Latency)
   - `antiEcoRisk` (Anti-Eco Close-Angle Discipline)
   - `utilitySync` (Flash / Smoke Timing Sync)
6. **Counterfactual Uplift Invariant:**
   Across all 4 scenarios (`ascent-mid-market`, `lotus-a-rubble`, `bind-hookah-antieco`, `haven-c-clutch`), `Coach Optimal Spacing` (`mode = "optimal"`) must yield strictly positive `counterfactualDeltaBps > 0` during the pivotal mid-round/clutch window and higher end-of-window win probability than `Actual Match` (`mode = "actual"`).

## 3. GRID Telemetry & Export Contracts
- Input/Export JSON follows `schemaVersion: "grid.valorant.telemetry.v2"` validated by `parseGridMatchFeed()`.
- Coach dossier exports emit both structured Markdown review briefs and deterministic GRID-linked JSON reports (`clutchlens.dossier.v1`) carrying `replayDigestHex` and `conservationValid: true`.

## 4. UI Craft Standards (Daylight Tactical Broadcast Sheet)
- Palette: `#F4F6F8` daylight slate canvas, `#FFFFFF` tactical sheets, `#0F172A` primary ink, `#0369A1` / `#0284C7` Cloud9 sky-blue accent, `#059669` isolated/tradeable emerald, `#DC2626` crossfire/dry-peek crimson, `#D97706` defender/rotation amber.
- Typography: Bundled `IBM Plex Sans` + `IBM Plex Mono` with `tabular-nums`, weights 400–600, sentence case labels (zero tracked uppercase badges, zero emojis, zero neon glows or purple gradients).
- Icons: `lucide-react` at uniform 16px (`strokeWidth={1.5}`).

## 5. Mandatory Verification Commands
Before any commit or release:
1. `npx.cmd vitest run` — Must pass all 55+ unit, geometry, GRID adapter, and counterfactual monotonicity tests.
2. `npx.cmd tsc --noEmit` — Must exit `0` with zero TypeScript errors.
3. `npm.cmd run build` — Must build `dist/` cleanly with zero warnings/errors.

import type { GridSeriesFeedPayload, ScenarioId } from "./types";

/**
 * 4 authentic competitive VALORANT mid-round & 1vX clutch scenarios
 * authored in GRID-compatible telemetry feed format (grid.valorant.telemetry.v2).
 *
 * Coordinate space: 0..100 normalized tactical footprint (1 unit = 0.72 meters).
 * Clock window: 1:25 (85s, tick 0) down to 0:25 (25s, tick 60).
 */
export const GRID_MATCH_FEEDS: Record<ScenarioId, GridSeriesFeedPayload> = {
  "ascent-mid-market": {
    schemaVersion: "grid.valorant.telemetry.v2",
    seriesId: "grid-vct-am-2026-s418",
    matchId: "match-c9-asc-r09",
    tournament: "VCT Americas Stage 2 — Scrim Film Room",
    patch: "10.04",
    scenarioId: "ascent-mid-market",
    title: "Ascent · Mid-Market Split",
    subtitle: "Catwalk dry-peek timing vs synchronized Omen tether & Market smoke",
    archetype: "Mid-Round Default-to-Execute",
    mapName: "Ascent",
    roundNumber: 9,
    scoreline: "4 – 4",
    situationLabel: "ATK 4v4 · Mid Default",
    isClutch1vX: false,
    attackerBuyTier: "full_buy",
    defenderBuyTier: "full_buy",
    baselineWinProbBps: 4950,
    pivotTick: 29, // 0:56
    firstInfoContactTick: 21, // 1:04
    actualRotationCommitTick: 28, // 7.0s lag -> slow rotate
    optimalRotationCommitTick: 23, // 2.0s snap rotate
    actualSupportSpacingBaselineM: 18.8,
    optimalSupportSpacingBaselineM: 10.4,
    actualUtilitySyncErrorSec: 2.6,
    optimalUtilitySyncErrorSec: 0.2,
    coachingHeadline: "Collapse the Catwalk trade gap below 2.2s and smoke Market before scaling Tree",
    actualMistakeSummary:
      "Jett scales Catwalk 18.8m ahead of Omen without a Market smoke, exposing simultaneous Tree and Market sightlines on an untradeable dry-peek while A-Lobby rotates 7.0s late.",
    optimalFixSummary:
      "Omen drops Market doorway smoke at 0:59, closes support spacing to 10.4m (1.9s refrag tether), and pairs Paranoia with Sova Recon to isolate Tree 1v1 while Killjoy triggers a 2.0s B-Main crunch.",
    teams: {
      attackers: { id: "team-c9", name: "Cloud9", tag: "C9" },
      defenders: { id: "team-opp", name: "Opposing Five", tag: "DEF" },
    },
    mapGeometry: {
      mapName: "Ascent",
      metersPerUnit: 0.72,
      zones: [
        { id: "b-site", label: "B Site", x: 8, y: 12, width: 22, height: 26, kind: "site" },
        { id: "market", label: "Market", x: 32, y: 24, width: 14, height: 18, kind: "lane" },
        { id: "mid", label: "Mid Courtyard", x: 46, y: 34, width: 18, height: 26, kind: "lane" },
        { id: "catwalk", label: "Catwalk", x: 64, y: 26, width: 10, height: 24, kind: "lane" },
        { id: "a-site", label: "A Site", x: 74, y: 12, width: 20, height: 26, kind: "site" },
        { id: "mid-top", label: "Mid Top", x: 42, y: 60, width: 24, height: 16, kind: "lane" },
        { id: "b-main", label: "B Main", x: 10, y: 44, width: 16, height: 28, kind: "lane" },
        { id: "a-lobby", label: "A Lobby", x: 72, y: 56, width: 18, height: 22, kind: "lane" },
        { id: "atk-spawn", label: "ATK Spawn", x: 34, y: 80, width: 32, height: 12, kind: "spawn" },
      ],
      walls: [
        // Outer perimeter
        { id: "asc-n", x1: 6, y1: 10, x2: 94, y2: 10, kind: "wall" },
        { id: "asc-s", x1: 6, y1: 92, x2: 94, y2: 92, kind: "wall" },
        { id: "asc-w", x1: 6, y1: 10, x2: 6, y2: 92, kind: "wall" },
        { id: "asc-e", x1: 94, y1: 10, x2: 94, y2: 92, kind: "wall" },
        // B Site / Market divider with doorway gap at y=28..35
        { id: "asc-b-div-1", x1: 30, y1: 10, x2: 30, y2: 26, kind: "wall" },
        { id: "asc-b-div-2", x1: 30, y1: 36, x2: 30, y2: 46, kind: "wall" },
        // Market east wall with Mid-Market doorway gap at y=34..42
        { id: "asc-mkt-e1", x1: 46, y1: 18, x2: 46, y2: 32, kind: "wall" },
        { id: "asc-mkt-e2", x1: 46, y1: 43, x2: 46, y2: 52, kind: "wall" },
        // Mid Pizza / Bottom-Mid south cover box
        { id: "asc-pizza-box", x1: 36, y1: 52, x2: 44, y2: 52, kind: "box" },
        // Catwalk / Mid-Cubby dividing wall (shields Mid Top from Tree, open above y=46)
        { id: "asc-cat-divider", x1: 63, y1: 47, x2: 63, y2: 66, kind: "wall" },
        // A Tree / Site west wall with Tree door open y=34..40
        { id: "asc-tree-w1", x1: 74, y1: 10, x2: 74, y2: 33, kind: "wall" },
        { id: "asc-tree-w2", x1: 74, y1: 40, x2: 74, y2: 54, kind: "wall" },
        // B Main eastern wall
        { id: "asc-bmain-e", x1: 27, y1: 52, x2: 27, y2: 74, kind: "wall" },
        // Mid center crate
        { id: "asc-mid-crate", x1: 53, y1: 48, x2: 57, y2: 48, kind: "box" },
      ],
      callouts: [
        { label: "B Site", x: 18, y: 22, emphasize: true },
        { label: "Market", x: 38, y: 31 },
        { label: "Pizza", x: 39, y: 46 },
        { label: "Mid Link", x: 54, y: 31 },
        { label: "Catwalk", x: 68, y: 37 },
        { label: "Tree", x: 73, y: 23 },
        { label: "A Site", x: 84, y: 22, emphasize: true },
        { label: "B Main", x: 18, y: 58 },
        { label: "Mid Top", x: 52, y: 66 },
        { label: "A Lobby", x: 82, y: 67 },
      ],
    },
    players: [
      {
        id: "c9-jett",
        name: "oxy",
        agent: "Jett",
        role: "Duelist",
        side: "attacker",
        weapon: "Vandal",
        weaponClass: "rifle",
        isFocusPlayer: true,
        fovDeg: 95,
        sightRangeM: 38,
        actualPath: [
          { tick: 0, x: 56, y: 74, yawDeg: 280, alive: true },
          { tick: 15, x: 59, y: 62, yawDeg: 295, alive: true },
          { tick: 21, x: 65, y: 50, yawDeg: 285, alive: true },
          { tick: 29, x: 66, y: 37, yawDeg: 290, alive: true }, // Deep dry-peek Catwalk: exposed to Tree AND Market!
          { tick: 36, x: 67, y: 34, yawDeg: 290, alive: false },
          { tick: 60, x: 67, y: 34, yawDeg: 290, alive: false },
        ],
        optimalPath: [
          { tick: 0, x: 56, y: 74, yawDeg: 280, alive: true },
          { tick: 15, x: 58, y: 61, yawDeg: 290, alive: true },
          { tick: 21, x: 62, y: 52, yawDeg: 285, alive: true },
          { tick: 29, x: 66, y: 39, yawDeg: 295, alive: true }, // Market smoked off; Omen right behind in trade range!
          { tick: 42, x: 54, y: 36, yawDeg: 185, alive: true }, // Splits cleanly into Market
          { tick: 60, x: 35, y: 32, yawDeg: 190, alive: true },
        ],
      },
      {
        id: "c9-omen",
        name: "v1c",
        agent: "Omen",
        role: "Controller",
        side: "attacker",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 48, y: 76, yawDeg: 270, alive: true },
          { tick: 15, x: 48, y: 68, yawDeg: 275, alive: true },
          { tick: 29, x: 52, y: 61, yawDeg: 300, alive: true }, // Lagging 19m behind Jett across Mid Top
          { tick: 44, x: 56, y: 52, yawDeg: 290, alive: true },
          { tick: 60, x: 50, y: 45, yawDeg: 220, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 48, y: 76, yawDeg: 270, alive: true },
          { tick: 15, x: 54, y: 64, yawDeg: 285, alive: true },
          { tick: 21, x: 58, y: 55, yawDeg: 290, alive: true },
          { tick: 29, x: 65, y: 49, yawDeg: 275, alive: true }, // Tight ~7.2m-10m tether behind Jett!
          { tick: 42, x: 58, y: 42, yawDeg: 205, alive: true },
          { tick: 60, x: 41, y: 35, yawDeg: 185, alive: true },
        ],
      },
      {
        id: "c9-sova",
        name: "Xeppaa",
        agent: "Sova",
        role: "Initiator",
        side: "attacker",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 38,
        actualPath: [
          { tick: 0, x: 20, y: 74, yawDeg: 270, alive: true },
          { tick: 29, x: 19, y: 61, yawDeg: 270, alive: true },
          { tick: 48, x: 20, y: 48, yawDeg: 275, alive: true },
          { tick: 60, x: 20, y: 42, yawDeg: 275, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 20, y: 74, yawDeg: 270, alive: true },
          { tick: 23, x: 20, y: 56, yawDeg: 275, alive: true },
          { tick: 29, x: 21, y: 47, yawDeg: 275, alive: true },
          { tick: 45, x: 20, y: 37, yawDeg: 285, alive: true },
          { tick: 60, x: 18, y: 29, yawDeg: 310, alive: true },
        ],
      },
      {
        id: "c9-kj",
        name: "mitch",
        agent: "Killjoy",
        role: "Sentinel",
        side: "attacker",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 80, y: 76, yawDeg: 270, alive: true },
          { tick: 29, x: 78, y: 69, yawDeg: 265, alive: true }, // Late rotate stuck in A Lobby
          { tick: 46, x: 64, y: 74, yawDeg: 200, alive: true },
          { tick: 60, x: 46, y: 68, yawDeg: 220, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 80, y: 76, yawDeg: 270, alive: true },
          { tick: 21, x: 76, y: 70, yawDeg: 210, alive: true },
          { tick: 29, x: 56, y: 69, yawDeg: 195, alive: true }, // Immediate rotation toward Mid/B-Main
          { tick: 45, x: 30, y: 62, yawDeg: 245, alive: true },
          { tick: 60, x: 22, y: 44, yawDeg: 270, alive: true },
        ],
      },
      // Defenders
      {
        id: "def-cypher",
        name: "DEF-1",
        agent: "Cypher",
        role: "Sentinel",
        side: "defender",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 80,
        sightRangeM: 34,
        actualPath: [
          { tick: 0, x: 76, y: 27, yawDeg: 150, alive: true },
          { tick: 29, x: 71, y: 27, yawDeg: 118, alive: true }, // Holding Tree -> Catwalk directly
          { tick: 48, x: 72, y: 28, yawDeg: 130, alive: true },
          { tick: 60, x: 65, y: 26, yawDeg: 165, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 76, y: 27, yawDeg: 150, alive: true },
          { tick: 29, x: 71, y: 27, yawDeg: 118, alive: true }, // Isolated 1v1 against Jett+Omen flash
          { tick: 34, x: 71, y: 27, yawDeg: 118, alive: false },
          { tick: 60, x: 71, y: 27, yawDeg: 118, alive: false },
        ],
      },
      {
        id: "def-sova",
        name: "DEF-2",
        agent: "Sova",
        role: "Initiator",
        side: "defender",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 80,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 38, y: 33, yawDeg: 15, alive: true },
          { tick: 29, x: 40, y: 37, yawDeg: 0, alive: true }, // Clear LOS through Market door onto Catwalk Jett!
          { tick: 48, x: 39, y: 34, yawDeg: 15, alive: true },
          { tick: 60, x: 34, y: 30, yawDeg: 25, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 38, y: 33, yawDeg: 15, alive: true },
          { tick: 29, x: 40, y: 37, yawDeg: 0, alive: true }, // Blocked by Omen Market smoke at (46, 37)!
          { tick: 46, x: 34, y: 31, yawDeg: 35, alive: true },
          { tick: 60, x: 24, y: 24, yawDeg: 60, alive: true },
        ],
      },
      {
        id: "def-omen",
        name: "DEF-3",
        agent: "Omen",
        role: "Controller",
        side: "defender",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 78,
        sightRangeM: 32,
        actualPath: [
          { tick: 0, x: 18, y: 22, yawDeg: 90, alive: true },
          { tick: 29, x: 22, y: 24, yawDeg: 95, alive: true },
          { tick: 60, x: 21, y: 21, yawDeg: 100, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 18, y: 22, yawDeg: 90, alive: true },
          { tick: 29, x: 22, y: 24, yawDeg: 95, alive: true },
          { tick: 60, x: 18, y: 18, yawDeg: 100, alive: true },
        ],
      },
      {
        id: "def-kayo",
        name: "DEF-4",
        agent: "KAY/O",
        role: "Initiator",
        side: "defender",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 78,
        sightRangeM: 32,
        actualPath: [
          { tick: 0, x: 84, y: 22, yawDeg: 135, alive: true },
          { tick: 29, x: 82, y: 20, yawDeg: 155, alive: true },
          { tick: 60, x: 58, y: 18, yawDeg: 175, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 84, y: 22, yawDeg: 135, alive: true },
          { tick: 29, x: 83, y: 20, yawDeg: 160, alive: true },
          { tick: 60, x: 64, y: 18, yawDeg: 180, alive: true },
        ],
      },
    ],
    utilities: [
      {
        id: "asc-opt-mkt-smoke",
        side: "attacker",
        casterId: "c9-omen",
        casterName: "Omen",
        abilityName: "Dark Cover (Market)",
        kind: "smoke",
        mode: "optimal",
        startTick: 25,
        endTick: 44,
        x: 47,
        y: 37,
        radiusUnits: 6.4,
      },
      {
        id: "asc-opt-paranoia",
        side: "attacker",
        casterId: "c9-omen",
        casterName: "Omen",
        abilityName: "Paranoia (Tree)",
        kind: "flash",
        mode: "optimal",
        startTick: 28,
        endTick: 32,
        x: 70,
        y: 28,
        radiusUnits: 5.5,
      },
      {
        id: "asc-act-late-recon",
        side: "attacker",
        casterId: "c9-sova",
        casterName: "Sova",
        abilityName: "Recon Bolt (Late B)",
        kind: "recon",
        mode: "actual",
        startTick: 35,
        endTick: 41,
        x: 22,
        y: 26,
        radiusUnits: 7.0,
      },
      {
        id: "asc-opt-recon",
        side: "attacker",
        casterId: "c9-sova",
        casterName: "Sova",
        abilityName: "Recon Bolt (Market)",
        kind: "recon",
        mode: "optimal",
        startTick: 27,
        endTick: 34,
        x: 37,
        y: 29,
        radiusUnits: 7.2,
      },
    ],
    events: [
      { seq: 1, roundClockSec: 85, type: "round-clock-tick", zone: "Mid Top", summary: "Cloud9 opens 1-2-1 Ascent mid default", mode: "both" },
      { seq: 2, roundClockSec: 64, type: "info-contact", actorId: "c9-jett", zone: "Catwalk", summary: "First sound contact at Tree & Market doorway", mode: "both" },
      { seq: 3, roundClockSec: 60, type: "utility-cast", actorId: "c9-omen", zone: "Market", summary: "Dark Cover cuts Market-to-Catwalk crossfire sightline", mode: "optimal" },
      { seq: 4, roundClockSec: 57, type: "rotation-commit", actorId: "c9-kj", zone: "Mid Top", summary: "Killjoy snaps off A-Lobby within 2.0s of info contact", mode: "optimal" },
      { seq: 5, roundClockSec: 56, type: "trade-window-check", actorId: "c9-jett", zone: "Catwalk", summary: "Dry-peek at 18.8m spacing exposes Tree + Market crossfire", mode: "actual" },
      { seq: 6, roundClockSec: 56, type: "engagement-duel", actorId: "c9-jett", zone: "Tree", summary: "Synchronized Paranoia + 10.4m tether isolates Cypher 1v1", mode: "optimal" },
      { seq: 7, roundClockSec: 49, type: "rotation-commit", actorId: "c9-kj", zone: "A Lobby", summary: "Delayed A-Lobby pull leaves B-Main unsupported", mode: "actual" },
    ],
  },

  "lotus-a-rubble": {
    schemaVersion: "grid.valorant.telemetry.v2",
    seriesId: "grid-vct-am-2026-s422",
    matchId: "match-c9-lot-r14",
    tournament: "VCT Americas Stage 2 — Scrim Film Room",
    patch: "10.04",
    scenarioId: "lotus-a-rubble",
    title: "Lotus · A-Rubble Crunch",
    subtitle: "Reclearing A-Main against Stairs + Drop crossfire utility",
    archetype: "Choke Reclear & Crossfire Slice",
    mapName: "Lotus",
    roundNumber: 14,
    scoreline: "7 – 6",
    situationLabel: "ATK 4v4 · A-Rubble Reclear",
    isClutch1vX: false,
    attackerBuyTier: "full_buy",
    defenderBuyTier: "full_buy",
    baselineWinProbBps: 5050,
    pivotTick: 27, // 0:58
    firstInfoContactTick: 20, // 1:05
    actualRotationCommitTick: 27, // 7.0s lag
    optimalRotationCommitTick: 22, // 2.0s snap
    actualSupportSpacingBaselineM: 17.6,
    optimalSupportSpacingBaselineM: 9.8,
    actualUtilitySyncErrorSec: 2.3,
    optimalUtilitySyncErrorSec: 0.3,
    coachingHeadline: "Pair Fade tether at 9.8m and smoke A-Door before swinging Stairs",
    actualMistakeSummary:
      "Raze pushes A-Rubble alone 17.6m ahead of Fade, stepping into simultaneous Stairs and A-Door crossfire while B-Lurk Viper delays rotation 7.0s.",
    optimalFixSummary:
      "Viper cuts A-Door sightline with Poison Cloud at 1:01, Fade closes to 9.8m (1.8s refrag tether) with Haunt synced at 0:58, isolating Breach on Stairs 1v1.",
    teams: {
      attackers: { id: "team-c9", name: "Cloud9", tag: "C9" },
      defenders: { id: "team-opp", name: "Opposing Five", tag: "DEF" },
    },
    mapGeometry: {
      mapName: "Lotus",
      metersPerUnit: 0.72,
      zones: [
        { id: "a-site", label: "A Site", x: 10, y: 14, width: 22, height: 22, kind: "site" },
        { id: "a-tree", label: "A Tree", x: 32, y: 24, width: 12, height: 18, kind: "lane" },
        { id: "a-rubble", label: "A Rubble", x: 14, y: 42, width: 18, height: 26, kind: "lane" },
        { id: "a-lobby", label: "A Lobby", x: 14, y: 70, width: 22, height: 18, kind: "lane" },
        { id: "b-site", label: "B Site", x: 46, y: 24, width: 18, height: 22, kind: "site" },
        { id: "c-site", label: "C Site", x: 74, y: 16, width: 18, height: 24, kind: "site" },
        { id: "b-main", label: "B Pillars", x: 48, y: 56, width: 18, height: 22, kind: "lane" },
        { id: "atk-spawn", label: "ATK Spawn", x: 38, y: 80, width: 28, height: 11, kind: "spawn" },
      ],
      walls: [
        { id: "lot-n", x1: 6, y1: 10, x2: 94, y2: 10, kind: "wall" },
        { id: "lot-s", x1: 6, y1: 92, x2: 94, y2: 92, kind: "wall" },
        { id: "lot-w", x1: 6, y1: 10, x2: 6, y2: 92, kind: "wall" },
        { id: "lot-e", x1: 94, y1: 10, x2: 94, y2: 92, kind: "wall" },
        // A-Site to A-Tree dividing wall
        { id: "lot-a-div", x1: 32, y1: 10, x2: 32, y2: 26, kind: "wall" },
        // A-Rubble east wall with rotating door open y=38..48
        { id: "lot-rub-e1", x1: 33, y1: 49, x2: 33, y2: 69, kind: "wall" },
        // A-Rubble west pillar
        { id: "lot-rub-pillar", x1: 12, y1: 52, x2: 16, y2: 52, kind: "pillar" },
        // B-Site east & west walls
        { id: "lot-b-w", x1: 44, y1: 16, x2: 44, y2: 52, kind: "wall" },
        { id: "lot-b-e", x1: 66, y1: 16, x2: 66, y2: 48, kind: "wall" },
        // A-Stairs cover
        { id: "lot-stairs-box", x1: 27, y1: 33, x2: 30, y2: 33, kind: "box" },
      ],
      callouts: [
        { label: "A Site", x: 20, y: 22, emphasize: true },
        { label: "A Stairs", x: 22, y: 33 },
        { label: "A Door", x: 36, y: 42 },
        { label: "A Rubble", x: 22, y: 54 },
        { label: "A Lobby", x: 24, y: 78 },
        { label: "B Site", x: 55, y: 34, emphasize: true },
        { label: "B Pillars", x: 56, y: 66 },
        { label: "C Site", x: 83, y: 26, emphasize: true },
      ],
    },
    players: [
      {
        id: "c9-raze",
        name: "oxy",
        agent: "Raze",
        role: "Duelist",
        side: "attacker",
        weapon: "Vandal",
        weaponClass: "rifle",
        isFocusPlayer: true,
        fovDeg: 95,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 23, y: 76, yawDeg: 270, alive: true },
          { tick: 15, x: 23, y: 62, yawDeg: 275, alive: true },
          { tick: 27, x: 23, y: 45, yawDeg: 278, alive: true }, // Exposed to Stairs AND A-Door simultaneously!
          { tick: 34, x: 23, y: 42, yawDeg: 280, alive: false },
          { tick: 60, x: 23, y: 42, yawDeg: 280, alive: false },
        ],
        optimalPath: [
          { tick: 0, x: 23, y: 76, yawDeg: 270, alive: true },
          { tick: 15, x: 23, y: 63, yawDeg: 275, alive: true },
          { tick: 27, x: 23, y: 46, yawDeg: 270, alive: true }, // A-Door smoked; Fade right at (23, 58) -> 8.6m!
          { tick: 42, x: 22, y: 33, yawDeg: 285, alive: true },
          { tick: 60, x: 19, y: 23, yawDeg: 320, alive: true },
        ],
      },
      {
        id: "c9-fade",
        name: "Xeppaa",
        agent: "Fade",
        role: "Initiator",
        side: "attacker",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 27, y: 79, yawDeg: 265, alive: true },
          { tick: 27, x: 25, y: 70, yawDeg: 270, alive: true }, // 18.0m away in A-Lobby -> untradeable!
          { tick: 44, x: 24, y: 58, yawDeg: 275, alive: true },
          { tick: 60, x: 24, y: 54, yawDeg: 275, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 27, y: 79, yawDeg: 265, alive: true },
          { tick: 18, x: 25, y: 66, yawDeg: 270, alive: true },
          { tick: 27, x: 23, y: 58, yawDeg: 270, alive: true }, // Tight 8.6m-9.8m double-swing tether!
          { tick: 42, x: 24, y: 43, yawDeg: 275, alive: true },
          { tick: 60, x: 26, y: 31, yawDeg: 310, alive: true },
        ],
      },
      {
        id: "c9-viper",
        name: "v1c",
        agent: "Viper",
        role: "Controller",
        side: "attacker",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 54, y: 72, yawDeg: 270, alive: true },
          { tick: 27, x: 55, y: 66, yawDeg: 270, alive: true }, // Late rotate from B Pillars
          { tick: 46, x: 42, y: 70, yawDeg: 210, alive: true },
          { tick: 60, x: 30, y: 66, yawDeg: 240, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 54, y: 72, yawDeg: 270, alive: true },
          { tick: 22, x: 44, y: 64, yawDeg: 215, alive: true },
          { tick: 27, x: 37, y: 57, yawDeg: 235, alive: true }, // Fast support crunch toward A Door
          { tick: 45, x: 36, y: 42, yawDeg: 250, alive: true },
          { tick: 60, x: 34, y: 31, yawDeg: 240, alive: true },
        ],
      },
      {
        id: "c9-omen-l",
        name: "mitch",
        agent: "Omen",
        role: "Controller",
        side: "attacker",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 16, y: 75, yawDeg: 280, alive: true },
          { tick: 27, x: 17, y: 69, yawDeg: 275, alive: true },
          { tick: 60, x: 18, y: 56, yawDeg: 275, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 16, y: 75, yawDeg: 280, alive: true },
          { tick: 27, x: 17, y: 57, yawDeg: 280, alive: true },
          { tick: 44, x: 16, y: 42, yawDeg: 280, alive: true },
          { tick: 60, x: 15, y: 30, yawDeg: 295, alive: true },
        ],
      },
      // Defenders
      {
        id: "def-breach",
        name: "DEF-1",
        agent: "Breach",
        role: "Initiator",
        side: "defender",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 82,
        sightRangeM: 34,
        actualPath: [
          { tick: 0, x: 20, y: 28, yawDeg: 90, alive: true },
          { tick: 27, x: 21, y: 31, yawDeg: 85, alive: true }, // Holding Stairs straight down A-Rubble
          { tick: 60, x: 20, y: 27, yawDeg: 90, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 20, y: 28, yawDeg: 90, alive: true },
          { tick: 27, x: 21, y: 31, yawDeg: 85, alive: true }, // Isolated 1v1 and traded cleanly
          { tick: 32, x: 21, y: 31, yawDeg: 85, alive: false },
          { tick: 60, x: 21, y: 31, yawDeg: 85, alive: false },
        ],
      },
      {
        id: "def-omen-l",
        name: "DEF-2",
        agent: "Omen",
        role: "Controller",
        side: "defender",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 82,
        sightRangeM: 34,
        actualPath: [
          { tick: 0, x: 38, y: 38, yawDeg: 160, alive: true },
          { tick: 27, x: 37, y: 42, yawDeg: 170, alive: true }, // Crossfire through A-Door onto Raze!
          { tick: 60, x: 36, y: 36, yawDeg: 185, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 38, y: 38, yawDeg: 160, alive: true },
          { tick: 27, x: 37, y: 42, yawDeg: 170, alive: true }, // Denied by Viper Poison Cloud at (32, 43)!
          { tick: 46, x: 40, y: 32, yawDeg: 195, alive: true },
          { tick: 60, x: 42, y: 26, yawDeg: 195, alive: true },
        ],
      },
      {
        id: "def-killjoy-l",
        name: "DEF-3",
        agent: "Killjoy",
        role: "Sentinel",
        side: "defender",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 78,
        sightRangeM: 30,
        actualPath: [
          { tick: 0, x: 80, y: 24, yawDeg: 100, alive: true },
          { tick: 27, x: 76, y: 26, yawDeg: 155, alive: true },
          { tick: 60, x: 56, y: 28, yawDeg: 180, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 80, y: 24, yawDeg: 100, alive: true },
          { tick: 27, x: 78, y: 25, yawDeg: 155, alive: true },
          { tick: 60, x: 60, y: 27, yawDeg: 180, alive: true },
        ],
      },
      {
        id: "def-raze-l",
        name: "DEF-4",
        agent: "Raze",
        role: "Duelist",
        side: "defender",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 78,
        sightRangeM: 30,
        actualPath: [
          { tick: 0, x: 54, y: 32, yawDeg: 100, alive: true },
          { tick: 27, x: 52, y: 34, yawDeg: 150, alive: true },
          { tick: 60, x: 44, y: 26, yawDeg: 180, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 54, y: 32, yawDeg: 100, alive: true },
          { tick: 27, x: 53, y: 34, yawDeg: 150, alive: true },
          { tick: 60, x: 48, y: 26, yawDeg: 185, alive: true },
        ],
      },
    ],
    utilities: [
      {
        id: "lot-opt-door-smoke",
        side: "attacker",
        casterId: "c9-viper",
        casterName: "Viper",
        abilityName: "Poison Cloud (A-Door)",
        kind: "smoke",
        mode: "optimal",
        startTick: 23,
        endTick: 42,
        x: 32,
        y: 43,
        radiusUnits: 6.0,
      },
      {
        id: "lot-opt-haunt",
        side: "attacker",
        casterId: "c9-fade",
        casterName: "Fade",
        abilityName: "Haunt (A-Stairs)",
        kind: "recon",
        mode: "optimal",
        startTick: 26,
        endTick: 32,
        x: 21,
        y: 33,
        radiusUnits: 6.5,
      },
      {
        id: "lot-act-early-haunt",
        side: "attacker",
        casterId: "c9-fade",
        casterName: "Fade",
        abilityName: "Haunt (Desynced)",
        kind: "recon",
        mode: "actual",
        startTick: 18,
        endTick: 23,
        x: 22,
        y: 36,
        radiusUnits: 6.0,
      },
    ],
    events: [
      { seq: 1, roundClockSec: 85, type: "round-clock-tick", zone: "A Lobby", summary: "Cloud9 stages A-Rubble reclear with Viper B-Pillars lurk", mode: "both" },
      { seq: 2, roundClockSec: 65, type: "info-contact", actorId: "c9-raze", zone: "A Rubble", summary: "Defender Breach flash confirms 2-man A-Main hold", mode: "both" },
      { seq: 3, roundClockSec: 62, type: "utility-cast", actorId: "c9-viper", zone: "A Door", summary: "Poison Cloud isolates A-Door crossfire before Rubble swing", mode: "optimal" },
      { seq: 4, roundClockSec: 63, type: "rotation-commit", actorId: "c9-viper", zone: "B Pillars", summary: "Viper pinches toward A-Door within 2.0s of info call", mode: "optimal" },
      { seq: 5, roundClockSec: 58, type: "trade-window-check", actorId: "c9-raze", zone: "A Rubble", summary: "Solo swing at 17.6m separation hits Stairs + A-Door crossfire", mode: "actual" },
      { seq: 6, roundClockSec: 58, type: "engagement-duel", actorId: "c9-raze", zone: "A Stairs", summary: "Synced Haunt + 9.8m Fade buddy tether converts Stairs 1v1", mode: "optimal" },
    ],
  },

  "bind-hookah-antieco": {
    schemaVersion: "grid.valorant.telemetry.v2",
    seriesId: "grid-vct-am-2026-s429",
    matchId: "match-c9-bnd-r04",
    tournament: "VCT Americas Stage 2 — Scrim Film Room",
    patch: "10.04",
    scenarioId: "bind-hookah-antieco",
    title: "Bind · Hookah Anti-Eco Trap",
    subtitle: "Avoiding Stinger/Shorty close-angle throws with 15m+ rifle spacing",
    archetype: "Anti-Eco Spacing Discipline",
    mapName: "Bind",
    roundNumber: 4,
    scoreline: "2 – 1",
    situationLabel: "ATK 4v4 · Rifles vs Eco Stack",
    isClutch1vX: false,
    attackerBuyTier: "full_buy",
    defenderBuyTier: "eco_smg_shotgun",
    baselineWinProbBps: 5800,
    pivotTick: 25, // 1:00
    firstInfoContactTick: 19, // 1:06
    actualRotationCommitTick: 26, // 7.0s hesitation
    optimalRotationCommitTick: 21, // 2.0s decisive B-Long commit
    actualSupportSpacingBaselineM: 19.2,
    optimalSupportSpacingBaselineM: 10.6,
    actualUtilitySyncErrorSec: 2.8,
    optimalUtilitySyncErrorSec: 0.2,
    coachingHeadline: "Hold 15m+ rifle sightlines outside Hookah and clear Shorty corners with flash + buddy tether",
    actualMistakeSummary:
      "Full-buy rifles walk inside 7m of a Stinger + Shorty Hookah stack while Brimstone trails 19.2m back in B-Long, donating two rifles to an eco force.",
    optimalFixSummary:
      "Attackers hold 16m+ B-Long & Garden rifle distance outside Shorty/Stinger lethal range, smoking Hookah choke and pairing Skye Guiding Light with a 10.6m (1.9s) trade tether.",
    teams: {
      attackers: { id: "team-c9", name: "Cloud9", tag: "C9" },
      defenders: { id: "team-opp", name: "Opposing Five", tag: "DEF" },
    },
    mapGeometry: {
      mapName: "Bind",
      metersPerUnit: 0.72,
      zones: [
        { id: "b-site", label: "B Site", x: 10, y: 14, width: 24, height: 24, kind: "site" },
        { id: "b-long", label: "B Long", x: 10, y: 42, width: 12, height: 34, kind: "lane" },
        { id: "hookah", label: "Hookah", x: 26, y: 42, width: 16, height: 18, kind: "lane" },
        { id: "garden", label: "B Short / Garden", x: 26, y: 62, width: 20, height: 18, kind: "lane" },
        { id: "tp-mid", label: "Market / TP", x: 46, y: 42, width: 14, height: 24, kind: "lane" },
        { id: "a-site", label: "A Site", x: 66, y: 16, width: 24, height: 24, kind: "site" },
        { id: "a-short", label: "A Short", x: 64, y: 46, width: 14, height: 28, kind: "lane" },
        { id: "atk-spawn", label: "ATK Spawn", x: 32, y: 82, width: 36, height: 10, kind: "spawn" },
      ],
      walls: [
        { id: "bnd-n", x1: 6, y1: 10, x2: 94, y2: 10, kind: "wall" },
        { id: "bnd-s", x1: 6, y1: 92, x2: 94, y2: 92, kind: "wall" },
        { id: "bnd-w", x1: 6, y1: 10, x2: 6, y2: 92, kind: "wall" },
        { id: "bnd-e", x1: 94, y1: 10, x2: 94, y2: 92, kind: "wall" },
        // B Long to Hookah separating wall
        { id: "bnd-blong-e", x1: 23, y1: 38, x2: 23, y2: 72, kind: "wall" },
        // Hookah north wall with window open x=29..36
        { id: "bnd-hk-n1", x1: 23, y1: 39, x2: 28, y2: 39, kind: "wall" },
        { id: "bnd-hk-n2", x1: 37, y1: 39, x2: 44, y2: 39, kind: "wall" },
        // Hookah east wall
        { id: "bnd-hk-e", x1: 44, y1: 39, x2: 44, y2: 60, kind: "wall" },
        // Hookah south divider with entrance door x=29..37
        { id: "bnd-hk-s1", x1: 23, y1: 60, x2: 28, y2: 60, kind: "wall" },
        { id: "bnd-hk-s2", x1: 38, y1: 60, x2: 44, y2: 60, kind: "wall" },
        // B Site tube container
        { id: "bnd-b-tube", x1: 18, y1: 24, x2: 24, y2: 24, kind: "box" },
        // A-side separator
        { id: "bnd-mid-e", x1: 61, y1: 16, x2: 61, y2: 70, kind: "wall" },
      ],
      callouts: [
        { label: "B Site", x: 20, y: 20, emphasize: true },
        { label: "B Long", x: 16, y: 58 },
        { label: "Hookah", x: 34, y: 49 },
        { label: "Garden", x: 35, y: 71 },
        { label: "Mid TP", x: 52, y: 53 },
        { label: "A Site", x: 78, y: 24, emphasize: true },
        { label: "A Short", x: 71, y: 60 },
      ],
    },
    players: [
      {
        id: "c9-skye",
        name: "Xeppaa",
        agent: "Skye",
        role: "Initiator",
        side: "attacker",
        weapon: "Vandal",
        weaponClass: "rifle",
        isFocusPlayer: true,
        fovDeg: 95,
        sightRangeM: 38,
        actualPath: [
          { tick: 0, x: 34, y: 77, yawDeg: 270, alive: true },
          { tick: 15, x: 33, y: 64, yawDeg: 270, alive: true },
          { tick: 25, x: 33, y: 53, yawDeg: 270, alive: true }, // Walks point-blank into Hookah Shorty + Stinger!
          { tick: 31, x: 33, y: 52, yawDeg: 270, alive: false },
          { tick: 60, x: 33, y: 52, yawDeg: 270, alive: false },
        ],
        optimalPath: [
          { tick: 0, x: 34, y: 77, yawDeg: 270, alive: true },
          { tick: 15, x: 20, y: 74, yawDeg: 240, alive: true },
          { tick: 25, x: 16, y: 58, yawDeg: 270, alive: true }, // Holds long-range 16m+ B-Long rifle line!
          { tick: 42, x: 16, y: 42, yawDeg: 275, alive: true },
          { tick: 60, x: 18, y: 31, yawDeg: 300, alive: true },
        ],
      },
      {
        id: "c9-brim",
        name: "v1c",
        agent: "Brimstone",
        role: "Controller",
        side: "attacker",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 16, y: 79, yawDeg: 270, alive: true },
          { tick: 25, x: 14, y: 73, yawDeg: 270, alive: true }, // Isolated 19.6m away from Skye in Hookah
          { tick: 44, x: 16, y: 62, yawDeg: 270, alive: true },
          { tick: 60, x: 16, y: 55, yawDeg: 270, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 16, y: 79, yawDeg: 270, alive: true },
          { tick: 18, x: 16, y: 71, yawDeg: 270, alive: true },
          { tick: 25, x: 16, y: 69, yawDeg: 270, alive: true }, // ~7.9m-10.6m disciplined B-Long buddy spacing!
          { tick: 42, x: 16, y: 53, yawDeg: 275, alive: true },
          { tick: 60, x: 17, y: 40, yawDeg: 290, alive: true },
        ],
      },
      {
        id: "c9-raze-b",
        name: "oxy",
        agent: "Raze",
        role: "Duelist",
        side: "attacker",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 38,
        actualPath: [
          { tick: 0, x: 48, y: 77, yawDeg: 260, alive: true },
          { tick: 25, x: 46, y: 73, yawDeg: 260, alive: true }, // Slow rotate from Garden/Mid
          { tick: 60, x: 35, y: 69, yawDeg: 265, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 48, y: 77, yawDeg: 260, alive: true },
          { tick: 21, x: 36, y: 73, yawDeg: 265, alive: true },
          { tick: 25, x: 33, y: 69, yawDeg: 270, alive: true }, // Holds outside Hookah at long rifle distance (>15m)
          { tick: 44, x: 33, y: 54, yawDeg: 270, alive: true },
          { tick: 60, x: 31, y: 37, yawDeg: 255, alive: true },
        ],
      },
      {
        id: "c9-viper-b",
        name: "mitch",
        agent: "Viper",
        role: "Controller",
        side: "attacker",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 95,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 70, y: 75, yawDeg: 270, alive: true },
          { tick: 25, x: 70, y: 68, yawDeg: 270, alive: true },
          { tick: 60, x: 66, y: 64, yawDeg: 250, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 70, y: 75, yawDeg: 270, alive: true },
          { tick: 25, x: 52, y: 75, yawDeg: 200, alive: true },
          { tick: 46, x: 35, y: 70, yawDeg: 265, alive: true },
          { tick: 60, x: 33, y: 56, yawDeg: 270, alive: true },
        ],
      },
      // Defenders (Eco Stinger + Shorty Stack)
      {
        id: "def-viper-hk",
        name: "DEF-1",
        agent: "Viper",
        role: "Controller",
        side: "defender",
        weapon: "Shorty",
        weaponClass: "shotgun",
        fovDeg: 90,
        sightRangeM: 24,
        actualPath: [
          { tick: 0, x: 38, y: 48, yawDeg: 135, alive: true },
          { tick: 25, x: 38, y: 48, yawDeg: 135, alive: true }, // Point-blank 5.2m Shorty crossfire in Hookah!
          { tick: 60, x: 37, y: 47, yawDeg: 140, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 38, y: 48, yawDeg: 135, alive: true },
          { tick: 25, x: 38, y: 48, yawDeg: 135, alive: true }, // Completely bypassed by B-Long spacing + Hookah smoke
          { tick: 46, x: 35, y: 43, yawDeg: 170, alive: true },
          { tick: 60, x: 34, y: 41, yawDeg: 185, alive: false },
        ],
      },
      {
        id: "def-cypher-hk",
        name: "DEF-2",
        agent: "Cypher",
        role: "Sentinel",
        side: "defender",
        weapon: "Stinger",
        weaponClass: "smg",
        fovDeg: 85,
        sightRangeM: 26,
        actualPath: [
          { tick: 0, x: 27, y: 46, yawDeg: 55, alive: true },
          { tick: 25, x: 27, y: 46, yawDeg: 55, alive: true }, // 6.6m Stinger crossfire with Viper!
          { tick: 60, x: 27, y: 45, yawDeg: 60, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 27, y: 46, yawDeg: 55, alive: true },
          { tick: 25, x: 27, y: 46, yawDeg: 55, alive: true },
          { tick: 60, x: 26, y: 34, yawDeg: 170, alive: true },
        ],
      },
      {
        id: "def-gecko-b",
        name: "DEF-3",
        agent: "Gekko",
        role: "Initiator",
        side: "defender",
        weapon: "Spectre",
        weaponClass: "smg",
        fovDeg: 80,
        sightRangeM: 28,
        actualPath: [
          { tick: 0, x: 15, y: 33, yawDeg: 90, alive: true },
          { tick: 25, x: 15, y: 34, yawDeg: 90, alive: true },
          { tick: 60, x: 16, y: 28, yawDeg: 95, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 15, y: 33, yawDeg: 90, alive: true },
          { tick: 25, x: 15, y: 34, yawDeg: 90, alive: true }, // 17.3m long-range 1v1 heavily favors Skye's Vandal!
          { tick: 33, x: 15, y: 34, yawDeg: 90, alive: false },
          { tick: 60, x: 15, y: 34, yawDeg: 90, alive: false },
        ],
      },
      {
        id: "def-raze-a",
        name: "DEF-4",
        agent: "Raze",
        role: "Duelist",
        side: "defender",
        weapon: "Stinger",
        weaponClass: "smg",
        fovDeg: 80,
        sightRangeM: 26,
        actualPath: [
          { tick: 0, x: 74, y: 26, yawDeg: 100, alive: true },
          { tick: 25, x: 72, y: 28, yawDeg: 140, alive: true },
          { tick: 60, x: 46, y: 22, yawDeg: 180, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 74, y: 26, yawDeg: 100, alive: true },
          { tick: 25, x: 73, y: 28, yawDeg: 145, alive: true },
          { tick: 60, x: 48, y: 22, yawDeg: 180, alive: true },
        ],
      },
    ],
    utilities: [
      {
        id: "bnd-opt-hk-smoke",
        side: "attacker",
        casterId: "c9-brim",
        casterName: "Brimstone",
        abilityName: "Sky Smoke (Hookah)",
        kind: "smoke",
        mode: "optimal",
        startTick: 21,
        endTick: 41,
        x: 33,
        y: 51,
        radiusUnits: 6.2,
      },
      {
        id: "bnd-opt-flash",
        side: "attacker",
        casterId: "c9-skye",
        casterName: "Skye",
        abilityName: "Guiding Light (B-Long)",
        kind: "flash",
        mode: "optimal",
        startTick: 24,
        endTick: 28,
        x: 16,
        y: 38,
        radiusUnits: 5.5,
      },
      {
        id: "bnd-act-early-flash",
        side: "attacker",
        casterId: "c9-skye",
        casterName: "Skye",
        abilityName: "Guiding Light (Early)",
        kind: "flash",
        mode: "actual",
        startTick: 16,
        endTick: 20,
        x: 33,
        y: 50,
        radiusUnits: 5.0,
      },
    ],
    events: [
      { seq: 1, roundClockSec: 85, type: "round-clock-tick", zone: "Garden", summary: "Anti-eco rifle bonus vs Defenders Stinger/Shorty buy", mode: "both" },
      { seq: 2, roundClockSec: 66, type: "info-contact", actorId: "c9-skye", zone: "Hookah", summary: "Hookah jump-spot spots close-range shotgun/SMG stack", mode: "both" },
      { seq: 3, roundClockSec: 64, type: "utility-cast", actorId: "c9-brim", zone: "Hookah", summary: "Sky Smoke seals Hookah stack while attackers take B-Long rifles", mode: "optimal" },
      { seq: 4, roundClockSec: 64, type: "rotation-commit", actorId: "c9-raze-b", zone: "Garden", summary: "Team pivots to B-Long rifle lanes within 2.0s", mode: "optimal" },
      { seq: 5, roundClockSec: 60, type: "trade-window-check", actorId: "c9-skye", zone: "Hookah", summary: "Close-angle walk (< 7m) hits Shorty + Stinger crossfire", mode: "actual" },
      { seq: 6, roundClockSec: 60, type: "engagement-duel", actorId: "c9-skye", zone: "B Long", summary: "17.3m Vandal sightline + 10.6m Brimstone tether shreds eco Spectre", mode: "optimal" },
    ],
  },

  "haven-c-clutch": {
    schemaVersion: "grid.valorant.telemetry.v2",
    seriesId: "grid-vct-am-2026-s435",
    matchId: "match-c9-hav-r21",
    tournament: "VCT Americas Stage 2 — Scrim Film Room",
    patch: "10.04",
    scenarioId: "haven-c-clutch",
    title: "Haven · C-Long 1v3 Isolation Clutch",
    subtitle: "Slicing 3-angle C-Site crossfire into sequential 1v1 duels",
    archetype: "1vX Clutch Angle Isolation",
    mapName: "Haven",
    roundNumber: 21,
    scoreline: "10 – 10",
    situationLabel: "ATK 1v3 · High-Leverage Clutch",
    isClutch1vX: true,
    attackerBuyTier: "full_buy",
    defenderBuyTier: "full_buy",
    baselineWinProbBps: 3400,
    pivotTick: 32, // 0:53
    firstInfoContactTick: 24, // 1:01
    actualRotationCommitTick: 31, // 7.0s slow reposition
    optimalRotationCommitTick: 26, // 2.0s decisive commit
    actualSupportSpacingBaselineM: 18.2, // Represents cover-reset exposure distance in 1v3
    optimalSupportSpacingBaselineM: 8.8, // Tight cover-reset spacing for sequential 1v1s
    actualUtilitySyncErrorSec: 2.9,
    optimalUtilitySyncErrorSec: 0.2,
    coachingHeadline: "Smoke Garage connector and hug C-Long left wall to slice 3 sightlines into 1v1s",
    actualMistakeSummary:
      "Omen dry-swings center C-Long without smoking Garage, walking directly into 3 simultaneous defender sightlines (Platform, Back-Site, and Garage Window).",
    optimalFixSummary:
      "Omen smokes Garage connector at 0:56, uses C-Cubby wall geometry to shield Back-Site Sova, isolates Platform Killjoy 1v1 (1.7s cover reset), then clears remaining defenders sequentially.",
    teams: {
      attackers: { id: "team-c9", name: "Cloud9", tag: "C9" },
      defenders: { id: "team-opp", name: "Opposing Five", tag: "DEF" },
    },
    mapGeometry: {
      mapName: "Haven",
      metersPerUnit: 0.72,
      zones: [
        { id: "c-site", label: "C Site", x: 8, y: 14, width: 28, height: 28, kind: "site" },
        { id: "garage", label: "Garage", x: 38, y: 34, width: 16, height: 22, kind: "lane" },
        { id: "c-long", label: "C Long", x: 12, y: 46, width: 16, height: 34, kind: "lane" },
        { id: "c-cubby", label: "C Cubby", x: 8, y: 50, width: 7, height: 12, kind: "lane" },
        { id: "b-site", label: "B Site", x: 56, y: 20, width: 16, height: 22, kind: "site" },
        { id: "a-site", label: "A Site", x: 76, y: 16, width: 16, height: 24, kind: "site" },
        { id: "mid-window", label: "Mid Courtyard", x: 52, y: 54, width: 20, height: 20, kind: "lane" },
        { id: "atk-spawn", label: "ATK Spawn", x: 32, y: 82, width: 34, height: 10, kind: "spawn" },
      ],
      walls: [
        { id: "hav-n", x1: 6, y1: 10, x2: 94, y2: 10, kind: "wall" },
        { id: "hav-s", x1: 6, y1: 92, x2: 94, y2: 92, kind: "wall" },
        { id: "hav-w", x1: 6, y1: 10, x2: 6, y2: 92, kind: "wall" },
        { id: "hav-e", x1: 94, y1: 10, x2: 94, y2: 92, kind: "wall" },
        // C-Long / Garage dividing wall with Garage connector open y=34..45
        { id: "hav-clong-e", x1: 31, y1: 47, x2: 31, y2: 76, kind: "wall" },
        // C-Site central pillar (Radianite box) — crucial for isolating Back-Site from C-Long left wall!
        { id: "hav-c-box-1", x1: 14, y1: 35, x2: 20, y2: 35, kind: "box" },
        { id: "hav-c-box-2", x1: 14, y1: 35, x2: 14, y2: 39, kind: "box" },
        // Garage north wall
        { id: "hav-gar-n", x1: 38, y1: 30, x2: 54, y2: 30, kind: "wall" },
        // Garage east wall
        { id: "hav-gar-e", x1: 54, y1: 18, x2: 54, y2: 52, kind: "wall" },
        // B-A separator
        { id: "hav-ba-div", x1: 74, y1: 14, x2: 74, y2: 52, kind: "wall" },
      ],
      callouts: [
        { label: "C Back-Site", x: 14, y: 19 },
        { label: "C Site", x: 24, y: 24, emphasize: true },
        { label: "C Plat", x: 30, y: 28 },
        { label: "Garage", x: 46, y: 42 },
        { label: "C Cubby", x: 11, y: 56 },
        { label: "C Long", x: 20, y: 66 },
        { label: "B Site", x: 64, y: 30, emphasize: true },
        { label: "A Site", x: 84, y: 26, emphasize: true },
      ],
    },
    players: [
      {
        id: "c9-omen-clutch",
        name: "v1c",
        agent: "Omen",
        role: "Controller",
        side: "attacker",
        weapon: "Vandal",
        weaponClass: "rifle",
        isFocusPlayer: true,
        fovDeg: 95,
        sightRangeM: 40,
        actualPath: [
          { tick: 0, x: 20, y: 76, yawDeg: 270, alive: true },
          { tick: 18, x: 20, y: 62, yawDeg: 270, alive: true },
          { tick: 24, x: 22, y: 52, yawDeg: 275, alive: true },
          { tick: 32, x: 24, y: 43, yawDeg: 280, alive: true }, // Swings wide center: exposed to Back-Site, Platform, AND Garage (3 sightlines!)
          { tick: 37, x: 24, y: 41, yawDeg: 280, alive: false },
          { tick: 60, x: 24, y: 41, yawDeg: 280, alive: false },
        ],
        optimalPath: [
          { tick: 0, x: 20, y: 76, yawDeg: 270, alive: true },
          { tick: 18, x: 17, y: 62, yawDeg: 275, alive: true },
          { tick: 24, x: 16, y: 52, yawDeg: 280, alive: true },
          { tick: 32, x: 15, y: 44, yawDeg: 312, alive: true }, // Hugs left wall behind box: shields Back-Site Sova; smoke shields Garage Jett; ONLY Platform Killjoy exposed (1v1!)
          { tick: 43, x: 18, y: 39, yawDeg: 255, alive: true }, // Steps wide to take Back-Site 1v1
          { tick: 54, x: 24, y: 32, yawDeg: 25, alive: true }, // Turns on Garage last 1v1
          { tick: 60, x: 23, y: 26, yawDeg: 20, alive: true },
        ],
      },
      // 3 Alive Defenders
      {
        id: "def-kj-plat",
        name: "DEF-1",
        agent: "Killjoy",
        role: "Sentinel",
        side: "defender",
        weapon: "Phantom",
        weaponClass: "rifle",
        fovDeg: 85,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 30, y: 27, yawDeg: 118, alive: true },
          { tick: 32, x: 29, y: 27, yawDeg: 118, alive: true }, // Angle 1: Platform -> C-Long
          { tick: 60, x: 28, y: 28, yawDeg: 120, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 30, y: 27, yawDeg: 118, alive: true },
          { tick: 32, x: 29, y: 27, yawDeg: 118, alive: true }, // Isolated 1v1 duel #1
          { tick: 36, x: 29, y: 27, yawDeg: 118, alive: false },
          { tick: 60, x: 29, y: 27, yawDeg: 118, alive: false },
        ],
      },
      {
        id: "def-sova-back",
        name: "DEF-2",
        agent: "Sova",
        role: "Initiator",
        side: "defender",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 85,
        sightRangeM: 38,
        actualPath: [
          { tick: 0, x: 14, y: 21, yawDeg: 68, alive: true },
          { tick: 32, x: 15, y: 21, yawDeg: 68, alive: true }, // Angle 2: sees center (24, 43) around the right edge of box!
          { tick: 60, x: 15, y: 22, yawDeg: 70, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 14, y: 21, yawDeg: 68, alive: true },
          { tick: 32, x: 15, y: 21, yawDeg: 68, alive: true }, // Blocked by C-Site box at y=35 from left-wall Omen at (15, 44)!
          { tick: 43, x: 16, y: 23, yawDeg: 78, alive: true }, // Isolated 1v1 duel #2
          { tick: 47, x: 16, y: 23, yawDeg: 78, alive: false },
          { tick: 60, x: 16, y: 23, yawDeg: 78, alive: false },
        ],
      },
      {
        id: "def-jett-gar",
        name: "DEF-3",
        agent: "Jett",
        role: "Duelist",
        side: "defender",
        weapon: "Vandal",
        weaponClass: "rifle",
        fovDeg: 85,
        sightRangeM: 36,
        actualPath: [
          { tick: 0, x: 43, y: 41, yawDeg: 175, alive: true },
          { tick: 32, x: 40, y: 40, yawDeg: 170, alive: true }, // Angle 3: Garage connector directly sees (24, 43)!
          { tick: 60, x: 36, y: 39, yawDeg: 175, alive: true },
        ],
        optimalPath: [
          { tick: 0, x: 43, y: 41, yawDeg: 175, alive: true },
          { tick: 32, x: 40, y: 40, yawDeg: 170, alive: true }, // Completely occluded by Omen Garage smoke at (33, 41)!
          { tick: 54, x: 36, y: 38, yawDeg: 195, alive: true }, // Isolated 1v1 duel #3 after smoke fades
          { tick: 58, x: 36, y: 38, yawDeg: 195, alive: false },
          { tick: 60, x: 36, y: 38, yawDeg: 195, alive: false },
        ],
      },
    ],
    utilities: [
      {
        id: "hav-opt-gar-smoke",
        side: "attacker",
        casterId: "c9-omen-clutch",
        casterName: "Omen",
        abilityName: "Dark Cover (Garage)",
        kind: "smoke",
        mode: "optimal",
        startTick: 29,
        endTick: 49,
        x: 33,
        y: 41,
        radiusUnits: 6.4,
      },
      {
        id: "hav-opt-paranoia",
        side: "attacker",
        casterId: "c9-omen-clutch",
        casterName: "Omen",
        abilityName: "Paranoia (C-Plat)",
        kind: "flash",
        mode: "optimal",
        startTick: 31,
        endTick: 35,
        x: 29,
        y: 28,
        radiusUnits: 5.5,
      },
    ],
    events: [
      { seq: 1, roundClockSec: 85, type: "round-clock-tick", zone: "C Long", summary: "Omen enters 1v3 clutch with Dark Cover + Paranoia ready", mode: "both" },
      { seq: 2, roundClockSec: 61, type: "info-contact", actorId: "c9-omen-clutch", zone: "C Long", summary: "Footsteps confirm Garage swing + two anchors on C-Site", mode: "both" },
      { seq: 3, roundClockSec: 56, type: "utility-cast", actorId: "c9-omen-clutch", zone: "Garage", summary: "Dark Cover seals Garage crossfire for 20s isolation window", mode: "optimal" },
      { seq: 4, roundClockSec: 53, type: "engagement-duel", actorId: "c9-omen-clutch", zone: "C Long", summary: "Wide dry-swing exposes 3 simultaneous sightlines (Platform + Back + Garage)", mode: "actual" },
      { seq: 5, roundClockSec: 53, type: "engagement-duel", actorId: "c9-omen-clutch", zone: "C Site", summary: "Left-wall geometry + Paranoia isolates Killjoy 1v1 on Platform", mode: "optimal" },
      { seq: 6, roundClockSec: 42, type: "engagement-duel", actorId: "c9-omen-clutch", zone: "C Back-Site", summary: "Clean 1.7s cover reset converts isolated Sova 1v1", mode: "optimal" },
      { seq: 7, roundClockSec: 31, type: "engagement-duel", actorId: "c9-omen-clutch", zone: "Garage", summary: "Final isolated 1v1 closes Garage retake after smoke fade", mode: "optimal" },
    ],
  },
};

export const SCENARIO_IDS: ScenarioId[] = [
  "ascent-mid-market",
  "lotus-a-rubble",
  "bind-hookah-antieco",
  "haven-c-clutch",
];

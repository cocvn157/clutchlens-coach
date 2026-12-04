import { describe, expect, it } from "vitest";
import {
  ANTI_ECO_DANGER_DIST_M,
  RIFLE_RUN_SPEED_MPS,
  TOTAL_TICKS,
  TRADE_DISTANCE_MAX_M,
  TRADE_WINDOW_OPTIMAL_SEC,
  angularDiffDeg,
  classifyTradeStatus,
  compareCounterfactual,
  distanceUnits,
  evaluateTick,
  fnv1a32,
  formatRoundClock,
  getDefaultWhatIf,
  interpolatePath,
  isBlockedBySmokes,
  isBlockedByWalls,
  isInVisionCone,
  pointToSegmentDistance,
  segmentsIntersect,
  simulateTimeline,
} from "../engine/clutchLensEngine";
import { getScenarioFeed } from "../engine/gridAdapter";
import { SCENARIO_IDS } from "../engine/matchData";

describe("ClutchLens geometry & line-of-sight primitives", () => {
  it("detects crossing 2D wall segments accurately", () => {
    expect(
      segmentsIntersect(
        { x: 0, y: 0 },
        { x: 10, y: 10 },
        { x: 0, y: 10 },
        { x: 10, y: 0 }
      )
    ).toBe(true);
  });

  it("returns false for parallel non-intersecting segments", () => {
    expect(
      segmentsIntersect(
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 0, y: 5 },
        { x: 10, y: 5 }
      )
    ).toBe(false);
  });

  it("computes exact point-to-segment distance for smoke sphere occlusion", () => {
    const dist = pointToSegmentDistance(
      { x: 5, y: 3 },
      { x: 0, y: 0 },
      { x: 10, y: 0 }
    );
    expect(dist).toBeCloseTo(3.0, 5);
  });

  it("handles degenerate zero-length segment in pointToSegmentDistance", () => {
    expect(
      pointToSegmentDistance({ x: 3, y: 4 }, { x: 0, y: 0 }, { x: 0, y: 0 })
    ).toBeCloseTo(5.0, 5);
  });

  it("detects wall occlusion via isBlockedByWalls", () => {
    const walls = [{ id: "w1", x1: 5, y1: 0, x2: 5, y2: 10 }];
    expect(isBlockedByWalls({ x: 2, y: 5 }, { x: 8, y: 5 }, walls)).toBe(true);
    expect(isBlockedByWalls({ x: 2, y: 12 }, { x: 8, y: 12 }, walls)).toBe(false);
  });

  it("detects active smoke occlusion and ignores non-smoke utility", () => {
    const smoke = [
      {
        id: "s1",
        side: "attacker" as const,
        casterName: "Omen",
        abilityName: "Dark Cover",
        kind: "smoke" as const,
        x: 50,
        y: 50,
        radiusUnits: 6,
        remainingSec: 12,
      },
    ];
    const flash = [{ ...smoke[0], kind: "flash" as const }];
    expect(isBlockedBySmokes({ x: 30, y: 50 }, { x: 70, y: 50 }, smoke)).toBe(true);
    expect(isBlockedBySmokes({ x: 30, y: 50 }, { x: 70, y: 50 }, flash)).toBe(false);
    expect(isBlockedBySmokes({ x: 30, y: 65 }, { x: 70, y: 65 }, smoke)).toBe(false);
  });

  it("computes normalized shortest angular difference across 0/360 wrap", () => {
    expect(angularDiffDeg(350, 10)).toBeCloseTo(20, 5);
    expect(angularDiffDeg(10, 350)).toBeCloseTo(20, 5);
    expect(angularDiffDeg(90, 270)).toBeCloseTo(180, 5);
  });

  it("checks target inside FOV vision cone and rejects out-of-range or behind targets", () => {
    const viewer = { x: 20, y: 20 };
    expect(isInVisionCone(viewer, 0, 80, 30, { x: 40, y: 20 }, 0.72)).toBe(true);
    expect(isInVisionCone(viewer, 0, 80, 30, { x: 5, y: 20 }, 0.72)).toBe(false);
    expect(isInVisionCone(viewer, 0, 80, 10, { x: 50, y: 20 }, 0.72)).toBe(false);
  });

  it("computes Euclidean unit distance correctly", () => {
    expect(distanceUnits({ x: 10, y: 10 }, { x: 13, y: 14 })).toBeCloseTo(5.0, 5);
  });

  it("interpolates player trajectories piecewise-linearly and clamps bounds", () => {
    const path = [
      { tick: 0, x: 10, y: 80, yawDeg: 350, alive: true },
      { tick: 10, x: 30, y: 60, yawDeg: 10, alive: true },
    ];
    const mid = interpolatePath(path, 5);
    expect(mid.x).toBeCloseTo(20, 5);
    expect(mid.y).toBeCloseTo(70, 5);
    expect(mid.yawDeg).toBeCloseTo(0, 5);
    expect(mid.alive).toBe(true);
  });

  it("formats round clock strings cleanly from 85s to 25s", () => {
    expect(formatRoundClock(85)).toBe("1:25");
    expect(formatRoundClock(60)).toBe("1:00");
    expect(formatRoundClock(56)).toBe("0:56");
    expect(formatRoundClock(25)).toBe("0:25");
  });
});

describe("Trade-window classification & deterministic hashing", () => {
  it("classifies <= 2.2s and < 14m as tradeable", () => {
    expect(classifyTradeStatus(TRADE_WINDOW_OPTIMAL_SEC, 11.8, false)).toBe("tradeable");
    expect(classifyTradeStatus(1.5, 8.1, false)).toBe("tradeable");
  });

  it("classifies 2.3s..3.5s within 17.5m as marginal", () => {
    expect(classifyTradeStatus(2.8, 15.1, false)).toBe("marginal");
  });

  it("classifies > 3.5s or >= 17.5m as untradeable dry-peek", () => {
    expect(classifyTradeStatus(3.8, 18.9, false)).toBe("untradeable");
    expect(classifyTradeStatus(2.0, 18.0, false)).toBe("untradeable");
  });

  it("classifies solo 1vX clutch as solo_reset", () => {
    expect(classifyTradeStatus(1.6, 8.5, true)).toBe("solo_reset");
  });

  it("produces deterministic 8-hex FNV-1a digests", () => {
    const h1 = fnv1a32("ascent-mid-market|optimal|10.40");
    const h2 = fnv1a32("ascent-mid-market|optimal|10.40");
    const h3 = fnv1a32("ascent-mid-market|actual|18.80");
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe("Per-scenario mid-round geometry, crossfire isolation & anti-eco physics", () => {
  it("Ascent actual pivot exposes 2 crossfire sightlines (Tree + Market); optimal isolates 1v1 via Market smoke", () => {
    const cmp = compareCounterfactual("ascent-mid-market");
    expect(cmp.actual.pivotSnapshot.exposedSightlines).toBe(2);
    expect(cmp.optimal.pivotSnapshot.exposedSightlines).toBe(1);
    expect(cmp.optimal.pivotSnapshot.angleIsolationScore).toBeGreaterThan(
      cmp.actual.pivotSnapshot.angleIsolationScore
    );
    expect(cmp.actual.pivotSnapshot.tradeStatus).toBe("untradeable");
    expect(cmp.optimal.pivotSnapshot.tradeStatus).toBe("tradeable");
  });

  it("Lotus actual pivot exposes 2 crossfire sightlines (Stairs + A-Door); optimal isolates 1v1 via Poison Cloud", () => {
    const cmp = compareCounterfactual("lotus-a-rubble");
    expect(cmp.actual.pivotSnapshot.exposedSightlines).toBe(2);
    expect(cmp.optimal.pivotSnapshot.exposedSightlines).toBe(1);
    expect(cmp.optimal.pivotSnapshot.tradeRefragTimeSec).toBeLessThanOrEqual(
      TRADE_WINDOW_OPTIMAL_SEC
    );
    expect(cmp.actual.pivotSnapshot.tradeRefragTimeSec).toBeGreaterThan(3.0);
  });

  it("Bind actual pivot falls into < 12m Hookah Shorty/Stinger trap; optimal stays >= 15m safe rifle line", () => {
    const cmp = compareCounterfactual("bind-hookah-antieco");
    expect(cmp.actual.pivotSnapshot.minCloseWeaponDistM).toBeLessThan(ANTI_ECO_DANGER_DIST_M);
    expect(cmp.actual.pivotSnapshot.antiEcoRiskScore).toBeGreaterThanOrEqual(70);
    expect(cmp.optimal.pivotSnapshot.minCloseWeaponDistM).toBeGreaterThanOrEqual(15.0);
    expect(cmp.optimal.pivotSnapshot.antiEcoRiskScore).toBeLessThanOrEqual(15);
    expect(cmp.actual.pivotSnapshot.exposedSightlines).toBe(2);
    expect(cmp.optimal.pivotSnapshot.exposedSightlines).toBe(1);
  });

  it("Haven 1v3 clutch actual dry-swing exposes all 3 defenders; optimal left-wall + Garage smoke isolates 1v1", () => {
    const cmp = compareCounterfactual("haven-c-clutch");
    expect(cmp.actual.pivotSnapshot.exposedSightlines).toBe(3);
    expect(cmp.actual.pivotSnapshot.angleIsolationScore).toBeLessThanOrEqual(20);
    expect(cmp.optimal.pivotSnapshot.exposedSightlines).toBe(1);
    expect(cmp.optimal.pivotSnapshot.angleIsolationScore).toBeGreaterThanOrEqual(90);
    expect(cmp.optimal.pivotSnapshot.tradeStatus).toBe("solo_reset");
  });
});

describe("Strict 5-factor basis-point conservation & replay determinism across all 4 scenarios", () => {
  for (const scenarioId of SCENARIO_IDS) {
    it(`maintains exact 0 bps drift across all 61 ticks on ${scenarioId} (actual & optimal)`, () => {
      const cmp = compareCounterfactual(scenarioId);
      expect(cmp.actual.ticks).toHaveLength(TOTAL_TICKS);
      expect(cmp.optimal.ticks).toHaveLength(TOTAL_TICKS);
      expect(cmp.actual.conservationValid).toBe(true);
      expect(cmp.optimal.conservationValid).toBe(true);
      expect(cmp.actual.maxConservationDriftBps).toBe(0);
      expect(cmp.optimal.maxConservationDriftBps).toBe(0);

      for (const snap of [...cmp.actual.ticks, ...cmp.optimal.ticks]) {
        expect(snap.attribution).toHaveLength(5);
        const sum = snap.attribution.reduce((a, f) => a + f.deltaBps, 0);
        expect(sum).toBe(snap.rawDeltaBps);
        expect(snap.winProbBps).toBeGreaterThanOrEqual(500);
        expect(snap.winProbBps).toBeLessThanOrEqual(9500);
      }
    });

    it(`produces strictly positive counterfactual uplift on ${scenarioId} at pivot and end-of-window`, () => {
      const cmp = compareCounterfactual(scenarioId);
      expect(cmp.pivotDeltaBps).toBeGreaterThan(400);
      expect(cmp.endDeltaBps).toBeGreaterThan(200);
      expect(cmp.biggestGainFactor.gainBps).toBeGreaterThan(0);
    });

    it(`emits bit-identical replay digests on repeated runs of ${scenarioId}`, () => {
      const runA = simulateTimeline(scenarioId, "optimal");
      const runB = simulateTimeline(scenarioId, "optimal");
      expect(runA.replayDigestHex).toBe(runB.replayDigestHex);
      expect(runA.pivotSnapshot.winProbBps).toBe(runB.pivotSnapshot.winProbBps);
    });
  }
});

describe("What-If slider monotonicity invariants", () => {
  for (const scenarioId of SCENARIO_IDS) {
    it(`monotonically improves tradeSpacing bps when tightening supportSpacingM on ${scenarioId}`, () => {
      const feed = getScenarioFeed(scenarioId);
      const base = getDefaultWhatIf(scenarioId, "optimal");
      const spacings = [20, 16, 13, 10, 8];
      let prevBps = -Infinity;
      for (const s of spacings) {
        const snap = evaluateTick(feed, feed.pivotTick, "optimal", {
          ...base,
          supportSpacingM: s,
        });
        const factor = snap.attribution.find((f) => f.key === "tradeSpacing")!;
        expect(factor.deltaBps).toBeGreaterThanOrEqual(prevBps);
        prevBps = factor.deltaBps;
      }
    });

    it(`monotonically improves rotationLatency bps when reducing rotationTriggerDelaySec on ${scenarioId}`, () => {
      const feed = getScenarioFeed(scenarioId);
      const base = getDefaultWhatIf(scenarioId, "optimal");
      const delays = [8.5, 6.0, 4.0, 2.5, 1.5];
      let prevBps = -Infinity;
      for (const d of delays) {
        const snap = evaluateTick(feed, feed.pivotTick, "optimal", {
          ...base,
          rotationTriggerDelaySec: d,
        });
        const factor = snap.attribution.find((f) => f.key === "rotationLatency")!;
        expect(factor.deltaBps).toBeGreaterThanOrEqual(prevBps);
        prevBps = factor.deltaBps;
      }
    });

    it(`monotonically improves utilitySync bps as utilitySyncShiftSec moves closer to 0 on ${scenarioId}`, () => {
      const feed = getScenarioFeed(scenarioId);
      const base = getDefaultWhatIf(scenarioId, "optimal");
      const offsets = [3.0, 2.0, 1.0, 0.0];
      let prevBps = -Infinity;
      for (const off of offsets) {
        const snap = evaluateTick(feed, feed.pivotTick, "optimal", {
          ...base,
          utilitySyncShiftSec: off,
        });
        const factor = snap.attribution.find((f) => f.key === "utilitySync")!;
        expect(factor.deltaBps).toBeGreaterThanOrEqual(prevBps);
        prevBps = factor.deltaBps;
      }
    });
  }

  it("changes replay digest when any What-If parameter shifts", () => {
    const a = simulateTimeline("ascent-mid-market", "optimal", { supportSpacingM: 10.4 });
    const b = simulateTimeline("ascent-mid-market", "optimal", { supportSpacingM: 17.5 });
    expect(a.replayDigestHex).not.toBe(b.replayDigestHex);
    expect(a.pivotSnapshot.winProbBps).toBeGreaterThan(b.pivotSnapshot.winProbBps);
  });

  it("checks exact rifle run speed constant and max trade threshold constants", () => {
    expect(RIFLE_RUN_SPEED_MPS).toBe(5.4);
    expect(TRADE_DISTANCE_MAX_M).toBe(14.0);
    expect(TRADE_WINDOW_OPTIMAL_SEC).toBe(2.2);
  });
});

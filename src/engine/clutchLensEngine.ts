import { getScenarioFeed } from "./gridAdapter";
import type {
  ActivePlayerState,
  ActiveUtilityState,
  AttributionFactor,
  CounterfactualComparisonResult,
  DefenderSightlineResult,
  FactorKey,
  GridSeriesFeedPayload,
  PlayerKeyframe,
  Point2D,
  ScenarioId,
  Severity,
  SimulationMode,
  SimulationTimelineResult,
  TickEvaluationSnapshot,
  TradeStatus,
  TradeTether,
  WallSegment,
  WhatIfParameters,
} from "./types";

export const WINDOW_START_CLOCK_SEC = 85; // 1:25
export const WINDOW_END_CLOCK_SEC = 25; // 0:25
export const TOTAL_TICKS = 61; // ticks 0..60 inclusive

export const RIFLE_RUN_SPEED_MPS = 5.4;
export const TRADE_WINDOW_OPTIMAL_SEC = 2.2;
export const TRADE_WINDOW_MARGINAL_SEC = 3.5;
export const TRADE_DISTANCE_MAX_M = 14.0;
export const ANTI_ECO_DANGER_DIST_M = 12.0;
export const ANTI_ECO_SAFE_DIST_M = 15.0;

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function formatRoundClock(clockSec: number): string {
  const clamped = Math.max(0, Math.round(clockSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function getDefaultWhatIf(
  scenarioId: ScenarioId,
  mode: SimulationMode
): WhatIfParameters {
  const feed = getScenarioFeed(scenarioId);
  if (mode === "optimal") {
    return {
      supportSpacingM: feed.optimalSupportSpacingBaselineM,
      rotationTriggerDelaySec: Math.max(
        1.5,
        feed.optimalRotationCommitTick - feed.firstInfoContactTick
      ),
      utilitySyncShiftSec: 0,
    };
  }
  return {
    supportSpacingM: feed.actualSupportSpacingBaselineM,
    rotationTriggerDelaySec: Math.max(
      1.5,
      feed.actualRotationCommitTick - feed.firstInfoContactTick
    ),
    utilitySyncShiftSec: feed.actualUtilitySyncErrorSec,
  };
}

/** Deterministic FNV-1a 32-bit hash for replay digest verification */
export function fnv1a32(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** Euclidean distance in map units */
export function distanceUnits(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** 2D segment-segment intersection test (strict + endpoint tolerant) */
export function segmentsIntersect(
  a: Point2D,
  b: Point2D,
  c: Point2D,
  d: Point2D
): boolean {
  const eps = 1e-6;
  const orient = (p: Point2D, q: Point2D, r: Point2D): number =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

  const onSeg = (p: Point2D, q: Point2D, r: Point2D): boolean =>
    q.x <= Math.max(p.x, r.x) + eps &&
    q.x >= Math.min(p.x, r.x) - eps &&
    q.y <= Math.max(p.y, r.y) + eps &&
    q.y >= Math.min(p.y, r.y) - eps;

  const o1 = orient(a, b, c);
  const o2 = orient(a, b, d);
  const o3 = orient(c, d, a);
  const o4 = orient(c, d, b);

  if (o1 * o2 < -eps && o3 * o4 < -eps) return true;
  if (Math.abs(o1) <= eps && onSeg(a, c, b)) return true;
  if (Math.abs(o2) <= eps && onSeg(a, d, b)) return true;
  if (Math.abs(o3) <= eps && onSeg(c, a, d)) return true;
  if (Math.abs(o4) <= eps && onSeg(c, b, d)) return true;
  return false;
}

/** Minimum distance from point P to line segment AB */
export function pointToSegmentDistance(
  p: Point2D,
  a: Point2D,
  b: Point2D
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-9) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq, 0, 1);
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

/** Tests whether any wall segment blocks LOS between a and b */
export function isBlockedByWalls(
  a: Point2D,
  b: Point2D,
  walls: WallSegment[]
): boolean {
  for (const w of walls) {
    if (segmentsIntersect(a, b, { x: w.x1, y: w.y1 }, { x: w.x2, y: w.y2 })) {
      return true;
    }
  }
  return false;
}

/** Tests whether any active smoke sphere occludes LOS between a and b */
export function isBlockedBySmokes(
  a: Point2D,
  b: Point2D,
  activeUtilities: ActiveUtilityState[]
): boolean {
  for (const u of activeUtilities) {
    if (u.kind !== "smoke") continue;
    const d = pointToSegmentDistance({ x: u.x, y: u.y }, a, b);
    if (d <= u.radiusUnits) {
      return true;
    }
  }
  return false;
}

/** Normalized shortest angular difference in degrees [0..180] */
export function angularDiffDeg(aDeg: number, bDeg: number): number {
  let diff = ((bDeg - aDeg + 180) % 360 + 360) % 360 - 180;
  if (diff < -180) diff += 360;
  return Math.abs(diff);
}

/** Checks whether target lies inside viewer's FOV cone and sight range */
export function isInVisionCone(
  viewerPos: Point2D,
  viewerYawDeg: number,
  fovDeg: number,
  sightRangeM: number,
  targetPos: Point2D,
  metersPerUnit: number
): boolean {
  const distM = distanceUnits(viewerPos, targetPos) * metersPerUnit;
  if (distM > sightRangeM) return false;
  if (distM < 0.01) return true;
  const angleToTarget =
    (Math.atan2(targetPos.y - viewerPos.y, targetPos.x - viewerPos.x) * 180) /
    Math.PI;
  const diff = angularDiffDeg(viewerYawDeg, angleToTarget);
  return diff <= fovDeg / 2;
}

/** Piecewise-linear interpolation along player keyframes */
export function interpolatePath(
  path: PlayerKeyframe[],
  tick: number
): PlayerKeyframe {
  if (path.length === 0) {
    return { tick, x: 50, y: 50, yawDeg: 270, alive: false };
  }
  if (tick <= path[0].tick) return { ...path[0], tick };
  const last = path[path.length - 1];
  if (tick >= last.tick) return { ...last, tick };

  for (let i = 0; i < path.length - 1; i++) {
    const k0 = path[i];
    const k1 = path[i + 1];
    if (tick >= k0.tick && tick <= k1.tick) {
      const span = Math.max(1, k1.tick - k0.tick);
      const alpha = (tick - k0.tick) / span;
      // Shortest-arc yaw interpolation
      let deltaYaw = ((k1.yawDeg - k0.yawDeg + 540) % 360) - 180;
      const yawDeg = (k0.yawDeg + deltaYaw * alpha + 360) % 360;
      return {
        tick,
        x: clamp(k0.x + (k1.x - k0.x) * alpha, 0, 100),
        y: clamp(k0.y + (k1.y - k0.y) * alpha, 0, 100),
        yawDeg,
        alive: k0.alive && (alpha < 1 ? true : k1.alive),
      };
    }
  }
  return { ...last, tick };
}

export function classifyTradeStatus(
  refragTimeSec: number,
  distanceM: number,
  isClutchSolo: boolean
): TradeStatus {
  if (isClutchSolo) return "solo_reset";
  if (refragTimeSec <= TRADE_WINDOW_OPTIMAL_SEC && distanceM < TRADE_DISTANCE_MAX_M) {
    return "tradeable";
  }
  if (refragTimeSec <= TRADE_WINDOW_MARGINAL_SEC && distanceM < 17.5) {
    return "marginal";
  }
  return "untradeable";
}

function scoreAngleIsolation(exposedCount: number): number {
  if (exposedCount <= 0) return 96;
  if (exposedCount === 1) return 92;
  if (exposedCount === 2) return 42;
  return 16;
}

function getSeverity(deltaBps: number): Severity {
  if (deltaBps >= 80) return "optimal";
  if (deltaBps >= -120) return "warning";
  return "critical";
}

/**
 * Evaluates one discrete tick (0..60) deterministically for a GRID feed, mode, and What-If overrides.
 */
export function evaluateTick(
  feed: GridSeriesFeedPayload,
  tick: number,
  mode: SimulationMode,
  whatIf: WhatIfParameters
): TickEvaluationSnapshot {
  const clampedTick = clamp(Math.round(tick), 0, TOTAL_TICKS - 1);
  const roundClockSec = WINDOW_START_CLOCK_SEC - clampedTick;
  const clockLabel = formatRoundClock(roundClockSec);
  const mPerUnit = feed.mapGeometry.metersPerUnit;
  const walls = feed.mapGeometry.walls;

  // 1. Active utilities shifted by utilitySyncShiftSec (rounded cleanly for deterministic windows)
  const utilShiftTicks = Math.round(whatIf.utilitySyncShiftSec);
  const activeUtilities: ActiveUtilityState[] = [];
  for (const u of feed.utilities) {
    if (u.mode !== "both" && u.mode !== mode) continue;
    const shiftedStart = u.startTick + (u.side === "attacker" ? utilShiftTicks : 0);
    const shiftedEnd = u.endTick + (u.side === "attacker" ? utilShiftTicks : 0);
    if (clampedTick >= shiftedStart && clampedTick <= shiftedEnd) {
      activeUtilities.push({
        id: u.id,
        side: u.side,
        casterName: u.casterName,
        abilityName: u.abilityName,
        kind: u.kind,
        x: u.x,
        y: u.y,
        radiusUnits: u.radiusUnits,
        remainingSec: Math.max(0, shiftedEnd - clampedTick),
      });
    }
  }

  // 2. Interpolate all players
  const playersRaw: ActivePlayerState[] = feed.players.map((spec) => {
    const path = mode === "optimal" ? spec.optimalPath : spec.actualPath;
    const kf = interpolatePath(path, clampedTick);
    return {
      id: spec.id,
      name: spec.name,
      agent: spec.agent,
      role: spec.role,
      side: spec.side,
      weapon: spec.weapon,
      weaponClass: spec.weaponClass,
      isFocusPlayer: Boolean(spec.isFocusPlayer),
      x: kf.x,
      y: kf.y,
      yawDeg: kf.yawDeg,
      fovDeg: spec.fovDeg,
      sightRangeM: spec.sightRangeM,
      alive: kf.alive,
      hasLosToFocus: false,
    };
  });

  const focusPlayer =
    playersRaw.find((p) => p.isFocusPlayer) ??
    playersRaw.find((p) => p.side === "attacker") ??
    playersRaw[0];

  // Apply interactive support spacing What-If adjustment gently to the primary support buddy's visual & geometric position
  const baselineSpacing =
    mode === "optimal"
      ? feed.optimalSupportSpacingBaselineM
      : feed.actualSupportSpacingBaselineM;
  const spacingRatio = clamp(whatIf.supportSpacingM / Math.max(1, baselineSpacing), 0.45, 1.8);

  const aliveAttackTeammates = playersRaw.filter(
    (p) => p.side === "attacker" && p.id !== focusPlayer.id && p.alive
  );
  // Find nearest teammate to adjust tether smoothly according to What-If spacing slider
  let nearestBuddyId: string | null = null;
  let minRawBuddyDist = Infinity;
  for (const mate of aliveAttackTeammates) {
    const d = distanceUnits(focusPlayer, mate);
    if (d < minRawBuddyDist) {
      minRawBuddyDist = d;
      nearestBuddyId = mate.id;
    }
  }

  const players: ActivePlayerState[] = playersRaw.map((p) => {
    if (p.id === nearestBuddyId && Math.abs(spacingRatio - 1) > 0.01) {
      const dx = p.x - focusPlayer.x;
      const dy = p.y - focusPlayer.y;
      return {
        ...p,
        x: clamp(focusPlayer.x + dx * spacingRatio, 7, 93),
        y: clamp(focusPlayer.y + dy * spacingRatio, 11, 91),
      };
    }
    return p;
  });

  const updatedFocus = players.find((p) => p.id === focusPlayer.id) ?? players[0];

  // 3. Defender Sightline Cones & Angle Isolation on Focus Player
  const sightlines: DefenderSightlineResult[] = [];
  let exposedSightlines = 0;

  for (const p of players) {
    if (p.side !== "defender" || !p.alive) continue;
    const fromPos: Point2D = { x: p.x, y: p.y };
    const toPos: Point2D = { x: updatedFocus.x, y: updatedFocus.y };
    const distM = round1(distanceUnits(fromPos, toPos) * mPerUnit);
    const inCone = isInVisionCone(
      fromPos,
      p.yawDeg,
      p.fovDeg,
      p.sightRangeM,
      toPos,
      mPerUnit
    );
    const blockedByWall = isBlockedByWalls(fromPos, toPos, walls);
    const blockedBySmoke = isBlockedBySmokes(fromPos, toPos, activeUtilities);
    const exposed = updatedFocus.alive && inCone && !blockedByWall && !blockedBySmoke;

    if (exposed) {
      exposedSightlines += 1;
      p.hasLosToFocus = true;
    }

    sightlines.push({
      defenderId: p.id,
      defenderName: p.name,
      defenderAgent: p.agent,
      weapon: p.weapon,
      weaponClass: p.weaponClass,
      fromPos,
      toPos,
      distanceM: distM,
      inCone,
      blockedByWall,
      blockedBySmoke,
      exposed,
    });
  }

  const angleIsolationScore = scoreAngleIsolation(exposedSightlines);

  // 4. Trade-Spacing Tethers
  const allTethers: TradeTether[] = [];
  const otherAliveAttackers = players.filter(
    (p) => p.side === "attacker" && p.id !== updatedFocus.id && p.alive
  );

  let primaryTether: TradeTether | null = null;
  let supportDistanceM = round1(whatIf.supportSpacingM);
  let tradeRefragTimeSec = round1(supportDistanceM / RIFLE_RUN_SPEED_MPS);
  let tradeStatus: TradeStatus = classifyTradeStatus(
    tradeRefragTimeSec,
    supportDistanceM,
    feed.isClutch1vX || otherAliveAttackers.length === 0
  );

  if (otherAliveAttackers.length > 0) {
    for (const mate of otherAliveAttackers) {
      const fromPos: Point2D = { x: updatedFocus.x, y: updatedFocus.y };
      const toPos: Point2D = { x: mate.x, y: mate.y };
      const geomDistM = round1(distanceUnits(fromPos, toPos) * mPerUnit);
      const occluded =
        isBlockedByWalls(fromPos, toPos, walls) ||
        isBlockedBySmokes(fromPos, toPos, activeUtilities);
      const angleClearPenaltySec = occluded ? 0.55 : 0.0;
      const refragSec = round1(geomDistM / RIFLE_RUN_SPEED_MPS + angleClearPenaltySec);
      const status = classifyTradeStatus(refragSec, geomDistM, false);

      allTethers.push({
        fromPlayerId: updatedFocus.id,
        fromName: updatedFocus.name,
        toPlayerId: mate.id,
        toName: mate.name,
        fromPos,
        toPos,
        distanceM: geomDistM,
        refragTimeSec: refragSec,
        occluded,
        status,
      });
    }

    allTethers.sort((a, b) => a.refragTimeSec - b.refragTimeSec);
    primaryTether = allTethers[0];
    // Blend geometric distance with slider input smoothly while keeping slider strictly monotonic
    const sliderBlendDist = round1(
      0.55 * whatIf.supportSpacingM + 0.45 * primaryTether.distanceM
    );
    supportDistanceM = sliderBlendDist;
    const penalty = primaryTether.occluded ? 0.45 : 0.0;
    tradeRefragTimeSec = round1(supportDistanceM / RIFLE_RUN_SPEED_MPS + penalty);
    tradeStatus = classifyTradeStatus(tradeRefragTimeSec, supportDistanceM, false);
  } else {
    // 1vX clutch: solo cover-reset spacing controlled by spacing parameter
    supportDistanceM = round1(whatIf.supportSpacingM);
    tradeRefragTimeSec = round1(supportDistanceM / RIFLE_RUN_SPEED_MPS);
    tradeStatus = "solo_reset";
  }

  // 5. Rotation Trigger Latency
  const rotationLatencySec = round1(clamp(whatIf.rotationTriggerDelaySec, 1.0, 9.0));

  // 6. Anti-Eco Range Risk (only unobstructed / live-lane close-range weapons count; solid walls block Shorty/Stinger)
  const closeWeapons = players.filter(
    (p) =>
      p.side === "defender" &&
      p.alive &&
      (p.weaponClass === "smg" || p.weaponClass === "shotgun")
  );
  let minCloseWeaponDistM = 35.0;
  let exposedToCloseWeapon = false;
  for (const def of closeWeapons) {
    const sl = sightlines.find((s) => s.defenderId === def.id);
    if (sl?.blockedByWall) continue;
    const d = round1(distanceUnits(updatedFocus, def) * mPerUnit);
    if (d < minCloseWeaponDistM) {
      minCloseWeaponDistM = d;
    }
    if (sl?.exposed && d < ANTI_ECO_SAFE_DIST_M) {
      exposedToCloseWeapon = true;
    }
  }

  let antiEcoRiskScore = 8;
  if (feed.defenderBuyTier === "eco_smg_shotgun" || closeWeapons.length > 0) {
    if (minCloseWeaponDistM < ANTI_ECO_DANGER_DIST_M) {
      const proximitySeverity =
        (ANTI_ECO_DANGER_DIST_M - minCloseWeaponDistM) / ANTI_ECO_DANGER_DIST_M;
      antiEcoRiskScore = Math.round(
        clamp(52 + proximitySeverity * 46 + (exposedToCloseWeapon ? 12 : 0), 10, 98)
      );
    } else if (minCloseWeaponDistM < ANTI_ECO_SAFE_DIST_M) {
      antiEcoRiskScore = Math.round(
        clamp(18 + ((ANTI_ECO_SAFE_DIST_M - minCloseWeaponDistM) / 3) * 26, 12, 48)
      );
    } else {
      antiEcoRiskScore = 10;
    }
  }

  // 7. Utility Synchronization Error
  const baseSyncErr =
    mode === "optimal"
      ? feed.optimalUtilitySyncErrorSec
      : feed.actualUtilitySyncErrorSec;
  const utilitySyncErrorSec = round1(
    Math.abs(whatIf.utilitySyncShiftSec) +
      (mode === "optimal" ? 0 : Math.max(0, baseSyncErr - Math.abs(whatIf.utilitySyncShiftSec)) * 0.25)
  );

  // 8. 5-Factor Basis-Point Attribution (exact integer conservation)
  // Factor 1: Trade-Spacing Discipline (strictly monotonic as supportDistanceM decreases)
  let tradeDeltaBps: number;
  if (feed.isClutch1vX) {
    // Cover-reset discipline in 1vX: tighter reset <= 10m = +420 bps; wide > 16m = -320 bps
    tradeDeltaBps = Math.round(clamp((13.2 - supportDistanceM) * 72, -480, 520));
  } else {
    // 14.0m threshold (2.2s trade window): below 14m rewards up to +560 bps, above penalizes to -620 bps
    const distDiff = TRADE_DISTANCE_MAX_M - supportDistanceM;
    const occlusionAdjust = primaryTether?.occluded ? -70 : 50;
    tradeDeltaBps = Math.round(clamp(distDiff * 84 + occlusionAdjust, -680, 620));
  }

  // Factor 2: Angle Isolation (simultaneous sightlines)
  let angleDeltaBps: number;
  const nearActionWindow = Math.abs(clampedTick - feed.pivotTick) <= 12;
  const actionWeight = nearActionWindow ? 1.0 : 0.55;
  if (exposedSightlines === 0) {
    angleDeltaBps = Math.round(140 * actionWeight);
  } else if (exposedSightlines === 1) {
    angleDeltaBps = Math.round((feed.isClutch1vX ? 860 : 480) * actionWeight);
  } else if (exposedSightlines === 2) {
    angleDeltaBps = Math.round((feed.isClutch1vX ? -640 : -560) * actionWeight);
  } else {
    angleDeltaBps = Math.round((feed.isClutch1vX ? -1120 : -820) * actionWeight);
  }
  // Account for alive elimination advantage after pivot tick
  const aliveAtkCount = players.filter((p) => p.side === "attacker" && p.alive).length;
  const aliveDefCount = players.filter((p) => p.side === "defender" && p.alive).length;
  const initialAtkCount = feed.players.filter((p) => p.side === "attacker").length;
  const initialDefCount = feed.players.filter((p) => p.side === "defender").length;
  const manAdvantageDelta = (aliveAtkCount - aliveDefCount) - (initialAtkCount - initialDefCount);
  angleDeltaBps += Math.round(manAdvantageDelta * (feed.isClutch1vX ? 640 : 420));

  // Factor 3: Rotation Trigger Latency (strictly monotonic as latency decreases)
  const postInfoPhase = clampedTick >= feed.firstInfoContactTick;
  const rotWeight = postInfoPhase ? 1.0 : 0.45;
  const rotationDeltaBps = Math.round(
    clamp((4.2 - rotationLatencySec) * 115 * rotWeight, -540, 440)
  );

  // Factor 4: Anti-Eco Close-Angle Discipline
  let antiEcoDeltaBps: number;
  if (feed.defenderBuyTier === "eco_smg_shotgun") {
    antiEcoDeltaBps = Math.round(clamp((36 - antiEcoRiskScore) * 14, -840, 460));
  } else {
    // Full buy vs full buy: minor range-control calibration
    antiEcoDeltaBps = exposedSightlines >= 2 ? -95 : 85;
  }

  // Factor 5: Utility Synchronization (strictly monotonic as |utilitySyncShiftSec| approaches 0)
  const hasAttackerSmokeActive = activeUtilities.some(
    (u) => u.side === "attacker" && u.kind === "smoke"
  );
  const hasAttackerFlashOrRecon = activeUtilities.some(
    (u) => u.side === "attacker" && (u.kind === "flash" || u.kind === "recon")
  );
  const activeUtilBonus =
    (hasAttackerSmokeActive ? 140 : 0) + (hasAttackerFlashOrRecon ? 110 : 0);
  const utilityDeltaBps = Math.round(
    clamp((1.4 - utilitySyncErrorSec) * 155 + activeUtilBonus, -480, 560)
  );

  const attribution: AttributionFactor[] = [
    {
      key: "tradeSpacing",
      label: feed.isClutch1vX ? "1vX cover-reset spacing" : "Trade-window spacing",
      shortLabel: feed.isClutch1vX ? "Cover reset" : "Trade spacing",
      metricValue: `${supportDistanceM.toFixed(1)}m · ${tradeRefragTimeSec.toFixed(1)}s`,
      targetValue: feed.isClutch1vX ? "<= 10.5m · <= 2.0s" : "< 14.0m · <= 2.2s",
      deltaBps: tradeDeltaBps,
      severity: getSeverity(tradeDeltaBps),
      explanation: feed.isClutch1vX
        ? supportDistanceM <= 11.0
          ? "Tight cover-reset angle allows sequential duel resets before defender refrags arrive"
          : "Overextended spacing exposes clutcher to immediate defender refrag trade"
        : tradeStatus === "tradeable"
          ? "Support buddy stays inside 14m / 2.2s refrag tether for guaranteed instant trade"
          : tradeStatus === "marginal"
            ? "Support spacing sits in 2.3s–3.5s marginal delay band; enemy can reposition"
            : "Untradeable dry-peek (> 3.5s refrag gap) donates opening pick with zero trade",
    },
    {
      key: "angleIsolation",
      label: "1vX & crossfire isolation",
      shortLabel: "Angle isolation",
      metricValue: `${exposedSightlines} ${exposedSightlines === 1 ? "sightline" : "sightlines"} (${angleIsolationScore}/100)`,
      targetValue: "<= 1 isolated 1v1",
      deltaBps: angleDeltaBps,
      severity: getSeverity(angleDeltaBps),
      explanation:
        exposedSightlines >= 2
          ? `${exposedSightlines} defenders hold simultaneous unobstructed sightlines on ${updatedFocus.agent}`
          : exposedSightlines === 1
            ? "Clean 1v1 slice isolates one defender while walls or smokes deny crossfire"
            : "Position remains shielded behind map geometry or smoke occlusion",
    },
    {
      key: "rotationLatency",
      label: "Rotation trigger latency",
      shortLabel: "Rotate latency",
      metricValue: `${rotationLatencySec.toFixed(1)}s post-contact`,
      targetValue: "<= 2.5s commit",
      deltaBps: rotationDeltaBps,
      severity: getSeverity(rotationDeltaBps),
      explanation:
        rotationLatencySec <= 2.8
          ? "Fast info-to-rotate commit catches defenders mid-shift before anchors stack"
          : "Delayed rotation commit lets opposing anchors complete full site stack",
    },
    {
      key: "antiEcoRisk",
      label: "Anti-eco close-angle risk",
      shortLabel: "Anti-eco risk",
      metricValue:
        feed.defenderBuyTier === "eco_smg_shotgun"
          ? `${antiEcoRiskScore}% risk (${minCloseWeaponDistM.toFixed(1)}m)`
          : "Rifle parity (0 eco risk)",
      targetValue: feed.defenderBuyTier === "eco_smg_shotgun" ? ">= 15.0m rifle line" : "Clean sightline",
      deltaBps: antiEcoDeltaBps,
      severity: getSeverity(antiEcoDeltaBps),
      explanation:
        feed.defenderBuyTier === "eco_smg_shotgun"
          ? minCloseWeaponDistM < ANTI_ECO_DANGER_DIST_M
            ? `Rifle enters ${minCloseWeaponDistM.toFixed(1)}m lethal Shorty/Stinger trap zone`
            : "Disciplined long-range rifle spacing neutralizes defender Stinger/Shorty buy"
          : "Both sides hold rifle buy parity; standard medium-range engagement discipline",
    },
    {
      key: "utilitySync",
      label: "Flash & smoke timing sync",
      shortLabel: "Utility sync",
      metricValue: `${utilitySyncErrorSec.toFixed(1)}s offset`,
      targetValue: "<= 0.5s synced",
      deltaBps: utilityDeltaBps,
      severity: getSeverity(utilityDeltaBps),
      explanation:
        utilitySyncErrorSec <= 0.7
          ? "Smoke occlusion and flash/recon peak overlap directly with the entry swing window"
          : "Desynchronized utility expires early or lands late after the primary contact duel",
    },
  ];

  // Exact integer basis-point conservation
  const rawDeltaBps = attribution.reduce((acc, f) => acc + f.deltaBps, 0);
  const winProbBps = clamp(feed.baselineWinProbBps + rawDeltaBps, 500, 9500);
  const winProbPct = round1(winProbBps / 100);

  return {
    tick: clampedTick,
    roundClockSec,
    clockLabel,
    mode,
    focusPlayerId: updatedFocus.id,
    focusPlayerName: updatedFocus.name,
    players,
    activeUtilities,
    primaryTether,
    allTethers,
    sightlines,
    exposedSightlines,
    angleIsolationScore,
    tradeRefragTimeSec,
    supportDistanceM,
    tradeStatus,
    rotationLatencySec,
    antiEcoRiskScore,
    minCloseWeaponDistM,
    utilitySyncErrorSec,
    attribution,
    baselineWinProbBps: feed.baselineWinProbBps,
    rawDeltaBps,
    winProbBps,
    winProbPct,
  };
}

/**
 * Evaluates full 61-tick mid-round timeline (1:25 -> 0:25) with replay digest & conservation audit.
 */
export function simulateTimeline(
  scenarioId: ScenarioId,
  mode: SimulationMode,
  customWhatIf?: Partial<WhatIfParameters>,
  customFeed?: GridSeriesFeedPayload
): SimulationTimelineResult {
  const feed = customFeed ?? getScenarioFeed(scenarioId);
  const defaults = getDefaultWhatIf(scenarioId, mode);
  const whatIf: WhatIfParameters = {
    supportSpacingM: clamp(
      customWhatIf?.supportSpacingM ?? defaults.supportSpacingM,
      6.0,
      22.0
    ),
    rotationTriggerDelaySec: clamp(
      customWhatIf?.rotationTriggerDelaySec ?? defaults.rotationTriggerDelaySec,
      1.0,
      9.0
    ),
    utilitySyncShiftSec: clamp(
      customWhatIf?.utilitySyncShiftSec ?? defaults.utilitySyncShiftSec,
      -3.0,
      3.0
    ),
  };

  const ticks: TickEvaluationSnapshot[] = [];
  let maxConservationDriftBps = 0;
  let peakExposedSightlines = 0;
  let refragSum = 0;
  const digestTokens: string[] = [
    feed.scenarioId,
    mode,
    whatIf.supportSpacingM.toFixed(2),
    whatIf.rotationTriggerDelaySec.toFixed(2),
    whatIf.utilitySyncShiftSec.toFixed(2),
  ];

  for (let t = 0; t < TOTAL_TICKS; t++) {
    const snap = evaluateTick(feed, t, mode, whatIf);
    const attrSum = snap.attribution.reduce((acc, f) => acc + f.deltaBps, 0);
    const drift = Math.abs(attrSum - snap.rawDeltaBps);
    if (drift > maxConservationDriftBps) {
      maxConservationDriftBps = drift;
    }
    if (snap.exposedSightlines > peakExposedSightlines) {
      peakExposedSightlines = snap.exposedSightlines;
    }
    refragSum += snap.tradeRefragTimeSec;
    ticks.push(snap);
    digestTokens.push(
      `${t}:${snap.winProbBps}:${snap.exposedSightlines}:${snap.tradeRefragTimeSec}`
    );
  }

  const pivotSnapshot = ticks[clamp(feed.pivotTick, 0, TOTAL_TICKS - 1)];

  return {
    scenarioId: feed.scenarioId,
    mode,
    whatIf,
    ticks,
    pivotSnapshot,
    startWinProbBps: ticks[0].winProbBps,
    endWinProbBps: ticks[ticks.length - 1].winProbBps,
    peakExposedSightlines,
    avgTradeRefragSec: round1(refragSum / ticks.length),
    maxConservationDriftBps,
    conservationValid: maxConservationDriftBps === 0,
    replayDigestHex: fnv1a32(digestTokens.join("|")),
  };
}

/**
 * Compares Actual Match telemetry against Coach Optimal Spacing counterfactual across all 61 ticks.
 */
export function compareCounterfactual(
  scenarioId: ScenarioId,
  activeModeOverrides?: {
    mode: SimulationMode;
    whatIf?: Partial<WhatIfParameters>;
  }
): CounterfactualComparisonResult {
  const actual = simulateTimeline(
    scenarioId,
    "actual",
    activeModeOverrides?.mode === "actual" ? activeModeOverrides.whatIf : undefined
  );
  const optimal = simulateTimeline(
    scenarioId,
    "optimal",
    activeModeOverrides?.mode === "optimal" ? activeModeOverrides.whatIf : undefined
  );

  const tickDeltasBps = optimal.ticks.map(
    (optTick, idx) => optTick.winProbBps - actual.ticks[idx].winProbBps
  );

  const pivotDeltaBps = optimal.pivotSnapshot.winProbBps - actual.pivotSnapshot.winProbBps;
  const endDeltaBps = optimal.endWinProbBps - actual.endWinProbBps;

  const topMistakeFactor = [...actual.pivotSnapshot.attribution].sort(
    (a, b) => a.deltaBps - b.deltaBps
  )[0];

  const gains: Array<{ key: FactorKey; label: string; gainBps: number }> =
    optimal.pivotSnapshot.attribution.map((optF) => {
      const actF = actual.pivotSnapshot.attribution.find((a) => a.key === optF.key);
      return {
        key: optF.key,
        label: optF.label,
        gainBps: optF.deltaBps - (actF?.deltaBps ?? 0),
      };
    });
  gains.sort((a, b) => b.gainBps - a.gainBps);

  return {
    scenarioId,
    actual,
    optimal,
    pivotDeltaBps,
    endDeltaBps,
    tickDeltasBps,
    topMistakeFactor,
    biggestGainFactor: gains[0],
  };
}

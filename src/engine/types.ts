export type ScenarioId =
  | "ascent-mid-market"
  | "lotus-a-rubble"
  | "bind-hookah-antieco"
  | "haven-c-clutch";

export type SimulationMode = "actual" | "optimal";

export type Side = "attacker" | "defender";

export type WeaponClass = "rifle" | "smg" | "shotgun" | "pistol" | "sniper";

export type BuyTier = "full_buy" | "half_buy" | "eco_smg_shotgun" | "bonus";

export type TradeStatus = "tradeable" | "marginal" | "untradeable" | "solo_reset";

export type FactorKey =
  | "tradeSpacing"
  | "angleIsolation"
  | "rotationLatency"
  | "antiEcoRisk"
  | "utilitySync";

export type Severity = "optimal" | "warning" | "critical";

export interface Point2D {
  x: number;
  y: number;
}

export interface WallSegment {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind?: "wall" | "pillar" | "box";
}

export interface MapZone {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  kind: "site" | "lane" | "spawn";
}

export interface MapCallout {
  label: string;
  x: number;
  y: number;
  emphasize?: boolean;
}

export interface MapGeometry {
  mapName: "Ascent" | "Lotus" | "Bind" | "Haven";
  metersPerUnit: number;
  zones: MapZone[];
  walls: WallSegment[];
  callouts: MapCallout[];
}

export interface PlayerKeyframe {
  tick: number; // 0..60 (85s -> 25s round clock)
  x: number;
  y: number;
  yawDeg: number; // 0 = East (+x), 90 = South (+y), 180 = West (-x), 270 = North (-y)
  alive: boolean;
}

export interface PlayerTelemetrySpec {
  id: string;
  name: string;
  agent: string;
  role: "Duelist" | "Controller" | "Initiator" | "Sentinel";
  side: Side;
  weapon: string;
  weaponClass: WeaponClass;
  isFocusPlayer?: boolean;
  fovDeg: number;
  sightRangeM: number;
  actualPath: PlayerKeyframe[];
  optimalPath: PlayerKeyframe[];
}

export interface UtilityEventSpec {
  id: string;
  side: Side;
  casterId: string;
  casterName: string;
  abilityName: string;
  kind: "smoke" | "flash" | "recon";
  mode: "both" | "actual" | "optimal";
  startTick: number;
  endTick: number;
  x: number;
  y: number;
  radiusUnits: number; // smoke/flash/recon effective radius in map units
}

export interface GridTelemetryEvent {
  seq: number;
  roundClockSec: number; // 85 down to 25
  type:
    | "round-clock-tick"
    | "info-contact"
    | "utility-cast"
    | "trade-window-check"
    | "rotation-commit"
    | "engagement-duel";
  actorId?: string;
  zone: string;
  summary: string;
  mode: "both" | "actual" | "optimal";
}

export interface GridSeriesFeedPayload {
  schemaVersion: "grid.valorant.telemetry.v2";
  seriesId: string;
  matchId: string;
  tournament: string;
  patch: string;
  scenarioId: ScenarioId;
  title: string;
  subtitle: string;
  archetype: string;
  mapName: "Ascent" | "Lotus" | "Bind" | "Haven";
  roundNumber: number;
  scoreline: string;
  situationLabel: string;
  isClutch1vX: boolean;
  attackerBuyTier: BuyTier;
  defenderBuyTier: BuyTier;
  baselineWinProbBps: number;
  pivotTick: number; // Primary focal moment tick (0..60)
  firstInfoContactTick: number;
  actualRotationCommitTick: number;
  optimalRotationCommitTick: number;
  actualSupportSpacingBaselineM: number;
  optimalSupportSpacingBaselineM: number;
  actualUtilitySyncErrorSec: number;
  optimalUtilitySyncErrorSec: number;
  coachingHeadline: string;
  actualMistakeSummary: string;
  optimalFixSummary: string;
  teams: {
    attackers: { id: string; name: string; tag: string };
    defenders: { id: string; name: string; tag: string };
  };
  mapGeometry: MapGeometry;
  players: PlayerTelemetrySpec[];
  utilities: UtilityEventSpec[];
  events: GridTelemetryEvent[];
}

export interface WhatIfParameters {
  /** Desired support buddy spacing distance in meters (6m .. 22m) */
  supportSpacingM: number;
  /** Info-to-rotation trigger commit latency in seconds (1.0s .. 9.0s) */
  rotationTriggerDelaySec: number;
  /** Flash/smoke utility timing offset vs swing tick in seconds (-3.0s .. +3.0s, 0 = synced) */
  utilitySyncShiftSec: number;
}

export interface ActivePlayerState {
  id: string;
  name: string;
  agent: string;
  role: "Duelist" | "Controller" | "Initiator" | "Sentinel";
  side: Side;
  weapon: string;
  weaponClass: WeaponClass;
  isFocusPlayer: boolean;
  x: number;
  y: number;
  yawDeg: number;
  fovDeg: number;
  sightRangeM: number;
  alive: boolean;
  hasLosToFocus: boolean;
}

export interface ActiveUtilityState {
  id: string;
  side: Side;
  casterName: string;
  abilityName: string;
  kind: "smoke" | "flash" | "recon";
  x: number;
  y: number;
  radiusUnits: number;
  remainingSec: number;
}

export interface TradeTether {
  fromPlayerId: string;
  fromName: string;
  toPlayerId: string;
  toName: string;
  fromPos: Point2D;
  toPos: Point2D;
  distanceM: number;
  refragTimeSec: number;
  occluded: boolean;
  status: TradeStatus;
}

export interface DefenderSightlineResult {
  defenderId: string;
  defenderName: string;
  defenderAgent: string;
  weapon: string;
  weaponClass: WeaponClass;
  fromPos: Point2D;
  toPos: Point2D;
  distanceM: number;
  inCone: boolean;
  blockedByWall: boolean;
  blockedBySmoke: boolean;
  exposed: boolean;
}

export interface AttributionFactor {
  key: FactorKey;
  label: string;
  shortLabel: string;
  metricValue: string;
  targetValue: string;
  deltaBps: number;
  severity: Severity;
  explanation: string;
}

export interface TickEvaluationSnapshot {
  tick: number;
  roundClockSec: number; // 85..25
  clockLabel: string; // "1:25" .. "0:25"
  mode: SimulationMode;
  focusPlayerId: string;
  focusPlayerName: string;
  players: ActivePlayerState[];
  activeUtilities: ActiveUtilityState[];
  primaryTether: TradeTether | null;
  allTethers: TradeTether[];
  sightlines: DefenderSightlineResult[];
  /** Number of alive defenders with simultaneous unobstructed LOS on focus player */
  exposedSightlines: number;
  /** 0..100 score; 100 = cover, ~92 = isolated 1v1, <= 42 = 2+ crossfire */
  angleIsolationScore: number;
  /** Effective refrag arrival time in seconds (or cover reset time in 1vX) */
  tradeRefragTimeSec: number;
  /** Support distance in meters */
  supportDistanceM: number;
  tradeStatus: TradeStatus;
  /** Elapsed seconds from info contact to rotation commit */
  rotationLatencySec: number;
  /** 0..100 close-range anti-eco trap exposure risk */
  antiEcoRiskScore: number;
  /** Closest rifle-vs-SMG/shotgun engagement distance in meters */
  minCloseWeaponDistM: number;
  /** Absolute seconds off ideal utility synchronization */
  utilitySyncErrorSec: number;
  /** 5-factor basis-point attribution summing strictly to rawDeltaBps */
  attribution: AttributionFactor[];
  baselineWinProbBps: number;
  rawDeltaBps: number;
  winProbBps: number;
  winProbPct: number;
}

export interface SimulationTimelineResult {
  scenarioId: ScenarioId;
  mode: SimulationMode;
  whatIf: WhatIfParameters;
  ticks: TickEvaluationSnapshot[];
  pivotSnapshot: TickEvaluationSnapshot;
  startWinProbBps: number;
  endWinProbBps: number;
  peakExposedSightlines: number;
  avgTradeRefragSec: number;
  maxConservationDriftBps: number;
  conservationValid: boolean;
  replayDigestHex: string;
}

export interface CounterfactualComparisonResult {
  scenarioId: ScenarioId;
  actual: SimulationTimelineResult;
  optimal: SimulationTimelineResult;
  /** optimal.pivotSnapshot.winProbBps - actual.pivotSnapshot.winProbBps */
  pivotDeltaBps: number;
  /** optimal.endWinProbBps - actual.endWinProbBps */
  endDeltaBps: number;
  /** Per-tick optimal minus actual deltaBps */
  tickDeltasBps: number[];
  topMistakeFactor: AttributionFactor;
  biggestGainFactor: {
    key: FactorKey;
    label: string;
    gainBps: number;
  };
}

export interface GridValidationResult {
  valid: boolean;
  errors: string[];
  eventCount: number;
  playerCount: number;
  wallCount: number;
}

export interface CoachDossierExport {
  schemaVersion: "clutchlens.dossier.v1";
  gridSchemaVersion: "grid.valorant.telemetry.v2";
  scenarioId: ScenarioId;
  seriesId: string;
  matchId: string;
  mapName: string;
  roundNumber: number;
  situationLabel: string;
  activeMode: SimulationMode;
  activeClock: string;
  whatIf: WhatIfParameters;
  summary: {
    actualPivotWinProbPct: number;
    optimalPivotWinProbPct: number;
    counterfactualDeltaBps: number;
    actualExposedAnglesAtPivot: number;
    optimalExposedAnglesAtPivot: number;
    actualTradeWindowSec: number;
    optimalTradeWindowSec: number;
    rotationLatencyActualSec: number;
    rotationLatencyOptimalSec: number;
  };
  verification: {
    conservationValid: boolean;
    maxConservationDriftBps: number;
    actualDigestHex: string;
    optimalDigestHex: string;
    ticksEvaluated: number;
  };
  attributionAtActiveTick: AttributionFactor[];
  coachingPrescription: {
    headline: string;
    actualMistake: string;
    optimalFix: string;
    topGainDriver: string;
  };
}

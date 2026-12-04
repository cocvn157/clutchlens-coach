import { getScenarioFeed } from "./gridAdapter";
import type {
  CoachDossierExport,
  CounterfactualComparisonResult,
  SimulationMode,
  TickEvaluationSnapshot,
  WhatIfParameters,
} from "./types";

export function buildCoachDossierExport(
  comparison: CounterfactualComparisonResult,
  activeMode: SimulationMode,
  activeTick: TickEvaluationSnapshot,
  whatIf: WhatIfParameters
): CoachDossierExport {
  const feed = getScenarioFeed(comparison.scenarioId);
  return {
    schemaVersion: "clutchlens.dossier.v1",
    gridSchemaVersion: feed.schemaVersion,
    scenarioId: comparison.scenarioId,
    seriesId: feed.seriesId,
    matchId: feed.matchId,
    mapName: feed.mapName,
    roundNumber: feed.roundNumber,
    situationLabel: feed.situationLabel,
    activeMode,
    activeClock: activeTick.clockLabel,
    whatIf,
    summary: {
      actualPivotWinProbPct: comparison.actual.pivotSnapshot.winProbPct,
      optimalPivotWinProbPct: comparison.optimal.pivotSnapshot.winProbPct,
      counterfactualDeltaBps: comparison.pivotDeltaBps,
      actualExposedAnglesAtPivot: comparison.actual.pivotSnapshot.exposedSightlines,
      optimalExposedAnglesAtPivot: comparison.optimal.pivotSnapshot.exposedSightlines,
      actualTradeWindowSec: comparison.actual.pivotSnapshot.tradeRefragTimeSec,
      optimalTradeWindowSec: comparison.optimal.pivotSnapshot.tradeRefragTimeSec,
      rotationLatencyActualSec: comparison.actual.pivotSnapshot.rotationLatencySec,
      rotationLatencyOptimalSec: comparison.optimal.pivotSnapshot.rotationLatencySec,
    },
    verification: {
      conservationValid:
        comparison.actual.conservationValid && comparison.optimal.conservationValid,
      maxConservationDriftBps: Math.max(
        comparison.actual.maxConservationDriftBps,
        comparison.optimal.maxConservationDriftBps
      ),
      actualDigestHex: comparison.actual.replayDigestHex,
      optimalDigestHex: comparison.optimal.replayDigestHex,
      ticksEvaluated: comparison.actual.ticks.length,
    },
    attributionAtActiveTick: activeTick.attribution,
    coachingPrescription: {
      headline: feed.coachingHeadline,
      actualMistake: feed.actualMistakeSummary,
      optimalFix: feed.optimalFixSummary,
      topGainDriver: `${comparison.biggestGainFactor.label} (+${comparison.biggestGainFactor.gainBps} bps)`,
    },
  };
}

export function buildCoachMarkdownReport(dossier: CoachDossierExport): string {
  const sign = dossier.summary.counterfactualDeltaBps >= 0 ? "+" : "";
  const factorRows = dossier.attributionAtActiveTick
    .map(
      (f) =>
        `| ${f.label} | ${f.metricValue} | ${f.targetValue} | ${f.deltaBps >= 0 ? "+" : ""}${f.deltaBps} bps | ${f.explanation} |`
    )
    .join("\n");

  return [
    `# ClutchLens Coach — Tactical Film-Room Dossier`,
    ``,
    `- **Match / Series:** \`${dossier.seriesId}\` / \`${dossier.matchId}\` (GRID \`${dossier.gridSchemaVersion}\`)`,
    `- **Scenario:** ${dossier.mapName} — Round ${dossier.roundNumber} (${dossier.situationLabel})`,
    `- **Active View:** ${dossier.activeMode === "optimal" ? "Coach Optimal Spacing" : "Actual Match"} at clock \`${dossier.activeClock}\``,
    `- **Counterfactual Pivot Delta:** \`${sign}${dossier.summary.counterfactualDeltaBps} bps\` (${dossier.summary.actualPivotWinProbPct.toFixed(1)}% -> ${dossier.summary.optimalPivotWinProbPct.toFixed(1)}%)`,
    ``,
    `## Key Coaching Prescription`,
    `**${dossier.coachingPrescription.headline}**`,
    ``,
    `- **Actual Play Breakdown:** ${dossier.coachingPrescription.actualMistake}`,
    `- **Optimal Counterfactual Adjustment:** ${dossier.coachingPrescription.optimalFix}`,
    `- **Primary Win-Probability Driver:** ${dossier.coachingPrescription.topGainDriver}`,
    ``,
    `## Counterfactual Telemetry Delta (Pivot Window)`,
    `| Dimension | Actual Match | Coach Optimal Spacing |`,
    `| :--- | ---: | ---: |`,
    `| Win Probability | ${dossier.summary.actualPivotWinProbPct.toFixed(1)}% | ${dossier.summary.optimalPivotWinProbPct.toFixed(1)}% |`,
    `| Simultaneous Exposed Sightlines | ${dossier.summary.actualExposedAnglesAtPivot} | ${dossier.summary.optimalExposedAnglesAtPivot} |`,
    `| Trade / Reset Window | ${dossier.summary.actualTradeWindowSec.toFixed(1)}s | ${dossier.summary.optimalTradeWindowSec.toFixed(1)}s |`,
    `| Rotation Trigger Latency | ${dossier.summary.rotationLatencyActualSec.toFixed(1)}s | ${dossier.summary.rotationLatencyOptimalSec.toFixed(1)}s |`,
    ``,
    `## 5-Factor Micro-Mistake Attribution (${dossier.activeClock})`,
    `| Factor | Observed | Target | Impact | Tactical Note |`,
    `| :--- | :--- | :--- | ---: | :--- |`,
    factorRows,
    ``,
    `## Deterministic Verification`,
    `- **Basis-Point Conservation Valid:** \`${dossier.verification.conservationValid}\` (max drift \`${dossier.verification.maxConservationDriftBps} bps\`)`,
    `- **Replay Digests (FNV-1a):** Actual \`${dossier.verification.actualDigestHex}\` · Optimal \`${dossier.verification.optimalDigestHex}\``,
    `- **Ticks Evaluated:** ${dossier.verification.ticksEvaluated} (\`1:25 -> 0:25\`)`,
  ].join("\n");
}

export function buildSpokenCoachCallout(
  dossier: CoachDossierExport
): string {
  const deltaPts = (dossier.summary.counterfactualDeltaBps / 100).toFixed(1);
  return (
    `ClutchLens film room brief for ${dossier.mapName}, Round ${dossier.roundNumber}. ` +
    `${dossier.coachingPrescription.headline}. ` +
    `In the actual round at clock ${dossier.activeClock}, exposure reached ${dossier.summary.actualExposedAnglesAtPivot} simultaneous sightlines ` +
    `with a ${dossier.summary.actualTradeWindowSec.toFixed(1)} second trade window. ` +
    `Shifting to coach optimal spacing drops exposure to ${dossier.summary.optimalExposedAnglesAtPivot} isolated sightline, ` +
    `tightens trade discipline to ${dossier.summary.optimalTradeWindowSec.toFixed(1)} seconds, ` +
    `and lifts round win probability by ${deltaPts} percentage points.`
  );
}

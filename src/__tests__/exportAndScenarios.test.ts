import { describe, expect, it } from "vitest";
import { compareCounterfactual, getDefaultWhatIf } from "../engine/clutchLensEngine";
import {
  buildCoachDossierExport,
  buildCoachMarkdownReport,
  buildSpokenCoachCallout,
} from "../engine/exportBuilder";
import { getScenarioFeed } from "../engine/gridAdapter";
import { SCENARIO_IDS } from "../engine/matchData";

describe("Coach dossier export, Markdown report & spoken audio brief", () => {
  for (const id of SCENARIO_IDS) {
    it(`builds a verified clutchlens.dossier.v1 JSON export for ${id}`, () => {
      const cmp = compareCounterfactual(id);
      const whatIf = getDefaultWhatIf(id, "optimal");
      const dossier = buildCoachDossierExport(
        cmp,
        "optimal",
        cmp.optimal.pivotSnapshot,
        whatIf
      );

      expect(dossier.schemaVersion).toBe("clutchlens.dossier.v1");
      expect(dossier.gridSchemaVersion).toBe("grid.valorant.telemetry.v2");
      expect(dossier.scenarioId).toBe(id);
      expect(dossier.verification.conservationValid).toBe(true);
      expect(dossier.verification.maxConservationDriftBps).toBe(0);
      expect(dossier.verification.ticksEvaluated).toBe(61);
      expect(dossier.summary.counterfactualDeltaBps).toBeGreaterThan(0);
      expect(dossier.attributionAtActiveTick).toHaveLength(5);
    });

    it(`renders clean Markdown report containing all 5 attribution factors for ${id}`, () => {
      const cmp = compareCounterfactual(id);
      const whatIf = getDefaultWhatIf(id, "optimal");
      const dossier = buildCoachDossierExport(
        cmp,
        "optimal",
        cmp.optimal.pivotSnapshot,
        whatIf
      );
      const md = buildCoachMarkdownReport(dossier);

      expect(md).toContain("# ClutchLens Coach — Tactical Film-Room Dossier");
      expect(md).toContain(dossier.seriesId);
      expect(md).toContain(dossier.mapName);
      expect(md).toContain("5-Factor Micro-Mistake Attribution");
      expect(md).toContain(dossier.verification.optimalDigestHex);
      expect(md).toContain("Basis-Point Conservation Valid");
    });

    it(`generates concise spoken Web Speech coaching brief for ${id}`, () => {
      const cmp = compareCounterfactual(id);
      const whatIf = getDefaultWhatIf(id, "optimal");
      const dossier = buildCoachDossierExport(
        cmp,
        "optimal",
        cmp.optimal.pivotSnapshot,
        whatIf
      );
      const brief = buildSpokenCoachCallout(dossier);

      expect(brief).toContain(dossier.mapName);
      expect(brief).toContain(`Round ${dossier.roundNumber}`);
      expect(brief).toContain("percentage points");
      expect(brief.length).toBeGreaterThan(120);
      expect(brief.length).toBeLessThan(650);
    });
  }

  it("ensures every scenario has distinct maps and distinct archetypes", () => {
    const maps = new Set(SCENARIO_IDS.map((id) => getScenarioFeed(id).mapName));
    const archetypes = new Set(SCENARIO_IDS.map((id) => getScenarioFeed(id).archetype));
    expect(maps.size).toBe(4);
    expect(archetypes.size).toBe(4);
  });

  it("verifies clock timeline starts at 1:25 and ends at 0:25 for every scenario", () => {
    for (const id of SCENARIO_IDS) {
      const cmp = compareCounterfactual(id);
      expect(cmp.actual.ticks[0].clockLabel).toBe("1:25");
      expect(cmp.actual.ticks[60].clockLabel).toBe("0:25");
      expect(cmp.optimal.ticks[0].clockLabel).toBe("1:25");
      expect(cmp.optimal.ticks[60].clockLabel).toBe("0:25");
    }
  });

  it("verifies actual vs optimal comparison reflects What-If overrides on active mode", () => {
    const baseline = compareCounterfactual("ascent-mid-market");
    const tightened = compareCounterfactual("ascent-mid-market", {
      mode: "actual",
      whatIf: { supportSpacingM: 9.5, rotationTriggerDelaySec: 2.0, utilitySyncShiftSec: 0 },
    });
    expect(tightened.actual.pivotSnapshot.winProbBps).toBeGreaterThan(
      baseline.actual.pivotSnapshot.winProbBps
    );
  });
});

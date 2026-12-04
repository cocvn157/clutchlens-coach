import { describe, expect, it } from "vitest";
import {
  EXPECTED_GRID_SCHEMA,
  getScenarioFeed,
  listAllScenarioFeeds,
  parseGridMatchFeed,
  serializeScenarioToGridJson,
  validateGridFeed,
} from "../engine/gridAdapter";
import { SCENARIO_IDS } from "../engine/matchData";

describe("GRID telemetry adapter parsing & validation", () => {
  it("lists all 4 competitive scenarios cleanly", () => {
    const feeds = listAllScenarioFeeds();
    expect(feeds).toHaveLength(4);
    expect(feeds.map((f) => f.scenarioId)).toEqual(SCENARIO_IDS);
  });

  for (const id of SCENARIO_IDS) {
    it(`validates built-in GRID JSON feed for ${id}`, () => {
      const rawJson = serializeScenarioToGridJson(id);
      const parsed = parseGridMatchFeed(rawJson);
      expect(parsed.validation.valid).toBe(true);
      expect(parsed.validation.errors).toEqual([]);
      expect(parsed.feed.schemaVersion).toBe(EXPECTED_GRID_SCHEMA);
      expect(parsed.validation.playerCount).toBeGreaterThanOrEqual(4);
      expect(parsed.validation.eventCount).toBeGreaterThanOrEqual(6);
      expect(parsed.validation.wallCount).toBeGreaterThanOrEqual(8);
    });
  }

  it("rejects malformed JSON strings gracefully with error diagnostics", () => {
    const res = parseGridMatchFeed("{bad json");
    expect(res.validation.valid).toBe(false);
    expect(res.validation.errors[0]).toMatch(/Invalid JSON syntax/);
  });

  it("rejects non-object payloads", () => {
    const res = validateGridFeed(null);
    expect(res.valid).toBe(false);
    expect(res.errors[0]).toMatch(/must be a JSON object/);
  });

  it("rejects wrong schemaVersion", () => {
    const feed = { ...getScenarioFeed("ascent-mid-market"), schemaVersion: "grid.v1" };
    const res = validateGridFeed(feed);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes("schemaVersion"))).toBe(true);
  });

  it("rejects missing seriesId and matchId", () => {
    const feed = {
      ...getScenarioFeed("ascent-mid-market"),
      seriesId: "",
      matchId: "",
    };
    const res = validateGridFeed(feed);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes("seriesId"))).toBe(true);
    expect(res.errors.some((e) => e.includes("matchId"))).toBe(true);
  });

  it("rejects out-of-bounds roundNumber or pivotTick", () => {
    const feed = {
      ...getScenarioFeed("lotus-a-rubble"),
      roundNumber: 99,
      pivotTick: 75,
    };
    const res = validateGridFeed(feed);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes("roundNumber"))).toBe(true);
    expect(res.errors.some((e) => e.includes("pivotTick"))).toBe(true);
  });

  it("rejects payload with no designated attacking focus player", () => {
    const orig = getScenarioFeed("bind-hookah-antieco");
    const feed = {
      ...orig,
      players: orig.players.map((p) => ({ ...p, isFocusPlayer: false })),
    };
    const res = validateGridFeed(feed);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes("isFocusPlayer"))).toBe(true);
  });

  it("rejects player keyframes outside [0, 100] map coordinate bounds", () => {
    const orig = getScenarioFeed("haven-c-clutch");
    const feed = {
      ...orig,
      players: orig.players.map((p, idx) =>
        idx === 0
          ? {
              ...p,
              actualPath: [{ tick: 0, x: 140, y: 50, yawDeg: 0, alive: true }],
            }
          : p
      ),
    };
    const res = validateGridFeed(feed);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes("bounds"))).toBe(true);
  });

  it("rejects telemetry events outside mid-round [25, 85] second window", () => {
    const orig = getScenarioFeed("ascent-mid-market");
    const feed = {
      ...orig,
      events: [{ ...orig.events[0], roundClockSec: 12 }],
    };
    const res = validateGridFeed(feed);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes("roundClockSec"))).toBe(true);
  });

  it("rejects non-positive mapGeometry.metersPerUnit", () => {
    const orig = getScenarioFeed("ascent-mid-market");
    const feed = {
      ...orig,
      mapGeometry: { ...orig.mapGeometry, metersPerUnit: 0 },
    };
    const res = validateGridFeed(feed);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes("metersPerUnit"))).toBe(true);
  });
});

import { GRID_MATCH_FEEDS, SCENARIO_IDS } from "./matchData";
import type {
  GridSeriesFeedPayload,
  GridValidationResult,
  ScenarioId,
} from "./types";

export const EXPECTED_GRID_SCHEMA = "grid.valorant.telemetry.v2" as const;

export function validateGridFeed(payload: unknown): GridValidationResult {
  const errors: string[] = [];

  if (!payload || typeof payload !== "object") {
    return {
      valid: false,
      errors: ["GRID telemetry payload must be a JSON object"],
      eventCount: 0,
      playerCount: 0,
      wallCount: 0,
    };
  }

  const p = payload as Partial<GridSeriesFeedPayload>;

  if (p.schemaVersion !== EXPECTED_GRID_SCHEMA) {
    errors.push(
      `Unsupported schemaVersion: expected "${EXPECTED_GRID_SCHEMA}", received "${String(p.schemaVersion)}"`
    );
  }
  if (!p.seriesId || typeof p.seriesId !== "string") {
    errors.push("Missing required string field: seriesId");
  }
  if (!p.matchId || typeof p.matchId !== "string") {
    errors.push("Missing required string field: matchId");
  }
  if (typeof p.roundNumber !== "number" || p.roundNumber < 1 || p.roundNumber > 40) {
    errors.push("roundNumber must be an integer between 1 and 40");
  }
  if (typeof p.pivotTick !== "number" || p.pivotTick < 0 || p.pivotTick > 60) {
    errors.push("pivotTick must be within [0, 60] (1:25 -> 0:25 window)");
  }

  const players = Array.isArray(p.players) ? p.players : [];
  const events = Array.isArray(p.events) ? p.events : [];
  const walls = Array.isArray(p.mapGeometry?.walls) ? p.mapGeometry.walls : [];

  if (players.length < 2) {
    errors.push("GRID feed must include at least 2 players (attacker + defender)");
  }

  const hasFocus = players.some((pl) => pl.isFocusPlayer && pl.side === "attacker");
  if (!hasFocus) {
    errors.push("GRID feed must designate one attacking focus player (isFocusPlayer: true)");
  }

  for (const pl of players) {
    for (const kf of [...(pl.actualPath ?? []), ...(pl.optimalPath ?? [])]) {
      if (kf.tick < 0 || kf.tick > 60) {
        errors.push(`Player ${pl.id} has keyframe tick out of range [0,60]: ${kf.tick}`);
      }
      if (kf.x < 0 || kf.x > 100 || kf.y < 0 || kf.y > 100) {
        errors.push(`Player ${pl.id} keyframe coordinates out of [0,100] bounds`);
      }
    }
  }

  if (events.length === 0) {
    errors.push("GRID feed must contain at least one telemetry event");
  } else {
    for (const ev of events) {
      if (ev.roundClockSec < 25 || ev.roundClockSec > 85) {
        errors.push(
          `Event seq ${ev.seq} roundClockSec (${ev.roundClockSec}) outside mid-round window [25, 85]`
        );
      }
    }
  }

  if (!p.mapGeometry || typeof p.mapGeometry.metersPerUnit !== "number" || p.mapGeometry.metersPerUnit <= 0) {
    errors.push("mapGeometry.metersPerUnit must be a positive number");
  }

  return {
    valid: errors.length === 0,
    errors,
    eventCount: events.length,
    playerCount: players.length,
    wallCount: walls.length,
  };
}

export function parseGridMatchFeed(
  input: string | GridSeriesFeedPayload
): { feed: GridSeriesFeedPayload; validation: GridValidationResult } {
  let parsed: unknown;
  if (typeof input === "string") {
    try {
      parsed = JSON.parse(input);
    } catch (err) {
      return {
        feed: GRID_MATCH_FEEDS["ascent-mid-market"],
        validation: {
          valid: false,
          errors: [
            `Invalid JSON syntax: ${err instanceof Error ? err.message : String(err)}`,
          ],
          eventCount: 0,
          playerCount: 0,
          wallCount: 0,
        },
      };
    }
  } else {
    parsed = input;
  }

  const validation = validateGridFeed(parsed);
  if (!validation.valid) {
    return {
      feed: GRID_MATCH_FEEDS["ascent-mid-market"],
      validation,
    };
  }

  return {
    feed: parsed as GridSeriesFeedPayload,
    validation,
  };
}

export function getScenarioFeed(scenarioId: ScenarioId): GridSeriesFeedPayload {
  return GRID_MATCH_FEEDS[scenarioId];
}

export function listAllScenarioFeeds(): GridSeriesFeedPayload[] {
  return SCENARIO_IDS.map((id) => GRID_MATCH_FEEDS[id]);
}

export function serializeScenarioToGridJson(scenarioId: ScenarioId): string {
  return JSON.stringify(GRID_MATCH_FEEDS[scenarioId], null, 2);
}

import type {
  GridSeriesFeedPayload,
  PlayerKeyframe,
  SimulationMode,
  TickEvaluationSnapshot,
} from "../engine/types";

interface TacticalMapCanvasProps {
  feed: GridSeriesFeedPayload;
  snapshot: TickEvaluationSnapshot;
  counterpartSnapshot: TickEvaluationSnapshot;
  mode: SimulationMode;
  showGhostOverlay: boolean;
}

function buildConePolygon(
  cx: number,
  cy: number,
  yawDeg: number,
  fovDeg: number,
  lengthUnits: number
): string {
  const half = (fovDeg / 2) * (Math.PI / 180);
  const centerRad = (yawDeg * Math.PI) / 180;
  const steps = 10;
  const pts: string[] = [`${cx.toFixed(2)},${cy.toFixed(2)}`];
  for (let i = 0; i <= steps; i++) {
    const a = centerRad - half + (2 * half * i) / steps;
    const px = cx + Math.cos(a) * lengthUnits;
    const py = cy + Math.sin(a) * lengthUnits;
    pts.push(`${px.toFixed(2)},${py.toFixed(2)}`);
  }
  return pts.join(" ");
}

function pathToPolyline(path: PlayerKeyframe[], upToTick: number): string {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < path.length; i++) {
    const kf = path[i];
    if (kf.tick <= upToTick) {
      pts.push({ x: kf.x, y: kf.y });
    } else {
      if (i > 0) {
        const prev = path[i - 1];
        const span = Math.max(1, kf.tick - prev.tick);
        const alpha = Math.max(0, Math.min(1, (upToTick - prev.tick) / span));
        pts.push({
          x: prev.x + (kf.x - prev.x) * alpha,
          y: prev.y + (kf.y - prev.y) * alpha,
        });
      }
      break;
    }
  }
  return pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
}

const HALO_STYLE = {
  paintOrder: "stroke" as const,
  stroke: "#FFFFFF",
  strokeWidth: 0.95,
  strokeLinejoin: "round" as const,
};

export function TacticalMapCanvas({
  feed,
  snapshot,
  counterpartSnapshot,
  mode,
  showGhostOverlay,
}: TacticalMapCanvasProps) {
  const { mapGeometry } = feed;
  const focusSpec = feed.players.find((p) => p.isFocusPlayer) ?? feed.players[0];
  const focusPlayer = snapshot.players.find((p) => p.id === snapshot.focusPlayerId);
  const counterpartFocus = counterpartSnapshot.players.find(
    (p) => p.id === snapshot.focusPlayerId
  );

  const primaryTetherColor =
    snapshot.primaryTether?.status === "tradeable"
      ? "#059669"
      : snapshot.primaryTether?.status === "marginal"
        ? "#D97706"
        : "#DC2626";

  const isolationBadgeTone =
    snapshot.exposedSightlines <= 1
      ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
      : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]";

  const attackers = snapshot.players.filter((p) => p.side === "attacker");
  const defenders = snapshot.players.filter((p) => p.side === "defender");

  return (
    <div className="bg-white border border-slate-200/90 rounded-[14px] overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      {/* Map top strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-200/80 bg-[#FAFBFC]">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums bg-white border border-slate-200 rounded-[6px] px-2 py-0.5">
            {snapshot.clockLabel}
          </span>
          <span className="text-xs font-medium text-[#0F172A]">
            {mapGeometry.mapName} tactical footprint
          </span>
          <span className="text-xs text-[#64748B] hidden sm:inline">
            {mode === "optimal" ? "Coach optimal spacing" : "Actual match replay"}
          </span>
        </div>

        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-[6px] border tabular-nums ${isolationBadgeTone}`}
        >
          {snapshot.exposedSightlines === 0
            ? "Shielded behind cover"
            : snapshot.exposedSightlines === 1
              ? "1 isolated 1v1 sightline"
              : `${snapshot.exposedSightlines} simultaneous crossfire angles`}
        </span>
      </div>

      {/* Main Split Body: Cropped Architectural SVG + Live Agent Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_212px] bg-[#F8FAFC]">
        <div className="p-2.5 flex items-center justify-center">
          <svg
            viewBox="4.5 8.5 91 85"
            className="w-full h-auto max-h-[348px] block select-none"
            role="img"
            aria-label={`${mapGeometry.mapName} top-down tactical replay at clock ${snapshot.clockLabel}`}
          >
            <defs>
              <pattern
                id="tactical-grid"
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 8 0 L 0 0 0 8"
                  fill="none"
                  stroke="rgba(15, 23, 42, 0.045)"
                  strokeWidth="0.22"
                />
              </pattern>
              <pattern
                id="smoke-hatch"
                width="2.4"
                height="2.4"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="2.4"
                  stroke="rgba(3, 105, 161, 0.24)"
                  strokeWidth="0.42"
                />
              </pattern>
              <clipPath id="map-interior">
                <rect x="6" y="10" width="88" height="82" rx="1.2" />
              </clipPath>
            </defs>

            {/* Architectural base floor */}
            <rect
              x="6"
              y="10"
              width="88"
              height="82"
              rx="1.2"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="0.4"
            />
            <rect
              x="6"
              y="10"
              width="88"
              height="82"
              fill="url(#tactical-grid)"
            />

            <g clipPath="url(#map-interior)">
              {/* Zones */}
              {mapGeometry.zones.map((z) => {
                const fill =
                  z.kind === "site"
                    ? "rgba(2, 132, 199, 0.055)"
                    : z.kind === "spawn"
                      ? "rgba(15, 23, 42, 0.03)"
                      : "rgba(241, 245, 249, 0.65)";
                const stroke =
                  z.kind === "site"
                    ? "rgba(2, 132, 199, 0.22)"
                    : "rgba(148, 163, 184, 0.22)";
                return (
                  <rect
                    key={z.id}
                    x={z.x}
                    y={z.y}
                    width={z.width}
                    height={z.height}
                    rx="1"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="0.3"
                    strokeDasharray={z.kind === "site" ? "1.6 1" : undefined}
                  />
                );
              })}

              {/* Defender Vision Cones */}
              {defenders
                .filter((p) => p.alive)
                .map((def) => {
                  const sl = snapshot.sightlines.find(
                    (s) => s.defenderId === def.id
                  );
                  const isExposed = Boolean(sl?.exposed);
                  const multiCrossfire = isExposed && snapshot.exposedSightlines >= 2;
                  const coneLength = Math.min(
                    24,
                    (def.sightRangeM / mapGeometry.metersPerUnit) * 0.62
                  );
                  const fill = multiCrossfire
                    ? "rgba(220, 38, 38, 0.14)"
                    : isExposed
                      ? "rgba(217, 119, 6, 0.13)"
                      : "rgba(100, 116, 139, 0.05)";
                  const stroke = multiCrossfire
                    ? "rgba(220, 38, 38, 0.34)"
                    : isExposed
                      ? "rgba(217, 119, 6, 0.34)"
                      : "rgba(100, 116, 139, 0.12)";
                  return (
                    <polygon
                      key={`cone-${def.id}`}
                      points={buildConePolygon(
                        def.x,
                        def.y,
                        def.yawDeg,
                        def.fovDeg,
                        coneLength
                      )}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="0.25"
                    />
                  );
                })}

              {/* Map Callout Typography (underneath active entities so labels never fight tokens) */}
              {mapGeometry.callouts.map((c) => (
                <text
                  key={c.label}
                  x={c.x}
                  y={c.y}
                  textAnchor="middle"
                  fontSize={c.emphasize ? "2.6" : "2.15"}
                  fontFamily="IBM Plex Sans, sans-serif"
                  fontWeight={c.emphasize ? "600" : "500"}
                  fill={c.emphasize ? "#475569" : "#94A3B8"}
                >
                  {c.label}
                </text>
              ))}

              {/* Counterfactual Ghost Trajectory Overlay */}
              {showGhostOverlay && focusSpec && (
                <>
                  <polyline
                    points={pathToPolyline(focusSpec.actualPath, snapshot.tick)}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="0.7"
                    strokeDasharray="1.8 1.3"
                    strokeLinecap="round"
                    opacity={mode === "actual" ? 0.85 : 0.58}
                  />
                  <polyline
                    points={pathToPolyline(focusSpec.optimalPath, snapshot.tick)}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    opacity={mode === "optimal" ? 0.92 : 0.5}
                  />
                  {counterpartFocus && counterpartFocus.alive && (
                    <circle
                      cx={counterpartFocus.x}
                      cy={counterpartFocus.y}
                      r="2.1"
                      fill="none"
                      stroke={mode === "optimal" ? "#64748B" : "#0284C7"}
                      strokeWidth="0.55"
                      strokeDasharray="1 0.9"
                      opacity="0.5"
                    />
                  )}
                </>
              )}

              {/* Active Utility Rings */}
              {snapshot.activeUtilities.map((u) => {
                if (u.kind === "smoke") {
                  return (
                    <g key={u.id}>
                      <circle
                        cx={u.x}
                        cy={u.y}
                        r={u.radiusUnits}
                        fill="rgba(224, 242, 254, 0.72)"
                      />
                      <circle
                        cx={u.x}
                        cy={u.y}
                        r={u.radiusUnits}
                        fill="url(#smoke-hatch)"
                        stroke="#0369A1"
                        strokeWidth="0.55"
                        strokeDasharray="1.6 1.1"
                      />
                      <text
                        x={u.x}
                        y={u.y - u.radiusUnits - 1.0}
                        textAnchor="middle"
                        fontSize="1.95"
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight="600"
                        fill="#0369A1"
                        style={HALO_STYLE}
                      >
                        Smoke {u.remainingSec}s
                      </text>
                    </g>
                  );
                }
                if (u.kind === "flash") {
                  return (
                    <g key={u.id}>
                      <circle
                        cx={u.x}
                        cy={u.y}
                        r={u.radiusUnits * 0.72}
                        fill="rgba(2, 132, 199, 0.14)"
                        stroke="#0284C7"
                        strokeWidth="0.5"
                      />
                      <circle cx={u.x} cy={u.y} r="1.0" fill="#0284C7" />
                      <text
                        x={u.x}
                        y={u.y - u.radiusUnits * 0.72 - 1.0}
                        textAnchor="middle"
                        fontSize="1.95"
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight="600"
                        fill="#0369A1"
                        style={HALO_STYLE}
                      >
                        Flash
                      </text>
                    </g>
                  );
                }
                return (
                  <g key={u.id}>
                    <circle
                      cx={u.x}
                      cy={u.y}
                      r={u.radiusUnits}
                      fill="rgba(5, 150, 105, 0.08)"
                      stroke="#059669"
                      strokeWidth="0.45"
                      strokeDasharray="1.2 1.2"
                    />
                    <text
                      x={u.x}
                      y={u.y - u.radiusUnits - 1.0}
                      textAnchor="middle"
                      fontSize="1.95"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                      fill="#047857"
                      style={HALO_STYLE}
                    >
                      Recon
                    </text>
                  </g>
                );
              })}

              {/* Architectural Walls & Cover Boxes */}
              {mapGeometry.walls.map((w) => (
                <line
                  key={w.id}
                  x1={w.x1}
                  y1={w.y1}
                  x2={w.x2}
                  y2={w.y2}
                  stroke={w.kind === "box" || w.kind === "pillar" ? "#334155" : "#1E293B"}
                  strokeWidth={w.kind === "box" || w.kind === "pillar" ? "1.6" : "1.15"}
                  strokeLinecap="square"
                />
              ))}

              {/* Defender Sightline Beams to Focus Player */}
              {snapshot.sightlines.map((sl) => {
                if (!sl.exposed) {
                  if (sl.inCone && sl.blockedBySmoke && !sl.blockedByWall) {
                    return (
                      <line
                        key={`occ-${sl.defenderId}`}
                        x1={sl.fromPos.x}
                        y1={sl.fromPos.y}
                        x2={sl.toPos.x}
                        y2={sl.toPos.y}
                        stroke="#0369A1"
                        strokeWidth="0.45"
                        strokeDasharray="1.2 1.2"
                        opacity="0.48"
                      />
                    );
                  }
                  return null;
                }
                const isMulti = snapshot.exposedSightlines >= 2;
                const beamColor = isMulti ? "#DC2626" : "#059669";
                const midX = (sl.fromPos.x + sl.toPos.x) / 2;
                const midY = (sl.fromPos.y + sl.toPos.y) / 2;
                return (
                  <g key={`beam-${sl.defenderId}`}>
                    <line
                      x1={sl.fromPos.x}
                      y1={sl.fromPos.y}
                      x2={sl.toPos.x}
                      y2={sl.toPos.y}
                      stroke={beamColor}
                      strokeWidth={isMulti ? "0.75" : "0.65"}
                      strokeDasharray={isMulti ? undefined : "2.1 1.1"}
                    />
                    <rect
                      x={midX - 5.0}
                      y={midY - 2.0}
                      width="10.0"
                      height="3.8"
                      rx="1"
                      fill="#FFFFFF"
                      stroke={beamColor}
                      strokeWidth="0.32"
                    />
                    <text
                      x={midX}
                      y={midY + 0.7}
                      textAnchor="middle"
                      fontSize="2.0"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                      fill={beamColor}
                    >
                      {sl.distanceM.toFixed(1)}m
                    </text>
                  </g>
                );
              })}

              {/* Signature Detail: Live Trade-Window Tether */}
              {snapshot.primaryTether && focusPlayer?.alive && (
                <g>
                  <line
                    x1={snapshot.primaryTether.fromPos.x}
                    y1={snapshot.primaryTether.fromPos.y}
                    x2={snapshot.primaryTether.toPos.x}
                    y2={snapshot.primaryTether.toPos.y}
                    stroke={primaryTetherColor}
                    strokeWidth="0.95"
                    strokeDasharray={
                      snapshot.primaryTether.status === "tradeable"
                        ? undefined
                        : "1.8 1.1"
                    }
                  />
                  {(() => {
                    const mx =
                      (snapshot.primaryTether.fromPos.x +
                        snapshot.primaryTether.toPos.x) /
                      2;
                    const my =
                      (snapshot.primaryTether.fromPos.y +
                        snapshot.primaryTether.toPos.y) /
                      2;
                    // Offset slightly away from crowded vertical midpoint
                    const pillX = mx > 60 ? mx - 10.5 : mx + 10.5;
                    const clampedPillX = Math.max(16, Math.min(84, pillX));
                    const label = `${snapshot.supportDistanceM.toFixed(1)}m · ${snapshot.tradeRefragTimeSec.toFixed(1)}s`;
                    return (
                      <g>
                        <line
                          x1={mx}
                          y1={my}
                          x2={clampedPillX}
                          y2={my}
                          stroke={primaryTetherColor}
                          strokeWidth="0.3"
                          opacity="0.7"
                        />
                        <rect
                          x={clampedPillX - 9.0}
                          y={my - 2.2}
                          width="18.0"
                          height="4.2"
                          rx="1.1"
                          fill="#FFFFFF"
                          stroke={primaryTetherColor}
                          strokeWidth="0.4"
                        />
                        <text
                          x={clampedPillX}
                          y={my + 0.7}
                          textAnchor="middle"
                          fontSize="2.1"
                          fontFamily="IBM Plex Mono, monospace"
                          fontWeight="600"
                          fill={primaryTetherColor}
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })()}
                </g>
              )}

              {/* Player Tokens */}
              {snapshot.players.map((p) => {
                const isAtk = p.side === "attacker";
                const rad = (p.yawDeg * Math.PI) / 180;
                const noseX = p.x + Math.cos(rad) * 3.1;
                const noseY = p.y + Math.sin(rad) * 3.1;

                if (!p.alive) {
                  return (
                    <g key={p.id} opacity="0.48">
                      <line
                        x1={p.x - 1.3}
                        y1={p.y - 1.3}
                        x2={p.x + 1.3}
                        y2={p.y + 1.3}
                        stroke="#64748B"
                        strokeWidth="0.6"
                      />
                      <line
                        x1={p.x + 1.3}
                        y1={p.y - 1.3}
                        x2={p.x - 1.3}
                        y2={p.y + 1.3}
                        stroke="#64748B"
                        strokeWidth="0.6"
                      />
                      <text
                        x={p.x}
                        y={p.y + 3.4}
                        textAnchor="middle"
                        fontSize="1.9"
                        fontFamily="IBM Plex Sans, sans-serif"
                        fill="#64748B"
                        style={HALO_STYLE}
                      >
                        {p.agent}
                      </text>
                    </g>
                  );
                }

                const fill = isAtk ? "#0369A1" : "#D97706";
                const ringColor = p.isFocusPlayer
                  ? snapshot.exposedSightlines >= 2
                    ? "#DC2626"
                    : "#059669"
                  : "#FFFFFF";
                const shortLabel =
                  !isAtk && (p.weaponClass === "shotgun" || p.weaponClass === "smg")
                    ? `${p.agent} · ${p.weapon}`
                    : p.agent;

                return (
                  <g key={p.id}>
                    {p.isFocusPlayer && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="3.4"
                        fill="none"
                        stroke={ringColor}
                        strokeWidth="0.55"
                      />
                    )}
                    <line
                      x1={p.x}
                      y1={p.y}
                      x2={noseX}
                      y2={noseY}
                      stroke={fill}
                      strokeWidth="0.85"
                      strokeLinecap="round"
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={p.isFocusPlayer ? "2.35" : "2.05"}
                      fill={fill}
                      stroke="#FFFFFF"
                      strokeWidth="0.55"
                    />
                    <text
                      x={p.x}
                      y={p.y + 0.72}
                      textAnchor="middle"
                      fontSize="1.9"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                      fill="#FFFFFF"
                    >
                      {p.agent.slice(0, 2)}
                    </text>
                    <text
                      x={p.x}
                      y={p.y + 4.4}
                      textAnchor="middle"
                      fontSize="2.0"
                      fontFamily="IBM Plex Sans, sans-serif"
                      fontWeight={p.isFocusPlayer ? "600" : "500"}
                      fill="#0F172A"
                      style={HALO_STYLE}
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Live Unit Telemetry Roster Panel (eliminates empty side bands & carries weapon/LOS detail) */}
        <aside className="border-t sm:border-t-0 sm:border-l border-slate-200/80 bg-white px-3 py-2.5 flex flex-col justify-between text-xs">
          <div className="space-y-3">
            <div>
              <p className="text-[11px] font-medium text-[#64748B] mb-1.5">
                Cloud9 Attack ({attackers.filter((p) => p.alive).length} alive)
              </p>
              <ul className="space-y-1.5">
                {attackers.map((p) => (
                  <li
                    key={p.id}
                    className={`flex items-center justify-between gap-1.5 px-2 py-1 rounded-[7px] ${
                      p.isFocusPlayer
                        ? "bg-[#EFF6FF] border border-[#BFDBFE]/80"
                        : "bg-[#F8FAFC]"
                    } ${!p.alive ? "opacity-50 line-through" : ""}`}
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-[#0F172A] block leading-tight truncate">
                        {p.agent}
                      </span>
                      <span className="text-[11px] text-[#64748B] font-mono">
                        {p.weapon}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#0369A1] shrink-0">
                      {p.isFocusPlayer ? "Focus" : p.alive ? "Support" : "Out"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-medium text-[#64748B] mb-1.5">
                Defenders ({defenders.filter((p) => p.alive).length} alive)
              </p>
              <ul className="space-y-1.5">
                {defenders.map((p) => {
                  const sl = snapshot.sightlines.find(
                    (s) => s.defenderId === p.id
                  );
                  const stateLabel = !p.alive
                    ? "Elim"
                    : sl?.exposed
                      ? snapshot.exposedSightlines >= 2
                        ? "Crossfire"
                        : "1v1 LOS"
                      : sl?.blockedByWall
                        ? "Blocked"
                        : sl?.blockedBySmoke
                          ? "Smoked"
                          : "Off-angle";
                  const stateTone = !p.alive
                    ? "text-[#94A3B8]"
                    : sl?.exposed
                      ? snapshot.exposedSightlines >= 2
                        ? "text-[#B91C1C] font-semibold"
                        : "text-[#047857] font-semibold"
                      : !sl?.blockedByWall && sl?.blockedBySmoke
                        ? "text-[#0369A1]"
                        : "text-[#64748B]";

                  return (
                    <li
                      key={p.id}
                      className={`flex items-center justify-between gap-1.5 px-2 py-1 rounded-[7px] bg-[#F8FAFC] ${
                        !p.alive ? "opacity-50 line-through" : ""
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-[#0F172A] block leading-tight truncate">
                          {p.agent}
                        </span>
                        <span className="text-[11px] text-[#64748B] font-mono">
                          {p.weapon}
                        </span>
                      </div>
                      <span className={`font-mono text-[10px] shrink-0 ${stateTone}`}>
                        {stateLabel}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="pt-2 mt-2 border-t border-slate-100 text-[11px] font-mono text-[#64748B] tabular-nums flex items-center justify-between">
            <span>Active util</span>
            <span className="text-[#0F172A] font-medium">
              {snapshot.activeUtilities.length} live
            </span>
          </div>
        </aside>
      </div>

      {/* Quiet Map Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2 border-t border-slate-200/80 bg-[#FAFBFC] text-[12px] text-[#475569]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0369A1]" />
            Cloud9 ATK
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
            Defenders
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-[#059669] rounded-full" />
            Tradeable &lt;= 2.2s / 1v1
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-[#DC2626] rounded-full" />
            Untradeable / Crossfire
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
          Scale 1u = {mapGeometry.metersPerUnit.toFixed(2)}m
        </span>
      </div>
    </div>
  );
}

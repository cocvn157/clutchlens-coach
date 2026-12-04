import { formatRoundClock } from "../engine/clutchLensEngine";
import type { CounterfactualComparisonResult } from "../engine/types";

interface WinProbChartProps {
  comparison: CounterfactualComparisonResult;
  activeTick: number;
  pivotTick: number;
  onSelectTick: (tick: number) => void;
}

export function WinProbChart({
  comparison,
  activeTick,
  pivotTick,
  onSelectTick,
}: WinProbChartProps) {
  const width = 620;
  const height = 210;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xOf = (tick: number) => padL + (tick / 60) * plotW;
  const yOf = (bps: number) => padT + (1 - bps / 10000) * plotH;

  const actualPoints = comparison.actual.ticks
    .map((t) => `${xOf(t.tick).toFixed(1)},${yOf(t.winProbBps).toFixed(1)}`)
    .join(" ");

  const optimalPoints = comparison.optimal.ticks
    .map((t) => `${xOf(t.tick).toFixed(1)},${yOf(t.winProbBps).toFixed(1)}`)
    .join(" ");

  // Shaded uplift band between optimal and actual
  const areaForward = comparison.optimal.ticks.map(
    (t) => `${xOf(t.tick).toFixed(1)},${yOf(t.winProbBps).toFixed(1)}`
  );
  const areaBackward = [...comparison.actual.ticks]
    .reverse()
    .map((t) => `${xOf(t.tick).toFixed(1)},${yOf(t.winProbBps).toFixed(1)}`);
  const areaPath = `M ${areaForward.join(" L ")} L ${areaBackward.join(" L ")} Z`;

  const actNow = comparison.actual.ticks[activeTick];
  const optNow = comparison.optimal.ticks[activeTick];
  const deltaNowBps = optNow.winProbBps - actNow.winProbBps;

  const yTicks = [20, 40, 60, 80];
  const xTicks = [0, 15, 30, 45, 60];

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const rawTick = Math.round(((relX - padL) / plotW) * 60);
    onSelectTick(Math.max(0, Math.min(60, rawTick)));
  };

  return (
    <section className="bg-white border border-slate-200/90 rounded-[14px] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Counterfactual win-probability trajectory
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Click anywhere along the 1:25 to 0:25 curve to scrub the tactical replay
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
            <span className="w-3 h-0.5 bg-[#0284C7] rounded-full" />
            Coach optimal ({optNow.winProbPct.toFixed(1)}%)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#64748B]">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-[#64748B]" />
            Actual ({actNow.winProbPct.toFixed(1)}%)
          </span>
          <span className="font-mono font-semibold text-[#047857] tabular-nums">
            {deltaNowBps >= 0 ? "+" : ""}
            {deltaNowBps} bps
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block cursor-pointer select-none"
        onClick={handleClick}
        role="img"
        aria-label="Counterfactual win probability chart from 1:25 to 0:25"
      >
        {/* Horizontal muted gridlines */}
        {yTicks.map((pct) => {
          const y = yOf(pct * 100);
          return (
            <g key={pct}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="rgba(15, 23, 42, 0.07)"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#64748B"
              >
                {pct}%
              </text>
            </g>
          );
        })}

        {/* 50% equilibrium line */}
        <line
          x1={padL}
          y1={yOf(5000)}
          x2={width - padR}
          y2={yOf(5000)}
          stroke="rgba(15, 23, 42, 0.14)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Pivot vertical marker */}
        <line
          x1={xOf(pivotTick)}
          y1={padT}
          x2={xOf(pivotTick)}
          y2={height - padB}
          stroke="rgba(3, 105, 161, 0.28)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Shaded Counterfactual Uplift Area */}
        <path d={areaPath} fill="rgba(2, 132, 199, 0.09)" />

        {/* Actual Trajectory (dashed neutral slate) */}
        <polyline
          points={actualPoints}
          fill="none"
          stroke="#64748B"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />

        {/* Optimal Trajectory (solid Cloud9 blue accent) */}
        <polyline
          points={optimalPoints}
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Active Tick Playhead */}
        <line
          x1={xOf(activeTick)}
          y1={padT}
          x2={xOf(activeTick)}
          y2={height - padB}
          stroke="#0F172A"
          strokeWidth="1.2"
        />

        {/* Active Points */}
        <circle
          cx={xOf(activeTick)}
          cy={yOf(actNow.winProbBps)}
          r="4"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="2"
        />
        <circle
          cx={xOf(activeTick)}
          cy={yOf(optNow.winProbBps)}
          r="4.5"
          fill="#0284C7"
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* X Axis clock labels */}
        {xTicks.map((t) => (
          <text
            key={t}
            x={xOf(t)}
            y={height - 8}
            textAnchor="middle"
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
            fill="#64748B"
          >
            {formatRoundClock(85 - t)}
          </text>
        ))}
      </svg>
    </section>
  );
}

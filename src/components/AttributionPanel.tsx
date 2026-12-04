import { CheckCircle2 } from "lucide-react";
import type {
  SimulationTimelineResult,
  TickEvaluationSnapshot,
} from "../engine/types";

interface AttributionPanelProps {
  snapshot: TickEvaluationSnapshot;
  timeline: SimulationTimelineResult;
}

export function AttributionPanel({
  snapshot,
  timeline,
}: AttributionPanelProps) {
  const maxAbsBps = Math.max(
    450,
    ...snapshot.attribution.map((f) => Math.abs(f.deltaBps))
  );

  return (
    <section className="bg-white border border-slate-200/90 rounded-[14px] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#0F172A]">
            5-factor micro-mistake attribution
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Exact basis-point breakdown at clock {snapshot.clockLabel}
          </p>
        </div>
        <span
          className={`font-mono text-xs font-semibold tabular-nums px-2 py-0.5 rounded-[6px] ${
            snapshot.rawDeltaBps >= 0
              ? "bg-[#ECFDF5] text-[#047857]"
              : "bg-[#FEF2F2] text-[#B91C1C]"
          }`}
        >
          {snapshot.rawDeltaBps >= 0 ? "+" : ""}
          {snapshot.rawDeltaBps} bps net
        </span>
      </div>

      <div className="space-y-3">
        {snapshot.attribution.map((factor) => {
          const isPos = factor.deltaBps >= 0;
          const pct = Math.min(100, Math.round((Math.abs(factor.deltaBps) / maxAbsBps) * 100));
          const barColor =
            factor.severity === "optimal"
              ? "bg-[#059669]"
              : factor.severity === "warning"
                ? "bg-[#D97706]"
                : "bg-[#DC2626]";
          const textTone = isPos ? "text-[#047857]" : "text-[#B91C1C]";

          return (
            <div
              key={factor.key}
              className="pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#0F172A]">{factor.label}</span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                    {factor.metricValue}
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums w-[66px] text-right ${textTone}`}
                  >
                    {isPos ? "+" : ""}
                    {factor.deltaBps} bps
                  </span>
                </div>
              </div>

              {/* Diverging clean meter */}
              <div className="mt-1.5 grid grid-cols-2 items-center gap-0.5 h-1.5">
                <div className="h-full bg-slate-100 rounded-l-full flex justify-end overflow-hidden">
                  {!isPos && (
                    <div
                      className={`h-full rounded-l-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  )}
                </div>
                <div className="h-full bg-slate-100 rounded-r-full flex justify-start overflow-hidden">
                  {isPos && (
                    <div
                      className={`h-full rounded-r-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  )}
                </div>
              </div>

              <p className="text-[11px] text-[#64748B] mt-1 leading-snug">
                {factor.explanation}
              </p>
            </div>
          );
        })}
      </div>

      {/* Deterministic Conservation Seal */}
      <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#047857]">
          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          Exact conservation · drift {timeline.maxConservationDriftBps} bps
        </span>
        <span className="font-mono text-[#64748B] tabular-nums">
          Digest {timeline.replayDigestHex}
        </span>
      </div>
    </section>
  );
}

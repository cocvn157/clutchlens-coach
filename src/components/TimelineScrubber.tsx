import { Pause, Play, SkipBack, SkipForward, Target } from "lucide-react";
import { formatRoundClock } from "../engine/clutchLensEngine";
import type { GridSeriesFeedPayload } from "../engine/types";

interface TimelineScrubberProps {
  feed: GridSeriesFeedPayload;
  tick: number;
  isPlaying: boolean;
  onTickChange: (tick: number) => void;
  onTogglePlay: () => void;
  onJumpPivot: () => void;
}

export function TimelineScrubber({
  feed,
  tick,
  isPlaying,
  onTickChange,
  onTogglePlay,
  onJumpPivot,
}: TimelineScrubberProps) {
  const currentClock = formatRoundClock(85 - tick);
  const pivotClock = formatRoundClock(85 - feed.pivotTick);
  const pivotPct = (feed.pivotTick / 60) * 100;
  const infoPct = (feed.firstInfoContactTick / 60) * 100;

  return (
    <div className="bg-white border border-slate-200/90 rounded-[12px] px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause mid-round replay" : "Play mid-round replay"}
            className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-[8px] bg-[#0369A1] text-white text-xs font-medium hover:bg-[#0284C7] transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Play className="w-4 h-4" strokeWidth={1.5} />
            )}
            <span>{isPlaying ? "Pause" : "Replay"}</span>
          </button>

          <button
            type="button"
            onClick={() => onTickChange(Math.max(0, tick - 1))}
            aria-label="Step back 1 second"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] border border-slate-200 bg-white text-[#475569] hover:bg-slate-50 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => onTickChange(Math.min(60, tick + 1))}
            aria-label="Step forward 1 second"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] border border-slate-200 bg-white text-[#475569] hover:bg-slate-50 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={onJumpPivot}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[8px] border border-slate-200 bg-white text-xs font-medium text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer tabular-nums"
          >
            <Target className="w-4 h-4 text-[#0369A1]" strokeWidth={1.5} />
            <span>Pivot {pivotClock}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <span className="hidden sm:inline">Mid-round clock</span>
          <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
            {currentClock}
          </span>
          <span className="hidden md:inline-flex items-center gap-1 ml-1">
            <span className="keycap">Space</span>
          </span>
        </div>
      </div>

      {/* Scrub Track with Key Event Markers */}
      <div className="relative pt-1 pb-4">
        <input
          type="range"
          min={0}
          max={60}
          step={1}
          value={tick}
          onChange={(e) => onTickChange(Number(e.target.value))}
          aria-label="Mid-round clock timeline scrubber from 1:25 to 0:25"
          className="tactical-slider relative z-10"
        />

        {/* Marker ticks below rail */}
        <div className="relative h-4 mt-1 text-[11px] font-mono text-[#64748B] tabular-nums">
          <span className="absolute left-0">1:25</span>
          <span
            className="absolute -translate-x-1/2 text-[#D97706]"
            style={{ left: `${infoPct}%` }}
            title="First info contact"
          >
            Info
          </span>
          <span
            className="absolute -translate-x-1/2 font-medium text-[#0369A1]"
            style={{ left: `${pivotPct}%` }}
            title={`Pivotal engagement window (${pivotClock})`}
          >
            Pivot {pivotClock}
          </span>
          <span className="absolute right-0">0:25</span>
        </div>
      </div>
    </div>
  );
}

import { RotateCcw } from "lucide-react";
import type { WhatIfParameters } from "../engine/types";

interface WhatIfControlsProps {
  whatIf: WhatIfParameters;
  isClutch1vX: boolean;
  onChange: (next: WhatIfParameters) => void;
  onReset: () => void;
}

export function WhatIfControls({
  whatIf,
  isClutch1vX,
  onChange,
  onReset,
}: WhatIfControlsProps) {
  return (
    <section className="bg-white border border-slate-200/90 rounded-[14px] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Counterfactual spacing &amp; timing controls
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Adjust parameters live to re-solve refrag tethers and win probability
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[8px] border border-slate-200 bg-white text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Reset</span>
        </button>
      </div>

      <div className="space-y-3.5">
        {/* Slider 1: Support Spacing */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="slider-spacing" className="font-medium text-[#0F172A]">
              {isClutch1vX ? "Cover-reset spacing distance" : "Support buddy spacing"}
            </label>
            <span className="font-mono text-xs font-semibold text-[#0369A1] tabular-nums">
              {whatIf.supportSpacingM.toFixed(1)}m
            </span>
          </div>
          <input
            id="slider-spacing"
            type="range"
            min={6.0}
            max={22.0}
            step={0.2}
            value={whatIf.supportSpacingM}
            onChange={(e) =>
              onChange({ ...whatIf, supportSpacingM: Number(e.target.value) })
            }
            className="tactical-slider"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#64748B] mt-1 tabular-nums">
            <span>6.0m tight</span>
            <span>14.0m trade threshold</span>
            <span>22.0m dry-peek</span>
          </div>
        </div>

        {/* Slider 2: Rotation Trigger Latency */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="slider-rotation" className="font-medium text-[#0F172A]">
              Rotation trigger delay after contact
            </label>
            <span className="font-mono text-xs font-semibold text-[#0369A1] tabular-nums">
              {whatIf.rotationTriggerDelaySec.toFixed(1)}s
            </span>
          </div>
          <input
            id="slider-rotation"
            type="range"
            min={1.0}
            max={9.0}
            step={0.1}
            value={whatIf.rotationTriggerDelaySec}
            onChange={(e) =>
              onChange({
                ...whatIf,
                rotationTriggerDelaySec: Number(e.target.value),
              })
            }
            className="tactical-slider"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#64748B] mt-1 tabular-nums">
            <span>1.0s snap call</span>
            <span>2.5s target</span>
            <span>9.0s late rotate</span>
          </div>
        </div>

        {/* Slider 3: Utility Sync Shift */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="slider-utility" className="font-medium text-[#0F172A]">
              Flash / smoke sync vs swing
            </label>
            <span className="font-mono text-xs font-semibold text-[#0369A1] tabular-nums">
              {whatIf.utilitySyncShiftSec > 0 ? "+" : ""}
              {whatIf.utilitySyncShiftSec.toFixed(1)}s
            </span>
          </div>
          <input
            id="slider-utility"
            type="range"
            min={-3.0}
            max={3.0}
            step={0.1}
            value={whatIf.utilitySyncShiftSec}
            onChange={(e) =>
              onChange({
                ...whatIf,
                utilitySyncShiftSec: Number(e.target.value),
              })
            }
            className="tactical-slider"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#64748B] mt-1 tabular-nums">
            <span>-3.0s early</span>
            <span>0.0s synced</span>
            <span>+3.0s late</span>
          </div>
        </div>
      </div>
    </section>
  );
}

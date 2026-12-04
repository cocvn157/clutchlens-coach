import { AlertCircle, CheckCircle2, Download, X } from "lucide-react";
import { useState } from "react";
import {
  parseGridMatchFeed,
  serializeScenarioToGridJson,
} from "../engine/gridAdapter";
import type { ScenarioId } from "../engine/types";

interface GridInspectorModalProps {
  scenarioId: ScenarioId;
  onClose: () => void;
}

export function GridInspectorModal({
  scenarioId,
  onClose,
}: GridInspectorModalProps) {
  const [jsonText, setJsonText] = useState(() =>
    serializeScenarioToGridJson(scenarioId)
  );
  const parsed = parseGridMatchFeed(jsonText);

  const handleDownloadGrid = () => {
    const blob = new Blob([jsonText], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${scenarioId}-grid-telemetry.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="GRID telemetry schema inspector"
    >
      <div className="bg-white border border-slate-200 rounded-[16px] w-full max-w-3xl max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              GRID-compatible telemetry adapter inspector
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Live schema validation for grid.valorant.telemetry.v2 match feeds
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close GRID inspector"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] border border-slate-200 text-[#475569] hover:text-[#0F172A] hover:bg-slate-50 cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="px-5 py-3 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          {parsed.validation.valid ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#047857]">
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
              Valid GRID v2 feed · {parsed.validation.playerCount} players ·{" "}
              {parsed.validation.eventCount} events · {parsed.validation.wallCount}{" "}
              map walls
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B91C1C]">
              <AlertCircle className="w-4 h-4" strokeWidth={1.75} />
              Validation failed: {parsed.validation.errors[0]}
            </span>
          )}

          <button
            type="button"
            onClick={handleDownloadGrid}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[8px] border border-slate-200 bg-white text-xs font-medium text-[#0F172A] hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
            <span>Download GRID JSON</span>
          </button>
        </div>

        <div className="p-4 flex-1 overflow-hidden">
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            spellCheck={false}
            aria-label="GRID match telemetry JSON payload"
            className="w-full h-[46vh] font-mono text-xs text-[#0F172A] bg-[#F8FAFC] border border-slate-200 rounded-[10px] p-3 focus:outline-none focus:border-[#0369A1] resize-none"
          />
        </div>
      </div>
    </div>
  );
}

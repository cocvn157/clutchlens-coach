import { Check, Copy, Download, FileText, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { formatRoundClock } from "../engine/clutchLensEngine";
import type {
  CoachDossierExport,
  GridSeriesFeedPayload,
  SimulationMode,
} from "../engine/types";

interface CoachBriefPanelProps {
  feed: GridSeriesFeedPayload;
  dossier: CoachDossierExport;
  activeMode: SimulationMode;
  activeClockSec: number;
  isSpeaking: boolean;
  onToggleSpeak: () => void;
  onDownloadMarkdown: () => void;
  onDownloadJson: () => void;
  onCopyMarkdown: () => Promise<void>;
}

export function CoachBriefPanel({
  feed,
  dossier,
  activeMode,
  activeClockSec,
  isSpeaking,
  onToggleSpeak,
  onDownloadMarkdown,
  onDownloadJson,
  onCopyMarkdown,
}: CoachBriefPanelProps) {
  const [copied, setCopied] = useState(false);

  const visibleEvents = feed.events.filter(
    (ev) => ev.mode === "both" || ev.mode === activeMode
  );

  const handleCopy = async () => {
    await onCopyMarkdown();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="bg-white border border-slate-200/90 rounded-[14px] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Film-room coaching brief
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Actionable IGL callout and synced GRID telemetry timeline
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleSpeak}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[8px] border border-slate-200 bg-white text-xs font-medium text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
          >
            {isSpeaking ? (
              <VolumeX className="w-3.5 h-3.5 text-[#DC2626]" strokeWidth={1.5} />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#0369A1]" strokeWidth={1.5} />
            )}
            <span>{isSpeaking ? "Stop brief" : "Audio brief"}</span>
          </button>
        </div>

        {/* Concise Prescription Block */}
        <div className="rounded-[10px] bg-[#F8FAFC] border border-slate-200/80 p-3 space-y-2 text-xs">
          <p className="font-semibold text-[#0F172A] leading-snug">
            {dossier.coachingPrescription.headline}
          </p>
          <p className="text-[#475569] leading-relaxed">
            <span className="font-medium text-[#B91C1C]">Actual play: </span>
            {dossier.coachingPrescription.actualMistake}
          </p>
          <p className="text-[#475569] leading-relaxed">
            <span className="font-medium text-[#047857]">Coach adjustment: </span>
            {dossier.coachingPrescription.optimalFix}
          </p>
        </div>

        {/* Synced GRID Event Log */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-1.5">
            <span className="font-medium text-[#0F172A]">GRID event feed</span>
            <span className="font-mono text-[11px] tabular-nums">
              {feed.seriesId}
            </span>
          </div>
          <ul className="divide-y divide-slate-100 border border-slate-200/80 rounded-[10px] overflow-hidden">
            {visibleEvents.map((ev) => {
              const isPastOrNow = ev.roundClockSec >= activeClockSec;
              const isCurrent = Math.abs(ev.roundClockSec - activeClockSec) <= 2;
              return (
                <li
                  key={ev.seq}
                  className={`flex items-start gap-2.5 px-3 py-2 text-xs transition-colors ${
                    isCurrent
                      ? "bg-[#EFF6FF] text-[#0F172A]"
                      : isPastOrNow
                        ? "bg-white text-[#475569]"
                        : "bg-white text-[#94A3B8]"
                  }`}
                >
                  <span className="font-mono text-[11px] font-medium tabular-nums shrink-0 mt-0.5 text-[#0369A1]">
                    {formatRoundClock(ev.roundClockSec)}
                  </span>
                  <span className="leading-snug">{ev.summary}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Export Bar */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80">
        <button
          type="button"
          onClick={onDownloadMarkdown}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] bg-[#0369A1] text-white text-xs font-medium hover:bg-[#0284C7] transition-colors cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Markdown brief</span>
        </button>

        <button
          type="button"
          onClick={onDownloadJson}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border border-slate-200 bg-white text-xs font-medium text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#475569]" strokeWidth={1.5} />
          <span>Dossier JSON</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border border-slate-200 bg-white text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#059669]" strokeWidth={1.5} />
          ) : (
            <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
          )}
          <span>{copied ? "Copied" : "Copy review"}</span>
        </button>
      </div>
    </section>
  );
}

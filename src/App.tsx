import {
  Crosshair,
  Download,
  FileJson,
  Layers,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AttributionPanel } from "./components/AttributionPanel";
import { CoachBriefPanel } from "./components/CoachBriefPanel";
import { GridInspectorModal } from "./components/GridInspectorModal";
import { TacticalMapCanvas } from "./components/TacticalMapCanvas";
import { TimelineScrubber } from "./components/TimelineScrubber";
import { WhatIfControls } from "./components/WhatIfControls";
import { WinProbChart } from "./components/WinProbChart";
import {
  compareCounterfactual,
  getDefaultWhatIf,
} from "./engine/clutchLensEngine";
import {
  buildCoachDossierExport,
  buildCoachMarkdownReport,
  buildSpokenCoachCallout,
} from "./engine/exportBuilder";
import { getScenarioFeed } from "./engine/gridAdapter";
import type {
  ScenarioId,
  SimulationMode,
  WhatIfParameters,
} from "./engine/types";

const SCENARIO_TABS: Array<{ id: ScenarioId; shortLabel: string; tag: string }> = [
  { id: "ascent-mid-market", shortLabel: "Ascent Mid", tag: "4v4" },
  { id: "lotus-a-rubble", shortLabel: "Lotus Rubble", tag: "4v4" },
  { id: "bind-hookah-antieco", shortLabel: "Bind Anti-Eco", tag: "Eco" },
  { id: "haven-c-clutch", shortLabel: "Haven 1v3", tag: "1v3" },
];

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("ascent-mid-market");
  const [mode, setMode] = useState<SimulationMode>("actual");
  const [tick, setTick] = useState<number>(
    () => getScenarioFeed("ascent-mid-market").pivotTick
  );
  const [whatIf, setWhatIf] = useState<WhatIfParameters>(() =>
    getDefaultWhatIf("ascent-mid-market", "actual")
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [showGhostOverlay, setShowGhostOverlay] = useState(true);
  const [showGridModal, setShowGridModal] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const feed = useMemo(() => getScenarioFeed(scenarioId), [scenarioId]);

  const handleSelectScenario = useCallback(
    (nextId: ScenarioId) => {
      const nextFeed = getScenarioFeed(nextId);
      setScenarioId(nextId);
      setTick(nextFeed.pivotTick);
      setWhatIf(getDefaultWhatIf(nextId, mode));
      setIsPlaying(false);
    },
    [mode]
  );

  const handleSelectMode = useCallback(
    (nextMode: SimulationMode) => {
      setMode(nextMode);
      setWhatIf(getDefaultWhatIf(scenarioId, nextMode));
    },
    [scenarioId]
  );

  const handleResetWhatIf = useCallback(() => {
    setWhatIf(getDefaultWhatIf(scenarioId, mode));
  }, [scenarioId, mode]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setTick((prev) => {
        if (prev >= 60) {
          setIsPlaying(false);
          return 60;
        }
        return prev + 1;
      });
    }, 260);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  // Keyboard shortcuts (Space = play/pause, Arrows = step)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        setIsPlaying(false);
        setTick((t) => Math.min(60, t + 1));
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        setIsPlaying(false);
        setTick((t) => Math.max(0, t - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const comparison = useMemo(
    () =>
      compareCounterfactual(scenarioId, {
        mode,
        whatIf,
      }),
    [scenarioId, mode, whatIf]
  );

  const activeTimeline = mode === "optimal" ? comparison.optimal : comparison.actual;
  const counterpartTimeline =
    mode === "optimal" ? comparison.actual : comparison.optimal;
  const activeSnapshot = activeTimeline.ticks[tick] ?? activeTimeline.pivotSnapshot;
  const counterpartSnapshot =
    counterpartTimeline.ticks[tick] ?? counterpartTimeline.pivotSnapshot;

  const dossier = useMemo(
    () => buildCoachDossierExport(comparison, mode, activeSnapshot, whatIf),
    [comparison, mode, activeSnapshot, whatIf]
  );

  const markdownReport = useMemo(
    () => buildCoachMarkdownReport(dossier),
    [dossier]
  );

  const handleToggleSpeak = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsSpeaking((s) => !s);
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      buildSpokenCoachCallout(dossier)
    );
    utterance.rate = 1.04;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [dossier, isSpeaking]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadMarkdown = () => {
    downloadBlob(
      markdownReport,
      `clutchlens-${scenarioId}-r${feed.roundNumber}.md`,
      "text/markdown;charset=utf-8"
    );
  };

  const handleDownloadJson = () => {
    downloadBlob(
      JSON.stringify(dossier, null, 2),
      `clutchlens-${scenarioId}-dossier.json`,
      "application/json;charset=utf-8"
    );
  };

  const handleCopyMarkdown = async () => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(markdownReport);
    }
  };

  const winDeltaVsOtherPts =
    (activeSnapshot.winProbBps - counterpartSnapshot.winProbBps) / 100;
  const pivotUpliftBps = comparison.pivotDeltaBps;

  const tradeTone =
    activeSnapshot.tradeStatus === "tradeable" ||
    (activeSnapshot.tradeStatus === "solo_reset" &&
      activeSnapshot.supportDistanceM <= 11.0)
      ? "text-[#047857]"
      : activeSnapshot.tradeStatus === "marginal"
        ? "text-[#B45309]"
        : "text-[#B91C1C]";

  const isolationTone =
    activeSnapshot.exposedSightlines <= 1 ? "text-[#047857]" : "text-[#B91C1C]";

  const rangeStatLabel =
    feed.defenderBuyTier === "eco_smg_shotgun"
      ? "Anti-eco range discipline"
      : "Rotation trigger latency";

  const rangeStatPrimary =
    feed.defenderBuyTier === "eco_smg_shotgun"
      ? `${activeSnapshot.minCloseWeaponDistM.toFixed(1)}m`
      : `${activeSnapshot.rotationLatencySec.toFixed(1)}s`;

  const rangeStatComparison =
    feed.defenderBuyTier === "eco_smg_shotgun"
      ? `${activeSnapshot.antiEcoRiskScore}% trap risk vs >= 15m safe`
      : `${activeSnapshot.rotationLatencySec <= 2.5 ? "On target" : "Late"} vs 2.5s call`;

  const rangeStatTone =
    feed.defenderBuyTier === "eco_smg_shotgun"
      ? activeSnapshot.antiEcoRiskScore <= 25
        ? "text-[#047857]"
        : "text-[#B91C1C]"
      : activeSnapshot.rotationLatencySec <= 2.8
        ? "text-[#047857]"
        : "text-[#B45309]";

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#0F172A]">
      {/* Quiet Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Flat Product Wordmark */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-[7px] bg-[#0369A1] text-white flex items-center justify-center shrink-0">
              <Crosshair className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="text-[15px] font-semibold tracking-tight text-[#0F172A] truncate">
                ClutchLens Coach
              </span>
              <span className="hidden xl:inline text-xs text-[#64748B] truncate">
                VALORANT mid-round &amp; 1vX film room
              </span>
            </div>
          </div>

          {/* Desktop 4-Scenario Switcher */}
          <nav
            aria-label="Competitive match scenarios"
            className="hidden md:flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-[10px]"
          >
            {SCENARIO_TABS.map((tab) => {
              const active = tab.id === scenarioId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectScenario(tab.id)}
                  className={`h-7 px-3 rounded-[7px] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? "bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  <span>{tab.shortLabel}</span>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    {tab.tag}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Quiet Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleSpeak}
              aria-label={isSpeaking ? "Stop audio callout" : "Play audio callout"}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[8px] border border-slate-200 bg-white text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {isSpeaking ? (
                <VolumeX className="w-4 h-4 text-[#DC2626]" strokeWidth={1.5} />
              ) : (
                <Volume2 className="w-4 h-4" strokeWidth={1.5} />
              )}
              <span className="hidden sm:inline">
                {isSpeaking ? "Stop" : "Brief"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowGridModal(true)}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[8px] border border-slate-200 bg-white text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <FileJson className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">GRID JSON</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] bg-[#0369A1] text-white text-xs font-medium hover:bg-[#0284C7] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" strokeWidth={1.5} />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Mobile Scenario Switcher Row */}
        <div className="md:hidden border-t border-slate-200/80 px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {SCENARIO_TABS.map((tab) => {
            const active = tab.id === scenarioId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectScenario(tab.id)}
                className={`h-7 px-2.5 rounded-[7px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0369A1] text-white"
                    : "bg-[#F1F5F9] text-[#475569]"
                }`}
              >
                {tab.shortLabel}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Tactical Workbench */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 space-y-3">
        {/* Context Header + Counterfactual Mode Switch */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-[#0F172A] tracking-tight">
                {feed.title}
              </h1>
              <span className="font-mono text-xs text-[#475569] bg-white border border-slate-200 rounded-[6px] px-2 py-0.5 tabular-nums">
                Round {feed.roundNumber} · {feed.scoreline}
              </span>
              <span className="text-xs text-[#64748B]">
                {feed.situationLabel}
              </span>
            </div>
            <p className="text-xs text-[#475569] mt-0.5">{feed.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowGhostOverlay((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] border text-xs font-medium transition-colors cursor-pointer ${
                showGhostOverlay
                  ? "bg-white border-slate-300 text-[#0F172A]"
                  : "bg-transparent border-slate-200 text-[#64748B]"
              }`}
            >
              <Layers className="w-4 h-4 text-[#0369A1]" strokeWidth={1.5} />
              <span>Ghost overlay</span>
            </button>

            <div
              role="group"
              aria-label="Counterfactual replay mode"
              className="inline-flex items-center bg-[#E2E8F0]/75 p-1 rounded-[10px]"
            >
              <button
                type="button"
                onClick={() => handleSelectMode("actual")}
                className={`h-7 px-3 rounded-[7px] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  mode === "actual"
                    ? "bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                <span>Actual match</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode("optimal")}
                className={`h-7 px-3 rounded-[7px] text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  mode === "optimal"
                    ? "bg-[#0369A1] text-white shadow-[0_1px_2px_rgba(15,23,42,0.12)]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    mode === "optimal" ? "bg-[#6EE7B7]" : "bg-[#059669]"
                  }`}
                />
                <span>Coach optimal spacing</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    mode === "optimal" ? "text-[#E0F2FE]" : "text-[#047857]"
                  }`}
                >
                  +{pivotUpliftBps} bps
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Clean Stat Cards (Pure Numbers + Explicit Comparison) */}
        <section
          aria-label="Key mid-round metrics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <div className="bg-white border border-slate-200/90 rounded-[12px] px-4 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-xs text-[#64748B]">Round win probability</p>
            <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
              {activeSnapshot.winProbPct.toFixed(1)}%
            </p>
            <p
              className={`font-mono text-xs tabular-nums mt-0.5 ${
                winDeltaVsOtherPts >= 0 ? "text-[#047857]" : "text-[#B91C1C]"
              }`}
            >
              {winDeltaVsOtherPts >= 0 ? "+" : ""}
              {winDeltaVsOtherPts.toFixed(1)} pts vs{" "}
              {mode === "optimal" ? "actual" : "optimal"}
            </p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-[12px] px-4 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-xs text-[#64748B]">
              {feed.isClutch1vX ? "Cover-reset spacing" : "Trade-window discipline"}
            </p>
            <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
              {activeSnapshot.tradeRefragTimeSec.toFixed(1)}s
            </p>
            <p className={`font-mono text-xs tabular-nums mt-0.5 ${tradeTone}`}>
              {activeSnapshot.supportDistanceM.toFixed(1)}m ·{" "}
              {activeSnapshot.tradeStatus === "tradeable"
                ? "Tradeable <= 2.2s"
                : activeSnapshot.tradeStatus === "marginal"
                  ? "Marginal 2.3–3.5s"
                  : activeSnapshot.tradeStatus === "solo_reset"
                    ? activeSnapshot.supportDistanceM <= 11.0
                      ? "Tight 1vX reset"
                      : "Wide 1vX exposure"
                    : "Untradeable dry-peek"}
            </p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-[12px] px-4 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-xs text-[#64748B]">Simultaneous sightlines</p>
            <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
              {activeSnapshot.exposedSightlines}
              <span className="text-sm font-normal text-[#64748B]">
                {" "}
                / {activeSnapshot.sightlines.length}
              </span>
            </p>
            <p className={`font-mono text-xs tabular-nums mt-0.5 ${isolationTone}`}>
              Isolation {activeSnapshot.angleIsolationScore}/100 vs 1v1 goal
            </p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-[12px] px-4 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-xs text-[#64748B]">{rangeStatLabel}</p>
            <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
              {rangeStatPrimary}
            </p>
            <p className={`font-mono text-xs tabular-nums mt-0.5 ${rangeStatTone}`}>
              {rangeStatComparison}
            </p>
          </div>
        </section>

        {/* Primary Asymmetric Split: 7 cols Tactical Map + Scrubber | 5 cols Attribution + What-If */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-3">
            <TacticalMapCanvas
              feed={feed}
              snapshot={activeSnapshot}
              counterpartSnapshot={counterpartSnapshot}
              mode={mode}
              showGhostOverlay={showGhostOverlay}
            />
            <TimelineScrubber
              feed={feed}
              tick={tick}
              isPlaying={isPlaying}
              onTickChange={(nextTick) => {
                setIsPlaying(false);
                setTick(nextTick);
              }}
              onTogglePlay={() => {
                if (tick >= 60) setTick(0);
                setIsPlaying((p) => !p);
              }}
              onJumpPivot={() => {
                setIsPlaying(false);
                setTick(feed.pivotTick);
              }}
            />
          </div>

          <div className="lg:col-span-5 space-y-3">
            <AttributionPanel
              snapshot={activeSnapshot}
              timeline={activeTimeline}
            />
            <WhatIfControls
              whatIf={whatIf}
              isClutch1vX={feed.isClutch1vX}
              onChange={setWhatIf}
              onReset={handleResetWhatIf}
            />
          </div>
        </div>

        {/* Secondary Analysis Row: Win-Prob Trajectory Chart + Coach Brief & GRID Event Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7">
            <WinProbChart
              comparison={comparison}
              activeTick={tick}
              pivotTick={feed.pivotTick}
              onSelectTick={(nextTick) => {
                setIsPlaying(false);
                setTick(nextTick);
              }}
            />
          </div>

          <div className="lg:col-span-5">
            <CoachBriefPanel
              feed={feed}
              dossier={dossier}
              activeMode={mode}
              activeClockSec={activeSnapshot.roundClockSec}
              isSpeaking={isSpeaking}
              onToggleSpeak={handleToggleSpeak}
              onDownloadMarkdown={handleDownloadMarkdown}
              onDownloadJson={handleDownloadJson}
              onCopyMarkdown={handleCopyMarkdown}
            />
          </div>
        </div>

        {/* Quiet Footer */}
        <footer className="pt-2 pb-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>
            ClutchLens Coach · Cloud9 x JetBrains Sky&apos;s The Limit 2026 (Category 1 — VALORANT)
          </span>
          <span className="font-mono text-[11px] tabular-nums">
            GRID schema {feed.schemaVersion} · Deterministic 61-tick solver
          </span>
        </footer>
      </main>

      {showGridModal && (
        <GridInspectorModal
          scenarioId={scenarioId}
          onClose={() => setShowGridModal(false)}
        />
      )}
    </div>
  );
}

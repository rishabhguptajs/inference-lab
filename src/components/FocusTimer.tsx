"use client";

import { Pause, Play, Square } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { cx } from "./ui";

export function useElapsed() {
  const timer = useStore((s) => s.timer);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!timer.running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timer.running]);
  return timer.accumulated + (timer.running && timer.startedAt ? now - timer.startedAt : 0);
}

export function fmtClock(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function FocusTimer() {
  const timer = useStore((s) => s.timer);
  const start = useStore((s) => s.timerStart);
  const pause = useStore((s) => s.timerPause);
  const stop = useStore((s) => s.timerStop);
  const setLabel = useStore((s) => s.timerSetLabel);
  const elapsed = useElapsed();
  const active = timer.running || timer.accumulated > 0;

  return (
    <div className={cx("rounded-lg border px-3 py-2.5", timer.running ? "border-accent/40 bg-accent-soft/40" : "border-line bg-card")}>
      <div className="flex items-center justify-between">
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted">Study timer</div>
        {timer.running && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="serif tabular text-[1.4rem] leading-none">{fmtClock(elapsed)}</div>
        <div className="flex items-center gap-1">
          {timer.running ? (
            <button type="button" onClick={pause} className="rounded-md p-1.5 text-ink-2 hover:bg-paper-2" aria-label="Pause timer">
              <Pause className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" onClick={() => start()} className="rounded-md p-1.5 text-ink-2 hover:bg-paper-2" aria-label="Start timer">
              <Play className="h-4 w-4" />
            </button>
          )}
          {active && (
            <button
              type="button"
              onClick={() => stop(true)}
              className="rounded-md p-1.5 text-ink-2 hover:bg-paper-2"
              aria-label="Stop and log session"
              title="Stop and log session (sessions under 1 minute are discarded)"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      <input
        value={timer.label}
        onChange={(e) => setLabel(e.target.value, timer.topicId)}
        className="mt-1.5 w-full truncate bg-transparent text-[12px] text-muted outline-none placeholder:text-faint"
        placeholder="What are you working on?"
        aria-label="Timer label"
      />
    </div>
  );
}

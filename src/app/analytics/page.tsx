"use client";

import { Download, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { SKILLS } from "@/data/career";
import { ALL_TOPICS, PHASES, topicById } from "@/data/curriculum";
import { PROJECTS } from "@/data/projects";
import { Bars, Heatmap, LineChart, Radar } from "@/components/charts";
import { Button, Card, Field, Input, PageHeader, ProgressBar, SectionTitle, Tabs, cx } from "@/components/ui";
import { activeDays, independenceScore, streakOf, topicProgress, useCurriculumStats } from "@/lib/progress";
import { useStore } from "@/lib/store";
import { downloadExport } from "@/lib/export";
import { addDays, fmtDate, fmtMinutes, startOfWeek, ymd } from "@/lib/dates";

export default function AnalyticsPage() {
  const state = useStore();
  const stats = useCurriculumStats();
  const today = ymd();
  const days = activeDays(state.activity, state.sessions);
  const streak = streakOf(days);
  const indep = independenceScore(state.exercises);
  const [period, setPeriod] = useState<"week" | "month">("week");

  const understood = ALL_TOPICS.filter((t) => state.topics[t.id]?.understanding === "understood").length;
  const needRevision = ALL_TOPICS.filter((t) => state.topics[t.id]?.understanding === "revise" || (state.topics[t.id]?.inRevision && (state.topics[t.id]?.revisionDue ?? "9") <= today)).length;
  const papersRead = Object.values(state.papers).filter((p) => p.status === "read" || p.status === "reproduced").length;
  const projectsDone = PROJECTS.filter((p) => state.projects[p.id]?.status === "completed").length;
  const last28 = Array.from({ length: 28 }, (_, i) => addDays(today, -i)).filter((d) => days[d]).length;

  const weekly = useMemo(() => {
    const start = startOfWeek(today);
    return Array.from({ length: 12 }, (_, k) => {
      const ws = addDays(start, -7 * (11 - k));
      let minutes = 0;
      for (let i = 0; i < 7; i++) minutes += days[addDays(ws, i)]?.minutes ?? 0;
      return { label: fmtDate(ws), value: minutes / 60 };
    });
  }, [days, today]);

  const cumulative = useMemo(() => {
    const stamps = Object.values(state.taskDone).map((s) => ymdLocal(s));
    const start = addDays(startOfWeek(today), -7 * 11);
    return Array.from({ length: 12 }, (_, k) => {
      const end = addDays(start, 7 * k + 6);
      return { label: fmtDate(addDays(start, 7 * k)), value: stamps.filter((d) => d <= end).length };
    });
  }, [state.taskDone, today]);

  const report = useMemo(() => {
    const range = (from: string, to: string) => {
      const inR = (d?: string) => !!d && d >= from && d <= to;
      const minutes = state.sessions.filter((s) => inR(s.date)).reduce((a, s) => a + s.minutes, 0);
      const tasks = Object.values(state.taskDone).filter((s) => inR(ymdLocal(s))).length;
      const exercises = Object.values(state.exercises).filter((e) => inR(e.completedAt)).length;
      const independent = Object.values(state.exercises).filter((e) => inR(e.completedAt) && (e.assistance === "none" || e.assistance === "concept" || !e.assistance)).length;
      const notes = state.notes.filter((n) => inR(n.createdAt.slice(0, 10))).length;
      const projects = Object.values(state.projects).filter((p) => inR(p.completedAt)).length;
      let active = 0;
      for (let d = from; d <= to; d = addDays(d, 1)) if (days[d]) active++;
      const topicsTouched = Array.from(
        new Set(
          Object.entries(state.taskDone)
            .filter(([, s]) => inR(ymdLocal(s)))
            .map(([id]) => id.split(".")[0]),
        ),
      )
        .map((id) => topicById(id)?.title)
        .filter(Boolean) as string[];
      return { minutes, tasks, exercises, independent, notes, projects, active, topicsTouched };
    };
    if (period === "week") {
      const ws = startOfWeek(today);
      return { cur: range(ws, addDays(ws, 6)), prev: range(addDays(ws, -7), addDays(ws, -1)), label: `Week of ${fmtDate(ws, { day: "numeric", month: "long" })}`, prevLabel: "last week" };
    }
    const d = new Date();
    const ms = ymd(new Date(d.getFullYear(), d.getMonth(), 1));
    const me = ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    const ps = ymd(new Date(d.getFullYear(), d.getMonth() - 1, 1));
    const pe = addDays(ms, -1);
    return { cur: range(ms, me), prev: range(ps, pe), label: d.toLocaleDateString("en-GB", { month: "long", year: "numeric" }), prevLabel: "last month" };
  }, [period, state, days, today]);

  const radar = SKILLS.map((s) => ({
    label: s.label.split(" ")[0].replace("&", ""),
    value: s.topics.filter((id) => {
      const t = topicById(id);
      return t && topicProgress(state, t).done / Math.max(1, topicProgress(state, t).total) >= 0.999;
    }).length / s.topics.length,
  }));

  const heat = useMemo(() => {
    const m: Record<string, number> = {};
    for (const [d, v] of Object.entries(days)) m[d] = v.items + v.minutes / 15;
    return m;
  }, [days]);

  return (
    <div>
      <PageHeader
        eyebrow="Progress & analytics"
        title="How it is actually going"
        description="Everything here is computed from what you completed and the time you logged — not from page views or clicks."
        actions={
          <Button onClick={downloadExport}>
            <Download className="h-4 w-4" /> Export data (JSON)
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Curriculum", `${Math.round(stats.pct * 100)}%`, `${stats.tasksDone}/${stats.tasksTotal} tasks`],
          ["Hours studied", (state.sessions.reduce((a, s) => a + s.minutes, 0) / 60).toFixed(1), `${state.sessions.length} sessions`],
          ["Independent exercises", `${indep.independent}`, `of ${indep.completed} completed · score ${indep.score ?? "—"}`],
          ["Projects completed", `${projectsDone}`, `of ${PROJECTS.length}`],
          ["Topics understood", `${understood}`, `${stats.topicsDone} topics fully completed`],
          ["Needs revision", `${needRevision}`, "flagged or overdue"],
          ["Weekly consistency", `${Math.round((last28 / 28) * 100)}%`, `${last28} of last 28 days · streak ${streak.current}`],
          ["Papers studied", `${papersRead}`, "read or reproduced"],
        ].map(([l, v, s]) => (
          <Card key={l}>
            <div className="text-[12px] font-medium text-muted">{l}</div>
            <div className="serif tabular mt-1 text-[1.8rem] leading-none">{v}</div>
            <div className="mt-1.5 text-[12px] text-muted">{s}</div>
          </Card>
        ))}
      </div>

      <Card className="mb-6 md:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-ink">{period === "week" ? "Weekly report" : "Monthly report"}</div>
            <div className="serif text-[1.4rem] font-medium">{report.label}</div>
          </div>
          <Tabs
            value={period}
            onChange={setPeriod}
            tabs={[
              { id: "week", label: "Week" },
              { id: "month", label: "Month" },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
          {(
            [
              ["Study time", fmtMinutes(report.cur.minutes), report.cur.minutes - report.prev.minutes, "min"],
              ["Active days", report.cur.active, report.cur.active - report.prev.active, ""],
              ["Tasks done", report.cur.tasks, report.cur.tasks - report.prev.tasks, ""],
              ["Exercises", report.cur.exercises, report.cur.exercises - report.prev.exercises, ""],
              ["Notes written", report.cur.notes, report.cur.notes - report.prev.notes, ""],
              ["Projects shipped", report.cur.projects, report.cur.projects - report.prev.projects, ""],
            ] as const
          ).map(([l, v, delta, u]) => (
            <div key={l}>
              <div className="text-[12px] text-muted">{l}</div>
              <div className="serif tabular text-[1.4rem]">{v}</div>
              <div className={cx("text-[11.5px] tabular", delta > 0 ? "text-sage" : delta < 0 ? "text-rose" : "text-faint")}>
                {delta > 0 ? "+" : ""}
                {delta}
                {u ? ` ${u}` : ""} vs {report.prevLabel}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-line pt-4 text-[13.5px] text-ink-2">
          {report.cur.topicsTouched.length ? (
            <>
              <span className="font-medium">Topics worked on: </span>
              {report.cur.topicsTouched.slice(0, 12).join(", ")}
              {report.cur.topicsTouched.length > 12 ? ` and ${report.cur.topicsTouched.length - 12} more` : ""}.
            </>
          ) : (
            <span className="text-muted">No curriculum tasks completed in this period yet.</span>
          )}
          {report.cur.exercises > 0 && (
            <span>
              {" "}
              {report.cur.independent} of {report.cur.exercises} exercises solved without implementation help.
            </span>
          )}
        </div>
      </Card>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Hours per week</SectionTitle>
          <Bars data={weekly} unit="h" height={130} />
        </Card>
        <Card>
          <SectionTitle>Cumulative tasks completed</SectionTitle>
          <LineChart points={cumulative} yMax={Math.max(10, ...cumulative.map((c) => c.value))} format={(v) => String(Math.round(v))} />
        </Card>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card>
          <SectionTitle>Skill radar (evidence)</SectionTitle>
          <Radar axes={radar} />
        </Card>
        <Card>
          <SectionTitle>Curriculum completion by phase</SectionTitle>
          <div className="space-y-3">
            {PHASES.map((p) => {
              const b = stats.byPhase[p.id];
              return (
                <div key={p.id}>
                  <div className="mb-1 flex justify-between text-[13px]">
                    <span>
                      <span className="text-muted">{p.num} ·</span> {p.short}
                    </span>
                    <span className="tabular text-muted">{b.total ? Math.round((b.done / b.total) * 100) : 0}%</span>
                  </div>
                  <ProgressBar value={b.total ? b.done / b.total : 0} height={4} />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card className="mb-6">
        <SectionTitle>Study heatmap — last 12 months</SectionTitle>
        <Heatmap data={heat} weeks={52} label={(d) => `${fmtDate(d, { weekday: "short", day: "numeric", month: "short" })} · ${days[d] ? `${days[d].items} items, ${fmtMinutes(days[d].minutes)}` : "no activity"}`} />
      </Card>

      <History />
    </div>
  );
}

function ymdLocal(iso: string) {
  return ymd(new Date(iso));
}

function History() {
  const sessions = useStore((s) => s.sessions);
  const addSession = useStore((s) => s.addSession);
  const deleteSession = useStore((s) => s.deleteSession);
  const [date, setDate] = useState(ymd());
  const [minutes, setMinutes] = useState("");
  const [label, setLabel] = useState("");
  const [showAll, setShowAll] = useState(false);
  const list = sessions.slice().sort((a, b) => (a.start < b.start ? 1 : -1));
  return (
    <Card>
      <SectionTitle>Learning history</SectionTitle>
      <form
        className="mb-5 grid gap-3 md:grid-cols-[160px_120px_1fr_auto] md:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          const m = Number(minutes);
          if (!m || m <= 0) return;
          addSession({ date, minutes: m, label: label || "Manual entry", start: new Date(`${date}T12:00:00`).toISOString() });
          setMinutes("");
          setLabel("");
        }}
      >
        <Field label="Date">
          <Input type="date" value={date} max={ymd()} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Minutes">
          <Input type="number" min={1} value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="90" />
        </Field>
        <Field label="What did you study?">
          <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Broadcasting exercises" />
        </Field>
        <Button variant="primary" type="submit" disabled={!Number(minutes)}>
          <Plus className="h-4 w-4" /> Log time
        </Button>
      </form>
      {list.length === 0 ? (
        <p className="text-[13px] text-muted">No sessions yet. Use the study timer in the sidebar or log time manually above.</p>
      ) : (
        <div>
          {(showAll ? list : list.slice(0, 12)).map((s) => (
            <div key={s.id} className="flex items-center gap-4 border-t border-line py-2 text-[13.5px] first:border-0">
              <span className="w-28 shrink-0 text-muted tabular">{fmtDate(s.date, { day: "numeric", month: "short", year: "2-digit" })}</span>
              <span className="min-w-0 flex-1 truncate">{s.label}</span>
              <span className="tabular text-ink-2">{fmtMinutes(s.minutes)}</span>
              <button type="button" onClick={() => deleteSession(s.id)} className="text-faint hover:text-rose" aria-label="Delete session">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {list.length > 12 && (
            <button type="button" onClick={() => setShowAll((x) => !x)} className="mt-2 text-[12.5px] text-accent-ink">
              {showAll ? "Show fewer" : `Show all ${list.length}`}
            </button>
          )}
        </div>
      )}
    </Card>
  );
}

"use client";

import { ArrowRight, BookOpen, Clock, Code2, Flame, FolderKanban, NotebookPen, Repeat, Target } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { PHASES, phaseById, topicById } from "@/data/curriculum";
import { PROJECTS } from "@/data/projects";
import { Bars, Heatmap } from "@/components/charts";
import { FifteenMinuteRule } from "@/components/Rule";
import { AccentButton, Badge, Card, Checkbox, Empty, ProgressBar, Ring, SectionTitle, StatusBadge, cx } from "@/components/ui";
import {
  activeDays,
  dayDone,
  dayItems,
  independenceScore,
  revisionQueue,
  streakOf,
  topicProgress,
  useCurrentDay,
  useCurriculumStats,
} from "@/lib/progress";
import { useStore } from "@/lib/store";
import { addDays, fmtDate, fmtHours, fmtMinutes, startOfWeek, ymd } from "@/lib/dates";
import { dayCheckKey } from "@/lib/schedule";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Dashboard() {
  const state = useStore();
  const { schedule, index, day } = useCurrentDay();
  const stats = useCurriculumStats();
  const phase = phaseById(day.phaseId)!;
  const dd = dayDone(state, day);
  const items = dayItems(state, day);
  const days = activeDays(state.activity, state.sessions);
  const streak = streakOf(days);
  const totalMin = state.sessions.reduce((a, s) => a + s.minutes, 0);
  const indep = independenceScore(state.exercises);
  const projectsDone = PROJECTS.filter((p) => state.projects[p.id]?.status === "completed").length;
  const today = ymd();
  const dueNow = revisionQueue(state.topics).filter((x) => x.revisionDue! <= today);

  // next item to do
  const nextTask = useMemo(() => {
    for (const seg of day.segments) {
      const t = topicById(seg.topicId)!;
      for (const id of items.taskIds) {
        if (!state.taskDone[id]) {
          const task = [...t.tasks, ...(state.customTasks[t.id] ?? [])].find((x) => x.id === id);
          if (task) return { topic: t, task: { ...task, text: state.taskEdits[task.id] || task.text } };
        }
      }
    }
    return null;
  }, [day, items, state.taskDone, state.customTasks, state.taskEdits]);

  const heat = useMemo(() => {
    const m: Record<string, number> = {};
    for (const [d, v] of Object.entries(days)) m[d] = v.items + v.minutes / 15;
    return m;
  }, [days]);

  const week = useMemo(() => {
    const start = startOfWeek(today);
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      return { label: fmtDate(d, { weekday: "short" }), value: (days[d]?.minutes ?? 0) / 60, items: days[d]?.items ?? 0, d };
    });
  }, [days, today]);
  const weekMinutes = week.reduce((a, b) => a + b.value * 60, 0);
  const weekItems = week.reduce((a, b) => a + b.items, 0);
  const weekActive = week.filter((w) => w.value > 0 || w.items > 0).length;

  // this week's objectives: topics in the next 7 study days
  const weekTopics = useMemo(() => {
    const ids: string[] = [];
    for (const d of schedule.slice(index, index + 7)) for (const s of d.segments) if (!ids.includes(s.topicId)) ids.push(s.topicId);
    return ids.map((id) => topicById(id)!);
  }, [schedule, index]);

  // milestones
  const milestones = useMemo(() => {
    const out: { label: string; sub: string; day: number }[] = [];
    for (const ph of PHASES) {
      const last = schedule.filter((d) => d.phaseId === ph.id).pop();
      if (last && last.n > index) out.push({ label: `Complete Phase ${ph.num}: ${ph.short}`, sub: `Day ${last.n}`, day: last.n });
    }
    for (const p of PROJECTS) {
      if (state.projects[p.id]?.status === "completed") continue;
      const lastPre = Math.max(...p.prereqs.map((id) => schedule.findIndex((d) => d.segments.some((s) => s.topicId === id))));
      if (lastPre >= index - 1) out.push({ label: `Start project ${p.num}: ${p.title}`, sub: `Unlocks around day ${lastPre + 1}`, day: lastPre + 1 });
    }
    return out.sort((a, b) => a.day - b.day).slice(0, 5);
  }, [schedule, index, state.projects]);

  const notes = state.notes.slice().sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)).slice(0, 4);
  const currentPhaseStats = stats.byPhase[phase.id];

  return (
    <div>
      <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-accent-ink">Inference Lab</div>
          <h1 className="serif text-[2.3rem] leading-tight font-medium md:text-[2.7rem]">{greeting()}.</h1>
          <p className="mt-1 max-w-xl text-[15px] text-muted">A personal engineering journey into small language models and efficient AI systems.</p>
        </div>
        <AccentButton href="/today" className="self-start md:self-auto">
          Continue learning <ArrowRight className="h-4 w-4" />
        </AccentButton>
      </div>

      {/* Today's focus */}
      <Card className="mb-6 overflow-hidden" pad={false}>
        <div className="grid lg:grid-cols-[1.4fr_1fr]">
          <div className="p-6 md:p-8">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-[12px]">
              <Badge tone="accent">Today&apos;s focus</Badge>
              <span className="text-muted">
                Day {day.n} of {schedule.length} · Phase {phase.num} · {phase.short}
              </span>
            </div>
            <h2 className="serif text-[1.75rem] leading-snug font-medium">{day.segments.map((s) => topicById(s.topicId)!.title).join(" → ")}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{topicById(day.segments[0].topicId)!.criteria}</p>
            {nextTask ? (
              <div className="mt-5 rounded-lg border border-line bg-paper/70 p-4">
                <div className="mb-2 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                  <Target className="h-3.5 w-3.5 text-accent" /> Do this next
                </div>
                <Checkbox checked={false} onChange={() => state.toggleTask(nextTask.task.id, nextTask.topic.id)} label={nextTask.task.text} />
              </div>
            ) : (
              <div className="mt-5 rounded-lg border border-line bg-paper/70 p-4 text-[14px] text-ink-2">
                All coding tasks for today are done. Finish the{" "}
                {["theory", "revise", "write"].filter((b) => !state.dayChecks[dayCheckKey(day.segments[0], b)]).join(", ") || "day"} block on the Today page.
              </div>
            )}
          </div>
          <div className="flex flex-col justify-between gap-5 border-t border-line bg-paper/40 p-6 md:p-8 lg:border-t-0 lg:border-l">
            <div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium">Today</span>
                <span className="tabular text-muted">
                  {dd.done}/{dd.total} done
                </span>
              </div>
              <ProgressBar value={dd.total ? dd.done / dd.total : 0} className="mt-2" tone={dd.complete ? "sage" : "accent"} />
            </div>
            <div className="grid grid-cols-2 gap-4 text-[13px]">
              {(
                [
                  ["Theory", state.settings.blocks.theory],
                  ["Coding", state.settings.blocks.coding],
                  ["Debug & test", state.settings.blocks.debug],
                  ["Write-up", state.settings.blocks.write],
                ] as const
              ).map(([l, m]) => (
                <div key={l}>
                  <div className="text-muted">{l}</div>
                  <div className="serif tabular text-[1.25rem]">{m} min</div>
                </div>
              ))}
            </div>
            <Link href="/today" className="inline-flex items-center gap-1 text-[13.5px] font-medium text-accent-ink hover:underline">
              Open today&apos;s full plan <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <Card className="col-span-2 flex items-center gap-4 md:col-span-1">
          <Ring value={stats.pct} size={68}>
            <span className="serif tabular text-[15px]">{Math.round(stats.pct * 100)}%</span>
          </Ring>
          <div>
            <div className="text-[12px] font-medium text-muted">Curriculum</div>
            <div className="text-[12.5px] text-ink-2 tabular">
              {stats.topicsDone}/{stats.topicsTotal} topics
            </div>
            <div className="text-[12px] text-muted tabular">
              {stats.tasksDone}/{stats.tasksTotal} tasks
            </div>
          </div>
        </Card>
        <StatCard icon={<Flame className="h-3.5 w-3.5" />} label="Study streak" value={`${streak.current}`} unit={streak.current === 1 ? "day" : "days"} sub={`Longest ${streak.longest}`} />
        <StatCard icon={<Clock className="h-3.5 w-3.5" />} label="Hours studied" value={fmtHours(totalMin)} unit="h" sub={`${state.sessions.length} logged sessions`} />
        <StatCard
          icon={<Code2 className="h-3.5 w-3.5" />}
          label="Exercises"
          value={`${indep.completed}`}
          unit={`/ ${indep.total}`}
          sub={indep.score === null ? "No independence score yet" : `Independence score ${indep.score}`}
          href="/independence"
        />
        <StatCard icon={<FolderKanban className="h-3.5 w-3.5" />} label="Projects" value={`${projectsDone}`} unit={`/ ${PROJECTS.length}`} sub="completed with evidence" href="/projects" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          <Card>
            <SectionTitle action={<span className="text-[12px] text-muted">Next 7 study days</span>}>This week&apos;s objectives</SectionTitle>
            <div className="divide-y divide-line">
              {weekTopics.map((t) => {
                const p = topicProgress(state, t);
                return (
                  <Link key={t.id} href={`/curriculum/${t.id}`} className="flex items-center gap-3 py-2.5 hover:bg-paper-2/40">
                    <div className={cx("h-2 w-2 shrink-0 rounded-full", p.status === "completed" ? "bg-sage" : p.status === "in_progress" ? "bg-ochre" : "bg-line-2")} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px]">{t.title}</div>
                      <div className="truncate text-[12px] text-muted">{t.criteria}</div>
                    </div>
                    <span className="tabular text-[12px] text-muted">
                      {p.done}/{p.total}
                    </span>
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card>
            <SectionTitle action={<Link href="/analytics" className="text-[12px] text-accent-ink hover:underline">Analytics →</Link>}>Weekly progress</SectionTitle>
            <div className="mb-4 grid grid-cols-3 gap-4">
              <div>
                <div className="text-[12px] text-muted">Time this week</div>
                <div className="serif tabular text-[1.4rem]">{fmtMinutes(weekMinutes)}</div>
              </div>
              <div>
                <div className="text-[12px] text-muted">Items completed</div>
                <div className="serif tabular text-[1.4rem]">{weekItems}</div>
              </div>
              <div>
                <div className="text-[12px] text-muted">Active days</div>
                <div className="serif tabular text-[1.4rem]">{weekActive}/7</div>
              </div>
            </div>
            <Bars data={week.map((w) => ({ label: w.label, value: w.value }))} unit="h" height={90} highlightLast={false} />
            <div className="mt-5 border-t border-line pt-4">
              <div className="mb-2 text-[12px] font-medium text-muted">Study sessions — last 26 weeks</div>
              <Heatmap data={heat} label={(d, v) => `${fmtDate(d, { weekday: "short", day: "numeric", month: "short" })} · ${days[d] ? `${days[d].items} items, ${fmtMinutes(days[d].minutes)}` : "no activity"}`} />
              {v0(heat)}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <SectionTitle>Current phase</SectionTitle>
            <div className="serif text-[1.3rem] font-medium">
              Phase {phase.num} · {phase.title}
            </div>
            <p className="mt-1 text-[13px] text-muted">{phase.goal}</p>
            <ProgressBar value={currentPhaseStats.total ? currentPhaseStats.done / currentPhaseStats.total : 0} className="mt-4" />
            <div className="mt-1.5 text-[12px] text-muted tabular">
              {currentPhaseStats.topicsDone}/{currentPhaseStats.topics} topics complete
            </div>
            <div className="mt-5 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">Skills being developed</div>
            <div className="mt-3 space-y-3">
              {phase.modules.map((m) => {
                let d = 0,
                  t = 0;
                for (const tp of m.topics) {
                  const p = topicProgress(state, tp);
                  d += p.done;
                  t += p.total;
                }
                return (
                  <div key={m.id}>
                    <div className="mb-1 flex justify-between text-[13px]">
                      <span>{m.title}</span>
                      <span className="tabular text-muted">{t ? Math.round((d / t) * 100) : 0}%</span>
                    </div>
                    <ProgressBar value={t ? d / t : 0} height={4} tone="ink" />
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <SectionTitle action={dueNow.length > 0 && <Badge tone="accent">{dueNow.length} due</Badge>}>Upcoming milestones</SectionTitle>
            <div className="space-y-3">
              {dueNow.length > 0 && (
                <Link href="/revision" className="flex items-start gap-3 rounded-lg bg-accent-soft/60 p-3 text-[13.5px]">
                  <Repeat className="mt-0.5 h-4 w-4 text-accent" />
                  <span>
                    {dueNow.length} topic{dueNow.length > 1 ? "s" : ""} due for revision today
                  </span>
                </Link>
              )}
              {milestones.map((m) => (
                <div key={m.label} className="flex items-start gap-3">
                  <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <div>
                    <div className="text-[13.5px]">{m.label}</div>
                    <div className="text-[12px] text-muted">
                      {m.sub} · ~{fmtDate(addDays(today, Math.max(0, m.day - 1 - index)))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle action={<Link href="/notes" className="text-[12px] text-accent-ink hover:underline">All notes →</Link>}>Recent notes</SectionTitle>
            {notes.length ? (
              <div className="space-y-2.5">
                {notes.map((n) => (
                  <Link key={n.id} href={`/notes?n=${n.id}`} className="block rounded-lg border border-line px-3 py-2.5 hover:border-line-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="truncate text-[13.5px] font-medium">{n.title || "Untitled"}</div>
                      {n.understanding && <StatusBadge s={n.understanding === "understood" ? "completed" : "in_progress"} />}
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-muted">
                      {n.category} · {fmtDate(n.updatedAt.slice(0, 10))}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty icon={<NotebookPen className="h-5 w-5" />} title="No notes yet">
                Your daily written explanations are saved here automatically.
              </Empty>
            )}
          </Card>

          <FifteenMinuteRule compact />
          <div className="flex items-center gap-2 px-1 text-[12px] text-muted">
            <BookOpen className="h-3.5 w-3.5" /> Started {fmtDate(state.settings.startDate, { day: "numeric", month: "long", year: "numeric" })}
          </div>
        </div>
      </div>
    </div>
  );
}

function v0(heat: Record<string, number>) {
  return Object.keys(heat).length === 0 ? (
    <p className="mt-2 text-[12px] text-muted">Complete tasks or log study time with the timer and your heatmap will fill in.</p>
  ) : null;
}

function StatCard({ icon, label, value, unit, sub, href }: { icon: React.ReactNode; label: string; value: string; unit?: string; sub?: string; href?: string }) {
  const inner = (
    <Card className={cx("h-full", href && "transition-colors hover:border-line-2")}>
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-muted">
        {icon}
        {label}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="serif tabular text-[1.9rem] leading-none">{value}</span>
        {unit && <span className="text-[13px] text-muted">{unit}</span>}
      </div>
      {sub && <div className="mt-1.5 text-[12px] text-muted">{sub}</div>}
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

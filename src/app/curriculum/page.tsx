"use client";

import { ChevronDown, Clock, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PHASES } from "@/data/curriculum";
import { projectById } from "@/data/projects";
import { Badge, Card, Chip, CopyButton, DifficultyBadge, Input, PageHeader, PriorityBadge, ProgressBar, StatusBadge, cx } from "@/components/ui";
import { topicProgress, useCurriculumStats, useCurrentDay } from "@/lib/progress";
import { useStore } from "@/lib/store";
import { tasksMarkdown, topicMarkdown } from "@/lib/markdown";
import type { Priority, Status, Topic } from "@/lib/types";

export default function CurriculumPage() {
  const state = useStore();
  const stats = useCurriculumStats();
  const { schedule, day } = useCurrentDay();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [prio, setPrio] = useState<Priority | "all">("all");
  const [open, setOpen] = useState<Record<string, boolean>>({ [day.phaseId]: true });

  const daysByPhase = useMemo(() => {
    const m: Record<string, [number, number]> = {};
    for (const d of schedule) {
      m[d.phaseId] = m[d.phaseId] ? [m[d.phaseId][0], d.n] : [d.n, d.n];
    }
    return m;
  }, [schedule]);

  const filtering = q.trim() !== "" || status !== "all" || prio !== "all";
  const match = (t: Topic) => {
    if (prio !== "all" && t.priority !== prio) return false;
    if (status !== "all" && topicProgress(state, t).status !== status) return false;
    if (q.trim()) {
      const hay = `${t.title} ${t.what} ${t.why}`.toLowerCase();
      if (!q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  };

  const totalHours = PHASES.reduce((a, p) => a + stats.byPhase[p.id].hours, 0);

  return (
    <div>
      <PageHeader
        eyebrow="90-day curriculum"
        title="Curriculum"
        description={
          <>
            {PHASES.length} phases · {stats.topicsTotal} topics · {stats.tasksTotal} tasks · ≈{Math.round(totalHours)} hours of focused study ({schedule.length} study days at your current daily budget).
            Prerequisites are explicit on every topic — learn in order unless you already know a topic.
          </>
        }
      />

      <Card className="mb-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics (e.g. broadcasting, kv cache, lora)" className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "not_started", "in_progress", "completed"] as const).map((s) => (
              <Chip key={s} active={status === s} onClick={() => setStatus(s)}>
                {s === "all" ? "Any status" : s === "not_started" ? "Not started" : s === "in_progress" ? "In progress" : "Completed"}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "must", "useful", "optional"] as const).map((p) => (
              <Chip key={p} active={prio === p} onClick={() => setPrio(p)}>
                {p === "all" ? "All levels" : p === "must" ? "Must learn" : p === "useful" ? "Useful" : "Optional"}
              </Chip>
            ))}
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {PHASES.map((ph) => {
          const s = stats.byPhase[ph.id];
          const isOpen = filtering || open[ph.id];
          const topics = ph.modules.flatMap((m) => m.topics);
          const visibleCount = topics.filter(match).length;
          if (filtering && visibleCount === 0) return null;
          const range = daysByPhase[ph.id];
          return (
            <Card key={ph.id} pad={false} className={cx(ph.id === day.phaseId && "ring-1 ring-accent/30")}>
              <button type="button" onClick={() => setOpen((o) => ({ ...o, [ph.id]: !o[ph.id] }))} className="flex w-full items-start gap-4 p-5 text-left md:p-6">
                <div className="serif flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-paper text-[1.1rem] font-medium">{ph.num}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="serif text-[1.3rem] font-medium">{ph.title}</h2>
                    {ph.id === day.phaseId && <Badge tone="accent">Current</Badge>}
                  </div>
                  <p className="mt-1 text-[13.5px] text-muted">{ph.goal}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted">
                    <span className="tabular">{s.topics} topics</span>
                    <span className="tabular">≈{Math.round(s.hours)}h</span>
                    {range && (
                      <span className="tabular">
                        Days {range[0]}–{range[1]} ({range[1] - range[0] + 1} days)
                      </span>
                    )}
                    <span className="tabular">
                      {s.topicsDone}/{s.topics} complete
                    </span>
                  </div>
                  <ProgressBar value={s.total ? s.done / s.total : 0} className="mt-3 max-w-md" height={4} />
                </div>
                <ChevronDown className={cx("mt-2 h-5 w-5 shrink-0 text-muted transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <div className="border-t border-line px-5 pb-5 md:px-6">
                  {!filtering && (
                    <div className="grid gap-4 py-5 md:grid-cols-2">
                      <div>
                        <div className="mb-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-ink-2">By the end of this phase</div>
                        <p className="text-[13.5px] leading-relaxed text-ink-2">{ph.outcome}</p>
                      </div>
                      {ph.projectIds.length > 0 && (
                        <div>
                          <div className="mb-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-ink-2">Projects</div>
                          <div className="flex flex-wrap gap-1.5">
                            {ph.projectIds.map((id) => {
                              const p = projectById(id);
                              return p ? (
                                <Link key={id} href={`/projects?p=${id}`} className="rounded-md border border-line-2 px-2 py-1 text-[12.5px] hover:border-accent">
                                  {p.num}. {p.title}
                                </Link>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {ph.modules.map((m) => {
                    const ts = m.topics.filter(match);
                    if (!ts.length) return null;
                    return (
                      <div key={m.id} className="mt-4">
                        <div className="mb-2 flex items-baseline justify-between gap-3">
                          <h3 className="text-[14px] font-semibold">{m.title}</h3>
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] text-muted">{m.topics.length} topics</span>
                            <CopyButton text={() => ts.map((t) => `## ${t.title}\n\n${tasksMarkdown(state, t)}`).join("\n\n")} title={`Copy tasks in ${m.title}`}>
                              Copy tasks
                            </CopyButton>
                          </div>
                        </div>
                        {!filtering && <p className="mb-2 text-[12.5px] text-muted">{m.summary}</p>}
                        <div className="overflow-hidden rounded-lg border border-line">
                          {ts.map((t, i) => {
                            const p = topicProgress(state, t);
                            return (
                              <div key={t.id} className={cx("flex items-center bg-card pr-2 hover:bg-paper-2/50", i > 0 && "border-t border-line")}>
                              <Link href={`/curriculum/${t.id}`} className="flex min-w-0 flex-1 flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:gap-4">
                                <div className={cx("hidden h-2 w-2 shrink-0 rounded-full md:block", p.status === "completed" ? "bg-sage" : p.status === "in_progress" ? "bg-ochre" : "bg-line-2")} />
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14px] font-medium">{t.title}</div>
                                  <div className="truncate text-[12.5px] text-muted">{t.what}</div>
                                </div>
                                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                                  <PriorityBadge p={t.priority} />
                                  <DifficultyBadge d={t.difficulty} />
                                  <span className="inline-flex w-12 items-center justify-end gap-1 text-[12px] text-muted tabular">
                                    <Clock className="h-3 w-3" />
                                    {t.hours}h
                                  </span>
                                  <span className="w-10 text-right text-[12px] text-muted tabular">
                                    {p.done}/{p.total}
                                  </span>
                                  <span className="w-[86px] text-right">
                                    <StatusBadge s={p.status} />
                                  </span>
                                </div>
                              </Link>
                              <CopyButton text={() => topicMarkdown(state, t)} title={`Copy ${t.title} as Markdown`} />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

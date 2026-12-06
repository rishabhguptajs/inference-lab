"use client";

import { useMemo } from "react";
import { ALL_TOPICS, PHASES, topicById } from "@/data/curriculum";
import { EXERCISES } from "@/data/exercises";
import { PROJECTS } from "@/data/projects";
import type { AppState } from "./store";
import { useStore } from "./store";
import type { Assistance, Status, Topic } from "./types";
import { buildSchedule, dayCheckKey, type Day, visibleTasks } from "./schedule";
import { addDays, diffDays, ymd } from "./dates";

type S = Pick<AppState, "taskDone" | "taskHidden" | "customTasks" | "taskEdits" | "topics">;

export function topicTasks(s: S, t: Topic) {
  return visibleTasks(t, s.taskHidden, s.customTasks, s.taskEdits);
}

export function topicProgress(s: S, t: Topic): { done: number; total: number; status: Status } {
  const tasks = topicTasks(s, t);
  const done = tasks.filter((x) => s.taskDone[x.id]).length;
  const override = s.topics[t.id]?.status;
  let status: Status = done === 0 ? "not_started" : done === tasks.length ? "completed" : "in_progress";
  if (override) status = override;
  return { done, total: tasks.length, status };
}

export const ROUTINE_BLOCKS = ["theory", "revise", "write"] as const;

export function dayItems(s: S, day: Day) {
  const taskIds: string[] = [];
  for (const seg of day.segments) {
    const t = topicById(seg.topicId)!;
    const tasks = topicTasks(s, t);
    for (const i of seg.taskIdx) if (tasks[i]) taskIds.push(tasks[i].id);
  }
  const first = day.segments[0];
  const checkKeys = ROUTINE_BLOCKS.map((b) => dayCheckKey(first, b));
  return { taskIds, checkKeys };
}

export function dayDone(s: S & { dayChecks: Record<string, string> }, day: Day) {
  const { taskIds, checkKeys } = dayItems(s, day);
  const total = taskIds.length + checkKeys.length;
  const done = taskIds.filter((id) => s.taskDone[id]).length + checkKeys.filter((k) => s.dayChecks[k]).length;
  return { done, total, complete: done === total };
}

export function useSchedule() {
  const blocks = useStore((s) => s.settings.blocks);
  const hidden = useStore((s) => s.taskHidden);
  const custom = useStore((s) => s.customTasks);
  const budget = blocks.theory + blocks.coding + blocks.debug + blocks.write;
  return useMemo(
    () =>
      buildSchedule(PHASES, budget, (t) => t.tasks.filter((x) => !hidden[x.id]).length + (custom[t.id]?.length ?? 0)),
    [budget, hidden, custom],
  );
}

/** Index of the first day that is not fully complete (progress-driven, not calendar-driven). */
export function useCurrentDay() {
  const schedule = useSchedule();
  const taskDone = useStore((s) => s.taskDone);
  const dayChecks = useStore((s) => s.dayChecks);
  const taskHidden = useStore((s) => s.taskHidden);
  const customTasks = useStore((s) => s.customTasks);
  const taskEdits = useStore((s) => s.taskEdits);
  const topics = useStore((s) => s.topics);
  return useMemo(() => {
    const st = { taskDone, dayChecks, taskHidden, customTasks, taskEdits, topics };
    let idx = schedule.findIndex((d) => !dayDone(st, d).complete);
    if (idx === -1) idx = schedule.length - 1;
    return { schedule, index: idx, day: schedule[idx] };
  }, [schedule, taskDone, dayChecks, taskHidden, customTasks, taskEdits, topics]);
}

export function useCurriculumStats() {
  const taskDone = useStore((s) => s.taskDone);
  const taskHidden = useStore((s) => s.taskHidden);
  const customTasks = useStore((s) => s.customTasks);
  const taskEdits = useStore((s) => s.taskEdits);
  const topics = useStore((s) => s.topics);
  return useMemo(() => {
    const st = { taskDone, taskHidden, customTasks, taskEdits, topics };
    let tasksDone = 0,
      tasksTotal = 0,
      topicsDone = 0;
    const byPhase: Record<string, { done: number; total: number; topicsDone: number; topics: number; hours: number }> = {};
    for (const ph of PHASES) byPhase[ph.id] = { done: 0, total: 0, topicsDone: 0, topics: 0, hours: 0 };
    for (const t of ALL_TOPICS) {
      const p = topicProgress(st, t);
      tasksDone += p.done;
      tasksTotal += p.total;
      const b = byPhase[t.phaseId!];
      b.done += p.done;
      b.total += p.total;
      b.topics += 1;
      b.hours += t.hours;
      if (p.status === "completed") {
        topicsDone++;
        b.topicsDone++;
      }
    }
    return { tasksDone, tasksTotal, topicsDone, topicsTotal: ALL_TOPICS.length, byPhase, pct: tasksTotal ? tasksDone / tasksTotal : 0 };
  }, [taskDone, taskHidden, customTasks, taskEdits, topics]);
}

/** Days with any study activity: completed items or logged minutes. */
export function activeDays(activity: Record<string, number>, sessions: { date: string; minutes: number }[]) {
  const m: Record<string, { items: number; minutes: number }> = {};
  for (const [d, n] of Object.entries(activity)) if (n > 0) m[d] = { items: n, minutes: 0 };
  for (const s of sessions) {
    m[s.date] = m[s.date] ?? { items: 0, minutes: 0 };
    m[s.date].minutes += s.minutes;
  }
  return m;
}

export function streakOf(days: Record<string, unknown>, today = ymd()) {
  let cur = 0;
  let d = days[today] ? today : addDays(today, -1);
  while (days[d]) {
    cur++;
    d = addDays(d, -1);
  }
  // longest
  const sorted = Object.keys(days).sort();
  let best = 0,
    run = 0,
    prev = "";
  for (const k of sorted) {
    run = prev && diffDays(k, prev) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current: cur, longest: best };
}

export const ASSIST_WEIGHT: Record<Assistance, number> = { none: 1, concept: 1, debug: 0.7, partial: 0.35, full: 0 };
export const ASSIST_LABEL: Record<Assistance, string> = {
  none: "None",
  concept: "Conceptual hint only",
  debug: "Debugging assistance",
  partial: "Partial code assistance",
  full: "Full AI-generated solution",
};
const DIFF_W = { beginner: 1, intermediate: 1.5, advanced: 2 };

export function independenceScore(ex: AppState["exercises"]) {
  let num = 0,
    den = 0,
    completed = 0,
    independent = 0;
  const byCat: Record<string, { done: number; total: number; indep: number }> = {};
  for (const e of EXERCISES) {
    byCat[e.category] = byCat[e.category] ?? { done: 0, total: 0, indep: 0 };
    byCat[e.category].total++;
    const s = ex[e.id];
    if (s?.status !== "completed") continue;
    completed++;
    byCat[e.category].done++;
    const w = ASSIST_WEIGHT[s.assistance ?? "none"];
    if (w === 1) {
      independent++;
      byCat[e.category].indep++;
    }
    num += w * DIFF_W[e.difficulty];
    den += DIFF_W[e.difficulty];
  }
  return { score: den ? Math.round((num / den) * 100) : null, completed, independent, total: EXERCISES.length, byCat };
}

export function useProjectsCompleted() {
  const projects = useStore((s) => s.projects);
  return PROJECTS.filter((p) => projects[p.id]?.status === "completed").length;
}

export function revisionQueue(topics: AppState["topics"], today = ymd()) {
  return Object.entries(topics)
    .filter(([, v]) => v.inRevision && v.revisionDue)
    .map(([id, v]) => ({ id, ...v, topic: topicById(id)!, overdue: diffDays(today, v.revisionDue!) }))
    .filter((x) => x.topic)
    .sort((a, b) => (a.revisionDue! < b.revisionDue! ? -1 : 1));
}

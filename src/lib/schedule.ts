import type { Phase, TaskDef, Topic } from "./types";

/** A slice of one topic that is studied on a given day. */
export interface Segment {
  topicId: string;
  part: number; // 1-based part index within the topic
  parts: number;
  minutes: number;
  taskIdx: number[]; // indices into the topic's (visible + custom) task list
}

export interface Day {
  n: number; // 1-based curriculum day
  phaseId: string;
  segments: Segment[];
  minutes: number;
}

/**
 * Pack topics into study days of `budget` minutes. A topic may span several days and a day may contain
 * the tail of one topic and the start of the next. Phases always start on a fresh day.
 * Tasks are distributed across a topic's segments proportionally to the minutes each segment covers.
 */
export function buildSchedule(
  phases: Phase[],
  budget: number,
  taskCount: (t: Topic) => number,
): Day[] {
  const days: Day[] = [];
  const cap = Math.max(30, budget);
  for (const ph of phases) {
    let cur: Day | null = null;
    for (const m of ph.modules) {
      for (const t of m.topics) {
        const total = Math.round(t.hours * 60);
        let done = 0;
        const segs: { day: Day; start: number; end: number }[] = [];
        while (done < total) {
          if (!cur || cur.minutes >= cap - 10) {
            cur = { n: days.length + 1, phaseId: ph.id, segments: [], minutes: 0 };
            days.push(cur);
          }
          const take = Math.min(total - done, cap - cur.minutes);
          segs.push({ day: cur, start: done, end: done + take });
          cur.minutes += take;
          done += take;
        }
        const n = taskCount(t);
        segs.forEach((s, i) => {
          const idx: number[] = [];
          for (let k = 0; k < n; k++) {
            const pos = ((k + 0.5) / n) * total;
            if (pos >= s.start && (pos < s.end || (i === segs.length - 1 && pos <= s.end))) idx.push(k);
          }
          s.day.segments.push({ topicId: t.id, part: i + 1, parts: segs.length, minutes: s.end - s.start, taskIdx: idx });
        });
      }
    }
  }
  return days;
}

export function visibleTasks(
  t: Topic,
  hidden: Record<string, boolean>,
  custom: Record<string, TaskDef[]>,
  edits: Record<string, string>,
): TaskDef[] {
  return [
    ...t.tasks.filter((x) => !hidden[x.id]).map((x) => (edits[x.id] ? { ...x, text: edits[x.id] } : x)),
    ...(custom[t.id] ?? []),
  ];
}

export const dayCheckKey = (seg: Segment, block: string) => `${seg.topicId}#${seg.part}/${seg.parts}:${block}`;

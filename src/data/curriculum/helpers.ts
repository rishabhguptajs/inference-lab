import type { Difficulty, Priority, Topic } from "@/lib/types";

const D: Record<string, Difficulty> = { b: "beginner", i: "intermediate", a: "advanced" };
const P: Record<string, Priority> = { m: "must", u: "useful", o: "optional" };

export interface TopicInput {
  what: string;
  why: string;
  pre?: string[];
  h: number;
  d: "b" | "i" | "a";
  p: "m" | "u" | "o";
  res: [string, string?];
  ex: string;
  exp?: string;
  cr: string;
  explain: string;
  tasks: string[];
  q: string[];
}

/** Compact topic builder. Task ids are stable: `${topicId}.${index}`. */
export function T(id: string, title: string, o: TopicInput): Topic {
  return {
    id,
    title,
    what: o.what,
    why: o.why,
    prereqs: o.pre ?? [],
    hours: o.h,
    difficulty: D[o.d],
    priority: P[o.p],
    resource: { label: o.res[0], url: o.res[1] },
    exercise: o.ex,
    experiment: o.exp,
    criteria: o.cr,
    explain: o.explain,
    tasks: o.tasks.map((text, i) => ({ id: `${id}.${i + 1}`, text })),
    selfTest: o.q,
  };
}

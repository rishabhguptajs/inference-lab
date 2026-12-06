import { PHASES, ALL_TOPICS, topicById } from "../src/data/curriculum";
import { buildSchedule } from "../src/lib/schedule";
import { PROJECTS } from "../src/data/projects";
import { ROLES, SKILLS } from "../src/data/career";

const sched = buildSchedule(PHASES, 90, (t) => t.tasks.length);
let total = 0;
for (const p of PHASES) {
  const days = sched.filter((d) => d.phaseId === p.id).length;
  const h = p.modules.flatMap((m) => m.topics).reduce((a, t) => a + t.hours, 0);
  total += h;
  console.log(`P${p.num} ${p.short.padEnd(14)} topics=${String(p.modules.flatMap(m=>m.topics).length).padStart(2)} hours=${h.toFixed(1).padStart(5)} days=${days} target=${p.targetDays}`);
}
console.log("TOTAL days", sched.length, "hours", total, "topics", ALL_TOPICS.length);
const bad: string[] = [];
const ids = new Set<string>();
for (const t of ALL_TOPICS) { if (ids.has(t.id)) bad.push("dup " + t.id); ids.add(t.id); for (const p of t.prereqs) if (!topicById(p)) bad.push(`${t.id} prereq ${p}`); }
for (const p of PROJECTS) for (const x of p.prereqs) if (!topicById(x)) bad.push(`project ${p.id} prereq ${x}`);
for (const r of ROLES) for (const x of r.topics) if (!topicById(x)) bad.push(`role ${r.id} ${x}`);
for (const s of SKILLS) for (const x of s.topics) if (!topicById(x)) bad.push(`skill ${s.id} ${x}`);
console.log(bad.length ? bad.join("\n") : "NO BROKEN REFS");

"use client";

import { CheckCircle2, Clock, Code2, Pause, Play, RotateCcw, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { topicById } from "@/data/curriculum";
import { EXERCISES, exerciseById } from "@/data/exercises";
import { FifteenMinuteRule } from "@/components/Rule";
import {
  AccentButton,
  Badge,
  Button,
  Card,
  Chip,
  CodeBlock,
  DifficultyBadge,
  Drawer,
  Empty,
  Field,
  Input,
  PageHeader,
  ProgressBar,
  Reveal,
  SectionTitle,
  Select,
  StatusBadge,
  Textarea,
  cx,
} from "@/components/ui";
import { ASSIST_LABEL, independenceScore } from "@/lib/progress";
import { useStore } from "@/lib/store";
import type { Assistance, Difficulty, ExerciseCategory } from "@/lib/types";
import { fmtDate } from "@/lib/dates";
import { fmtClock } from "@/components/FocusTimer";
import Link from "next/link";

const CATS: ExerciseCategory[] = [
  "Python fundamentals",
  "Problem solving",
  "Debugging",
  "Data structures",
  "NumPy",
  "Linear algebra",
  "PyTorch",
  "Neural networks",
  "Transformer components",
  "Inference algorithms",
  "Benchmarking",
];

export default function IndependencePage() {
  return (
    <Suspense>
      <Independence />
    </Suspense>
  );
}

function Independence() {
  const exState = useStore((s) => s.exercises);
  const params = useSearchParams();
  const router = useRouter();
  const openId = params.get("ex");
  const [cat, setCat] = useState<ExerciseCategory | "all">("all");
  const [diff, setDiff] = useState<Difficulty | "all">("all");
  const [q, setQ] = useState("");
  const score = independenceScore(exState);

  const list = useMemo(
    () =>
      EXERCISES.filter(
        (e) =>
          (cat === "all" || e.category === cat) &&
          (diff === "all" || e.difficulty === diff) &&
          (!q.trim() || `${e.title} ${e.statement}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [cat, diff, q],
  );

  const assistCounts = useMemo(() => {
    const m: Record<Assistance, number> = { none: 0, concept: 0, debug: 0, partial: 0, full: 0 };
    for (const e of EXERCISES) {
      const s = exState[e.id];
      if (s?.status === "completed") m[s.assistance ?? "none"]++;
    }
    return m;
  }, [exState]);

  const open = (id: string | null) => router.push(id ? `/independence?ex=${id}` : "/independence", { scroll: false });

  return (
    <div>
      <PageHeader
        eyebrow="Coding independence mode"
        title="Can you build it without Claude?"
        description="Exercises you solve with an empty editor and a timer. Your score is computed only from completed exercises, weighted by difficulty and by how much implementation help you used. Conceptual help is never penalised."
      />
      <FifteenMinuteRule className="mb-6" />

      <div className="mb-6 grid gap-4 md:grid-cols-[1.1fr_1.4fr]">
        <Card className="flex items-center gap-6">
          <div>
            <div className="text-[12px] font-medium text-muted">Independent coding score</div>
            <div className="serif tabular mt-1 text-[3rem] leading-none">{score.score ?? "—"}</div>
            <div className="mt-2 text-[12.5px] text-muted">
              {score.completed === 0 ? "Complete an exercise to get a score." : `From ${score.completed} completed exercise${score.completed > 1 ? "s" : ""}; ${score.independent} solved with no implementation help.`}
            </div>
          </div>
        </Card>
        <Card>
          <div className="mb-3 text-[12px] font-medium text-muted">AI assistance on completed exercises</div>
          <div className="space-y-2">
            {(Object.keys(ASSIST_LABEL) as Assistance[]).map((a) => {
              const n = assistCounts[a];
              return (
                <div key={a} className="grid grid-cols-[170px_1fr_28px] items-center gap-3 text-[12.5px]">
                  <span className="text-ink-2">{ASSIST_LABEL[a]}</span>
                  <ProgressBar value={score.completed ? n / score.completed : 0} tone={a === "none" || a === "concept" ? "sage" : a === "full" ? "ink" : "accent"} height={5} />
                  <span className="tabular text-right text-muted">{n}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11.5px] text-faint">Weights: none / conceptual = 100%, debugging = 70%, partial code = 35%, full solution = 0%.</p>
        </Card>
      </div>

      <Card className="mb-6">
        <SectionTitle>By category</SectionTitle>
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATS.map((c) => {
            const b = score.byCat[c] ?? { done: 0, total: 0, indep: 0 };
            return (
              <button key={c} type="button" onClick={() => setCat(cat === c ? "all" : c)} className="text-left">
                <div className="mb-1 flex justify-between text-[13px]">
                  <span className={cx(cat === c && "font-semibold text-accent-ink")}>{c}</span>
                  <span className="tabular text-muted">
                    {b.done}/{b.total}
                  </span>
                </div>
                <ProgressBar value={b.total ? b.done / b.total : 0} height={4} tone="ink" />
              </button>
            );
          })}
        </div>
      </Card>

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercises" className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["all", "beginner", "intermediate", "advanced"] as const).map((d) => (
            <Chip key={d} active={diff === d} onClick={() => setDiff(d)}>
              {d === "all" ? "All levels" : d[0].toUpperCase() + d.slice(1)}
            </Chip>
          ))}
        </div>
        <Select value={cat} onChange={(e) => setCat(e.target.value as ExerciseCategory | "all")} className="md:!w-56">
          <option value="all">All categories</option>
          {CATS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      {list.length === 0 ? (
        <Empty icon={<Code2 className="h-5 w-5" />} title="No exercises match these filters" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((e) => {
            const s = exState[e.id];
            return (
              <button key={e.id} type="button" onClick={() => open(e.id)} className="text-left">
                <Card className="h-full transition-colors hover:border-line-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11.5px] text-muted">{e.category}</div>
                      <div className="mt-0.5 text-[15px] font-medium">{e.title}</div>
                    </div>
                    <StatusBadge s={s?.status ?? "not_started"} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-[13px] text-muted">{e.statement}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <DifficultyBadge d={e.difficulty} />
                    <Badge tone="outline">
                      <Clock className="h-3 w-3" /> ~{e.minutes} min
                    </Badge>
                    {s?.status === "completed" && s.assistance && (
                      <Badge tone={s.assistance === "none" || s.assistance === "concept" ? "sage" : "neutral"}>{ASSIST_LABEL[s.assistance]}</Badge>
                    )}
                    {s?.minutes ? <span className="text-[12px] text-muted tabular">{s.minutes} min taken</span> : null}
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      )}

      <ExerciseDrawer id={openId} onClose={() => open(null)} />
    </div>
  );
}

function ExerciseDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const ex = id ? exerciseById(id) : undefined;
  const s = useStore((st) => (id ? st.exercises[id] : undefined));
  const setExercise = useStore((st) => st.setExercise);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [startAt, setStartAt] = useState<number | null>(null);
  const [assist, setAssist] = useState<Assistance>("none");
  const [minutes, setMinutes] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setRunning(false);
    setElapsed(0);
    setStartAt(null);
    setAssist(s?.assistance ?? "none");
    setMinutes(s?.minutes ? String(s.minutes) : "");
    setNotes(s?.notes ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const [, tick] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => tick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  const total = elapsed + (running && startAt ? Date.now() - startAt : 0);
  const totalMin = Math.max(1, Math.round(total / 60000));
  const pastRule = total >= 15 * 60000;

  if (!ex) return <Drawer open={false} onClose={onClose}>{null}</Drawer>;
  const topic = ex.topicId ? topicById(ex.topicId) : undefined;

  return (
    <Drawer
      open={!!ex}
      onClose={onClose}
      wide
      title={
        <div>
          <div className="text-[11.5px] text-muted">{ex.category}</div>
          <div className="serif truncate text-[1.3rem] font-medium">{ex.title}</div>
        </div>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <DifficultyBadge d={ex.difficulty} />
        <Badge tone="outline">Target ~{ex.minutes} min</Badge>
        <StatusBadge s={s?.status ?? "not_started"} />
        {topic && (
          <Link href={`/curriculum/${topic.id}`} className="text-[12.5px] text-accent-ink hover:underline">
            Topic: {topic.title}
          </Link>
        )}
      </div>

      <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-line bg-card p-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Attempt timer</div>
          <div className="serif tabular text-[2rem] leading-none">{fmtClock(total)}</div>
          <div className={cx("mt-1 text-[12px]", pastRule ? "text-sage" : "text-muted")}>
            {pastRule ? "15 minutes reached — asking for a hint is now reasonable." : "Stay with it for 15 minutes before asking for implementation help."}
          </div>
        </div>
        <div className="flex gap-2">
          {running ? (
            <Button
              onClick={() => {
                setElapsed(total);
                setStartAt(null);
                setRunning(false);
              }}
            >
              <Pause className="h-4 w-4" /> Pause
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={() => {
                setStartAt(Date.now());
                setRunning(true);
                if (!s || s.status === "not_started") setExercise(ex.id, { status: "in_progress" });
              }}
            >
              <Play className="h-4 w-4" /> {total ? "Resume" : "Start attempt"}
            </Button>
          )}
          {total > 0 && !running && (
            <Button variant="ghost" onClick={() => setElapsed(0)} aria-label="Reset timer">
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <SectionTitle>Problem</SectionTitle>
      <p className="mb-6 text-[14.5px] leading-relaxed whitespace-pre-line">{ex.statement}</p>

      <SectionTitle>Examples</SectionTitle>
      <div className="mb-6 space-y-2">
        {ex.examples.map((e, i) => (
          <div key={i} className="grid gap-2 rounded-lg border border-line bg-card p-3 font-mono text-[12.5px] md:grid-cols-2">
            <div>
              <div className="mb-0.5 font-sans text-[11px] text-muted">Input</div>
              <div className="whitespace-pre-wrap">{e.input}</div>
            </div>
            <div>
              <div className="mb-0.5 font-sans text-[11px] text-muted">Output</div>
              <div className="whitespace-pre-wrap">{e.output}</div>
            </div>
          </div>
        ))}
      </div>

      <SectionTitle>Constraints</SectionTitle>
      <ul className="mb-6 list-disc space-y-1 pl-5 text-[14px]">
        {ex.constraints.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>

      <SectionTitle>Tests</SectionTitle>
      <p className="mb-2 text-[12.5px] text-muted">Save as test_{ex.id.replace(/-/g, "_")}.py next to your solution and run pytest. Your solution goes in solution.py.</p>
      <div className="mb-6">
        <CodeBlock code={ex.tests} />
      </div>

      <SectionTitle>Hints</SectionTitle>
      <div className="mb-8 space-y-2">
        {ex.hints.map((h, i) => (
          <Reveal key={i} label={`Show hint ${i + 1}`}>
            <p className="rounded-lg bg-ochre-soft/60 p-3 text-[13.5px]">{h}</p>
          </Reveal>
        ))}
      </div>

      <div className="rounded-xl border border-line bg-card p-5">
        <SectionTitle>Record your attempt</SectionTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="How much AI assistance did I use?">
            <Select value={assist} onChange={(e) => setAssist(e.target.value as Assistance)}>
              {(Object.keys(ASSIST_LABEL) as Assistance[]).map((a) => (
                <option key={a} value={a}>
                  {ASSIST_LABEL[a]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Time taken (minutes)" hint={total ? `Timer says ${totalMin} min` : undefined}>
            <Input type="number" min={1} value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder={total ? String(totalMin) : "e.g. 25"} />
          </Field>
        </div>
        <Field label="Notes (what was hard, what you looked up)">
          <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-0" />
        </Field>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <AccentButton
            onClick={() => {
              setRunning(false);
              setExercise(ex.id, {
                status: "completed",
                assistance: assist,
                minutes: Number(minutes) || (total ? totalMin : undefined),
                notes,
              });
            }}
          >
            <CheckCircle2 className="h-4 w-4" /> {s?.status === "completed" ? "Update completion" : "Mark solved — all tests pass"}
          </AccentButton>
          {s?.status !== "completed" && (
            <Button onClick={() => setExercise(ex.id, { status: "in_progress", notes, minutes: Number(minutes) || undefined })}>Save progress</Button>
          )}
          {s?.status === "completed" && (
            <Button variant="ghost" onClick={() => setExercise(ex.id, { status: "in_progress" })}>
              Reopen
            </Button>
          )}
        </div>
        {s?.completedAt && (
          <p className="mt-3 text-[12px] text-muted">
            Completed {fmtDate(s.completedAt, { day: "numeric", month: "short", year: "numeric" })}
            {s.minutes ? ` in ${s.minutes} min` : ""} · {ASSIST_LABEL[s.assistance ?? "none"]}
          </p>
        )}
      </div>
    </Drawer>
  );
}

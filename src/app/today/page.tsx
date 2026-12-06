"use client";

import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  FlaskConical,
  GraduationCap,
  Library,
  PenLine,
  Play,
  Repeat,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { phaseById, topicById } from "@/data/curriculum";
import { EXERCISES } from "@/data/exercises";
import { RESOURCES } from "@/data/resources";
import { TaskList } from "@/components/TaskList";
import { FifteenMinuteRule } from "@/components/Rule";
import {
  AccentButton,
  Badge,
  Button,
  Card,
  Checkbox,
  DifficultyBadge,
  ExtLink,
  PriorityBadge,
  ProgressBar,
  Textarea,
  cx,
} from "@/components/ui";
import { dayDone, dayItems, revisionQueue, topicTasks, useCurrentDay } from "@/lib/progress";
import { dayCheckKey } from "@/lib/schedule";
import { useStore } from "@/lib/store";
import { fmtDate, uid, ymd } from "@/lib/dates";
import type { Topic } from "@/lib/types";

export default function TodayPage() {
  return (
    <Suspense>
      <Today />
    </Suspense>
  );
}

function Block({ icon: Icon, n, title, minutes, children, done }: { icon: typeof BookOpen; n: number; title: string; minutes?: number; children: React.ReactNode; done?: boolean }) {
  return (
    <div className="relative grid grid-cols-[28px_1fr] gap-4">
      <div className="flex flex-col items-center">
        <div className={cx("flex h-7 w-7 items-center justify-center rounded-full border text-[12px] font-semibold", done ? "border-sage bg-sage text-white" : "border-line-2 bg-card text-ink-2")}>
          {n}
        </div>
        <div className="mt-1 w-px flex-1 bg-line" />
      </div>
      <div className="pb-7">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Icon className="h-4 w-4 text-accent" strokeWidth={1.8} />
          <h3 className="text-[14.5px] font-semibold text-ink">{title}</h3>
          {minutes !== undefined && (
            <span className="inline-flex items-center gap-1 text-[12px] text-muted">
              <Clock className="h-3 w-3" />
              {minutes} min
            </span>
          )}
        </div>
        <div className="text-[14px] leading-relaxed text-ink-2">{children}</div>
      </div>
    </div>
  );
}

function relatedResources(t: Topic) {
  const phaseNum = Number(t.phaseId?.slice(1));
  const direct = RESOURCES.filter((r) => r.topics?.includes(t.id));
  const byPhase = RESOURCES.filter((r) => !direct.includes(r) && r.phases.includes(phaseNum) && r.type !== "Paper" && r.type !== "Model card");
  return [...direct, ...byPhase].filter((r) => r.url !== t.resource.url).slice(0, 2);
}

function Today() {
  const params = useSearchParams();
  const router = useRouter();
  const { schedule, index: currentIdx } = useCurrentDay();
  const viewIdx = Math.min(Math.max(Number(params.get("day") ?? currentIdx + 1) - 1, 0), schedule.length - 1);
  const day = schedule[viewIdx];
  const isCurrent = viewIdx === currentIdx;

  const state = useStore();
  const { settings, dayChecks, toggleDayCheck, timerStart, timer, saveNote, topics: topicStates } = state;
  const blocks = settings.blocks;
  const budget = blocks.theory + blocks.coding + blocks.debug + blocks.write;
  const progress = dayDone(state, day);
  const items = dayItems(state, day);
  const phase = phaseById(day.phaseId)!;
  const first = day.segments[0];
  const mainTopic = topicById(first.topicId)!;
  const due = revisionQueue(topicStates).filter((x) => x.revisionDue! <= ymd()).slice(0, 3);
  const [written, setWritten] = useState("");
  const [savedNote, setSavedNote] = useState(false);

  const checkTheory = dayCheckKey(first, "theory");
  const checkRevise = dayCheckKey(first, "revise");
  const checkWrite = dayCheckKey(first, "write");

  const prevTopic = useMemo(() => {
    if (viewIdx === 0) return null;
    const prev = schedule[viewIdx - 1];
    return topicById(prev.segments[prev.segments.length - 1].topicId) ?? null;
  }, [schedule, viewIdx]);

  const go = (i: number) => router.push(`/today?day=${i + 1}`);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] text-muted">
          <span className="font-medium text-accent-ink">Phase {phase.num}</span>
          <span>·</span>
          <span>{phase.short}</span>
          <span>·</span>
          <span>{fmtDate(ymd(), { weekday: "long", day: "numeric", month: "long" })}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" onClick={() => go(viewIdx - 1)} disabled={viewIdx === 0} aria-label="Previous day">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {!isCurrent && (
            <Button variant="secondary" onClick={() => go(currentIdx)}>
              Back to current day
            </Button>
          )}
          <Button variant="ghost" onClick={() => go(viewIdx + 1)} disabled={viewIdx >= schedule.length - 1} aria-label="Next day">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-accent-ink">
            Day {day.n} of {schedule.length} {isCurrent ? "· current" : viewIdx < currentIdx ? "· completed" : "· upcoming"}
          </div>
          <h1 className="serif text-[2.1rem] leading-tight font-medium md:text-[2.5rem]">
            {day.segments.map((s) => topicById(s.topicId)!.title).join(" → ")}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{mainTopic.what}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <DifficultyBadge d={mainTopic.difficulty} />
            <PriorityBadge p={mainTopic.priority} />
            {first.parts > 1 && <Badge tone="outline">Part {first.part} of {first.parts}</Badge>}
            <Badge tone="outline">{budget} min planned</Badge>
          </div>
        </div>
        <Card className="self-start">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-medium">Today&apos;s checklist</span>
            <span className="tabular text-muted">
              {progress.done}/{progress.total}
            </span>
          </div>
          <ProgressBar value={progress.total ? progress.done / progress.total : 0} className="mt-2" tone={progress.complete ? "sage" : "accent"} />
          <div className="mt-4 space-y-1.5 text-[12.5px] text-muted">
            <Routine label="Theory" min={blocks.theory} />
            <Routine label="Independent coding" min={blocks.coding} />
            <Routine label="Debugging & testing" min={blocks.debug} />
            <Routine label="Written explanation" min={blocks.write} />
          </div>
          <AccentButton
            className="mt-4 w-full"
            onClick={() => timerStart(`Day ${day.n}: ${mainTopic.title}`, mainTopic.id)}
            disabled={timer.running}
          >
            <Play className="h-4 w-4" />
            {timer.running ? "Timer running" : "Start study timer"}
          </AccentButton>
          <Link href="/settings" className="mt-2 block text-center text-[12px] text-muted hover:text-ink">
            Change daily time budget
          </Link>
          {progress.complete && (
            <div className="mt-4 rounded-lg bg-sage-soft px-3 py-2 text-[13px] text-sage">
              Day complete. {isCurrent ? "" : "Tomorrow’s plan is ready."}{" "}
              {viewIdx + 1 < schedule.length && (
                <button type="button" onClick={() => go(viewIdx + 1)} className="font-medium underline">
                  View next day
                </button>
              )}
            </div>
          )}
        </Card>
      </div>

      <FifteenMinuteRule className="mb-8" />

      {day.segments.map((seg, si) => {
        const t = topicById(seg.topicId)!;
        const tasks = topicTasks(state, t);
        const todaysIds = seg.taskIdx.map((i) => tasks[i]?.id).filter(Boolean) as string[];
        const exercises = EXERCISES.filter((e) => e.topicId === t.id);
        const related = relatedResources(t);
        const share = seg.minutes / day.minutes;
        const theoryMin = Math.round(blocks.theory * share);
        const codeMin = Math.round(blocks.coding * share);
        const debugMin = Math.round(blocks.debug * share);
        return (
          <Card key={`${seg.topicId}-${seg.part}`} className="mb-6 md:p-7">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
              <div>
                <div className="text-[12px] text-muted">
                  {si === 0 && day.segments.length > 1 ? "First" : si > 0 ? "Then" : "Topic"} · {seg.minutes} min
                  {seg.parts > 1 && ` · part ${seg.part}/${seg.parts}`}
                </div>
                <Link href={`/curriculum/${t.id}`} className="serif text-[1.5rem] font-medium hover:text-accent-ink">
                  {t.title}
                </Link>
              </div>
              <div className="flex items-center gap-2">
                <DifficultyBadge d={t.difficulty} />
                <PriorityBadge p={t.priority} />
              </div>
            </div>

            <div className="mb-6 rounded-lg border border-line bg-paper/60 p-4">
              <div className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">
                <Target className="h-3.5 w-3.5 text-accent" /> Learning objective
              </div>
              <p className="text-[14px] leading-relaxed text-ink-2">{t.criteria}</p>
            </div>

            <Block icon={GraduationCap} n={1} title="Theory" minutes={Math.max(5, Math.round(theoryMin * 0.4))} done={si === 0 && !!dayChecks[checkTheory]}>
              <p className="mb-2">{t.what}</p>
              <p className="text-muted">
                <span className="font-medium text-ink-2">Why it matters: </span>
                {t.why}
              </p>
            </Block>
            <Block icon={BookOpen} n={2} title="Reading" minutes={Math.max(5, Math.round(theoryMin * 0.6))}>
              {t.resource.url ? <ExtLink href={t.resource.url}>{t.resource.label}</ExtLink> : t.resource.label}
              <p className="mt-1 text-[13px] text-muted">Read actively: write down two things you did not know and one question.</p>
            </Block>
            <Block icon={Library} n={3} title="Documentation & further reference">
              {related.length ? (
                <ul className="space-y-1.5">
                  {related.map((r) => (
                    <li key={r.id}>
                      <ExtLink href={r.url}>{r.title}</ExtLink> <span className="text-[12px] text-muted">· {r.type} · {r.hours}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-muted">Optional today — the reading above is enough.</span>
              )}
            </Block>
            <Block icon={Code2} n={4} title="Independent coding exercise" minutes={codeMin}>
              <p className="mb-3">{t.exercise}</p>
              {exercises.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {exercises.map((e) => (
                    <Link key={e.id} href={`/independence?ex=${e.id}`} className="rounded-md border border-line-2 bg-card px-2.5 py-1 text-[12.5px] hover:border-accent">
                      Exercise: {e.title} →
                    </Link>
                  ))}
                </div>
              )}
              <div className="rounded-lg border border-line bg-card p-3">
                <div className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">Today&apos;s tasks</div>
                {todaysIds.length ? <TaskList topic={t} only={todaysIds} /> : <p className="text-[13px] text-muted">No tasks fall in this slice. Continue the exercise above.</p>}
              </div>
            </Block>
            <Block icon={FlaskConical} n={5} title="Practical experiment & debugging" minutes={debugMin}>
              <p>{t.experiment ?? "Break your solution on purpose (wrong shape, wrong type, empty input). Read the error, write a test that catches it, then fix it."}</p>
              <p className="mt-2 text-[13px] text-muted">
                <span className="font-medium text-ink-2">Expected output: </span>
                working code committed to Git, passing tests, and a short record of what you observed.
              </p>
            </Block>
          </Card>
        );
      })}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="md:p-7">
          <div className="mb-4 flex items-center gap-2">
            <Repeat className="h-4 w-4 text-accent" />
            <h3 className="text-[14.5px] font-semibold">6 · Revision</h3>
            <span className="text-[12px] text-muted">~5 min</span>
          </div>
          {due.length ? (
            <div className="space-y-3">
              <p className="text-[13.5px] text-muted">These topics are due for spaced revision. Answer one self-test question from memory for each.</p>
              {due.map((d) => (
                <div key={d.id} className="rounded-lg border border-line bg-paper/60 p-3">
                  <Link href={`/curriculum/${d.id}`} className="text-[14px] font-medium hover:text-accent-ink">
                    {d.topic.title}
                  </Link>
                  <p className="mt-1 text-[13px] text-ink-2">{d.topic.selfTest[0]}</p>
                </div>
              ))}
              <Link href="/revision" className="inline-block text-[13px] font-medium text-accent-ink hover:underline">
                Open revision queue →
              </Link>
            </div>
          ) : prevTopic ? (
            <div>
              <p className="mb-2 text-[13.5px] text-muted">Nothing is due. Answer from memory, without notes, about yesterday&apos;s topic — {prevTopic.title}:</p>
              <ul className="list-disc space-y-1 pl-5 text-[14px]">
                {prevTopic.selfTest.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-[13.5px] text-muted">Day one — nothing to revise yet. Spend the time setting up your Python environment.</p>
          )}
          <Checkbox className="mt-4" checked={!!dayChecks[checkRevise]} onChange={() => toggleDayCheck(checkRevise, mainTopic.id)} label="Revision done" />
        </Card>

        <Card className="md:p-7">
          <div className="mb-4 flex items-center gap-2">
            <PenLine className="h-4 w-4 text-accent" />
            <h3 className="text-[14.5px] font-semibold">7 · Written explanation</h3>
            <span className="text-[12px] text-muted">{blocks.write} min</span>
          </div>
          <p className="mb-3 text-[14px] text-ink-2">{mainTopic.explain}</p>
          <Textarea
            rows={5}
            value={written}
            onChange={(e) => {
              setWritten(e.target.value);
              setSavedNote(false);
            }}
            placeholder="Write from memory first. Aim for 100–200 words and one concrete example."
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              disabled={written.trim().length < 20}
              onClick={() => {
                const now = new Date().toISOString();
                saveNote({
                  id: uid(),
                  title: `Explanation: ${mainTopic.title}`,
                  body: `## Prompt\n${mainTopic.explain}\n\n## My explanation\n${written.trim()}`,
                  category: "Concept",
                  tags: ["daily-explanation", `day-${day.n}`],
                  topicIds: [mainTopic.id],
                  template: "concept",
                  createdAt: now,
                  updatedAt: now,
                });
                if (!dayChecks[checkWrite]) toggleDayCheck(checkWrite, mainTopic.id);
                setWritten("");
                setSavedNote(true);
              }}
            >
              Save to notes
            </Button>
            {savedNote && <span className="text-[12.5px] text-sage">Saved to Notes and checked off.</span>}
          </div>
          <Checkbox className="mt-4" checked={!!dayChecks[checkWrite]} onChange={() => toggleDayCheck(checkWrite, mainTopic.id)} label="Written explanation done" />
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 text-accent" />
            <div>
              <div className="text-[14px] font-medium">Finish the theory block</div>
              <p className="text-[13px] text-muted">Tick this once you have read the material and can state today&apos;s objective in your own words.</p>
            </div>
          </div>
          <Checkbox checked={!!dayChecks[checkTheory]} onChange={() => toggleDayCheck(checkTheory, mainTopic.id)} label="Theory & reading done" />
        </div>
        <div className="mt-4 text-[12px] text-muted">
          Day items: {items.taskIds.length} task{items.taskIds.length === 1 ? "" : "s"} + theory, revision and written explanation.
        </div>
      </Card>
    </div>
  );
}

function Routine({ label, min }: { label: string; min: number }) {
  return (
    <div className="flex items-center justify-between">
      <span>{label}</span>
      <span className="tabular">{min} min</span>
    </div>
  );
}

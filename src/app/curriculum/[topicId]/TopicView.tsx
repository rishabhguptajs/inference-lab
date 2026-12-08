"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Clock, GraduationCap, Link2, NotebookPen, Repeat } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ALL_TOPICS, moduleById, phaseOfTopic, topicById, topicIndex } from "@/data/curriculum";
import { EXERCISES } from "@/data/exercises";
import { RESOURCES } from "@/data/resources";
import { PROJECTS } from "@/data/projects";
import { TaskList } from "@/components/TaskList";
import {
  Badge,
  Button,
  Card,
  ConfidenceDots,
  CopyButton,
  DifficultyBadge,
  Empty,
  ExtLink,
  PriorityBadge,
  ProgressBar,
  SectionTitle,
  StatusBadge,
  StatusSelect,
} from "@/components/ui";
import { topicProgress, useSchedule } from "@/lib/progress";
import { useStore } from "@/lib/store";
import { fmtDate, uid } from "@/lib/dates";
import { listMarkdown, tasksMarkdown, topicMarkdown, tutorPrompt } from "@/lib/markdown";

export default function TopicView() {
  const { topicId } = useParams<{ topicId: string }>();
  const router = useRouter();
  const state = useStore();
  const schedule = useSchedule();
  const topic = topicById(topicId);
  if (!topic)
    return (
      <Empty title="Topic not found">
        <Link href="/curriculum" className="text-accent-ink underline">
          Back to curriculum
        </Link>
      </Empty>
    );
  const phase = phaseOfTopic(topic.id)!;
  const mod = moduleById(topic.moduleId!)!;
  const p = topicProgress(state, topic);
  const ts = state.topics[topic.id] ?? {};
  const idx = topicIndex(topic.id);
  const prev = ALL_TOPICS[idx - 1];
  const next = ALL_TOPICS[idx + 1];
  const dayNums = schedule.filter((d) => d.segments.some((s) => s.topicId === topic.id)).map((d) => d.n);
  const notes = state.notes.filter((n) => n.topicIds.includes(topic.id));
  const exercises = EXERCISES.filter((e) => e.topicId === topic.id);
  const resources = RESOURCES.filter((r) => r.topics?.includes(topic.id));
  const projects = PROJECTS.filter((pr) => pr.prereqs.includes(topic.id));
  const dependents = ALL_TOPICS.filter((t) => t.prereqs.includes(topic.id));

  const newNote = () => {
    const now = new Date().toISOString();
    const id = uid();
    state.saveNote({
      id,
      title: topic.title,
      body: "## What is it?\n\n\n## Why does it exist?\n\n\n## How does it work?\n\n\n## Where is it used?\n\n\n## What did I not understand?\n\n",
      category: "Concept",
      tags: [phase.short.toLowerCase()],
      topicIds: [topic.id],
      template: "concept",
      createdAt: now,
      updatedAt: now,
    });
    router.push(`/notes?n=${id}`);
  };

  return (
    <div>
      <Link href="/curriculum" className="mb-6 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Curriculum
      </Link>
      <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-accent-ink">
        Phase {phase.num} · {mod.title}
      </div>
      <h1 className="serif text-[2.2rem] leading-tight font-medium md:text-[2.6rem]">{topic.title}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge s={p.status} />
        <PriorityBadge p={topic.priority} />
        <DifficultyBadge d={topic.difficulty} />
        <Badge tone="outline">
          <Clock className="h-3 w-3" /> {topic.hours}h estimated
        </Badge>
        {dayNums.length > 0 && <Badge tone="outline">Day {dayNums.length > 1 ? `${dayNums[0]}–${dayNums[dayNums.length - 1]}` : dayNums[0]}</Badge>}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <CopyButton text={() => topicMarkdown(state, topic)} title="Copy the whole topic as Markdown" className="border border-line-2 bg-card !px-2.5 !py-1.5">
          Copy topic
        </CopyButton>
        <CopyButton text={() => tutorPrompt(state, topic)} title="Copy a hints-only tutor prompt for an AI chat" icon={<GraduationCap className="h-3.5 w-3.5" />} className="border border-line-2 bg-card !px-2.5 !py-1.5">
          Copy tutor prompt
        </CopyButton>
        <CopyButton text={() => window.location.href} title="Copy link to this topic" icon={<Link2 className="h-3.5 w-3.5" />} className="border border-line-2 bg-card !px-2.5 !py-1.5">
          Copy link
        </CopyButton>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="md:p-7">
            <SectionTitle action={<CopyButton text={`${topic.what}\n\n${topic.why}`} title="Copy summary" />}>What it is</SectionTitle>
            <p className="text-[15px] leading-relaxed text-ink">{topic.what}</p>
            <SectionTitle className="mt-6">Why it matters for SLMs & inference</SectionTitle>
            <p className="text-[15px] leading-relaxed text-ink-2">{topic.why}</p>
            <SectionTitle className="mt-6" action={topic.resource.url && <CopyButton text={topic.resource.url} title="Copy resource link" icon={<Link2 className="h-3.5 w-3.5" />} />}>
              Recommended resource
            </SectionTitle>
            <div className="text-[14.5px]">{topic.resource.url ? <ExtLink href={topic.resource.url}>{topic.resource.label}</ExtLink> : topic.resource.label}</div>
            {resources.length > 0 && (
              <ul className="mt-2 space-y-1 text-[13.5px]">
                {resources.map((r) => (
                  <li key={r.id}>
                    <ExtLink href={r.url}>{r.title}</ExtLink> <span className="text-muted">· {r.type}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="md:p-7">
            <SectionTitle
              action={
                <div className="flex items-center gap-2">
                  <span className="tabular text-[12px] text-muted">
                    {p.done}/{p.total}
                  </span>
                  <CopyButton text={() => tasksMarkdown(state, topic)} title="Copy all tasks as a checklist">
                    Copy all
                  </CopyButton>
                </div>
              }
            >
              Tasks
            </SectionTitle>
            <ProgressBar value={p.total ? p.done / p.total : 0} className="mb-4" tone={p.status === "completed" ? "sage" : "accent"} height={4} />
            <TaskList topic={topic} />
            <p className="mt-3 text-[12px] text-faint">Hover a task to edit or hide it. Edits persist and never overwrite the original curriculum.</p>
          </Card>

          <Card className="md:p-7">
            <SectionTitle action={<CopyButton text={topic.exercise} title="Copy practical exercise" />}>Practical exercise</SectionTitle>
            <p className="text-[14.5px] leading-relaxed">{topic.exercise}</p>
            {topic.experiment && (
              <>
                <SectionTitle className="mt-6" action={<CopyButton text={topic.experiment} title="Copy experiment" />}>Experiment</SectionTitle>
                <p className="text-[14.5px] leading-relaxed">{topic.experiment}</p>
              </>
            )}
            {exercises.length > 0 && (
              <>
                <SectionTitle className="mt-6">Independence exercises</SectionTitle>
                <div className="flex flex-wrap gap-2">
                  {exercises.map((e) => (
                    <Link key={e.id} href={`/independence?ex=${e.id}`} className="rounded-md border border-line-2 px-2.5 py-1 text-[13px] hover:border-accent">
                      {e.title} · {state.exercises[e.id]?.status === "completed" ? "done" : e.difficulty}
                    </Link>
                  ))}
                </div>
              </>
            )}
            <SectionTitle className="mt-6" action={<CopyButton text={topic.criteria} title="Copy completion criteria" />}>Completion criteria</SectionTitle>
            <div className="flex items-start gap-2 text-[14.5px] leading-relaxed">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-sage" />
              {topic.criteria}
            </div>
            <SectionTitle className="mt-6" action={<CopyButton text={topic.explain} title="Copy explain it afterwards" />}>Explain it afterwards</SectionTitle>
            <p className="text-[14.5px] leading-relaxed italic text-ink-2">{topic.explain}</p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <SectionTitle>Your progress</SectionTitle>
            <div className="space-y-4 text-[13.5px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Status</span>
                <StatusSelect value={p.status} onChange={(s) => state.setTopic(topic.id, { status: s })} />
              </div>
              {ts.status && (
                <button type="button" onClick={() => state.setTopic(topic.id, { status: undefined })} className="-mt-2 text-[12px] text-muted underline">
                  Use automatic status (from tasks)
                </button>
              )}
              <div className="flex items-center justify-between">
                <span className="text-muted">Confidence</span>
                <ConfidenceDots value={ts.confidence} onChange={(c) => state.setTopic(topic.id, { confidence: c })} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Understanding</span>
                <div className="flex gap-1">
                  <Button variant={ts.understanding === "understood" ? "primary" : "secondary"} className="!px-2.5 !py-1 text-[12px]" onClick={() => state.setTopic(topic.id, { understanding: "understood" })}>
                    Understood
                  </Button>
                  <Button variant={ts.understanding === "revise" ? "primary" : "secondary"} className="!px-2.5 !py-1 text-[12px]" onClick={() => state.setTopic(topic.id, { understanding: "revise" })}>
                    Needs revision
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Last studied</span>
                <span>{ts.lastStudied ? fmtDate(ts.lastStudied, { day: "numeric", month: "short", year: "numeric" }) : "—"}</span>
              </div>
              <div className="border-t border-line pt-4">
                {ts.inRevision ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-ink-2">
                      <Repeat className="h-3.5 w-3.5 text-accent" /> Revision due {ts.revisionDue ? fmtDate(ts.revisionDue) : ""}
                    </span>
                    <button type="button" className="text-[12px] text-muted underline" onClick={() => state.removeFromRevision(topic.id)}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <Button className="w-full" onClick={() => state.addToRevision(topic.id)}>
                    <Repeat className="h-3.5 w-3.5" /> Add to revision queue
                  </Button>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <SectionTitle>Prerequisites</SectionTitle>
            {topic.prereqs.length ? (
              <div className="space-y-2">
                {topic.prereqs.map((id) => {
                  const t = topicById(id);
                  if (!t) return null;
                  const pp = topicProgress(state, t);
                  return (
                    <Link key={id} href={`/curriculum/${id}`} className="flex items-center justify-between gap-2 text-[13.5px] hover:text-accent-ink">
                      <span className="truncate">{t.title}</span>
                      <StatusBadge s={pp.status} />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-[13px] text-muted">None — a good starting point.</p>
            )}
            {dependents.length > 0 && (
              <>
                <div className="mt-5 mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">Unlocks</div>
                <div className="flex flex-wrap gap-1.5">
                  {dependents.slice(0, 8).map((t) => (
                    <Link key={t.id} href={`/curriculum/${t.id}`} className="rounded-md bg-paper-2 px-2 py-0.5 text-[12px] hover:bg-line">
                      {t.title}
                    </Link>
                  ))}
                </div>
              </>
            )}
            {projects.length > 0 && (
              <>
                <div className="mt-5 mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">Required for projects</div>
                {projects.map((pr) => (
                  <Link key={pr.id} href={`/projects?p=${pr.id}`} className="block text-[13px] text-accent-ink hover:underline">
                    {pr.num}. {pr.title}
                  </Link>
                ))}
              </>
            )}
          </Card>

          <Card>
            <SectionTitle action={<CopyButton text={listMarkdown(topic.selfTest)} title="Copy self-test questions" />}>Self-test</SectionTitle>
            <ul className="list-disc space-y-1.5 pl-5 text-[13.5px] text-ink-2">
              {topic.selfTest.map((q) => (
                <li key={q}>
                  {q} <CopyButton text={q} title="Copy question" className="align-middle" />
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <SectionTitle action={<Button variant="ghost" onClick={newNote}><NotebookPen className="h-3.5 w-3.5" /> New note</Button>}>Linked notes</SectionTitle>
            {notes.length ? (
              notes.map((n) => (
                <Link key={n.id} href={`/notes?n=${n.id}`} className="block border-t border-line py-2 text-[13.5px] first:border-0 hover:text-accent-ink">
                  {n.title || "Untitled"}
                </Link>
              ))
            ) : (
              <p className="text-[13px] text-muted">No notes linked yet.</p>
            )}
          </Card>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6">
        {prev ? (
          <Link href={`/curriculum/${prev.id}`} className="group flex items-center gap-2 text-[13.5px] text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" />
            <span>
              <span className="block text-[11px] uppercase tracking-[0.1em]">Previous</span>
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/curriculum/${next.id}`} className="group flex items-center gap-2 text-right text-[13.5px] text-muted hover:text-ink">
            <span>
              <span className="block text-[11px] uppercase tracking-[0.1em]">Next</span>
              {next.title}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

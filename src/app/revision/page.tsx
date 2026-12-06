"use client";

import { Brain, CalendarClock, Plus, Repeat } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ALL_TOPICS, phaseOfTopic, topicById } from "@/data/curriculum";
import { Badge, Button, Card, ConfidenceDots, Empty, Input, PageHeader, Reveal, SectionTitle, Select, Tabs, Textarea, cx } from "@/components/ui";
import { revisionQueue, topicProgress } from "@/lib/progress";
import { useStore } from "@/lib/store";
import { SR_INTERVALS, fmtDate, ymd } from "@/lib/dates";

export default function RevisionPage() {
  const state = useStore();
  const today = ymd();
  const queue = revisionQueue(state.topics);
  const due = queue.filter((x) => x.revisionDue! <= today);
  const upcoming = queue.filter((x) => x.revisionDue! > today);
  const [tab, setTab] = useState<"due" | "upcoming" | "add">("due");
  const [addId, setAddId] = useState("");

  const candidates = useMemo(
    () =>
      ALL_TOPICS.filter((t) => !state.topics[t.id]?.inRevision).map((t) => ({
        t,
        studied: !!state.topics[t.id]?.lastStudied || topicProgress(state, t).done > 0,
        flagged: state.topics[t.id]?.understanding === "revise",
      })),
    [state],
  );
  const flagged = candidates.filter((c) => c.flagged);

  return (
    <div>
      <PageHeader
        eyebrow="Revision & retention"
        title="Revise before you forget"
        description={
          <>
            Topics enter the queue automatically when you finish all their tasks, or when you add them. Each review is scheduled at{" "}
            {SR_INTERVALS.join(", ")} days. Rate your recall honestly: 4–5 moves to the next interval, 3 repeats it, 1–2 restarts at 1 day.
          </>
        }
      />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <Card>
          <div className="text-[12px] font-medium text-muted">Due now</div>
          <div className="serif tabular text-[2rem]">{due.length}</div>
        </Card>
        <Card>
          <div className="text-[12px] font-medium text-muted">Scheduled</div>
          <div className="serif tabular text-[2rem]">{upcoming.length}</div>
        </Card>
        <Card>
          <div className="text-[12px] font-medium text-muted">Flagged “needs revision”</div>
          <div className="serif tabular text-[2rem]">{Object.values(state.topics).filter((t) => t.understanding === "revise").length}</div>
        </Card>
      </div>

      <Tabs
        className="mb-5 w-fit"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "due", label: `Due (${due.length})` },
          { id: "upcoming", label: `Upcoming (${upcoming.length})` },
          { id: "add", label: "Add topics" },
        ]}
      />

      {tab === "due" &&
        (due.length ? (
          <div className="space-y-4">
            {due.map((x) => (
              <ReviewCard key={x.id} id={x.id} />
            ))}
          </div>
        ) : (
          <Empty icon={<Repeat className="h-5 w-5" />} title="Nothing due today">
            Finish a topic&apos;s tasks or add topics manually — they will appear here on their review date.
          </Empty>
        ))}

      {tab === "upcoming" &&
        (upcoming.length ? (
          <Card pad={false}>
            {upcoming.map((x, i) => (
              <div key={x.id} className={cx("flex flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center", i > 0 && "border-t border-line")}>
                <div className="min-w-0 flex-1">
                  <Link href={`/curriculum/${x.id}`} className="text-[14px] font-medium hover:text-accent-ink">
                    {x.topic.title}
                  </Link>
                  <div className="text-[12px] text-muted">
                    Phase {phaseOfTopic(x.id)?.num} · interval {SR_INTERVALS[x.revisionStep ?? 0]} days · last studied {x.lastStudied ? fmtDate(x.lastStudied) : "—"}
                  </div>
                </div>
                <ConfidenceDots value={x.confidence} />
                <Input
                  type="date"
                  value={x.revisionDue}
                  onChange={(e) => e.target.value && state.setTopic(x.id, { revisionDue: e.target.value })}
                  className="!w-40"
                  aria-label="Revision date"
                />
                <Button variant="ghost" onClick={() => state.setTopic(x.id, { revisionDue: today })}>
                  Review now
                </Button>
                <Button variant="ghost" onClick={() => state.removeFromRevision(x.id)}>
                  Remove
                </Button>
              </div>
            ))}
          </Card>
        ) : (
          <Empty icon={<CalendarClock className="h-5 w-5" />} title="No upcoming reviews" />
        ))}

      {tab === "add" && (
        <div className="space-y-6">
          <Card>
            <SectionTitle>Add any topic</SectionTitle>
            <div className="flex flex-col gap-2 md:flex-row">
              <Select value={addId} onChange={(e) => setAddId(e.target.value)}>
                <option value="">Choose a topic…</option>
                {candidates.map(({ t, studied }) => (
                  <option key={t.id} value={t.id}>
                    {studied ? "● " : ""}
                    Phase {phaseOfTopic(t.id)?.num} · {t.title}
                  </option>
                ))}
              </Select>
              <Button
                variant="primary"
                disabled={!addId}
                onClick={() => {
                  state.addToRevision(addId);
                  setAddId("");
                }}
              >
                <Plus className="h-4 w-4" /> Add — due today
              </Button>
            </div>
            <p className="mt-2 text-[12px] text-muted">● marks topics you have already started.</p>
          </Card>
          <Card>
            <SectionTitle>Flagged as needing revision</SectionTitle>
            {flagged.length ? (
              flagged.map(({ t }) => (
                <div key={t.id} className="flex items-center justify-between border-t border-line py-2.5 first:border-0">
                  <span className="text-[14px]">{t.title}</span>
                  <Button variant="ghost" onClick={() => state.addToRevision(t.id)}>
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-[13px] text-muted">Mark a topic or note as “Needs revision” and it will show up here.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

function ReviewCard({ id }: { id: string }) {
  const topic = topicById(id)!;
  const ts = useStore((s) => s.topics[id]) ?? {};
  const review = useStore((s) => s.reviewTopic);
  const addRecall = useStore((s) => s.addRecall);
  const setTopic = useStore((s) => s.setTopic);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const step = ts.revisionStep ?? 0;
  const late = ts.revisionDue && ts.revisionDue < ymd();

  return (
    <Card className="md:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[12px] text-muted">
            Phase {phaseOfTopic(id)?.num} · review #{step + 1} · interval {SR_INTERVALS[step]}d
          </div>
          <Link href={`/curriculum/${id}`} className="serif text-[1.35rem] font-medium hover:text-accent-ink">
            {topic.title}
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {late && <Badge tone="rose">Overdue since {fmtDate(ts.revisionDue!)}</Badge>}
          <Input type="date" value={ts.revisionDue} onChange={(e) => e.target.value && setTopic(id, { revisionDue: e.target.value })} className="!w-40" aria-label="Change revision date" />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">
            <Brain className="h-3.5 w-3.5 text-accent" /> Self-test
          </div>
          <ol className="list-decimal space-y-1.5 pl-5 text-[14px]">
            {topic.selfTest.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
          <div className="mt-3">
            <Reveal label="Show reference summary">
              <div className="rounded-lg bg-paper-2/70 p-3 text-[13.5px] leading-relaxed">
                <p className="mb-2">{topic.what}</p>
                <p className="text-muted">{topic.criteria}</p>
              </div>
            </Reveal>
          </div>
        </div>
        <div>
          <div className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">Explain from memory</div>
          <Textarea
            rows={5}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSaved(false);
            }}
            placeholder={topic.explain}
          />
          <div className="mt-2 flex items-center gap-3">
            <Button
              disabled={text.trim().length < 10}
              onClick={() => {
                addRecall(id, text.trim());
                setText("");
                setSaved(true);
              }}
            >
              Save explanation
            </Button>
            {saved && <span className="text-[12px] text-sage">Saved.</span>}
            {ts.recall?.length ? <span className="text-[12px] text-muted">{ts.recall.length} saved explanation(s)</span> : null}
          </div>
          {ts.recall?.[0] && (
            <Reveal label="Show your last explanation">
              <p className="rounded-lg bg-paper-2/70 p-3 text-[13px] whitespace-pre-wrap">
                <span className="text-muted">{fmtDate(ts.recall[0].date)}: </span>
                {ts.recall[0].text}
              </p>
            </Reveal>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <span className="mr-2 text-[13px] text-muted">How well did you recall it?</span>
        {[
          [1, "Blank"],
          [2, "Shaky"],
          [3, "Partly"],
          [4, "Good"],
          [5, "Perfect"],
        ].map(([n, l]) => (
          <Button key={n} variant={Number(n) >= 4 ? "primary" : "secondary"} onClick={() => review(id, Number(n))}>
            {n} · {l}
          </Button>
        ))}
      </div>
    </Card>
  );
}

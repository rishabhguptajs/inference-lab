"use client";

import { AlertTriangle, ExternalLink, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ROLES, SKILLS } from "@/data/career";
import { topicById } from "@/data/curriculum";
import { INTERVIEW } from "@/data/interview";
import { PROJECTS, projectById } from "@/data/projects";
import { Badge, Button, Card, Chip, DifficultyBadge, Empty, Field, Input, Modal, PageHeader, ProgressBar, Reveal, SectionTitle, Select, Tabs, Textarea, cx } from "@/components/ui";
import { independenceScore, topicProgress } from "@/lib/progress";
import { useStore } from "@/lib/store";
import type { Application, InterviewLog, Writeup } from "@/lib/types";
import { fmtDate, uid, ymd } from "@/lib/dates";

type Tab = "readiness" | "skills" | "portfolio" | "interview" | "applications";

export default function CareerPage() {
  const [tab, setTab] = useState<Tab>("readiness");
  return (
    <div>
      <PageHeader
        eyebrow="Career readiness"
        title="Evidence, not completion"
        description="Readiness here is computed from finished topics and projects with a repository attached. Finishing the curriculum does not make you job-ready by itself; shipped work, clear write-ups and interview practice do."
      />
      <Tabs
        className="mb-6 w-fit"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "readiness", label: "Target roles" },
          { id: "skills", label: "Technical skills" },
          { id: "portfolio", label: "Portfolio" },
          { id: "interview", label: "Interview prep" },
          { id: "applications", label: "Applications" },
        ]}
      />
      {tab === "readiness" && <Readiness />}
      {tab === "skills" && <Skills />}
      {tab === "portfolio" && <Portfolio />}
      {tab === "interview" && <InterviewBank />}
      {tab === "applications" && <Applications />}
    </div>
  );
}

function useEvidence() {
  const state = useStore();
  return useMemo(() => {
    const topicDone = (id: string) => {
      const t = topicById(id);
      return t ? topicProgress(state, t).status === "completed" : false;
    };
    const projectDone = (id: string) => state.projects[id]?.status === "completed" && /^https?:\/\//.test(state.projects[id]?.repo ?? "");
    return { topicDone, projectDone, state };
  }, [state]);
}

function Readiness() {
  const { topicDone, projectDone, state } = useEvidence();
  const indep = independenceScore(state.exercises);
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-xl border border-ochre/30 bg-ochre-soft/50 px-4 py-3 text-[13.5px] text-ink-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ochre" />
        <div>
          These scores measure evidence you have produced. Real readiness also needs interview practice, public write-ups and, for most infrastructure roles, experience with Linux, containers, GPUs and C++ — areas to add after this curriculum.
          {indep.score !== null && indep.score < 70 && (
            <> Your independent coding score is {indep.score}; aim for 70+ before applying to engineering roles.</>
          )}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {ROLES.map((r) => {
          const tDone = r.topics.filter(topicDone);
          const pDone = r.projects.filter(projectDone);
          const score = (tDone.length / r.topics.length) * 0.5 + (pDone.length / r.projects.length) * 0.5;
          const gaps = [
            ...r.topics.filter((t) => !topicDone(t)).map((t) => ({ label: topicById(t)?.title ?? t, href: `/curriculum/${t}`, kind: "Topic" })),
            ...r.projects.filter((p) => !projectDone(p)).map((p) => ({ label: projectById(p)?.title ?? p, href: `/projects?p=${p}`, kind: "Project" })),
          ];
          return (
            <Card key={r.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="serif text-[1.25rem] font-medium">{r.title}</div>
                  <p className="mt-1 text-[13px] text-muted">{r.summary}</p>
                </div>
                <div className="text-right">
                  <div className="serif tabular text-[1.7rem] leading-none">{Math.round(score * 100)}%</div>
                  <div className="text-[11px] text-muted">evidence</div>
                </div>
              </div>
              <ProgressBar value={score} className="mt-4" height={4} />
              <div className="mt-3 flex gap-4 text-[12px] text-muted tabular">
                <span>
                  Topics {tDone.length}/{r.topics.length}
                </span>
                <span>
                  Projects with repo {pDone.length}/{r.projects.length}
                </span>
              </div>
              <div className="mt-4">
                <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-ink-2">What employers look for</div>
                <ul className="list-disc space-y-0.5 pl-5 text-[13px] text-ink-2">
                  {r.signals.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              {gaps.length > 0 && (
                <div className="mt-4">
                  <Reveal label={`Show ${gaps.length} remaining gap${gaps.length > 1 ? "s" : ""}`}>
                    <div className="flex flex-wrap gap-1.5">
                      {gaps.map((g) => (
                        <Link key={g.href} href={g.href} className="rounded-md bg-paper-2 px-2 py-0.5 text-[12px] hover:bg-line">
                          <span className="text-muted">{g.kind}:</span> {g.label}
                        </Link>
                      ))}
                    </div>
                  </Reveal>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Skills() {
  const { topicDone, state } = useEvidence();
  return (
    <Card pad={false}>
      <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-line px-5 py-3 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted md:grid-cols-[1.2fr_1fr_1fr]">
        <span>Skill</span>
        <span className="hidden md:block">Evidence (topics completed)</span>
        <span>Self-assessment</span>
      </div>
      {SKILLS.map((s, i) => {
        const done = s.topics.filter(topicDone).length;
        const ev = done / s.topics.length;
        const self = state.skills[s.id] ?? 0;
        const over = self / 4 - ev > 0.4;
        return (
          <div key={s.id} className={cx("grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5 md:grid-cols-[1.2fr_1fr_1fr]", i > 0 && "border-t border-line")}>
            <div>
              <div className="text-[14px] font-medium">{s.label}</div>
              {over && <div className="text-[11.5px] text-ochre">Self-rating is well ahead of evidence — build something to prove it.</div>}
            </div>
            <div className="hidden items-center gap-3 md:flex">
              <ProgressBar value={ev} height={4} tone="sage" />
              <span className="w-10 shrink-0 text-[12px] text-muted tabular">
                {done}/{s.topics.length}
              </span>
            </div>
            <div className="flex gap-1">
              {["None", "Aware", "Can use", "Can build", "Can teach"].map((l, lv) => (
                <button
                  key={l}
                  type="button"
                  title={l}
                  onClick={() => state.setSkill(s.id, lv)}
                  className={cx("rounded-md border px-1.5 py-1 text-[11px] transition-colors", self === lv ? "border-ink bg-ink text-paper" : "border-line-2 text-muted hover:border-faint")}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </Card>
  );
}

function Portfolio() {
  const state = useStore();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Writeup>({ id: "", title: "", url: "", date: ymd(), status: "draft" });
  const repos = PROJECTS.filter((p) => state.projects[p.id]?.repo);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle>GitHub repositories</SectionTitle>
        {repos.length ? (
          repos.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 border-t border-line py-2.5 first:border-0">
              <div className="min-w-0">
                <div className="text-[14px]">{p.title}</div>
                <a href={state.projects[p.id].repo} target="_blank" rel="noreferrer" className="block truncate text-[12px] text-accent-ink">
                  {state.projects[p.id].repo}
                </a>
              </div>
              <Badge tone={state.projects[p.id].status === "completed" ? "sage" : "ochre"}>{state.projects[p.id].status === "completed" ? "Complete" : "In progress"}</Badge>
            </div>
          ))
        ) : (
          <Empty title="No repositories yet">Add a GitHub URL to a project and it appears here.</Empty>
        )}
      </Card>
      <Card>
        <SectionTitle
          action={
            <Button
              variant="ghost"
              onClick={() => {
                setDraft({ id: uid(), title: "", url: "", date: ymd(), status: "draft" });
                setOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          }
        >
          Technical write-ups
        </SectionTitle>
        {state.writeups.length ? (
          state.writeups.map((w) => (
            <div key={w.id} className="flex items-center justify-between gap-3 border-t border-line py-2.5 first:border-0">
              <button
                type="button"
                className="min-w-0 text-left"
                onClick={() => {
                  setDraft(w);
                  setOpen(true);
                }}
              >
                <div className="truncate text-[14px]">{w.title}</div>
                <div className="text-[12px] text-muted">{fmtDate(w.date, { day: "numeric", month: "short", year: "numeric" })}</div>
              </button>
              <div className="flex items-center gap-2">
                <Badge tone={w.status === "published" ? "sage" : "outline"}>{w.status === "published" ? "Published" : "Draft"}</Badge>
                {w.url && (
                  <a href={w.url} target="_blank" rel="noreferrer" aria-label="Open write-up">
                    <ExternalLink className="h-3.5 w-3.5 text-muted" />
                  </a>
                )}
              </div>
            </div>
          ))
        ) : (
          <Empty title="No write-ups yet">Aim for one public write-up per completed phase from Phase 4 onwards.</Empty>
        )}
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="Write-up">
        <div className="space-y-3">
          <Field label="Title">
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </Field>
          <Field label="URL">
            <Input value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <Input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
            </Field>
            <Field label="Status">
              <Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Writeup["status"] })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>
          </div>
          <div className="flex gap-2">
            <Button
              variant="primary"
              disabled={!draft.title.trim()}
              onClick={() => {
                state.saveWriteup(draft);
                setOpen(false);
              }}
            >
              Save
            </Button>
            {state.writeups.some((w) => w.id === draft.id) && (
              <Button
                variant="danger"
                onClick={() => {
                  state.deleteWriteup(draft.id);
                  setOpen(false);
                }}
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function InterviewBank() {
  const conf = useStore((s) => s.questionConfidence);
  const setConf = useStore((s) => s.setQuestionConfidence);
  const topics = Array.from(new Set(INTERVIEW.map((q) => q.topic)));
  const [topic, setTopic] = useState<string>("all");
  const list = INTERVIEW.filter((q) => topic === "all" || q.topic === topic);
  const rated = INTERVIEW.filter((q) => conf[q.id]);
  const strong = INTERVIEW.filter((q) => conf[q.id] === 3).length;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Chip active={topic === "all"} onClick={() => setTopic("all")}>
            All ({INTERVIEW.length})
          </Chip>
          {topics.map((t) => (
            <Chip key={t} active={topic === t} onClick={() => setTopic(t)}>
              {t}
            </Chip>
          ))}
        </div>
        <div className="text-[12.5px] text-muted tabular">
          {rated.length} practised · {strong} confident
        </div>
      </div>
      <p className="mb-4 text-[13px] text-muted">Answer out loud or on paper before revealing the key points. Then rate yourself honestly.</p>
      <div className="space-y-3">
        {list.map((q) => (
          <Card key={q.id} className="!p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2 text-[11.5px] text-muted">
                  {q.topic} <DifficultyBadge d={q.level} />
                </div>
                <div className="text-[14.5px] font-medium">{q.q}</div>
              </div>
              <div className="flex gap-1">
                {[
                  [1, "Weak"],
                  [2, "OK"],
                  [3, "Strong"],
                ].map(([n, l]) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setConf(q.id, Number(n))}
                    className={cx(
                      "rounded-md border px-2 py-1 text-[11.5px]",
                      conf[q.id] === n ? (n === 3 ? "border-sage bg-sage text-white" : n === 2 ? "border-ochre bg-ochre text-white" : "border-rose bg-rose text-white") : "border-line-2 text-muted hover:border-faint",
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2">
              <Reveal label="Show key points">
                <ul className="list-disc space-y-1 rounded-lg bg-paper-2/60 py-2.5 pr-3 pl-8 text-[13.5px]">
                  {q.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

const APP_STATUS: Application["status"][] = ["applied", "screen", "interview", "offer", "rejected", "withdrawn"];

function Applications() {
  const state = useStore();
  const [app, setApp] = useState<Application | null>(null);
  const [log, setLog] = useState<InterviewLog | null>(null);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle
          action={
            <Button variant="ghost" onClick={() => setApp({ id: uid(), company: "", role: "", date: ymd(), status: "applied", link: "", notes: "" })}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          }
        >
          Job applications
        </SectionTitle>
        {state.applications.length ? (
          state.applications.map((a) => (
            <button key={a.id} type="button" onClick={() => setApp(a)} className="flex w-full items-center justify-between gap-3 border-t border-line py-2.5 text-left first:border-0">
              <div className="min-w-0">
                <div className="truncate text-[14px]">
                  {a.role || "Role"} · {a.company || "Company"}
                </div>
                <div className="text-[12px] text-muted">{fmtDate(a.date, { day: "numeric", month: "short", year: "numeric" })}</div>
              </div>
              <Badge tone={a.status === "offer" ? "sage" : a.status === "rejected" || a.status === "withdrawn" ? "outline" : "ochre"}>{a.status}</Badge>
            </button>
          ))
        ) : (
          <Empty title="No applications yet">Start applying once at least two projects in a role&apos;s list are complete with repositories.</Empty>
        )}
      </Card>
      <Card>
        <SectionTitle
          action={
            <Button variant="ghost" onClick={() => setLog({ id: uid(), date: ymd(), company: "", stage: "", feedback: "", gaps: "" })}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          }
        >
          Interview feedback
        </SectionTitle>
        {state.interviewLogs.length ? (
          state.interviewLogs.map((l) => (
            <button key={l.id} type="button" onClick={() => setLog(l)} className="block w-full border-t border-line py-2.5 text-left first:border-0">
              <div className="text-[14px]">
                {l.company || "Company"} · {l.stage || "Stage"}
              </div>
              <div className="truncate text-[12px] text-muted">{l.gaps || l.feedback || "No notes"}</div>
            </button>
          ))
        ) : (
          <Empty title="No interview notes yet">Record what you were asked and where you struggled. Gaps feed back into revision.</Empty>
        )}
      </Card>

      <Modal open={!!app} onClose={() => setApp(null)} title="Application">
        {app && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Company">
                <Input value={app.company} onChange={(e) => setApp({ ...app, company: e.target.value })} />
              </Field>
              <Field label="Role">
                <Input value={app.role} onChange={(e) => setApp({ ...app, role: e.target.value })} />
              </Field>
              <Field label="Date">
                <Input type="date" value={app.date} onChange={(e) => setApp({ ...app, date: e.target.value })} />
              </Field>
              <Field label="Status">
                <Select value={app.status} onChange={(e) => setApp({ ...app, status: e.target.value as Application["status"] })}>
                  {APP_STATUS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Job posting link">
              <Input value={app.link} onChange={(e) => setApp({ ...app, link: e.target.value })} />
            </Field>
            <Field label="Notes">
              <Textarea rows={3} value={app.notes} onChange={(e) => setApp({ ...app, notes: e.target.value })} />
            </Field>
            <div className="flex gap-2">
              <Button
                variant="primary"
                onClick={() => {
                  state.saveApplication(app);
                  setApp(null);
                }}
              >
                Save
              </Button>
              {state.applications.some((a) => a.id === app.id) && (
                <Button
                  variant="danger"
                  onClick={() => {
                    state.deleteApplication(app.id);
                    setApp(null);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
      <Modal open={!!log} onClose={() => setLog(null)} title="Interview feedback">
        {log && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <Field label="Company">
                <Input value={log.company} onChange={(e) => setLog({ ...log, company: e.target.value })} />
              </Field>
              <Field label="Stage">
                <Input value={log.stage} onChange={(e) => setLog({ ...log, stage: e.target.value })} placeholder="Tech screen" />
              </Field>
              <Field label="Date">
                <Input type="date" value={log.date} onChange={(e) => setLog({ ...log, date: e.target.value })} />
              </Field>
            </div>
            <Field label="Questions asked & feedback received">
              <Textarea rows={4} value={log.feedback} onChange={(e) => setLog({ ...log, feedback: e.target.value })} />
            </Field>
            <Field label="Gaps to work on">
              <Textarea rows={3} value={log.gaps} onChange={(e) => setLog({ ...log, gaps: e.target.value })} />
            </Field>
            <div className="flex gap-2">
              <Button
                variant="primary"
                onClick={() => {
                  state.saveInterviewLog(log);
                  setLog(null);
                }}
              >
                Save
              </Button>
              {state.interviewLogs.some((l) => l.id === log.id) && (
                <Button
                  variant="danger"
                  onClick={() => {
                    state.deleteInterviewLog(log.id);
                    setLog(null);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

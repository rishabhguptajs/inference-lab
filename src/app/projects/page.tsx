"use client";

import { ExternalLink, FolderKanban } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { topicById } from "@/data/curriculum";
import { PROJECTS, projectById } from "@/data/projects";
import { Badge, Card, Checkbox, Chip, Drawer, Field, Input, PageHeader, ProgressBar, SectionTitle, StatusBadge, StatusSelect, Textarea } from "@/components/ui";
import { topicProgress } from "@/lib/progress";
import { defaultProject, useStore } from "@/lib/store";
import type { ProjectState, Status } from "@/lib/types";
import { fmtDate } from "@/lib/dates";

export default function ProjectsPage() {
  return (
    <Suspense>
      <Projects />
    </Suspense>
  );
}

function Projects() {
  const projects = useStore((s) => s.projects);
  const params = useSearchParams();
  const router = useRouter();
  const [filter, setFilter] = useState<Status | "all">("all");
  const openId = params.get("p");
  const done = PROJECTS.filter((p) => projects[p.id]?.status === "completed").length;
  const list = PROJECTS.filter((p) => filter === "all" || (projects[p.id]?.status ?? "not_started") === filter);

  return (
    <div>
      <PageHeader
        eyebrow="Project tracker"
        title="Projects"
        description="Eighteen projects that turn study into evidence. A project only counts as complete when it has a repository, a README and a written reflection."
        actions={
          <div className="text-right">
            <div className="serif tabular text-[1.8rem] leading-none">
              {done}
              <span className="text-[1rem] text-muted"> / {PROJECTS.length}</span>
            </div>
            <div className="text-[12px] text-muted">completed</div>
          </div>
        }
      />
      <div className="mb-5 flex flex-wrap gap-1.5">
        {(["all", "not_started", "in_progress", "completed"] as const).map((s) => (
          <Chip key={s} active={filter === s} onClick={() => setFilter(s)}>
            {s === "all" ? "All" : s === "not_started" ? "Not started" : s === "in_progress" ? "In progress" : "Completed"}
          </Chip>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => {
          const st = projects[p.id] ?? defaultProject();
          const checked = p.checklist.filter((_, i) => st.checks[i]).length;
          return (
            <button key={p.id} type="button" className="text-left" onClick={() => router.push(`/projects?p=${p.id}`, { scroll: false })}>
              <Card className="flex h-full flex-col transition-colors hover:border-line-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="serif text-[1.6rem] leading-none text-faint tabular">{String(p.num).padStart(2, "0")}</div>
                  <StatusBadge s={st.status} />
                </div>
                <div className="mt-3 text-[15.5px] font-medium">{p.title}</div>
                <p className="mt-1.5 line-clamp-3 flex-1 text-[13px] leading-relaxed text-muted">{p.objective}</p>
                <div className="mt-4 flex items-center gap-3">
                  <ProgressBar value={checked / p.checklist.length} height={4} tone={st.status === "completed" ? "sage" : "accent"} />
                  <span className="shrink-0 text-[12px] text-muted tabular">
                    {checked}/{p.checklist.length}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  <Badge tone="outline">Phase {p.phase}</Badge>
                  {p.skills.slice(0, 2).map((s) => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>
              </Card>
            </button>
          );
        })}
      </div>
      <ProjectDrawer id={openId} onClose={() => router.push("/projects", { scroll: false })} />
    </div>
  );
}

function ProjectDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const p = id ? projectById(id) : undefined;
  const state = useStore();
  const st = (p && state.projects[p.id]) || defaultProject();
  if (!p) return null;
  const commit = (patch: Partial<ProjectState>) => state.setProject(p.id, patch);
  const checked = p.checklist.filter((_, i) => st.checks[i]).length;
  const evidenceLinks = st.evidence.split(/\s+/).filter((x) => /^https?:\/\//.test(x));

  return (
    <Drawer
      open
      onClose={onClose}
      wide
      title={
        <div>
          <div className="text-[11.5px] text-muted">
            Project {p.num} · Phase {p.phase}
          </div>
          <div className="serif truncate text-[1.35rem] font-medium">{p.title}</div>
        </div>
      }
    >
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <StatusSelect value={st.status} onChange={(s) => commit({ status: s })} />
        {st.completedAt && <span className="text-[12px] text-muted">Completed {fmtDate(st.completedAt, { day: "numeric", month: "short", year: "numeric" })}</span>}
      </div>
      <SectionTitle>Objective</SectionTitle>
      <p className="mb-6 text-[14.5px] leading-relaxed">{p.objective}</p>

      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <div>
          <SectionTitle>Skills developed</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {p.skills.map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
        </div>
        <div>
          <SectionTitle>Prerequisites</SectionTitle>
          <div className="space-y-1.5">
            {p.prereqs.map((tid) => {
              const t = topicById(tid);
              if (!t) return null;
              return (
                <Link key={tid} href={`/curriculum/${tid}`} className="flex items-center justify-between gap-2 text-[13px] hover:text-accent-ink">
                  <span className="truncate">{t.title}</span>
                  <StatusBadge s={topicProgress(state, t).status} />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <SectionTitle
        action={
          <span className="text-[12px] text-muted tabular">
            {checked}/{p.checklist.length}
          </span>
        }
      >
        Implementation checklist
      </SectionTitle>
      <div className="mb-6 space-y-1.5">
        {p.checklist.map((c, i) => (
          <Checkbox key={i} checked={!!st.checks[i]} onChange={() => state.toggleProjectCheck(p.id, i)} label={c} />
        ))}
      </div>

      <div className="space-y-4">
        <Field label="GitHub repository URL">
          <div className="flex gap-2">
            <Input value={st.repo} onChange={(e) => commit({ repo: e.target.value })} placeholder="https://github.com/you/project" />
            {/^https?:\/\//.test(st.repo) && (
              <a href={st.repo} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-lg border border-line-2 px-3 text-muted hover:text-ink" aria-label="Open repository">
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </Field>
        <Field label="Screenshots or evidence" hint="Paste links to screenshots, benchmark reports, demo videos or blog posts (space or newline separated). Links stay in your browser; images are not uploaded.">
          <Textarea rows={2} value={st.evidence} onChange={(e) => commit({ evidence: e.target.value })} />
        </Field>
        {evidenceLinks.length > 0 && (
          <div className="-mt-2 flex flex-wrap gap-2">
            {evidenceLinks.map((l) => (
              <a key={l} href={l} target="_blank" rel="noreferrer" className="max-w-[260px] truncate rounded-md bg-paper-2 px-2 py-0.5 text-[12px] text-accent-ink">
                {l}
              </a>
            ))}
          </div>
        )}
        <Field label="Notes">
          <Textarea rows={3} value={st.notes} onChange={(e) => commit({ notes: e.target.value })} />
        </Field>
        <Field label="What I learned">
          <Textarea rows={3} value={st.learned} onChange={(e) => commit({ learned: e.target.value })} />
        </Field>
        <Field label="Problems encountered">
          <Textarea rows={3} value={st.problems} onChange={(e) => commit({ problems: e.target.value })} />
        </Field>
      </div>
      {st.status !== "completed" && checked === p.checklist.length && (
        <div className="mt-6 rounded-lg bg-sage-soft p-3 text-[13px] text-sage">
          Checklist complete. Add the repo link and reflection, then set the status to Completed.
        </div>
      )}
      {!p && <FolderKanban />}
    </Drawer>
  );
}

"use client";

import { Eye, NotebookPen, PenLine, Plus, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { ALL_TOPICS, phaseOfTopic, topicById } from "@/data/curriculum";
import { Markdown } from "@/components/Markdown";
import { Badge, Button, Card, Chip, Empty, Input, Modal, PageHeader, Select, Textarea, cx } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Note, NoteTemplate } from "@/lib/types";
import { fmtDate, uid } from "@/lib/dates";

const TEMPLATES: Record<NoteTemplate, { label: string; category: string; body: string; hint: string }> = {
  blank: { label: "Blank note", category: "General", body: "", hint: "Anything" },
  concept: {
    label: "Concept note",
    category: "Concept",
    hint: "Understand one idea deeply",
    body: "## What is it?\n\n\n## Why does it exist?\n\n\n## How does it work?\n\n\n## Where is it used?\n\n\n## What did I not understand?\n\n",
  },
  paper: {
    label: "Paper note",
    category: "Paper",
    hint: "Summarise a research paper",
    body: "## Problem\n\n\n## Method\n\n\n## Results\n\n\n## Limitations\n\n\n## My interpretation\n\n",
  },
  debugging: {
    label: "Debugging note",
    category: "Debugging",
    hint: "Turn a bug into a lesson",
    body: "## What broke?\n\n\n## Why did it break?\n\n\n## How did I identify the problem?\n\n\n## What fixed it?\n\n\n## How can I prevent it?\n\n",
  },
  experiment: {
    label: "Experiment note",
    category: "Experiment",
    hint: "Record a benchmark or ablation",
    body: "## Hypothesis\n\n\n## Setup\n\n\n## Variables\n\n\n## Results\n\n\n## Conclusion\n\n",
  },
};

const CATEGORIES = ["General", "Concept", "Paper", "Debugging", "Experiment", "Career"];

export default function NotesPage() {
  return (
    <Suspense>
      <Notes />
    </Suspense>
  );
}

function Notes() {
  const notes = useStore((s) => s.notes);
  const saveNote = useStore((s) => s.saveNote);
  const params = useSearchParams();
  const router = useRouter();
  const openId = params.get("n");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [tag, setTag] = useState<string | null>(null);
  const [und, setUnd] = useState<"all" | "understood" | "revise">("all");
  const [newOpen, setNewOpen] = useState(false);

  const allTags = useMemo(() => Array.from(new Set(notes.flatMap((n) => n.tags))).sort(), [notes]);
  const list = useMemo(
    () =>
      notes
        .filter(
          (n) =>
            (cat === "all" || n.category === cat) &&
            (!tag || n.tags.includes(tag)) &&
            (und === "all" || n.understanding === und) &&
            (!q.trim() || `${n.title} ${n.body} ${n.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())),
        )
        .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)),
    [notes, cat, tag, und, q],
  );
  const current = notes.find((n) => n.id === openId);

  const create = (template: NoteTemplate) => {
    const now = new Date().toISOString();
    const id = uid();
    saveNote({ id, title: "", body: TEMPLATES[template].body, category: TEMPLATES[template].category, tags: [], topicIds: [], template, createdAt: now, updatedAt: now });
    setNewOpen(false);
    router.push(`/notes?n=${id}`, { scroll: false });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Knowledge base"
        title="Notes"
        description="Concept, paper, debugging and experiment notes, linked to curriculum topics. Writing is how you find out what you don’t understand yet."
        actions={
          <Button variant="primary" onClick={() => setNewOpen(true)}>
            <Plus className="h-4 w-4" /> New note
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes" className="pl-9" />
          </div>
          <div className="flex gap-2">
            <Select value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <Select value={und} onChange={(e) => setUnd(e.target.value as typeof und)}>
              <option value="all">Any understanding</option>
              <option value="understood">Understood</option>
              <option value="revise">Needs revision</option>
            </Select>
          </div>
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((t) => (
                <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                  #{t}
                </Chip>
              ))}
            </div>
          )}
          <div className="space-y-2">
            {list.length === 0 && (
              <Empty icon={<NotebookPen className="h-5 w-5" />} title={notes.length ? "No matching notes" : "No notes yet"}>
                {notes.length ? "Try clearing filters." : "Create one from a template, or save a daily written explanation."}
              </Empty>
            )}
            {list.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => router.push(`/notes?n=${n.id}`, { scroll: false })}
                className={cx("block w-full rounded-lg border px-3.5 py-3 text-left transition-colors", n.id === openId ? "border-accent/50 bg-card" : "border-line bg-card/60 hover:border-line-2")}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-[14px] font-medium">{n.title || "Untitled"}</div>
                  {n.understanding && <Badge tone={n.understanding === "understood" ? "sage" : "ochre"}>{n.understanding === "understood" ? "Understood" : "Revise"}</Badge>}
                </div>
                <div className="mt-0.5 line-clamp-1 text-[12.5px] text-muted">{n.body.replace(/[#*`]/g, "").slice(0, 120) || "Empty"}</div>
                <div className="mt-1.5 text-[11.5px] text-faint">
                  {n.category} · {fmtDate(n.updatedAt.slice(0, 10))}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>{current ? <NoteEditor key={current.id} note={current} onDeleted={() => router.push("/notes")} /> : <Empty icon={<PenLine className="h-5 w-5" />} title="Select or create a note" />}</div>
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="New note">
        <div className="grid gap-2">
          {(Object.keys(TEMPLATES) as NoteTemplate[]).map((t) => (
            <button key={t} type="button" onClick={() => create(t)} className="rounded-lg border border-line bg-card px-4 py-3 text-left hover:border-accent/50">
              <div className="text-[14px] font-medium">{TEMPLATES[t].label}</div>
              <div className="text-[12.5px] text-muted">{TEMPLATES[t].hint}</div>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}

function NoteEditor({ note, onDeleted }: { note: Note; onDeleted: () => void }) {
  const saveNote = useStore((s) => s.saveNote);
  const deleteNote = useStore((s) => s.deleteNote);
  const [preview, setPreview] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [topicSel, setTopicSel] = useState("");
  const [confirm, setConfirm] = useState(false);
  const update = (patch: Partial<Note>) => saveNote({ ...note, ...patch, updatedAt: new Date().toISOString() });

  return (
    <Card className="md:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Select value={note.category} onChange={(e) => update({ category: e.target.value })} className="w-auto">
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
          <Select value={note.understanding ?? ""} onChange={(e) => update({ understanding: (e.target.value || undefined) as Note["understanding"] })} className="w-auto">
            <option value="">No status</option>
            <option value="understood">Understood</option>
            <option value="revise">Needs revision</option>
          </Select>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" onClick={() => setPreview((p) => !p)}>
            {preview ? <PenLine className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {preview ? "Edit" : "Preview"}
          </Button>
          {confirm ? (
            <>
              <Button
                variant="danger"
                onClick={() => {
                  deleteNote(note.id);
                  onDeleted();
                }}
              >
                Confirm delete
              </Button>
              <Button variant="ghost" onClick={() => setConfirm(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="ghost" onClick={() => setConfirm(true)} aria-label="Delete note">
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      <input
        value={note.title}
        onChange={(e) => update({ title: e.target.value })}
        placeholder="Note title"
        className="serif mb-4 w-full bg-transparent text-[1.8rem] font-medium outline-none placeholder:text-faint"
      />
      {preview ? (
        <div className="min-h-[320px]">
          <Markdown source={note.body || "_Empty note_"} />
        </div>
      ) : (
        <Textarea value={note.body} onChange={(e) => update({ body: e.target.value })} rows={18} className="font-mono text-[13px]" placeholder="Write in Markdown: ## headings, - bullets, ```code```" />
      )}

      <div className="mt-6 grid gap-6 border-t border-line pt-5 md:grid-cols-2">
        <div>
          <div className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">Tags</div>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {note.tags.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 rounded-md bg-paper-2 px-2 py-0.5 text-[12px]">
                #{t}
                <button type="button" onClick={() => update({ tags: note.tags.filter((x) => x !== t) })} aria-label={`Remove tag ${t}`}>
                  <X className="h-3 w-3 text-muted" />
                </button>
              </span>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const t = tagInput.trim().toLowerCase().replace(/^#/, "").replace(/\s+/g, "-");
              if (t && !note.tags.includes(t)) update({ tags: [...note.tags, t] });
              setTagInput("");
            }}
          >
            <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="Add tag and press Enter" />
          </form>
        </div>
        <div>
          <div className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">Linked curriculum topics</div>
          <div className="mb-2 space-y-1">
            {note.topicIds.map((id) => {
              const t = topicById(id);
              return t ? (
                <div key={id} className="flex items-center justify-between gap-2 text-[13px]">
                  <Link href={`/curriculum/${id}`} className="truncate text-accent-ink hover:underline">
                    {t.title}
                  </Link>
                  <button type="button" onClick={() => update({ topicIds: note.topicIds.filter((x) => x !== id) })} aria-label="Unlink topic">
                    <X className="h-3.5 w-3.5 text-muted" />
                  </button>
                </div>
              ) : null;
            })}
          </div>
          <Select
            value={topicSel}
            onChange={(e) => {
              const v = e.target.value;
              if (v && !note.topicIds.includes(v)) update({ topicIds: [...note.topicIds, v] });
              setTopicSel("");
            }}
          >
            <option value="">Link a topic…</option>
            {ALL_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                P{phaseOfTopic(t.id)?.num} · {t.title}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="mt-4 text-[11.5px] text-faint">
        Created {fmtDate(note.createdAt.slice(0, 10), { day: "numeric", month: "short", year: "numeric" })} · saved automatically
      </div>
    </Card>
  );
}

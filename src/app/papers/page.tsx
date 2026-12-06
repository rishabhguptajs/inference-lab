"use client";

import { FileText, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PAPERS } from "@/data/papers";
import { Badge, Button, Card, Chip, Drawer, Empty, ExtLink, Field, Input, Modal, PageHeader, Select, Textarea, cx } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { PaperState } from "@/lib/types";
import { uid } from "@/lib/dates";

type PStatus = PaperState["status"];
const STATUS: Record<PStatus, [string, "outline" | "ochre" | "sage" | "accent"]> = {
  to_read: ["To read", "outline"],
  reading: ["Reading", "ochre"],
  read: ["Read", "sage"],
  reproduced: ["Reproduced", "accent"],
};

const emptyPaper = (p: Partial<PaperState>): PaperState => ({
  id: uid(),
  title: "",
  authors: "",
  date: "",
  url: "",
  status: "to_read",
  problem: "",
  contribution: "",
  methodology: "",
  results: "",
  understood: "",
  reproduced: "",
  questions: "",
  ...p,
});

export default function PapersPage() {
  const papers = useStore((s) => s.papers);
  const addPaper = useStore((s) => s.addPaper);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<PStatus | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ title: "", authors: "", date: "", url: "" });

  // seeded papers merged with user state; custom papers come from state only
  const all = useMemo(() => {
    const seeded = PAPERS.map((p) => ({ ...emptyPaper({}), ...p, ...(papers[p.id] ?? {}), id: p.id, why: p.why, phase: p.phase, seeded: true }));
    const custom = Object.values(papers)
      .filter((p) => p.custom)
      .map((p) => ({ ...p, why: "", phase: -1, seeded: false }));
    return [...seeded, ...custom];
  }, [papers]);

  const list = all.filter(
    (p) => (status === "all" || p.status === status) && (!q.trim() || `${p.title} ${p.authors} ${p.why}`.toLowerCase().includes(q.toLowerCase())),
  );
  const counts = all.reduce((m, p) => ({ ...m, [p.status]: (m[p.status] ?? 0) + 1 }), {} as Record<string, number>);
  const current = all.find((p) => p.id === openId);

  return (
    <div>
      <PageHeader
        eyebrow="Research"
        title="Paper-reading tracker"
        description="Foundational papers for SLMs and efficient inference, with links to their arXiv pages. Read the abstract and figures first; reproduce one result before moving on."
        actions={
          <Button variant="primary" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" /> Add paper
          </Button>
        }
      />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {(Object.keys(STATUS) as PStatus[]).map((s) => (
          <Card key={s} className="!p-4">
            <div className="text-[12px] text-muted">{STATUS[s][0]}</div>
            <div className="serif tabular text-[1.6rem]">{counts[s] ?? 0}</div>
          </Card>
        ))}
      </div>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, author or topic" className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip active={status === "all"} onClick={() => setStatus("all")}>
            All
          </Chip>
          {(Object.keys(STATUS) as PStatus[]).map((s) => (
            <Chip key={s} active={status === s} onClick={() => setStatus(s)}>
              {STATUS[s][0]}
            </Chip>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <Empty icon={<FileText className="h-5 w-5" />} title="No papers match" />
      ) : (
        <Card pad={false}>
          {list.map((p, i) => (
            <button key={p.id} type="button" onClick={() => setOpenId(p.id)} className={cx("flex w-full flex-col gap-1 px-5 py-4 text-left hover:bg-paper-2/40 md:flex-row md:items-center md:gap-4", i > 0 && "border-t border-line")}>
              <div className="min-w-0 flex-1">
                <div className="text-[14.5px] font-medium">{p.title}</div>
                <div className="truncate text-[12.5px] text-muted">
                  {p.authors} · {p.date}
                </div>
                {p.why && <div className="mt-1 line-clamp-1 text-[12.5px] text-ink-2">{p.why}</div>}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {p.phase >= 0 && <Badge tone="outline">Phase {p.phase}</Badge>}
                <Badge tone={STATUS[p.status][1]}>{STATUS[p.status][0]}</Badge>
              </div>
            </button>
          ))}
        </Card>
      )}

      {current && <PaperDrawer paper={current} seeded={current.seeded} onClose={() => setOpenId(null)} />}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a paper">
        <div className="space-y-3">
          <Field label="Title">
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </Field>
          <Field label="Authors">
            <Input value={draft.authors} onChange={(e) => setDraft({ ...draft, authors: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Publication date">
              <Input value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} placeholder="2024-05" />
            </Field>
            <Field label="Link">
              <Input value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://arxiv.org/abs/…" />
            </Field>
          </div>
          <Button
            variant="primary"
            disabled={!draft.title.trim()}
            onClick={() => {
              const p = emptyPaper({ ...draft, custom: true });
              addPaper(p);
              setDraft({ title: "", authors: "", date: "", url: "" });
              setAdding(false);
              setOpenId(p.id);
            }}
          >
            Add paper
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function PaperDrawer({ paper, seeded, onClose }: { paper: PaperState & { why: string }; seeded: boolean; onClose: () => void }) {
  const setPaper = useStore((s) => s.setPaper);
  const addPaper = useStore((s) => s.addPaper);
  const papers = useStore((s) => s.papers);
  const deletePaper = useStore((s) => s.deletePaper);
  const update = (patch: Partial<PaperState>) => {
    if (seeded && !papers[paper.id]) {
      const { why: _why, ...base } = paper as PaperState & { why: string; phase?: number; seeded?: boolean };
      void _why;
      addPaper({ ...emptyPaper({}), ...base, ...patch, id: paper.id } as PaperState);
    } else setPaper(paper.id, patch);
  };
  const fields: [keyof PaperState, string][] = [
    ["problem", "Research problem"],
    ["contribution", "Core contribution"],
    ["methodology", "Methodology"],
    ["results", "Important results"],
    ["understood", "What I understood"],
    ["reproduced", "What I could reproduce"],
    ["questions", "Questions remaining"],
  ];
  return (
    <Drawer
      open
      onClose={onClose}
      wide
      title={
        <div>
          <div className="truncate text-[11.5px] text-muted">
            {paper.authors} · {paper.date}
          </div>
          <div className="serif truncate text-[1.25rem] font-medium">{paper.title}</div>
        </div>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Select value={paper.status} onChange={(e) => update({ status: e.target.value as PStatus })} className="w-auto">
          {(Object.keys(STATUS) as PStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS[s][0]}
            </option>
          ))}
        </Select>
        {paper.url && <ExtLink href={paper.url}>Open paper</ExtLink>}
        {!seeded && (
          <Button
            variant="ghost"
            className="ml-auto"
            onClick={() => {
              deletePaper(paper.id);
              onClose();
            }}
          >
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        )}
      </div>
      {paper.why && <p className="mb-5 rounded-lg bg-paper-2/70 p-3 text-[13.5px] leading-relaxed text-ink-2">{paper.why}</p>}
      {!seeded && (
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <Field label="Title">
            <Input value={paper.title} onChange={(e) => update({ title: e.target.value })} />
          </Field>
          <Field label="Authors">
            <Input value={paper.authors} onChange={(e) => update({ authors: e.target.value })} />
          </Field>
          <Field label="Publication date">
            <Input value={paper.date} onChange={(e) => update({ date: e.target.value })} />
          </Field>
          <Field label="Link">
            <Input value={paper.url} onChange={(e) => update({ url: e.target.value })} />
          </Field>
        </div>
      )}
      <div className="space-y-4">
        {fields.map(([k, label]) => (
          <Field key={k} label={label}>
            <Textarea rows={3} value={(paper[k] as string) ?? ""} onChange={(e) => update({ [k]: e.target.value } as Partial<PaperState>)} />
          </Field>
        ))}
      </div>
    </Drawer>
  );
}

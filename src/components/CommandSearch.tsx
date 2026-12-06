"use client";

import { BookMarked, Code2, FileText, FolderKanban, Library, NotebookPen, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_TOPICS, phaseOfTopic } from "@/data/curriculum";
import { EXERCISES } from "@/data/exercises";
import { PROJECTS } from "@/data/projects";
import { RESOURCES } from "@/data/resources";
import { useStore } from "@/lib/store";
import { cx } from "./ui";

interface Hit {
  kind: string;
  title: string;
  sub: string;
  href?: string;
  external?: string;
  icon: typeof Search;
}

export function CommandSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const notes = useStore((s) => s.notes);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const hits = useMemo<Hit[]>(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const terms = s.split(/\s+/);
    const match = (...fields: (string | undefined)[]) => {
      const hay = fields.join(" ").toLowerCase();
      return terms.every((t) => hay.includes(t));
    };
    const out: Hit[] = [];
    for (const t of ALL_TOPICS)
      if (match(t.title, t.what, t.id))
        out.push({ kind: "Topic", title: t.title, sub: `Phase ${phaseOfTopic(t.id)?.num} · ${t.hours}h`, href: `/curriculum/${t.id}`, icon: BookMarked });
    for (const e of EXERCISES)
      if (match(e.title, e.statement, e.category))
        out.push({ kind: "Exercise", title: e.title, sub: e.category, href: `/independence?ex=${e.id}`, icon: Code2 });
    for (const p of PROJECTS)
      if (match(p.title, p.objective)) out.push({ kind: "Project", title: p.title, sub: `Project ${p.num}`, href: `/projects?p=${p.id}`, icon: FolderKanban });
    for (const r of RESOURCES)
      if (match(r.title, r.why, r.tags.join(" "), r.author)) out.push({ kind: "Resource", title: r.title, sub: r.type, external: r.url, icon: Library });
    for (const n of notes)
      if (match(n.title, n.body, n.tags.join(" "))) out.push({ kind: "Note", title: n.title || "Untitled", sub: n.category, href: `/notes?n=${n.id}`, icon: NotebookPen });
    return out.slice(0, 40);
  }, [q, notes]);

  if (!open) return null;

  const go = (h: Hit) => {
    onClose();
    if (h.external) window.open(h.external, "_blank", "noopener,noreferrer");
    else if (h.href) router.push(h.href);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]">
      <div className="absolute inset-0 bg-ink/25" onClick={onClose} />
      <div className="fade-in relative w-full max-w-xl overflow-hidden rounded-xl border border-line bg-paper shadow-[var(--shadow-pop)]">
        <div className="flex items-center gap-2 border-b border-line px-4">
          <Search className="h-4 w-4 text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((x) => Math.min(x + 1, hits.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((x) => Math.max(x - 1, 0));
              }
              if (e.key === "Enter" && hits[sel]) go(hits[sel]);
            }}
            placeholder="Search topics, exercises, projects, resources, notes…"
            className="w-full bg-transparent py-3.5 text-[14.5px] outline-none placeholder:text-faint"
          />
        </div>
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {!q && <div className="px-3 py-6 text-center text-[13px] text-muted">Try “kv cache”, “softmax”, “gguf” or “lora”.</div>}
          {q && hits.length === 0 && <div className="px-3 py-6 text-center text-[13px] text-muted">No results for “{q}”.</div>}
          {hits.map((h, i) => {
            const Icon = h.icon;
            return (
              <button
                key={`${h.kind}-${h.title}-${i}`}
                type="button"
                onMouseEnter={() => setSel(i)}
                onClick={() => go(h)}
                className={cx("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left", i === sel ? "bg-card ring-1 ring-line" : "")}
              >
                <Icon className="h-4 w-4 shrink-0 text-muted" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] text-ink">{h.title}</div>
                  <div className="truncate text-[12px] text-muted">{h.sub}</div>
                </div>
                <span className="text-[11px] text-faint">{h.kind}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3 border-t border-line px-4 py-2 text-[11px] text-faint">
          <FileText className="h-3 w-3" /> ↑↓ to navigate · Enter to open · Esc to close
        </div>
      </div>
    </div>
  );
}

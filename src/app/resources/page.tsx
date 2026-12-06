"use client";

import { Clock, Library, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PHASES } from "@/data/curriculum";
import { RESOURCES } from "@/data/resources";
import { Badge, Card, Chip, DifficultyBadge, Empty, Input, PageHeader, Select } from "@/components/ui";
import type { Difficulty, ResourceType } from "@/lib/types";

const TYPES: ResourceType[] = ["Book", "Documentation", "Course", "Tutorial", "Lecture", "Repository", "Paper", "Blog", "Model card"];

export default function ResourcesPage() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<ResourceType | "all">("all");
  const [level, setLevel] = useState<Difficulty | "all">("all");
  const [phase, setPhase] = useState<number | "all">("all");
  const [cost, setCost] = useState<"all" | "free" | "paid">("all");
  const [tag, setTag] = useState<string | null>(null);

  const tags = useMemo(() => {
    const c: Record<string, number> = {};
    for (const r of RESOURCES) for (const t of r.tags) c[t] = (c[t] ?? 0) + 1;
    return Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 24)
      .map(([t]) => t);
  }, []);

  const list = RESOURCES.filter(
    (r) =>
      (type === "all" || r.type === type) &&
      (level === "all" || r.level === level) &&
      (phase === "all" || r.phases.includes(phase)) &&
      (cost === "all" || (cost === "free" ? r.free : !r.free)) &&
      (!tag || r.tags.includes(tag)) &&
      (!q.trim() ||
        q
          .toLowerCase()
          .split(/\s+/)
          .every((w) => `${r.title} ${r.why} ${r.tags.join(" ")} ${r.author ?? ""}`.toLowerCase().includes(w))),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Resource library"
        title="Resources"
        description={`${RESOURCES.length} hand-picked books, docs, courses, repositories and papers. Official sources first. Licences and hardware requirements differ between models — always check the model card.`}
      />
      <Card className="mb-6 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search resources (e.g. quantisation, attention, apple silicon)" className="pl-9" />
        </div>
        <div className="grid gap-2 md:grid-cols-4">
          <Select value={type} onChange={(e) => setType(e.target.value as ResourceType | "all")}>
            <option value="all">All types</option>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
          <Select value={level} onChange={(e) => setLevel(e.target.value as Difficulty | "all")}>
            <option value="all">All levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </Select>
          <Select value={String(phase)} onChange={(e) => setPhase(e.target.value === "all" ? "all" : Number(e.target.value))}>
            <option value="all">All phases</option>
            {PHASES.map((p) => (
              <option key={p.id} value={p.num}>
                Phase {p.num} · {p.short}
              </option>
            ))}
          </Select>
          <Select value={cost} onChange={(e) => setCost(e.target.value as typeof cost)}>
            <option value="all">Free and paid</option>
            <option value="free">Free only</option>
            <option value="paid">Paid only</option>
          </Select>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>
              {t}
            </Chip>
          ))}
        </div>
      </Card>

      <div className="mb-3 text-[12.5px] text-muted">
        Showing {list.length} of {RESOURCES.length}
      </div>
      {list.length === 0 ? (
        <Empty icon={<Library className="h-5 w-5" />} title="No resources match these filters" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((r) => (
            <a key={r.id} href={r.url} target="_blank" rel="noreferrer noopener" className="group">
              <Card className="flex h-full flex-col transition-colors group-hover:border-line-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-[11.5px] font-medium text-muted">
                    {r.type}
                    {r.author ? ` · ${r.author}` : ""}
                  </div>
                  <Badge tone={r.free ? "sage" : "ochre"}>{r.free ? "Free" : "Paid"}</Badge>
                </div>
                <div className="mt-1 text-[15px] font-medium group-hover:text-accent-ink">{r.title}</div>
                <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-muted">{r.why}</p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <DifficultyBadge d={r.level} />
                  <Badge tone="outline">
                    <Clock className="h-3 w-3" />
                    {r.hours}
                  </Badge>
                  <Badge tone="outline">Phase {r.phases.join(", ")}</Badge>
                </div>
                <div className="mt-2 truncate text-[11.5px] text-faint">{r.url.replace(/^https?:\/\//, "")}</div>
              </Card>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

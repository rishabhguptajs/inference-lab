"use client";

import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button, Card, Field, Input, PageHeader, SectionTitle } from "@/components/ui";
import { useSchedule } from "@/lib/progress";
import { useStore, type AppState } from "@/lib/store";
import { downloadExport } from "@/lib/export";
import { addDays, fmtDate, ymd } from "@/lib/dates";

const BLOCKS: { key: keyof AppState["settings"]["blocks"]; label: string; hint: string }[] = [
  { key: "theory", label: "Theory & reading", hint: "Concepts, documentation, papers" },
  { key: "coding", label: "Independent coding", hint: "Exercises and project work, no AI code" },
  { key: "debug", label: "Debugging & testing", hint: "Experiments, tests, breaking things" },
  { key: "write", label: "Written explanation", hint: "Explain today’s topic from memory" },
];

const PRESETS: Record<string, AppState["settings"]["blocks"]> = {
  "60 min": { theory: 15, coding: 30, debug: 10, write: 5 },
  "90 min (default)": { theory: 20, coding: 45, debug: 15, write: 10 },
  "120 min": { theory: 25, coding: 60, debug: 20, write: 15 },
  "180 min": { theory: 40, coding: 90, debug: 30, write: 20 },
};

export default function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const importData = useStore((s) => s.importData);
  const resetAll = useStore((s) => s.resetAll);
  const schedule = useSchedule();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState("");
  const budget = Object.values(settings.blocks).reduce((a, b) => a + b, 0);

  const setBlock = (k: keyof AppState["settings"]["blocks"], v: number) =>
    setSettings({ blocks: { ...settings.blocks, [k]: Math.max(0, Math.min(240, Math.round(v) || 0)) } });

  return (
    <div>
      <PageHeader eyebrow="Settings & data" title="Settings" description="Your data lives only in this browser’s local storage. Export a backup regularly." />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card className="md:p-7">
          <SectionTitle>Daily time budget</SectionTitle>
          <p className="mb-5 text-[13.5px] text-muted">
            The curriculum is packed into study days of this length. Changing it reflows the schedule; your completed tasks are kept.
          </p>
          <div className="mb-5 flex flex-wrap gap-2">
            {Object.entries(PRESETS).map(([l, b]) => (
              <Button key={l} variant={JSON.stringify(b) === JSON.stringify(settings.blocks) ? "primary" : "secondary"} onClick={() => setSettings({ blocks: b })}>
                {l}
              </Button>
            ))}
          </div>
          <div className="space-y-5">
            {BLOCKS.map((b) => (
              <div key={b.key}>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <div>
                    <div className="text-[14px] font-medium">{b.label}</div>
                    <div className="text-[12px] text-muted">{b.hint}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Input type="number" min={0} max={240} value={settings.blocks[b.key]} onChange={(e) => setBlock(b.key, Number(e.target.value))} className="!w-20 text-right tabular" aria-label={`${b.label} minutes`} />
                    <span className="text-[12px] text-muted">min</span>
                  </div>
                </div>
                <input type="range" min={0} max={120} step={5} value={settings.blocks[b.key]} onChange={(e) => setBlock(b.key, Number(e.target.value))} className="w-full" aria-label={`${b.label} slider`} />
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 rounded-lg border border-line bg-paper/60 p-4">
            <div>
              <div className="text-[12px] text-muted">Per day</div>
              <div className="serif tabular text-[1.4rem]">{budget} min</div>
            </div>
            <div>
              <div className="text-[12px] text-muted">Study days</div>
              <div className="serif tabular text-[1.4rem]">{schedule.length}</div>
            </div>
            <div>
              <div className="text-[12px] text-muted">If you study daily</div>
              <div className="serif tabular text-[1.4rem]">{fmtDate(addDays(ymd(), schedule.length), { month: "short", year: "numeric" })}</div>
            </div>
          </div>
          {budget < 45 && <p className="mt-3 text-[12.5px] text-ochre">Under 45 minutes a day makes it hard to finish a coding exercise in one sitting.</p>}
          {budget > 180 && <p className="mt-3 text-[12.5px] text-ochre">Over three hours a day is hard to sustain for a year. Consistency beats intensity.</p>}
        </Card>

        <div className="space-y-6">
          <Card>
            <SectionTitle>Journey</SectionTitle>
            <Field label="Start date" hint="Used for reports and milestones.">
              <Input type="date" value={settings.startDate} onChange={(e) => e.target.value && setSettings({ startDate: e.target.value })} />
            </Field>
          </Card>

          <Card>
            <SectionTitle>Export & import</SectionTitle>
            <p className="mb-4 text-[13px] text-muted">Export downloads all your progress, notes, projects and settings as JSON. Import replaces current data with a previous export.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" onClick={downloadExport}>
                <Download className="h-4 w-4" /> Export JSON
              </Button>
              <Button onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" /> Import JSON
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  try {
                    const data = JSON.parse(await f.text());
                    if (data?.app !== "inference-lab") throw new Error("This file is not an Inference Lab export.");
                    if (!window.confirm("Replace all current data with this export?")) return;
                    importData(data);
                    setMsg({ ok: true, text: `Imported data exported on ${new Date(data.exportedAt).toLocaleString("en-GB")}.` });
                  } catch (err) {
                    setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not read file." });
                  }
                }}
              />
            </div>
            {msg && <p className={msg.ok ? "mt-3 text-[12.5px] text-sage" : "mt-3 text-[12.5px] text-rose"}>{msg.text}</p>}
          </Card>

          <Card>
            <SectionTitle>Reset</SectionTitle>
            <p className="mb-3 text-[13px] text-muted">Permanently deletes all progress, notes and settings in this browser. Export first. Type RESET to confirm.</p>
            <div className="flex gap-2">
              <Input value={confirmReset} onChange={(e) => setConfirmReset(e.target.value)} placeholder="RESET" />
              <Button
                variant="danger"
                disabled={confirmReset !== "RESET"}
                onClick={() => {
                  resetAll();
                  setConfirmReset("");
                  setMsg({ ok: true, text: "All data reset." });
                }}
              >
                Reset all data
              </Button>
            </div>
          </Card>

          <Card>
            <SectionTitle>About</SectionTitle>
            <p className="text-[13px] leading-relaxed text-muted">
              Inference Lab is a personal learning workspace. Its visual style is inspired by warm, editorial engineering tools; it is not affiliated with or endorsed by Anthropic or any model provider.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

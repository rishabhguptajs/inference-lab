"use client";

import { EyeOff, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { TaskDef, Topic } from "@/lib/types";
import { Checkbox, CopyButton, cx } from "./ui";

/** Checkable, editable task list for a topic. Pass `only` to restrict to a subset (e.g. today's slice). */
export function TaskList({ topic, only, editable = true }: { topic: Topic; only?: string[]; editable?: boolean }) {
  const taskDone = useStore((s) => s.taskDone);
  const edits = useStore((s) => s.taskEdits);
  const hidden = useStore((s) => s.taskHidden);
  const custom = useStore((s) => s.customTasks[topic.id]);
  const toggle = useStore((s) => s.toggleTask);
  const editTask = useStore((s) => s.editTask);
  const hideTask = useStore((s) => s.hideTask);
  const addCustom = useStore((s) => s.addCustomTask);
  const removeCustom = useStore((s) => s.removeCustomTask);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState("");
  const [showHidden, setShowHidden] = useState(false);

  let tasks: TaskDef[] = [...topic.tasks.map((t) => (edits[t.id] ? { ...t, text: edits[t.id] } : t)), ...(custom ?? [])];
  if (only) tasks = tasks.filter((t) => only.includes(t.id));
  const hiddenTasks = tasks.filter((t) => hidden[t.id]);
  const visible = tasks.filter((t) => !hidden[t.id]);

  const save = (id: string) => {
    if (draft.trim()) editTask(id, draft.trim());
    setEditing(null);
  };

  return (
    <div className="space-y-1">
      {visible.map((t) => (
        <div key={t.id} className="group -mx-2 flex items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-paper-2/60">
          {editing === t.id ? (
            <div className="flex-1">
              <textarea
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    save(t.id);
                  }
                  if (e.key === "Escape") setEditing(null);
                }}
                rows={2}
                className="w-full rounded-md border border-accent bg-card px-2 py-1.5 text-[14px] outline-none"
              />
              <div className="mt-1 flex gap-2 text-[12px]">
                <button type="button" className="font-medium text-accent-ink" onClick={() => save(t.id)}>
                  Save
                </button>
                <button type="button" className="text-muted" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                {edits[t.id] && !t.custom && (
                  <button
                    type="button"
                    className="ml-auto inline-flex items-center gap-1 text-muted"
                    onClick={() => {
                      editTask(t.id, "");
                      setEditing(null);
                    }}
                  >
                    <RotateCcw className="h-3 w-3" /> Restore original
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <Checkbox className="flex-1" checked={!!taskDone[t.id]} onChange={() => toggle(t.id, topic.id)} label={t.text} />
              <CopyButton text={t.text} title="Copy task" className="hover:!bg-card" />
              {editable && (
                <div className="flex shrink-0 gap-0.5 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                  {!t.custom && (
                    <button
                      type="button"
                      title="Edit task"
                      onClick={() => {
                        setEditing(t.id);
                        setDraft(t.text);
                      }}
                      className="rounded p-1 text-muted hover:bg-card hover:text-ink"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {t.custom ? (
                    <button type="button" title="Delete task" onClick={() => removeCustom(topic.id, t.id)} className="rounded p-1 text-muted hover:bg-card hover:text-rose">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button type="button" title="Hide task (not needed)" onClick={() => hideTask(t.id, true)} className="rounded p-1 text-muted hover:bg-card hover:text-ink">
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      ))}
      {editable && !only && (
        <form
          className="flex items-center gap-2 pt-1"
          onSubmit={(e) => {
            e.preventDefault();
            if (adding.trim()) {
              addCustom(topic.id, adding.trim());
              setAdding("");
            }
          }}
        >
          <Plus className="h-4 w-4 text-faint" />
          <input
            value={adding}
            onChange={(e) => setAdding(e.target.value)}
            placeholder="Add your own task and press Enter"
            className="flex-1 bg-transparent py-1 text-[13.5px] outline-none placeholder:text-faint"
          />
        </form>
      )}
      {hiddenTasks.length > 0 && (
        <div className="pt-1">
          <button type="button" onClick={() => setShowHidden((s) => !s)} className="text-[12px] text-muted hover:text-ink">
            {showHidden ? "Hide" : "Show"} {hiddenTasks.length} hidden task{hiddenTasks.length > 1 ? "s" : ""}
          </button>
          {showHidden &&
            hiddenTasks.map((t) => (
              <div key={t.id} className={cx("flex items-start justify-between gap-3 py-1 text-[13px] text-faint")}>
                <span className="line-through">{t.text}</span>
                <button type="button" onClick={() => hideTask(t.id, false)} className="shrink-0 text-[12px] text-accent-ink">
                  Restore
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

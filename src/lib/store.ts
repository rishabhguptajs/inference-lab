"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Application,
  ExerciseState,
  InterviewLog,
  Note,
  PaperState,
  ProjectState,
  Session,
  Settings,
  TaskDef,
  TimerState,
  TopicState,
  Writeup,
} from "./types";
import { addDays, SR_INTERVALS, uid, ymd } from "./dates";
import { topicById } from "@/data/curriculum";

export interface AppState {
  taskDone: Record<string, string>; // taskId -> iso timestamp
  taskEdits: Record<string, string>; // taskId -> edited text
  taskHidden: Record<string, boolean>;
  customTasks: Record<string, TaskDef[]>; // topicId -> tasks
  dayChecks: Record<string, string>; // `${topicId}#${part}:${block}` -> iso
  topics: Record<string, TopicState>;
  exercises: Record<string, ExerciseState>;
  sessions: Session[];
  activity: Record<string, number>; // yyyy-mm-dd -> completed items
  notes: Note[];
  projects: Record<string, ProjectState>;
  papers: Record<string, PaperState>;
  skills: Record<string, number>; // skill -> 0..4 self-assessed (evidence-backed)
  questionConfidence: Record<string, number>; // qid -> 1..3
  applications: Application[];
  interviewLogs: InterviewLog[];
  writeups: Writeup[];
  settings: Settings;
  timer: TimerState;

  // tasks
  toggleTask: (taskId: string, topicId: string) => void;
  editTask: (taskId: string, text: string) => void;
  hideTask: (taskId: string, hidden: boolean) => void;
  addCustomTask: (topicId: string, text: string) => void;
  removeCustomTask: (topicId: string, taskId: string) => void;
  toggleDayCheck: (key: string, topicId: string) => void;

  // topics / revision
  setTopic: (topicId: string, patch: Partial<TopicState>) => void;
  addToRevision: (topicId: string) => void;
  removeFromRevision: (topicId: string) => void;
  reviewTopic: (topicId: string, confidence: number) => void;
  addRecall: (topicId: string, text: string) => void;

  // exercises
  setExercise: (id: string, patch: Partial<ExerciseState>) => void;

  // sessions & timer
  addSession: (s: Omit<Session, "id">) => void;
  deleteSession: (id: string) => void;
  timerStart: (label?: string, topicId?: string) => void;
  timerPause: () => void;
  timerStop: (save: boolean) => void;
  timerSetLabel: (label: string, topicId?: string) => void;

  // notes
  saveNote: (note: Note) => void;
  deleteNote: (id: string) => void;

  // projects
  setProject: (id: string, patch: Partial<ProjectState>) => void;
  toggleProjectCheck: (id: string, idx: number) => void;

  // papers
  setPaper: (id: string, patch: Partial<PaperState>) => void;
  addPaper: (p: PaperState) => void;
  deletePaper: (id: string) => void;

  // career
  setSkill: (skill: string, level: number) => void;
  setQuestionConfidence: (qid: string, c: number) => void;
  saveApplication: (a: Application) => void;
  deleteApplication: (id: string) => void;
  saveInterviewLog: (l: InterviewLog) => void;
  deleteInterviewLog: (id: string) => void;
  saveWriteup: (w: Writeup) => void;
  deleteWriteup: (id: string) => void;

  // settings & data
  setSettings: (patch: Partial<Settings>) => void;
  importData: (data: Partial<AppState>) => void;
  resetAll: () => void;
}

export const defaultProject = (): ProjectState => ({
  status: "not_started",
  checks: {},
  repo: "",
  notes: "",
  evidence: "",
  learned: "",
  problems: "",
});

const initialData = () => ({
  taskDone: {},
  taskEdits: {},
  taskHidden: {},
  customTasks: {},
  dayChecks: {},
  topics: {},
  exercises: {},
  sessions: [] as Session[],
  activity: {},
  notes: [] as Note[],
  projects: {},
  papers: {},
  skills: {},
  questionConfidence: {},
  applications: [] as Application[],
  interviewLogs: [] as InterviewLog[],
  writeups: [] as Writeup[],
  settings: {
    blocks: { theory: 20, coding: 45, debug: 15, write: 10 },
    startDate: ymd(),
    restDays: [],
  } as Settings,
  timer: { running: false, accumulated: 0, label: "Focused study" } as TimerState,
});

function bump(activity: Record<string, number>, delta: number) {
  const d = ymd();
  const next = { ...activity, [d]: Math.max(0, (activity[d] ?? 0) + delta) };
  return next;
}

/** After a change to a topic's tasks, update lastStudied and auto-schedule revision on completion. */
function touchTopic(state: AppState, topicId: string, taskDone: Record<string, string>): Record<string, TopicState> {
  const topic = topicById(topicId);
  const prev = state.topics[topicId] ?? {};
  const next: TopicState = { ...prev, lastStudied: ymd() };
  if (topic) {
    const ids = [
      ...topic.tasks.filter((t) => !state.taskHidden[t.id]).map((t) => t.id),
      ...(state.customTasks[topicId] ?? []).map((t) => t.id),
    ];
    const allDone = ids.length > 0 && ids.every((id) => taskDone[id]);
    if (allDone && !prev.inRevision && prev.revisionStep === undefined) {
      next.inRevision = true;
      next.revisionStep = 0;
      next.revisionDue = addDays(ymd(), SR_INTERVALS[0]);
    }
  }
  return { ...state.topics, [topicId]: next };
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialData(),

      toggleTask: (taskId, topicId) =>
        set((s) => {
          const taskDone = { ...s.taskDone };
          let delta = 1;
          if (taskDone[taskId]) {
            delete taskDone[taskId];
            delta = -1;
          } else taskDone[taskId] = new Date().toISOString();
          return { taskDone, activity: bump(s.activity, delta), topics: touchTopic(s, topicId, taskDone) };
        }),
      editTask: (taskId, text) => set((s) => ({ taskEdits: { ...s.taskEdits, [taskId]: text } })),
      hideTask: (taskId, hidden) =>
        set((s) => {
          const taskHidden = { ...s.taskHidden };
          if (hidden) taskHidden[taskId] = true;
          else delete taskHidden[taskId];
          return { taskHidden };
        }),
      addCustomTask: (topicId, text) =>
        set((s) => ({
          customTasks: {
            ...s.customTasks,
            [topicId]: [...(s.customTasks[topicId] ?? []), { id: `custom-${uid()}`, text, custom: true }],
          },
        })),
      removeCustomTask: (topicId, taskId) =>
        set((s) => ({
          customTasks: { ...s.customTasks, [topicId]: (s.customTasks[topicId] ?? []).filter((t) => t.id !== taskId) },
        })),
      toggleDayCheck: (key, topicId) =>
        set((s) => {
          const dayChecks = { ...s.dayChecks };
          let delta = 1;
          if (dayChecks[key]) {
            delete dayChecks[key];
            delta = -1;
          } else dayChecks[key] = new Date().toISOString();
          const topics = { ...s.topics, [topicId]: { ...(s.topics[topicId] ?? {}), lastStudied: ymd() } };
          return { dayChecks, activity: bump(s.activity, delta), topics };
        }),

      setTopic: (topicId, patch) =>
        set((s) => ({ topics: { ...s.topics, [topicId]: { ...(s.topics[topicId] ?? {}), ...patch } } })),
      addToRevision: (topicId) =>
        set((s) => {
          const prev = s.topics[topicId] ?? {};
          return {
            topics: {
              ...s.topics,
              [topicId]: {
                ...prev,
                inRevision: true,
                revisionStep: prev.revisionStep ?? 0,
                revisionDue: prev.revisionDue ?? ymd(),
              },
            },
          };
        }),
      removeFromRevision: (topicId) =>
        set((s) => ({
          topics: { ...s.topics, [topicId]: { ...(s.topics[topicId] ?? {}), inRevision: false } },
        })),
      reviewTopic: (topicId, confidence) =>
        set((s) => {
          const prev = s.topics[topicId] ?? {};
          const step = prev.revisionStep ?? 0;
          // 4-5: advance; 3: repeat same interval; 1-2: back to the start
          const nextStep = confidence >= 4 ? Math.min(step + 1, SR_INTERVALS.length - 1) : confidence === 3 ? step : 0;
          const graduated = confidence >= 4 && step === SR_INTERVALS.length - 1;
          return {
            activity: bump(s.activity, 1),
            topics: {
              ...s.topics,
              [topicId]: {
                ...prev,
                confidence,
                lastStudied: ymd(),
                revisionStep: nextStep,
                revisionDue: addDays(ymd(), graduated ? 60 : SR_INTERVALS[nextStep]),
                inRevision: true,
                understanding: confidence >= 4 ? "understood" : confidence <= 2 ? "revise" : prev.understanding,
              },
            },
          };
        }),
      addRecall: (topicId, text) =>
        set((s) => {
          const prev = s.topics[topicId] ?? {};
          return {
            topics: {
              ...s.topics,
              [topicId]: { ...prev, recall: [{ date: ymd(), text }, ...(prev.recall ?? [])].slice(0, 20) },
            },
          };
        }),

      setExercise: (id, patch) =>
        set((s) => {
          const prev = s.exercises[id] ?? { status: "not_started" as const };
          const next = { ...prev, ...patch };
          let activity = s.activity;
          if (patch.status === "completed" && prev.status !== "completed") {
            next.completedAt = ymd();
            activity = bump(s.activity, 1);
          }
          if (patch.status && patch.status !== "completed" && prev.status === "completed") {
            next.completedAt = undefined;
            activity = bump(s.activity, -1);
          }
          return { exercises: { ...s.exercises, [id]: next }, activity };
        }),

      addSession: (sess) => set((s) => ({ sessions: [{ ...sess, id: uid() }, ...s.sessions] })),
      deleteSession: (id) => set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),
      timerStart: (label, topicId) =>
        set((s) => ({
          timer: {
            ...s.timer,
            running: true,
            startedAt: Date.now(),
            label: label ?? s.timer.label,
            topicId: topicId ?? s.timer.topicId,
          },
        })),
      timerPause: () =>
        set((s) => {
          if (!s.timer.running || !s.timer.startedAt) return {};
          return {
            timer: { ...s.timer, running: false, startedAt: undefined, accumulated: s.timer.accumulated + (Date.now() - s.timer.startedAt) },
          };
        }),
      timerStop: (save) => {
        const t = get().timer;
        const total = t.accumulated + (t.running && t.startedAt ? Date.now() - t.startedAt : 0);
        const minutes = Math.round(total / 60000);
        if (save && minutes >= 1) {
          get().addSession({
            date: ymd(),
            start: new Date(Date.now() - total).toISOString(),
            minutes,
            label: t.label,
            topicId: t.topicId,
          });
        }
        set((s) => ({ timer: { running: false, accumulated: 0, label: s.timer.label, topicId: s.timer.topicId } }));
      },
      timerSetLabel: (label, topicId) => set((s) => ({ timer: { ...s.timer, label, topicId } })),

      saveNote: (note) =>
        set((s) => {
          const exists = s.notes.some((n) => n.id === note.id);
          return { notes: exists ? s.notes.map((n) => (n.id === note.id ? note : n)) : [note, ...s.notes] };
        }),
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      setProject: (id, patch) =>
        set((s) => {
          const prev = s.projects[id] ?? defaultProject();
          const next = { ...prev, ...patch };
          if (patch.status === "completed" && prev.status !== "completed") next.completedAt = ymd();
          if (patch.status && patch.status !== "completed") next.completedAt = undefined;
          return { projects: { ...s.projects, [id]: next } };
        }),
      toggleProjectCheck: (id, idx) =>
        set((s) => {
          const prev = s.projects[id] ?? defaultProject();
          const checks = { ...prev.checks, [idx]: !prev.checks[idx] };
          const status = prev.status === "not_started" ? "in_progress" : prev.status;
          return {
            projects: { ...s.projects, [id]: { ...prev, checks, status } },
            activity: bump(s.activity, checks[idx] ? 1 : -1),
          };
        }),

      setPaper: (id, patch) =>
        set((s) => ({ papers: { ...s.papers, [id]: { ...(s.papers[id] as PaperState), ...patch } } })),
      addPaper: (p) => set((s) => ({ papers: { ...s.papers, [p.id]: p } })),
      deletePaper: (id) =>
        set((s) => {
          const papers = { ...s.papers };
          delete papers[id];
          return { papers };
        }),

      setSkill: (skill, level) => set((s) => ({ skills: { ...s.skills, [skill]: level } })),
      setQuestionConfidence: (qid, c) => set((s) => ({ questionConfidence: { ...s.questionConfidence, [qid]: c } })),
      saveApplication: (a) =>
        set((s) => ({
          applications: s.applications.some((x) => x.id === a.id)
            ? s.applications.map((x) => (x.id === a.id ? a : x))
            : [a, ...s.applications],
        })),
      deleteApplication: (id) => set((s) => ({ applications: s.applications.filter((x) => x.id !== id) })),
      saveInterviewLog: (l) =>
        set((s) => ({
          interviewLogs: s.interviewLogs.some((x) => x.id === l.id)
            ? s.interviewLogs.map((x) => (x.id === l.id ? l : x))
            : [l, ...s.interviewLogs],
        })),
      deleteInterviewLog: (id) => set((s) => ({ interviewLogs: s.interviewLogs.filter((x) => x.id !== id) })),
      saveWriteup: (w) =>
        set((s) => ({
          writeups: s.writeups.some((x) => x.id === w.id) ? s.writeups.map((x) => (x.id === w.id ? w : x)) : [w, ...s.writeups],
        })),
      deleteWriteup: (id) => set((s) => ({ writeups: s.writeups.filter((x) => x.id !== id) })),

      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      importData: (data) => {
        const base = initialData();
        const picked: Record<string, unknown> = {};
        for (const k of Object.keys(base)) {
          if (k in data) picked[k] = (data as Record<string, unknown>)[k];
        }
        set({ ...base, ...picked } as Partial<AppState>);
      },
      resetAll: () => set({ ...initialData() }),
    }),
    {
      name: "inference-lab:v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(s)) if (typeof v !== "function") out[k] = v;
        return out as Partial<AppState>;
      },
      migrate: (persisted) => persisted as AppState,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        return {
          ...current,
          ...p,
          settings: { ...current.settings, ...(p.settings ?? {}), blocks: { ...current.settings.blocks, ...(p.settings?.blocks ?? {}) } },
          timer: { ...current.timer, ...(p.timer ?? {}) },
        };
      },
    },
  ),
);

export function exportState(): string {
  const s = useStore.getState();
  const out: Record<string, unknown> = { app: "inference-lab", exportedAt: new Date().toISOString(), version: 1 };
  for (const [k, v] of Object.entries(s)) if (typeof v !== "function") out[k] = v;
  return JSON.stringify(out, null, 2);
}

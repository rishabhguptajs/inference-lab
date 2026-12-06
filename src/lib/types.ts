// ---------- Static content types (never persisted) ----------

export type Difficulty = "beginner" | "intermediate" | "advanced";
export type Priority = "must" | "useful" | "optional";
export type Status = "not_started" | "in_progress" | "completed";

export interface TaskDef {
  id: string;
  text: string;
  custom?: boolean;
}

export interface TopicResource {
  label: string;
  url?: string;
}

export interface Topic {
  id: string;
  title: string;
  what: string;
  why: string;
  prereqs: string[]; // topic ids
  hours: number;
  difficulty: Difficulty;
  priority: Priority;
  resource: TopicResource;
  exercise: string;
  experiment?: string;
  criteria: string;
  explain: string; // prompt for the written explanation
  tasks: TaskDef[];
  selfTest: string[];
  // filled in by the index
  moduleId?: string;
  phaseId?: string;
}

export interface Module {
  id: string;
  title: string;
  summary: string;
  topics: Topic[];
}

export interface Phase {
  id: string;
  num: number;
  title: string;
  short: string;
  goal: string;
  targetDays: number;
  outcome: string;
  modules: Module[];
  projectIds: string[];
}

export type ExerciseCategory =
  | "Python fundamentals"
  | "Problem solving"
  | "Debugging"
  | "Data structures"
  | "NumPy"
  | "Linear algebra"
  | "PyTorch"
  | "Neural networks"
  | "Transformer components"
  | "Inference algorithms"
  | "Benchmarking";

export interface Exercise {
  id: string;
  title: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  statement: string;
  examples: { input: string; output: string }[];
  constraints: string[];
  hints: string[];
  tests: string; // pytest snippet
  topicId?: string;
  minutes: number; // target time
}

export type ResourceType =
  | "Book"
  | "Documentation"
  | "Course"
  | "Paper"
  | "Repository"
  | "Lecture"
  | "Blog"
  | "Tutorial"
  | "Model card";

export interface Resource {
  id: string;
  title: string;
  url: string;
  type: ResourceType;
  free: boolean;
  level: Difficulty;
  phases: number[];
  hours: string;
  why: string;
  tags: string[];
  author?: string;
  topics?: string[]; // curriculum topic ids this resource supports
}

export interface ProjectDef {
  id: string;
  num: number;
  title: string;
  objective: string;
  skills: string[];
  prereqs: string[]; // topic ids
  phase: number;
  checklist: string[];
}

export interface PaperDef {
  id: string;
  title: string;
  authors: string;
  date: string;
  url: string;
  phase: number;
  why: string;
}

export interface InterviewQ {
  id: string;
  topic: string;
  q: string;
  points: string[];
  level: Difficulty;
}

// ---------- Persisted user state ----------

export type Assistance = "none" | "concept" | "debug" | "partial" | "full";

export interface ExerciseState {
  status: Status;
  minutes?: number;
  assistance?: Assistance;
  completedAt?: string;
  notes?: string;
}

export interface TopicState {
  status?: Status; // manual override
  confidence?: number; // 1-5
  lastStudied?: string; // yyyy-mm-dd
  revisionDue?: string; // yyyy-mm-dd
  revisionStep?: number; // index into SR_INTERVALS
  inRevision?: boolean;
  understanding?: "understood" | "revise";
  recall?: { date: string; text: string }[];
}

export interface Session {
  id: string;
  date: string; // yyyy-mm-dd
  start: string; // iso
  minutes: number;
  label: string;
  topicId?: string;
}

export type NoteTemplate = "blank" | "concept" | "paper" | "debugging" | "experiment";

export interface Note {
  id: string;
  title: string;
  body: string;
  category: string;
  tags: string[];
  topicIds: string[];
  template: NoteTemplate;
  understanding?: "understood" | "revise";
  createdAt: string;
  updatedAt: string;
}

export interface ProjectState {
  status: Status;
  checks: Record<number, boolean>;
  repo: string;
  notes: string;
  evidence: string;
  learned: string;
  problems: string;
  completedAt?: string;
}

export interface PaperState {
  id: string;
  title: string;
  authors: string;
  date: string;
  url: string;
  status: "to_read" | "reading" | "read" | "reproduced";
  problem: string;
  contribution: string;
  methodology: string;
  results: string;
  understood: string;
  reproduced: string;
  questions: string;
  custom?: boolean;
}

export interface Application {
  id: string;
  company: string;
  role: string;
  date: string;
  status: "applied" | "screen" | "interview" | "offer" | "rejected" | "withdrawn";
  link: string;
  notes: string;
}

export interface InterviewLog {
  id: string;
  date: string;
  company: string;
  stage: string;
  feedback: string;
  gaps: string;
}

export interface Writeup {
  id: string;
  title: string;
  url: string;
  date: string;
  status: "draft" | "published";
}

export interface TimerState {
  running: boolean;
  startedAt?: number; // epoch ms
  accumulated: number; // ms
  label: string;
  topicId?: string;
}

export interface Settings {
  blocks: { theory: number; coding: number; debug: number; write: number };
  startDate: string;
  restDays: number[]; // 0=Sun
}

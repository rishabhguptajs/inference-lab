import type { TaskDef, Topic } from "./types";

type TaskState = {
  taskDone: Record<string, unknown>;
  taskEdits: Record<string, string>;
  taskHidden: Record<string, unknown>;
  customTasks: Record<string, TaskDef[]>;
};

/** A topic's tasks as the user sees them (edits and custom tasks applied, hidden ones removed), as a checklist. */
export function tasksMarkdown(state: TaskState, topic: Topic) {
  return [...topic.tasks, ...(state.customTasks[topic.id] ?? [])]
    .filter((t) => !state.taskHidden[t.id])
    .map((t) => `- [${state.taskDone[t.id] ? "x" : " "}] ${state.taskEdits[t.id] || t.text}`)
    .join("\n");
}

export const listMarkdown = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

export function topicMarkdown(state: TaskState, topic: Topic) {
  const sections: [string, string | undefined][] = [
    ["What it is", topic.what],
    ["Why it matters", topic.why],
    ["Resource", topic.resource.url ? `[${topic.resource.label}](${topic.resource.url})` : topic.resource.label],
    ["Tasks", tasksMarkdown(state, topic)],
    ["Practical exercise", topic.exercise],
    ["Experiment", topic.experiment],
    ["Completion criteria", topic.criteria],
    ["Explain it afterwards", topic.explain],
    ["Self-test", listMarkdown(topic.selfTest)],
  ];
  return [`# ${topic.title}`, ...sections.filter(([, body]) => body).map(([h, body]) => `## ${h}\n\n${body}`)].join("\n\n");
}

/** Prompt for an AI tutor that coaches without handing over the solution. */
export function tutorPrompt(state: TaskState, topic: Topic) {
  return `Act as my tutor for the topic below. Do not write the solutions for me. Explain concepts, ask me questions, give small hints when I am stuck, and review the code I share.\n\n${topicMarkdown(state, topic)}`;
}

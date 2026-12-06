import type { Module, Phase, Topic } from "@/lib/types";
import { phase0 } from "./phase0";
import { phase1 } from "./phase1";
import { phase2 } from "./phase2";
import { phase3 } from "./phase3";
import { phase4 } from "./phase4";
import { phase5 } from "./phase5";
import { phase6 } from "./phase6";
import { phase7 } from "./phase7";
import { phase8 } from "./phase8";
import { phase9 } from "./phase9";

export const PHASES: Phase[] = [phase0, phase1, phase2, phase3, phase4, phase5, phase6, phase7, phase8, phase9];

const topicMap = new Map<string, Topic>();
const moduleMap = new Map<string, Module>();
const phaseMap = new Map<string, Phase>();
export const ALL_TOPICS: Topic[] = [];

for (const ph of PHASES) {
  phaseMap.set(ph.id, ph);
  for (const m of ph.modules) {
    moduleMap.set(m.id, m);
    for (const t of m.topics) {
      t.moduleId = m.id;
      t.phaseId = ph.id;
      topicMap.set(t.id, t);
      ALL_TOPICS.push(t);
    }
  }
}

export const topicById = (id: string) => topicMap.get(id);
export const moduleById = (id: string) => moduleMap.get(id);
export const phaseById = (id: string) => phaseMap.get(id);
export const phaseOfTopic = (id: string) => phaseMap.get(topicMap.get(id)?.phaseId ?? "");
export const topicIndex = (id: string) => ALL_TOPICS.findIndex((t) => t.id === id);

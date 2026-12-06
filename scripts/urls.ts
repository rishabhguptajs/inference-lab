import { ALL_TOPICS } from "../src/data/curriculum";
import { RESOURCES } from "../src/data/resources";
import { PAPERS } from "../src/data/papers";
const s = new Set<string>();
for (const t of ALL_TOPICS) if (t.resource.url) s.add(t.resource.url);
for (const r of RESOURCES) s.add(r.url);
for (const p of PAPERS) s.add(p.url);
console.log([...s].join("\n"));

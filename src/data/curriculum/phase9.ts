import type { Phase } from "@/lib/types";
import { T } from "./helpers";

export const phase9: Phase = {
  id: "p9",
  num: 9,
  title: "Research skills & what to learn next",
  short: "Research",
  goal: "Learn to read, reproduce and communicate research so you can keep learning after the 90 days.",
  targetDays: 4,
  outcome:
    "You can read a paper efficiently, reproduce one small result with an ablation, explain current research directions in efficient inference, and publish a clear technical write-up.",
  projectIds: [],
  modules: [
    {
      id: "p9-research",
      title: "Research engineering",
      summary: "Read, reproduce, extend, write.",
      topics: [
        T("p9-reading", "Reading papers efficiently", {
          what: "The three-pass method: skim title/abstract/figures, then read for the main ideas, then (only if needed) reproduce details.",
          why: "Inference and SLM engineering move fast; papers are where new techniques appear first.",
          pre: ["p6-methods"], h: 1, d: "i", p: "m",
          res: ["How to Read a Paper (S. Keshav)", "https://web.stanford.edu/class/ee384m/Handouts/HowtoReadPaper.pdf"],
          ex: "Do a first and second pass on one paper from the Papers tracker and fill in every field for it.",
          cr: "A complete paper entry (problem, contribution, method, results, questions) written without copying the abstract.",
          explain: "Describe the three-pass method and when to stop after the first pass.",
          tasks: [
            "Read Keshav's 3-page guide.",
            "Fill in a full Papers-tracker entry for one paper.",
          ],
          q: ["What do you read in the first pass?"],
        }),
        T("p9-reproduce", "Reproducing a result and running ablations", {
          what: "Re-run a published claim at small scale, then change one variable at a time (ablation) to see what actually matters.",
          why: "Reproduction plus ablation is the most convincing evidence of engineering depth.",
          pre: ["p9-reading", "p6-report"], h: 2, d: "a", p: "m",
          res: ["Google Research: Deep Learning Tuning Playbook", "https://github.com/google-research/tuning_playbook"],
          ex: "Pick one small claim (e.g. group size vs quantisation error, or KV-cache speedup vs sequence length) and reproduce it with a hypothesis, a fixed setup, one varied parameter and 3 repeats.",
          cr: "An experiment note with hypothesis, setup, results table and a conclusion that states uncertainty.",
          explain: "Why change only one variable at a time?",
          tasks: [
            "Write a hypothesis and experimental setup using the experiment-note template.",
            "Run the experiment with 3 repeats and report mean and spread.",
            "Run one ablation and state what it showed.",
          ],
          q: ["What is an ablation?", "Why repeat runs?"],
        }),
        T("p9-frontier", "Frontier directions in efficient inference", {
          what: "Active areas: efficient attention (FlashAttention), KV-cache compression, smarter scheduling (prefill/decode disaggregation), speculative decoding variants, data-centric SLM training.",
          why: "Knowing the landscape helps you choose what to specialise in after this curriculum and spot startup opportunities.",
          pre: ["p9-reading"], h: 1.5, d: "a", p: "u",
          res: ["FlashAttention paper", "https://arxiv.org/abs/2205.14135"],
          ex: "Do a first-pass read of three papers from the tracker in different areas and write one paragraph per paper: problem, idea, and whether it matters for on-device SLMs.",
          cr: "Three short summaries and a ranked list of which direction you want to go deeper in, with a reason.",
          explain: "Which research direction matters most for running SLMs on laptops, and why?",
          tasks: [
            "First-pass read three papers in different areas.",
            "Write a ranked list of directions you'd study next.",
          ],
          q: ["What does FlashAttention optimise?", "What is prefill/decode disaggregation?"],
        }),
        T("p9-communication", "Writing up results", {
          what: "A clear technical write-up: the question, setup, results with charts, limitations and what you'd do next.",
          why: "Public write-ups turn your projects into job and startup credibility.",
          pre: ["p9-reproduce"], h: 1.5, d: "i", p: "m",
          res: ["Sebastian Raschka's Ahead of AI (example of clear technical writing)", "https://magazine.sebastianraschka.com/"],
          ex: "Publish one write-up (blog post or detailed README) of your best project: quantisation comparison, KV-cache experiment or on-device benchmark.",
          cr: "A published write-up linked in Career → Portfolio.",
          explain: "What makes a benchmark write-up trustworthy to a reader?",
          tasks: [
            "Draft the write-up with question, setup, results, limitations, next steps.",
            "Publish it and add the link under Career → Portfolio.",
          ],
          q: ["What must every benchmark post include?"],
        }),
      ],
    },
  ],
};

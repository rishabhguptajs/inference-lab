import type { Module } from "@/lib/types";
import { T } from "./helpers";

const PY = "https://docs.python.org/3";

/** Engineering toolkit — the minimum testing, debugging, Git and benchmarking you need. First module of Phase 2. */
export const toolkitModules: Module[] = [
  {
    id: "p2-toolkit",
    title: "Engineering toolkit",
    summary: "Just enough testing, debugging, Git and benchmarking to work on real ML code. Four short topics.",
    topics: [
      T("p0-pytest", "Testing with pytest", {
        what: "Test functions with plain assert, pytest.approx for floats, and parametrize for many cases.",
        why: "Every kernel you write (softmax, attention, sampling) should be checked against a reference implementation.",
        h: 1, d: "b", p: "m",
        res: ["pytest: Get started", "https://docs.pytest.org/en/stable/getting-started.html"],
        ex: "Move your softmax and cross-entropy checks into tests/ with pytest, using one parametrized test and pytest.approx.",
        cr: "pytest passes, and breaking a function on purpose makes a test fail with a readable message.",
        explain: "What makes a good unit test for numerical code?",
        tasks: [
          "Write 6+ pytest tests for your softmax and cross-entropy, including one @pytest.mark.parametrize.",
          "Break a function on purpose and read the assertion output.",
        ],
        q: ["Why use pytest.approx?", "What does parametrize do?"],
      }),
      T("p0-breakpoints", "Debugging: tracebacks and breakpoints", {
        what: "Read tracebacks bottom-up to the first line in your code; use breakpoint() / the VS Code debugger to step and inspect variables.",
        why: "When a tensor has the wrong shape deep inside a model, stepping through is faster than guessing — and faster than asking an AI.",
        h: 1, d: "b", p: "m",
        res: ["Python docs: pdb", `${PY}/library/pdb.html`],
        ex: "Plant an off-by-one bug and a shape bug in a small function, then find both using only breakpoint() and the VS Code debugger (no prints).",
        cr: "You fixed a bug using only the debugger and can name 5 pdb commands from memory.",
        explain: "Describe your step-by-step routine for debugging a crash.",
        tasks: [
          "Find a planted bug using breakpoint() and the n, s, p, l, c commands.",
          "Trigger TypeError, KeyError and IndexError in a 3-level call chain and point to the root-cause line in each traceback.",
        ],
        q: ["Where is the most recent call in a Python traceback?", "Difference between `n` and `s` in pdb?"],
      }),
      T("p0-git", "Git essentials", {
        what: "Commit, branch, merge, push and pull requests — enough to version experiments and share projects on GitHub.",
        why: "Your GitHub portfolio is your evidence for employers, and every experiment needs history you can return to.",
        h: 1, d: "b", p: "m",
        res: ["Pro Git book (free)", "https://git-scm.com/book/en/v2"],
        ex: "Put your Phase 0 and Phase 1 code in a GitHub repo with a README, using one feature branch merged through a pull request.",
        cr: "Your projects are on GitHub with clean commits and a README a stranger could follow.",
        explain: "What are the working tree, staging area and commit history?",
        tasks: [
          "Create a repo, make 5 small commits with clear messages and push it to GitHub.",
          "Make a branch, open a PR on your own repo, and merge it.",
          "Write a README with install, usage and example output.",
        ],
        q: ["What does the staging area let you do?", "Merge vs rebase in one sentence?"],
      }),
      T("p0-benchmarking", "Profiling and benchmarking", {
        what: "Find where time goes (cProfile) and measure it properly: warm-up runs, repetitions, median and p95, environment details.",
        why: "Tokens/sec and latency claims are meaningless without careful measurement. This is the core habit of inference engineering.",
        pre: ["p0-context"], h: 1, d: "i", p: "m",
        res: ["Python docs: timeit", `${PY}/library/timeit.html`],
        ex: "Write bench(fn, warmup=3, runs=20) returning median and p95 using time.perf_counter. Compare your loop and vectorised NumPy functions with it, and profile one with cProfile.",
        cr: "Your benchmark helper reports median and p95, and repeated runs agree within ~5%.",
        explain: "Why report median and p95 instead of a single run or the mean?",
        tasks: [
          "Implement bench() with warm-up and percentile reporting.",
          "Run python -m cProfile -s cumtime on a script and name the top hotspot.",
          "Record a result table with Python/NumPy versions, chip and power state.",
        ],
        q: ["Why warm up?", "What is p95 latency?"],
      }),
    ],
  },
];

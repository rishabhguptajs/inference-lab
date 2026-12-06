import type { Difficulty, Exercise, ExerciseCategory } from "@/lib/types";

const D: Record<string, Difficulty> = { b: "beginner", i: "intermediate", a: "advanced" };

function X(
  id: string,
  title: string,
  category: ExerciseCategory,
  d: "b" | "i" | "a",
  minutes: number,
  topicId: string | undefined,
  statement: string,
  examples: [string, string][],
  constraints: string[],
  hints: string[],
  tests: string,
): Exercise {
  return { id, title, category, difficulty: D[d], minutes, topicId, statement, examples: examples.map(([input, output]) => ({ input, output })), constraints, hints, tests: tests.trim() };
}

export const EXERCISES: Exercise[] = [
  // ---------------- Python fundamentals ----------------
  X("py-word-freq", "Top-k word frequencies", "Python fundamentals", "b", 20, "p0-collections",
    "Write top_words(text: str, k: int) -> list[tuple[str, int]] that returns the k most common words, lower-cased, ignoring punctuation (.,!?;:). Ties are broken alphabetically.",
    [["top_words('the cat. The dog!', 1)", "[('the', 2)]"], ["top_words('b a b a c', 2)", "[('a', 2), ('b', 2)]"]],
    ["Do not use collections.Counter.most_common", "k may be larger than the number of distinct words"],
    ["Strip punctuation with str.translate or a loop, then split().", "Sort with key=lambda kv: (-kv[1], kv[0])."],
    `
from solution import top_words

def test_basic():
    assert top_words("the cat. The dog!", 1) == [("the", 2)]

def test_ties_alphabetical():
    assert top_words("b a b a c", 2) == [("a", 2), ("b", 2)]

def test_k_too_large():
    assert top_words("x y", 10) == [("x", 1), ("y", 1)]

def test_empty():
    assert top_words("", 3) == []
`),
  X("py-vocab-class", "Vocab class", "Python fundamentals", "i", 30, "p0-classes",
    "Implement class Vocab(tokens: list[str]) that assigns ids in first-seen order, reserving id 0 for '<unk>'. Support len(v), 'tok' in v, v['tok'] -> id (unknown -> 0), encode(list[str]) -> list[int] and decode(list[int]) -> list[str].",
    [["v = Vocab(['a','b','a']); v['b']", "2"], ["v.encode(['a','zzz'])", "[1, 0]"], ["len(v)", "3"]],
    ["Duplicates in the input must not create new ids", "decode of an unknown id raises KeyError"],
    ["Keep two structures: a dict token->id and a list id->token.", "__contains__ and __getitem__ are the dunder methods you need."],
    `
import pytest
from solution import Vocab

def test_ids_and_len():
    v = Vocab(["a", "b", "a"])
    assert len(v) == 3 and v["a"] == 1 and v["b"] == 2

def test_unknown():
    v = Vocab(["a"])
    assert v["nope"] == 0 and "nope" not in v and "a" in v

def test_round_trip():
    v = Vocab(["hello", "world"])
    assert v.decode(v.encode(["world", "hello"])) == ["world", "hello"]

def test_decode_bad_id():
    with pytest.raises(KeyError):
        Vocab(["a"]).decode([99])
`),
  X("py-batched-gen", "Batched generator", "Python fundamentals", "i", 20, "p0-iterators",
    "Write a generator batched(iterable, n) that yields lists of up to n items. It must work on any iterable, including infinite ones, without converting the whole input to a list.",
    [["list(batched(range(5), 2))", "[[0, 1], [2, 3], [4]]"], ["next(batched(itertools.count(), 3))", "[0, 1, 2]"]],
    ["n < 1 raises ValueError", "Do not use itertools.batched"],
    ["Get an iterator with iter() and pull items with next() inside a loop.", "itertools.islice(it, n) returns the next n items lazily."],
    `
import itertools, pytest
from solution import batched

def test_uneven():
    assert list(batched(range(5), 2)) == [[0, 1], [2, 3], [4]]

def test_infinite():
    assert next(batched(itertools.count(), 3)) == [0, 1, 2]

def test_empty():
    assert list(batched([], 4)) == []

def test_bad_n():
    with pytest.raises(ValueError):
        list(batched([1], 0))
`),
  X("py-timed-decorator", "@timed decorator", "Python fundamentals", "i", 25, "p0-decorators",
    "Write a decorator timed that records each call's duration in seconds (time.perf_counter) in a list attribute wrapper.durations, returns the wrapped function's result unchanged, and preserves __name__.",
    [["@timed\ndef f(x): return x*2\nf(3)", "6  (and f.durations has 1 float)"]],
    ["Use functools.wraps", "Must work for functions with *args and **kwargs"],
    ["The wrapper needs to be a closure; attach the list to the wrapper function object.", "Record the time in a finally block so failed calls are timed too."],
    `
from solution import timed

def test_result_and_duration():
    @timed
    def f(x, *, k=1):
        return x * k
    assert f(3, k=2) == 6
    assert len(f.durations) == 1 and f.durations[0] >= 0

def test_name_preserved():
    @timed
    def my_func():
        pass
    assert my_func.__name__ == "my_func"
`),

  // ---------------- Problem solving ----------------
  X("ps-two-sum", "Two-sum in O(n)", "Problem solving", "b", 15, undefined,
    "Write two_sum(nums: list[int], target: int) -> tuple[int, int] | None that returns indices (i, j), i < j, of two numbers adding up to target, or None. Must run in O(n).",
    [["two_sum([2, 7, 11, 15], 9)", "(0, 1)"], ["two_sum([1, 2], 7)", "None"]],
    ["One pass", "Same element cannot be used twice"],
    ["Store each number's index in a dict as you go.", "For each x, check whether target - x is already in the dict."],
    `
from solution import two_sum

def test_found():
    assert two_sum([2, 7, 11, 15], 9) == (0, 1)

def test_none():
    assert two_sum([1, 2], 7) is None

def test_duplicates():
    assert two_sum([3, 3], 6) == (0, 1)
`),
  X("ps-binary-search", "Binary search", "Problem solving", "b", 20, undefined,
    "Write binary_search(sorted_list, x) -> int returning the index of x or -1. Write pseudocode first, then code.",
    [["binary_search([1, 3, 5, 7], 5)", "2"], ["binary_search([1, 3], 2)", "-1"]],
    ["O(log n)", "No use of bisect"],
    ["Keep lo and hi pointers; loop while lo <= hi.", "Off-by-one errors usually come from hi = mid instead of mid - 1."],
    `
from solution import binary_search

def test_found():
    assert binary_search([1, 3, 5, 7], 5) == 2

def test_missing_and_empty():
    assert binary_search([1, 3], 2) == -1
    assert binary_search([], 1) == -1

def test_ends():
    xs = list(range(0, 100, 2))
    assert binary_search(xs, 0) == 0 and binary_search(xs, 98) == 49
`),
  X("ps-shortest-first", "Shortest-job-first scheduler", "Problem solving", "i", 35, undefined,
    "Requests arrive as (arrival_time, duration). One worker processes one at a time, always choosing the shortest available request (ties: earliest arrival). Write mean_wait(requests) -> float returning the mean waiting time (start − arrival).",
    [["mean_wait([(0, 5), (1, 1), (2, 1)])", "(0 + 4 + 4) / 3 = 2.6667"]],
    ["Use heapq", "The worker idles if nothing has arrived"],
    ["Sort requests by arrival; push arrived ones into a heap keyed by (duration, arrival).", "If the heap is empty, jump the clock to the next arrival."],
    `
import pytest
from solution import mean_wait

def test_example():
    assert mean_wait([(0, 5), (1, 1), (2, 1)]) == pytest.approx(8 / 3)

def test_idle_gap():
    assert mean_wait([(0, 1), (10, 1)]) == 0

def test_single():
    assert mean_wait([(3, 2)]) == 0
`),

  // ---------------- Debugging ----------------
  X("dbg-off-by-one", "Fix the moving average", "Debugging", "b", 20, "p0-breakpoints",
    "This function should return the moving average of window k, but it returns the wrong length and wrong values. Copy it into solution.py, find the bugs with breakpoint() (no print statements), and fix them.\n\ndef moving_average(xs, k):\n    out = []\n    for i in range(len(xs) - k):\n        out.append(sum(xs[i:i + k - 1]) / k)\n    return out",
    [["moving_average([1, 2, 3, 4], 2)", "[1.5, 2.5, 3.5]"]],
    ["Find the bug with the debugger before changing code", "Write a debugging note afterwards"],
    ["Compare len(out) with what you expect for len(xs)=4, k=2.", "Inspect the slice xs[i:i+k-1] in pdb — how many items does it contain?"],
    `
from solution import moving_average

def test_example():
    assert moving_average([1, 2, 3, 4], 2) == [1.5, 2.5, 3.5]

def test_window_equals_length():
    assert moving_average([2, 4], 2) == [3.0]
`),
  X("dbg-mutable-default", "The shared-history bug", "Debugging", "b", 15, "p0-args",
    "add_message(msg, history=[]) appends msg and returns history. Two separate conversations leak into each other. Reproduce the bug in a test, explain it in one sentence, and fix it.",
    [["add_message('hi'); add_message('yo')", "second call should return ['yo'], not ['hi', 'yo']"]],
    ["Keep the same signature for callers that pass history"],
    ["Default values are evaluated once, when the function is defined.", "Use None as the default and create a new list inside."],
    `
from solution import add_message

def test_independent_calls():
    assert add_message("hi") == ["hi"]
    assert add_message("yo") == ["yo"]

def test_explicit_history():
    h = ["a"]
    assert add_message("b", h) == ["a", "b"]
`),
  X("dbg-shape-bug", "Silent broadcasting bug", "Debugging", "i", 25, "p0-np-broadcast",
    "This normaliser should subtract each row's mean, but results are wrong for non-square inputs and silently wrong for some square ones.\n\ndef center_rows(x):\n    return x - x.mean(axis=1)\n\nFind the bug, fix it, and add a test that would have caught it.",
    [["center_rows(np.array([[1., 3.], [10., 20.]]))", "[[-1, 1], [-5, 5]]"]],
    ["Must work for any (n, d) array"],
    ["Print the shape of x.mean(axis=1). How does it broadcast against (n, d)?", "keepdims=True keeps the reduced axis as size 1."],
    `
import numpy as np
from solution import center_rows

def test_square():
    out = center_rows(np.array([[1., 3.], [10., 20.]]))
    assert np.allclose(out, [[-1, 1], [-5, 5]])

def test_rectangular():
    x = np.arange(12.).reshape(3, 4)
    assert np.allclose(center_rows(x).mean(axis=1), 0)
`),

  // ---------------- Data structures ----------------
  X("ds-lru-cache", "LRU cache", "Data structures", "i", 35, undefined,
    "Implement LRUCache(capacity) with get(key) -> value or None and put(key, value). When full, evict the least recently used key. Both operations must be O(1). (Prefix caches in inference servers use this idea.)",
    [["c = LRUCache(2); c.put(1,'a'); c.put(2,'b'); c.get(1); c.put(3,'c'); c.get(2)", "None (2 was evicted)"]],
    ["O(1) get and put", "You may use collections.OrderedDict"],
    ["OrderedDict.move_to_end(key) marks a key as most recently used.", "popitem(last=False) removes the oldest item."],
    `
from solution import LRUCache

def test_eviction():
    c = LRUCache(2)
    c.put(1, "a"); c.put(2, "b")
    assert c.get(1) == "a"
    c.put(3, "c")
    assert c.get(2) is None and c.get(3) == "c" and c.get(1) == "a"

def test_update_existing():
    c = LRUCache(1)
    c.put("k", 1); c.put("k", 2)
    assert c.get("k") == 2
`),
  X("ds-bracket-stack", "Balanced brackets", "Data structures", "b", 15, undefined,
    "Write is_balanced(s) -> bool for strings containing ()[]{} and other characters.",
    [["is_balanced('f(a[1]){}')", "True"], ["is_balanced('(]')", "False"]],
    ["O(n)"],
    ["Push opening brackets; on a closing bracket, the top of the stack must match.", "The stack must be empty at the end."],
    `
from solution import is_balanced

def test_cases():
    assert is_balanced("f(a[1]){}")
    assert not is_balanced("(]")
    assert not is_balanced("((")
    assert is_balanced("")
`),
  X("ds-bpe-pairs", "Most frequent adjacent pair", "Data structures", "i", 20, "p3-tokenisation",
    "The core of BPE. Write most_common_pair(ids: list[int]) -> tuple[int, int] | None returning the most frequent adjacent pair (ties: the pair seen first), and merge(ids, pair, new_id) -> list[int] that replaces every non-overlapping occurrence of pair with new_id.",
    [["most_common_pair([1, 2, 1, 2, 3])", "(1, 2)"], ["merge([1, 2, 1, 2, 3], (1, 2), 9)", "[9, 9, 3]"]],
    ["Do not use Counter.most_common", "merge scans left to right"],
    ["zip(ids, ids[1:]) gives adjacent pairs.", "In merge, when you match a pair, skip ahead by 2."],
    `
from solution import most_common_pair, merge

def test_pair():
    assert most_common_pair([1, 2, 1, 2, 3]) == (1, 2)
    assert most_common_pair([5]) is None

def test_merge():
    assert merge([1, 2, 1, 2, 3], (1, 2), 9) == [9, 9, 3]
    assert merge([1, 1, 1], (1, 1), 7) == [7, 1]
`),

  // ---------------- NumPy ----------------
  X("np-softmax", "Stable softmax", "NumPy", "i", 20, "p0-np-softmax",
    "Implement softmax(x, axis=-1, temperature=1.0) in NumPy. It must be numerically stable for large inputs and work on any number of dimensions.",
    [["softmax(np.array([1000., 1001., 1002.]))", "[0.090, 0.245, 0.665]"]],
    ["No loops", "temperature <= 0 raises ValueError"],
    ["Subtract x.max(axis, keepdims=True) before exp.", "Divide by temperature before subtracting the max."],
    `
import numpy as np, pytest
from solution import softmax

def test_sums_to_one():
    x = np.random.default_rng(0).normal(size=(4, 7))
    assert np.allclose(softmax(x).sum(-1), 1)

def test_stable():
    p = softmax(np.array([1000., 1001., 1002.]))
    assert np.all(np.isfinite(p)) and np.allclose(p, [0.09003057, 0.24472847, 0.66524096])

def test_shift_invariant():
    x = np.array([[1., 2., 3.]])
    assert np.allclose(softmax(x), softmax(x + 100))

def test_bad_temperature():
    with pytest.raises(ValueError):
        softmax(np.zeros(3), temperature=0)
`),
  X("np-cross-entropy", "Cross-entropy from logits", "NumPy", "i", 25, "p0-np-xent",
    "Implement cross_entropy(logits, targets) for logits (N, V) and integer targets (N,), returning the mean loss. Use a stable log-softmax (log-sum-exp). Targets equal to -100 must be ignored.",
    [["cross_entropy(np.zeros((2, 4)), np.array([0, 3]))", "log(4) ≈ 1.386"]],
    ["No loops over N", "If every target is ignored, return 0.0"],
    ["log_softmax = x - max - log(sum(exp(x - max))).", "Use a boolean mask for targets != -100 and fancy indexing logp[rows, targets]."],
    `
import numpy as np
from solution import cross_entropy

def test_uniform():
    assert np.isclose(cross_entropy(np.zeros((2, 4)), np.array([0, 3])), np.log(4))

def test_confident():
    logits = np.array([[100., 0., 0.]])
    assert cross_entropy(logits, np.array([0])) < 1e-6

def test_ignore_index():
    logits = np.zeros((2, 3))
    assert np.isclose(cross_entropy(logits, np.array([1, -100])), np.log(3))
`),
  X("np-pairwise", "Vectorised pairwise distances", "NumPy", "i", 25, "p0-np-broadcast",
    "Write pairwise_dist(a, b) for a (n, d) and b (m, d) returning the (n, m) matrix of Euclidean distances, fully vectorised with broadcasting.",
    [["pairwise_dist(np.array([[0,0]]), np.array([[3,4],[0,1]]))", "[[5., 1.]]"]],
    ["No Python loops", "Must match scipy/loop results with np.allclose"],
    ["a[:, None, :] - b[None, :, :] has shape (n, m, d).", "Square, sum over the last axis, then sqrt."],
    `
import numpy as np
from solution import pairwise_dist

def test_example():
    out = pairwise_dist(np.array([[0., 0.]]), np.array([[3., 4.], [0., 1.]]))
    assert np.allclose(out, [[5., 1.]])

def test_against_loops():
    rng = np.random.default_rng(1)
    a, b = rng.normal(size=(5, 3)), rng.normal(size=(4, 3))
    ref = np.array([[np.linalg.norm(x - y) for y in b] for x in a])
    assert np.allclose(pairwise_dist(a, b), ref)
`),

  // ---------------- Linear algebra ----------------
  X("la-matmul-loops", "Matrix multiply with loops", "Linear algebra", "b", 20, "p0-np-matmul",
    "Implement matmul(A, B) for plain Python lists of lists using three nested loops. Raise ValueError if inner dimensions don't match.",
    [["matmul([[1, 2]], [[3], [4]])", "[[11]]"]],
    ["No NumPy inside matmul"],
    ["Output is rows(A) × cols(B).", "C[i][j] = sum(A[i][k] * B[k][j] for k ...)."],
    `
import numpy as np, pytest
from solution import matmul

def test_small():
    assert matmul([[1, 2]], [[3], [4]]) == [[11]]

def test_random():
    rng = np.random.default_rng(0)
    A, B = rng.integers(-5, 5, (3, 4)), rng.integers(-5, 5, (4, 2))
    assert np.array_equal(np.array(matmul(A.tolist(), B.tolist())), A @ B)

def test_mismatch():
    with pytest.raises(ValueError):
        matmul([[1, 2]], [[1, 2]])
`),
  X("la-cosine-topk", "Cosine-similarity search", "Linear algebra", "i", 20, "p1-linalg",
    "Write top_k_similar(query (d,), corpus (n, d), k) -> list[int] returning indices of the k most cosine-similar rows, most similar first.",
    [["top_k_similar(np.array([1,0]), np.array([[0,1],[1,0.1],[-1,0]]), 1)", "[1]"]],
    ["Vectorised", "Handle k > n by returning all indices"],
    ["Normalise query and rows to unit length, then one matmul gives all similarities.", "np.argsort(-sims)[:k]."],
    `
import numpy as np
from solution import top_k_similar

def test_basic():
    corpus = np.array([[0., 1.], [1., 0.1], [-1., 0.]])
    assert top_k_similar(np.array([1., 0.]), corpus, 1) == [1]

def test_order_and_k():
    corpus = np.array([[1., 0.], [0.7, 0.7], [0., 1.]])
    assert top_k_similar(np.array([1., 0.]), corpus, 5) == [0, 1, 2]
`),
  X("la-numeric-grad", "Numerical gradient", "Linear algebra", "i", 25, "p1-calculus",
    "Write numeric_grad(f, x, eps=1e-5) returning the gradient of scalar function f at vector x using central differences. Use it to check the gradient of f(w) = sum((Xw - y)^2).",
    [["numeric_grad(lambda v: (v**2).sum(), np.array([1., -2.]))", "[2., -4.]"]],
    ["Do not modify x in place permanently"],
    ["(f(x + eps·e_i) − f(x − eps·e_i)) / (2·eps) for each unit vector e_i.", "Copy x before perturbing it."],
    `
import numpy as np
from solution import numeric_grad

def test_square():
    g = numeric_grad(lambda v: (v ** 2).sum(), np.array([1., -2.]))
    assert np.allclose(g, [2., -4.], atol=1e-6)

def test_least_squares():
    rng = np.random.default_rng(0)
    X, y, w = rng.normal(size=(5, 3)), rng.normal(size=5), rng.normal(size=3)
    analytic = 2 * X.T @ (X @ w - y)
    assert np.allclose(numeric_grad(lambda v: ((X @ v - y) ** 2).sum(), w), analytic, atol=1e-4)
`),

  // ---------------- PyTorch ----------------
  X("pt-training-loop", "Training loop from memory", "PyTorch", "i", 30, "p2-train-loop",
    "Write train(model, loader, epochs, lr) -> list[float] that trains with AdamW and cross-entropy and returns the mean loss per epoch. Write it from an empty file without looking anything up.",
    [["train(nn.Linear(2, 2), loader, 20, 0.1)", "losses decreasing, e.g. [0.71, 0.52, ...]"]],
    ["Call model.train()", "Zero gradients every step"],
    ["The five lines: forward, loss, zero_grad, backward, step.", "Accumulate loss.item() to compute the epoch mean."],
    `
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset
from solution import train

def test_loss_decreases():
    torch.manual_seed(0)
    X = torch.randn(200, 2)
    y = (X[:, 0] > 0).long()
    loader = DataLoader(TensorDataset(X, y), batch_size=32, shuffle=True)
    losses = train(nn.Linear(2, 2), loader, epochs=20, lr=0.1)
    assert len(losses) == 20 and losses[-1] < losses[0] * 0.6
`),
  X("pt-autograd-check", "Autograd vs hand gradient", "PyTorch", "i", 20, "p2-autograd",
    "For L = mean((x·w − y)²), write hand_grad(x, w, y) returning dL/dw computed by hand (no autograd), and show it equals the autograd result.",
    [["x (N, d), w (d,), y (N,)", "gradient of shape (d,)"]],
    ["No .backward() inside hand_grad"],
    ["d/dw mean(r²) with r = xw − y is (2/N)·xᵀr.", "Compare with torch.allclose."],
    `
import torch
from solution import hand_grad

def test_matches_autograd():
    torch.manual_seed(0)
    x, y = torch.randn(8, 3), torch.randn(8)
    w = torch.randn(3, requires_grad=True)
    ((x @ w - y) ** 2).mean().backward()
    assert torch.allclose(hand_grad(x, w.detach(), y), w.grad, atol=1e-6)
`),
  X("pt-param-count", "Count parameters by hand", "PyTorch", "b", 15, "p2-layers",
    "Write mlp_params(d_in, hidden, d_out) returning the parameter count of Linear(d_in, hidden) → ReLU → Linear(hidden, d_out), using only arithmetic. Check it against PyTorch.",
    [["mlp_params(784, 128, 10)", "101770"]],
    ["No torch inside mlp_params"],
    ["A Linear(a, b) layer has a·b weights plus b biases."],
    `
from torch import nn
from solution import mlp_params

def test_against_torch():
    for a, h, b in [(784, 128, 10), (3, 5, 2)]:
        m = nn.Sequential(nn.Linear(a, h), nn.ReLU(), nn.Linear(h, b))
        assert mlp_params(a, h, b) == sum(p.numel() for p in m.parameters())
`),

  // ---------------- Neural networks ----------------
  X("nn-mlp-numpy", "2-layer MLP forward + backward in NumPy", "Neural networks", "a", 60, "p2-autograd",
    "Implement forward(X, params) and backward(X, y, params) for Linear → ReLU → Linear → softmax cross-entropy in pure NumPy. backward returns a dict of gradients with the same keys as params (W1, b1, W2, b2).",
    [["X (N, d), y (N,) ints", "grads['W1'].shape == params['W1'].shape"]],
    ["Pure NumPy", "Verify with a numerical gradient check (relative error < 1e-5)"],
    ["Cache the hidden pre-activation for the ReLU mask.", "d(loss)/d(logits) = (softmax − one_hot) / N."],
    `
import numpy as np
from solution import forward, backward

def loss_fn(X, y, p):
    logits = forward(X, p)
    logits = logits - logits.max(1, keepdims=True)
    logp = logits - np.log(np.exp(logits).sum(1, keepdims=True))
    return -logp[np.arange(len(y)), y].mean()

def test_gradcheck():
    rng = np.random.default_rng(0)
    X, y = rng.normal(size=(6, 4)), rng.integers(0, 3, 6)
    p = {"W1": rng.normal(size=(4, 5)), "b1": np.zeros(5), "W2": rng.normal(size=(5, 3)), "b2": np.zeros(3)}
    g = backward(X, y, p)
    for k in p:
        num = np.zeros_like(p[k]); it = np.nditer(p[k], flags=["multi_index"])
        for _ in it:
            i = it.multi_index; old = p[k][i]
            p[k][i] = old + 1e-5; a = loss_fn(X, y, p)
            p[k][i] = old - 1e-5; b = loss_fn(X, y, p)
            p[k][i] = old; num[i] = (a - b) / 2e-5
        assert np.allclose(g[k], num, atol=1e-6), k
`),
  X("nn-layernorm", "LayerNorm from scratch", "Neural networks", "i", 20, "p3-block",
    "Implement layer_norm(x, gamma, beta, eps=1e-5) in PyTorch (without nn.LayerNorm or F.layer_norm), normalising over the last dimension.",
    [["x (B, T, C), gamma (C,), beta (C,)", "same shape as x"]],
    ["Use biased variance (unbiased=False)"],
    ["mean and var over dim=-1 with keepdim=True.", "(x − mean) / sqrt(var + eps) * gamma + beta."],
    `
import torch
from torch import nn
from solution import layer_norm

def test_matches_torch():
    torch.manual_seed(0)
    x = torch.randn(2, 5, 8)
    ln = nn.LayerNorm(8)
    with torch.no_grad():
        ln.weight.uniform_(); ln.bias.uniform_()
    assert torch.allclose(layer_norm(x, ln.weight, ln.bias), ln(x), atol=1e-5)
`),
  X("nn-rmsnorm", "RMSNorm", "Neural networks", "b", 15, "p3-modern",
    "Implement rms_norm(x, weight, eps=1e-6): x / sqrt(mean(x², last dim) + eps) * weight. Explain in a comment how it differs from LayerNorm.",
    [["rms_norm(torch.tensor([[3., 4.]]), torch.ones(2))", "≈ [[0.8485, 1.1314]]"]],
    ["No mean subtraction"],
    ["x.pow(2).mean(-1, keepdim=True)", "torch.rsqrt is convenient."],
    `
import torch
from solution import rms_norm

def test_value():
    out = rms_norm(torch.tensor([[3., 4.]]), torch.ones(2))
    assert torch.allclose(out, torch.tensor([[0.8485, 1.1314]]), atol=1e-4)

def test_unit_rms():
    x = torch.randn(4, 16)
    out = rms_norm(x, torch.ones(16))
    assert torch.allclose(out.pow(2).mean(-1), torch.ones(4), atol=1e-4)
`),

  // ---------------- Transformer components ----------------
  X("tf-attention", "Scaled dot-product attention", "Transformer components", "i", 30, "p3-attention",
    "Implement attention(q, k, v, causal=False) for tensors (B, H, T, D) without F.scaled_dot_product_attention. With causal=True, position t may only attend to positions ≤ t.",
    [["q, k, v of shape (2, 4, 8, 16)", "output (2, 4, 8, 16)"]],
    ["Scale by 1/sqrt(D)", "Mask with -inf before softmax"],
    ["scores = q @ k.transpose(-2, -1) / sqrt(D).", "torch.triu(torch.ones(T, T, dtype=torch.bool), diagonal=1) marks future positions."],
    `
import torch
import torch.nn.functional as F
from solution import attention

def test_matches_torch():
    torch.manual_seed(0)
    q, k, v = (torch.randn(2, 4, 8, 16) for _ in range(3))
    for causal in (False, True):
        ref = F.scaled_dot_product_attention(q, k, v, is_causal=causal)
        assert torch.allclose(attention(q, k, v, causal=causal), ref, atol=1e-5)

def test_causal_no_future_leak():
    torch.manual_seed(1)
    q, k, v = (torch.randn(1, 1, 5, 4) for _ in range(3))
    out1 = attention(q, k, v, causal=True)
    k2, v2 = k.clone(), v.clone(); k2[..., 4, :] += 10; v2[..., 4, :] += 10
    out2 = attention(q, k2, v2, causal=True)
    assert torch.allclose(out1[..., :4, :], out2[..., :4, :])
`),
  X("tf-split-heads", "Split and merge heads", "Transformer components", "b", 15, "p3-mha",
    "Implement split_heads(x, n_heads) mapping (B, T, C) → (B, H, T, C/H) and merge_heads(x) doing the exact reverse.",
    [["split_heads(torch.zeros(2, 5, 12), 3).shape", "(2, 3, 5, 4)"]],
    ["C not divisible by n_heads raises ValueError"],
    ["view(B, T, H, D) then transpose(1, 2).", "merge needs .contiguous() before view."],
    `
import torch, pytest
from solution import split_heads, merge_heads

def test_shapes_and_roundtrip():
    x = torch.randn(2, 5, 12)
    h = split_heads(x, 3)
    assert h.shape == (2, 3, 5, 4)
    assert torch.equal(merge_heads(h), x)

def test_head_content():
    x = torch.arange(12.).view(1, 1, 12)
    assert torch.equal(split_heads(x, 3)[0, 1, 0], torch.tensor([4., 5., 6., 7.]))

def test_bad():
    with pytest.raises(ValueError):
        split_heads(torch.zeros(1, 1, 10), 3)
`),
  X("tf-block-params", "Transformer parameter count", "Transformer components", "i", 25, "p4-param-count",
    "Write gpt_params(vocab, d_model, n_layers, n_heads, kv_heads, d_ff, tied=True) returning the parameter count of a Llama-style model: embeddings, per layer q/k/v/o projections (no bias, GQA-aware), SwiGLU MLP (3 matrices of d_model×d_ff), two RMSNorm weights per layer, a final norm, and an LM head unless tied.",
    [["gpt_params(1000, 64, 2, 4, 4, 256, tied=True)", "1000·64 + 2·(4·64² + 3·64·256 + 2·64) + 64"]],
    ["head_dim = d_model / n_heads", "k and v projections have kv_heads · head_dim outputs"],
    ["Write each term on its own line with a comment.", "Check against a real config later (e.g. Qwen2.5-0.5B) — note Qwen adds q/k/v biases."],
    `
from solution import gpt_params

def test_mha_tied():
    assert gpt_params(1000, 64, 2, 4, 4, 256, tied=True) == 1000*64 + 2*(4*64*64 + 3*64*256 + 2*64) + 64

def test_gqa_untied():
    d, h, kv, ff = 64, 8, 2, 128
    hd = d // h
    attn = d*d + 2*d*(kv*hd) + d*d
    expected = 500*d + 3*(attn + 3*d*ff + 2*d) + d + 500*d
    assert gpt_params(500, d, 3, h, kv, ff, tied=False) == expected
`),

  // ---------------- Inference algorithms ----------------
  X("inf-top-k-top-p", "Top-k and top-p filtering", "Inference algorithms", "i", 30, "p5-genloop",
    "Implement filter_logits(logits (V,), top_k=0, top_p=1.0) returning logits where filtered-out entries are -inf. top_k=0 and top_p=1.0 mean 'disabled'. Top-p keeps the smallest set of tokens whose cumulative probability ≥ top_p (always keep at least one).",
    [["filter_logits(torch.tensor([1., 2., 3.]), top_k=2)", "[-inf, 2., 3.]"]],
    ["Apply top-k before top-p", "Do not modify the input in place"],
    ["torch.topk gives the k-th largest value as a threshold.", "Sort probabilities descending, cumsum, and drop tokens where cumsum − p > top_p."],
    `
import torch
from solution import filter_logits

def test_top_k():
    out = filter_logits(torch.tensor([1., 2., 3.]), top_k=2)
    assert torch.isinf(out[0]) and torch.equal(out[1:], torch.tensor([2., 3.]))

def test_top_p_keeps_head():
    logits = torch.log(torch.tensor([0.5, 0.3, 0.15, 0.05]))
    out = filter_logits(logits, top_p=0.7)
    assert torch.isfinite(out[:2]).all() and torch.isinf(out[2:]).all()

def test_disabled():
    x = torch.randn(10)
    assert torch.equal(filter_logits(x), x)
`),
  X("inf-greedy-loop", "Greedy decoding loop", "Inference algorithms", "i", 30, "p5-genloop",
    "Given next_logits(ids: list[int]) -> torch.Tensor (V,), write greedy_generate(next_logits, prompt, max_new_tokens, eos_id) returning the generated ids (excluding the prompt), stopping at eos_id (included) or the limit. Then write a streaming version as a generator.",
    [["fake model that always prefers (last_id + 1) % 5", "greedy_generate(f, [0], 3, eos_id=99) == [1, 2, 3]"]],
    ["Do not mutate the prompt list"],
    ["Copy the prompt; loop up to max_new_tokens; argmax; append; check EOS."],
    `
import torch
from solution import greedy_generate

def fake(ids):
    v = torch.zeros(5); v[(ids[-1] + 1) % 5] = 1.0
    return v

def test_limit():
    p = [0]
    assert greedy_generate(fake, p, 3, eos_id=99) == [1, 2, 3] and p == [0]

def test_eos():
    assert greedy_generate(fake, [1], 10, eos_id=3) == [2, 3]
`),
  X("inf-kv-memory", "KV-cache memory calculator", "Inference algorithms", "b", 15, "p5-kv",
    "Write kv_cache_bytes(n_layers, kv_heads, head_dim, seq_len, batch, bytes_per_elem=2) and use it to compute the KV cache of a model with 24 layers, 2 KV heads, head_dim 64 at 32,768 tokens in fp16.",
    [["kv_cache_bytes(24, 2, 64, 32768, 1)", "402,653,184 bytes (384 MiB)"]],
    ["Remember both K and V"],
    ["2 × layers × kv_heads × head_dim × seq_len × batch × bytes."],
    `
from solution import kv_cache_bytes

def test_example():
    assert kv_cache_bytes(24, 2, 64, 32768, 1) == 402_653_184

def test_batch_scales_linearly():
    assert kv_cache_bytes(2, 4, 8, 10, 3) == 3 * kv_cache_bytes(2, 4, 8, 10, 1)
`),
  X("inf-int4-group", "Group-wise INT4 quantisation", "Inference algorithms", "a", 40, "p6-groupwise",
    "Implement quantize_int4(w (N,), group_size) -> (q int8 array in [-8, 7], scales) and dequantize(q, scales, group_size) using symmetric per-group scales. Show that error with group_size=32 is lower than per-tensor (group_size=N) on weights with outliers.",
    [["w with N divisible by group_size", "dequantize(*quantize_int4(w, 32), 32) ≈ w"]],
    ["scale = max(|w_group|) / 7", "N must be divisible by group_size (else ValueError)"],
    ["Reshape to (N/group, group) so each row is a group.", "np.clip(np.round(w / scale), -8, 7)."],
    `
import numpy as np, pytest
from solution import quantize_int4, dequantize

def test_roundtrip_error_small():
    w = np.random.default_rng(0).normal(size=256).astype(np.float32)
    q, s = quantize_int4(w, 32)
    assert q.min() >= -8 and q.max() <= 7
    assert np.abs(dequantize(q, s, 32) - w).max() <= np.abs(w).max() / 7

def test_groups_beat_per_tensor_with_outlier():
    w = np.random.default_rng(1).normal(size=256).astype(np.float32); w[3] = 50
    err = lambda g: np.mean((dequantize(*quantize_int4(w, g), g) - w) ** 2)
    assert err(32) < err(256)

def test_bad_size():
    with pytest.raises(ValueError):
        quantize_int4(np.zeros(10), 4)
`),

  // ---------------- Benchmarking ----------------
  X("bench-helper", "Benchmark helper with percentiles", "Benchmarking", "b", 25, "p0-benchmarking",
    "Write bench(fn, *args, warmup=3, runs=20) -> dict with keys median, p95, min, mean (seconds). Warm-up runs are not recorded.",
    [["bench(sum, range(1000))", "{'median': 1.2e-05, 'p95': ..., ...}"]],
    ["Use time.perf_counter", "p95 via numpy.percentile or statistics.quantiles"],
    ["Run fn warmup times first, then time each of the runs separately."],
    `
from solution import bench

calls = []
def f():
    calls.append(1)

def test_keys_and_counts():
    r = bench(f, warmup=2, runs=5)
    assert set(r) >= {"median", "p95", "min", "mean"}
    assert len(calls) == 7
    assert r["min"] <= r["median"] <= r["p95"]
`),
  X("bench-ttft", "TTFT and inter-token latency", "Benchmarking", "i", 30, "p5-metrics",
    "Write measure_stream(gen) that consumes a token generator and returns {'ttft': seconds to first token, 'itl_mean': mean gap between later tokens, 'tokens': count, 'tps': tokens per second over the whole run}.",
    [["a generator that sleeps 0.2s then yields 5 tokens 0.01s apart", "ttft ≈ 0.2, itl_mean ≈ 0.01"]],
    ["Empty generator → ttft None, tokens 0"],
    ["Record a timestamp after each next().", "ITL is the mean of differences between consecutive timestamps."],
    `
import time, pytest
from solution import measure_stream

def gen():
    time.sleep(0.2)
    for i in range(5):
        if i: time.sleep(0.01)
        yield i

def test_metrics():
    m = measure_stream(gen())
    assert m["tokens"] == 5
    assert m["ttft"] == pytest.approx(0.2, abs=0.05)
    assert m["itl_mean"] == pytest.approx(0.01, abs=0.01)

def test_empty():
    m = measure_stream(iter([]))
    assert m["tokens"] == 0 and m["ttft"] is None
`),
  X("bench-bandwidth", "Predict decode speed from bandwidth", "Benchmarking", "i", 20, "p5-roofline",
    "Write max_decode_tps(params, bytes_per_param, bandwidth_gb_s) returning the memory-bandwidth upper bound on batch-1 decode tokens/sec (each token reads every weight once). Use it for 1.5B params at fp16 and 4-bit on a 120 GB/s machine, then compare with a real measurement.",
    [["max_decode_tps(1.5e9, 2, 120)", "40.0"]],
    ["Use GB = 1e9 bytes"],
    ["tokens/sec ≈ bandwidth / model bytes."],
    `
import pytest
from solution import max_decode_tps

def test_fp16():
    assert max_decode_tps(1.5e9, 2, 120) == pytest.approx(40.0)

def test_int4_is_4x_faster():
    assert max_decode_tps(1.5e9, 0.5, 120) == pytest.approx(4 * max_decode_tps(1.5e9, 2, 120))
`),
];

export const exerciseById = (id: string) => EXERCISES.find((e) => e.id === id);

import type { Difficulty, InterviewQ } from "@/lib/types";

const L: Record<string, Difficulty> = { b: "beginner", i: "intermediate", a: "advanced" };
let n = 0;
const Q = (topic: string, level: "b" | "i" | "a", q: string, points: string[]): InterviewQ => ({ id: `q${++n}`, topic, level: L[level], q, points });

export const INTERVIEW: InterviewQ[] = [
  // Python
  Q("Python", "b", "What is the difference between a list and a tuple, and when would you use each?", [
    "Lists are mutable, tuples immutable", "Tuples are hashable (if contents are) so can be dict keys", "Tuples signal fixed-structure records; lists for homogeneous growing collections"]),
  Q("Python", "i", "What is a generator and why would you use one to stream tokens?", [
    "A function with yield returns a lazy iterator", "Produces values one at a time without holding all in memory", "Natural fit for streaming: consumer receives each token as soon as it's produced"]),
  Q("Python", "i", "Explain the mutable default argument problem.", [
    "Defaults are evaluated once at function definition", "A list/dict default is shared across calls", "Use None and create inside the function"]),
  Q("Python", "i", "How does a decorator work? Write one that times a function.", [
    "A decorator is a function taking a function and returning a wrapper", "@d is sugar for f = d(f)", "Use functools.wraps to preserve metadata; time with perf_counter"]),

  // NumPy
  Q("NumPy", "b", "What is broadcasting? Give the rule.", [
    "Align shapes from the trailing dimension", "Dimensions are compatible if equal or one is 1", "Size-1 axes are stretched without copying"]),
  Q("NumPy", "i", "Why is vectorised NumPy code faster than a Python loop?", [
    "The loop runs in compiled C over contiguous memory", "Avoids per-element interpreter overhead and boxing", "Can use SIMD and BLAS"]),
  Q("NumPy", "i", "How do you implement a numerically stable softmax?", [
    "Subtract the max along the axis before exp", "Softmax is invariant to adding a constant", "Prevents overflow of exp for large logits"]),
  Q("NumPy", "b", "When does indexing return a view vs a copy?", [
    "Basic slicing returns a view", "Fancy (integer array) and boolean indexing return copies", "Check with np.shares_memory"]),

  // PyTorch
  Q("PyTorch", "b", "Walk through the five steps of a training loop.", [
    "Forward pass", "Compute loss", "optimizer.zero_grad()", "loss.backward()", "optimizer.step()"]),
  Q("PyTorch", "i", "What do model.eval() and torch.no_grad() each do?", [
    "eval() switches layers like dropout/batchnorm to inference behaviour", "no_grad() disables graph recording to save memory and time", "They are independent; use both for evaluation"]),
  Q("PyTorch", "i", "Why might your code be slow on MPS or CUDA even though the GPU is fast?", [
    "Host-device transfers in the loop", "Small kernels dominated by launch overhead", "Timing without synchronisation gives misleading numbers", "Unsupported ops falling back to CPU"]),
  Q("PyTorch", "i", "How does autograd compute gradients?", [
    "Records operations into a dynamic graph during forward", "backward() applies the chain rule in reverse topological order", "Accumulates into .grad of leaf tensors"]),

  // Neural networks
  Q("Neural networks", "b", "Why do neural networks need non-linear activations?", [
    "Stacked linear layers collapse to one linear map", "Non-linearity lets networks represent complex functions"]),
  Q("Neural networks", "i", "How do you detect overfitting and what do you do about it?", [
    "Training loss falls while validation loss rises", "More data, regularisation (weight decay, dropout), early stopping, smaller model"]),
  Q("Neural networks", "i", "What happens if the learning rate is too high or too low?", [
    "Too high: loss oscillates or diverges", "Too low: very slow convergence, may stall", "Warm-up and schedules help"]),
  Q("Neural networks", "i", "Explain backpropagation in plain words.", [
    "Compute the loss, then propagate its sensitivity backwards layer by layer", "Each layer multiplies the incoming gradient by its local derivative (chain rule)", "Gives the gradient of the loss for every parameter in one backward pass"]),

  // Transformers
  Q("Transformers", "i", "Explain self-attention with shapes.", [
    "Project x (B,T,C) to Q, K, V", "Scores = QKᵀ/√d → (B,H,T,T)", "Softmax over keys, multiply by V → (B,H,T,D), merge heads", "Each token mixes information from others"]),
  Q("Transformers", "b", "Why is the causal mask needed?", [
    "Training predicts the next token for every position in parallel", "Without the mask a position could see the answer", "Mask sets future scores to −inf"]),
  Q("Transformers", "i", "Why divide attention scores by √d?", [
    "Dot products grow with dimension", "Large scores saturate softmax and shrink gradients", "Scaling keeps variance roughly constant"]),
  Q("Transformers", "a", "What changed from GPT-2 to modern small LLMs?", [
    "RMSNorm instead of LayerNorm, pre-norm", "SwiGLU MLPs", "RoPE position embeddings", "Grouped-query attention", "Often tied embeddings in small models"]),

  // SLMs
  Q("SLMs", "i", "Estimate the parameters of a model with vocab 32k, d_model 2048, 24 layers.", [
    "Embeddings ≈ 32k × 2048 ≈ 65M", "Per layer ≈ 12·d² ≈ 50M → ×24 ≈ 1.2B", "Total ≈ 1.3B (varies with MLP ratio, GQA, tying)"]),
  Q("SLMs", "i", "How does knowledge distillation work and why does it help small models?", [
    "Student matches teacher's soft probability distribution (KL loss with temperature)", "Soft labels carry information about similar classes/tokens", "Also common: training on teacher-generated data"]),
  Q("SLMs", "i", "What is LoRA and why is it memory-efficient?", [
    "Freezes base weights, learns low-rank update W + BA", "Trains far fewer parameters, so optimizer state is tiny", "Adapters can be merged or swapped at inference"]),
  Q("SLMs", "a", "When would you choose a fine-tuned 0.5B model over a large hosted model?", [
    "Narrow, well-defined task", "Latency, cost, privacy or offline requirements", "Need for on-device deployment", "Only if evaluation shows acceptable quality"]),

  // Inference
  Q("Inference", "b", "What is the difference between prefill and decode?", [
    "Prefill processes the whole prompt in parallel; compute-bound", "Decode generates one token per step; memory-bound at small batch", "Prefill drives TTFT, decode drives inter-token latency"]),
  Q("Inference", "i", "What is the KV cache, and how big is it?", [
    "Stores past keys and values so each decode step only processes the new token", "Size = 2 × layers × kv_heads × head_dim × seq_len × batch × bytes", "Grows linearly with context and batch"]),
  Q("Inference", "a", "Why is decoding memory-bandwidth-bound and what does that imply?", [
    "Each token must read all weights; few FLOPs per byte at batch 1", "tokens/sec ≲ bandwidth ÷ model bytes", "Quantisation and batching help; faster compute alone does not"]),
  Q("Inference", "a", "Explain continuous batching.", [
    "Scheduler adds and removes requests every decode step", "No waiting for the longest sequence in a static batch", "Greatly improves GPU utilisation and throughput"]),
  Q("Inference", "a", "How does speculative decoding speed up generation without changing outputs?", [
    "Draft model proposes k tokens", "Target model verifies all k in one forward pass", "Rejection sampling keeps the target distribution", "Speedup depends on acceptance rate"]),

  // Quantisation
  Q("Quantisation", "b", "Why does quantisation speed up LLM decoding?", [
    "Fewer bytes per weight to read from memory", "Decode is memory-bound, so less data = faster", "Also lets bigger models fit in RAM"]),
  Q("Quantisation", "i", "What is group-wise quantisation and why is it used?", [
    "One scale per small block of weights (e.g. 32–128)", "Limits the damage from outliers", "Costs a little extra storage for scales"]),
  Q("Quantisation", "i", "PTQ vs QAT?", [
    "PTQ quantises a trained model, often with calibration data; cheap", "QAT simulates quantisation during training; better quality at low bits, more expensive"]),
  Q("Quantisation", "a", "What problem do GPTQ and AWQ each address?", [
    "GPTQ: quantise layer by layer while compensating error using second-order information", "AWQ: protect salient weight channels identified by activation magnitudes", "Both target good 3–4-bit weight-only quantisation"]),

  // Memory optimisation
  Q("Memory optimisation", "i", "Will a 7B model run on a 16 GB laptop?", [
    "fp16 weights ≈ 14 GB — too tight with the OS and KV cache", "4-bit ≈ 3.5–4.5 GB — fits with room for KV cache", "Check context length since KV cache grows with it"]),
  Q("Memory optimisation", "i", "Name three ways to reduce KV-cache memory.", [
    "Grouped-/multi-query attention", "KV-cache quantisation", "Paged allocation (less fragmentation), sliding window or eviction"]),
  Q("Memory optimisation", "a", "What is memory fragmentation in LLM serving and how does PagedAttention help?", [
    "Pre-allocating max length per request wastes memory", "PagedAttention allocates fixed-size blocks on demand", "Blocks can be shared (e.g. common prefixes)"]),
  Q("Memory optimisation", "i", "What is unified memory on Apple Silicon and why does it matter for inference?", [
    "CPU and GPU share one physical memory pool", "No copies between host and device", "Large models fit if total RAM allows; bandwidth is shared"]),

  // Runtime systems
  Q("Runtime systems", "i", "What does an inference runtime do?", [
    "Loads model format and plans memory", "Dispatches kernels to a backend (CPU/Metal/CUDA)", "Runs prefill/decode, manages KV cache", "Schedules and batches requests"]),
  Q("Runtime systems", "i", "Compare llama.cpp, Ollama and vLLM.", [
    "llama.cpp: C/C++ engine, GGUF, strong on CPU/Apple, local-first", "Ollama: user-friendly manager/server built on llama.cpp-derived code", "vLLM: GPU server engine focused on throughput (PagedAttention, continuous batching)"]),
  Q("Runtime systems", "i", "What is in a GGUF file?", [
    "Header and version", "Metadata key-values (architecture, tokenizer, hyperparameters)", "Tensor info and aligned tensor data, possibly quantised"]),
  Q("Runtime systems", "a", "How would you benchmark two runtimes fairly?", [
    "Same model weights/precision, prompt set and sampling settings", "Warm-up, repeated runs, median and p95", "Report TTFT, tokens/sec, memory and versions"]),

  // AI infrastructure
  Q("AI infrastructure", "i", "Which metrics would you put on an LLM serving dashboard?", [
    "TTFT and inter-token latency (p50/p95)", "Throughput (tokens/sec, requests/sec)", "Queue depth and concurrency", "Memory/KV-cache usage, error and timeout rates"]),
  Q("AI infrastructure", "i", "How do you handle overload in an inference API?", [
    "Bounded queue and concurrency limits", "Reject with 429 rather than queue forever", "Timeouts and cancellation on disconnect", "Autoscaling where possible"]),
  Q("AI infrastructure", "a", "Tensor vs pipeline parallelism?", [
    "Tensor: split each layer's matrices across devices; heavy communication per layer", "Pipeline: split layers into stages; bubbles but less communication", "Data parallel replicas for throughput"]),
  Q("AI infrastructure", "a", "Design a system to serve a 1B model to 1,000 users with p95 TTFT under 500 ms.", [
    "Estimate load and tokens/sec per replica from benchmarks", "Continuous-batching engine, quantised weights", "Load balancer, queue limits, autoscaling", "Metrics and alerts on TTFT"]),
];

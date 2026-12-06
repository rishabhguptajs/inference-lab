export interface Role {
  id: string;
  title: string;
  summary: string;
  topics: string[]; // topic ids that provide evidence
  projects: string[]; // project ids
  signals: string[]; // what hiring managers look for
}

export const ROLES: Role[] = [
  {
    id: "ai-infra",
    title: "AI Infrastructure Engineer",
    summary: "Builds and operates the systems that train and serve models: compute, scheduling, serving, observability.",
    topics: ["p0-benchmarking", "p5-serving", "p5-batching", "p7-apis", "p7-monitoring", "p7-vllm", "p7-distributed"],
    projects: ["inference-bench", "serving-api", "monitoring"],
    signals: ["A serving system you built and load-tested", "Clear benchmark write-ups with methodology", "Comfort with Linux, containers and GPUs (learn after this curriculum)"],
  },
  {
    id: "inference",
    title: "Inference Engineer",
    summary: "Makes models faster and cheaper to run: latency, throughput, memory, batching, kernels and runtimes.",
    topics: ["p5-what", "p5-metrics", "p5-kv", "p5-roofline", "p5-batching", "p5-speculative", "p6-groupwise", "p7-vllm", "p7-llamacpp"],
    projects: ["inference-bench", "kv-cache", "decoder", "quant-compare"],
    signals: ["You can explain prefill vs decode and memory-bound decoding with numbers", "A KV cache implementation", "Contributions or deep issues on llama.cpp / vLLM"],
  },
  {
    id: "ml-systems",
    title: "ML Systems Engineer",
    summary: "Works at the boundary of models and hardware: training efficiency, memory, compilers and runtimes.",
    topics: ["p2-tensors", "p2-autograd", "p5-roofline", "p5-hardware", "p6-groupwise", "p7-monitoring", "p8-unified"],
    projects: ["pytorch-pipeline", "tiny-lm", "quant-compare", "on-device"],
    signals: ["Profiling-driven optimisation stories", "Understanding of memory hierarchy and FLOPs", "C++/CUDA exposure (a follow-on goal)"],
  },
  {
    id: "applied-ai",
    title: "Applied AI Engineer",
    summary: "Ships AI features end to end: model choice, fine-tuning, evaluation, serving and product integration.",
    topics: ["p4-families", "p4-lora", "p4-eval", "p4-tradeoffs", "p5-serving", "p8-offline"],
    projects: ["slm-finetune", "serving-api", "on-device"],
    signals: ["Shipped demos with evaluation evidence", "Pragmatic model selection with cost/latency reasoning"],
  },
  {
    id: "platform",
    title: "AI Platform Engineer",
    summary: "Builds internal platforms for model deployment, evaluation and monitoring used by other teams.",
    topics: ["p0-git", "p0-benchmarking", "p5-serving", "p7-apis", "p7-monitoring", "p4-eval"],
    projects: ["serving-api", "monitoring", "inference-bench"],
    signals: ["API design and reliability thinking", "Metrics, dashboards and alerting", "Reproducible experiment infrastructure"],
  },
  {
    id: "slm",
    title: "SLM Engineer",
    summary: "Designs, trains, distils and adapts small language models for specific domains and devices.",
    topics: ["p3-gpt", "p4-what-small", "p4-param-count", "p4-distillation", "p4-data", "p4-lora", "p4-eval", "p9-reproduce"],
    projects: ["tiny-lm", "slm-inspector", "slm-finetune"],
    signals: ["A small model you trained and evaluated", "Data curation decisions you can defend", "Reading and reproducing SLM papers"],
  },
  {
    id: "optimisation",
    title: "Model Optimisation Engineer",
    summary: "Compresses and accelerates models: quantisation, distillation, format conversion and benchmarking.",
    topics: ["p6-int8", "p6-groupwise", "p6-methods", "p6-gguf", "p6-report", "p4-distillation", "p8-mlx", "p8-crossplatform"],
    projects: ["quant-compare", "on-device", "inference-bench"],
    signals: ["Quality vs speed trade-off reports", "Hands-on with GGUF, MLX and at least one other format", "Understanding of quantisation error and calibration"],
  },
];

export interface Skill {
  id: string;
  label: string;
  topics: string[];
}

export const SKILLS: Skill[] = [
  { id: "python", label: "Python engineering", topics: ["p0-classes", "p0-iterators", "p0-decorators", "p0-exceptions"] },
  { id: "tools", label: "Testing, debugging & Git", topics: ["p0-pytest", "p0-breakpoints", "p0-git", "p0-benchmarking"] },
  { id: "numpy", label: "NumPy & numerics", topics: ["p0-np-broadcast", "p0-np-dtypes", "p0-np-softmax", "p0-np-xent"] },
  { id: "math", label: "Maths for ML", topics: ["p1-linalg", "p1-calculus", "p1-gd", "p1-prob"] },
  { id: "pytorch", label: "PyTorch & training", topics: ["p2-autograd", "p2-train-loop", "p2-val-loop", "p2-mlp"] },
  { id: "transformers", label: "Transformer internals", topics: ["p3-attention", "p3-mha", "p3-block", "p3-gpt"] },
  { id: "slm", label: "SLM training & adaptation", topics: ["p4-distillation", "p4-lora", "p4-data", "p4-eval"] },
  { id: "inference", label: "Inference fundamentals", topics: ["p5-what", "p5-genloop", "p5-kv", "p5-metrics"] },
  { id: "perf", label: "Performance engineering", topics: ["p5-roofline", "p5-batching", "p7-monitoring", "p0-benchmarking"] },
  { id: "quant", label: "Quantisation", topics: ["p6-int8", "p6-groupwise", "p6-gguf", "p6-report"] },
  { id: "runtimes", label: "Runtimes & serving", topics: ["p7-llamacpp", "p7-vllm", "p7-apis", "p5-serving"] },
  { id: "edge", label: "On-device AI", topics: ["p8-unified", "p8-mlx", "p8-crossplatform", "p8-offline"] },
  { id: "research", label: "Research skills", topics: ["p9-reading", "p9-reproduce", "p9-frontier", "p9-communication"] },
];

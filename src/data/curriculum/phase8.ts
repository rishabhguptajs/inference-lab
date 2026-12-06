import type { Phase } from "@/lib/types";
import { T } from "./helpers";

export const phase8: Phase = {
  id: "p8",
  num: 8,
  title: "On-device & edge AI",
  short: "On-device",
  goal: "Run SLMs well on constrained hardware, starting with your MacBook Air M4, and know which tools run where.",
  targetDays: 5,
  outcome:
    "You can run and benchmark SLMs with MLX and llama.cpp on Apple Silicon, explain which runtimes are Apple-only, hardware-specific or cross-platform, and ship a small offline AI app.",
  projectIds: ["on-device"],
  modules: [
    {
      id: "p8-edge",
      title: "On-device inference",
      summary: "Memory, power and the Apple / cross-platform runtime landscape.",
      topics: [
        T("p8-constraints", "On-device constraints: memory, power, load time", {
          what: "On laptops and phones, models compete with apps for RAM, sustained load causes thermal throttling and battery drain, and load time affects user experience as much as tokens/sec.",
          why: "These constraints decide which model size and quantisation you can actually ship.",
          pre: ["p6-report"], h: 1, d: "i", p: "m",
          res: ["asitop (Apple Silicon performance monitor)", "https://github.com/tlkh/asitop"],
          ex: "Run a 10-minute sustained generation on your Mac. Record tokens/sec every 30 seconds, plus cold vs warm model load time. Watch power and GPU usage with asitop or powermetrics.",
          cr: "You have data showing load time, sustained speed and any thermal throttling on your Mac.",
          explain: "Why might a model that benchmarks well for 30 seconds feel slow after 10 minutes on a fanless laptop?",
          tasks: [
            "Measure cold vs warm load time for one model.",
            "Run a 10-minute sustained test and log tokens/sec over time.",
          ],
          q: ["What is thermal throttling?", "Why does load time matter for on-device apps?"],
        }),
        T("p8-unified", "Apple Silicon unified memory and Metal", {
          what: "CPU, GPU and Neural Engine share one memory pool, so no copies are needed between them. Metal is Apple's GPU API, used by llama.cpp, MLX and PyTorch MPS.",
          why: "This is why a 16 GB MacBook can run models that wouldn't fit on many discrete GPUs, and what limits it.",
          pre: ["p5-hardware"], h: 1, d: "i", p: "m",
          res: ["Apple: Metal", "https://developer.apple.com/metal/"],
          ex: "Find how much of your 16 GB macOS lets the GPU use, and test the largest model that loads with llama.cpp Metal without swapping.",
          cr: "You know your machine's practical model-size limit and can explain why.",
          explain: "What does unified memory remove compared with a discrete GPU, and what limit remains?",
          tasks: [
            "Load progressively larger GGUF models and note where swapping starts.",
            "Write a short note on Metal's role in llama.cpp, MLX and MPS.",
          ],
          q: ["Which Apple frameworks use Metal for ML?"],
        }),
        T("p8-mlx", "MLX and mlx-lm", {
          what: "MLX is Apple's array framework for Apple Silicon with a NumPy-like API, lazy evaluation and unified memory. mlx-lm runs, quantises and LoRA fine-tunes LLMs with it. Apple Silicon only.",
          why: "It's often the fastest way to run and fine-tune models on a Mac, and Apple-focused SLM work relies on it.",
          pre: ["p8-unified", "p6-groupwise"], h: 2, d: "i", p: "m",
          res: ["MLX repository", "https://github.com/ml-explore/mlx"],
          ex: "Use mlx-lm to download/convert a model and quantise it to 4-bit. Generate text and compare tokens/sec and memory with llama.cpp Q4_K_M on the same model.",
          cr: "A fair MLX vs llama.cpp comparison on your Mac with exact versions.",
          explain: "What is lazy evaluation in MLX and why does it help?",
          tasks: [
            "Write your softmax and attention in MLX and compare to NumPy.",
            "Convert and 4-bit quantise a model with mlx-lm and generate text.",
            "Benchmark MLX vs llama.cpp on the same model.",
          ],
          q: ["Is MLX cross-platform?", "What does mx.eval() do?"],
        }),
        T("p8-crossplatform", "Core ML, ONNX Runtime and LiteRT", {
          what: "Core ML is Apple's on-device framework (can use the Neural Engine) with coremltools for conversion; ONNX Runtime runs ONNX models across platforms and hardware; LiteRT (formerly TensorFlow Lite) targets Android, iOS and embedded devices.",
          why: "Shipping to phones and other devices requires knowing which format and runtime each platform supports.",
          pre: ["p8-mlx"], h: 1.5, d: "i", p: "u",
          res: ["ONNX Runtime documentation", "https://onnxruntime.ai/docs/"],
          ex: "Export a small PyTorch model (your Phase 2 classifier) to ONNX and run it with ONNX Runtime; then convert it to Core ML with coremltools. Compare outputs and latency.",
          cr: "Both conversions match PyTorch outputs within tolerance, and you have a table of which runtime is Apple-only, cross-platform or mobile-focused.",
          explain: "If you had to ship one model to iOS, Android and a Linux server, what would you choose?",
          tasks: [
            "Export a model to ONNX and run it with ONNX Runtime.",
            "Convert the same model to Core ML and check outputs match.",
            "Make a platform/runtime compatibility table (Apple-only, hardware-specific, cross-platform).",
          ],
          q: ["What is the Neural Engine?", "What is LiteRT?"],
        }),
        T("p8-offline", "Build a small offline AI app", {
          what: "Package a quantised SLM with a simple interface that works with no network: model download/storage, loading, streaming output and sensible defaults.",
          why: "Shipping something real ties every phase together and is strong startup and portfolio evidence.",
          pre: ["p8-mlx", "p7-apis"], h: 2, d: "i", p: "m",
          res: ["mlx-lm repository", "https://github.com/ml-explore/mlx-lm"],
          ex: "Build an offline CLI or small local web app on your fine-tuned or chosen SLM: streams answers, shows tokens/sec, and works with Wi-Fi off.",
          cr: "The app works with networking disabled and has a README with model, quantisation and performance numbers.",
          explain: "What were the three hardest trade-offs in making it work offline?",
          tasks: [
            "Build the offline app with streaming output.",
            "Test it with Wi-Fi off and record performance.",
            "Publish it with a README and a short demo video or GIF.",
          ],
          q: ["What must be bundled for full offline use?"],
        }),
      ],
    },
  ],
};

import type { Phase } from "@/lib/types";
import { T } from "./helpers";
import { toolkitModules } from "./toolkit";

const PT = "https://pytorch.org/tutorials/beginner/basics";

export const phase2: Phase = {
  id: "p2",
  num: 2,
  title: "PyTorch & neural networks",
  short: "PyTorch",
  goal: "Understand how a neural network learns, and write a clean PyTorch training loop on your Mac.",
  targetDays: 10,
  outcome:
    "You can build, train, validate and checkpoint a small network in PyTorch on CPU or Apple's MPS backend, and explain backpropagation without hand-waving.",
  projectIds: ["tiny-nn", "pytorch-pipeline"],
  modules: [
    ...toolkitModules,
    {
      id: "p2-pytorch",
      title: "Neural networks in PyTorch",
      summary: "Tensors, autograd, layers and the training loop — the core loop behind every model you will ever touch.",
      topics: [
        T("p2-tensors", "Tensors and devices (CPU / MPS)", {
          what: "torch.Tensor is NumPy's ndarray plus a device (cpu, mps, cuda) and gradient tracking.",
          why: "On your MacBook, the MPS backend runs PyTorch on the Apple GPU. Device placement mistakes are the most common PyTorch error.",
          pre: ["p0-np-indexing"], h: 1.5, d: "b", p: "m",
          res: ["PyTorch: Tensors tutorial", `${PT}/tensorqs_tutorial.html`],
          ex: "Repeat your NumPy shape exercises in PyTorch. Move a (2048, 2048) matmul to 'mps', time it vs CPU (call torch.mps.synchronize() before stopping the clock).",
          cr: "You can move tensors between devices, convert to/from NumPy, and benchmark MPS vs CPU correctly.",
          explain: "Why do you need to synchronise before timing GPU work?",
          tasks: [
            "Install PyTorch in a venv and confirm torch.backends.mps.is_available().",
            "Port split_heads/merge_heads from NumPy to PyTorch.",
            "Benchmark a large matmul on CPU vs MPS with warm-up and synchronisation.",
          ],
          q: ["How do you move a tensor to the Apple GPU?", "Tensor vs ndarray?"],
        }),
        T("p2-autograd", "Autograd and backpropagation", {
          what: "PyTorch records operations into a graph and computes gradients with loss.backward() by applying the chain rule from the output back to the inputs.",
          why: "Fine-tuning, LoRA and quantisation-aware training all rely on understanding what gets gradients and why.",
          pre: ["p2-tensors", "p1-calculus"], h: 2, d: "i", p: "m",
          res: ["PyTorch: Automatic differentiation", `${PT}/autogradqs_tutorial.html`],
          ex: "Compute gradients of L = (w·x − y)² by hand, with your numeric_grad, and with autograd — all three must match. Then watch Karpathy's micrograd video and reimplement a 50-line Value class.",
          cr: "Hand, numerical and autograd gradients agree, and your micrograd-style Value class backpropagates through +, × and tanh.",
          explain: "Walk through what happens when you call loss.backward().",
          tasks: [
            "Verify one gradient three ways: by hand, finite differences, autograd.",
            "Build a minimal Value class with +, *, tanh and backward() (micrograd style).",
            "Explain requires_grad, .grad, zero_grad() and torch.no_grad() in one line each.",
          ],
          q: ["Why must you zero gradients each step?", "What does torch.no_grad() disable?"],
        }),
        T("p2-layers", "Linear layers, activations and embeddings", {
          what: "nn.Linear computes xWᵀ + b; activations (ReLU, GELU) add non-linearity; nn.Embedding is a lookup table of learned vectors; nn.Module organises parameters.",
          why: "A transformer is mostly Linear layers and embeddings. Counting their parameters is how you size an SLM.",
          pre: ["p2-autograd"], h: 1.5, d: "b", p: "m",
          res: ["PyTorch: Build the neural network", `${PT}/buildmodel_tutorial.html`],
          ex: "Write a 2-layer MLP as an nn.Module. Print every parameter name and shape and count parameters by hand before checking with sum(p.numel()).",
          cr: "Your hand parameter count matches PyTorch's, and you can explain why non-linearity is needed.",
          explain: "Why would a stack of Linear layers without activations be no better than one Linear layer?",
          tasks: [
            "Implement MLP(nn.Module) and count its parameters by hand and in code.",
            "Show nn.Embedding(1000, 64)(ids) equals weight[ids].",
            "Plot or print ReLU and GELU on the range −3…3 and note the difference.",
          ],
          q: ["Parameters in nn.Linear(512, 2048)?", "What is nn.Embedding underneath?"],
        }),
        T("p2-train-loop", "The training loop", {
          what: "Forward → loss → backward → optimizer.step() → zero_grad, over mini-batches from a DataLoader, with an optimiser such as AdamW and a learning rate.",
          why: "Every fine-tuning run you do in Phase 4 is this loop with a bigger model.",
          pre: ["p2-layers", "p1-gd"], h: 2, d: "i", p: "m",
          res: ["PyTorch: Optimizing model parameters", `${PT}/optimization_tutorial.html`],
          ex: "Train your MLP on a toy dataset (e.g. two moons generated with NumPy) using a Dataset/DataLoader and AdamW. Log the loss each epoch.",
          exp: "Compare SGD vs AdamW and batch sizes 8 vs 128 on loss after 20 epochs.",
          cr: "Loss decreases steadily, and you can write the 5-line inner loop from memory.",
          explain: "Write the training loop from memory and explain each of its five lines.",
          tasks: [
            "Write a Dataset and DataLoader for a toy dataset.",
            "Write the training loop from an empty file without references.",
            "Compare SGD vs AdamW and two batch sizes; record the results in a table.",
          ],
          q: ["Order of the 5 training-loop steps?", "What does a larger batch size change?"],
        }),
        T("p2-val-loop", "Validation, overfitting and checkpoints", {
          what: "Hold out data to measure generalisation; model.eval() + torch.no_grad() for evaluation; save and reload state_dicts to resume training.",
          why: "Fine-tuned SLMs easily overfit small datasets. Checkpoints are what inference runtimes load.",
          pre: ["p2-train-loop"], h: 1.5, d: "i", p: "m",
          res: ["PyTorch: Saving and loading models", "https://pytorch.org/tutorials/beginner/saving_loading_models.html"],
          ex: "Add a validation loop, plot train vs val loss, deliberately overfit by shrinking the training set, then save a checkpoint and resume training from it.",
          cr: "You can show an overfitting curve and resume training from a checkpoint with identical loss.",
          explain: "How do you tell overfitting from underfitting by looking at train and validation loss?",
          tasks: [
            "Add a validation loop using model.eval() and torch.no_grad().",
            "Produce an overfitting curve on purpose and explain it.",
            "Save model + optimizer state, reload it, and continue training.",
          ],
          q: ["What does model.eval() change?", "What goes in a checkpoint?"],
        }),
        T("p2-mlp", "Build a small classifier end to end", {
          what: "Put it all together: data, model, training, validation, checkpointing and a short write-up — without AI-generated code.",
          why: "This is the template for every training experiment you'll run later, including the tiny language model in Phase 3.",
          pre: ["p2-val-loop", "p0-git"], h: 2, d: "i", p: "m",
          res: ["PyTorch: Learn the basics (full walkthrough)", `${PT}/intro.html`],
          ex: "Train a classifier on FashionMNIST (via torchvision) on MPS. Report validation accuracy, training time and parameter count in a README.",
          cr: "A repo with a working train.py, a config, a README with results, and validation accuracy above ~85%.",
          explain: "Summarise everything that happens in one training step, from batch to updated weights.",
          tasks: [
            "Implement train.py with config, training/validation loops and checkpointing.",
            "Reach ~85%+ validation accuracy on FashionMNIST and record time per epoch on MPS.",
            "Push to GitHub with a README of results.",
          ],
          q: ["What would you check first if loss is not decreasing?"],
        }),
      ],
    },
  ],
};

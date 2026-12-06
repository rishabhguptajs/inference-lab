import type { Phase } from "@/lib/types";
import { T } from "./helpers";
import { numpyModule } from "./numpy";

export const phase1: Phase = {
  id: "p1",
  num: 1,
  title: "NumPy & the maths you actually need",
  short: "NumPy & maths",
  goal: "Think in arrays, and understand the handful of maths ideas behind every model: matrices, gradients and probability.",
  targetDays: 10,
  outcome:
    "You can implement softmax, cross-entropy and gradient descent in NumPy, explain what a gradient is, and calculate a model's memory from its parameter count and dtype.",
  projectIds: ["numpy-matrix", "softmax", "cross-entropy"],
  modules: [
    numpyModule,
    {
      id: "p1-maths",
      title: "Maths for ML — intuition first",
      summary: "No proofs. Each idea is learned through a picture, a formula and a few lines of NumPy.",
      topics: [
        T("p1-linalg", "Linear algebra intuition", {
          what: "Vectors as points/directions, matrices as transformations, norms as length, and cosine similarity as angle between vectors.",
          why: "Every layer is a matrix transforming vectors. Embedding similarity, LayerNorm and weight sizes are all linear algebra.",
          pre: ["p0-np-matmul"], h: 1.25, d: "b", p: "m",
          res: ["3Blue1Brown: Essence of linear algebra", "https://www.3blue1brown.com/topics/linear-algebra"],
          ex: "Apply a rotation matrix and a scaling matrix to 2-D points and print the results. Compute L2 norms and cosine similarities for 5 word-like vectors and rank them.",
          cr: "You can explain a matrix as a transformation and compute norms and cosine similarity by hand for small vectors.",
          explain: "What does multiplying a vector by a matrix do, geometrically?",
          tasks: [
            "Watch chapters 1–4 of Essence of linear algebra and write a 3-line summary of each.",
            "Apply rotation and scaling matrices to points in NumPy and verify one result by hand.",
            "Normalise 5 vectors to unit length and show their dot products equal cosine similarities.",
          ],
          q: ["What does a matrix do to a vector?", "Why normalise before comparing embeddings?"],
        }),
        T("p1-calculus", "Derivatives, the chain rule and gradients", {
          what: "A derivative is the slope of a function; the chain rule composes slopes through nested functions; a gradient is the vector of partial derivatives.",
          why: "Backpropagation is just the chain rule applied through the network. Training = following gradients downhill.",
          pre: ["p1-linalg"], h: 2, d: "i", p: "m",
          res: ["3Blue1Brown: Essence of calculus", "https://www.3blue1brown.com/topics/calculus"],
          ex: "Write numeric_grad(f, x, eps=1e-5) using finite differences. Use it to check the analytic derivatives of x², sin(x) and (3x+1)² (chain rule).",
          cr: "Your numerical gradients match your hand-derived ones to ~1e-6.",
          explain: "Explain the chain rule using y = f(g(x)) and one concrete example.",
          tasks: [
            "Derive by hand the derivative of (3x + 1)² with the chain rule, then confirm it numerically.",
            "Implement numeric_grad for a function of a vector and check the gradient of f(w) = Σ w².",
            "Draw the computation graph for L = (w·x − y)² and write the derivative at each node.",
          ],
          q: ["What does the gradient point towards?", "State the chain rule."],
        }),
        T("p1-gd", "Gradient descent", {
          what: "Repeatedly update parameters in the opposite direction of the gradient: w ← w − lr · ∇L. The learning rate controls step size.",
          why: "Every model, from a linear regression to an SLM, is trained this way (with refinements such as Adam).",
          pre: ["p1-calculus"], h: 1.25, d: "i", p: "m",
          res: ["Google ML Crash Course: Linear regression & gradient descent", "https://developers.google.com/machine-learning/crash-course"],
          ex: "Fit y = 3x + 2 + noise with gradient descent in NumPy, writing the gradient of the mean-squared error by hand. Print the loss every 50 steps.",
          exp: "Try learning rates 0.001, 0.1 and 1.5. Record which converges, which is slow and which diverges.",
          cr: "You recover slope ≈3 and intercept ≈2, and can explain what too-high and too-low learning rates do.",
          explain: "Why can a learning rate that is too high make the loss explode?",
          tasks: [
            "Implement linear regression with hand-written gradients and gradient descent.",
            "Run three learning rates and record final loss and whether it diverged.",
            "Switch to mini-batches of 16 and compare the loss curve to full-batch.",
          ],
          q: ["Update rule of gradient descent?", "What is a mini-batch?"],
        }),
        T("p1-prob", "Probability, entropy and sampling", {
          what: "Discrete distributions, expected value, sampling from a categorical distribution, and entropy as 'average surprise'.",
          why: "A language model outputs a distribution over its vocabulary; generation is sampling from it, and the training loss is cross-entropy.",
          pre: ["p0-np-xent"], h: 1.25, d: "b", p: "m",
          res: ["Seeing Theory (visual probability)", "https://seeing-theory.brown.edu/"],
          ex: "Implement categorical sampling with np.cumsum and a uniform random number. Sample 10,000 times and compare frequencies to the true probabilities. Compute the entropy of a peaked and a flat distribution.",
          cr: "Your sampler matches rng.choice statistically and you can explain why the flat distribution has higher entropy.",
          explain: "What does it mean for a model to 'sample' the next token, and how does temperature change entropy?",
          tasks: [
            "Write sample(probs, rng) using cumsum; check empirical frequencies after 10,000 draws.",
            "Compute entropy for 3 distributions and order them from most to least predictable.",
            "Show that higher temperature increases the entropy of softmax(logits / T).",
          ],
          q: ["What is entropy, intuitively?", "Max entropy of a distribution over V items?"],
        }),
      ],
    },
  ],
};

---
question: Why do LLMs hallucinate, and how do you reduce it?
round: AI-specific
difficulty: Easy
keywords: hallucination hallucinations
---

They are trained to produce likely text, not to check truth, and training and tests rarely reward them for saying "I don't know". Reduce it with retrieval, an explicit way to decline, required citations that code can verify, and evals that penalise wrong answers more than declined ones. You can lower the rate but not reach zero, so design the product for mistakes.

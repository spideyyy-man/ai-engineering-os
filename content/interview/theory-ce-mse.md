---
question: Why use cross-entropy rather than squared error for classification?
round: Theory
difficulty: Medium
---

With a sigmoid or softmax output, the squared-error gradient contains the slope of that function. The slope is close to 0 when the model is confident, so a **confidently wrong** model barely learns. With cross-entropy that factor cancels, and the gradient for each score is simply `p - y`: the bigger the mistake, the stronger the correction. Cross-entropy is also the negative log-likelihood of the labels, so minimising it is maximum likelihood.

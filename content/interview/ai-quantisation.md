---
question: What does quantisation do to a model, and what can go wrong?
round: AI-specific
difficulty: Hard
keywords: quantization quantize int8 4-bit
---

It stores weights with fewer bits, for example 4 instead of 16, so the weights need about a quarter of the memory. Generation often gets faster too, because less data has to be read for each token.

The rounding loses precision. Average scores may hardly change while rare languages, long reasoning or exact formats get worse. Compare both versions on **your own** evaluation set, and look at the hardest cases separately.

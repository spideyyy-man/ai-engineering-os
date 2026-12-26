---
question: Design a voice assistant that feels like a natural conversation.
round: System design
difficulty: Hard
---

The hard part is **delay**. People notice a pause of more than about a second, so set a budget for each stage: detect the end of speech, recognise it, get the first words from the model, and start speaking.

- **Stream every stage**, and start speaking after the first sentence instead of the full answer.
- **Allow interruptions**: stop the audio at once, and keep only what the user actually heard in the history.
- Say something short while a slow tool runs.
- Repeat important details, such as names and amounts, before acting on them.

Measure the delay at the 95th percentile, and test with accents, noise and poor connections.

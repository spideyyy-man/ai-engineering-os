---
question: What is regularisation? Give three examples.
round: Theory
difficulty: Easy
---

Anything that limits how closely a model can fit the training data, so that it does better on new data.

- **Weight decay** pulls weights towards zero.
- **Dropout** switches off random units during training, so the network cannot rely on any single one.
- **Early stopping** ends training when the validation loss stops improving.

More data and data augmentation often help more than any of them.

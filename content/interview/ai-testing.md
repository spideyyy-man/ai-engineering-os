---
question: How do you test a feature whose output changes on every run?
round: AI-specific
difficulty: Easy
---

Test **properties**, not exact text. Code can check that the JSON is valid, the order number is right, or the length is within limits. Use a model grader only for what code cannot judge, and compare it with human labels first. Run each case several times and report a pass rate. Keep normal unit tests for everything around the model.

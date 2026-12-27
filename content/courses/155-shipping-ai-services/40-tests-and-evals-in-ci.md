---
title: Tests and evals in CI
minutes: 15
keywords: continuous integration CI/CD GitHub Actions pytest fake model mock eval gate threshold noise binomial prompt versioning model ID
---

A colleague shortens the prompt on Friday afternoon. It looks harmless, and nobody runs the evals. On Monday the assistant answers in the wrong language.

**Continuous integration** (CI) means that a server checks every change, whether or not anyone remembers to. For an AI service it runs two different kinds of check:

| | Unit tests | Evals |
|---|---|---|
| Question | Does my code do what I wrote? | Are the answers still good enough? |
| Model | A fake | The real one |
| Result | The same each time | Varies from run to run |
| Speed and cost | Seconds, free | Minutes, costs money |
| Run it | On every push | When something changed that can affect answers |
| Passes if | All tests pass | The score is not clearly worse, and no must-pass case fails |

## Unit tests with a fake model

A test that calls a real model is slow, costs money and fails for reasons that have nothing to do with your change. So make the model replaceable. In FastAPI, a **dependency** does that:

```python
# app/main.py
import asyncio
from collections.abc import Awaitable, Callable
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.release import RELEASE_ID

app = FastAPI()
TIMEOUT = 20.0

class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)

class AskResponse(BaseModel):
    answer: str
    release: str

async def call_model(question: str) -> str:
    raise NotImplementedError("Put your provider's call here.")

def get_model() -> Callable[[str], Awaitable[str]]:
    return call_model

@app.post("/ask")
async def ask(body: AskRequest, call: Annotated[Callable, Depends(get_model)]) -> AskResponse:
    try:
        async with asyncio.timeout(TIMEOUT):
            return AskResponse(answer=await call(body.question), release=RELEASE_ID)
    except TimeoutError:
        raise HTTPException(504, "The model took too long. Please try again.")
```

`app.dependency_overrides` then swaps the model in a test. Add `pytest` and `httpx2`, which the test client needs, as development packages with `uv add --dev pytest httpx2`.

```python
# tests/test_api.py
import asyncio

import pytest
from fastapi.testclient import TestClient

from app import main

client = TestClient(main.app)

@pytest.fixture
def use_model():
    def use(fake):
        main.app.dependency_overrides[main.get_model] = lambda: fake
    yield use
    main.app.dependency_overrides.clear()

def test_returns_the_answer_and_the_release(use_model):
    async def fake(question):
        return f"echo: {question}"

    use_model(fake)
    response = client.post("/ask", json={"question": "hi"})
    assert response.status_code == 200
    assert response.json() == {"answer": "echo: hi", "release": main.RELEASE_ID}

def test_an_empty_question_never_reaches_the_model(use_model):
    async def fake(question):
        pytest.fail("the model was called")

    use_model(fake)
    assert client.post("/ask", json={"question": ""}).status_code == 422

def test_a_slow_model_gives_504(use_model, monkeypatch):
    async def fake(question):
        await asyncio.sleep(1)

    use_model(fake)
    monkeypatch.setattr(main, "TIMEOUT", 0.01)
    assert client.post("/ask", json={"question": "hi"}).status_code == 504
```

The most useful fakes **misbehave**: too slow, an error in the middle of a stream, an empty answer, invalid JSON, a tool that does not exist. The real model does these things rarely, so you would never see them in a test with the real one.

```check
All unit tests pass with a fake model. You then change one word in the system prompt, and they still pass. What does that tell you?
- [ ] The new prompt works as well as the old one
- [ ] The tests are useless and should call the real model
- [x] The code around the model still works, and nothing about the answers
- [ ] The fake model must be updated to follow the new prompt
> The fake never reads the prompt. That is fine: these tests are about your code. Only evals with the real model can say something about answers.
```

## Version the prompt and the model with the code

An answer depends on the code, the prompt, the model and its settings. If one of them lives in a web form, nobody can tell what produced last Tuesday's answers. Put them all in the repository:

```toml
# release.toml
model = "provider-model-2026-10-01"
prompt = "prompts/answer.md"
max_output_tokens = 400
```

```python
# app/release.py
import hashlib
import tomllib
from pathlib import Path

ROOT = Path(__file__).parent.parent
raw = (ROOT / "release.toml").read_bytes()
settings = tomllib.loads(raw.decode())
prompt = (ROOT / settings["prompt"]).read_text(encoding="utf-8")

RELEASE_ID = hashlib.sha256(raw + prompt.encode()).hexdigest()[:12]
```

A prompt change is now a pull request: people can read the difference, and CI can test it. The `RELEASE_ID` changes when the settings or the prompt change. Log it with each request, together with the commit.

Choose a model ID that stands for a fixed version, if your provider has one. A name that always points to the newest model can change your answers with no change on your side.

## A gate that knows about noise

An **eval gate** blocks a change when the score is too low. The obvious rule is "main passes 90%, so require 90%". Try it on a change that alters nothing. Here the new version is exactly as good as main:

```python run
import numpy as np

rng = np.random.default_rng(0)

def blocked(true_rate, cases, needed):
    """Share of 100,000 CI runs in which fewer cases pass than needed."""
    return (rng.binomial(cases, true_rate, size=100_000) < needed).mean()

print(f"nothing changed, 90 needed: {blocked(0.90, 100, 90):.0%} blocked")
```

An unchanged system scores **below 90 in 42% of runs**, by chance alone. People learn to click "run again", and then the gate protects nothing.

So ask a better question: **would a system as good as main score this low by luck?** Block only if the chance is below 5%. For independent cases, the chance of at most `k` passes comes from the binomial distribution:

```python run
from math import comb

def chance_of_at_most(k, total, rate):
    return sum(comb(total, i) * rate**i * (1 - rate) ** (total - i)
               for i in range(k + 1))

for k in range(82, 91):
    chance = chance_of_at_most(k, 100, 0.90)
    verdict = "block" if chance < 0.05 else "let through"
    print(f"{k} passes or fewer: {chance:6.1%} {verdict}")
```

So with 100 cases, 85 passes is the lowest score that gets through. The size of the set decides how much the gate can see:

| Cases | Lowest score allowed | A real drop from 90% to 80% is caught |
|---|---|---|
| 20 | 16 (80%) | in 37% of runs |
| 50 | 41 (82%) | in 56% of runs |
| 100 | 85 (85%) | in 87% of runs |
| 400 | 350 (87.5%) | in more than 99% of runs |

Check a row yourself: end the last block with `blocked(0.80, 20, 16)`. Then try a smaller drop, to 0.87. With 20 cases the gate catches it in about 11% of runs, and even 400 cases (`blocked(0.87, 400, 350)`) catch it only in 58%.

A gate with 20 cases misses most drops of this size. It can only stop disasters. That is still worth having, as long as you know it.

```check
With 100 cases, a version that is really down to 85% passes this gate in 57% of runs. The team re-runs a red gate until it is green, up to three times. How often does this bad version get through?
- [ ] 19%, because it must pass three times
- [ ] 57%, because each run is the same test
- [x] 92%, because one lucky run is enough
- [ ] 100%, because three runs always include a green one
> It is stopped only if all three runs fail: 0.43 x 0.43 x 0.43 = 0.08. If a result looks doubtful, add cases or count all the runs together. Do not pick the best one.
```

Three more rules make the gate fair:

1. **Some cases must always pass.** A leak of customer data is not balanced by better answers elsewhere. Keep a short list and block on any failure in it. Choose cases that really are stable, or the gate will be red by chance again.
2. **Measure main well.** Its pass rate is also an estimate. Take it from several runs, and measure it again when the cases change.
3. **Look at the changed cases.** The gate is an alarm. For the decision between two versions, compare them case by case, as in **Evaluations** and **Small test sets and honest numbers**.

> [!NOTE]
> The formula treats all cases as equally hard. Real sets mix easy and hard cases, and then the noise is somewhat smaller than it says. The gate is a little more patient than it needs to be.

## The workflow

GitHub Actions runs what you write in `.github/workflows/`:

```yaml
# .github/workflows/ci.yml
name: ci
on:
  push:
  pull_request:
permissions:
  contents: read
jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: astral-sh/setup-uv@36300bab3f61b84e19f32b6bd26b7897f3c7e951 # v10.4.2
      - run: uv sync --locked
      - run: uv run python -m pytest

  evals:
    if: github.event_name == 'pull_request'
    needs: tests
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 2
      - uses: astral-sh/setup-uv@36300bab3f61b84e19f32b6bd26b7897f3c7e951 # v10.4.2
      - name: Run the evals if answers can change
        env:
          MODEL_API_KEY: ${{ secrets.EVAL_API_KEY }}
        run: |
          if git diff --quiet HEAD^1 -- release.toml prompts app evals uv.lock; then
            echo "Nothing that affects answers has changed."
            exit 0
          fi
          uv run python -m evals.run
```

`evals.run` is your script: it asks each case, applies the gate from the exercise and ends with `sys.exit(1)` to block. Some details save trouble:

- **Required checks and `paths`.** You could skip the whole workflow with a `paths` filter. But if the check is required for merging, a skipped workflow stays "Pending" and blocks the pull request for ever. So the workflow above always runs, and the step decides.
- **The long numbers** are exact commits of the actions. A tag can be moved to other code later, and a commit cannot.
- **Pull requests from forks get no secrets.** The evals then fail for lack of a key. Let a maintainer run them after reading the change. Do not switch to `pull_request_target` to get around this and then run the fork's code: a stranger's code would hold your key.
- **A separate key with a small budget** limits the damage of a loop in a test.

Run the evals on a schedule as well, for example each night on main. That shows changes that did not come from you.

## Common mistakes

- Comparing the fake model's text word for word in dozens of tests. Test your code's behaviour.
- Lowering the threshold to get one change through. Change it in its own pull request, with a reason.
- A grader model without a fixed version. If the judge changes, so does the score. **Judges you can trust** shows how to check one.

# Objectives

- test a service with a fake model, including slow and broken answers
- keep the prompt, the model ID and the settings in the same version as the code
- compute a threshold for an eval gate that accounts for noise, and say what it can miss
- set up a workflow that runs tests on each push and evals when answers can change

# Exercise

Write two functions.

- `lowest_allowed(total, baseline)` returns the smallest number of passes `k` for which a system with pass rate `baseline` scores `k` or less with a chance of **at least** 0.05. `chance_of_at_most` is given.
- `gate(results, baseline, must_pass)` returns `"pass"` or `"block"`. `results` maps the ID of each case to `True` or `False` and has at least one entry. Block if any ID in the list `must_pass` failed or is missing from `results`. Also block if fewer cases passed than `lowest_allowed` permits.

```python starter
from math import comb


def chance_of_at_most(k, total, rate):
    return sum(comb(total, i) * rate**i * (1 - rate) ** (total - i) for i in range(k + 1))


def lowest_allowed(total, baseline):
    return round(total * baseline)


def gate(results, baseline, must_pass):
    return "pass"
```

```python solution
from math import comb


def chance_of_at_most(k, total, rate):
    return sum(comb(total, i) * rate**i * (1 - rate) ** (total - i) for i in range(k + 1))


def lowest_allowed(total, baseline):
    return next(k for k in range(total + 1) if chance_of_at_most(k, total, baseline) >= 0.05)


def gate(results, baseline, must_pass):
    if not all(results.get(case, False) for case in must_pass):
        return "block"
    enough = sum(results.values()) >= lowest_allowed(len(results), baseline)
    return "pass" if enough else "block"
```

```python checks
lowest_allowed(100, 0.9)  # => 85
lowest_allowed(20, 0.9)  # => 16
lowest_allowed(5, 1.0)  # => 5
gate({n: n >= 4 for n in range(20)}, 0.9, [])  # => "pass"
gate({n: n >= 5 for n in range(20)}, 0.9, [])  # => "block"
gate({n: n >= 1 for n in range(20)}, 0.9, [0])  # => "block"
gate({n: True for n in range(20)}, 0.9, ["privacy"])  # => "block"
```

# Hints

- `chance_of_at_most` grows with `k`. Start at 0 and take the first `k` that reaches 0.05. `next(...)` with a generator does this in one line.
- A must-pass case that is missing did not pass. `results[case]` would raise a `KeyError`, while `results.get(case, False)` treats it as a failure.
- `True` counts as 1, so `sum(results.values())` is the number of passes. Compare it with `lowest_allowed(len(results), baseline)`; an equal number is still allowed.

# Learn more

- video | [Model CI/CD Course: Setting up LLM evaluation](https://www.youtube.com/watch?v=WbbD96-0Nhc) | Weights & Biases | One lesson of a longer course: an evaluation with a model as the judge, as a step of an automatic pipeline.
- read | [Testing Dependencies with Overrides](https://fastapi.tiangolo.com/advanced/testing-dependencies/) | FastAPI documentation | The technique behind the fake model.
- read | [Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks) | GitHub documentation | Why a skipped workflow can block a merge.
- read | [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) | GitHub documentation | Secrets, pinned actions and pull requests from strangers.

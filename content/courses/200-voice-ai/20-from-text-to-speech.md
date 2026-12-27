---
title: From text to speech
minutes: 10
keywords: TTS text-to-speech synthesis vocoder audio codec tokens voice cloning consent deepfake watermark label disclosure
---

**Text to speech** (TTS) has a problem that recognition does not have: one sentence can be spoken in many correct ways. The text does not say where to pause or which word to stress. The model has to choose.

There are two common designs:

- **Spectrogram first**: one network turns text into a mel spectrogram, and a second one, the **vocoder**, turns that into sound.
- **Audio tokens**: a **codec** compresses sound into tokens from a fixed list. A model then predicts these tokens, much as a language model predicts words, and the codec turns them back into sound.

Here is a toy codec. Its list, the **codebook**, holds short pieces of sound. Each piece of the new sound is replaced by the number of the most similar entry. A real codec learns its codebook. This one takes pieces from another sound:

```python run
import numpy as np

def sound(low, high, seconds=1, rate=8000):
    t = np.arange(seconds * rate) / rate
    return np.sin(2 * np.pi * low * t) + 0.5 * np.sin(2 * np.pi * high * t)

piece, entries = 8, 64       # samples in a piece, size of the list
rng = np.random.default_rng(0)
training = np.concatenate([sound(200, 510), sound(240, 430)]).reshape(-1, piece)
codebook = rng.choice(training, entries, replace=False)

new = sound(220, 470).reshape(-1, piece)
distance = ((new[:, None] - codebook[None]) ** 2).sum(axis=2)
tokens = distance.argmin(axis=1)
restored = codebook[tokens]

print(new.size, "samples became", tokens.size, "tokens:", tokens[:8], "...")
print(f"average error {abs(restored - new).mean():.2f}")
new[:3].ravel(), restored[:3].ravel()
```

The two strips are the start of the sound, before and after. Raise `entries` to 512 for a richer list, then lower it to 8. The number of tokens stays the same, and only the error changes.

## Prepare the text

The model reads what you send. Clean the text before you send it: remove Markdown, and write symbols as words.

```python run
import re

def for_speech(text):
    text = re.sub(r"\[(.*?)\]\(.*?\)", r"\1", text)   # keep the link text only
    text = re.sub(r"[*_#`]", "", text)                 # remove Markdown marks
    return text.replace("%", " percent").replace("&", "and")

for_speech("**Save 20%** in our [shop](https://shop.example)")
```

Give it "Call Dr Lee before 5 pm, it costs $20". Which parts would you still have to write out?

```check
Your code replaces every "Dr" with "Doctor". Which sentence shows why this is not enough?
- [ ] "Dr Lee is here"
- [ ] "Ask Dr Lee about it"
- [ ] "Is Dr Lee in today?"
- [x] "Turn left into Park Dr"
> In the last one, "Dr" means "Drive". The right words depend on the context, so test your rules on real text. Some systems handle common cases for you.
```

## Measure the quality

Quality is often measured with a **mean opinion score** (MOS): people rate clips from 1 to 5, and you take the average.

```check
System A reports a MOS of 4.5 in its paper. System B reports 4.3 in another paper. What can you conclude?
- [ ] A sounds better, because its score is higher
- [x] Little, because the listeners and sentences differed
- [ ] B sounds worse, but only by 0.2
- [ ] Both sound like a real person
> The scale has no fixed meaning. The people, the sentences and the other clips in the test all move the score. Let the same people rate both systems on your sentences.
```

## Cloned voices

Some models copy a voice from a short sample. A voice belongs to a person, so treat a clone like a signed document:

- **Consent**: get clear permission from the speaker, for a named use and a limited time. Keep the proof, and let them withdraw it.
- **Label**: tell listeners at the start that the voice is generated.
- **Mark**: keep any watermark or other hidden mark that a program can detect.

Laws also apply. This is a short summary, not legal advice.

In the EU, Article 50 of the AI Act has required since August 2026 that people are told when they talk to an AI system, unless it is obvious, and that deepfake audio is disclosed. Providers must also make generated audio detectable by programs. For systems that were already on the market in August, that duty started on 2 December 2026. In the US, the FCC ruled in 2024 that calls with AI-generated voices need the consent of the person called, apart from emergencies and exemptions. Other rules may apply where you work, so check them.

## Worked example

VALL-E, a model from 2023, uses a codec that makes 75 steps per second with 8 tokens each. Take 10 seconds of speech:

- Raw sound at 24,000 samples per second: **240,000 samples**.
- Audio tokens: 10 x 75 x 8 = **6,000**.

That is **40 times** fewer values to predict. It is still far more than the 25 or so words that a person says in this time.

## Common mistakes

- Sending the text of a chat answer unchanged. Long lists and tables are hard to follow by ear, so ask for short sentences.
- Testing one short sentence. Try names, numbers, questions and long text.
- Treating a voice as proof of identity. It can be copied.

## What the research shows

Tacotron 2 (2017) scored **4.53** on the MOS scale, close to 4.58 for professional recordings. VALL-E (2023) could copy a voice it had not heard in training from a sample of **3 seconds**, and its authors warned about impersonation.

Can people hear the difference? Mai et al. (2023) tested 529 people. They recognised **73%** of the fake clips, and showing them examples first helped only a little. So do not rely on listeners to notice. Tell them.

# Objectives

- prepare a text so that it is spoken correctly
- decide whether you may use a cloned voice
- judge a claim about voice quality

# Exercise

Write `may_use(consent, use, today)`. `consent` is a dictionary with `uses` (a list), `until` (the last valid day) and `withdrawn` (a boolean), or `None` if there is no record. Dates are strings such as `"2026-12-31"`. Return `True` only if there is a record, it was not withdrawn, it lists this use, and it has not expired. Return `False` in every other case.

```python starter
def may_use(consent, use, today):
    # Dates in this format can be compared with <=
    return True
```

```python solution
def may_use(consent, use, today):
    if consent is None or consent["withdrawn"]:
        return False
    return use in consent["uses"] and today <= consent["until"]
```

```python checks
may_use({"uses": ["audiobook"], "until": "2026-12-31", "withdrawn": False}, "audiobook", "2026-12-31")  # => True
may_use({"uses": ["audiobook"], "until": "2026-12-31", "withdrawn": False}, "advert", "2026-06-01")  # => False
may_use({"uses": ["audiobook"], "until": "2026-12-31", "withdrawn": True}, "audiobook", "2026-06-01")  # => False
may_use({"uses": ["audiobook"], "until": "2026-12-31", "withdrawn": False}, "audiobook", "2027-01-01")  # => False
may_use(None, "audiobook", "2026-06-01")  # => False
```

# Hints

- List the four conditions. One failure is enough to return `False`.
- Check for a missing record first, because `None["uses"]` raises a `TypeError`. A chain that starts with `consent and …` gives back `None` instead of `False` when there is no record.
- `use in consent["uses"]` checks the use. For the date, `today <= consent["until"]` also allows the last day.

# Learn more

- video | [Research Paper Explained - Neural Text To Speech basics: Tacotron2!](https://www.youtube.com/watch?v=8HQmOe_DfV0) | RR with deku | An informal walk through the paper. The first 7 minutes give the overview, and spectrograms start at 7:01.
- read | [Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers](https://arxiv.org/abs/2301.02111) | Wang et al., 2023 | The VALL-E paper: speech as tokens, and a voice from 3 seconds of sound.
- read | [Warning: Humans cannot reliably detect speech deepfakes](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0285333) | Mai et al., PLOS ONE, 2023 | The listening test with 529 people.
- read | [Article 50: Transparency obligations](https://artificialintelligenceact.eu/article/50/) | EU Artificial Intelligence Act | The text of the EU rules on telling people and labelling generated content.

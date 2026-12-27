---
title: From sound to text
minutes: 13
keywords: speech recognition ASR STT speech-to-text Whisper transcription spectrogram mel sampling rate word error rate WER
---

A transcript can look perfect and still have the wrong name, a missing "not", or a sentence that nobody said. To find such errors, you need to know how the text was made and what the usual score hides.

Sound is air pressure that changes over time. A microphone measures it many times per second, and each measurement is a **sample**. Speech models often use 16,000 samples per second (16 kHz).

Here are two pure tones at once, a low loud one and a high quiet one. The samples look like a tangle. A **Fourier transform** finds how strong each frequency in them is:

```python run
import numpy as np

rate = 16_000                              # samples per second
time = np.arange(rate // 2) / rate         # half a second
sound = np.sin(2 * np.pi * 300 * time) + 0.4 * np.sin(2 * np.pi * 5000 * time)

def strongest(sound, rate, count=2):
    strength = abs(np.fft.rfft(sound))
    hertz = np.fft.rfftfreq(len(sound), 1 / rate)
    return sorted(int(h) for h in hertz[np.argsort(-strength)[:count]])

print("frequencies found:", strongest(sound, rate), "Hz")
sound[:24]   # the first 24 samples
```

Set `rate` to 8000. The tone at 300 Hz is still found. The one at 5,000 Hz comes back as 3,000 Hz, a sound that was never there. A recording can hold frequencies only up to **half its sampling rate**, so 16 kHz can hold up to 8,000 Hz. That is enough for clear speech. Real recorders filter out higher sounds first, so that they do not turn into false ones.

```check
Traditional phone lines use 8,000 samples per second. You convert such a recording to 16,000 for your model. What is the highest frequency it holds?
- [ ] 16,000 Hz
- [ ] 8,000 Hz
- [x] 4,000 Hz
- [ ] 2,000 Hz
> The phone line kept only half of 8,000. Converting adds samples, but it cannot bring back sound that was never recorded. This is one reason why phone calls are harder to transcribe.
```

Raw samples are hard to learn from. So we first make a **spectrogram**:

1. Take a short window of sound, for example 25 milliseconds.
2. Measure how strong each frequency is in it.
3. Move forward 10 milliseconds and repeat.

Here it is for a whistle that slides up, followed by a pause and two short beeps:

```python run
rate = 16_000
time = np.arange(rate) / rate                      # one second
sound = np.sin(2 * np.pi * (500 * time + 2500 * time**2))
sound[time > 0.6] = 0
for start in (0.7, 0.85):
    beep = (time > start) & (time < start + 0.08)
    sound[beep] = np.sin(2 * np.pi * 2000 * time[beep])

window, step = rate * 25 // 1000, rate * 10 // 1000    # 25 ms and 10 ms
pieces = [sound[i : i + window] for i in range(0, len(sound) - window, step)]
strength = abs(np.fft.rfft(pieces * np.hanning(window), axis=1))
strength = strength[:, : 4000 * window // rate]        # up to 4,000 Hz
strength.T[::-1] ** 0.5       # time runs right, frequency runs up
```

You can see the melody without hearing it. Change the window from 25 to 10 ms, then to 50 ms. A short window shows exactly when a beep starts, with a thick, vague frequency. A long one shows the frequency as a thin line and smears it out in time.

A **mel spectrogram** groups the frequencies into bands that match human hearing, with more detail for low sounds.

**Whisper** is a transformer that reads this picture. Its encoder processes 30 seconds of sound, and its decoder writes the text one token at a time. The decoder works like a language model that listens, so it can also write fluent text that nobody said.

## Measuring errors

**Word error rate** (WER) compares the output with a correct transcript:

```text
WER = (substitutions + deletions + insertions) / words in the correct transcript
```

A **substitution** is a wrong word, a **deletion** is a missing word, and an **insertion** is an added word. Count the smallest number of changes that turns the correct text into the output.

## Worked example

First, the size. In 30 seconds there are 30 x 16,000 = **480,000 samples**. With a step of 10 milliseconds and 80 bands, as in the first Whisper models, the spectrogram has 3,000 x 80 = **240,000 values**.

Now the errors. The correct text has 8 words: "please send the invoice to Anna Berg today".

- Output A: "please send an invoice to Anna today". One word is wrong and one is missing: 2 / 8 = **25%**.
- Output B: the correct text, plus "thank you very much" at the end. Four words are added: 4 / 8 = **50%**.

Output B has the worse score, but output A lost the surname. WER counts all words equally, so also check the names, numbers and dates you need.

```check
The correct text is "do not transfer the money". The output is "do transfer the money". What is true?
- [x] WER is 20%, and the meaning is reversed
- [ ] WER is 25%, and the meaning is reversed
- [ ] WER is 20%, so the meaning is mostly right
- [ ] WER is 80%, because 4 of 5 words are right
> One deletion in 5 correct words is 1 / 5 = 20%. The answer 25% divides by the length of the output. A small WER does not mean a small mistake.
```

Before you compare, bring both texts into the same form:

```python run
import re

def normalise(text):
    text = text.lower().replace("’", "'")
    text = re.sub(r"[^\w\s']", "", text)   # remove punctuation
    return " ".join(text.split())

normalise("Hello,  Anna! It’s 10.")
```

Numbers such as "10" and "ten" need an extra rule for each language.

## Common mistakes

- Comparing raw text. "Hello," and "hello" then count as an error.
- Reading WER as a percentage of wrong words. With many added words it can pass 100%.
- Sending long silence to the model. Cut it out first, and check text that appears where nobody spoke.
- Testing only clear recordings. Use your own accents, microphones and noise.

## What the research shows

Radford et al. (2022) trained Whisper on 680,000 hours of audio. They compared it with a model that did equally well on one well-known test. On other test sets, Whisper made **55.2% fewer errors** on average.

Koenecke et al. (2024) found invented phrases or sentences in about **1%** of the Whisper transcripts they made in 2023. Recordings with a larger share of silence were affected more often.

# Objectives

- compute the word error rate of a transcript by hand
- explain why a speech model can write words that nobody said
- find important errors that the word error rate hides

# Exercise

Write `wer(reference, output)`: the smallest number of substituted, deleted and inserted words, divided by the number of words in the reference. Ignore upper and lower case. Words are separated by spaces, and there is no punctuation. The reference is never empty, but the output can be. Do not round.

```python starter
def wer(reference, output):
    ref = reference.lower().split()
    out = output.lower().split()
    # Comparing word by word fails after the first missing word
    return sum(r != o for r, o in zip(ref, out)) / len(ref)
```

```python solution
def wer(reference, output):
    ref = reference.lower().split()
    out = output.lower().split()
    # row[j]: the fewest edits from the reference words so far to the first j output words
    row = list(range(len(out) + 1))
    for i, expected in enumerate(ref, start=1):
        new = [i]
        for j, heard in enumerate(out, start=1):
            swap = row[j - 1] + (expected != heard)
            new.append(min(swap, row[j] + 1, new[j - 1] + 1))
        row = new
    return row[-1] / len(ref)
```

```python checks
wer("please send the invoice to Anna Berg today", "please send an invoice to anna today")  # => 0.25
wer("please send the invoice to Anna Berg today", "please send the invoice to Anna Berg today thank you very much")  # => 0.5
wer("turn left", "")  # => 1
wer("stop now", "please do not stop right now")  # => 2
```

# Hints

- This is the edit distance between two lists of words. Think of the last word of each list: it was matched or swapped, deleted, or inserted.
- Let `d[i][j]` be the fewest edits between the first `i` reference words and the first `j` output words. The first row is 0, 1, 2, … and so is the first column. If you build the whole table, do not write `[[0] * n] * m`: all its rows are the same list.
- Each cell is the smallest of three: diagonal (plus 1 if the words differ), above plus 1, and left plus 1. Divide the last cell by `len(ref)`.

# Learn more

- video | [Mel Spectrograms Explained Easily](https://www.youtube.com/watch?v=9GHCiiDLHQ4) | Valerio Velardo - The Sound of AI | What the mel scale is, and how a mel spectrogram differs from a normal one.
- read | [Robust Speech Recognition via Large-Scale Weak Supervision](https://arxiv.org/abs/2212.04356) | Radford et al., 2022 | The Whisper paper. Section 3.2 explains the weak points of word error rate.
- read | [Careless Whisper: Speech-to-Text Hallucination Harms](https://arxiv.org/abs/2402.08021) | Koenecke et al., 2024 | Examples of text that nobody said, and who is affected most.

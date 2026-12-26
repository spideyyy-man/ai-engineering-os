---
title: From text to speech
minutes: 11
keywords: TTS text-to-speech synthesis vocoder audio codec tokens voice cloning consent deepfake watermark label disclosure
---

**Text to speech** (TTS) has a problem that recognition does not have: one sentence can be spoken in many correct ways. The text does not say where to pause or which word to stress. The model has to choose.

There are two common designs:

- **Spectrogram first**: one network turns text into a mel spectrogram, and a second one, the **vocoder**, turns that into sound.
- **Audio tokens**: a **codec** compresses sound into tokens from a fixed list. A model then predicts these tokens, much as a language model predicts words, and the codec turns them back into sound.

Quality is often measured with a **mean opinion score** (MOS): people rate clips from 1 to 5, and you take the average.

## Cloned voices

Some models copy a voice from a short sample. A voice belongs to a person, so treat a clone like a signed document:

- **Consent**: get clear permission from the speaker, for a named use and a limited time. Keep the proof, and let them withdraw it.
- **Label**: tell listeners at the start that the voice is generated.
- **Mark**: keep any watermark or other hidden mark that a program can detect.

In the EU, Article 50 of the AI Act has required since August 2026 that people are told when they talk to an AI system, unless it is obvious, and that deepfake audio is disclosed. In the US, the FCC ruled in 2024 that calls with AI-generated voices need the consent of the person called, apart from emergencies and exemptions. Other rules may apply where you work, so check them.

## Worked example

VALL-E, a model from 2023, uses a codec that makes 75 steps per second with 8 tokens each. Take 10 seconds of speech:

- Raw sound at 24,000 samples per second: **240,000 samples**.
- Audio tokens: 10 x 75 x 8 = **6,000**.

That is **40 times** fewer values to predict. It is still far more than the 25 or so words that a person says in this time.

## Common mistakes

- Sending symbols the model may misread, such as "3/4" or "Dr". Write them as they should be spoken.
- Sending Markdown. A listener does not want to hear asterisks or a web address.
- Testing one short sentence. Try names, numbers, questions and long text.
- Treating a voice as proof of identity. It can be copied.

## What the research shows

Tacotron 2 (2017) scored **4.53** on the MOS scale, close to 4.58 for professional recordings. VALL-E (2023) could copy a voice it had not heard in training from a sample of **3 seconds**, and its authors warned about impersonation.

Can people hear the difference? Mai et al. (2023) tested 529 people. They recognised **73%** of the fake clips, and showing them examples first helped only a little. So do not rely on listeners to notice. Tell them.

# Exercise

Write `mayUse(consent, use, today)`. Return `true` only if there is a consent record, it was not withdrawn, it lists this use, and it has not expired. The last valid day is `consent.until`. Dates are strings such as `"2026-12-31"`.

```js starter
function mayUse(consent, use, today) {
  // Dates in this format can be compared with <=
  return true;
}
```

```js solution
function mayUse(consent, use, today) {
  if (!consent || consent.withdrawn) return false;
  return consent.uses.includes(use) && today <= consent.until;
}
```

```js checks
mayUse({ uses: ["audiobook"], until: "2026-12-31", withdrawn: false }, "audiobook", "2026-12-31") // => true
mayUse({ uses: ["audiobook"], until: "2026-12-31", withdrawn: false }, "advert", "2026-06-01") // => false
[mayUse({ uses: ["audiobook"], until: "2026-12-31", withdrawn: true }, "audiobook", "2026-06-01"), mayUse(null, "audiobook", "2026-06-01")] // => [false,false]
mayUse({ uses: ["audiobook"], until: "2026-12-31", withdrawn: false }, "audiobook", "2027-01-01") // => false
```

# Learn more

- video | [Research Paper Explained - Neural Text To Speech basics: Tacotron2!](https://www.youtube.com/watch?v=8HQmOe_DfV0) | RR with deku | An informal walk through the paper. The first 7 minutes give the overview, and spectrograms start at 7:01.
- read | [Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers](https://arxiv.org/abs/2301.02111) | Wang et al., 2023 | The VALL-E paper: speech as tokens, and a voice from 3 seconds of sound.
- read | [Warning: Humans cannot reliably detect speech deepfakes](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0285333) | Mai et al., PLOS ONE, 2023 | The listening test with 529 people.
- read | [Article 50: Transparency obligations](https://artificialintelligenceact.eu/article/50/) | EU Artificial Intelligence Act | The text of the EU rules on telling people and labelling generated content.

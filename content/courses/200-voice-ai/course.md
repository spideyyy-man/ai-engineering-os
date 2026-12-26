---
title: Speech and Voice Agents
topic: Voice AI
level: Advanced
description: How a computer hears, how it speaks, and how to build an agent that answers without talking over people.
tags: Speech recognition, Text to speech, Voice agents
---

# Quiz

## Sound is sampled 16,000 times per second. How many samples are in 5 seconds?

- [ ] 3,200
- [ ] 16,000
- [x] 80,000
- [ ] 480,000

> 5 x 16,000 = 80,000.

## The correct text has 10 words. The output has 1 wrong word, 1 missing word and 1 added word. What is the word error rate?

- [x] 30%
- [ ] 10%
- [ ] 20%
- [ ] 33%

> All three kinds of error count: (1 + 1 + 1) / 10 = 30%.

## Why can Whisper write a sentence that nobody said?

- [ ] It hears sounds above 8,000 Hz as words
- [ ] It copies sentences from the recording it heard before
- [ ] It translates background noise word by word
- [x] Its decoder generates text, like a language model

> The decoder predicts likely text one token at a time, so fluent output is no proof that it was spoken.

## What does a vocoder do?

- [ ] It turns text into a spectrogram
- [x] It turns a spectrogram into sound
- [ ] It turns sound into text
- [ ] It turns a voice sample into text

> In a two-part system, the first network predicts the spectrogram and the vocoder makes the sound.

## A voice actor agreed that you may clone their voice for an audiobook. You now want it for adverts. What do you do?

- [ ] Use it, because consent was given
- [ ] Use it with a label
- [ ] Change the pitch a little
- [x] Ask for consent for this new use

> Consent covers a named use. A label informs listeners, but it does not replace the speaker's permission.

## All parts of a voice agent already stream. Which part often takes the most time?

- [x] Waiting to be sure that the user has finished
- [ ] Writing the last sentence of the reply
- [ ] Making the audio for the whole reply before it plays
- [ ] Writing down the user's last word

> Streaming cannot shorten this wait. A turn detection model can, because it also looks at what was said.

## The user interrupts after hearing half of the reply. What belongs in the history?

- [ ] The full reply
- [x] Only the part that the user heard
- [ ] Nothing from this turn
- [ ] Only the user's words, without any reply

> With the full reply in its history, the agent would assume that the user knows things they never heard.

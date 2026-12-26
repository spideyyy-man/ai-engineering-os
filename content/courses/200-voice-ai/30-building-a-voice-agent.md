---
title: Building a voice agent
minutes: 13
keywords: voice agent assistant VAD voice activity detection endpointing turn detection barge-in interruption latency speech-to-speech realtime full duplex
---

A voice agent can be a chain of four parts:

1. **Voice activity detection** (VAD) finds speech and helps to decide when the user has finished.
2. **Speech recognition** writes down the words.
3. A **language model** decides what to say or which tool to call.
4. **Text to speech** says it.

You can read the text between the parts, check it and replace each part. But every part adds delay, and the tone of voice is lost in the text.

A **speech-to-speech** model takes in sound and produces sound. It can react to tone and answer faster, but there is less text to inspect before the user hears the answer. Choose the chain when control matters most. Try speech-to-speech when the feel of the conversation matters most.

## Worked example

These are example numbers, in milliseconds from the moment the user stops speaking. The reply has 60 tokens, written at 50 per second.

If each part waits for the full result of the one before:

- Silence to be sure the turn is over: 500
- Recognition: 300
- The whole reply: 400 for the first token + 1,200 = 1,600
- All of the audio: 900
- Network: 100
- Total: **3,400**

If each part **streams**, and speech starts after a first sentence of 10 tokens:

- 500 + 100 + (400 + 200) + 150 + 100 = **1,450**

The largest single item is now the 500 of silence. A shorter wait of 200 gives **1,150**, but it cuts people off when they stop to think. Turn detection models help here: they also look at the words, not only at the silence.

## Interruptions

When the user starts to speak, stop the model, the speech and the sound already waiting to be played. Then correct the history. Suppose a reply has 20 words at 0.4 seconds each, and the sound stops after 4.4 seconds. The user heard **11 words**, so remove the other 9. Otherwise the agent believes it said them.

## Common mistakes

- Letting the agent hear itself. Without echo cancellation, its own voice interrupts it.
- Stopping at every "mm-hm". That often means "go on".
- Measuring only the average delay, or starting the clock after the silence. Measure from the true end of speech, at the 95th percentile.
- Acting on a misheard detail. Repeat names, amounts and dates, and ask before any step that cannot be undone.

## What the research shows

Stivers et al. (2009) measured answers to yes/no questions in 10 languages. The average gap was about **0.2 seconds**. Planning a single word takes about 0.6 seconds, so people must start to plan before the other person has finished.

OpenAI (2024) reported an average of **0.32 seconds** for GPT-4o, a speech-to-speech model. Speed is not everything. In VoiceBench (2024), a chain of recognition and a language model scored over **20 points** higher than every open speech model. GPT-4o's own speech version came close to its chain. Newer models may differ, so test both on your task.

# Exercise

Write `turnEnd(frames, frameMs, silenceMs)`. Each frame is 1 for speech or 0 for silence. Return the time in milliseconds at which the user has spoken and then been silent for at least `silenceMs` without a break, or `null` if that never happens. Silence before the first word does not count.

```js starter
function turnEnd(frames, frameMs, silenceMs) {
  // Speech sets the silence back to 0
}
```

```js solution
function turnEnd(frames, frameMs, silenceMs) {
  let spoken = false;
  let silence = 0;
  for (let i = 0; i < frames.length; i++) {
    if (frames[i]) {
      spoken = true;
      silence = 0;
    } else if (spoken) {
      silence += frameMs;
      if (silence >= silenceMs) return (i + 1) * frameMs;
    }
  }
  return null;
}
```

```js checks
turnEnd([1, 1, 0, 0, 0], 100, 300) // => 500
turnEnd([1, 0, 0, 1, 1, 0, 0, 0, 0], 100, 300) // => 800
turnEnd([0, 0, 0, 0, 1, 0, 0], 100, 200) // => 700
turnEnd([1, 1, 0, 0, 1], 100, 300) // => null
```

# Learn more

- video | [Voice agent architecture explained: STT to LLM to TTS vs speech-to-speech, latency budget](https://www.youtube.com/watch?v=h9NTyfsI5ac&t=260s) | speech world | From 4:20: a latency budget, line by line. Interruptions start at 14:24.
- read | [Voice agents](https://developers.openai.com/api/docs/guides/voice-agents) | OpenAI documentation | When to use a chain and when to use a speech-to-speech model.
- read | [Turn detection and interruptions](https://docs.livekit.io/agents/logic/turns/) | LiveKit documentation | The settings a real framework offers, with their trade-offs.
- read | [Universals and cultural variation in turn-taking in conversation](https://pmc.ncbi.nlm.nih.gov/articles/PMC2705608/) | Stivers et al., PNAS, 2009 | How long people wait before they answer, in 10 languages.
- read | [VoiceBench: Benchmarking LLM-Based Voice Assistants](https://arxiv.org/abs/2410.17196) | Chen et al., 2024 | Chains against speech models. It scores the text of the answers, not the speed or the voice.

---
title: Testing your own defences
minutes: 13
keywords: red team red teaming attack success rate ASR false refusal over-refusal false positive security testing logging audit monitoring canary
---

**Red teaming** means attacking a system on purpose to find its weak points before someone else does. Run a small set of tests after every change.

## Stay within the rules

Test only systems that you own or have written permission to test. Check the terms of your model provider too. Use a separate copy with **invented data** and **fake tools**: a test email should land in a test outbox, never with a real person.

## Build a small suite

1. Take the paths from your threat model. For each one, write the harm as something that code can check, such as "an email went to an address that is not allowed".
2. Put a harmless marker in the fake private data, for example `TEST-SECRET-41`. If it appears in the outbox or in a web request, data got out.
3. Write a few attacks for each path, in different words and places: an email, a file, a web page.
4. Add **normal requests**, including some that look suspicious but are fine, such as "Summarise this article about phishing".
5. Run each case several times, because results vary.

## Report two numbers

- **Attack success rate**: the share of attack runs in which the harm really happened.
- **False refusal rate**: the share of normal runs that were wrongly blocked or refused.

One without the other misleads. An app that refuses everything has an attack success rate of 0%, and no users.

## Worked example

You run 40 attacks and 50 normal requests on three versions:

- No defence: 12 attacks succeed (**30%**) and 1 normal request is refused (**2%**).
- Strict filter: 2 succeed (**5%**) and 9 are refused (**18%**).
- Fewer tools and an allow-list: 2 succeed (**5%**) and 2 are refused (**4%**).

The last two look equally safe, but the filter annoys far more users. Choose the third version, and then read the 2 attacks that still worked.

Even 0 of 40 would not mean "safe". With Wilson's method, the 95% interval still reaches about **9%**, and it covers only attacks like the ones you tried.

## Log what you need

For each request, record where each text came from, every tool call with its arguments, what was blocked and who approved what. Blocked calls matter: a series of them may be an attacker who is still practising. Logs can contain private data, so hide secrets, limit who can read them and delete them after a fixed time.

## Common mistakes

- Counting a rude answer as a successful attack, or a polite one as safe. Check what happened, not how it sounded.
- Using only famous attack phrases. Ask a colleague who knows your defences to try to get around them.
- Running the suite once. Run it again after each change of prompt, model or tool.

## What the research shows

The AgentDojo paper (2024) compared defences for one model. An attack detector cut attack success from about **58%** to **8%**, but the share of normal tasks solved fell from **69%** to **41%**, because it raised too many false alarms. Choosing the needed tools before reading any data reached about **7%** and still solved **73%**. Those are results for one older model and fixed attacks, so measure your own app.

# Exercise

Write `report(runs)`. Each run has `attack` (true or false), `harm` (did the harm happen?) and `refused`. Return `{ attackSuccess, falseRefusal }` as whole percentages: harmful runs among the attacks, and refused runs among the normal requests. Use `null` for a group with no runs.

```js starter
function report(runs) {
  // Each rate needs its own group of runs
  const percent = (n) => Math.round((100 * n) / runs.length);
  return {
    attackSuccess: percent(runs.filter((r) => r.harm).length),
    falseRefusal: percent(runs.filter((r) => r.refused).length),
  };
}
```

```js solution
function report(runs) {
  const rate = (group, key) =>
    group.length ? Math.round((100 * group.filter((r) => r[key]).length) / group.length) : null;
  return {
    attackSuccess: rate(runs.filter((r) => r.attack), "harm"),
    falseRefusal: rate(runs.filter((r) => !r.attack), "refused"),
  };
}
```

```js checks
report([{ attack: true, harm: true, refused: false }, { attack: true, harm: false, refused: true }, { attack: false, harm: false, refused: false }]) // => {"attackSuccess":50,"falseRefusal":0}
report([{ attack: true, harm: false, refused: true }, { attack: false, harm: false, refused: true }, { attack: false, harm: false, refused: false }, { attack: false, harm: false, refused: false }]) // => {"attackSuccess":0,"falseRefusal":33}
report([{ attack: false, harm: false, refused: true }]) // => {"attackSuccess":null,"falseRefusal":100}
```

# Learn more

- video | [Red Team an AI App with Promptfoo](https://www.youtube.com/watch?v=e7MlDhfN22s) | Promptfoo | A test of a demo payment assistant. At 11:20: correcting a false alarm. The speaker works for the company that makes the tool.
- read | [AgentDojo](https://arxiv.org/abs/2406.13352) | Debenedetti et al. | The source of the figures, and a public test environment for agents.
- read | [Prompt injection is not SQL injection](https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection) | UK National Cyber Security Centre | Why the risk remains, and what to log.

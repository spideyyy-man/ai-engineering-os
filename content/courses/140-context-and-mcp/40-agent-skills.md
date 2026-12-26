---
title: Agent skills
minutes: 9
keywords: agent skills SKILL.md progressive disclosure skill folder instructions scripts
---

A model knows many facts, but not how **your** team does a job. You could put every procedure in the system prompt, but then each call pays for all of them, and the one that matters is buried among the others.

An **agent skill** is a folder with instructions that the agent opens only when it needs them. It is an open format, and many agents can read it.

```text
monthly-report/
  SKILL.md          instructions, always needed
  scripts/totals.py code the agent can run
  template.md       a file it opens when it needs it
```

The main file is called `SKILL.md`. It starts with a name and a description between two lines of `---`:

```text
---
name: monthly-report
description: Builds the monthly sales report from the
  orders export. Use when someone asks for the monthly
  report or the sales figures of a month.
---
1. Run scripts/totals.py on the export. Do not add up by hand.
2. Fill in template.md with the totals.
3. Orders marked "test" are not sales. Leave them out.
```

## Loaded in three stages

The agent does not read everything at once. This is called **progressive disclosure**:

| When | What is loaded | Size |
|---|---|---|
| At the start | The name and description of each skill | About 100 tokens each |
| When a task matches | The rest of `SKILL.md` | Keep it below 5,000 tokens and 500 lines |
| When a step needs it | Other files in the folder | Only what is opened |

A script can run without its code being read into the context. Only its output costs tokens.

## Worked example

You have 40 skills, and each has a body of 4,000 tokens:

- Everything in the system prompt: 40 x 4,000 = **160,000 tokens** in every call.
- As skills: 40 x 100 = 4,000 tokens at the start, plus 4,000 for the one in use = **8,000 tokens**.

```check
A skill has perfect instructions, but the agent never opens it. Where do you look first?
- [x] In the description, because nothing else was read
- [ ] In the scripts, because they may not run
- [ ] In the body, because it may be too long
- [ ] In the folder, because it may hold too many files
> Before a skill is opened, the agent has seen only its name and description. If they do not match the words of the request, the rest never gets a chance.
```

## Skill, tool or system prompt?

| You want the agent to | Use |
|---|---|
| Follow a rule in every task: "answer in French" | The system prompt, or a project file that is always loaded |
| Know how to do a job that comes up sometimes | A skill |
| Reach a system: read the calendar, create an order | A tool or an MCP server |

A skill explains how to do something. An MCP server gives access to something. They work well together: the skill can say which tools to use, and in which order.

## Writing a good one

- **The description decides whether it is used.** Say what the skill does **and** when to use it, with the words people really type. "Helps with documents" is too vague.
- **Write down what the model cannot know**: your rules, your exceptions, and each correction you had to make by hand.
- **Match the freedom to the risk.** For a review, give general guidance. For a step that must be exact, such as adding up money, supply a script.

A good way to start: do the task once together with the agent, correct it as you go, and then turn the corrections into the skill.

```check
Which line earns its place in the skill `monthly-report`?
- [ ] "A sales report is a document that shows sales over time."
- [ ] "Be careful and make sure that all numbers are correct."
- [ ] "Use Python to read CSV files, a common data format."
- [x] "Refunds count in the month of the refund, not of the sale."
> The model cannot guess your accounting rule, and getting it wrong changes the totals. It already knows what reports and CSV files are, and "be careful" does not tell it what to do.
```

## Common mistakes

- Asking a model to write the whole skill from nothing. You get general advice it already knew.
- Explaining what a PDF is. Every line competes for attention with the real task.
- Never testing it. Try requests that should start the skill and requests that should not.
- Installing a stranger's skill without reading it. It can contain scripts, and they run with your agent's rights.

## What the research shows

The security company Snyk scanned **3,984** public skills in February 2026. It found at least one security flaw in 37% of them, and a critical one in 13%, such as malware or hidden instructions. Snyk sells security tools, so it has an interest in the topic, but the advice is sound: treat a skill like any other software you install.

# Objectives

- write a `SKILL.md` whose description starts it at the right moment
- compute what skills save compared with one long system prompt
- choose between a skill, a tool and the system prompt
- decide what belongs in the instructions and what belongs in a script

# Exercise

Write `skillErrors({ folder, name, description })`, which lists the fields that break the format, in this order. All three are strings.

- `"name"`: it must have 1 to 64 characters, only lowercase letters a-z, digits and hyphens, with no hyphen at the start or end and no two in a row.
- `"folder"`: it must equal the name, even if the name itself is wrong.
- `"description"`: it must have 1 to 1,024 characters.

```js starter
function skillErrors({ folder, name, description }) {
  const errors = [];
  return errors;
}
```

```js solution
function skillErrors({ folder, name, description }) {
  const errors = [];
  if (name.length > 64 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) errors.push("name");
  if (folder !== name) errors.push("folder");
  if (description.length < 1 || description.length > 1024) errors.push("description");
  return errors;
}
```

```js checks
skillErrors({ folder: "monthly-report", name: "monthly-report", description: "Builds the monthly report." }) // => []
skillErrors({ folder: "pdf", name: "PDF-Tools", description: "" }) // => ["name","folder","description"]
skillErrors({ folder: "a--b", name: "a--b", description: "x".repeat(1024) }) // => ["name"]
skillErrors({ folder: "a".repeat(65), name: "a".repeat(65), description: "x".repeat(1025) }) // => ["name","description"]
```

# Hints

- Check the three fields one after another, and push a word for each one that fails. The order of your `if` lines is the order of the result.
- A regular expression can describe the name: one or more letters or digits, then any number of groups that start with one hyphen.
- The pattern is `/^[a-z0-9]+(-[a-z0-9]+)*$/`. It already rejects an empty name, so only the upper limit of the length is left to check.

# Learn more

- video | [5 Best Practices for Building AI Agent Skills](https://www.youtube.com/watch?v=qYNs80FKIVc) | IBM Technology | Descriptions, lean instructions, scripts and safety in 13 minutes.
- read | [Specification](https://agentskills.io/specification) | Agent Skills | The rules checked in the exercise.
- read | [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) | Claude documentation | Good and bad examples of descriptions and instructions.
- read | [ToxicSkills](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/) | Snyk, 2026 | The scan of 3,984 public skills, and how the attacks work.

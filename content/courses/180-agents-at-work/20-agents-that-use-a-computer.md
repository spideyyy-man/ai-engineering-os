---
title: Agents that use a computer
minutes: 12
keywords: computer use browser agent GUI screenshot accessibility tree DOM click OSWorld WebArena sandbox virtual machine RPA
---

Some software has no API. A **computer-use agent** works with the screen instead: it looks, chooses a click or some typing, and looks again.

## Two ways to see

- **Screenshots.** The model sees an image and answers with a position, such as "click at 640, 410". This works with almost any program. But small icons get lost, and a button can move before the click arrives.
- **Page structure.** Browsers build an **accessibility tree** for screen readers. It lists each element with its role, name and state, such as `button "Continue"`. The agent can choose an element instead of guessing a position. This fails when the page is badly built, for example when a button is only coloured text.

Many agents mix both: the tree to act, and a screenshot to check.

## Use the screen last

Choose the first option that works:

1. An **API** or a tool made for the task.
2. The **page structure** in a browser.
3. **Screenshots** and clicks.

You can combine them: fetch the data through an API, and use the screen only for the one step that has no API.

## Worked example

An agent must copy an invoice into an old program. That takes 30 steps, and each step works 98% of the time. If the steps are independent:

- All 30 go right: 0.98^30 = **55%** of runs.
- At 99% for each step: 0.99^30 = **74%**.
- If an API does most of the work and 5 screen steps remain: 0.98^5 = **90%**.

Checking helps too. Suppose the agent notices every failed step and can safely try it once more. A step then fails only if both tries fail: 0.02 x 0.02 = 0.0004. Thirty steps succeed in 0.9996^30 = **99%** of runs. Real checks miss some errors, so expect less.

## A safe environment

- Run the agent in a **virtual machine or container**, not on your own desktop.
- Use a separate account with few rights, and test data while you develop.
- Allow only the websites it needs. Text on a page can contain instructions for the agent.
- Let a person confirm payments, messages, deletions and legal terms.
- Set a limit on steps and time.

## Common mistakes

- Clicking on without checking the screen. One missed click makes later steps wrong.
- Retrying an action that may have worked. "Pay" pressed twice can pay twice, so check first.
- Measuring only success. Time and cost matter as well.

## What the research shows

**APIs help, and mixing helps more.** Song et al. (2024) compared agents on the WebArena websites. Browsing alone solved **14.8%** of tasks, APIs alone **29.2%**, and both together **38.9%**. The gain depended on how good each site's API was.

**Long tasks remain hard.** In the first OSWorld paper (2024), the best agent solved 12% of desktop tasks and people solved 72%. Agents have improved a lot since, so the authors built OSWorld 2.0 (2026) with work that takes a person about 1.6 hours. The best agent in that paper finished **20.6%** of the tasks. Typical problems were losing track of rules, guessing instead of asking, and not checking the result.

# Exercise

Write `findElement(node, role, name)`. It searches an accessibility tree. Each node has `id`, `role` and `name`, and may have a list of `children`. Return the `id` of the element with that role and name. Return `null` if there is no match or more than one, because the agent must not guess.

```js starter
function findElement(node, role, name) {
  // Look at this node, and then at its children
  return node.role === role && node.name === name ? node.id : null;
}
```

```js solution
function findElement(node, role, name) {
  const found = [];
  const visit = (n) => {
    if (n.role === role && n.name === name) found.push(n.id);
    (n.children ?? []).forEach(visit);
  };
  visit(node);
  return found.length === 1 ? found[0] : null;
}
```

```js checks
findElement({ id: 1, role: "page", name: "Seats", children: [{ id: 2, role: "text", name: "Continue" }, { id: 3, role: "form", name: "Choice", children: [{ id: 4, role: "button", name: "Continue" }] }] }, "button", "Continue") // => 4
findElement({ id: 1, role: "page", name: "Seats", children: [{ id: 2, role: "text", name: "Continue" }] }, "button", "Continue") // => null
findElement({ id: 1, role: "page", name: "Files", children: [{ id: 2, role: "button", name: "Delete" }, { id: 3, role: "button", name: "Delete" }] }, "button", "Delete") // => null
findElement({ id: 7, role: "button", name: "Save" }, "button", "Save") // => 7
```

# Learn more

- video | [How AI Agents See Your Website: Pixels, DOM or the Accessibility Tree](https://www.youtube.com/watch?v=kmZ3jAsBC64&t=65s) | Pixel Grid UI | From 1:05: three ways to read a page. At 5:06: how to repair a page that agents cannot use.
- read | [Computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) | Claude documentation | How screenshots and clicks work in practice, with security advice.
- read | [Beyond Browsing: API-Based Web Agents](https://arxiv.org/abs/2410.16464) | Song et al., 2024 | The comparison of browsing, APIs and both. The figures are from version 3 (2025).
- read | [OSWorld](https://arxiv.org/abs/2404.07972) | Xie et al., 2024 | The first version of the desktop benchmark.
- read | [OSWorld 2.0](https://arxiv.org/abs/2606.29537) | Yuan et al., 2026 | Longer tasks, and how agents fail at them.

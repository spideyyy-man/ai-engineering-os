---
title: Agents that use a computer
minutes: 10
keywords: computer use browser agent GUI screenshot accessibility tree DOM click OSWorld WebArena sandbox virtual machine RPA
---

Some software has no API, so a program cannot ask it for data directly. A **computer-use agent** works with the screen instead: it looks, chooses a click or some typing, and looks again. This opens almost any program to an agent, but every click is one more thing that can go wrong.

## Two ways to see

**Screenshots.** The model sees an image and answers with a position, such as "click at 640, 410".

**Page structure.** Browsers build an **accessibility tree** for screen readers. It lists each element with its role, name and state, such as `button "Continue"`. The agent can choose an element instead of guessing a position.

| | Screenshots | Page structure |
|---|---|---|
| Works with | Almost any program | Mostly web pages |
| Weak point | Small icons, and buttons that move before the click | Badly built pages |
| Size of the input | An image at each step | Text, which can be very long on a large page |

Many agents mix both: the tree to act, and a screenshot to check.

```check
On a web page, "Buy" is plain coloured text that reacts to clicks. The agent uses only the accessibility tree and looks for a button called "Buy". What happens?
- [ ] It clicks the right place, because the text is in the tree
- [x] It finds no such button, so it needs a screenshot
- [ ] It finds two buttons and must choose
- [ ] The browser turns the text into a button
> The tree shows the role that the page declares. This element was never declared as a button. The same mistake shuts out people who use a screen reader, so the best fix is in the page.
```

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

```check
You can improve this 30-step agent in one of two ways. Which one gives the higher success rate?
- [ ] Keep 30 steps and raise each step from 98% to 99%
- [ ] Both give the same result
- [ ] Neither changes the result much
- [x] Keep 98% and cut the task to 10 steps
> 0.99^30 is 74%, but 0.98^10 is 82%. Removing steps is often easier than making each one more reliable.
```

Checking helps too. Suppose the agent notices a failed step and can safely try it once more:

```python run
def success(steps, right, noticed=0.0):
    """Chance that every step works, if noticed failures get one more try."""
    step = right + (1 - right) * noticed * right
    return step ** steps

print(f"30 steps:               {success(30, 0.98):.0%}")
print(f"30 steps, all noticed:  {success(30, 0.98, noticed=1.0):.0%}")
print(f"30 steps, half noticed: {success(30, 0.98, noticed=0.5):.0%}")
print(f"5 steps:                {success(5, 0.98):.0%}")
```

An agent that notices every failure would finish 99% of runs. Real checks miss some errors, so the third line is more realistic. Try 100 steps, about the length of a real office task.

## A safe environment

- Run the agent in a **virtual machine or container**, not on your own desktop.
- Use a separate account with few rights, and test data while you develop.
- Allow only the websites it needs.
- Let a person confirm payments, messages, deletions and legal terms.
- Set a limit on steps and time.

> [!WARNING]
> Text on a page can contain instructions written for the agent. Treat every page as untrusted, also one that you visit every day.

## Common mistakes

- Clicking on without checking the screen. One missed click makes later steps wrong.
- Retrying an action that may have worked. "Pay" pressed twice can pay twice, so look before you repeat. The page below is a fake that loses its answer the first time, although the payment went through:

```python run
payments = []

def click_pay():
    payments.append("30 euros")
    return "error page" if len(payments) == 1 else "Payment received"

def pay(look_first):
    payments.clear()
    if click_pay() != "Payment received":
        already_paid = look_first and len(payments) > 0   # ask the bank
        if not already_paid:
            click_pay()
    return payments

print("click again:   ", pay(look_first=False))
print("look, then act:", pay(look_first=True))
```

- Measuring only success. Time and cost matter as well.

## What the research shows

**APIs help, and mixing helps more.** Song et al. (2024) compared agents on the WebArena websites. Browsing alone solved **14.8%** of tasks, APIs alone **29.2%**, and both together **38.9%**. The gain depended on how good each site's API was.

**Long tasks remain hard.** In the first OSWorld paper (2024), the best agent solved 12% of desktop tasks and people solved 72%. Agents have improved a lot since, so the authors built OSWorld 2.0 (2026) with work that takes a person about 1.6 hours. The best agent in that paper finished **20.6%** of the tasks. Later systems score higher, so look at a current leaderboard for today's numbers. Typical problems in the paper were losing track of rules, guessing instead of asking, and not checking the result.

# Objectives

- choose between an API, the page structure and screenshots
- compute how often a task with many steps succeeds
- design a retry that cannot do the same action twice

# Exercise

Write `find_element(node, role, name)`. It searches an accessibility tree. Each node is a dictionary with `id`, `role` and `name`, and may have a list of `children`, at any depth. Role and name must match exactly. Return the `id` of the element with that role and name. An `id` can be 0. Return `None` if there is no match or more than one, because the agent must not guess.

```python starter
def find_element(node, role, name):
    # Look at this node, and then at its children
    if node["role"] == role and node["name"] == name:
        return node["id"]
    return None
```

```python solution
def walk(node):
    """Give the node and everything below it."""
    yield node
    for child in node.get("children", []):
        yield from walk(child)

def find_element(node, role, name):
    found = [n["id"] for n in walk(node) if (n["role"], n["name"]) == (role, name)]
    return found[0] if len(found) == 1 else None
```

```python checks
find_element({"id": 1, "role": "page", "name": "Seats", "children": [{"id": 2, "role": "text", "name": "Continue"}, {"id": 3, "role": "form", "name": "Choice", "children": [{"id": 4, "role": "button", "name": "Continue"}]}]}, "button", "Continue")  # => 4
find_element({"id": 1, "role": "page", "name": "Seats", "children": [{"id": 2, "role": "text", "name": "Continue"}]}, "button", "Continue")  # => None
find_element({"id": 1, "role": "page", "name": "Files", "children": [{"id": 2, "role": "button", "name": "Delete"}, {"id": 3, "role": "button", "name": "Delete"}]}, "button", "Delete")  # => None
find_element({"id": 5, "role": "page", "name": "Form", "children": [{"id": 0, "role": "button", "name": "Save"}]}, "button", "Save")  # => 0
```

# Hints

- Collect every match first, and decide at the end. If you return at the first match, you cannot notice a second one.
- Write a helper that handles one node and then calls itself for each child. Some nodes have no `children`, so use `node.get("children", [])`. Do not collect into a default argument such as `found=[]`: Python makes that list once and keeps it between calls.
- Return the only entry if the list has length 1, and `None` otherwise. Check the length and not the id itself, because an id of 0 counts as false.

# Learn more

- video | [How AI Agents See Your Website: Pixels, DOM or the Accessibility Tree](https://www.youtube.com/watch?v=kmZ3jAsBC64&t=65s) | Pixel Grid UI | From 1:05: three ways to read a page. At 5:06: how to repair a page that agents cannot use.
- read | [Computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) | Claude documentation | How screenshots and clicks work in practice, with security advice.
- read | [Beyond Browsing: API-Based Web Agents](https://arxiv.org/abs/2410.16464) | Song et al., 2024 | The comparison of browsing, APIs and both. The figures are from version 3 (2025).
- read | [OSWorld](https://arxiv.org/abs/2404.07972) | Xie et al., 2024 | The first version of the desktop benchmark.
- read | [OSWorld 2.0](https://arxiv.org/abs/2606.29537) | Yuan et al., 2026 | Longer tasks, and how agents fail at them.

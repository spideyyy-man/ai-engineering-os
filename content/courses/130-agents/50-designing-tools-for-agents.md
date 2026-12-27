---
title: Designing tools for agents
minutes: 10
keywords: tool design writing good tools API wrapper tool description error message tool search namespacing
---

An API is made for a programmer, who reads the documentation once and writes code that calls it in the right order. An agent chooses its next call again at every step, and it pays for every token that comes back. So a good API is often a poor set of tools.

## Build around tasks, not endpoints

Suppose "schedule a call with Jane" needs five endpoints: find the user, get her ID, list her events, find a gap, create the event. Give the agent one `schedule_call` tool instead, and let your code do the five steps. Code does them in the right order every time.

This works when the steps are fixed. If the agent has to look at the result of one step before it can choose the next, keep them apart.

## Return what helps

- **Search instead of list.** `search_contacts("Jane")` beats a tool that returns every contact.
- **Readable values.** Names say more to a model than long random IDs. Return an ID only if a later call needs it.
- **A limit, with a hint.** "Showing 5 of 120. Add a surname to narrow it down" tells the agent what to do next.
- **Errors that explain.** Say what was wrong and show a correct example.

Compare two results for the same search:

```json
{ "status": 200, "data": [{ "uid": "8f3c-11e9-a2", "ts": 1767225600, "st": 4 }] }
```

```json
{ "orders": [{ "order_id": "104512", "placed": "1 January 2026", "status": "shipped" }],
  "note": "Showing 1 of 1." }
```

The first is short, but the agent must guess what `4` means. The second can be used at once.

```check
A search finds 120 matches, and your tool returns the first 5 with no other text. What is the most likely harm?
- [x] The agent acts as if only 5 matches exist
- [ ] The agent runs out of context
- [ ] The agent calls the tool 120 times
- [ ] The model rejects the result as incomplete
> The agent sees 5 results and nothing that says more were left out. It may then tell the user "you have 5 open orders". One line with the real total prevents this.
```

## Write the description with care

Explain the tool as you would to a new colleague: what it does, when to use it and when not to, and what the inputs look like. Name inputs clearly, such as `user_id` and not `user`. If tools from several services come together, a prefix such as `calendar_search` keeps them apart.

| | Description of `search_orders` |
|---|---|
| Weak | "Searches orders." |
| Better | "Find orders of the current customer by product name or date. Returns at most 10, newest first. If you already have an order ID, use `get_order` instead." |

## Worked example

**Fewer steps.** Say an agent makes each call correctly 90% of the time. A chain of five calls all goes right in only 0.9 x 0.9 x 0.9 x 0.9 x 0.9 = **59%** of runs. With one tool that does all five steps, there is a single choice to get right: **90%**.

```python run
import numpy as np

right = np.array([0.80, 0.90, 0.95, 0.99])   # chance that one call is right
steps = np.array([1, 2, 5, 10, 20])          # calls in a chain
repaired = 0.0                               # share of errors it fixes itself

right = right + (1 - right) * repaired
(100 * right[:, None] ** steps).round()      # % of runs without an error
```

Read a row from left to right: even an agent that is right 99% of the time loses 18% of its runs over 20 calls. Real agents notice and repair some errors, so set `repaired` to 0.5. It helps a lot, and shorter chains still win.

**Smaller results.** An address book has 2,000 contacts of about 50 tokens each. Listing them costs 100,000 tokens. A search that returns the best 5 costs **250**.

## Too many tools

Every definition takes up context, and similar tools are easy to confuse. First remove tools that nobody needs and merge those that overlap. If you still have dozens, some platforms offer **tool search**: the agent sees one search tool and loads the few definitions it needs.

```check
You want to merge tools. Which pair should stay separate?
- [ ] `get_customer_name` and `get_customer_email`
- [ ] `find_free_slot` and `book_slot`, which are always called together
- [ ] `search_orders_by_date` and `search_orders_by_product`
- [x] `view_backups` and `delete_backup`
> Reading backups is harmless and deleting one cannot be undone. As two tools, you can let the first run freely and ask a person before the second. The other pairs differ only in detail, or always belong together.
```

## Common mistakes

- Turning a whole API into tools automatically.
- Hiding two very different actions in one tool, such as reading and deleting. Keep risky actions separate, so that you can ask a person to approve them.
- Changing a description without a test. Run the same tasks before and after, and read which tools were called.
- Skipping normal unit tests. The code inside a tool must work every time.

## What the research shows

Anthropic (2025) counted 58 tools from five common services: their definitions used about **55,000 tokens** before the conversation began. With tool search, accuracy in its internal tests with large tool collections rose from 49% to **74%** for Claude Opus 4 and from 79.5% to **88.1%** for Claude Opus 4.5. These are the company's own tests of its own feature, so measure on your tasks.

# Objectives

- turn a set of API endpoints into a few tools built around tasks
- rewrite a tool result or an error so that an agent knows what to do next
- estimate what longer chains and larger results cost
- decide which actions to merge into one tool and which to keep apart

# Exercise

Write `search_contacts(contacts, query, limit)`. `contacts` is a list of dicts with `id`, `name` and `email`. Match `query` anywhere in the name, ignoring upper and lower case, and keep the original order. Return `{"results": [...], "note": ...}`.

- `results` holds at most `limit` contacts, each with only `name` and `email`. `limit` is at least 1.
- `note` helps the agent: `"No match. Try a shorter name."` if nothing matched, `"Showing 2 of 5. Use a longer name."` (with the real numbers) if you left some out, and otherwise an empty string.

```python starter
def search_contacts(contacts, query, limit):
    return {"results": contacts, "note": ""}
```

```python solution
def search_contacts(contacts, query, limit):
    found = [c for c in contacts if query.lower() in c["name"].lower()]
    if not found:
        note = "No match. Try a shorter name."
    elif len(found) > limit:
        note = f"Showing {limit} of {len(found)}. Use a longer name."
    else:
        note = ""
    results = [{"name": c["name"], "email": c["email"]} for c in found[:limit]]
    return {"results": results, "note": note}
```

```python checks
search_contacts([{"id": "a91f", "name": "Jane Roy", "email": "jane@x.org"}, {"id": "77c0", "name": "Omar Diaz", "email": "omar@x.org"}], "jane", 1)  # => {"results": [{"name": "Jane Roy", "email": "jane@x.org"}], "note": ""}
search_contacts([{"id": "a91f", "name": "Jane Roy", "email": "jane@x.org"}], "Janet", 5)  # => {"results": [], "note": "No match. Try a shorter name."}
search_contacts([{"id": i, "name": name, "email": f"{i}@x.org"} for i, name in enumerate(["Ann Lee", "Bo Li", "Joanne Fox", "Anna Poe"])], "ANN", 2)  # => {"results": [{"name": "Ann Lee", "email": "0@x.org"}, {"name": "Joanne Fox", "email": "2@x.org"}], "note": "Showing 2 of 3. Use a longer name."}
```

# Hints

- Work in two steps: first find all matches, then cut the list. You need the full count for the note.
- Compare with `query.lower() in name.lower()`. The slice `found[:limit]` is safe even when the list is shorter than `limit`.
- Build a new dict with `name` and `email` for each result. There are three notes: nothing found, more found than `limit`, and everything shown.

# Learn more

- video | [The #1 Mistake Building MCP Tools](https://www.youtube.com/watch?v=q1CG02bYEqY&t=81s) | Sam Partee, Agentic AI Foundation | From 1:21: why endpoints make poor tools. The speaker's company sells tools for agents.
- read | [Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) | Anthropic | Principles, with examples of good and bad results and errors.
- read | [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) | Anthropic | The source of the figures on tool search.

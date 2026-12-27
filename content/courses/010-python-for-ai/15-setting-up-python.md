---
title: Setting up Python
minutes: 13
keywords: install uv pip venv virtual environment requirements.txt lockfile notebook jupyter API key .env dependencies
---

You follow a tutorial, install a package, and it works. Two weeks later you install something for another project, and the first one breaks. Or your code runs on your laptop and fails on your colleague's. Both problems come from the same habit: one big pile of packages for everything.

The exercises in this app run Python in your browser, so you can do all of them without this setup. NumPy is available there too, but other packages are not. You need your own setup for PyTorch, for files on your computer, and for every project of your own.

## One project, one environment

A **virtual environment** is a folder with its own set of installed packages. Each project gets one. If project A needs version 1 of a package and project B needs version 2, both can have it.

Two sets of tools can manage this:

| Job | uv | Built into Python |
|---|---|---|
| Install Python itself | done for you | download it from python.org |
| Create the environment | done for you | `python -m venv .venv` |
| Add a package | `uv add numpy` | `python -m pip install numpy` |
| Record exact versions | `uv.lock`, done for you | `python -m pip freeze > requirements.txt` |
| Run a file | `uv run hello.py` | activate the environment, then `python hello.py` |

**uv** is a newer tool that does all these jobs quickly, and we use it here. You will meet **pip** and `requirements.txt` in many older projects, so learn to recognise them. In one project, use one of the two.

## Worked example: from nothing to NumPy

Install uv once per computer. In a terminal on macOS or Linux:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

On Windows, in PowerShell:

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Open a new terminal, then create a project and add a package:

```bash
uv init my-project
cd my-project
uv add numpy
```

Save this as `hello.py` in the new folder:

```python
import numpy as np

print(np.zeros((2, 3)).shape)
```

Run it with `uv run hello.py`. It prints `(2, 3)`. You never had to activate anything: `uv run` uses the environment of the project you are in.

```check
You run "pip install pandas" and it reports success. Your script then stops with "No module named pandas". What is the most likely cause?
- [ ] The download was damaged, so pandas must be installed again
- [x] pip and the script use two different environments
- [ ] The script must be restarted before new packages appear
- [ ] pandas has to be added to the script's folder by hand
> A computer often has several Pythons, and the pip you called may belong to another one. With "python -m pip install" you install into the Python you name. With uv, "uv add" and "uv run" always use the same project.
```

When you doubt which Python you are in, ask it. This is the one in your browser:

```python run
import sys
import numpy

print("Python", sys.version.split()[0])
print("NumPy ", numpy.__version__)
```

On your own computer, add `print(sys.executable)`. It shows the path of the Python that runs your script, so you can see whether it belongs to your project.

## Pin your versions

AI libraries change fast. Code that works with today's version may fail with next month's. To **pin** a version means to write down the exact one: `numpy==2.3.0`.

uv keeps two files, and you should share both with your code:

- `pyproject.toml` says what you asked for, such as `numpy>=2.3.0`: this version or a newer one.
- `uv.lock` records what was actually installed, down to the exact version of every package, including those your packages need.

On another computer, `uv sync` rebuilds the same set of packages from the lock file. The `.venv` folder itself is never shared. It is large, it is made for one computer, and you can delete and rebuild it at any time.

## Notebook or script?

A **notebook** runs code in small cells and shows each result below its cell. A **script** is a plain `.py` file that runs from top to bottom.

| Use a notebook to… | Use a script to… |
|---|---|
| look at data and draw charts | train for hours |
| try an idea step by step | run on a server or on a schedule |
| explain a result to someone | share functions between files and test them |

To open a notebook inside a uv project, run `uv run --with jupyter jupyter lab`.

The trap in notebooks is **hidden state**. Variables stay in memory, whatever order you ran the cells in, even if you have since deleted the cell that made them.

```check
Cell 1 is x = 1. Cell 2 is x = x + 1. You run cell 1 once and cell 2 three times, then save and send the notebook. Your colleague runs all cells from the top. What is x for each of you?
- [ ] 4 for both, because the notebook saves its variables
- [ ] 2 for both, because each cell counts only once
- [x] 4 for you and 2 for your colleague
- [ ] 1 for you and 2 for your colleague
> Each run of cell 2 changes the x in your memory. Your colleague starts fresh and runs it once. Before you trust or share a notebook, restart it and run all cells in order.
```

This page works like a notebook, so you can cause the problem yourself. Run the first block once and the second one three times:

```python run
x = 1
x
```

```python run
x = x + 1
x
```

You see 2, then 3, then 4, and the code has not changed. Run the first block again and the count starts afresh. Restarting a notebook does the same for all variables at once.

## Keep API keys out of your code

An **API key** is a password for a paid service. Anyone who has it can spend your money. If it is written in your code, it goes wherever the code goes: to GitHub, to a colleague, into a screenshot.

Put it in a file called `.env` instead:

```
MY_API_KEY=your-key-here
```

Read it from the **environment variables**, which are settings that a program receives from outside:

```python run
import os

os.environ["MY_API_KEY"] = "not-a-real-key"   # stands in for the .env file

key = os.environ["MY_API_KEY"]
print("Key found,", len(key), "characters")
```

In a real script you leave out the line that sets the key, because it comes from outside. Run the script with `uv run --env-file .env call.py`. Then add a line with `.env` to the file `.gitignore`, so that Git leaves it out. `uv init` creates a `.gitignore`, but `.env` is not in it.

**Try it:** read `"MY_API_KEI"` instead, with a typo. The program stops with a `KeyError` at once. That is better than sending an empty key and searching for the reason later.

> [!WARNING]
> If a key was ever pushed to a public place, deleting it from the file does not help: the old version is still in the history. Cancel the key at the provider first and create a new one.

## Common mistakes

- **Installing everything into one Python.** It works until two projects disagree. Make an environment for each project from the first day.
- **Sharing code without its versions.** Commit `pyproject.toml` and `uv.lock`, or `requirements.txt`.
- **Printing a key to check it.** It ends up in logs and saved notebooks. Print its length instead.

# Objectives

- create a project with its own environment and run a script in it
- find out why an installed package is "not found"
- keep an API key out of your code and out of Git

# Exercise

A colleague sends you a `requirements.txt` and you want to know which packages are not pinned. Write `unpinned(text)`. It returns a list with the names of all packages without an exact version, in the order of the file.

- `numpy==2.3.0` is pinned. `numpy`, `numpy>=2.0` and `numpy~=2.0` are not.
- Skip empty lines and lines that start with `#`. Lines may have spaces at both ends.
- A name contains only letters, digits, `-`, `_` and `.`. It may be followed directly by the version, or by spaces first.
- A line may end with a condition after a `;`, such as `tomli>=2.0; python_version == '3.10'`. It says when the package is needed, not which version, so ignore it.

```python starter
def unpinned(text):
    return text.splitlines()
```

```python solution
import re


def unpinned(text):
    names = []
    for line in text.splitlines():
        requirement = line.split(";")[0].strip()
        if not requirement or requirement.startswith("#") or "==" in requirement:
            continue
        names.append(re.match(r"[\w.-]+", requirement).group())
    return names
```

```python checks
unpinned("numpy==2.3.0\npandas")  # => ["pandas"]
unpinned("numpy>=2.0\ntorch~=2.5\nscikit-learn==1.7.0")  # => ["numpy", "torch"]
unpinned("# tools\n\n  requests >= 2.0  \n")  # => ["requests"]
unpinned("tomli>=2.0; python_version == '3.10'")  # => ["tomli"]
unpinned("numpy==2.3.0")  # => []
```

# Hints

- Work in three steps: clean each line, drop the lines you do not need, and cut what is left down to the name.
- `line.split(";")[0]` drops the condition, and `strip()` removes the spaces at both ends. After that, an empty line is `""`. Only `==` means pinned.
- For the name, take the characters from the start of the line for as long as they are allowed in a name. `re.match(r"[\w.-]+", line).group()` does that.

# Learn more

- video | [This Tool Replaces pip, Poetry, pyenv, and More (It's Fast)](https://www.youtube.com/watch?v=qh98qOND6MI) | ArjanCodes | uv in use, and which older tools it takes over from.
- read | [Working on projects](https://docs.astral.sh/uv/guides/projects/) | uv documentation | The files in a project, and the commands you use every day.
- read | [Virtual environments and packages](https://docs.python.org/3/tutorial/venv.html) | Python documentation | The same jobs with venv and pip, which come with Python.
- read | [Removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) | GitHub documentation | What to do when a key has been pushed.

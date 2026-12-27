---
title: Packing it in a container
minutes: 14
keywords: Docker Dockerfile image layer cache uv multi-stage non-root secrets health check HEALTHCHECK dockerignore registry
---

"It works on my machine." The server has another Python version, an older library and no file called `prompts/answer.md`. Each new machine is a new chance to forget something.

A **container image** packs your code with everything it needs: a small Linux system, Python, the libraries and your files. A **container** is a running copy of an image. The image you tested is the image that runs in production.

## The Dockerfile

A **Dockerfile** is the recipe. This one uses **uv**, a fast package manager for Python. It expects a `pyproject.toml`, the lock file `uv.lock` with the exact version of every library, and your code in `app/`. If your code reads other files, such as prompts, copy them in stage 2 as well.

```dockerfile
# Stage 1: install the libraries
FROM python:3.14-slim AS build
COPY --from=ghcr.io/astral-sh/uv:0.13 /uv /bin/
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=0
WORKDIR /srv
COPY pyproject.toml uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev --no-install-project

# Stage 2: the image that ships
FROM python:3.14-slim
RUN useradd --system --uid 10001 app
WORKDIR /srv
COPY --from=build /srv/.venv .venv
COPY app/ app/
ENV PATH="/srv/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER app
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
    CMD ["python", "-c", "import urllib.request as r; r.urlopen('http://127.0.0.1:8000/health/live', timeout=2)"]
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--timeout-graceful-shutdown", "25"]
```

Build it and run it:

```bash
docker build -t assistant:1 .
docker run --rm -p 8000:8000 --env-file .env assistant:1
```

`--host 0.0.0.0` is easy to forget. By default uvicorn listens only inside the container, so the port seems dead from outside.

`--locked` stops the build if `uv.lock` does not match `pyproject.toml`. `--no-dev` leaves out test tools. The last option in `CMD` gives open streams 25 seconds to finish when the container is asked to stop.

## Layers: why the order matters

Each instruction that changes files makes a **layer**. On the next build, Docker reuses a layer if the instruction and the files it copies are the same. After the first change, it runs **every later step in that stage** again.

So put what rarely changes first. Libraries change once a week, and your code changes every hour:

| You changed | Libraries copied first (above) | `COPY . .` before `uv sync` |
|---|---|---|
| `app/main.py` | Copies `app/`, takes about a second | Installs all libraries again |
| `uv.lock` | Installs all libraries again | Installs all libraries again |

The prompt cache from **Prompt caching** follows the same rule: the first difference ends the match.

```check
A teammate adds `ENV BUILD_TIME=...` with the current time as the second line of stage 1, just after `FROM`. What happens to the builds?
- [ ] Nothing, because ENV copies no files
- [x] The libraries are installed again in each build
- [ ] Only the last layer is built again
- [ ] The build fails, because the time is not in the lock file
> The value differs each time, so that step is new, and all later steps in the stage follow, including `uv sync`. The mounted uv cache saves some downloads on the same machine. Values that always change belong at the end.
```

## Keep it small

A small image starts sooner on a new machine, because it must be downloaded first. It also contains less that can have security holes.

- **Start from `slim`.** The full `python:3.14` image brings compilers and many tools that a finished service does not need. In December 2026 it was a download of 435 MB, against 46 MB for `python:3.14-slim`. The service from the first lesson, built as above, came to 50 MB.
- **Use two stages.** Only the second one ships. uv, its cache and build tools stay behind in the first.
- **Write a `.dockerignore`.** It lists what the build may not see. Without it, `COPY . .` takes everything:

```text
.git
.venv
.env
__pycache__
tests/
evals/
```

Alpine images are smaller still, and tempting. They use another C library, so some Python packages have no ready-made build for them and must be compiled. Start with `slim`.

## Do not run as root

By default, the program in a container runs as **root**, the user who may do everything. If an attacker finds a hole in your service, or your agent runs a harmful command, root makes the next step easier. `USER app` switches to a user without rights. The files in `/srv` belong to root here, so the service can read its own code and cannot change it.

If it needs to write, give it one folder for that. Better still, write to storage outside the container, because files inside disappear with it.

## What must stay out

**Secrets.** Anyone who can download the image can read all of its layers. This looks safe, and is not:

```dockerfile
COPY .env .
RUN rm .env
```

The second line hides the file in a new layer. The layer with the file is still in the image. A small model of an image makes this visible, with a made-up key. Each layer is a dict of files, and `None` marks a deleted one:

```python run
layers = [
    {"/usr/bin/python": "Python 3.14"},            # FROM python
    {"/srv/.env": "MODEL_API_KEY=made-up-123"},    # COPY .env .
    {"/srv/.env": None},                           # RUN rm .env
    {"/srv/app/main.py": "app = FastAPI()"},       # COPY app/ app/
]

def what_the_container_sees(layers):
    files = {}
    for layer in layers:       # a later layer covers the earlier ones
        files |= layer
    return {path: text for path, text in files.items() if text is not None}

print("in the container:", list(what_the_container_sees(layers)))
for number, layer in enumerate(layers):
    for path, text in layer.items():
        if text and "KEY" in text:
            print(f"in layer {number}: {path} holds {text}")
```

The program inside sees no `.env`, and anyone who downloads the image can read it. Delete the second and third layer from the list: only a file that was never copied is really absent. `ENV API_KEY=...` and build arguments leave traces as well, which `docker history` can show. Pass secrets when the container **starts**. If the build itself needs one, for a private package for example, use `RUN --mount=type=secret`, which leaves nothing in a layer.

```check
You find an API key in an image that you pushed to a registry last week. You remove it from the Dockerfile and push a new image. What else has to happen?
- [ ] Nothing, because the tag now points to the new image
- [ ] The old image must be squashed into one layer
- [ ] The new image must be built without the cache
- [x] The key must be revoked, because the old image can still be read
> A tag is only a name. The old layers may be in the registry and on every machine that downloaded them. You cannot take that back, but you can make the key useless.
```

**Model weights**, unless you decided on it. A model with 8 billion parameters in 2 bytes each is 16 GB. You have three choices:

| Weights | Good | Bad |
|---|---|---|
| In the image | One version of everything, no download from elsewhere at the start | Each build and each new machine moves 16 GB |
| Downloaded at the start | Small image | A slow start each time, and the start fails if the source is down. Pin the exact revision |
| On a mounted disk | Fast start, shared by several copies | One more thing to manage and to version |

Small models, such as an embedding model of 100 MB, often fit well in the image. If you call a hosted model, you have no weights at all.

## Is it healthy?

A process can run and still be stuck. A **health check** asks it a question from time to time. Add an endpoint that answers quickly and calls nothing else, above all not the paid model:

```python
# app/main.py (continued)
@app.get("/health/live")
async def live() -> dict[str, str]:
    return {"status": "ok"}
```

`HEALTHCHECK` lets Docker mark the container as healthy or unhealthy. Docker alone only shows that mark. Kubernetes ignores the line and uses its own checks. The lesson **Where to run it** adds the second question, "may I send you users?"

## When you do not need this

Some platforms take your code and build the image for you. That is fine for a start. You still profit from knowing what is inside, because the same questions come back: the version of Python, the libraries, the secrets.

## Common mistakes

- The tag `latest` in production. You cannot tell what is running. Tag each image with the commit it was built from.
- Never building again. The base image gets security fixes, and yours gets them only with a new build.
- An image built on a laptop with an ARM chip for a server with an x86 chip. Build with `--platform linux/amd64`, or let the CI system build it.

# Objectives

- write a two-stage Dockerfile for a Python service with a lock file
- predict which steps run again after a change, and order them to save time
- find secrets that would remain in an image
- decide where model weights belong

# Exercise

Write `rebuilt(steps, changed, ignored)`. It returns the names of the build steps that must run again, in order.

- `steps` is a list of `(name, paths)`. `paths` lists what the step copies from your project, and it is empty for other steps.
- `changed` is a list of changed files, such as `"app/main.py"`. `ignored` lists files from `.dockerignore`, and a change in one of them has no effect.
- A path matches a file if it is the same, if it is a folder that contains the file, or if it is `"."`, which is everything. The folder `"app"` contains `"app/main.py"`, but not `"app_old/main.py"`.
- The first step with a match runs again, and so do **all** steps after it.

```python starter
def rebuilt(steps, changed, ignored):
    again = []
    for name, paths in steps:
        if any(file in paths for file in changed):
            again.append(name)
    return again
```

```python solution
def rebuilt(steps, changed, ignored):
    files = [file for file in changed if file not in ignored]

    def matches(path):
        return any(path in (".", file) or file.startswith(path + "/") for file in files)

    for i, (_, paths) in enumerate(steps):
        if any(matches(path) for path in paths):
            return [name for name, _ in steps[i:]]
    return []
```

```python checks
rebuilt([("lock", ["pyproject.toml", "uv.lock"]), ("sync", []), ("code", ["app"])], ["app/main.py"], [])  # => ["code"]
rebuilt([("all", ["."]), ("sync", [])], ["app/main.py"], [])  # => ["all", "sync"]
rebuilt([("lock", ["pyproject.toml", "uv.lock"]), ("sync", []), ("code", ["app"])], ["uv.lock"], [])  # => ["lock", "sync", "code"]
rebuilt([("all", ["."]), ("sync", [])], [".env"], [".env"])  # => []
rebuilt([("lock", ["uv.lock"]), ("code", ["app"])], ["app_old/main.py"], [])  # => []
```

# Hints

- First drop the ignored files. If nothing is left, nothing runs again, not even a step that copies `"."`.
- You only need the position of the first step that matches. Everything from there on is the answer, so a slice of `steps` is enough.
- For folders, compare with `path + "/"`. Without the slash, `"app_old/main.py".startswith("app")` is true.

# Learn more

- video | [Dockerfile Best Practices](https://www.youtube.com/watch?v=JofsaZ3H1qM) | Docker | Faster builds and smaller images. It is older than uv, and the ideas about layers and stages still hold.
- read | [Using uv in Docker](https://docs.astral.sh/uv/guides/integration/docker/) | uv documentation | The official patterns, including the cache mount and separate layers.
- read | [Build secrets](https://docs.docker.com/build/building/secrets/) | Docker documentation | How to use a secret in a build without leaving it in the image.

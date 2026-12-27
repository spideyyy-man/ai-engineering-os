---
title: From noise to image
minutes: 11
keywords: diffusion model denoising DDPM DDIM stable diffusion sampler steps
---

How do you teach a network to invent a photo? Asking it for all pixels at once goes badly. Many photos would be right, and a network trained to come close to all of them produces their average: a grey blur. **Diffusion** avoids this by turning one impossible step into many easy ones.

## Learning to remove noise

A **diffusion model** learns to undo damage. In training:

- Take a real image and mix it with random noise. Sometimes add a little, sometimes so much that almost nothing is left.
- Give the network the noisy image and the noise level.
- Ask it to predict **all the noise** that was added, not only the last bit.

Here is that mixing, on a picture drawn with a formula. `keep` says how much of the image is left:

```python run
import numpy as np

rows, columns = np.indices((40, 40))
image = np.ones((40, 40, 3)) * [0.55, 0.8, 0.95]
image[(rows - 20) ** 2 + (columns - 20) ** 2 < 150] = [0.95, 0.4, 0.2]

noise = np.random.default_rng(0).normal(size=image.shape)

def noisy(keep):
    return np.sqrt(keep) * (2 * image - 1) + np.sqrt(1 - keep) * noise

def show(x):   # from -1..1 to colours
    return np.clip((x + 1) / 2, 0, 1)

show(noisy(0.9)), show(noisy(0.36)), show(noisy(0.05))
```

Add `show((noisy(0.05) - np.sqrt(0.95) * noise) / np.sqrt(0.05))` to the last line. With the exact noise in hand, the picture comes back even from the last one. The network's whole job is to guess that noise.

To make a new image, start with pure noise. The network predicts the noise, you remove a part of it, and repeat. Early steps decide the layout, and late steps add detail.

Working on every pixel is slow. **Latent diffusion** first compresses the image with an **autoencoder**, runs all the steps on the small version, and expands the result at the end.

## Worked example

Take one pixel with the value 0.5 and noise of -0.5. At this level the mix keeps 0.6 of the image and adds 0.8 of the noise:

- Noisy value: 0.6 x 0.5 + 0.8 x (-0.5) = **-0.1**.
- If the network predicts the noise correctly, we can solve for the original: (-0.1 - 0.8 x (-0.5)) / 0.6 = **0.5**.

The two factors belong together: 0.6 squared plus 0.8 squared is 1, so the overall spread of the values stays the same.

And the size: an image of 512 x 512 pixels with 3 colours has 786,432 numbers. Stable Diffusion's compressed version is 64 x 64 x 4 = 16,384 numbers, **48 times** fewer.

Watch a whole picture go to noise, and noise become a picture.

```widget
diffusion
```

```check
With the same factors 0.6 and 0.8, a noisy pixel is 0.3 and the network predicts noise of -0.3. What was the original pixel?
- [ ] 0.1
- [ ] 0.5
- [ ] 0.6
- [x] 0.9
> (0.3 - 0.8 x (-0.3)) / 0.6 = (0.3 + 0.24) / 0.6 = 0.9. You get 0.6 if you subtract the noise without the factors, and 0.1 if you lose the minus sign.
```

## Why many steps?

You can watch the blur appear in a tiny world where every "image" is one number, and only -1 and 1 exist. Here the perfect prediction can be written as a formula, so no training is needed:

```python run
def predict_noise(x, keep):
    # Average of -1 and 1, weighted by how well each explains x
    guess = np.tanh(x * np.sqrt(keep) / (1 - keep))
    return (x - np.sqrt(keep) * guess) / np.sqrt(1 - keep)

def generate(x, steps):
    path = [x]
    keeps = np.linspace(0.0001, 1, steps + 1)   # from noise to image
    for keep, next_keep in zip(keeps, keeps[1:]):
        noise = predict_noise(x, keep)
        guess = (x - np.sqrt(1 - keep) * noise) / np.sqrt(keep)
        # Mix the guess with less noise than before
        x = np.sqrt(next_keep) * guess + np.sqrt(1 - next_keep) * noise
        path.append(x)
    return np.array(path)

start = np.random.default_rng(0).normal(size=5)
generate(start, 1), generate(start, 10)
```

Read each picture from top to bottom: the first row is noise, the last row is the result, and each column is one "image". One step ends near 0, the average of -1 and 1. That image does not exist in this world. With 10 steps, each value drifts to one side, the next guess becomes surer, and the result is a real one.

Try 2 and 4 steps to see how many it takes. Then change the seed: other noise, other images. This way of stepping, without fresh noise, is called **DDIM**.

## The settings you will meet

| Setting | What it does | Advice |
|---|---|---|
| Steps | more small corrections | use the model's default; more helps only up to a point |
| Seed | picks the starting noise | keep it fixed while you compare prompts |
| Size | the shape of the noise | stay near the sizes the model was trained on |
| Guidance | how strongly the prompt pulls | the next lesson |

```check
Small text on a shop sign always comes out garbled. You take a real photo of a sign, compress it with the model's autoencoder and expand it again, without any diffusion. The text is garbled here too. What do you learn?
- [x] The compressed version cannot hold such small detail
- [ ] More steps would make the text readable
- [ ] The prompt has to spell the text more clearly
- [ ] The random seed was a bad one
> No prompt, step or seed was involved, so the loss happens in the autoencoder. Make the text larger in the picture, use a model with a better autoencoder, or add the text afterwards.
```

## Common mistakes

- Always using more steps. After a point the image hardly changes, and each step costs a full run of the network.
- Comparing prompts with different random seeds. Fix the seed, or you cannot tell what the prompt changed.
- Asking for a size far from the one used in training. Older models then repeat the subject.

## What the research shows

Ho et al. (2020) made diffusion practical with the training rule above. Creating an image took 1,000 steps, with fresh noise added in each. **DDIM** (2020) uses the same trained network without that extra noise, and was **10 to 50 times** faster. Many newer models predict a direction from noise to image instead of the noise itself, which is known as **flow matching**. The loop looks much the same.

# Objectives

- recover the original pixel from a noisy one and the predicted noise
- explain why one large step gives a blur and many small ones do not
- choose steps, seed and size for a fair comparison of two prompts

# Exercise

Write `estimate_original(noisy, noise, keep)`. A noisy image was made as `sqrt(keep) * original + sqrt(1 - keep) * noise`, for each pixel. `noisy` and `noise` are lists of the same length, and `keep` is above 0 and at most 1. Return the list of original pixels. Do not round.

```python starter
def estimate_original(noisy, noise, keep):
    # Leaves out both factors
    return [x - n for x, n in zip(noisy, noise)]
```

```python solution
import math

def estimate_original(noisy, noise, keep):
    signal = math.sqrt(keep)
    spread = math.sqrt(1 - keep)
    return [(x - spread * n) / signal for x, n in zip(noisy, noise)]
```

```python checks
estimate_original([-0.1], [-0.5], 0.36)  # => [0.5]
estimate_original([1.1, 0.6], [1, 0], 0.36)  # => [0.5, 1]
estimate_original([0.25, 0.75], [9, 9], 1)  # => [0.25, 0.75]
```

# Hints

- Write the formula for one pixel on paper and solve it for `original`.
- First subtract the noise with its factor, then divide by the factor of the image. The starter leaves out both factors.
- With the numbers from the lesson, `keep` is 0.36, so `math.sqrt` gives the two factors 0.6 and 0.8.

# Learn more

- video | [But how do AI images and videos actually work?](https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=505s) | Welch Labs for 3Blue1Brown | From 8:25: diffusion shown with points on a spiral, and why skipping steps blurs the result.
- read | [The Illustrated Stable Diffusion](https://jalammar.github.io/illustrated-stable-diffusion/) | Jay Alammar | All the parts of an image generator as pictures.
- read | [The Annotated Diffusion Model](https://huggingface.co/blog/annotated-diffusion) | Hugging Face | The first practical version in PyTorch, line by line.
- read | [Denoising Diffusion Implicit Models](https://arxiv.org/abs/2010.02502) | Song et al., 2020 | The faster way to create images.

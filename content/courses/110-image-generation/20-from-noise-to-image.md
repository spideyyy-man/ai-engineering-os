---
title: From noise to image
minutes: 12
keywords: diffusion model denoising DDPM DDIM stable diffusion sampler steps
---

A **diffusion model** learns to undo damage. In training:

- Take a real image and mix it with random noise. Sometimes add a little, sometimes so much that nothing is left.
- Give the network the noisy image and the noise level.
- Ask it to predict **all the noise** that was added, not only the last bit.

To make a new image, start with pure noise. The network predicts the noise, you remove a part of it, and repeat. Early steps decide the layout, and late steps add detail.

Why not remove everything at once? From pure noise, many images are possible, and the network's best guess is close to their **average**. An average of many pictures is a blur. Small steps let it commit to one of them.

Working on every pixel is slow. **Latent diffusion** first compresses the image with an autoencoder, runs all the steps on the small version, and expands the result at the end.

## Worked example

Take one pixel with the value 0.5 and noise of -0.5. At this level the mix keeps 0.6 of the image and adds 0.8 of the noise:

- Noisy value: 0.6 x 0.5 + 0.8 x (-0.5) = **-0.1**.
- If the network predicts the noise correctly, we can solve for the original: (-0.1 - 0.8 x (-0.5)) / 0.6 = **0.5**.

The two factors belong together: 0.6 squared plus 0.8 squared is 1, so the overall spread of the values stays the same.

And the size: an image of 512 x 512 pixels with 3 colours has 786,432 numbers. Stable Diffusion's compressed version is 64 x 64 x 4 = 16,384 numbers, **48 times** fewer.

## Common mistakes

- Always using more steps. After a point the image hardly changes, and each step costs a full run of the network.
- Comparing prompts with different random seeds. Fix the seed, or you cannot tell what the prompt changed.
- Asking for a size far from the one used in training. Older models then repeat the subject.

## What the research shows

Ho et al. (2020) made diffusion practical with the training rule above, but creating an image took many steps with fresh noise added in each. **DDIM** (2020) uses the same trained network without that extra noise, and was **10 to 50 times** faster.

# Exercise

Write `estimateOriginal(noisy, noise, keep)`. A noisy image was made as `Math.sqrt(keep) * original + Math.sqrt(1 - keep) * noise`, for each pixel. Given the noisy pixels and the predicted noise, return the original pixels.

```js starter
function estimateOriginal(noisy, noise, keep) {
  return noisy.map((x, i) => x - noise[i]);
}
```

```js solution
function estimateOriginal(noisy, noise, keep) {
  const signal = Math.sqrt(keep);
  const spread = Math.sqrt(1 - keep);
  return noisy.map((x, i) => (x - spread * noise[i]) / signal);
}
```

```js checks
estimateOriginal([-0.1], [-0.5], 0.36).map((x) => Number(x.toFixed(3))) // => [0.5]
estimateOriginal([1.1, 0.6], [1, 0], 0.36).map((x) => Number(x.toFixed(3))) // => [0.5,1]
estimateOriginal([0.25, 0.75], [9, 9], 1) // => [0.25,0.75]
```

# Learn more

- video | [But how do AI images and videos actually work?](https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=505s) | Welch Labs for 3Blue1Brown | From 8:25: diffusion shown with points on a spiral, and why skipping steps blurs the result.
- read | [The Illustrated Stable Diffusion](https://jalammar.github.io/illustrated-stable-diffusion/) | Jay Alammar | All the parts of an image generator as pictures.
- read | [The Annotated Diffusion Model](https://huggingface.co/blog/annotated-diffusion) | Hugging Face | The first practical version in PyTorch, line by line.
- read | [Denoising Diffusion Implicit Models](https://arxiv.org/abs/2010.02502) | Song et al., 2020 | The faster way to create images.

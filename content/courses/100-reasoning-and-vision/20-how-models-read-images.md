---
title: How models read images
minutes: 10
keywords: vision transformer ViT CLIP multimodal image tokens patches
---

You send a photo of a full-page invoice and ask for the total. The model answers with confidence, and one digit is wrong. A person reads the page easily. To see why the model struggles, and how to help it, you need to know what it receives.

A transformer works on a list of vectors, and an image can be turned into one:

1. Cut the image into small squares, called **patches**.
2. Turn each patch into a vector, and add its position.
3. An **image encoder** lets the patches attend to each other.
4. A small **projector** translates the results into the space the language model uses.

From then on, the model treats them much like words. The question and the image are in one sequence, and attention connects them. Details differ: some models merge neighbouring patches, and some have no separate encoder.

Step 1 is only a matter of rearranging numbers. This makes a small picture and cuts it up:

```python run
import numpy as np

image = np.ones((48, 48, 3)) * [0.55, 0.8, 0.95]   # height, width, colours
image[34:] = [0.3, 0.6, 0.3]                       # grass
rows, columns = np.indices((48, 48))
image[(rows - 12) ** 2 + (columns - 34) ** 2 < 50] = [1, 0.8, 0.2]   # sun

p = 16         # patch size
n = 48 // p    # patches along each side
patches = image.reshape(n, p, n, p, 3).transpose(0, 2, 1, 3, 4)
patches = patches.reshape(n * n, p * p * 3)

print("the model gets", patches.shape)
image, patches[2].reshape(p, p, 3), patches[7].reshape(p, p, 3)
```

Each of the 9 patches is now a list of 16 x 16 x 3 = 768 numbers, ready for a matrix multiplication. Look at patch 2: no patch shows the whole sun, so the encoder has to put it together. Set `p` to 8. Now there are 36 patches, and each one shows even less. A photo of 224 x 224 pixels gives 196 patches of 16 x 16.

**CLIP** trained an image encoder and a text encoder together, so that a picture and its caption get similar vectors. Many models that read images start from an encoder of this kind. It also lets you search pictures with words.

## Worked example

Image tokens cost money and fill the context, so it pays to count them. Claude's documentation (checked in December 2026) gives patches of 28 x 28 pixels, one token each:

- A picture of 1120 x 840 costs `40 x 30` = **1,200 tokens**.
- Half the width and half the height give a quarter of the tokens: 300.

Other providers count differently, so look up the rule for your model.

```check
With the same rule, how many tokens does a small icon of 100 x 100 pixels cost?
- [ ] 9
- [ ] 13
- [x] 16
- [ ] 357
> 100 / 28 is about 3.6, and a patch that is only partly filled still counts. That gives 4 patches in each direction, and 4 x 4 = 16. Rounding down gives 9, and dividing the areas gives 13.
```

## When small print gets lost

Large images are often made smaller before the model sees them. If a service limits the long side to 1,568 pixels, a page scanned at 2480 x 3508 is reduced to about 1108 x 1568. Letters that were 30 pixels high are then 13 pixels high, and smaller print turns into a blur.

Here are a 3 and an 8. The code reduces them by averaging blocks of pixels, which is roughly what a service does:

```python run
three = ["1111", "0001", "1111", "0001", "1111"]
eight = ["1111", "1001", "1111", "1001", "1111"]
digits = np.array([list(a + "0" + b) for a, b in zip(three, eight)]).astype(int)
page = 1 - np.pad(np.kron(digits, np.ones((4, 4))), ((2, 2), (6, 6)))

def reduce(page, factor):
    height, width = (side // factor for side in page.shape)
    page = page[: height * factor, : width * factor]
    small = page.reshape(height, factor, width, factor).mean(axis=(1, 3))
    return np.repeat(small[:, :, None], 3, axis=2)   # grey as red, green, blue

reduce(page, 1), reduce(page, 2), reduce(page, 4)
```

At half size you can still tell them apart. At a quarter, the bars and the gaps between them have averaged into one grey, and only a slightly darker edge separates the 8 from the 3. No prompt can bring the bars back, because the model never receives the first picture.

| Your goal | What to send |
|---|---|
| Say what a photo shows | a reduced copy, which costs less |
| Read one field on a form | that part of the image, cut out at full size |
| Read a whole dense page | several parts that overlap a little, or the text itself if the file has it |
| Exact figures from a chart | the data behind it, if you can get it |

```check
A model misreads the footnotes on a scanned page of 2480 x 3508 pixels. The service reduces every image to a long side of 1,568. What helps most?
- [ ] Scan the page again at twice the resolution
- [ ] Ask the model to look at the footnotes very carefully
- [ ] Save the page as PNG instead of JPEG
- [x] Cut out the footnotes and send them as two smaller images
> The detail is lost when the image is reduced. A sharper scan is reduced to the same 1,568 pixels, so it changes nothing. Two pieces of 1240 x 600 are below the limit, so every letter keeps its full size.
```

## Common mistakes

- Trusting exact counts, distances or readings from a chart without a check. These are known weak spots.
- Sending twenty screenshots at full size in one conversation. Each one stays in the context and is paid for again on later turns, unless it is cached.
- Forgetting that text inside a picture can be an injected instruction, just like text on a web page.

## What the research shows

Dosovitskiy et al. (2020) used a plain transformer on image patches. With enough training data, it matched the best specialised image networks. LLaVA (2023) then joined an image encoder to a language model and trained it on questions and answers about pictures, which another model had written.

# Objectives

- compute how many patches or tokens an image needs
- explain which detail is lost when a service reduces an image
- choose between a smaller copy, a cut-out part and the original text for a task

# Exercise

Write `image_tokens(width, height, patch, max_side)`. The first two are the size of the image in pixels, and all four are whole numbers above 0. If the longer side is above `max_side`, the service first reduces the image: the longer side becomes `max_side`, the other side shrinks by the same factor, and both are rounded to whole pixels. Smaller images are never enlarged. Then the image is cut into square patches with a side of `patch`. Each patch costs one token, and a patch that is only partly filled still counts. Return the number of tokens.

```python starter
def image_tokens(width, height, patch, max_side):
    # Ignores the limit, and drops patches that are partly filled
    return (width // patch) * (height // patch)
```

```python solution
import math

def image_tokens(width, height, patch, max_side):
    scale = min(1, max_side / max(width, height))
    width, height = round(width * scale), round(height * scale)
    return math.ceil(width / patch) * math.ceil(height / patch)
```

```python checks
image_tokens(1120, 840, 28, 1568)  # => 1200
image_tokens(100, 100, 28, 1568)  # => 16
image_tokens(29, 28, 28, 1568)  # => 2
image_tokens(2480, 3508, 28, 1568)  # => 2240
image_tokens(3136, 1568, 28, 1568)  # => 1568
```

# Hints

- Work out the factor first: `max_side` divided by the longer side. `min(1, ...)` keeps small images as they are.
- Multiply both sides by the factor and use `round`. The scan in the fourth check becomes 1108 x 1568.
- Round the number of patches up with `math.ceil`, once for the width and once for the height. `//` rounds down and loses the partly filled ones, and rounding only at the end is wrong for 29 x 28.

# Learn more

- video | [An image is worth 16x16 words: ViT](https://www.youtube.com/watch?v=DVoHvmww2lQ&t=77s) | AI Coffee Break with Letitia | A 5-minute explanation of vision transformers.
- video | [But how do AI images and videos actually work?](https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=217s) | Welch Labs, on 3Blue1Brown | From 3:37: CLIP and the shared space. The rest is about creating images.
- read | [Vision Language Models Explained](https://huggingface.co/blog/vlms) | Hugging Face | Encoder, projector and language model, with open models to try.
- read | [An Image is Worth 16x16 Words](https://arxiv.org/abs/2010.11929) | Dosovitskiy et al., 2020 | The vision transformer paper.
- read | [Vision](https://platform.claude.com/docs/en/build-with-claude/vision) | Claude documentation | How one provider counts image tokens, and its limits.

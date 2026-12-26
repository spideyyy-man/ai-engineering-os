---
title: How models read images
minutes: 10
keywords: vision transformer ViT CLIP multimodal image tokens patches
---

A transformer works on a list of vectors, and an image can be turned into one:

1. Cut the image into small squares, called **patches**.
2. Turn each patch into a vector, and add its position.
3. An **image encoder** lets the patches attend to each other.
4. A small **projector** translates the results into the space the language model uses.

From then on, the model treats them much like words. The question and the image are in one sequence, and attention connects them.

**CLIP** trained an image encoder and a text encoder together, so that a picture and its caption get similar vectors. That also lets you search pictures with words.

## Worked example

- An image of 224 x 224 pixels with patches of 16 x 16 gives `14 x 14` = **196 patches**.
- Claude's documentation gives patches of 28 x 28 pixels, one token each. A picture of 1120 x 840 then costs `40 x 30` = **1,200 tokens**.
- Half the width and half the height give a quarter of the tokens: 300.

So shrink a photo if you only need its subject, and keep the full size if small print matters.

## Common mistakes

- Sending a huge scan and expecting every word to be read. Many services shrink large images first. Cut out the relevant part instead.
- Trusting exact counts, distances or readings from a chart without a check. These are known weak spots.
- Forgetting that text inside a picture can be an injected instruction, just like text on a web page.

## What the research shows

Dosovitskiy et al. (2020) used a plain transformer on image patches. With enough training data, it matched the best specialised image networks. LLaVA (2023) then joined an image encoder to a language model and trained it on questions and answers about pictures, which another model had written.

# Exercise

Write `imageTokens(width, height, patch)`. Each patch costs one token, and a patch that is only partly filled still counts.

```js starter
function imageTokens(width, height, patch) {
}
```

```js solution
function imageTokens(width, height, patch) {
  return Math.ceil(width / patch) * Math.ceil(height / patch);
}
```

```js checks
imageTokens(224, 224, 16) // => 196
imageTokens(1120, 840, 28) // => 1200
imageTokens(560, 420, 28) // => 300
imageTokens(29, 28, 28) // => 2
imageTokens(1, 1, 16) // => 1
```

# Learn more

- video | [An image is worth 16x16 words: ViT](https://www.youtube.com/watch?v=DVoHvmww2lQ&t=77s) | AI Coffee Break with Letitia | A 5-minute explanation of vision transformers.
- video | [But how do AI images and videos actually work?](https://www.youtube.com/watch?v=iv-5mZ_9CPY&t=217s) | Welch Labs, on 3Blue1Brown | From 3:37: CLIP and the shared space. The rest is about creating images.
- read | [Vision Language Models Explained](https://huggingface.co/blog/vlms) | Hugging Face | Encoder, projector and language model, with open models to try.
- read | [An Image is Worth 16x16 Words](https://arxiv.org/abs/2010.11929) | Dosovitskiy et al., 2020 | The vision transformer paper.
- read | [Vision](https://platform.claude.com/docs/en/build-with-claude/vision) | Claude documentation | How one provider counts image tokens, and its limits.

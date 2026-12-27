---
title: Project: a picture is an array
minutes: 14
keywords: image rgb pixels uint8 crop flip tint blur threshold grayscale brightness contrast project
---

Photo filters look like magic until you see that a picture is an array with three axes: height, width and colour. In this lesson you paint one from nothing, then crop, flip, tint, blur and cut it out. Every tool comes from the lessons before.

## Paint a sunset

A colour is three numbers: red, green and blue. An array with shape `(height, width, 3)` and values from 0 to 1 is drawn here as a picture.

```python run
import numpy as np

H, W = 50, 80
y = np.linspace(0, 1, H).reshape(-1, 1)      # 0 at the top, 1 at the bottom
x = np.linspace(0, W / H, W)

image = np.zeros((H, W, 3))
image[:, :, 0] = 0.25 + 0.7 * y              # red grows towards the bottom
image[:, :, 1] = 0.15 + 0.4 * y
image[:, :, 2] = 0.45 - 0.2 * y

sun = (x - 1.0) ** 2 + (y - 0.6) ** 2 < 0.04
image[sun] = [1.0, 0.85, 0.3]
hills = y > 0.8 + 0.06 * np.sin(5 * x)
image[hills] = [0.12, 0.1, 0.25]
image
```

Look at what you already know: slices fill one colour channel, broadcasting builds the grid, and masks paint the sun and the hills.

**Try this**

- Make the sun larger: change `0.04`. It is the radius squared, so 0.09 gives a radius of 0.3.
- Move the sun, and change its colour. `[1, 1, 1]` is white.
- Add a second row of hills in another colour.

## Crop, flip, shrink

These are three slices. No new function is needed.

```python run
image[15:45, 30:70], image[:, ::-1], image[::3, ::3]
```

The first takes a block of rows and columns. The second walks through the columns backwards, which mirrors the picture. The third keeps every third row and column. The colour axis comes along untouched.

**Try this**

- Turn the picture upside down.
- Swap red and blue with `image[:, :, ::-1]`.
- Put two copies side by side: `np.concatenate([image, image[:, ::-1]], axis=1)`.

```check
photo has shape (480, 640, 3). What is the shape of `photo[::2, :320]`?
- [x] (240, 320, 3)
- [ ] (240, 320)
- [ ] (320, 240, 3)
- [ ] (480, 320, 3)
> Every second of 480 rows is 240, and the first 320 columns are kept. The last axis is not mentioned, so all three colours stay.
```

## Grey and tint

A grey value is an average of the three colours. The eye is most sensitive to green, so green usually gets the largest weight. That is a matrix product along the last axis:

```python run
grey = image @ np.array([0.299, 0.587, 0.114])
print(image.shape, "to", grey.shape)

sepia = grey[:, :, np.newaxis] * np.array([1.0, 0.8, 0.55])
warm = np.clip(image * np.array([1.2, 1.0, 0.7]), 0, 1)
grey, sepia, warm
```

`grey` has two axes, so it is drawn as numbers from low to high and not as a photo. To tint it, give it a third axis of size 1. Then broadcasting multiplies each pixel by three colour strengths. `np.clip` keeps the values between 0 and 1.

**Try this**

- Make a blue night: tint with `[0.5, 0.7, 1.0]`.
- Invert the picture: `1 - image`.
- Raise the contrast: `np.clip((image - 0.5) * 2 + 0.5, 0, 1)`.

## Blur

A blurred pixel is the average of itself and its neighbours. Shift the whole picture by one step in each direction, and take the average of the shifted copies:

```python run
def blur(a):
    padded = np.pad(a, ((1, 1), (1, 1), (0, 0)), mode="edge")
    copies = [
        padded[1 + dy : 1 + dy + a.shape[0], 1 + dx : 1 + dx + a.shape[1]]
        for dy in (-1, 0, 1)
        for dx in (-1, 0, 1)
    ]
    return np.mean(copies, axis=0)

soft = image
for _ in range(4):
    soft = blur(soft)
image, soft
```

`np.pad` adds a border by repeating the edge, so that pixels at the side have neighbours too. The nine copies form an array with shape `(9, 50, 80, 3)`, and `axis=0` averages them away. There is no loop over pixels.

**Try this**

- Blur 15 times.
- Subtract: `np.clip(np.abs(image - soft) * 3, 0, 1)`. Only places where the colour changes quickly remain. You have made an edge detector.

## Threshold: cut something out

```python run
bright = grey > 0.6
cutout = np.where(bright[:, :, np.newaxis], image, 0.1)
print("bright pixels:", bright.sum())
bright, cutout
```

The mask has shape `(50, 80)`, and the picture has a third axis. `np.newaxis` lines them up.

**Try this**

- Lower the threshold to 0.45, then to 0.3. What joins the sun?
- Keep the sun in colour and the rest in grey: put `grey[:, :, np.newaxis]` in place of `0.1`.

```check
mask has shape (50, 80) and image has shape (50, 80, 3). What does `np.where(mask, image, 0)` do?
- [ ] It works, and treats the three colours alike
- [ ] It works, but only changes the red channel
- [x] It fails, because the last sizes, 80 and 3, do not match
- [ ] It fails, because a mask cannot be used with three axes
> Shapes line up from the right: 80 meets 3. With `mask[:, :, np.newaxis]` the mask becomes (50, 80, 1), and the 1 stretches. `image[mask]` works without this, because a mask between the brackets follows its own rule.
```

## Real photos use uint8

Most photos are stored as whole numbers from 0 to 255, in the type `uint8`. It has no room for more:

```python run
photo = (image * 255).astype(np.uint8)
wrong = photo + np.uint8(100)
right = np.clip(photo.astype(int) + 100, 0, 255).astype(np.uint8)
print("200 + 100 =", (np.array([200], dtype=np.uint8) + np.uint8(100))[0])
photo, wrong, right
```

After 255, `uint8` starts again at 0, so 200 + 100 gives 44, and the brightest parts turn into strange colours. Convert to a larger type first, calculate, clip, and convert back.

**Try this**

- Change both `100`s to `30`. The damage gets smaller, and harder to notice.

## Break it on purpose

```python run
# raises ValueError
image[hills] = [0.1, 0.2]
```

`image[hills]` has shape `(number of hill pixels, 3)`: each pixel needs three numbers, and you gave two. Add a third, then end the block with `image` to see your new hills.

## Common mistakes

- **Width before height.** The first axis goes down, so it is `image[y, x]`.
- **Mixing the two ranges.** Adding 50 to values from 0 to 1 gives pure white. Check `image.dtype` and `image.max()` first.
- **Editing a crop.** A crop is a view: painting on it changes the original.

# Objectives

- build a picture from slices, masks and broadcasting
- crop, flip, tint, blur and threshold an image without a loop over pixels
- avoid wrap-around in `uint8` images

# Exercise

Write `spotlight(image, row, column, radius)`. `image` has shape `(H, W, 3)` with values from 0 to 1. Pixels whose distance to `(row, column)` is at most `radius` keep their colour. All other pixels become a quarter as bright: multiply them by 0.25. Return a new array and leave `image` unchanged. Do not loop over pixels.

```python starter
import numpy as np

def spotlight(image, row, column, radius):
    h, w, _ = image.shape
    rows = np.arange(h).reshape(-1, 1)
    columns = np.arange(w)
    # Which pixels are close enough? Then choose for each pixel.
    return image * 0.25
```

```python solution
import numpy as np

def spotlight(image, row, column, radius):
    h, w, _ = image.shape
    rows = np.arange(h).reshape(-1, 1)
    columns = np.arange(w)
    lit = (rows - row) ** 2 + (columns - column) ** 2 <= radius ** 2
    return np.where(lit[:, :, np.newaxis], image, image * 0.25)
```

```python checks
spotlight(np.ones((3, 3, 3)), 1, 1, 1)[:, :, 0]  # => [[0.25, 1, 0.25], [1, 1, 1], [0.25, 1, 0.25]]
spotlight(np.ones((2, 4, 3)), 0, 0, 2)[:, :, 2]  # => [[1, 1, 1, 0.25], [1, 1, 0.25, 0.25]]
spotlight(np.full((2, 2, 3), 0.8), 0, 0, 0)[1, 1]  # => [0.2, 0.2, 0.2]
spotlight(np.ones((5, 7, 3)), 2, 3, 9).shape  # => (5, 7, 3)
```

# Hints

- Compare squares, so you do not need a root: `(rows - row) ** 2 + (columns - column) ** 2`.
- The mask has shape (H, W). It needs a third axis to choose between colours.
- `np.where(lit[:, :, np.newaxis], …, …)` picks the bright or the dark version of each pixel.

# Learn more

- video | [But what is a convolution?](https://www.youtube.com/watch?v=KuXjwB4LzSA) | 3Blue1Brown | The idea behind blurring and edge detection, and where else it appears.
- read | [X-ray image processing](https://numpy.org/numpy-tutorials/tutorial-x-ray-image-processing/) | NumPy tutorials | The same tools on medical images: edges, masks and thresholds.
- read | [Deep learning on MNIST](https://numpy.org/numpy-tutorials/tutorial-deep-learning-on-mnist/) | NumPy tutorials | A good next project: a network that reads handwritten digits, trained with NumPy only.

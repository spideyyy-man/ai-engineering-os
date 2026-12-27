/* The simulations of the widgets about generating: the next word, and a picture from noise. */
import { softmax } from "./maths.ts";
import { normal } from "./learning.ts";

/* ---------- Next word ---------- */

export const END = "(end)";

const TRAINING_TEXT = `the cat sat on the mat
the cat sat on the sofa
the cat sat by the door
the cat slept on the sofa
the cat slept
the dog sat by the door
the dog ran to the garden
the dog ran after the cat
the dog slept on the mat
a bird sat on the roof
a bird sang in the garden
the cat ran to the door
the dog slept in the sun`;

export interface NextWord {
    word: string;
    probability: number;
}

/** After each word, how often every other word followed it in the training text. Most likely first. */
export const NEXT_WORDS: ReadonlyMap<string, NextWord[]> = (() => {
    const counts = new Map<string, Map<string, number>>();
    for (const line of TRAINING_TEXT.split("\n")) {
        const words = [...line.split(" "), END];
        for (let i = 0; i + 1 < words.length; i++) {
            const after = counts.get(words[i]) ?? new Map<string, number>();
            after.set(words[i + 1], (after.get(words[i + 1]) ?? 0) + 1);
            counts.set(words[i], after);
        }
    }
    return new Map(
        [...counts].map(([word, after]) => {
            const total = [...after.values()].reduce((a, b) => a + b, 0);
            return [word, [...after].map(([next, n]) => ({ word: next, probability: n / total })).sort((a, b) => b.probability - a.probability)];
        })
    );
})();

/** The index that a random number from 0 to 1 lands on, when the shares are laid side by side. */
export function pick(shares: number[], at: number): number {
    let end = 0;
    for (let i = 0; i < shares.length; i++) {
        end += shares[i];
        if (at < end) return i;
    }
    /* Rounding can leave the end just below 1. */
    return shares.findLastIndex((share) => share > 0);
}

/* ---------- Diffusion ---------- */

/** `keep` is the share of the picture that is left: the mix is √keep of the picture and √(1 - keep) of the noise. */
export const addNoise = (picture: number[], noise: number[], keep: number) => picture.map((v, i) => Math.sqrt(keep) * v + Math.sqrt(1 - keep) * noise[i]);

export const noiseFor = (size: number, seed: number) => Array.from({ length: size }, normal(seed));

/**
 * The best possible guess of the picture behind `x`, in a world with only these pictures: their average,
 * each weighted by how well it explains x. This is what a perfectly trained network would give.
 */
export function guessPicture(x: number[], keep: number, world: number[][]) {
    const weights = softmax(world.map((picture) => -picture.reduce((sum, v, i) => sum + (x[i] - Math.sqrt(keep) * v) ** 2, 0) / (2 * (1 - keep))));
    return { weights, guess: x.map((_, i) => world.reduce((sum, picture, p) => sum + weights[p] * picture[i], 0)) };
}

export interface DiffusionFrame {
    keep: number;
    x: number[];
    guess: number[];
}

/** From noise to a picture in `steps` steps, without fresh noise (DDIM). The first frame is the noise. */
export function generatePicture(noise: number[], steps: number, world: number[][]): DiffusionFrame[] {
    /* More of the small steps come early, where the layout is decided. */
    const keeps = Array.from({ length: steps + 1 }, (_, i) => Math.max(0.0001, (i / steps) ** 3));
    let x = noise;
    return keeps.map((keep, i) => {
        if (i === steps) return { keep, x, guess: x };
        const { guess } = guessPicture(x, keep, world);
        const frame = { keep, x, guess };
        const left = x.map((v, p) => (v - Math.sqrt(keep) * guess[p]) / Math.sqrt(1 - keep));
        x = addNoise(guess, left, keeps[i + 1]);
        return frame;
    });
}

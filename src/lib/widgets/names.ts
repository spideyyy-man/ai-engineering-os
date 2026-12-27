/*
 * The interactive explanations a lesson can use, by the name an author writes in a ```widget block.
 * Plain data without React, so the content compiler can check the names in Node.js.
 * To add one: a line here, a component in components/widgets, and a line in components/widgets/index.tsx.
 */
export const WIDGETS = {
    broadcasting: "Broadcasting: two shapes stretch to match, or fail",
    "array-indexing": "Indexing: what a slice takes from each axis",
    "array-axis": "Axis: which cells collapse into one number",
    "array-reshape": "Reshape and transpose: where each value goes",
    "gradient-descent": "Gradient descent: the learning rate on a curve",
    "softmax-temperature": "Temperature and top-p over the next word",
    "self-attention": "Self-attention: weights from queries and keys, with a causal mask",
    "tokenizer-merges": "Byte-pair encoding, one merge at a time",
    "cosine-similarity": "Cosine similarity of two vectors you can drag",
    "lora-parameters": "LoRA: rank and the number of trained weights",
    "kv-cache-memory": "GPU memory for the weights and the KV cache",
    "chunking-overlap": "Chunk size and overlap over a text",
    quantisation: "Quantisation: bits and rounding error",
    "judge-agreement": "A judge against your labels, for passes and fails",
    "matrix-multiply": "Matrix multiplication: a row meets a column",
    "neural-network": "A small network learns, step by step",
    backpropagation: "Backpropagation: values go forward, gradients come back",
    overfitting: "Overfitting: how much freedom a curve gets",
    "next-token": "Writing a text, one word at a time",
    "rag-pipeline": "From a question to a prompt with sources",
    "agent-loop": "The agent loop, with a tool that can fail",
    diffusion: "Diffusion: from a picture to noise and back",
    batching: "Static and continuous batching of one queue",
} as const;

export type WidgetName = keyof typeof WIDGETS;

export const WIDGET_NAMES = Object.keys(WIDGETS) as WidgetName[];

export const isWidget = (name: string): name is WidgetName => Object.hasOwn(WIDGETS, name);

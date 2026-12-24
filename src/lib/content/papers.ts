export interface Paper {
    /** arXiv identifier */
    id: string;
    title: string;
    authors: string;
    year: number;
    tags: string[];
    /** Short names people search for. */
    keywords?: string;
    summary: string;
    takeaway: string;
}

export const PAPERS: Paper[] = [
    { id: "1301.3781", title: "Efficient Estimation of Word Representations in Vector Space", authors: "Mikolov et al.", year: 2013, tags: ["Embeddings"], keywords: "word2vec", summary: "Introduces word2vec: two simple models, CBOW and skip-gram, that learn word vectors by predicting a word from its neighbours or the reverse. Training is cheap enough for billions of words.", takeaway: "Directions in vector space can capture relations such as king − man + woman ≈ queen." },
    { id: "1706.03762", title: "Attention Is All You Need", authors: "Vaswani et al.", year: 2017, tags: ["Architecture"], summary: "Presents the transformer, a translation model built on attention without recurrence or convolution. It trains in parallel across a sequence and beat earlier systems on English–German and English–French translation.", takeaway: "Removing recurrence made it practical to scale up sequence models." },
    { id: "1810.04805", title: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding", authors: "Devlin et al.", year: 2018, tags: ["Architecture", "Training"], summary: "Pre-trains a transformer encoder by hiding words and predicting them from both sides. The same model can then be fine-tuned for many language tasks with one extra output layer.", takeaway: "Pre-train once, fine-tune many times became the standard recipe." },
    { id: "2001.08361", title: "Scaling Laws for Neural Language Models", authors: "Kaplan et al.", year: 2020, tags: ["Scaling"], summary: "Measures how language-model loss changes with model size, data and compute, and finds smooth power laws over several orders of magnitude.", takeaway: "Performance can be forecast from small runs before paying for a large one." },
    { id: "2005.11401", title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", authors: "Lewis et al.", year: 2020, tags: ["RAG"], summary: "Combines a generator with a dense index of Wikipedia. The model retrieves passages and conditions on them, producing more specific and factual text than a generator alone.", takeaway: "Knowledge can live in an index that you update without retraining." },
    { id: "2005.14165", title: "Language Models are Few-Shot Learners", authors: "Brown et al.", year: 2020, tags: ["Scaling", "Prompting"], keywords: "GPT-3", summary: "Describes GPT-3, a 175-billion-parameter model that can do many tasks from a few examples in the prompt, without updating its weights.", takeaway: "In-context learning turned prompting into a way of programming models." },
    { id: "2106.09685", title: "LoRA: Low-Rank Adaptation of Large Language Models", authors: "Hu et al.", year: 2021, tags: ["Fine-tuning"], summary: "Freezes a pre-trained model and trains small low-rank matrices added to its weights. This cuts trainable parameters greatly while matching full fine-tuning on many tasks.", takeaway: "One base model can serve many tasks through small, swappable adapters." },
    { id: "2201.11903", title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models", authors: "Wei et al.", year: 2022, tags: ["Prompting"], summary: "Shows that adding worked reasoning steps to the examples in a prompt improves results on arithmetic, common-sense and symbolic problems, mainly for large models.", takeaway: "Letting a model write intermediate steps can unlock abilities it already has." },
    { id: "2203.02155", title: "Training language models to follow instructions with human feedback", authors: "Ouyang et al.", year: 2022, tags: ["Alignment", "Training"], keywords: "InstructGPT RLHF", summary: "Describes InstructGPT: supervised fine-tuning, a reward model trained on human rankings, then reinforcement learning. People preferred a 1.3B InstructGPT model over the 175B GPT-3.", takeaway: "Training on human preferences can matter more to users than size." },
    { id: "2203.15556", title: "Training Compute-Optimal Large Language Models", authors: "Hoffmann et al.", year: 2022, tags: ["Scaling"], keywords: "Chinchilla", summary: "Finds that large models of the time were trained on too little data. The 70B-parameter Chinchilla, trained on more tokens with the same compute, beat the 280B Gopher.", takeaway: "For a fixed training budget, grow model size and data together." },
    { id: "2205.14135", title: "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness", authors: "Dao et al.", year: 2022, tags: ["Efficiency"], summary: "Computes exact attention in tiles that fit fast GPU memory, reducing slow memory traffic. It gives the same result as ordinary attention with less time and memory.", takeaway: "Moving data can cost more than arithmetic, so algorithms should plan for memory." },
    { id: "2210.03629", title: "ReAct: Synergizing Reasoning and Acting in Language Models", authors: "Yao et al.", year: 2022, tags: ["Agents", "Prompting"], summary: "Interleaves written reasoning with actions such as searching Wikipedia. Observations from each action inform the next step, which reduces made-up facts and makes behaviour easier to follow.", takeaway: "The think, act, observe loop underlies many of today's agents." },
    { id: "2305.14314", title: "QLoRA: Efficient Finetuning of Quantized LLMs", authors: "Dettmers et al.", year: 2023, tags: ["Fine-tuning", "Efficiency"], summary: "Trains LoRA adapters on top of a model stored in 4-bit precision. It fine-tunes a 65B-parameter model on a single 48 GB GPU.", takeaway: "Fine-tuning large models no longer requires a cluster." },
    { id: "2305.18290", title: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model", authors: "Rafailov et al.", year: 2023, tags: ["Alignment", "Training"], keywords: "DPO", summary: "Trains directly on pairs of preferred and rejected answers with a simple classification-style loss, without a separate reward model or reinforcement learning.", takeaway: "Preference training can be nearly as simple as supervised fine-tuning." },
    { id: "2307.03172", title: "Lost in the Middle: How Language Models Use Long Contexts", authors: "Liu et al.", year: 2023, tags: ["RAG", "Prompting"], summary: "Tests where in a long input the needed information sits. Accuracy is highest when it is at the start or end and drops when it is in the middle.", takeaway: "Put the most important context first or last, and do not add filler." },
];

export interface ModelMilestone {
    name: string;
    year: number;
    maker: string;
    parameters: string;
    context: string;
    note: string;
}

/** Largest version of each release, with sizes and context lengths as published by the makers. */
export const MODEL_TIMELINE: ModelMilestone[] = [
    { name: "BERT Large", year: 2018, maker: "Google", parameters: "340M", context: "512", note: "Bidirectional encoder" },
    { name: "GPT-2", year: 2019, maker: "OpenAI", parameters: "1.5B", context: "1,024", note: "Fluent text generation" },
    { name: "GPT-3", year: 2020, maker: "OpenAI", parameters: "175B", context: "2,048", note: "Few-shot prompting" },
    { name: "LLaMA", year: 2023, maker: "Meta", parameters: "65B", context: "2,048", note: "Strong smaller models" },
    { name: "Llama 2", year: 2023, maker: "Meta", parameters: "70B", context: "4,096", note: "Open weights for commercial use" },
    { name: "Llama 3.1", year: 2024, maker: "Meta", parameters: "405B", context: "128K", note: "Large open-weight model" },
];

/** Lessons in the order they had when progress was saved by position (before lessons had their own files). Never edit: it converts old saves. */
export const LEGACY_LESSONS: Record<string, string[]> = {
    "python-for-ai": [
        "arrays-and-shapes",
        "vectorisation-and-broadcasting",
        "generators-for-large-data"
    ],
    "maths-for-ai": [
        "vectors-and-matrices",
        "derivatives-and-the-chain-rule",
        "probability-and-logarithms"
    ],
    "machine-learning-basics": [
        "loss-functions",
        "gradient-descent",
        "overfitting-and-data-splits"
    ],
    "neural-networks": [
        "layers-and-activations",
        "backpropagation",
        "keeping-training-stable"
    ],
    "autograd-from-scratch": [
        "expressions-as-graphs",
        "the-backward-pass",
        "from-a-neuron-to-a-training-loop"
    ],
    "transformers": [
        "tokenization",
        "self-attention",
        "the-transformer-block",
        "generating-text",
        "when-tokens-cause-trouble"
    ],
    "how-llms-are-trained": [
        "pretraining-on-the-web",
        "from-base-model-to-assistant",
        "learning-from-rewards"
    ],
    "prompting": [
        "prompts-as-specifications",
        "examples-and-reasoning",
        "structured-output"
    ],
    "rag": [
        "embeddings-and-vector-search",
        "the-rag-pipeline-and-chunking",
        "better-retrieval-and-evaluation"
    ],
    "reasoning-and-vision": [
        "reasoning-models",
        "how-models-read-images",
        "choosing-a-model"
    ],
    "image-generation": [
        "matching-pictures-and-words",
        "from-noise-to-image",
        "steering-with-a-prompt"
    ],
    "fine-tuning": [
        "when-to-fine-tune",
        "how-lora-works",
        "preparing-the-dataset"
    ],
    "agents": [
        "tool-calling",
        "the-agent-loop",
        "agent-safety",
        "when-to-build-an-agent",
        "designing-tools-for-agents"
    ],
    "context-and-mcp": [
        "managing-the-context-window",
        "memory-between-sessions",
        "model-context-protocol",
        "agent-skills"
    ],
    "llm-production": [
        "evaluations",
        "latency-and-cost",
        "monitoring-and-rollout",
        "prompt-caching"
    ],
    "evals-in-practice": [
        "error-analysis",
        "judges-you-can-trust",
        "small-test-sets-and-honest-numbers",
        "testing-agents",
        "once-or-every-time"
    ],
    "running-models": [
        "memory-for-weights-and-cache",
        "batching-and-throughput",
        "quantisation-and-speculative-decoding"
    ],
    "agents-at-work": [
        "working-with-coding-agents",
        "agents-that-use-a-computer",
        "several-agents-together"
    ],
    "ai-security": [
        "threat-modelling-an-llm-app",
        "limiting-the-damage-of-prompt-injection",
        "testing-your-own-defences"
    ],
    "voice-ai": [
        "from-sound-to-text",
        "from-text-to-speech",
        "building-a-voice-agent"
    ],
    "search-in-depth": [
        "approximate-nearest-neighbours",
        "smaller-vectors-and-rescoring",
        "measuring-search-quality"
    ]
};

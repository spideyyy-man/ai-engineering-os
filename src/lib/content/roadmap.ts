export interface RoadmapNode {
    id: string;
    title: string;
    stage: string;
    description: string;
    requires: string[];
    /** Finishing this course completes the topic. Topics without one are marked by hand. */
    course?: string;
    link?: { label: string; href: string };
}

/** Listed so that every topic comes after the topics it requires. */
export const ROADMAP: RoadmapNode[] = [
    { id: "python", title: "Python for AI", stage: "Foundations", requires: [], course: "python-for-ai", description: "Set up Python, read the shape of an array, and handle data that does not fit in memory." },
    { id: "numpy", title: "NumPy", stage: "Foundations", requires: ["python"], course: "numpy", description: "Create, slice, combine and reshape arrays by running code and watching what changes." },
    { id: "maths", title: "Maths essentials", stage: "Foundations", requires: [], course: "maths-for-ai", description: "Vectors, matrix multiplication, derivatives and basic probability. You need intuition more than proofs." },
    { id: "ml", title: "Machine learning basics", stage: "Foundations", requires: ["numpy", "maths"], course: "machine-learning-basics", description: "Loss functions, gradient descent, overfitting and honest evaluation." },
    { id: "nn", title: "Neural networks", stage: "Deep learning", requires: ["ml"], course: "neural-networks", description: "Layers, activations, backpropagation and stable training." },
    { id: "autograd", title: "Autograd engine", stage: "Deep learning", requires: ["nn"], course: "autograd-from-scratch", description: "Build the small engine behind deep learning frameworks, from expression graphs to a training loop." },
    { id: "tokens", title: "Tokenization", stage: "Deep learning", requires: ["python"], link: { label: "Open the Tokenizer playground", href: "/playground/tokenizer" }, description: "How text becomes tokens, and why that affects cost and behaviour." },
    { id: "transformers", title: "Transformers & LLMs", stage: "Deep learning", requires: ["nn", "tokens"], course: "transformers", description: "Self-attention, causal masks, sampling and the KV cache." },
    { id: "training", title: "How LLMs are trained", stage: "Deep learning", requires: ["transformers"], course: "how-llms-are-trained", description: "Pretraining on web text, learning from conversations, and learning from rewards." },
    { id: "prompting", title: "Prompting", stage: "LLM applications", requires: ["tokens"], course: "prompting", description: "Clear instructions, examples and structured output you can validate." },
    { id: "embeddings", title: "Embeddings", stage: "LLM applications", requires: ["ml"], link: { label: "Open the Embedding playground", href: "/playground/embedding" }, description: "Text as vectors, cosine similarity and nearest-neighbour search." },
    { id: "rag", title: "RAG", stage: "LLM applications", requires: ["prompting", "embeddings"], course: "rag", description: "Ground answers in your own documents and measure retrieval separately from generation." },
    { id: "reasoning", title: "Reasoning & vision", stage: "LLM applications", requires: ["transformers", "prompting"], course: "reasoning-and-vision", description: "Models that think first, models that see, and how to choose one." },
    { id: "fine-tuning", title: "Fine-tuning", stage: "LLM applications", requires: ["transformers", "prompting"], course: "fine-tuning", description: "Teach behaviour with LoRA, and know when a prompt is enough." },
    { id: "images", title: "Image generation", stage: "LLM applications", requires: ["nn", "embeddings"], course: "image-generation", description: "Diffusion from noise to picture, CLIP, and what the guidance scale does." },
    { id: "production", title: "Production", stage: "Production", requires: ["rag"], course: "llm-production", description: "Evals, latency, cost, monitoring and safe rollouts." },
    { id: "shipping", title: "Shipping AI services", stage: "Production", requires: ["production"], course: "shipping-ai-services", description: "An API around a model, containers, tests in CI, and where to run it all." },
    { id: "evals", title: "Evaluation", stage: "Production", requires: ["production"], course: "evals-in-practice", description: "Error analysis, judges you can trust, honest numbers from small test sets, and tests for agents." },
    { id: "inference", title: "Running models", stage: "Production", requires: ["transformers", "production"], course: "running-models", description: "Memory needs, batching, quantisation and speculative decoding." },
    { id: "search", title: "Search in depth", stage: "Production", requires: ["rag"], course: "search-in-depth", description: "Fast vector indexes, smaller vectors, and measuring whether results are good." },
    { id: "agents", title: "Agents", stage: "Agents", requires: ["prompting"], course: "agents", description: "Tool calling, agent loops, step limits and prompt-injection defences." },
    { id: "context", title: "Context & MCP", stage: "Agents", requires: ["rag", "agents"], course: "context-and-mcp", description: "What the model sees, memory between sessions, the Model Context Protocol and agent skills." },
    { id: "agents-at-work", title: "Agents at work", stage: "Agents", requires: ["agents"], course: "agents-at-work", description: "Coding agents, agents that use a computer, and when several agents beat one." },
    { id: "security", title: "AI security", stage: "Agents", requires: ["context"], course: "ai-security", description: "What an attacker can reach, defences that limit the damage, and testing them." },
    { id: "voice", title: "Voice AI", stage: "Agents", requires: ["production", "agents"], course: "voice-ai", description: "Speech recognition, generated voices, and voice agents that answer in time." },
    { id: "capstone", title: "Capstone project", stage: "Milestone", requires: ["production", "shipping", "agents"], link: { label: "Plan it in Projects", href: "/projects" }, description: "Ship one real product with evals and monitoring, and write down what you learned." },
];
